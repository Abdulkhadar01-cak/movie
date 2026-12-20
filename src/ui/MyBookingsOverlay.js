import gsap from 'gsap';
import { MOCK_MOVIES } from '@data/mockMovies.js';
import { bookingService, BOOKING_STATUS } from '@services/bookingService.js';
import { getMoviePosterUrl, getFallbackPosterDataUri } from '@utils/posterHelper.js';

/**
 * Renders the My Bookings digital cinema ticket collection,
 * separated into Upcoming, Completed, and Cancelled history tabs,
 * with interactive Ticket Cancellation confirmation dialog.
 */
export function renderMyBookingsPanel({ activeTab = 'Confirmed', cancelTargetId = null, cancelMessage = '' }) {
  const all = bookingService.getBookingsSync();
  const counts = {
    Confirmed: all.filter((b) => b.status === BOOKING_STATUS.CONFIRMED).length,
    Completed: all.filter((b) => b.status === BOOKING_STATUS.COMPLETED).length,
    Cancelled: all.filter((b) => b.status === BOOKING_STATUS.CANCELLED).length,
  };

  const filtered = all.filter((b) => b.status === activeTab);
  const cancelTarget = cancelTargetId ? all.find((b) => b.bookingId === cancelTargetId) : null;

  return `
    <div class="glass-hud bookings-shell interactive" id="bookings-shell">
      <div class="bookings-header">
        <div>
          <span class="entrance-kicker" style="margin-bottom:0.45rem;">
            <i class="fa-solid fa-crown"></i> CINEVAULT Digital Ticket Vault
          </span>
          <h2 style="font-family:var(--font-display); font-size:1.7rem; color:var(--text-primary);">
            My Bookings
          </h2>
        </div>
        <button class="hud-pill-btn" id="close-passes-btn">
          <i class="fa-solid fa-arrow-left"></i> Return to Cinema
        </button>
      </div>

      ${
        cancelMessage
          ? `<div class="auth-success" id="cancel-toast" style="margin-bottom:1rem;">
               <i class="fa-solid fa-circle-check"></i> ${cancelMessage}
             </div>`
          : ''
      }

      <div class="bookings-tabs" id="bookings-tabs">
        <button class="industry-chip ${activeTab === 'Confirmed' ? 'active' : ''}" data-booking-tab="Confirmed">
          Upcoming (${counts.Confirmed})
        </button>
        <button class="industry-chip ${activeTab === 'Completed' ? 'active' : ''}" data-booking-tab="Completed">
          Completed (${counts.Completed})
        </button>
        <button class="industry-chip ${activeTab === 'Cancelled' ? 'active' : ''}" data-booking-tab="Cancelled">
          Cancelled (${counts.Cancelled})
        </button>
      </div>

      ${
        cancelTarget
          ? _renderCancelDialog(cancelTarget)
          : `<div class="tickets-list">
               ${
                 filtered.length
                   ? filtered.map((b) => _renderDigitalTicket(b)).join('')
                   : `<div style="text-align:center; padding:2.5rem 1rem; color:var(--text-muted);">
                        <i class="fa-solid fa-ticket" style="font-size:2.2rem; color:rgba(212,175,55,0.35); margin-bottom:0.75rem;"></i>
                        <p>No ${activeTab.toLowerCase()} bookings found.</p>
                      </div>`
               }
             </div>`
      }
    </div>
  `;
}

function _renderDigitalTicket(b) {
  const movieObj = MOCK_MOVIES.find((m) => m.id === b.movieId) || {
    id: b.movieId,
    title: b.movieTitle,
    movieRating: b.movieRating || 8.0,
    accentColor: '#8B1717',
  };
  const posterUrl = getMoviePosterUrl(movieObj);
  const fallbackUrl = getFallbackPosterDataUri(movieObj);
  const cancelCheck = bookingService.canCancelBooking(b);

  const statusClass =
    b.status === BOOKING_STATUS.CONFIRMED
      ? 'status-confirmed'
      : b.status === BOOKING_STATUS.COMPLETED
      ? 'status-completed'
      : 'status-cancelled';

  return `
    <article class="cinema-ticket ${b.status === BOOKING_STATUS.CANCELLED ? 'is-cancelled' : ''}" data-ticket-id="${b.bookingId}">
      <div class="ticket-poster-col">
        <img
          src="${posterUrl}"
          alt="${b.movieTitle} poster"
          onerror="this.onerror=null;this.src='${fallbackUrl}'"
        />
      </div>

      <div class="ticket-info-col">
        <div class="ticket-top-row">
          <span class="ticket-brand"><i class="fa-solid fa-crown"></i> CINEVAULT • ${b.bookingId}</span>
          <span class="ticket-status-badge ${statusClass}">${b.status}</span>
        </div>

        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.65rem; margin-bottom:0.3rem;">
          <h3 style="font-family:var(--font-display); font-size:1.25rem; color:#fff;">${b.movieTitle}</h3>
          <span class="rating-pill" style="padding:0.18rem 0.55rem; font-size:0.7rem;">
            <i class="fa-solid fa-star"></i> ${b.movieRating || movieObj.movieRating}/10
          </span>
        </div>

        <p style="font-size:0.82rem; color:var(--accent-gold-light); margin-bottom:0.65rem;">
          ${b.theatreName || b.hall} • ${b.theatreLocation || b.city} • ${b.screenNumber || 'Screen 1'}
        </p>

        <div class="ticket-meta-grid">
          <div><span>Show Date</span><strong>${b.showDate || b.date}</strong></div>
          <div><span>Showtime</span><strong>${b.showtime}</strong></div>
          <div><span>Seats (${b.ticketCount || b.seats.length})</span><strong style="color:var(--accent-gold-light);">${b.seats.join(', ')}</strong></div>
          <div><span>Total Paid</span><strong>₹${b.totalAmount}</strong></div>
          <div><span>Booked On</span><strong>${b.bookingDate || b.bookedAt || 'Demo'}</strong></div>
          <div><span>Protocol</span><strong>${b.lockProtocol || 'Strict 2PL'}</strong></div>
        </div>

        <div class="ticket-actions-row">
          ${
            cancelCheck.allowed
              ? `<button type="button" class="btn-crimson" data-request-cancel="${b.bookingId}" style="padding:0.55rem 1.25rem; font-size:0.8rem; letter-spacing:0.05em;">
                   <i class="fa-solid fa-ban"></i> CANCEL BOOKING
                 </button>`
              : `<span style="font-size:0.76rem; color:var(--text-muted);">
                   <i class="fa-solid fa-circle-info"></i> ${cancelCheck.reason}
                 </span>`
          }
        </div>
      </div>

      <div class="ticket-qr-col">
        <div class="ticket-qr-box">
          <i class="fa-solid fa-qrcode"></i>
        </div>
        <span style="font-size:0.68rem; color:var(--text-muted); letter-spacing:0.06em;">
          ${b.status === BOOKING_STATUS.CANCELLED ? 'VOID PASS' : 'SCAN AT GATE'}
        </span>
      </div>
    </article>
  `;
}

function _renderCancelDialog(b) {
  return `
    <div class="cancel-dialog" id="cancel-dialog">
      <span class="entrance-kicker" style="background:rgba(139,23,23,0.3); border-color:rgba(220,38,38,0.5);">
        <i class="fa-solid fa-triangle-exclamation"></i> Confirm Ticket Cancellation
      </span>
      <h3 style="font-family:var(--font-display); font-size:1.4rem; margin-bottom:0.4rem;">
        Do you really want to cancel this booking?
      </h3>
      <p style="font-size:0.84rem; color:var(--text-secondary); margin-bottom:1.15rem;">
        Review your booking for <strong style="color:#fff;">${b.movieTitle}</strong> below. Once cancelled, it will move to the Cancelled section and cannot be cancelled again.
      </p>

      <div style="display:grid; gap:0.55rem; padding:1rem; border-radius:12px; background:rgba(8,8,8,0.65); border:1px solid rgba(212,175,55,0.25); font-size:0.86rem; margin-bottom:1.35rem;">
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Booking ID</span><strong>${b.bookingId}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Theatre</span><strong>${b.theatreName || b.hall} (${b.screenNumber})</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Show Date & Time</span><strong>${b.showDate || b.date} • ${b.showtime}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Seats (${b.ticketCount || b.seats.length})</span><strong style="color:var(--accent-gold-light);">${b.seats.join(', ')}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">Total Amount</span><strong>₹${b.totalAmount}</strong></div>
      </div>

      <div style="display:flex; justify-content:flex-end; gap:0.75rem;">
        <button class="hud-pill-btn" id="abort-cancel-btn">No, Keep Booking</button>
        <button class="btn-crimson" id="confirm-cancel-btn" data-confirm-cancel="${b.bookingId}">
          <i class="fa-solid fa-check"></i> Yes, Cancel Booking
        </button>
      </div>
    </div>
  `;
}

export function bindMyBookingsEvents(root, { onTabChange, onRequestCancel, onAbortCancel, onConfirmCancel, onClose }) {
  const shell = root.querySelector('#bookings-shell');
  if (shell) {
    gsap.fromTo(shell, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power3.out' });
  }

  root.querySelector('#close-passes-btn')?.addEventListener('click', onClose);

  root.querySelector('#bookings-tabs')?.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-booking-tab]');
    if (!tab) return;
    onTabChange(tab.dataset.bookingTab);
  });

  root.querySelectorAll('[data-request-cancel]').forEach((btn) => {
    btn.addEventListener('click', () => onRequestCancel(btn.dataset.requestCancel));
  });

  root.querySelector('#abort-cancel-btn')?.addEventListener('click', onAbortCancel);

  root.querySelector('#confirm-cancel-btn')?.addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const bookingId = btn.dataset.confirmCancel;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Cancelling...';
    await onConfirmCancel(bookingId);
  });
}
