import { MOCK_BOOKINGS } from '@data/mockMovies.js';

/**
 * Clean Booking Service Layer.
 * Prepared for future Python Flask + MySQL backend integration:
 * - GET    /api/bookings
 * - POST   /api/bookings
 * - POST   /api/bookings/:id/cancel
 * - PATCH  /api/bookings/:id/status
 *
 * Uses sessionStorage-backed mock data for demo persistence. No real payment or refund processing.
 */
const STORAGE_KEY = 'cinevault_demo_bookings_v1';

export const BOOKING_STATUS = {
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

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
    return Promise.resolve(bookingsStore.map((b) => ({ ...b })));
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
    const newBooking = {
      bookingId: `CV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      ...payload,
      ticketCount: payload.seats.length,
      status: BOOKING_STATUS.CONFIRMED,
      lockProtocol: 'Strict 2PL (Committed)',
    };
    bookingsStore.unshift(newBooking);
    persistBookings(bookingsStore);
    return Promise.resolve({ ...newBooking });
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
