import { MOCK_MOVIES, MOCK_BOOKINGS } from '@data/mockMovies.js';

/**
 * Frontend API Service Layer
 * Connects to Python Flask + MySQL backend via Vite /api proxy with session cookies.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const SEAT_LOCK_STATUS = {
  AVAILABLE: 'AVAILABLE',
  LOCKED: 'LOCKED',
  SELECTED: 'SELECTED',
  BOOKED: 'BOOKED',
};

async function requestJson(path, options = {}) {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed with status ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const apiService = {
  baseUrl: API_BASE_URL,

  async getMovies() {
    try {
      const data = await requestJson('/movies', { method: 'GET' });
      return data.movies || [];
    } catch {
      return MOCK_MOVIES;
    }
  },

  async getMovieById(id) {
    const movies = await this.getMovies();
    return movies.find((m) => m.movie_id === id || m.id === id) || movies[0] || MOCK_MOVIES[0];
  },

  async getShows(movieId, date = null) {
    const params = new URLSearchParams({ movie_id: String(movieId) });
    if (date) params.set('date', date);
    return requestJson(`/shows?${params.toString()}`, { method: 'GET' });
  },

  async resolveShow(payload) {
    return requestJson('/shows/resolve', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async getSeats(showId) {
    return requestJson(`/seats?show_id=${encodeURIComponent(showId)}`, { method: 'GET' });
  },

  async acquireSeatLock(showId, seatId) {
    const data = await requestJson('/hold-seat', {
      method: 'POST',
      body: JSON.stringify({ show_id: showId, seat_id: seatId }),
    });
    return {
      success: true,
      showId,
      seatId,
      hold: data.hold,
      expiresAt: data.hold?.expires_at || null,
    };
  },

  async releaseSeatLock(showId, seatId) {
    const data = await requestJson('/release-seat', {
      method: 'POST',
      body: JSON.stringify({ show_id: showId, seat_id: seatId }),
    });
    return {
      success: true,
      showId,
      seatId,
      message: data.message,
    };
  },

  async payForBooking({ showId, seatIds, paymentStatus = 'SUCCESS' }) {
    return requestJson('/pay', {
      method: 'POST',
      body: JSON.stringify({
        show_id: showId,
        seat_ids: seatIds,
        payment_status: paymentStatus,
      }),
    });
  },

  async getBookings() {
    try {
      const data = await requestJson('/bookings', { method: 'GET' });
      return data.bookings || [];
    } catch {
      return MOCK_BOOKINGS;
    }
  },
};
