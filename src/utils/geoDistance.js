/**
 * Browser Geolocation & Haversine Distance Utility.
 * Never invents GPS coordinates: falls back to clearly labeled demo distances
 * if permission is denied or unavailable.
 */

export function requestUserLocation() {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolve({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        reject(new Error(err.message || 'Location permission denied.'));
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 300000 }
    );
  });
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export function computeTheatreDistance(theatre, userCoords) {
  if (userCoords && typeof userCoords.lat === 'number' && typeof userCoords.lng === 'number') {
    const km = haversineKm(userCoords.lat, userCoords.lng, theatre.latitude, theatre.longitude);
    const rounded = Number(km.toFixed(1));
    return {
      km: rounded,
      isGps: true,
      label: `${rounded} km away (GPS)`,
    };
  }

  return {
    km: theatre.demoDistanceKm,
    isGps: false,
    label: `${theatre.demoDistanceKm} km away (Demo)`,
  };
}
