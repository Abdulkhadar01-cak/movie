import threading
import time
from database import get_db_connection

_worker_started = False
_worker_lock = threading.Lock()


def expire_stale_holds(cursor=None):
    """Mark all LOCKED seat holds whose expires_at <= NOW() as EXPIRED.

    If a cursor is provided, runs inside the caller's transaction without committing.
    Otherwise opens its own connection, commits, and returns the number of expired rows.
    """
    sql = """
        UPDATE seat_holds
        SET status = 'EXPIRED'
        WHERE status = 'LOCKED'
          AND expires_at IS NOT NULL
          AND expires_at <= NOW()
    """
    if cursor is not None:
        cursor.execute(sql)
        return cursor.rowcount

    conn = None
    own_cursor = None
    try:
        conn = get_db_connection()
        own_cursor = conn.cursor()
        own_cursor.execute(sql)
        updated = own_cursor.rowcount
        conn.commit()
        return updated
    except Exception:
        if conn is not None:
            conn.rollback()
        raise
    finally:
        if own_cursor is not None:
            own_cursor.close()
        if conn is not None:
            conn.close()


def _expiry_loop(interval_seconds):
    while True:
        try:
            expire_stale_holds()
        except Exception:
            # Keep background worker alive even if a transient DB error occurs
            pass
        time.sleep(interval_seconds)


def start_expiry_worker(interval_seconds=30):
    """Start a single daemon thread that periodically expires stale seat holds."""
    global _worker_started
    with _worker_lock:
        if _worker_started:
            return
        thread = threading.Thread(
            target=_expiry_loop,
            args=(interval_seconds,),
            daemon=True,
            name="seat-hold-expiry-worker",
        )
        thread.start()
        _worker_started = True
