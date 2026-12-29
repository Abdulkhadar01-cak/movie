import {
  FILM_INDUSTRIES,
  MOCK_CITIES,
  MOCK_THEATRES_LIST,
  MOCK_MOVIES,
  MOCK_MOVIE_THEATRE_SHOWINGS,
  MOCK_DATES,
} from '@data/mockMovies.js';
import { apiService } from '@services/api.js';
import { authService } from '@services/authService.js';
import { bookingService } from '@services/bookingService.js';
import { computeTheatreDistance } from '@utils/geoDistance.js';

const defaultCity = MOCK_CITIES[0];
const defaultTheatre = defaultCity.theatres[0];

const FIVE_MINUTES_MS = 5 * 60 * 1000;

/**
 * Client-side booking state store integrated with Flask APIs for
 * live seat availability, 5-minute DB-backed locking, and release.
 */
const state = {
  selectedIndustry: FILM_INDUSTRIES[0].id,
  selectedCityId: defaultCity.cityId,
  userLocation: null, // { lat, lng } when browser permission granted
  selectedMovieId: MOCK_MOVIES[0].id,
  selectedTheatreId: defaultTheatre.theatreId,
  selectedShowing: null,
  selectedDate: MOCK_DATES[0],
  selectedShowtime: MOCK_MOVIES[0].showtimes[2],
  selectedSeats: [],
  lockExpiresAt: null,
  activeShowId: 1,
  seatLabelToDbId: {},
  liveSeatsByLabel: {},
  lastLockError: null,
  bookings: bookingService.getBookingsSync(),
  lastConfirmedBooking: bookingService.getBookingsSync()[0],
};

function parseDbTimestamp(tsString) {
  if (!tsString) return Date.now() + FIVE_MINUTES_MS;
  const isoLike = String(tsString).replace(' ', 'T');
  const parsed = Date.parse(isoLike);
  return Number.isNaN(parsed) ? Date.now() + FIVE_MINUTES_MS : parsed;
}

export const bookingState = {
  getState() {
    return state;
  },

  getSelectedCity() {
    return MOCK_CITIES.find((c) => c.cityId === state.selectedCityId) || MOCK_CITIES[0];
  },

  getSelectedMovie() {
    return MOCK_MOVIES.find((m) => m.id === state.selectedMovieId) || MOCK_MOVIES[0];
  },

  getSelectedTheatre() {
    return (
      MOCK_THEATRES_LIST.find((t) => t.theatreId === state.selectedTheatreId) ||
      this.getSelectedCity().theatres[0]
    );
  },

  setUserLocation(coords) {
    state.userLocation = coords;
  },

  selectIndustry(industryId) {
    state.selectedIndustry = industryId;
  },

  selectCity(cityId) {
    const found = MOCK_CITIES.find((c) => c.cityId === cityId);
    if (!found) return;
    state.selectedCityId = found.cityId;
    state.selectedTheatreId = found.theatres[0]?.theatreId || null;
    state.selectedShowing = null;
  },

  getTheatresForMovieInCity(movieId, cityId = state.selectedCityId) {
    const cityTheatres = MOCK_THEATRES_LIST.filter((t) => t.cityId === cityId);
    const cityTheatreIds = new Set(cityTheatres.map((t) => t.theatreId));

    const showings = MOCK_MOVIE_THEATRE_SHOWINGS.filter(
      (s) => s.movieId === movieId && cityTheatreIds.has(s.theatreId)
    );

    const enriched = showings
      .map((showing) => {
        const theatre = cityTheatres.find((t) => t.theatreId === showing.theatreId);
        if (!theatre) return null;
        const distance = computeTheatreDistance(theatre, state.userLocation);
        return {
          ...theatre,
          ...showing,
          distance,
        };
      })
      .filter(Boolean);

    if (state.userLocation) {
      enriched.sort((a, b) => a.distance.km - b.distance.km);
    }

    return enriched;
  },

  getTheatreCountForMovieInCity(movieId, cityId = state.selectedCityId) {
    return this.getTheatresForMovieInCity(movieId, cityId).length;
  },

  selectTheatreShowing(theatreId, movieId = state.selectedMovieId) {
    const list = this.getTheatresForMovieInCity(movieId, state.selectedCityId);
    const match = list.find((item) => item.theatreId === theatreId) || list[0];
    if (!match) return null;
    state.selectedTheatreId = match.theatreId;
    state.selectedShowing = match;
    state.selectedDate = match.availableDates[0] || MOCK_DATES[0];
    state.selectedShowtime = match.showtimes[0] || null;
    state.activeShowId = match.showtimes[0]?.showId || null;
    state.seatLabelToDbId = {};
    state.liveSeatsByLabel = {};
    return match;
  },

  selectDate(dateId) {
    const found = MOCK_DATES.find((d) => d.id === dateId);
    if (found) state.selectedDate = found;
  },

  selectMovie(movieId, showtime = null) {
    const movie = MOCK_MOVIES.find((m) => m.id === movieId) || MOCK_MOVIES[0];
    state.selectedMovieId = movie.id;
    state.selectedShowtime = showtime || movie.showtimes[0];
    state.activeShowId = state.selectedShowtime?.showId || null;
    state.seatLabelToDbId = {};
    state.liveSeatsByLabel = {};
    state.selectedSeats = [];
    state.lockExpiresAt = null;
    state.lastLockError = null;
  },

  selectShowtime(showtime) {
    state.selectedShowtime = showtime;
    state.activeShowId = showtime?.showId || null;
    state.seatLabelToDbId = {};
    state.liveSeatsByLabel = {};
    state.selectedSeats = [];
    state.lockExpiresAt = null;
    state.lastLockError = null;
  },

  async resolveActiveShow() {
    const movie = this.getSelectedMovie();
    const city = this.getSelectedCity();
    const theatre = this.getSelectedTheatre();
    const screenName = state.selectedShowing?.screenNumber || 'Screen 1';
    const durationNum = Number.parseInt(String(movie.duration || '150').replace(/\D+/g, ''), 10) || 150;

    const resolved = await apiService.resolveShow({
      movie_title: movie.title,
      genre: movie.genre,
      language: movie.language,
      duration_minutes: durationNum,
      rating: movie.certificate || 'UA',
      theatre_name: theatre.theatreName,
      city: city.cityName,
      address: `${theatre.area}, ${city.cityName}`,
      screen_name: screenName,
      base_price: movie.price || 300,
    });

    if (state.activeShowId !== resolved.show_id) {
      state.activeShowId = resolved.show_id;
      state.seatLabelToDbId = {};
      state.liveSeatsByLabel = {};
    }
    return resolved.show_id;
  },

  async syncLiveSeats(showId = null) {
    const targetShowId = showId || state.activeShowId || (await this.resolveActiveShow());
    state.activeShowId = targetShowId;
    const data = await apiService.getSeats(targetShowId);
    const labelMap = {};
    const liveMap = {};
    for (const seat of data.seats || []) {
      const label = `${seat.row_label}${seat.seat_number}`;
      labelMap[label] = seat.seat_id;
      liveMap[label] = seat;
    }
    state.seatLabelToDbId = labelMap;
    state.liveSeatsByLabel = liveMap;
    return data.seats || [];
  },

  resolveDbSeatId(seatLabelOrId) {
    if (typeof seatLabelOrId === 'number') return seatLabelOrId;
    if (state.seatLabelToDbId[seatLabelOrId]) {
      return state.seatLabelToDbId[seatLabelOrId];
    }
    const parsed = Number.parseInt(seatLabelOrId, 10);
    return Number.isNaN(parsed) ? null : parsed;
  },

  async lockSeatWithBackend(seatLabel) {
    const dbSeatId = this.resolveDbSeatId(seatLabel);
    if (!dbSeatId) return null;

    state.lastLockError = null;
    try {
      const res = await apiService.acquireSeatLock(state.activeShowId, dbSeatId);
      state.lockExpiresAt = parseDbTimestamp(res.expiresAt);
      return res;
    } catch (err) {
      state.lastLockError = err.message;
      // Remove optimistic selection if another user owns the lock
      const idx = state.selectedSeats.indexOf(seatLabel);
      if (idx !== -1) state.selectedSeats.splice(idx, 1);
      if (state.selectedSeats.length === 0) state.lockExpiresAt = null;
      throw err;
    }
  },

  async releaseSeatWithBackend(seatLabel) {
    const dbSeatId = this.resolveDbSeatId(seatLabel);
    if (!dbSeatId) return null;
    return apiService.releaseSeatLock(state.activeShowId, dbSeatId);
  },

  async selectAndLockSeat(seatLabel) {
    if (state.selectedSeats.includes(seatLabel)) {
      return { alreadySelected: true };
    }
    if (state.selectedSeats.length >= 6) {
      throw new Error('You can select up to 6 seats per booking.');
    }

    if (!state.seatLabelToDbId[seatLabel]) {
      await this.syncLiveSeats(state.activeShowId);
    }

    if (authService.isAuthenticated()) {
      const dbSeatId = this.resolveDbSeatId(seatLabel);
      if (!dbSeatId) {
        throw new Error(`Seat ${seatLabel} is not available in database.`);
      }
      const res = await apiService.acquireSeatLock(state.activeShowId, dbSeatId);
      state.lockExpiresAt = parseDbTimestamp(res.expiresAt);
    } else if (!state.lockExpiresAt) {
      state.lockExpiresAt = Date.now() + FIVE_MINUTES_MS;
    }

    state.selectedSeats.push(seatLabel);
    return { success: true };
  },

  toggleSeat(seatId) {
    const idx = state.selectedSeats.indexOf(seatId);
    if (idx === -1) {
      if (state.selectedSeats.length >= 6) return false;
      state.selectedSeats.push(seatId);
      if (!state.lockExpiresAt) {
        state.lockExpiresAt = Date.now() + FIVE_MINUTES_MS;
      }
      if (authService.isAuthenticated()) {
        this.lockSeatWithBackend(seatId).catch(() => {});
      }
    } else {
      state.selectedSeats.splice(idx, 1);
      if (state.selectedSeats.length === 0) {
        state.lockExpiresAt = null;
      }
      if (authService.isAuthenticated()) {
        this.releaseSeatWithBackend(seatId).catch(() => {});
      }
    }
    return true;
  },

  clearSelection() {
    if (authService.isAuthenticated()) {
      for (const seatId of state.selectedSeats) {
        this.releaseSeatWithBackend(seatId).catch(() => {});
      }
    }
    state.selectedSeats = [];
    state.lockExpiresAt = null;
    state.lastLockError = null;
  },

  confirmBooking(customTotal = null) {
    const movie = this.getSelectedMovie();
    const city = this.getSelectedCity();
    const theatre = this.getSelectedTheatre();
    const seats = [...state.selectedSeats].sort();
    const totalAmount = customTotal ?? seats.length * movie.price;
    const nowStr = new Date().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    const showDate = `${state.selectedDate?.label}, ${state.selectedDate?.dateText}`;
    const booking = {
      bookingId: `CV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      movieId: movie.id,
      movieTitle: movie.title,
      movieRating: movie.movieRating,
      ratingSource: movie.ratingSource,
      city: city.cityName,
      theatreName: theatre.theatreName,
      theatreLocation: `${theatre.area}, ${city.cityName}`,
      hall: `${theatre.theatreName} – ${theatre.area}`,
      screenNumber: state.selectedShowing?.screenNumber || 'Screen 1',
      bookingDate: nowStr,
      showDate,
      date: showDate,
      format: state.selectedShowtime?.format || movie.format,
      seats,
      ticketCount: seats.length,
      showtime: state.selectedShowtime?.time || movie.showtimes[0].time,
      totalAmount,
      status: 'Confirmed',
      lockProtocol: 'Strict 2PL (Committed)',
    };
    bookingService.addBookingSync(booking);
    state.lastConfirmedBooking = booking;
    state.selectedSeats = [];
    state.lockExpiresAt = null;
    return booking;
  },

  async confirmBookingWithBackend(customTotal = null) {
    const dbSeatIds = state.selectedSeats
      .map((label) => this.resolveDbSeatId(label))
      .filter(Boolean);

    if (authService.isAuthenticated() && state.activeShowId && dbSeatIds.length > 0) {
      const res = await apiService.payForBooking({
        showId: state.activeShowId,
        seatIds: dbSeatIds,
        paymentStatus: 'SUCCESS',
      });
      await bookingService.fetchBookings();
      const latest = bookingService.getBookingsSync()[0];
      if (latest) {
        state.lastConfirmedBooking = latest;
      }
      state.selectedSeats = [];
      state.lockExpiresAt = null;
      return res.booking;
    }

    return this.confirmBooking(customTotal);
  },
};
