import { MOCK_BOOKINGS } from '@data/mockMovies.js';

/**
 * Clean Booking Service Layer.
 * Prepared for future Python Flask + MySQL backend integration:
 * - GET    /api/bookings
 * - POST   /api/bookings
 * - POST   /api/bookings/:id/cancel
 * - PATCH  /api/bookings/:id/status
 *
 * Uses in-memory mock data for now. No real payment or refund processing.
 */
const bookingsStore = MOCK_BOOKINGS.map((b) => ({ ...b }));

export const BOOKING_STATUS = {
  CONFIRMED: 'Confirmed',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
};

export const bookingService = {
  async fetchBookings() {
    return Promise.resolve(bookingsStore.map((b) => ({ ...b })));
  },

  getBookingsSync() {
    return bookingsStore;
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
    return Promise.resolve({ ...newBooking });
  },

  canCancelBooking(booking) {
    if (!booking) return { allowed: false, reason: 'Booking not found.' };
    if (booking.status === BOOKING_STATUS.CANCELLED) {
      return { allowed: false, reason: 'This ticket has already been cancelled.' };
    }
    if (booking.status === BOOKING_STATUS.COMPLETED) {
      return { allowed: false, reason: 'Completed screenings cannot be cancelled.' };
    }
    if (booking.status !== BOOKING_STATUS.CONFIRMED) {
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

    // Simulate brief async API latency
    await new Promise((r) => setTimeout(r, 450));

    target.status = BOOKING_STATUS.CANCELLED;
    target.cancelledAt = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    target.lockProtocol = 'Strict 2PL (Released)';
    return { ...target };
  },

  async updateBookingStatus(bookingId, nextStatus) {
    const target = bookingsStore.find((b) => b.bookingId === bookingId);
    if (!target) throw new Error('Booking not found.');
    target.status = nextStatus;
    return Promise.resolve({ ...target });
  },
};
