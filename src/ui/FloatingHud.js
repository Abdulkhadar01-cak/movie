import gsap from 'gsap';
import {
  FILM_INDUSTRIES,
  MOCK_DATES,
} from '@data/mockMovies.js';
import { bookingState } from '@services/bookingState.js';
import { bookingService } from '@services/bookingService.js';
import { authService } from '@services/authService.js';
import { requestUserLocation } from '@utils/geoDistance.js';
import { getSeatMetadata } from '@utils/seatLayout.js';
import { getMoviePosterUrl, getFallbackPosterDataUri } from '@utils/posterHelper.js';
import { renderAuthPanel, bindAuthEvents } from '@ui/AuthOverlay.js';
import { renderMyBookingsPanel, bindMyBookingsEvents } from '@ui/MyBookingsOverlay.js';
import { renderUserProfilePanel, bindUserProfileEvents } from '@ui/UserProfileOverlay.js';

/**
 * Minimal, contextual floating HUD layered over the continuous 3D CineVault world.
 */
export class FloatingHud {
  constructor(root, world) {
    this.root = root;
    this.world = world;
    this.selectedShowtime = null;
    this.currentSeatMeta = null;
    this.showPasses = false;
    this.showProfile = false;
    this.bookingsTab = 'Confirmed';
    this.cancelTargetId = null;
    this.cancelMessage = '';
    this.showAllMovies = false;
    this.bookingStep = null; // null | 'SUMMARY' | 'CONFIRMED'
    this.posterStep = 'THEATRES'; // 'THEATRES' | 'SHOWTIME'
    this.authView = 'login';
    this.authReason = '';
    this.returnContext = null;
    this.locationNotice = '';
    this.lockTimerInterval = null;
  }

  _formatLockCountdown() {
    const expiresAt = bookingState.getState().lockExpiresAt;
    if (!expiresAt) return null;
    const remainingMs = Math.max(0, expiresAt - Date.now());
    const totalSeconds = Math.ceil(remainingMs / 1000);
    const mins = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
    const secs = String(totalSeconds % 60).padStart(2, '0');
    return {
      text: `${mins}:${secs}`,
      expired: remainingMs <= 0,
      low: totalSeconds <= 60,
    };
  }

  _stopLockCountdown() {
    if (this.lockTimerInterval) {
      clearInterval(this.lockTimerInterval);
      this.lockTimerInterval = null;
    }
  }

  _syncLockCountdown() {
    this._stopLockCountdown();
    const timerEl = this.root.querySelector('#seat-lock-timer');
    const expiresAt = bookingState.getState().lockExpiresAt;
    if (!timerEl || !expiresAt) return;

    const update = () => {
      const info = this._formatLockCountdown();
      const el = this.root.querySelector('#seat-lock-timer');
      if (!el || !info) {
        this._stopLockCountdown();
        return;
      }

      if (info.expired) {
        el.innerHTML = `<i class="fa-solid fa-clock"></i> Lock Expired (00:00)`;
        el.style.color = '#ff7b7b';
        el.style.borderColor = 'rgba(255, 107, 107, 0.5)';
        const confirmBtn = this.root.querySelector('#final-confirm-btn');
        if (confirmBtn) {
          confirmBtn.disabled = true;
          confirmBtn.style.opacity = '0.5';
        }
        bookingState.clearSelection();
        this._stopLockCountdown();
        return;
      }

      el.innerHTML = `<i class="fa-solid fa-clock"></i> Seat Locked: ${info.text}`;
      el.style.color = info.low ? '#ffb86c' : 'var(--accent-gold-light)';
    };

    update();
    this.lockTimerInterval = setInterval(update, 1000);
  }

  render(state = { mode: 'ENTRANCE' }) {
    const { mode, movie, seatMeta } = state;
    if (movie && (!this.selectedShowtime || !movie.showtimes.some((s) => s.id === this.selectedShowtime.id))) {
      this.selectedShowtime = movie.showtimes[0];
    }
    if (seatMeta) {
      this.currentSeatMeta = seatMeta;
    }

    const backControl = this._renderBackControl(mode);
    const city = bookingState.getSelectedCity();
    const user = authService.getCurrentUser();

    const cityPill =
      mode === 'GALLERY' || mode === 'POSTER'
        ? `<button class="hud-pill-btn interactive" id="hud-city-btn" title="Change City">
             <i class="fa-solid fa-location-dot" style="color:var(--accent-gold-light);"></i>
             <span>${city.cityName}</span>
           </button>`
        : '';

    const authButton = user
      ? `<button class="hud-pill-btn interactive" id="hud-profile-btn" title="View User Profile (${user.email})">
           <i class="fa-solid fa-user-check" style="color:var(--accent-gold-light);"></i>
           <span>${user.name.split(' ')[0]} · Profile</span>
         </button>`
      : `<button class="hud-pill-btn interactive" id="hud-login-btn">
           <i class="fa-solid fa-right-to-bracket" style="color:var(--accent-gold-light);"></i>
           <span>Sign In</span>
         </button>`;

    this.root.innerHTML = `
      <div class="hud-top">
        <button class="hud-brand interactive" id="hud-home-btn" title="Return to Entrance">
          <i class="fa-solid fa-crown"></i>
          <span>CINEVAULT</span>
        </button>

        <div class="hud-actions-top">
          ${backControl}
          ${cityPill}
          ${mode !== 'LOGIN' ? authButton : ''}
          <button class="hud-pill-btn interactive" id="hud-passes-btn">
            <i class="fa-solid fa-ticket"></i>
            <span>My Passes (${bookingState.getState().bookings.length})</span>
          </button>
        </div>
      </div>

      <div class="hud-center">
        ${this._renderCenterContent(mode, movie)}
      </div>

      <div class="hud-bottom">
        ${this._renderBottomContent(mode)}
      </div>
    `;

    this._bindEvents(mode, movie);
    this._syncLockCountdown();
  }

  _renderBackControl(mode) {
    if (mode === 'POSTER') {
      return `<button class="hud-pill-btn interactive" id="hud-back-gallery"><i class="fa-solid fa-arrow-left"></i> Gallery</button>`;
    }
    if (mode === 'AUDITORIUM') {
      return `<button class="hud-pill-btn interactive" id="hud-back-gallery"><i class="fa-solid fa-arrow-left"></i> Change Film</button>`;
    }
    if (mode === 'SEATED') {
      return `<button class="hud-pill-btn interactive" id="hud-back-auditorium"><i class="fa-solid fa-arrow-left"></i> Theatre Overview</button>`;
    }
    return '';
  }

  _renderCenterContent(mode, movie) {
    if (mode === 'LOGIN') {
      return renderAuthPanel({
        view: this.authView,
        reason: this.authReason,
        rememberedEmail: authService.getRememberedEmail(),
      });
    }

    if (this.showAllMovies && mode === 'GALLERY') {
      const info = this.world.getGalleryInfo();
      const city = bookingState.getSelectedCity();
      const title =
        info.filterId === 'recent'
          ? `Recent Releases in ${city.cityName}`
          : `${FILM_INDUSTRIES.find((i) => i.id === info.filterId)?.label || 'All Films'} — ${city.cityName}`;
      return `
        <div class="glass-hud interactive" style="width:min(860px, 94vw); padding:1.75rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.1rem;">
            <div>
              <h2 style="font-family:var(--font-display); color:var(--accent-gold-light); font-size:1.45rem;">${title}</h2>
              <span style="font-size:0.8rem; color:var(--text-muted);">Click any film to fly the 3D camera directly to its poster</span>
            </div>
            <button class="hud-pill-btn" id="close-all-movies-btn"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div class="all-movies-grid" id="all-movies-grid">
            ${info.allMovies
              .map((mv) => {
                const count = bookingState.getTheatreCountForMovieInCity(mv.id, city.cityId);
                const posterUrl = getMoviePosterUrl(mv);
                const fallbackUrl = getFallbackPosterDataUri(mv);
                return `
                <button class="mini-movie-tile" data-jump-movie="${mv.id}">
                  <img
                    class="mini-poster-thumb"
                    src="${posterUrl}"
                    alt="${mv.title} poster"
                    loading="lazy"
                    onerror="this.onerror=null;this.src='${fallbackUrl}'"
                  />
                  <div>
                    <div style="display:flex; justify-content:space-between; font-size:0.68rem; color:var(--accent-gold-light); margin-bottom:0.2rem;">
                      <span>★ ${mv.movieRating}/10</span>
                      <span>${mv.releaseStatus}</span>
                    </div>
                    <strong style="display:block; font-size:0.86rem; color:#fff; margin-bottom:0.15rem;">${mv.title}</strong>
                    <span style="font-size:0.72rem; color:var(--text-muted);">${mv.language} • ${count} theatres</span>
                  </div>
                </button>
              `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (this.showProfile) {
      return renderUserProfilePanel();
    }

    if (this.showPasses) {
      return renderMyBookingsPanel({
        activeTab: this.bookingsTab,
        cancelTargetId: this.cancelTargetId,
        cancelMessage: this.cancelMessage,
      });
    }

    if (this.bookingStep === 'SUMMARY' && this.currentSeatMeta) {
      const activeMovie = this.world.activeMovie;
      const st = bookingState.getState();
      const theatre = bookingState.getSelectedTheatre();
      const selectedIds = st.selectedSeats.length > 0 ? [...st.selectedSeats].sort() : [this.currentSeatMeta.seatId];
      const seatMetas = selectedIds.map((id) => getSeatMetadata(id, activeMovie.price));
      const ticketSubtotal = seatMetas.reduce((sum, s) => sum + s.price, 0);
      const convenienceFee = 45;
      const total = ticketSubtotal + convenienceFee;
      const lockInfo = this._formatLockCountdown();
      return `
        <div class="glass-hud booking-modal-card interactive">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.75rem; flex-wrap:wrap; margin-bottom:0.35rem;">
            <span class="entrance-kicker" style="margin-bottom:0;"><i class="fa-solid fa-shield-halved"></i> Strict 2PL Seat Lock</span>
            <span id="seat-lock-timer" style="font-size:0.82rem; font-weight:600; padding:0.25rem 0.65rem; border-radius:999px; background:rgba(212,175,55,0.12); border:1px solid rgba(212,175,55,0.38); color:var(--accent-gold-light);">
              <i class="fa-solid fa-clock"></i> Seat Locked: ${lockInfo ? lockInfo.text : '05:00'}
            </span>
          </div>
          <h2 style="font-family:var(--font-display); font-size:1.65rem; margin-bottom:1.25rem;">Confirm Reservation</h2>
          <div style="display:grid; gap:0.7rem; font-size:0.9rem; color:var(--text-secondary); margin-bottom:1.75rem;">
            <div style="display:flex; justify-content:space-between;"><span>Movie</span><strong style="color:#fff;">${activeMovie.title}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Theatre</span><strong style="color:#fff; text-align:right;">${theatre.theatreName} (${theatre.area})</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Screen</span><strong style="color:#fff;">${st.selectedShowing?.screenNumber || 'Screen 1'}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Date & Showtime</span><strong style="color:#fff;">${st.selectedDate?.label} • ${st.selectedShowtime?.time || '07:30 PM'}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Selected Seats (${selectedIds.length})</span><strong style="color:var(--accent-gold-light);">${selectedIds.join(', ')}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Tickets (${selectedIds.length})</span><strong>₹${ticketSubtotal}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Service Fee</span><strong>₹${convenienceFee}</strong></div>
            <div style="display:flex; justify-content:space-between; padding-top:0.75rem; border-top:1px solid rgba(212,175,55,0.22); font-size:1.1rem;">
              <span>Total Amount</span><strong style="color:var(--accent-gold-light);">₹${total}</strong>
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; gap:0.75rem;">
            <button class="hud-pill-btn" id="cancel-booking-btn">Back</button>
            <button class="btn-luxury" id="final-confirm-btn"><i class="fa-solid fa-check"></i> Confirm Booking (₹${total})</button>
          </div>
        </div>
      `;
    }

    if (this.bookingStep === 'CONFIRMED') {
      const b = bookingState.getState().lastConfirmedBooking;
      return `
        <div class="glass-hud booking-modal-card interactive" style="text-align:center;">
          <span class="entrance-kicker"><i class="fa-solid fa-circle-check"></i> Booking Confirmed</span>
          <h2 style="font-family:var(--font-display); font-size:1.85rem; margin-bottom:0.35rem;">${b.movieTitle}</h2>
          <p style="color:var(--accent-gold-light); font-size:0.88rem; margin-bottom:1.25rem;">Pass ID: ${b.bookingId}</p>
          <div style="padding:1.15rem; border-radius:14px; background:rgba(255,255,255,0.04); border:1px dashed rgba(212,175,55,0.45); margin-bottom:1.6rem;">
            <i class="fa-solid fa-qrcode" style="font-size:3.5rem; color:#fff; margin-bottom:0.6rem;"></i>
            <p style="font-size:0.88rem; color:var(--text-primary); margin-bottom:0.25rem;">${b.hall} • ${b.screenNumber}</p>
            <p style="font-size:0.86rem; color:var(--text-secondary);">
              Seat <strong style="color:var(--accent-gold-light);">${b.seats.join(', ')}</strong> • ${b.date} • ${b.showtime}
            </p>
          </div>
          <div style="display:flex; flex-wrap:wrap; justify-content:center; gap:0.75rem;">
            <button class="hud-pill-btn" id="view-my-bookings-btn">
              <i class="fa-solid fa-ticket"></i> View in My Bookings
            </button>
            <button class="btn-luxury" id="done-booking-btn">Return to 3D Gallery</button>
          </div>
        </div>
      `;
    }

    if (mode === 'ENTRANCE') {
      return `
        <div class="entrance-overlay interactive">
          <span class="entrance-kicker"><i class="fa-solid fa-sparkles"></i> Virtual Luxury Cinema</span>
          <h1 class="entrance-title">CINEVAULT</h1>
          <p class="entrance-sub">Step inside an interactive 3D cinema world across 8 cities, 7 film industries, and luxury theatres.</p>
          <button class="btn-luxury" id="enter-world-btn">
            Enter CineVault <i class="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      `;
    }

    if (mode === 'POSTER' && movie) {
      const st = bookingState.getState();
      const city = bookingState.getSelectedCity();
      const industryLabel = FILM_INDUSTRIES.find((i) => i.id === movie.industry)?.label || movie.industry;
      const isComingSoon = movie.releaseStatus === 'Coming Soon';
      const availableTheatres = bookingState.getTheatresForMovieInCity(movie.id, city.cityId);

      const posterUrl = getMoviePosterUrl(movie);
      const fallbackUrl = getFallbackPosterDataUri(movie);

      if (isComingSoon) {
        return `
          <div class="glass-hud poster-focus-card interactive">
            <div class="poster-focus-header">
              <img
                class="poster-focus-img"
                src="${posterUrl}"
                alt="${movie.title} poster"
                onerror="this.onerror=null;this.src='${fallbackUrl}'"
              />
              <div>
                <div class="rating-badge-pair">
                  <span class="rating-pill"><i class="fa-solid fa-star"></i> Movie Rating: ${movie.movieRating}/10 (${movie.ratingSource})</span>
                </div>
                <h2 style="font-family:var(--font-display); font-size:1.45rem; margin-bottom:0.25rem;">${movie.title}</h2>
                <p style="font-size:0.78rem; color:var(--accent-gold-light);">
                  ${industryLabel} • ${movie.language} • ${movie.duration} • ${movie.rating}
                </p>
              </div>
            </div>
            <p style="font-size:0.84rem; color:var(--text-secondary); line-height:1.5; margin-bottom:1rem;">${movie.synopsis}</p>
            <div style="padding:0.9rem; border-radius:10px; background:rgba(139,23,23,0.22); border:1px solid rgba(212,175,55,0.3); margin-bottom:1rem;">
              <strong style="color:var(--accent-gold-light); font-size:0.85rem; display:block;">
                <i class="fa-solid fa-hourglass-half"></i> Upcoming Premiere (Demo Entry)
              </strong>
              <span style="font-size:0.78rem; color:var(--text-secondary);">Bookings open closer to theatrical release.</span>
            </div>
            <button class="hud-pill-btn" id="hud-back-gallery-inline" style="width:100%; justify-content:center;">
              <i class="fa-solid fa-arrow-left"></i> Explore Other Films
            </button>
          </div>
        `;
      }

      if (this.posterStep === 'SHOWTIME' && st.selectedShowing) {
        const sh = st.selectedShowing;
        return `
          <div class="glass-hud poster-focus-card interactive">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.65rem;">
              <span class="entrance-kicker" style="margin:0;">${sh.screenNumber} • ${sh.theatreName}</span>
              <button class="hud-pill-btn" id="back-to-theatres-btn" style="padding:0.3rem 0.7rem; font-size:0.75rem;">
                <i class="fa-solid fa-arrow-left"></i> Theatres
              </button>
            </div>
            <div class="rating-badge-pair">
              <span class="rating-pill"><i class="fa-solid fa-star"></i> Movie Rating: ${movie.movieRating}/10 (Demo)</span>
              <span class="rating-pill"><i class="fa-solid fa-building-columns"></i> Theatre Rating: ${sh.theatreRating}/5 (Demo)</span>
            </div>
            <h2 style="font-family:var(--font-display); font-size:1.45rem; margin-bottom:0.2rem;">${movie.title}</h2>
            <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:0.85rem;">
              ${sh.area}, ${city.cityName} • ${sh.distance.label}
            </p>

            <span class="hud-label">Select Date</span>
            <div class="showtime-row" id="hud-dates" style="margin:0.25rem 0 0.75rem;">
              ${sh.availableDates
                .map(
                  (d) => `<button class="showtime-chip ${st.selectedDate?.id === d.id ? 'active' : ''}" data-date-id="${d.id}">${d.label} (${d.dateText})</button>`
                )
                .join('')}
            </div>

            <span class="hud-label">Select Showtime (${sh.screenNumber})</span>
            <div class="showtime-row" id="hud-showtimes" style="margin:0.25rem 0 1.25rem;">
              ${sh.showtimes
                .map(
                  (s) => `
                  <button class="showtime-chip ${st.selectedShowtime?.id === s.id ? 'active' : ''}" data-st-id="${s.id}" style="text-align:left;">
                    <strong>${s.time}</strong> · ${s.format}
                    <span style="display:block; font-size:0.7rem; color:var(--text-muted);">${s.seatAvailability}</span>
                  </button>
                `
                )
                .join('')}
            </div>

            <button class="btn-crimson" id="enter-auditorium-btn" style="width:100%;">
              <i class="fa-solid fa-door-open"></i> Enter 3D Cinema
            </button>
          </div>
        `;
      }

      // Default POSTER step: Show movie poster, rating, dynamic theatre availability & Theatre Cards
      return `
        <div class="glass-hud poster-focus-card interactive">
          <div class="poster-focus-header">
            <img
              class="poster-focus-img"
              src="${posterUrl}"
              alt="${movie.title} poster"
              onerror="this.onerror=null;this.src='${fallbackUrl}'"
            />
            <div>
              <div class="rating-badge-pair">
                <span class="rating-pill"><i class="fa-solid fa-star"></i> Movie Rating: ${movie.movieRating}/10 (${movie.ratingSource})</span>
              </div>
              <h2 style="font-family:var(--font-display); font-size:1.45rem; margin-bottom:0.2rem;">${movie.title}</h2>
              <p style="font-size:0.78rem; color:var(--accent-gold-light); margin-bottom:0.4rem;">
                ${industryLabel} • ${movie.language} • ${movie.genre} • ${movie.duration} • ${movie.rating}
              </p>
              <p style="font-size:0.79rem; color:var(--text-secondary); line-height:1.4;">
                ${movie.synopsis}
              </p>
            </div>
          </div>

          <div style="padding:0.55rem 0.85rem; border-radius:8px; background:rgba(212,175,55,0.12); border:1px solid rgba(212,175,55,0.3); font-size:0.84rem; color:var(--accent-gold-light); font-weight:600;">
            <i class="fa-solid fa-film"></i> ${availableTheatres.length} theatres showing ${movie.title} in ${city.cityName}
          </div>

          <div class="theatre-cards-list" id="theatre-cards-list">
            ${availableTheatres
              .map(
                (th) => `
                <button class="theatre-card" data-theatre-id="${th.theatreId}">
                  <div class="theatre-thumb" style="background: ${th.image};">
                    <i class="fa-solid fa-building-columns"></i>
                    <span style="font-size:0.65rem; margin-top:0.25rem;">${th.numberOfScreens} Screens</span>
                  </div>
                  <div>
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.4rem;">
                      <strong style="font-size:0.92rem; color:#fff;">${th.theatreName}</strong>
                      <span style="font-size:0.74rem; color:var(--accent-gold-light); white-space:nowrap;">
                        Theatre: ★ ${th.theatreRating}/5 (Demo)
                      </span>
                    </div>
                    <div class="theatre-meta-row">
                      <span><i class="fa-solid fa-location-dot" style="color:var(--accent-gold);"></i> ${th.area}, ${city.cityName}</span>
                      <span>• ${th.distance.label}</span>
                      <span>• ${th.screenNumber}</span>
                    </div>
                    <div class="theatre-times-mini">
                      ${th.showtimes.slice(0, 4).map((s) => `<span>${s.time}</span>`).join('')}
                    </div>
                  </div>
                </button>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    return '';
  }

  _renderBottomContent(mode) {
    if (this.bookingStep || this.showPasses || this.showProfile || this.showAllMovies || mode === 'LOGIN') return '';

    if (mode === 'CITY') {
      const hasGps = Boolean(bookingState.getState().userLocation);
      return `
        <div class="glass-hud recent-bar interactive">
          <span style="font-size:0.84rem; color:var(--text-secondary);">
            <i class="fa-solid fa-city" style="color:var(--accent-gold);"></i>
            Click any 3D City Plaque to explore films
          </span>
          <button class="hud-pill-btn" id="use-location-btn" style="padding:0.4rem 0.9rem;">
            <i class="fa-solid fa-location-crosshairs" style="color:var(--accent-gold-light);"></i>
            ${hasGps ? 'GPS Active (Distance Sorted)' : 'Use My Location'}
          </button>
          ${this.locationNotice ? `<span style="font-size:0.76rem; color:var(--accent-gold-light);">${this.locationNotice}</span>` : ''}
        </div>
      `;
    }

    if (mode === 'GALLERY') {
      const info = this.world.getGalleryInfo();
      const activeId = info.filterId;
      return `
        <div class="gallery-bottom-stack">
          <div class="glass-hud industry-rail interactive" id="hud-industry-rail">
            ${FILM_INDUSTRIES.map(
              (ind) => `
                <button
                  class="industry-chip ${ind.id === activeId ? 'active' : ''}"
                  data-industry-id="${ind.id}"
                  title="${ind.label}"
                >
                  ${ind.short}
                </button>
              `
            ).join('')}
          </div>

          <div class="glass-hud recent-bar interactive">
            <button
              class="industry-chip ${activeId === 'recent' ? 'active' : ''}"
              id="hud-recent-btn"
              title="View Recent Releases Across All Industries"
            >
              <i class="fa-solid fa-fire"></i> Recent Movies (All Industries)
            </button>

            <span style="color:rgba(212,175,55,0.35);">|</span>

            <button class="hud-pill-btn" id="gallery-prev-btn" style="padding:0.35rem 0.75rem;" title="Previous 3D Posters">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <span style="font-size:0.78rem; color:var(--text-secondary);">
              Page <strong style="color:var(--accent-gold-light);">${info.page + 1}/${info.totalPages}</strong> · ${info.totalMovies} films
            </span>
            <button class="hud-pill-btn" id="gallery-next-btn" style="padding:0.35rem 0.75rem;" title="Next 3D Posters">
              <i class="fa-solid fa-chevron-right"></i>
            </button>

            <button class="hud-pill-btn" id="open-all-movies-btn" style="padding:0.35rem 0.85rem;">
              <i class="fa-solid fa-grip"></i> See All (${info.totalMovies})
            </button>
          </div>
        </div>
      `;
    }

    if (mode === 'AUDITORIUM') {
      const selected = bookingState.getState().selectedSeats;
      const lockInfo = this._formatLockCountdown();
      if (selected.length > 0) {
        const activeMovie = this.world.activeMovie;
        const subtotal = selected.reduce((sum, id) => sum + getSeatMetadata(id, activeMovie.price).price, 0);
        return `
          <div class="glass-hud bottom-bar interactive" style="font-size:0.84rem; color:var(--text-primary); flex-wrap:wrap;">
            <span>Selected (<strong style="color:var(--accent-gold-light);">${selected.length}/6</strong>): <strong style="color:var(--accent-gold-light);">${selected.join(', ')}</strong> · ₹${subtotal}</span>
            ${lockInfo ? `<span id="seat-lock-timer" style="font-size:0.8rem; font-weight:600; padding:0.25rem 0.6rem; border-radius:999px; background:rgba(212,175,55,0.12); border:1px solid rgba(212,175,55,0.38); color:var(--accent-gold-light);"><i class="fa-solid fa-clock"></i> Seat Locked: ${lockInfo.text}</span>` : ''}
            <button class="hud-pill-btn" id="clear-seats-btn">Clear</button>
            <button class="btn-luxury" id="proceed-multi-btn" style="padding:0.55rem 1.2rem; font-size:0.82rem;">
              Book ${selected.length} Seat${selected.length > 1 ? 's' : ''} <i class="fa-solid fa-arrow-right"></i>
            </button>
          </div>
        `;
      }
      return `
        <div class="glass-hud bottom-bar interactive" style="font-size:0.82rem; color:var(--text-secondary);">
          <span><span class="legend-dot" style="background:#16a34a;"></span>Available</span>
          <span><span class="legend-dot" style="background:#D4AF37;"></span>Selected</span>
          <span><span class="legend-dot" style="background:#d97706;"></span>Locked</span>
          <span><span class="legend-dot" style="background:#8B1717;"></span>Booked</span>
          <span style="color:var(--accent-gold-light); margin-left:0.5rem;">Click green 3D seats to select (up to 6)</span>
        </div>
      `;
    }

    if (mode === 'SEATED' && this.currentSeatMeta) {
      const m = this.currentSeatMeta;
      const selected = bookingState.getState().selectedSeats;
      const lockInfo = this._formatLockCountdown();
      const timerBadge = lockInfo
        ? `<span id="seat-lock-timer" style="font-size:0.8rem; font-weight:600; padding:0.25rem 0.6rem; border-radius:999px; background:rgba(212,175,55,0.12); border:1px solid rgba(212,175,55,0.38); color:var(--accent-gold-light);"><i class="fa-solid fa-clock"></i> Seat Locked: ${lockInfo.text}</span>`
        : '';
      const countLabel = selected.length > 1 ? ` (${selected.length} seats: ${selected.join(', ')})` : '';
      return `
        <div class="glass-hud bottom-bar interactive">
          <span style="font-size:0.85rem;">
            <strong style="color:var(--accent-gold-light);">Seat ${m.seatId}</strong>${countLabel} · ${m.category} · ₹${m.price}
          </span>
          ${timerBadge}
          <button class="hud-pill-btn" id="reset-gaze-btn"><i class="fa-solid fa-rotate-left"></i> Reset Gaze</button>
          <button class="hud-pill-btn" id="choose-another-btn">+ Add More Seats</button>
          <button class="btn-luxury" id="confirm-seat-btn" style="padding:0.55rem 1.2rem; font-size:0.82rem;">
            Proceed (${Math.max(1, selected.length)}) <i class="fa-solid fa-check"></i>
          </button>
        </div>
      `;
    }

    return '';
  }

  _bindEvents(mode, movie) {
    this.root.querySelector('#hud-home-btn')?.addEventListener('click', () => {
      this.bookingStep = null;
      this.showPasses = false;
      this.returnContext = null;
      this.world.enterEntrance();
    });

    this.root.querySelector('#hud-city-btn')?.addEventListener('click', () => {
      this.posterStep = 'THEATRES';
      this.showPasses = false;
      this.showAllMovies = false;
      this.world.enterCitySelect();
    });

    this.root.querySelector('#use-location-btn')?.addEventListener('click', async () => {
      const btn = this.root.querySelector('#use-location-btn');
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Detecting...';
      try {
        const coords = await requestUserLocation();
        bookingState.setUserLocation(coords);
        this.locationNotice = 'GPS location enabled — theatres sorted by nearest distance.';
      } catch {
        bookingState.setUserLocation(null);
        this.locationNotice = 'Location denied — using demo distances. Select your city above.';
      }
      this.render({ mode: 'CITY' });
    });

    this.root.querySelector('#hud-login-btn')?.addEventListener('click', () => {
      this.authView = 'login';
      this.authReason = '';
      this.returnContext = { type: 'CITY' };
      this.showPasses = false;
      this.showAllMovies = false;
      this.world.enterLogin();
    });

    this.root.querySelector('#hud-profile-btn')?.addEventListener('click', () => {
      this.showProfile = !this.showProfile;
      this.showPasses = false;
      this.showAllMovies = false;
      this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
    });

    if (this.showProfile) {
      bindUserProfileEvents(this.root, {
        onClose: () => {
          this.showProfile = false;
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
        onOpenBookings: () => {
          this.showProfile = false;
          this.showPasses = true;
          this.bookingsTab = 'Confirmed';
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
        onLogout: () => {
          this.showProfile = false;
          authService.logout();
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
        onLogin: () => {
          this.showProfile = false;
          this.authView = 'login';
          this.world.enterLogin();
        },
      });
    }

    if (mode === 'LOGIN') {
      bindAuthEvents(this.root, {
        onSwitchView: (nextView) => {
          this.authView = nextView;
          this.render({ mode: 'LOGIN' });
        },
        onSuccess: () => {
          const ctx = this.returnContext;
          this.returnContext = null;
          this.authReason = '';
          if (ctx?.type === 'CONFIRM_BOOKING' && ctx.seatId) {
            this.bookingStep = 'SUMMARY';
            this.world.selectAndSitInSeat(ctx.seatId);
          } else {
            this.world.enterCitySelect();
          }
        },
        onReturnLobby: () => {
          this.returnContext = null;
          this.authReason = '';
          this.world.enterEntrance();
        },
      });
    }

    this.root.querySelector('#hud-passes-btn')?.addEventListener('click', () => {
      this.showPasses = !this.showPasses;
      this.showProfile = false;
      this.cancelTargetId = null;
      this.cancelMessage = '';
      if (this.showPasses) {
        this.bookingsTab = 'Confirmed';
      }
      this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
    });

    if (this.showPasses) {
      bindMyBookingsEvents(this.root, {
        onTabChange: (tab) => {
          this.bookingsTab = tab;
          this.cancelTargetId = null;
          this.cancelMessage = '';
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
        onRequestCancel: (bookingId) => {
          this.cancelTargetId = bookingId;
          this.cancelMessage = '';
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
        onAbortCancel: () => {
          this.cancelTargetId = null;
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
        onConfirmCancel: async (bookingId) => {
          try {
            const cancelled = await bookingService.cancelBooking(bookingId);
            this.cancelTargetId = null;
            this.bookingsTab = 'Cancelled';
            this.cancelMessage = `Ticket ${cancelled.bookingId} (${cancelled.movieTitle}) has been cancelled.`;
            this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
          } catch (err) {
            this.cancelTargetId = null;
            this.cancelMessage = err.message;
            this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
          }
        },
        onClose: () => {
          this.showPasses = false;
          this.cancelTargetId = null;
          this.cancelMessage = '';
          this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
        },
      });
    }

    this.root.querySelector('#enter-world-btn')?.addEventListener('click', () => {
      if (!authService.isAuthenticated()) {
        this.authView = 'login';
        this.authReason = 'Sign in to enter CINEVAULT, choose your city, and explore theatres.';
        this.returnContext = { type: 'CITY' };
        this.world.enterLogin();
      } else {
        this.world.enterCitySelect();
      }
    });

    this.root.querySelector('#hud-back-gallery')?.addEventListener('click', () => {
      this.posterStep = 'THEATRES';
      this.world.enterGallery();
    });

    this.root.querySelector('#hud-back-gallery-inline')?.addEventListener('click', () => {
      this.posterStep = 'THEATRES';
      this.world.enterGallery();
    });

    this.root.querySelector('#hud-back-auditorium')?.addEventListener('click', () => {
      this.world.enterAuditorium(bookingState.getSelectedTheatre());
    });

    this.root.querySelector('#hud-industry-rail')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-industry-id]');
      if (!btn) return;
      const industryId = btn.dataset.industryId;
      bookingState.selectIndustry(industryId);
      this.world.setGalleryFilter(industryId, 0);
      this.render({ mode: 'GALLERY' });
    });

    this.root.querySelector('#hud-recent-btn')?.addEventListener('click', () => {
      bookingState.selectIndustry('recent');
      this.world.setGalleryFilter('recent', 0);
      this.render({ mode: 'GALLERY' });
    });

    this.root.querySelector('#gallery-prev-btn')?.addEventListener('click', () => {
      this.world.prevGalleryPage();
      this.render({ mode: 'GALLERY' });
    });

    this.root.querySelector('#gallery-next-btn')?.addEventListener('click', () => {
      this.world.nextGalleryPage();
      this.render({ mode: 'GALLERY' });
    });

    this.root.querySelector('#open-all-movies-btn')?.addEventListener('click', () => {
      this.showAllMovies = true;
      this.render({ mode: 'GALLERY' });
    });

    this.root.querySelector('#close-all-movies-btn')?.addEventListener('click', () => {
      this.showAllMovies = false;
      this.render({ mode: 'GALLERY' });
    });

    this.root.querySelector('#all-movies-grid')?.addEventListener('click', (e) => {
      const tile = e.target.closest('[data-jump-movie]');
      if (!tile) return;
      this.showAllMovies = false;
      this.posterStep = 'THEATRES';
      this.world.focusMovieById(tile.dataset.jumpMovie);
    });

    this.root.querySelector('#theatre-cards-list')?.addEventListener('click', (e) => {
      const card = e.target.closest('[data-theatre-id]');
      if (!card || !movie) return;
      bookingState.selectMovie(movie.id);
      bookingState.selectTheatreShowing(card.dataset.theatreId, movie.id);
      this.posterStep = 'SHOWTIME';
      this.render({ mode, movie });
    });

    this.root.querySelector('#back-to-theatres-btn')?.addEventListener('click', () => {
      this.posterStep = 'THEATRES';
      this.render({ mode, movie });
    });

    this.root.querySelector('#hud-dates')?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-date-id]');
      if (!btn) return;
      bookingState.selectDate(btn.dataset.dateId);
      this.render({ mode, movie });
    });

    this.root.querySelector('#hud-showtimes')?.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-st-id]');
      if (!chip || !movie) return;
      const sh = bookingState.getState().selectedShowing;
      const found = sh?.showtimes.find((s) => s.id === chip.dataset.stId);
      if (found) bookingState.selectShowtime(found);
      this.render({ mode, movie });
    });

    this.root.querySelector('#enter-auditorium-btn')?.addEventListener('click', () => {
      this.world.enterAuditorium(bookingState.getSelectedTheatre());
    });

    this.root.querySelector('#reset-gaze-btn')?.addEventListener('click', () => {
      this.world.resetSeatedGaze();
    });

    this.root.querySelector('#clear-seats-btn')?.addEventListener('click', () => {
      this._stopLockCountdown();
      bookingState.clearSelection();
      this.world.refreshSeatColors();
      this.render({ mode: 'AUDITORIUM', movie: this.world.activeMovie });
    });

    this.root.querySelector('#proceed-multi-btn')?.addEventListener('click', () => {
      const selected = bookingState.getState().selectedSeats;
      if (selected.length === 0) return;
      const meta = getSeatMetadata(selected[selected.length - 1], this.world.activeMovie.price);
      this.currentSeatMeta = meta;
      if (!authService.isAuthenticated()) {
        this.authView = 'login';
        this.authReason = `Sign in to lock and confirm ${selected.join(', ')} for ${this.world.activeMovie.title}.`;
        this.returnContext = { type: 'CONFIRM_BOOKING', seatId: meta.seatId };
        this.world.enterLogin();
        return;
      }
      this.bookingStep = 'SUMMARY';
      this.render({ mode: 'AUDITORIUM', movie: this.world.activeMovie, seatMeta: meta });
    });

    this.root.querySelector('#choose-another-btn')?.addEventListener('click', () => {
      this.world.enterAuditorium(bookingState.getSelectedTheatre());
    });

    this.root.querySelector('#confirm-seat-btn')?.addEventListener('click', () => {
      const meta = this.currentSeatMeta;
      if (!meta) return;
      if (!bookingState.getState().selectedSeats.includes(meta.seatId)) {
        bookingState.clearSelection();
        bookingState.toggleSeat(meta.seatId);
      }

      if (!authService.isAuthenticated()) {
        this.authView = 'login';
        this.authReason = `Sign in to lock and confirm Seat ${meta.seatId} for ${this.world.activeMovie.title}.`;
        this.returnContext = { type: 'CONFIRM_BOOKING', seatId: meta.seatId };
        this.world.enterLogin();
        return;
      }

      this.bookingStep = 'SUMMARY';
      this.render({ mode: 'SEATED', movie: this.world.activeMovie, seatMeta: meta });
    });

    this.root.querySelector('#cancel-booking-btn')?.addEventListener('click', () => {
      this.bookingStep = null;
      this.render({ mode: 'SEATED', movie: this.world.activeMovie, seatMeta: this.currentSeatMeta });
    });

    this.root.querySelector('#final-confirm-btn')?.addEventListener('click', async () => {
      const activeMovie = this.world.activeMovie;
      const st = bookingState.getState();
      const selectedIds = st.selectedSeats.length > 0 ? st.selectedSeats : [this.currentSeatMeta.seatId];
      const ticketSubtotal = selectedIds.reduce((sum, id) => sum + getSeatMetadata(id, activeMovie.price).price, 0);
      const meta = getSeatMetadata(this.currentSeatMeta.seatId, activeMovie.price);
      try {
        await bookingState.confirmBookingWithBackend(ticketSubtotal + 45);
        this.world.refreshSeatColors();
        this.bookingsTab = 'Confirmed';
        this.bookingStep = 'CONFIRMED';
        this.render({ mode: 'SEATED', movie: activeMovie, seatMeta: meta });
      } catch (err) {
        alert(err.message || 'Payment confirmation failed. Please re-select your seats.');
      }
    });

    this.root.querySelector('#view-my-bookings-btn')?.addEventListener('click', async () => {
      await bookingService.fetchBookings();
      this.bookingStep = null;
      this.posterStep = 'THEATRES';
      this.bookingsTab = 'Confirmed';
      this.showPasses = true;
      this.showProfile = false;
      this.cancelTargetId = null;
      this.cancelMessage = '';
      this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
    });

    this.root.querySelector('#done-booking-btn')?.addEventListener('click', () => {
      this.bookingStep = null;
      this.posterStep = 'THEATRES';
      this.world.enterGallery();
    });

    gsap.fromTo('.hud-center > *, .bottom-bar, .industry-rail', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' });
  }
}
