import { MOCK_MOVIES, MOCK_BOOKINGS } from '@data/mockMovies.js';

/**
 * Frontend API Service Layer
 * Prepared for future Python Flask + MySQL backend integration.
 * Currently returns mock data and simulates concurrency lock states.
 */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export const SEAT_LOCK_STATUS = {
  AVAILABLE: 'AVAILABLE',
  LOCKED: 'LOCKED', // Held by another concurrent transaction (2PL / Row Lock)
  SELECTED: 'SELECTED', // Held by current user session
  BOOKED: 'BOOKED', // Committed transaction
};

export const apiService = {
  baseUrl: API_BASE_URL,

  async getMovies() {
    return Promise.resolve(MOCK_MOVIES);
  },

  async getMovieById(id) {
    const movie = MOCK_MOVIES.find((m) => m.id === id) || MOCK_MOVIES[0];
    return Promise.resolve(movie);
  },

  async acquireSeatLock(showtimeId, seatId) {
    // Future endpoint: POST ${API_BASE_URL}/locks/acquire
    return Promise.resolve({
      success: true,
      showtimeId,
      seatId,
      lockType: 'EXCLUSIVE_ROW_LOCK',
      expiresInSeconds: 180,
    });
  },

  async releaseSeatLock(showtimeId, seatId) {
    // Future endpoint: POST ${API_BASE_URL}/locks/release
    return Promise.resolve({ success: true, showtimeId, seatId });
  },

  async getBookings() {
    // Future endpoint: GET ${API_BASE_URL}/bookings
    return Promise.resolve(MOCK_BOOKINGS);
  },
};
