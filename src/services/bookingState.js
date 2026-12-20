import {
  FILM_INDUSTRIES,
  MOCK_CITIES,
  MOCK_THEATRES_LIST,
  MOCK_MOVIES,
  MOCK_MOVIE_THEATRE_SHOWINGS,
  MOCK_DATES,
} from '@data/mockMovies.js';
import { bookingService } from '@services/bookingService.js';
import { computeTheatreDistance } from '@utils/geoDistance.js';

const defaultCity = MOCK_CITIES[0];
const defaultTheatre = defaultCity.theatres[0];

/**
 * Client-side booking state store prepared for future Flask API integration.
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
  bookings: bookingService.getBookingsSync(),
  lastConfirmedBooking: bookingService.getBookingsSync()[0],
};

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

    // Sort by nearest distance when actual GPS location is available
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
    state.selectedSeats = [];
    state.lockExpiresAt = null;
  },

  selectShowtime(showtime) {
    state.selectedShowtime = showtime;
    state.selectedSeats = [];
    state.lockExpiresAt = null;
  },

  toggleSeat(seatId) {
    const idx = state.selectedSeats.indexOf(seatId);
    if (idx === -1) {
      if (state.selectedSeats.length >= 6) return false;
      state.selectedSeats.push(seatId);
      if (!state.lockExpiresAt) {
        state.lockExpiresAt = Date.now() + 180 * 1000;
      }
    } else {
      state.selectedSeats.splice(idx, 1);
      if (state.selectedSeats.length === 0) {
        state.lockExpiresAt = null;
      }
    }
    return true;
  },

  clearSelection() {
    state.selectedSeats = [];
    state.lockExpiresAt = null;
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
    bookingService.getBookingsSync().unshift(booking);
    state.lastConfirmedBooking = booking;
    state.selectedSeats = [];
    state.lockExpiresAt = null;
    return booking;
  },
};
