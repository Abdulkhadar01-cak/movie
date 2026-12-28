r"""Automated concurrency & locking test script for the Movie Ticket Booking API.

Run while the Flask server is running on http://127.0.0.1:5000:
    .\venv\Scripts\python.exe test_concurrency.py
"""

import json
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor

BASE_URL = "http://127.0.0.1:5000/api"


def post_json(path, payload):
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{BASE_URL}{path}",
        data=data,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read().decode("utf-8"))


def get_json(path):
    req = urllib.request.Request(f"{BASE_URL}{path}", method="GET")
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            return resp.status, json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as err:
        return err.code, json.loads(err.read().decode("utf-8"))


def test_simultaneous_seat_race(show_id=1, seat_id=3):
    """Case 7: Two users request the same seat at the exact same instant."""
    print(f"\n--- Simultaneous Race Test (show_id={show_id}, seat_id={seat_id}) ---")

    # Ensure seat is released first if User 1 held it
    post_json("/release-seat", {"show_id": show_id, "seat_id": seat_id, "user_id": 1})
    post_json("/release-seat", {"show_id": show_id, "seat_id": seat_id, "user_id": 2})

    def attempt_hold(user_id):
        return user_id, post_json(
            "/hold-seat",
            {"show_id": show_id, "seat_id": seat_id, "user_id": user_id},
        )

    with ThreadPoolExecutor(max_workers=2) as pool:
        results = list(pool.map(attempt_hold, [1, 2]))

    winners = []
    losers = []
    for uid, (status, body) in results:
        print(f"User {uid} -> HTTP {status}: {body}")
        if status == 200:
            winners.append(uid)
        elif status == 409:
            losers.append(uid)

    assert len(winners) == 1 and len(losers) == 1, (
        f"Expected exactly 1 winner (200) and 1 conflict (409), got {results}"
    )
    print(f"PASS: Only User {winners[0]} acquired the lock; User {losers[0]} was blocked with 409.")

    # Clean up hold after test
    post_json("/release-seat", {"show_id": show_id, "seat_id": seat_id, "user_id": winners[0]})


if __name__ == "__main__":
    status, health = get_json("/health")
    print(f"Health check -> HTTP {status}: {health}")
    if status != 200:
        raise SystemExit("Backend or MySQL is not ready. Start Flask and check .env first.")

    test_simultaneous_seat_race(show_id=1, seat_id=3)
