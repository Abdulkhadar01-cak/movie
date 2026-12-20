import gsap from 'gsap';
import { authService } from '@services/authService.js';
import { bookingService, BOOKING_STATUS } from '@services/bookingService.js';
import { bookingState } from '@services/bookingState.js';

/**
 * Renders the User Profile floating glassmorphism panel
 * showing member details, booking counts (Upcoming, Completed, Cancelled),
 * quick access to My Bookings / Cancel Ticket, and Sign Out.
 */
export function renderUserProfilePanel() {
  const user = authService.getCurrentUser();
  const city = bookingState.getSelectedCity();
  const all = bookingService.getBookingsSync();

  const confirmedCount = all.filter((b) => b.status === BOOKING_STATUS.CONFIRMED).length;
  const completedCount = all.filter((b) => b.status === BOOKING_STATUS.COMPLETED).length;
  const cancelledCount = all.filter((b) => b.status === BOOKING_STATUS.CANCELLED).length;

  return `
    <div class="glass-hud booking-modal-card interactive" id="user-profile-card">
      <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:1.25rem;">
        <div style="display:flex; align-items:center; gap:0.85rem;">
          <div class="brand-icon" style="width:48px; height:48px; font-size:1.25rem; border-radius:50%; display:grid; place-items:center; background:linear-gradient(135deg, #8B1717, #2b0910); border:1px solid var(--accent-gold); color:var(--accent-gold-light);">
            <i class="fa-solid fa-user"></i>
          </div>
          <div>
            <span class="entrance-kicker" style="margin-bottom:0.25rem; padding:0.2rem 0.65rem;">
              ${user ? 'CINEVAULT Member' : 'Guest Visitor'}
            </span>
            <h2 style="font-family:var(--font-display); font-size:1.4rem; color:#fff;">
              ${user ? user.name : 'Guest User'}
            </h2>
          </div>
        </div>
        <button class="hud-pill-btn" id="close-profile-btn"><i class="fa-solid fa-xmark"></i></button>
      </div>

      <div style="display:grid; gap:0.55rem; padding:0.95rem 1.1rem; border-radius:12px; background:rgba(255,255,255,0.035); border:1px solid rgba(212,175,55,0.2); font-size:0.85rem; margin-bottom:1.2rem;">
        <div style="display:flex; justify-content:space-between;">
          <span style="color:var(--text-muted);">Email</span>
          <strong>${user ? user.email : 'Not signed in'}</strong>
        </div>
        ${
          user?.mobile
            ? `<div style="display:flex; justify-content:space-between;">
                 <span style="color:var(--text-muted);">Mobile</span>
                 <strong>${user.mobile}</strong>
               </div>`
            : ''
        }
        <div style="display:flex; justify-content:space-between;">
          <span style="color:var(--text-muted);">Selected City</span>
          <strong style="color:var(--accent-gold-light);">${city.cityName}</strong>
        </div>
      </div>

      <span class="hud-label" style="margin-top:0;">Ticket Summary</span>
      <div style="display:grid; grid-template-columns:repeat(3, 1fr); gap:0.65rem; margin-bottom:1.35rem;">
        <div style="padding:0.75rem 0.5rem; border-radius:10px; text-align:center; background:rgba(22,163,74,0.14); border:1px solid rgba(34,197,94,0.35);">
          <strong style="display:block; font-size:1.25rem; color:#86efac;">${confirmedCount}</strong>
          <span style="font-size:0.72rem; color:var(--text-secondary);">Confirmed</span>
        </div>
        <div style="padding:0.75rem 0.5rem; border-radius:10px; text-align:center; background:rgba(156,113,53,0.16); border:1px solid rgba(212,175,55,0.35);">
          <strong style="display:block; font-size:1.25rem; color:var(--accent-gold-light);">${completedCount}</strong>
          <span style="font-size:0.72rem; color:var(--text-secondary);">Completed</span>
        </div>
        <div style="padding:0.75rem 0.5rem; border-radius:10px; text-align:center; background:rgba(139,23,23,0.22); border:1px solid rgba(220,38,38,0.4);">
          <strong style="display:block; font-size:1.25rem; color:#fca5a5;">${cancelledCount}</strong>
          <span style="font-size:0.72rem; color:var(--text-secondary);">Cancelled</span>
        </div>
      </div>

      <div style="display:flex; flex-wrap:wrap; gap:0.7rem; justify-content:space-between;">
        <button class="btn-luxury" id="profile-open-bookings-btn" style="flex:1; padding:0.72rem 1.1rem; font-size:0.84rem;">
          <i class="fa-solid fa-ticket"></i> My Bookings & Cancel
        </button>
        ${
          user
            ? `<button class="btn-crimson" id="profile-logout-btn" style="padding:0.72rem 1.1rem; font-size:0.84rem;">
                 <i class="fa-solid fa-right-from-bracket"></i> Sign Out
               </button>`
            : `<button class="hud-pill-btn" id="profile-login-btn" style="padding:0.72rem 1.1rem;">
                 <i class="fa-solid fa-right-to-bracket"></i> Sign In
               </button>`
        }
      </div>
    </div>
  `;
}

export function bindUserProfileEvents(root, { onClose, onOpenBookings, onLogout, onLogin }) {
  const card = root.querySelector('#user-profile-card');
  if (card) {
    gsap.fromTo(card, { opacity: 0, y: 16, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'power3.out' });
  }

  root.querySelector('#close-profile-btn')?.addEventListener('click', onClose);
  root.querySelector('#profile-open-bookings-btn')?.addEventListener('click', onOpenBookings);
  root.querySelector('#profile-logout-btn')?.addEventListener('click', onLogout);
  root.querySelector('#profile-login-btn')?.addEventListener('click', onLogin);
}
