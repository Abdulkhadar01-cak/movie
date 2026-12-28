USE movie_booking_db;

-- 1. Sample Users
INSERT INTO users (name, email, phone, password_hash) VALUES
('Aarav Sharma', 'aarav@example.com', '9876543210', 'hashed_pw_1'),
('Priya Nair',   'priya@example.com', '9123456780', 'hashed_pw_2');

-- 2. Sample Movies
INSERT INTO movies (title, genre, language, duration_minutes, rating, release_date) VALUES
('Interstellar', 'Sci-Fi', 'English', 169, 'UA', '2014-11-07'),
('Inception',    'Action/Sci-Fi', 'English', 148, 'UA', '2010-07-16');

-- 3. Sample Theatres
INSERT INTO theatres (name, city, address) VALUES
('PVR Orion Mall', 'Bengaluru', 'Dr Rajkumar Rd, Rajajinagar');

-- 4. Sample Screens
INSERT INTO screens (theatre_id, screen_name, total_seats) VALUES
(1, 'IMAX Screen 1', 5);

-- 5. Sample Shows
INSERT INTO shows (movie_id, screen_id, show_time, base_price, status) VALUES
(1, 1, '2026-12-28 18:30:00', 300.00, 'SCHEDULED'),
(2, 1, '2026-12-28 22:00:00', 250.00, 'SCHEDULED');

-- 6. Sample Physical Seats (belonging to Screen 1)
INSERT INTO seats (screen_id, row_label, seat_number, seat_type, price_multiplier) VALUES
(1, 'A', 1, 'REGULAR', 1.00),
(1, 'A', 2, 'REGULAR', 1.00),
(1, 'A', 3, 'REGULAR', 1.00),
(1, 'B', 1, 'PREMIUM', 1.50),
(1, 'B', 2, 'PREMIUM', 1.50);

-- 7. Sample Confirmed Booking (User 1 on Show 1)
INSERT INTO bookings (user_id, show_id, total_amount, booking_status) VALUES
(1, 1, 450.00, 'CONFIRMED');

-- 8. Sample Seat Holds for Show 1:
--    Seat 4 (B1) is BOOKED by User 1
--    Seat 1 (A1) is LOCKED by User 2 for 5 minutes
INSERT INTO seat_holds (show_id, seat_id, user_id, booking_id, status, locked_at, expires_at) VALUES
(1, 4, 1, 1,    'BOOKED', NOW(), NULL),
(1, 1, 2, NULL, 'LOCKED', NOW(), DATE_ADD(NOW(), INTERVAL 5 MINUTE));
