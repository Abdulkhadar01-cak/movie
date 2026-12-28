from datetime import datetime
from flask import Blueprint, jsonify, request
from database import get_db_connection
from expiry import expire_stale_holds

movies_bp = Blueprint("movies", __name__, url_prefix="/api")


@movies_bp.route("/movies", methods=["GET"])
def get_movies():
    """Fetch all movies from MySQL."""
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            """
            SELECT movie_id, title, genre, language, duration_minutes, rating, release_date
            FROM movies
            ORDER BY release_date DESC, title ASC
            """
        )
        rows = cursor.fetchall()
        for row in rows:
            if row["release_date"] is not None:
                row["release_date"] = row["release_date"].isoformat()

        return jsonify({"movies": rows}), 200
    except Exception as exc:
        return jsonify({"error": "Failed to fetch movies", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


@movies_bp.route("/shows", methods=["GET"])
def get_shows():
    """Fetch theatres and show timings for a selected movie_id and optional date (YYYY-MM-DD)."""
    movie_id = request.args.get("movie_id", type=int)
    show_date = request.args.get("date", type=str)

    if not movie_id:
        return jsonify({"error": "movie_id query parameter is required"}), 400

    if show_date:
        try:
            datetime.strptime(show_date, "%Y-%m-%d")
        except ValueError:
            return jsonify({"error": "date must be in YYYY-MM-DD format"}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        query = """
            SELECT
                t.theatre_id,
                t.name AS theatre_name,
                t.city,
                t.address,
                sc.screen_id,
                sc.screen_name,
                sh.show_id,
                sh.show_time,
                sh.base_price,
                sh.status
            FROM shows sh
            JOIN screens sc ON sc.screen_id = sh.screen_id
            JOIN theatres t ON t.theatre_id = sc.theatre_id
            WHERE sh.movie_id = %s
              AND sh.status = 'SCHEDULED'
        """
        params = [movie_id]

        if show_date:
            query += " AND DATE(sh.show_time) = %s"
            params.append(show_date)

        query += " ORDER BY t.name ASC, sh.show_time ASC"
        cursor.execute(query, tuple(params))
        rows = cursor.fetchall()

        theatres_map = {}
        for row in rows:
            tid = row["theatre_id"]
            if tid not in theatres_map:
                theatres_map[tid] = {
                    "theatre_id": tid,
                    "theatre_name": row["theatre_name"],
                    "city": row["city"],
                    "address": row["address"],
                    "shows": [],
                }
            theatres_map[tid]["shows"].append({
                "show_id": row["show_id"],
                "screen_id": row["screen_id"],
                "screen_name": row["screen_name"],
                "show_time": row["show_time"].strftime("%Y-%m-%d %H:%M:%S"),
                "base_price": float(row["base_price"]),
                "status": row["status"],
            })

        return jsonify({
            "movie_id": movie_id,
            "date": show_date,
            "theatres": list(theatres_map.values()),
        }), 200
    except Exception as exc:
        return jsonify({"error": "Failed to fetch shows", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


@movies_bp.route("/seats", methods=["GET"])
def get_seats():
    """Fetch seats for a show with live availability (AVAILABLE, LOCKED, BOOKED)."""
    show_id = request.args.get("show_id", type=int)
    if not show_id:
        return jsonify({"error": "show_id query parameter is required"}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Clean up any expired holds in MySQL before reading seat availability
        expire_stale_holds(cursor)
        conn.commit()

        cursor.execute(
            "SELECT show_id, screen_id, base_price FROM shows WHERE show_id = %s",
            (show_id,),
        )
        show = cursor.fetchone()
        if show is None and show_id == 1:
            # Auto-seed default movie, theatre, screen, and show_id=1 if the catalog is empty
            cursor.execute("SELECT COUNT(*) AS cnt FROM movies")
            if cursor.fetchone()["cnt"] == 0:
                cursor.execute(
                    """
                    INSERT INTO movies (title, genre, language, duration_minutes, rating, release_date)
                    VALUES ('Kantara', 'Action / Folklore', 'Kannada', 148, 'UA', '2022-09-30')
                    """
                )
            cursor.execute("SELECT movie_id FROM movies ORDER BY movie_id ASC LIMIT 1")
            movie_id = cursor.fetchone()["movie_id"]

            cursor.execute("SELECT COUNT(*) AS cnt FROM theatres")
            if cursor.fetchone()["cnt"] == 0:
                cursor.execute(
                    """
                    INSERT INTO theatres (name, city, address)
                    VALUES ('PVR Orion Mall', 'Bengaluru', 'Dr Rajkumar Rd, Rajajinagar')
                    """
                )
            cursor.execute("SELECT theatre_id FROM theatres ORDER BY theatre_id ASC LIMIT 1")
            theatre_id = cursor.fetchone()["theatre_id"]

            cursor.execute("SELECT COUNT(*) AS cnt FROM screens")
            if cursor.fetchone()["cnt"] == 0:
                cursor.execute(
                    """
                    INSERT INTO screens (theatre_id, screen_name, total_seats)
                    VALUES (%s, 'IMAX Screen 1', 60)
                    """,
                    (theatre_id,),
                )
            cursor.execute("SELECT screen_id FROM screens ORDER BY screen_id ASC LIMIT 1")
            screen_id = cursor.fetchone()["screen_id"]

            cursor.execute("SELECT COUNT(*) AS cnt FROM shows")
            if cursor.fetchone()["cnt"] == 0:
                cursor.execute(
                    """
                    INSERT INTO shows (show_id, movie_id, screen_id, show_time, base_price, status)
                    VALUES (1, %s, %s, DATE_ADD(NOW(), INTERVAL 1 DAY), 300.00, 'SCHEDULED')
                    """,
                    (movie_id, screen_id),
                )
            conn.commit()
            cursor.execute(
                "SELECT show_id, screen_id, base_price FROM shows WHERE show_id = %s",
                (show_id,),
            )
            show = cursor.fetchone()

        if show is None:
            return jsonify({"error": "Show not found"}), 404

        # Ensure all 3D auditorium seats (A1..F10) exist in MySQL for this screen
        cursor.execute(
            "SELECT COUNT(*) AS cnt FROM seats WHERE screen_id = %s",
            (show["screen_id"],),
        )
        if cursor.fetchone()["cnt"] < 60:
            seat_rows = []
            for r_idx, row_label in enumerate(["A", "B", "C", "D", "E", "F"]):
                if r_idx >= 4:
                    seat_type, mult = "VIP", 1.25
                elif r_idx >= 2:
                    seat_type, mult = "PREMIUM", 1.15
                else:
                    seat_type, mult = "REGULAR", 1.00
                for col in range(1, 11):
                    seat_rows.append((show["screen_id"], row_label, col, seat_type, mult))
            cursor.executemany(
                """
                INSERT IGNORE INTO seats (screen_id, row_label, seat_number, seat_type, price_multiplier)
                VALUES (%s, %s, %s, %s, %s)
                """,
                seat_rows,
            )
            conn.commit()

        cursor.execute(
            """
            SELECT
                s.seat_id,
                s.row_label,
                s.seat_number,
                s.seat_type,
                ROUND(sh.base_price * s.price_multiplier, 2) AS price,
                CASE
                    WHEN h.status = 'BOOKED' THEN 'BOOKED'
                    WHEN h.status = 'LOCKED' AND h.expires_at > NOW() THEN 'LOCKED'
                    ELSE 'AVAILABLE'
                END AS availability,
                CASE
                    WHEN h.status = 'LOCKED' AND h.expires_at > NOW() THEN h.expires_at
                    ELSE NULL
                END AS expires_at
            FROM seats s
            JOIN shows sh ON sh.screen_id = s.screen_id
            LEFT JOIN seat_holds h
                ON h.seat_id = s.seat_id AND h.show_id = sh.show_id
            WHERE sh.show_id = %s
            ORDER BY s.row_label ASC, s.seat_number ASC
            """,
            (show_id,),
        )
        seats = cursor.fetchall()

        for seat in seats:
            seat["price"] = float(seat["price"])
            if seat["expires_at"] is not None:
                seat["expires_at"] = seat["expires_at"].strftime("%Y-%m-%d %H:%M:%S")

        return jsonify({
            "show_id": show_id,
            "seats": seats,
        }), 200
    except Exception as exc:
        return jsonify({"error": "Failed to fetch seats", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()
