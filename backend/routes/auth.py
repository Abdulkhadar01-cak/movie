import re
import mysql.connector
from flask import Blueprint, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash
from database import get_db_connection

auth_bp = Blueprint("auth", __name__, url_prefix="/api")

EMAIL_REGEX = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@auth_bp.route("/register", methods=["POST"])
def register():
    """Register a new user with validated inputs and a securely hashed password."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    name = (data.get("name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    phone = (data.get("phone") or "").strip() or None
    password = data.get("password") or ""

    if not name or len(name) < 2:
        return jsonify({"error": "Name must be at least 2 characters"}), 400
    if not EMAIL_REGEX.match(email):
        return jsonify({"error": "A valid email address is required"}), 400
    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters"}), 400

    password_hash = generate_password_hash(password)
    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("SELECT user_id FROM users WHERE email = %s", (email,))
        if cursor.fetchone() is not None:
            return jsonify({"error": "Email is already registered"}), 409

        cursor.execute(
            """
            INSERT INTO users (name, email, phone, password_hash)
            VALUES (%s, %s, %s, %s)
            """,
            (name, email, phone, password_hash),
        )
        conn.commit()
        user_id = cursor.lastrowid

        return jsonify({
            "message": "User registered successfully",
            "user": {
                "user_id": user_id,
                "name": name,
                "email": email,
                "phone": phone,
            },
        }), 201
    except mysql.connector.IntegrityError as exc:
        if conn is not None:
            conn.rollback()
        if exc.errno == 1062:
            return jsonify({"error": "Email is already registered"}), 409
        return jsonify({"error": "Database constraint error"}), 400
    except Exception as exc:
        if conn is not None:
            conn.rollback()
        return jsonify({"error": "Registration failed", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


@auth_bp.route("/login", methods=["POST"])
def login():
    """Authenticate user credentials and store user identity in Flask session."""
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Invalid or missing JSON body"}), 400

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    conn = None
    cursor = None
    try:
        conn = get_db_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute(
            "SELECT user_id, name, email, password_hash FROM users WHERE email = %s",
            (email,),
        )
        user = cursor.fetchone()

        if user is None or not check_password_hash(user["password_hash"], password):
            return jsonify({"error": "Invalid email or password"}), 401

        session.clear()
        session["user_id"] = user["user_id"]
        session["user_name"] = user["name"]
        session["user_email"] = user["email"]

        return jsonify({
            "message": "Login successful",
            "user": {
                "user_id": user["user_id"],
                "name": user["name"],
                "email": user["email"],
            },
        }), 200
    except Exception as exc:
        return jsonify({"error": "Login failed", "details": str(exc)}), 500
    finally:
        if cursor is not None:
            cursor.close()
        if conn is not None:
            conn.close()


@auth_bp.route("/logout", methods=["POST"])
def logout():
    """Clear the current Flask session."""
    session.clear()
    return jsonify({"message": "Logged out successfully"}), 200
