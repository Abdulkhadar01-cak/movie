# Online Movie Ticket Booking System — Shared API Specification

- **Base URL:** `http://127.0.0.1:5000/api`
- **Content-Type:** `application/json`
- **Authentication:** Cookie-based Flask Sessions (`credentials: "include"` in `fetch` / `withCredentials: true`).
  - Frontend must send `credentials: "include"` on all authenticated requests (`POST /api/hold-seat`, `POST /api/release-seat`, `POST /api/pay`, `GET /api/bookings`, `POST /api/logout`).
  - For local CLI/Postman testing without cookies, `hold-seat`, `release-seat`, `pay`, and `bookings` also accept `user_id` if no active session cookie is present.
- **Timestamps:** All timestamps use MySQL server time in `YYYY-MM-DD HH:MM:SS` format.

---

## 1. Authentication APIs

### 1.1 Register User
- **Endpoint:** `POST /api/register`
- **Auth Required:** No
- **Required Parameters:** `name` (min 2 chars), `email` (valid email), `password` (min 6 chars); `phone` (optional)
- **Request JSON:**
```json
{
  "name": "Rohan Verma",
  "email": "rohan@example.com",
  "phone": "9988776655",
  "password": "mypassword"
}
```
- **Success Response (`201 Created`):**
```json
{
  "message": "User registered successfully",
  "user": {
    "user_id": 3,
    "name": "Rohan Verma",
    "email": "rohan@example.com",
    "phone": "9988776655"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "Name must be at least 2 characters"}` / `{"error": "A valid email address is required"}` / `{"error": "Password must be at least 6 characters"}`
  - `409 Conflict`: `{"error": "Email is already registered"}`
  - `500 Internal Server Error`: `{"error": "Registration failed", "details": "..."}`

---

### 1.2 Login User
- **Endpoint:** `POST /api/login`
- **Auth Required:** No (sets Flask session cookie on success)
- **Required Parameters:** `email`, `password`
- **Request JSON:**
```json
{
  "email": "rohan@example.com",
  "password": "mypassword"
}
```
- **Success Response (`200 OK`):**
```json
{
  "message": "Login successful",
  "user": {
    "user_id": 3,
    "name": "Rohan Verma",
    "email": "rohan@example.com"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "Email and password are required"}`
  - `401 Unauthorized`: `{"error": "Invalid email or password"}`
  - `500 Internal Server Error`: `{"error": "Login failed", "details": "..."}`

---

### 1.3 Logout User
- **Endpoint:** `POST /api/logout`
- **Auth Required:** Yes (session cookie)
- **Required Parameters:** None
- **Request JSON:** None
- **Success Response (`200 OK`):**
```json
{
  "message": "Logged out successfully"
}
```

---

## 2. Movies, Shows & Seat Availability APIs

### 2.1 Get All Movies
- **Endpoint:** `GET /api/movies`
- **Auth Required:** No
- **Required Parameters:** None
- **Success Response (`200 OK`):**
```json
{
  "movies": [
    {
      "movie_id": 1,
      "title": "Interstellar",
      "genre": "Sci-Fi",
      "language": "English",
      "duration_minutes": 169,
      "rating": "UA",
      "release_date": "2014-11-07"
    }
  ]
}
```
- **Error Responses:**
  - `500 Internal Server Error`: `{"error": "Failed to fetch movies", "details": "..."}`

---

### 2.2 Get Theatres & Show Timings
- **Endpoint:** `GET /api/shows`
- **Auth Required:** No
- **Query Parameters:**
  - `movie_id` (required, integer)
  - `date` (optional, `YYYY-MM-DD`)
- **Example Request:** `GET /api/shows?movie_id=1&date=2026-12-28`
- **Success Response (`200 OK`):**
```json
{
  "movie_id": 1,
  "date": "2026-12-28",
  "theatres": [
    {
      "theatre_id": 1,
      "theatre_name": "PVR Orion Mall",
      "city": "Bengaluru",
      "address": "Dr Rajkumar Rd, Rajajinagar",
      "shows": [
        {
          "show_id": 1,
          "screen_id": 1,
          "screen_name": "IMAX Screen 1",
          "show_time": "2026-12-28 18:30:00",
          "base_price": 300.0,
          "status": "SCHEDULED"
        }
      ]
    }
  ]
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "movie_id query parameter is required"}` / `{"error": "date must be in YYYY-MM-DD format"}`
  - `500 Internal Server Error`: `{"error": "Failed to fetch shows", "details": "..."}`

---

### 2.3 Get Seat Availability for a Show
- **Endpoint:** `GET /api/seats`
- **Auth Required:** No
- **Query Parameters:** `show_id` (required, integer)
- **Example Request:** `GET /api/seats?show_id=1`
- **Success Response (`200 OK`):**
  - `availability` is always one of `"AVAILABLE"`, `"LOCKED"`, or `"BOOKED"` (expired locks are automatically cleaned up and reported as `"AVAILABLE"`).
```json
{
  "show_id": 1,
  "seats": [
    {
      "seat_id": 1,
      "row_label": "A",
      "seat_number": 1,
      "seat_type": "REGULAR",
      "price": 300.0,
      "availability": "LOCKED",
      "expires_at": "2026-12-27 17:35:00"
    },
    {
      "seat_id": 2,
      "row_label": "A",
      "seat_number": 2,
      "seat_type": "REGULAR",
      "price": 300.0,
      "availability": "AVAILABLE",
      "expires_at": null
    },
    {
      "seat_id": 4,
      "row_label": "B",
      "seat_number": 1,
      "seat_type": "PREMIUM",
      "price": 450.0,
      "availability": "BOOKED",
      "expires_at": null
    }
  ]
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "show_id query parameter is required"}`
  - `404 Not Found`: `{"error": "Show not found"}`
  - `500 Internal Server Error`: `{"error": "Failed to fetch seats", "details": "..."}`

---

## 3. Seat Locking & Release APIs

### 3.1 Hold (Lock) a Seat for 5 Minutes
- **Endpoint:** `POST /api/hold-seat`
- **Auth Required:** Yes (session cookie; `user_id` accepted in JSON for API testing)
- **Required Parameters:** `show_id`, `seat_id`
- **Request JSON:**
```json
{
  "show_id": 1,
  "seat_id": 2
}
```
- **Success Response (`200 OK`):**
```json
{
  "message": "Seat locked for 5 minutes",
  "hold": {
    "hold_id": 3,
    "show_id": 1,
    "seat_id": 2,
    "user_id": 1,
    "status": "LOCKED",
    "locked_at": "2026-12-27 17:30:00",
    "expires_at": "2026-12-27 17:35:00"
  }
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "show_id, seat_id, and user_id (or active login session) are required"}` / `{"error": "Show is not open for booking"}`
  - `404 Not Found`: `{"error": "Invalid show_id or seat_id for this screen"}`
  - `409 Conflict`: `{"error": "Seat is already booked"}` / `{"error": "Seat is currently locked by another user", "expires_at": "..."}` / `{"error": "Seat was just locked by another user"}`
  - `500 Internal Server Error`: `{"error": "Failed to hold seat", "details": "..."}`

---

### 3.2 Release a Seat Hold
- **Endpoint:** `POST /api/release-seat`
- **Auth Required:** Yes (session cookie; must own the active hold)
- **Required Parameters:** `show_id`, `seat_id`
- **Request JSON:**
```json
{
  "show_id": 1,
  "seat_id": 2
}
```
- **Success Response (`200 OK`):**
```json
{
  "message": "Seat hold released successfully",
  "show_id": 1,
  "seat_id": 2
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "show_id, seat_id, and user_id (or active login session) are required"}`
  - `403 Forbidden`: `{"error": "You cannot release another user's seat hold"}`
  - `404 Not Found`: `{"error": "No hold found for this seat"}`
  - `409 Conflict`: `{"error": "Cannot release a booked seat"}`
  - `500 Internal Server Error`: `{"error": "Failed to release seat", "details": "..."}`

---

## 4. Simulated Payment & Booking History APIs

### 4.1 Simulated Payment & Booking Confirmation
- **Endpoint:** `POST /api/pay`
- **Auth Required:** Yes (session cookie)
- **Required Parameters:** `show_id`, `seat_ids` (non-empty array of integers)
- **Optional Parameters:** `payment_status` (`"SUCCESS"` default, `"FAILED"`, or `"CANCELLED"`)
- **Request JSON:**
```json
{
  "show_id": 1,
  "seat_ids": [2, 3],
  "payment_status": "SUCCESS"
}
```
- **Success Response (`201 Created` when `payment_status` is `"SUCCESS"`):**
```json
{
  "message": "Payment successful and booking confirmed",
  "payment_status": "SUCCESS",
  "booking": {
    "booking_id": 2,
    "user_id": 1,
    "show_id": 1,
    "seat_ids": [2, 3],
    "total_amount": 600.0,
    "booking_status": "CONFIRMED",
    "booked_at": "2026-12-27 17:32:10"
  }
}
```
- **Cancelled Response (`200 OK` when `payment_status` is `"CANCELLED"`):**
```json
{
  "message": "Payment cancelled; seat hold released",
  "payment_status": "CANCELLED",
  "released_seat_ids": [2, 3]
}
```
- **Error Responses:**
  - `400 Bad Request`: `{"error": "show_id and seat_ids (non-empty list) are required"}` / `{"error": "payment_status must be SUCCESS, FAILED, or CANCELLED"}`
  - `401 Unauthorized`: `{"error": "Authentication required. Please log in first."}`
  - `402 Payment Required` (when `payment_status` is `"FAILED"`): `{"message": "Payment failed; seat hold released", "payment_status": "FAILED", "released_seat_ids": [2, 3]}`
  - `403 Forbidden`: `{"error": "Seat 2 does not belong to the logged-in user"}`
  - `409 Conflict`: `{"error": "Seat hold has expired. Payment cannot be confirmed."}` / `{"error": "Seat 2 is already booked", "existing_booking_id": 2}`
  - `500 Internal Server Error`: `{"error": "Payment processing failed", "details": "..."}`

---

### 4.2 Get My Bookings (Booking History)
- **Endpoint:** `GET /api/bookings`
- **Auth Required:** Yes (session cookie)
- **Required Parameters:** None
- **Success Response (`200 OK`):**
```json
{
  "user_id": 1,
  "bookings": [
    {
      "booking_id": 2,
      "movie": "Interstellar",
      "language": "English",
      "theatre": "PVR Orion Mall",
      "city": "Bengaluru",
      "screen": "IMAX Screen 1",
      "show_id": 1,
      "show_date": "2026-12-28",
      "show_time": "18:30:00",
      "seat_numbers": ["A2", "A3"],
      "amount": 600.0,
      "booking_status": "CONFIRMED",
      "booked_at": "2026-12-27 17:32:10"
    }
  ]
}
```
- **Empty State (`200 OK`):**
```json
{
  "user_id": 1,
  "bookings": []
}
```
- **Error Responses:**
  - `401 Unauthorized`: `{"error": "Authentication required. Please log in first."}`
  - `500 Internal Server Error`: `{"error": "Failed to fetch bookings", "details": "..."}`
