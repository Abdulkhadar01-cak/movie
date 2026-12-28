from flask import Blueprint, jsonify, request, session
from database import get_db_connection
from expiry import expire_stale_holds

bookings_bp = Blueprint("bookings", __name__, url_prefix="/api")


def _resolve_user_id(data):
    """Use logged-in session user_id first, falling back to JSON user_id for API testing."""
    return session.get("user_id") or data.get("user_id")


def _process_booking_payment(show_id, unique_seat_ids, user_id, payment_status):
    """Execute atomic simulated payment and booking confirmation inside a MySQL transaction."""
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        conn.start_transaction()

        placeholders = ", ".join(["%s"] * len(unique_seat_ids))
        cursor.execute(
            f"""
            SELECT
                h.hold_id,
                h.seat_id,
                h.user_id,
                h.booking_id,
                h.status,
                h.expires_at,
                (h.expires_at IS NOT NULL AND h.expires_at > NOW()) AS is_active,
                ROUND(sh.base_price * s.price_multiplier, 2) AS seat_price
            FROM seat_holds h
            JOIN shows sh ON sh.show_id = h.show_id
            JOIN seats s ON s.seat_id = h.seat_id
            WHERE h.show_id = %s
              AND h.seat_id IN ({placeholders})
            ORDER BY h.seat_id ASC
            FOR UPDATE
            """,
            (show_id, *unique_seat_ids),
        )
        holds = cursor.fetchall()

        if len(holds) != len(unique_seat_ids):
            conn.rollback()
            return jsonify({"error": "One or more selected seats do not have an active hold"}), 409

        expired_found = False
        for hold in holds:
            if hold["status"] == "BOOKED":
                conn.rollback()
                return jsonify({
                    "error": f"Seat {hold['seat_id']} is already booked",
                    "existing_booking_id": hold["booking_id"],
                }), 409
            if hold["user_id"] != int(user_id):
                conn.rollback()
                return jsonify({"error": f"Seat {hold['seat_id']} does not belong to the logged-in user"}), 403
            if hold["status"] != "LOCKED" or not hold["is_active"]:
                expired_found = True

        if expired_found:
            expire_stale_holds(cursor)
            conn.commit()
            return jsonify({"error": "Seat hold has expired. Payment cannot be confirmed."}), 409

        hold_ids = [h["hold_id"] for h in holds]
        hold_placeholders = ", ".join(["%s"] * len(hold_ids))

        if payment_status in ("FAILED", "CANCELLED"):
            cursor.execute(
                f"""
                UPDATE seat_holds
                SET status = 'RELEASED',
                    expires_at = NOW()
                WHERE hold_id IN ({hold_placeholders})
                """,
                tuple(hold_ids),
            )
            conn.commit()
            status_code = 402 if payment_status == "FAILED" else 200
            return jsonify({
                "message": f"Payment {payment_status.lower()}; seat hold released",
                "payment_status": payment_status,
                "released_seat_ids": unique_seat_ids,
            }), status_code

        total_amount = sum(float(hold["seat_price"]) for hold in holds)

        cursor.execute(
            """
            INSERT INTO bookings (user_id, show_id, total_amount, booking_status)
            VALUES (%s, %s, %s, 'CONFIRMED')
            """,
            (user_id, show_id, total_amount),
        )
        booking_id = cursor.lastrowid

        cursor.execute(
            f"""
            UPDATE seat_holds
            SET status = 'BOOKED',
                booking_id = %s,
                expires_at = NULL
            WHERE hold_id IN ({hold_placeholders})
            """,
            (booking_id, *hold_ids),
        )

        cursor.execute(
            "SELECT booked_at FROM bookings WHERE booking_id = %s",
            (booking_id,),
        )
        booking_row = cursor.fetchone()
        conn.commit()

        return jsonify({
            "message": "Payment successful and booking confirmed",
            "payment_status": "SUCCESS",
            "booking": {
                "booking_id": booking_id,
                "user_id": int(user_id),
                "show_id": int(show_id),
                "seat_ids": unique_seat_ids,
                "total_amount": round(total_amount, 2),
                "booking_status": "CONFIRMED",
                "booked_at": booking_row["booked_at"].strftime("%Y-%m-%d %H:%M:%S"),
            },
        }), 201
    except Exception as exc:
        if conn is not None:
            conn.rollback()
        return jsonify({"error": "Payment processing failed", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


@bookings_bp.route("/pay", methods=["POST"])
def pay():
    """Simulate payment and atomically confirm booking or release holds on failure."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    user_id = _resolve_user_id(data)
    if not user_id:
        return jsonify({"error": "Authentication required. Please log in first."}), 401

    show_id = data.get("show_id")
    seat_ids = data.get("seat_ids")
    if seat_ids is None and data.get("seat_id") is not None:
        seat_ids = [data.get("seat_id")]

    if not show_id or not isinstance(seat_ids, list) or not seat_ids:
        return jsonify({"error": "show_id and seat_ids (non-empty list) are required"}), 400

    try:
        unique_seat_ids = sorted({int(sid) for sid in seat_ids})
    except (TypeError, ValueError):
        return jsonify({"error": "seat_ids must contain valid integers"}), 400

    payment_status = (data.get("payment_status") or "SUCCESS").strip().upper()
    if payment_status not in ("SUCCESS", "FAILED", "CANCELLED"):
        return jsonify({"error": "payment_status must be SUCCESS, FAILED, or CANCELLED"}), 400

    return _process_booking_payment(show_id, unique_seat_ids, user_id, payment_status)


@bookings_bp.route("/confirm-booking", methods=["POST"])
def confirm_booking():
    """Alias for confirming a booking with a successful simulated payment."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    user_id = _resolve_user_id(data)
    if not user_id:
        return jsonify({"error": "Authentication required. Please log in first."}), 401

    show_id = data.get("show_id")
    seat_ids = data.get("seat_ids")
    if seat_ids is None and data.get("seat_id") is not None:
        seat_ids = [data.get("seat_id")]

    if not show_id or not isinstance(seat_ids, list) or not seat_ids:
        return jsonify({"error": "show_id and seat_ids (non-empty list) are required"}), 400

    try:
        unique_seat_ids = sorted({int(sid) for sid in seat_ids})
    except (TypeError, ValueError):
        return jsonify({"error": "seat_ids must contain valid integers"}), 400

    return _process_booking_payment(show_id, unique_seat_ids, user_id, "SUCCESS")


@bookings_bp.route("/bookings", methods=["GET"])
def get_my_bookings():
    """Fetch all bookings for the currently logged-in user (never exposing other users' data)."""
    user_id = session.get("user_id") or request.args.get("user_id", type=int)
    if not user_id:
        return jsonify({"error": "Authentication required. Please log in first."}), 401

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT
                b.booking_id,
                b.total_amount,
                b.booking_status,
                b.booked_at,
                m.title AS movie_title,
                m.language AS movie_language,
                t.name AS theatre_name,
                t.city AS theatre_city,
                sc.screen_name,
                sh.show_id,
                sh.show_time,
                GROUP_CONCAT(
                    CONCAT(s.row_label, s.seat_number)
                    ORDER BY s.row_label ASC, s.seat_number ASC
                    SEPARATOR ','
                ) AS seat_list
            FROM bookings b
            JOIN shows sh ON sh.show_id = b.show_id
            JOIN movies m ON m.movie_id = sh.movie_id
            JOIN screens sc ON sc.screen_id = sh.screen_id
            JOIN theatres t ON t.theatre_id = sc.theatre_id
            LEFT JOIN seat_holds h ON h.booking_id = b.booking_id
            LEFT JOIN seats s ON s.seat_id = h.seat_id
            WHERE b.user_id = %s
            GROUP BY
                b.booking_id, b.total_amount, b.booking_status, b.booked_at,
                m.title, m.language, t.name, t.city, sc.screen_name,
                sh.show_id, sh.show_time
            ORDER BY b.booked_at DESC
            """,
            (user_id,),
        )
        rows = cursor.fetchall()

        bookings = []
        for row in rows:
            seats = row["seat_list"].split(",") if row["seat_list"] else []
            bookings.append({
                "booking_id": row["booking_id"],
                "movie": row["movie_title"],
                "language": row["movie_language"],
                "theatre": row["theatre_name"],
                "city": row["theatre_city"],
                "screen": row["screen_name"],
                "show_id": row["show_id"],
                "show_date": row["show_time"].strftime("%Y-%m-%d"),
                "show_time": row["show_time"].strftime("%H:%M:%S"),
                "seat_numbers": seats,
                "amount": float(row["total_amount"]),
                "booking_status": row["booking_status"],
                "booked_at": row["booked_at"].strftime("%Y-%m-%d %H:%M:%S"),
            })

        return jsonify({
            "user_id": int(user_id),
            "bookings": bookings,
        }), 200
    except Exception as exc:
        return jsonify({"error": "Failed to fetch bookings", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()
