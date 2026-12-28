import os
from dotenv import load_dotenv

load_dotenv()


class Config:
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = int(os.getenv("DB_PORT", 3306))
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "movie_booking_db")
    SEAT_LOCK_MINUTES = int(os.getenv("SEAT_LOCK_MINUTES", 5))
    SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
