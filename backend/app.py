from flask import Flask, jsonify
from flask_cors import CORS
from config import Config
from database import get_db_connection
from routes.auth import auth_bp
from routes.movies import movies_bp
from routes.holds import holds_bp
from routes.bookings import bookings_bp
from expiry import start_expiry_worker

app = Flask(__name__)
app.secret_key = Config.SECRET_KEY
CORS(app, supports_credentials=True)

app.register_blueprint(auth_bp)
app.register_blueprint(movies_bp)
app.register_blueprint(holds_bp)
app.register_blueprint(bookings_bp)


@app.route("/api/test", methods=["GET"])
def test_api():
    """Simple test endpoint to verify the Flask server is running."""
    return jsonify({
        "message": "Online Movie Ticket Booking API is running!"
    }), 200


@app.route("/api/health", methods=["GET"])
def health_check():
    """Test the MySQL database connection."""
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT DATABASE(), NOW()")
        db_name, server_time = cursor.fetchone()
        return jsonify({
            "status": "ok",
            "database": db_name,
            "server_time": str(server_time),
        }), 200
    except Exception as exc:
        return jsonify({"status": "error", "message": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


if __name__ == "__main__":
    start_expiry_worker(interval_seconds=30)
    app.run(debug=True, port=5000)
