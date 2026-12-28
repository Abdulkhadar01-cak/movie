import mysql.connector
from flask import Blueprint, jsonify, request, session
from config import Config
from database import get_db_connection

holds_bp = Blueprint("holds", __name__, url_prefix="/api")


def _resolve_user_id(data):
    """Use authenticated session user_id if present, otherwise accept user_id in JSON for testing."""
    return session.get("user_id") or data.get("user_id")


@holds_bp.route("/hold-seat", methods=["POST"])
def hold_seat():
    """Atomically acquire a 5-minute logical seat hold using InnoDB row-level locking."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    show_id = data.get("show_id")
    seat_id = data.get("seat_id")
    user_id = _resolve_user_id(data)

    if not show_id or not seat_id or not user_id:
        return jsonify({"error": "show_id, seat_id, and user_id (or active login session) are required"}), 400

    lock_minutes = Config.SEAT_LOCK_MINUTES
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        conn.start_transaction()

        # Verify show exists and the physical seat belongs to the show's screen
        cursor.execute(
            """
            SELECT sh.show_id, sh.status AS show_status, s.seat_id
            FROM shows sh
            JOIN seats s ON s.screen_id = sh.screen_id
            WHERE sh.show_id = %s AND s.seat_id = %s
            """,
            (show_id, seat_id),
        )
        valid_pair = cursor.fetchone()
        if valid_pair is None:
            conn.rollback()
            return jsonify({"error": "Invalid show_id or seat_id for this screen"}), 404
        if valid_pair["show_status"] != "SCHEDULED":
            conn.rollback()
            return jsonify({"error": "Show is not open for booking"}), 400

        # Lock the seat_holds row (if it exists) for the duration of this short transaction
        cursor.execute(
            """
            SELECT
                hold_id,
                user_id,
                status,
                expires_at,
                (expires_at IS NOT NULL AND expires_at > NOW()) AS is_active
            FROM seat_holds
            WHERE show_id = %s AND seat_id = %s
            FOR UPDATE
            """,
            (show_id, seat_id),
        )
        existing = cursor.fetchone()

        if existing is not None:
            if existing["status"] == "BOOKED":
                conn.rollback()
                return jsonify({"error": "Seat is already booked"}), 409

            if existing["status"] == "LOCKED" and existing["is_active"]:
                if existing["user_id"] != int(user_id):
                    conn.rollback()
                    return jsonify({
                        "error": "Seat is currently locked by another user",
                        "expires_at": existing["expires_at"].strftime("%Y-%m-%d %H:%M:%S"),
                    }), 409

                # Same user re-selecting their active hold: refresh expiry using DB clock
                cursor.execute(
                    """
                    UPDATE seat_holds
                    SET locked_at = NOW(),
                        expires_at = DATE_ADD(NOW(), INTERVAL %s MINUTE)
                    WHERE hold_id = %s
                    """,
                    (lock_minutes, existing["hold_id"]),
                )
            else:
                # Previous hold expired or was released: allow new user to claim it
                cursor.execute(
                    """
                    UPDATE seat_holds
                    SET user_id = %s,
                        booking_id = NULL,
                        status = 'LOCKED',
                        locked_at = NOW(),
                        expires_at = DATE_ADD(NOW(), INTERVAL %s MINUTE)
                    WHERE hold_id = %s
                    """,
                    (user_id, lock_minutes, existing["hold_id"]),
                )
        else:
            # No prior hold row for this (show_id, seat_id): insert new hold
            cursor.execute(
                """
                INSERT INTO seat_holds (show_id, seat_id, user_id, status, locked_at, expires_at)
                VALUES (%s, %s, %s, 'LOCKED', NOW(), DATE_ADD(NOW(), INTERVAL %s MINUTE))
                """,
                (show_id, seat_id, user_id, lock_minutes),
            )

        # Read back exact database-generated timestamps before committing
        cursor.execute(
            """
            SELECT hold_id, show_id, seat_id, user_id, status, locked_at, expires_at
            FROM seat_holds
            WHERE show_id = %s AND seat_id = %s
            """,
            (show_id, seat_id),
        )
        hold = cursor.fetchone()
        conn.commit()

        return jsonify({
            "message": f"Seat locked for {lock_minutes} minutes",
            "hold": {
                "hold_id": hold["hold_id"],
                "show_id": hold["show_id"],
                "seat_id": hold["seat_id"],
                "user_id": hold["user_id"],
                "status": hold["status"],
                "locked_at": hold["locked_at"].strftime("%Y-%m-%d %H:%M:%S"),
                "expires_at": hold["expires_at"].strftime("%Y-%m-%d %H:%M:%S"),
            },
        }), 200
    except mysql.connector.IntegrityError as exc:
        if conn is not None:
            conn.rollback()
        if exc.errno == 1062:
            return jsonify({"error": "Seat was just locked by another user"}), 409
        return jsonify({"error": "Database constraint error", "details": str(exc)}), 400
    except Exception as exc:
        if conn is not None:
            conn.rollback()
        return jsonify({"error": "Failed to hold seat", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


@holds_bp.route("/release-seat", methods=["POST"])
def release_seat():
    """Release an active temporary seat hold when a user cancels selection."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    show_id = data.get("show_id")
    seat_id = data.get("seat_id")
    user_id = _resolve_user_id(data)

    if not show_id or not seat_id or not user_id:
        return jsonify({"error": "show_id, seat_id, and user_id (or active login session) are required"}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        conn.start_transaction()

        cursor.execute(
            """
            SELECT hold_id, user_id, status
            FROM seat_holds
            WHERE show_id = %s AND seat_id = %s
            FOR UPDATE
            """,
            (show_id, seat_id),
        )
        hold = cursor.fetchone()

        if hold is None:
            conn.rollback()
            return jsonify({"error": "No hold found for this seat"}), 404
        if hold["status"] == "BOOKED":
            conn.rollback()
            return jsonify({"error": "Cannot release a booked seat"}), 409
        if hold["status"] != "LOCKED":
            conn.rollback()
            return jsonify({"message": "Seat is already released or expired"}), 200
        if hold["user_id"] != int(user_id):
            conn.rollback()
            return jsonify({"error": "You cannot release another user's seat hold"}), 403

        cursor.execute(
            """
            UPDATE seat_holds
            SET status = 'RELEASED',
                expires_at = NOW()
            WHERE hold_id = %s
            """,
            (hold["hold_id"],),
        )
        conn.commit()

        return jsonify({
            "message": "Seat hold released successfully",
            "show_id": show_id,
            "seat_id": seat_id,
        }), 200
    except Exception as exc:
        if conn is not None:
            conn.rollback()
        return jsonify({"error": "Failed to release seat", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()
