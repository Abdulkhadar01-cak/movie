import mysql.connector
from config import Config


def get_db_connection():
    """Create and return a MySQL connection with autocommit disabled for transactions."""
    return mysql.connector.connect(
        host=Config.DB_HOST,
        port=Config.DB_PORT,
        user=Config.DB_USER,
        password=Config.DB_PASSWORD,
        database=Config.DB_NAME,
        autocommit=False,
    )
