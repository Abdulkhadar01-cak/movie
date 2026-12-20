import gsap from 'gsap';
import {
  FILM_INDUSTRIES,
  MOCK_DATES,
} from '@data/mockMovies.js';
import { bookingState } from '@services/bookingState.js';
import { authService } from '@services/authService.js';
import { requestUserLocation } from '@utils/geoDistance.js';
import { getSeatMetadata } from '@utils/seatLayout.js';
import { renderAuthPanel, bindAuthEvents } from '@ui/AuthOverlay.js';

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
    this.showAllMovies = false;
    this.bookingStep = null; // null | 'SUMMARY' | 'CONFIRMED'
    this.posterStep = 'THEATRES'; // 'THEATRES' | 'SHOWTIME'
    this.authView = 'login';
    this.authReason = '';
    this.returnContext = null;
    this.locationNotice = '';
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
      ? `<button class="hud-pill-btn interactive" id="hud-logout-btn" title="Signed in as ${user.email}">
           <i class="fa-solid fa-user-check" style="color:var(--accent-gold-light);"></i>
           <span>${user.name.split(' ')[0]} · Sign Out</span>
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
                return `
                <button class="mini-movie-tile" data-jump-movie="${mv.id}">
                  <div style="display:flex; justify-content:space-between; font-size:0.7rem; color:var(--accent-gold-light); margin-bottom:0.25rem;">
                    <span>${mv.language} • ★ ${mv.movieRating}/10</span>
                    <span>${mv.releaseStatus}</span>
                  </div>
                  <strong style="display:block; font-size:0.9rem; color:#fff; margin-bottom:0.2rem;">${mv.title}</strong>
                  <span style="font-size:0.75rem; color:var(--text-muted);">${mv.genre} • ${count} theatres</span>
                </button>
              `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    if (this.showPasses) {
      const { bookings } = bookingState.getState();
      return `
        <div class="glass-hud booking-modal-card interactive">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:1.2rem;">
            <h2 style="font-family:var(--font-display); color:var(--accent-gold-light);">Digital Passes</h2>
            <button class="hud-pill-btn" id="close-passes-btn"><i class="fa-solid fa-xmark"></i></button>
          </div>
          <div style="display:grid; gap:0.85rem; max-height:52vh; overflow-y:auto;">
            ${bookings
              .map(
                (b) => `
                <div style="padding:1rem; border-radius:12px; background:rgba(255,255,255,0.04); border:1px solid rgba(212,175,55,0.22);">
                  <div style="display:flex; justify-content:space-between; font-size:0.78rem; color:var(--accent-gold-light);">
                    <span>${b.bookingId}</span>
                    <span>${b.status}</span>
                  </div>
                  <strong style="display:block; font-family:var(--font-display); margin:0.25rem 0;">${b.movieTitle}</strong>
                  <span style="font-size:0.82rem; color:var(--text-secondary); display:block;">
                    ${b.hall} (${b.city || 'Bengaluru'}) • ${b.screenNumber || 'Screen 1'}
                  </span>
                  <span style="font-size:0.82rem; color:var(--text-muted);">
                    Seats: ${b.seats.join(', ')} • ${b.date || 'Today'} • ${b.showtime} • ₹${b.totalAmount}
                  </span>
                </div>
              `
              )
              .join('')}
          </div>
        </div>
      `;
    }

    if (this.bookingStep === 'SUMMARY' && this.currentSeatMeta) {
      const activeMovie = this.world.activeMovie;
      const st = bookingState.getState();
      const theatre = bookingState.getSelectedTheatre();
      const convenienceFee = 45;
      const total = this.currentSeatMeta.price + convenienceFee;
      return `
        <div class="glass-hud booking-modal-card interactive">
          <span class="entrance-kicker"><i class="fa-solid fa-shield-halved"></i> Strict 2PL Seat Lock</span>
          <h2 style="font-family:var(--font-display); font-size:1.65rem; margin-bottom:1.25rem;">Confirm Reservation</h2>
          <div style="display:grid; gap:0.7rem; font-size:0.9rem; color:var(--text-secondary); margin-bottom:1.75rem;">
            <div style="display:flex; justify-content:space-between;"><span>Movie</span><strong style="color:#fff;">${activeMovie.title}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Theatre</span><strong style="color:#fff; text-align:right;">${theatre.theatreName} (${theatre.area})</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Screen</span><strong style="color:#fff;">${st.selectedShowing?.screenNumber || 'Screen 1'}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Date & Showtime</span><strong style="color:#fff;">${st.selectedDate?.label} • ${st.selectedShowtime?.time || '07:30 PM'}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Selected Seat</span><strong style="color:var(--accent-gold-light);">${this.currentSeatMeta.seatId} (${this.currentSeatMeta.category})</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Ticket Price</span><strong>₹${this.currentSeatMeta.price}</strong></div>
            <div style="display:flex; justify-content:space-between;"><span>Service Fee</span><strong>₹${convenienceFee}</strong></div>
            <div style="display:flex; justify-content:space-between; padding-top:0.75rem; border-top:1px solid rgba(212,175,55,0.22); font-size:1.1rem;">
              <span>Total Amount</span><strong style="color:var(--accent-gold-light);">₹${total}</strong>
            </div>
          </div>
          <div style="display:flex; justify-content:space-between; gap:0.75rem;">
            <button class="hud-pill-btn" id="cancel-booking-btn">Back</button>
            <button class="btn-luxury" id="final-confirm-btn"><i class="fa-solid fa-check"></i> Confirm Booking</button>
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
          <button class="btn-luxury" id="done-booking-btn">Return to 3D Gallery</button>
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

      if (isComingSoon) {
        return `
          <div class="glass-hud poster-focus-card interactive">
            <span class="entrance-kicker">${movie.releaseStatus} • ★ ${movie.movieRating}/10 (${movie.ratingSource})</span>
            <h2 style="font-family:var(--font-display); font-size:1.55rem; margin-bottom:0.3rem;">${movie.title}</h2>
            <p style="font-size:0.8rem; color:var(--accent-gold-light); margin-bottom:0.65rem;">
              ${industryLabel} • ${movie.language} • ${movie.duration} • ${movie.rating}
            </p>
            <p style="font-size:0.85rem; color:var(--text-secondary); line-height:1.5; margin-bottom:1rem;">${movie.synopsis}</p>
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
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem;">
              <span class="entrance-kicker" style="margin:0;">${sh.screenNumber} • ${sh.theatreName}</span>
              <button class="hud-pill-btn" id="back-to-theatres-btn" style="padding:0.3rem 0.7rem; font-size:0.75rem;">
                <i class="fa-solid fa-arrow-left"></i> Theatres
              </button>
            </div>
            <h2 style="font-family:var(--font-display); font-size:1.45rem; margin-bottom:0.2rem;">${movie.title}</h2>
            <p style="font-size:0.8rem; color:var(--text-secondary); margin-bottom:0.85rem;">
              ${sh.area}, ${city.cityName} • ★ ${sh.theatreRating}/5 (Demo) • ${sh.distance.label}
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

      // Default POSTER step: Show dynamic theatre availability & Theatre Information Cards
      return `
        <div class="glass-hud poster-focus-card interactive">
          <span class="entrance-kicker">★ ${movie.movieRating}/10 (${movie.ratingSource}) • ${movie.rating}</span>
          <h2 style="font-family:var(--font-display); font-size:1.55rem; margin-bottom:0.25rem;">${movie.title}</h2>
          <p style="font-size:0.8rem; color:var(--accent-gold-light); margin-bottom:0.55rem;">
            ${industryLabel} • ${movie.language} • ${movie.genre} • ${movie.duration}
          </p>
          <p style="font-size:0.82rem; color:var(--text-secondary); line-height:1.45; margin-bottom:0.85rem;">
            ${movie.synopsis}
          </p>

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
                      <span style="font-size:0.75rem; color:var(--accent-gold-light); white-space:nowrap;">
                        ★ ${th.theatreRating}/5 (Demo)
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
    if (this.bookingStep || this.showPasses || this.showAllMovies || mode === 'LOGIN') return '';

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
      return `
        <div class="glass-hud bottom-bar interactive" style="font-size:0.8rem; color:var(--text-secondary);">
          <span><span class="legend-dot" style="background:#16a34a;"></span>Available</span>
          <span><span class="legend-dot" style="background:#D4AF37;"></span>Selected</span>
          <span><span class="legend-dot" style="background:#d97706;"></span>Locked</span>
          <span><span class="legend-dot" style="background:#8B1717;"></span>Booked</span>
          <span style="color:var(--accent-gold-light); margin-left:0.5rem;">Click any green 3D seat to sit</span>
        </div>
      `;
    }

    if (mode === 'SEATED' && this.currentSeatMeta) {
      const m = this.currentSeatMeta;
      return `
        <div class="glass-hud bottom-bar interactive">
          <span style="font-size:0.85rem;">
            <strong style="color:var(--accent-gold-light);">Seat ${m.seatId}</strong> · ${m.category} · ₹${m.price} · ${m.angleLabel} (${m.distanceMeters}m)
          </span>
          <button class="hud-pill-btn" id="reset-gaze-btn"><i class="fa-solid fa-rotate-left"></i> Reset Gaze</button>
          <button class="hud-pill-btn" id="choose-another-btn">Choose Another</button>
          <button class="btn-luxury" id="confirm-seat-btn" style="padding:0.55rem 1.2rem; font-size:0.82rem;">
            Confirm Seat <i class="fa-solid fa-check"></i>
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

    this.root.querySelector('#hud-logout-btn')?.addEventListener('click', () => {
      authService.logout();
      this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
    });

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
      this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
    });

    this.root.querySelector('#close-passes-btn')?.addEventListener('click', () => {
      this.showPasses = false;
      this.render({ mode: this.world.cameraRig.mode, movie: this.world.activeMovie });
    });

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

    this.root.querySelector('#choose-another-btn')?.addEventListener('click', () => {
      this.world.enterAuditorium(bookingState.getSelectedTheatre());
    });

    this.root.querySelector('#confirm-seat-btn')?.addEventListener('click', () => {
      const meta = this.currentSeatMeta;
      if (!meta) return;
      bookingState.clearSelection();
      bookingState.toggleSeat(meta.seatId);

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

    this.root.querySelector('#final-confirm-btn')?.addEventListener('click', () => {
      const activeMovie = this.world.activeMovie;
      const meta = getSeatMetadata(this.currentSeatMeta.seatId, activeMovie.price);
      const confirmed = bookingState.confirmBooking();
      confirmed.totalAmount = meta.price + 45;
      this.bookingStep = 'CONFIRMED';
      this.render({ mode: 'SEATED', movie: activeMovie, seatMeta: meta });
    });

    this.root.querySelector('#done-booking-btn')?.addEventListener('click', () => {
      this.bookingStep = null;
      this.posterStep = 'THEATRES';
      this.world.enterGallery();
    });

    gsap.fromTo('.hud-center > *, .bottom-bar, .industry-rail', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.38, ease: 'power2.out' });
  }
}
