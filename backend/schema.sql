CREATE DATABASE IF NOT EXISTS movie_booking_db;
USE movie_booking_db;

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
    user_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(150) NOT NULL,
    phone         VARCHAR(20)  NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. MOVIES
CREATE TABLE IF NOT EXISTS movies (
    movie_id         INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title            VARCHAR(200)      NOT NULL,
    genre            VARCHAR(100)      NULL,
    language         VARCHAR(50)       NOT NULL,
    duration_minutes SMALLINT UNSIGNED NOT NULL,
    rating           VARCHAR(10)       NULL,
    release_date     DATE              NULL,
    created_at       TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,

    INDEX idx_movies_title (title)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. THEATRES
CREATE TABLE IF NOT EXISTS theatres (
    theatre_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(150) NOT NULL,
    city       VARCHAR(100) NOT NULL,
    address    VARCHAR(255) NOT NULL,

    INDEX idx_theatres_city (city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. SCREENS (belongs to a theatre)
CREATE TABLE IF NOT EXISTS screens (
    screen_id   INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    theatre_id  INT UNSIGNED      NOT NULL,
    screen_name VARCHAR(50)       NOT NULL,
    total_seats SMALLINT UNSIGNED NOT NULL,

    CONSTRAINT fk_screens_theatre
        FOREIGN KEY (theatre_id) REFERENCES theatres(theatre_id)
        ON DELETE CASCADE,
    CONSTRAINT uq_theatre_screen UNIQUE (theatre_id, screen_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. SHOWS (a movie playing on a screen at a specific time)
CREATE TABLE IF NOT EXISTS shows (
    show_id    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    movie_id   INT UNSIGNED   NOT NULL,
    screen_id  INT UNSIGNED   NOT NULL,
    show_time  DATETIME       NOT NULL,
    base_price DECIMAL(10, 2) NOT NULL,
    status     ENUM('SCHEDULED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'SCHEDULED',

    CONSTRAINT fk_shows_movie
        FOREIGN KEY (movie_id) REFERENCES movies(movie_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_shows_screen
        FOREIGN KEY (screen_id) REFERENCES screens(screen_id)
        ON DELETE CASCADE,
    CONSTRAINT uq_screen_showtime UNIQUE (screen_id, show_time),
    INDEX idx_shows_movie_time (movie_id, show_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. SEATS (physical seats belonging to a screen)
CREATE TABLE IF NOT EXISTS seats (
    seat_id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    screen_id        INT UNSIGNED      NOT NULL,
    row_label        VARCHAR(5)        NOT NULL,
    seat_number      SMALLINT UNSIGNED NOT NULL,
    seat_type        ENUM('REGULAR', 'PREMIUM', 'VIP') NOT NULL DEFAULT 'REGULAR',
    price_multiplier DECIMAL(4, 2)     NOT NULL DEFAULT 1.00,

    CONSTRAINT fk_seats_screen
        FOREIGN KEY (screen_id) REFERENCES screens(screen_id)
        ON DELETE CASCADE,
    CONSTRAINT uq_screen_seat UNIQUE (screen_id, row_label, seat_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. BOOKINGS (confirmed or cancelled ticket orders)
CREATE TABLE IF NOT EXISTS bookings (
    booking_id     BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id        INT UNSIGNED   NOT NULL,
    show_id        INT UNSIGNED   NOT NULL,
    total_amount   DECIMAL(10, 2) NOT NULL,
    booking_status ENUM('CONFIRMED', 'CANCELLED') NOT NULL DEFAULT 'CONFIRMED',
    booked_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_bookings_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE RESTRICT,
    CONSTRAINT fk_bookings_show
        FOREIGN KEY (show_id) REFERENCES shows(show_id)
        ON DELETE RESTRICT,
    INDEX idx_bookings_user (user_id, booked_at),
    INDEX idx_bookings_show (show_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. SEAT_HOLDS (per-show seat locking & reservation tracking)
CREATE TABLE IF NOT EXISTS seat_holds (
    hold_id    BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    show_id    INT UNSIGNED    NOT NULL,
    seat_id    INT UNSIGNED    NOT NULL,
    user_id    INT UNSIGNED    NOT NULL,
    booking_id BIGINT UNSIGNED NULL,
    status     ENUM('LOCKED', 'BOOKED', 'EXPIRED', 'RELEASED') NOT NULL DEFAULT 'LOCKED',
    locked_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME        NULL,

    CONSTRAINT fk_holds_show
        FOREIGN KEY (show_id) REFERENCES shows(show_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_holds_seat
        FOREIGN KEY (seat_id) REFERENCES seats(seat_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_holds_user
        FOREIGN KEY (user_id) REFERENCES users(user_id)
        ON DELETE CASCADE,
    CONSTRAINT fk_holds_booking
        FOREIGN KEY (booking_id) REFERENCES bookings(booking_id)
        ON DELETE SET NULL,

    CONSTRAINT uq_show_seat UNIQUE (show_id, seat_id),
    INDEX idx_holds_status_expires (status, expires_at),
    INDEX idx_holds_user (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
