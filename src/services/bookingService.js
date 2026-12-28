import { MOCK_BOOKINGS } from '@data/mockMovies.js';
import { apiService } from '@services/api.js';

/**
 * Booking Service Layer integrated with Python Flask + MySQL backend:
 * - GET  /api/bookings
 * - POST /api/pay
 */
const STORAGE_KEY = 'cinevault_demo_bookings_v1';

export const BOOKING_STATUS = {
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

function normalizeStatus(apiStatus) {
  const s = String(apiStatus || '').toUpperCase();
  if (s === 'CANCELLED') return BOOKING_STATUS.CANCELLED;
  if (s === 'COMPLETED') return BOOKING_STATUS.COMPLETED;
  return BOOKING_STATUS.CONFIRMED;
}

function normalizeBackendBooking(row) {
  const seats = Array.isArray(row.seat_numbers) ? row.seat_numbers : [];
  return {
    bookingId: `CV-${row.booking_id}`,
    dbBookingId: row.booking_id,
    movieTitle: row.movie || 'Movie',
    theatreName: row.theatre || 'Theatre',
    theatreLocation: row.city ? `${row.theatre}, ${row.city}` : row.theatre || '',
    hall: row.theatre || '',
    screenNumber: row.screen || 'Screen 1',
    city: row.city || '',
    showId: row.show_id,
    showDate: row.show_date || '',
    date: row.show_date || '',
    showtime: row.show_time || '',
    bookingDate: row.booked_at || '',
    seats,
    ticketCount: seats.length,
    totalAmount: Number(row.amount || 0),
    status: normalizeStatus(row.booking_status),
    lockProtocol: 'Strict 2PL (Committed)',
  };
}

function loadInitialBookings() {
  try {
    if (typeof sessionStorage !== 'undefined') {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    }
  } catch {
    // Ignore storage errors
  }
  return MOCK_BOOKINGS.map((b) => ({ ...b }));
}

function persistBookings(list) {
  try {
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
  } catch {
    // Ignore storage errors
  }
}

const bookingsStore = loadInitialBookings();

export const bookingService = {
  async fetchBookings() {
    try {
      const rows = await apiService.getBookings();
      const normalized = rows.map((row) =>
        row.booking_id !== undefined ? normalizeBackendBooking(row) : row
      );
      bookingsStore.splice(0, bookingsStore.length, ...normalized);
      persistBookings(bookingsStore);
      return normalized;
    } catch {
      return bookingsStore.map((b) => ({ ...b }));
    }
  },

  getBookingsSync() {
    return bookingsStore;
  },

  addBookingSync(booking) {
    bookingsStore.unshift(booking);
    persistBookings(bookingsStore);
    return booking;
  },

  async createBooking(payload) {
    if (payload.showId && Array.isArray(payload.dbSeatIds) && payload.dbSeatIds.length > 0) {
      const res = await apiService.payForBooking({
        showId: payload.showId,
        seatIds: payload.dbSeatIds,
        paymentStatus: payload.paymentStatus || 'SUCCESS',
      });
      await this.fetchBookings();
      return res.booking;
    }

    const newBooking = {
      bookingId: `CV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      ...payload,
      ticketCount: payload.seats.length,
      status: BOOKING_STATUS.CONFIRMED,
      lockProtocol: 'Strict 2PL (Committed)',
    };
    bookingsStore.unshift(newBooking);
    persistBookings(bookingsStore);
    return { ...newBooking };
  },

  canCancelBooking(booking) {
    if (!booking) return { allowed: false, reason: 'Booking not found.' };
    const status = String(booking.status || '').toLowerCase();
    if (status === 'cancelled') {
      return { allowed: false, reason: 'This ticket has already been cancelled.' };
    }
    if (status === 'completed') {
      return { allowed: false, reason: 'Completed screenings cannot be cancelled.' };
    }
    if (status !== 'confirmed') {
      return { allowed: false, reason: 'Only upcoming confirmed bookings can be cancelled.' };
    }
    return { allowed: true, reason: '' };
  },

  async cancelBooking(bookingId) {
    const target = bookingsStore.find((b) => b.bookingId === bookingId);
    const check = this.canCancelBooking(target);
    if (!check.allowed) {
      throw new Error(check.reason);
    }

    await new Promise((r) => setTimeout(r, 350));

    target.status = BOOKING_STATUS.CANCELLED;
    target.cancelledAt = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    target.lockProtocol = 'Strict 2PL (Released)';
    persistBookings(bookingsStore);
    return { ...target };
  },

  async updateBookingStatus(bookingId, nextStatus) {
    const target = bookingsStore.find((b) => b.bookingId === bookingId);
    if (!target) throw new Error('Booking not found.');
    target.status = nextStatus;
    persistBookings(bookingsStore);
    return Promise.resolve({ ...target });
  },
};
