# CINEVAULT – Immersive 3D Online Movie Ticket Booking System

## 1. Project Overview

**CINEVAULT** is a frontend **3D Online Movie Ticket Booking System** built as part of a college **DBMS Mini-Project** focused on **Concurrency Control using Locking Protocols**.

Instead of a conventional multi-page booking website, CINEVAULT provides a **continuous Three.js 3D virtual cinema environment** where camera movement is the primary navigation mechanism. Users enter a luxury black-and-gold 3D atrium, select their city from 3D plaques, browse movies across multiple Indian and international film industries, inspect theatre availability, step inside a 3D auditorium, click any available 3D seat to automatically fly into its first-person viewing perspective, and manage their digital tickets.

> **Current Scope:** This repository contains **only the frontend** built with mock data and simulated locking/authentication flows. Backend integration with Python Flask and MySQL is planned separately.

---

## 2. Main Features

### Implemented (Frontend with Mock Data)
- **Immersive 3D Login, Registration & Forgot Password**:
  - Floating glassmorphism authentication panels inside the 3D Atrium (`AuthOverlay.js`, `authService.js`).
  - Email, password, mobile number, password-strength indicator, Terms & Conditions validation, password visibility toggle, and demo credentials (`member@cinevault.in` / `CineVault@2026`).
- **User Profile & Ticket Summary**:
  - Top-bar profile panel (`UserProfileOverlay.js`) displaying member details, selected city, and live counts of **Confirmed**, **Completed**, and **Cancelled** bookings.
- **3D City Selection & Geolocation Support**:
  - 8 interactive 3D city plaques (**Bengaluru**, **Mysuru**, **Mangaluru**, **Hyderabad**, **Chennai**, **Mumbai**, **Delhi**, **Pune**).
  - Optional **Use My Location** via Browser Geolocation API (`geoDistance.js`) to compute Haversine GPS distances and sort theatres by nearest distance, falling back to clearly labeled demonstration distances when location is unavailable.
- **Multiple Film Industries & Movie Discovery**:
  - 140 movies (20 per category) across 7 categories: **Kannada Cinema**, **Hindi Cinema (Bollywood)**, **Telugu Cinema (Tollywood)**, **Tamil Cinema (Kollywood)**, **Malayalam Cinema**, **English / Hollywood**, and **Other Regional Cinema**, plus a **Recent Movies (All Industries)** filter.
  - Paginated 3D poster monoliths in the gallery arc (`6` per page) and a **See All** quick-jump drawer.
- **Movie Posters & Demonstration Ratings**:
  - 3D monoliths and HUD cards render bespoke per-movie vertical SVG/Canvas artwork with `onerror` fallback (`posterHelper.js`, `posterTexture.js`), with `moviePosters.js` ready to map external/local poster URLs.
  - Prominent movie ratings (`X.X/10`) clearly labeled as demonstration ratings.
- **Theatre Discovery, Ratings & Distance**:
  - 26 demonstration theatres across 8 cities mapped to movies via structured `MOCK_MOVIE_THEATRE_SHOWINGS` data.
  - Displays dynamic counts (e.g., *"6 theatres showing Kantara in Bengaluru"*) and clickable Theatre Cards with separate **Theatre Rating (`X.X/5 Demo`)**, distance, screen count, and showtimes.
- **Date & Showtime Selection**:
  - Select available dates, showtimes, screen numbers, and view seat availability before entering the 3D auditorium.
- **Immersive 3D Cinema & Automatic First-Person Seat View**:
  - Continuous 3D auditorium with tiered risers, glowing screen, walking aisles, and 60 interactive 3D seats (`A1–F10`) color-coded by status (**Green**: Available, **Red**: Booked, **Amber**: Locked, **Gold**: Selected).
  - Clicking any available 3D seat immediately highlights it and animates the camera to that exact seat's eye-level `(x, y, z)` coordinates facing the screen, with constrained drag-to-look and **Reset Gaze**.
- **Booking Confirmation & My Bookings Digital Ticket Vault**:
  - Reservation summary modal and digital pass confirmation.
  - **My Bookings** (`MyBookingsOverlay.js`) separated into **Upcoming (Confirmed)**, **Completed**, and **Cancelled** tabs, rendered as digital movie tickets with QR-style stubs.
- **Ticket Cancellation**:
  - Upcoming `Confirmed` tickets can be cancelled via a confirmation dialog (`bookingService.js`), immediately updating status to `Cancelled` and preventing duplicate or invalid cancellations of `Completed` or already `Cancelled` tickets.

### Under Development / Planned (Backend & External Integration)
- Live **Python Flask + MySQL** REST API integration.
- Real DBMS **Strict 2PL / Row-Level Locking** across concurrent user sessions.
- Persistent user authentication and database-backed bookings.
- Real payment gateway / refund processing (not implemented in demo).

---

## 3. Technologies Used

Listed directly from `package.json`:

- **HTML5** (`index.html`)
- **CSS3** (`src/styles/variables.css`, `src/styles/global.css`)
- **Vanilla JavaScript (ES Modules)**
- **Three.js** (`^0.174.0`) — Continuous 3D world, lighting, raycasting, and procedural textures
- **GSAP** (`^3.12.7`) — Smooth camera rig transitions and HUD animations
- **Font Awesome** (`@fortawesome/fontawesome-free` `^6.7.2`) — UI icons
- **Vite** (`^6.2.0`) — Development server and production bundler

---

## 4. Project Structure

```text
Movie-ticket/
├── index.html                    # App shell and Google Fonts (Cinzel & Inter)
├── package.json                  # Dependencies and npm scripts
├── vite.config.js                # Path aliases (@world, @ui, @services, @data, etc.) & API proxy placeholder
├── public/
│   └── assets/
│       ├── images/               # Static image assets directory
│       ├── models/               # Static 3D models directory
│       └── textures/             # Static textures directory
└── src/
    ├── main.js                   # Application entry point mounting CineVaultWorld & FloatingHud
    ├── data/
    │   ├── mockMovies.js         # 7 industries, 140 movies, 8 cities, 26 theatres, showings & mock bookings
    │   └── moviePosters.js       # Optional movieId -> poster URL mapping
    ├── services/
    │   ├── api.js                # Future Flask API service abstraction & lock status constants
    │   ├── authService.js        # Mock authentication, registration & password strength validation
    │   ├── bookingService.js     # Booking fetch, create, cancel & status validation layer
    │   └── bookingState.js       # Client-side state for city, theatre, movie, showtime & selected seats
    ├── styles/
    │   ├── variables.css         # Black (#080808), Charcoal (#171513), Gold (#D4AF37), Deep Red (#8B1717) tokens
    │   └── global.css            # Floating HUD, theatre cards, digital tickets & auth panel styles
    ├── ui/
    │   ├── AuthOverlay.js        # Floating 3D Login, Registration & Forgot Password panels
    │   ├── FloatingHud.js        # Contextual HUD orchestrating all 3D world states
    │   ├── MyBookingsOverlay.js  # Digital ticket vault & cancellation confirmation dialog
    │   └── UserProfileOverlay.js # Member profile & Confirmed/Completed/Cancelled ticket counts
    ├── utils/
    │   ├── geoDistance.js        # Browser Geolocation API & Haversine distance calculation
    │   ├── posterHelper.js       # Poster URL resolver & unique vertical SVG fallback generator
    │   └── seatLayout.js         # Row/col coordinate math, seat categories, pricing & viewing angle metrics
    └── world/
        ├── CameraRig.js          # GSAP camera position/target rig & constrained seated look controls
        ├── CineVaultWorld.js     # Continuous Three.js scene (Atrium, City Plaques, Gallery, Auditorium, Seats)
        └── posterTexture.js      # Procedural CanvasTexture generator for city plaques, posters & screen
```

---

## 5. Installation

### Prerequisites
- **Node.js** (v18+ recommended; tested on v26.14.0)
- **npm** (comes with Node.js)
- **VS Code** (or any modern code editor)

### Setup Commands

1. Install dependencies:
   ```bash
   npm install
   ```

2. Build for production (optional verification):
   ```bash
   npm run build
   ```

3. Preview production build locally (optional):
   ```bash
   npm run preview
   ```

---

## 6. Running the Project

Start the Vite development server:

```bash
npm run dev
```

Open the URL printed in the terminal (by default `http://localhost:5173`) in a WebGL-enabled browser (Chrome, Edge, or Firefox).

---

## 7. Application Workflow

```text
Login / Register
  → City Selection (3D City Plaques + optional GPS location)
  → Industry Selection (7 Film Industries + Recent Movies)
  → Movie Selection (3D Poster Monolith Focus + Movie Rating)
  → Theatre Selection (Available Theatres in City + Theatre Rating & Distance)
  → Showtime Selection (Date, Showtime, Screen Number & Seat Availability)
  → 3D Cinema (Auditorium Overview)
  → Seat Selection (Click 3D Seat → Automatic First-Person Seat View)
  → Booking Confirmation (Summary & Digital Pass)
  → My Bookings (Upcoming / Completed / Cancelled + Cancel Ticket)
```

---

## 8. Frontend and Backend Integration

Currently, the frontend uses structured mock data in `src/data/mockMovies.js` and in-memory service layers in `src/services/`. A commented `/api` proxy is already configured in `vite.config.js` (`http://127.0.0.1:5000`) for connecting to a **Python Flask + MySQL** backend.

### Planned API Integration Points
- `src/services/authService.js` → `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/auth/forgot-password`
- `src/services/api.js` → `GET /api/movies`, `POST /api/locks/acquire`, `POST /api/locks/release`
- `src/services/bookingService.js` → `GET /api/bookings`, `POST /api/bookings`, `POST /api/bookings/<id>/cancel`, `PATCH /api/bookings/<id>/status`

---

## 9. Database Integration Plan (MySQL + Flask)

When connected to the MySQL backend, the frontend data structures map to the following tables:

- **Users**: `user_id`, `full_name`, `email`, `mobile`, `password_hash`, `created_at`
- **Cities**: `city_id`, `city_name`
- **Movies**: `movie_id`, `title`, `industry`, `language`, `genre`, `duration`, `rating`, `movie_rating`, `availability_status`
- **Theatres**: `theatre_id`, `theatre_name`, `city_id`, `area`, `latitude`, `longitude`, `theatre_rating`, `number_of_screens`
- **Shows**: `show_id`, `movie_id`, `theatre_id`, `screen_number`, `show_date`, `show_time`, `format`
- **Seats**: `seat_id`, `show_id`, `row_label`, `col_number`, `status` (`AVAILABLE`, `LOCKED`, `BOOKED`), `locked_by`, `lock_expires_at`
- **Bookings**: `booking_id`, `user_id`, `show_id`, `seats`, `ticket_count`, `total_amount`, `status` (`Confirmed`, `Completed`, `Cancelled`), `booked_at`
- **Ticket Cancellation**: Atomic MySQL transaction updating `Bookings.status = 'Cancelled'` and releasing corresponding `Seats` rows under row-level locking (`SELECT ... FOR UPDATE`).

---

## 10. Contribution

1. Keep Three.js scene logic inside `src/world/` and UI overlays inside `src/ui/`.
2. Keep mock data and API calls isolated in `src/data/` and `src/services/` so backend integration requires minimal UI changes.
3. Dispose of any newly created Three.js geometries, materials, or textures when removing objects from the scene.
4. Run `npm run build` before committing changes to verify there are no bundling errors.

---

## 11. Future Enhancements

- Real-time WebSocket or polling updates for concurrent seat locks across multiple browsers.
- Live Flask + MySQL authentication with JWT/session cookies.
- Verified external movie poster CDN integration in `src/data/moviePosters.js`.
- Multi-seat selection and group booking lock management inside the 3D auditorium.

---

## 12. Project Team

- **Frontend Developer (3D Experience & UI):** _[Team Member Name]_
- **Backend & Database Developer (Flask & MySQL):** _[Team Member Name]_
- **Guide / Faculty Mentor:** _[Mentor Name]_
