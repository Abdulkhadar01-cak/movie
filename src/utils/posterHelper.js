import { MOVIE_POSTERS } from '@data/moviePosters.js';

function hashId(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33 + str.charCodeAt(i)) >>> 0;
  }
  return h;
}

export function getFallbackPosterDataUri(movie) {
  const title = (movie?.title || 'CINEVAULT').replace(/[<>&'"]/g, '');
  const lang = (movie?.language || 'Cinema').replace(/[<>&'"]/g, '');
  const genre = (movie?.genre || '').replace(/[<>&'"]/g, '');
  const rating = movie?.movieRating || '8.0';
  const accent = movie?.accentColor || '#8B1717';
  const h = hashId(movie?.id || title);
  const cx = 90 + (h % 120);
  const cy = 140 + ((h >> 4) % 90);
  const motif = h % 3;

  const motifSvg =
    motif === 0
      ? `<circle cx="${cx}" cy="${cy}" r="68" fill="none" stroke="#D4AF37" stroke-width="1.5" opacity="0.5"/>
         <circle cx="${cx}" cy="${cy}" r="42" fill="${accent}" opacity="0.35"/>`
      : motif === 1
      ? `<polygon points="150,95 235,235 65,235" fill="none" stroke="#F5D98E" stroke-width="1.5" opacity="0.45"/>
         <line x1="30" y1="235" x2="270" y2="235" stroke="#D4AF37" stroke-width="1" opacity="0.5"/>`
      : `<rect x="75" y="110" width="150" height="150" transform="rotate(${(h % 45) + 15} 150 185)" fill="none" stroke="#D4AF37" stroke-width="1.5" opacity="0.45"/>`;

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="300" height="450" viewBox="0 0 300 450">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}"/>
          <stop offset="55%" stop-color="#171513"/>
          <stop offset="100%" stop-color="#080808"/>
        </linearGradient>
      </defs>
      <rect width="300" height="450" fill="url(#bg)"/>
      ${motifSvg}
      <rect x="14" y="14" width="272" height="422" fill="none" stroke="#D4AF37" stroke-width="2.5"/>
      <text x="150" y="54" fill="#F5D98E" font-family="Georgia, serif" font-size="13" text-anchor="middle" letter-spacing="2">${lang.toUpperCase()} • ★ ${rating}/10</text>
      <text x="150" y="295" fill="#F5F1E8" font-family="Georgia, serif" font-size="20" font-weight="bold" text-anchor="middle">${title.slice(0, 22)}</text>
      <text x="150" y="330" fill="#cfc8ba" font-family="Arial, sans-serif" font-size="12" text-anchor="middle">${genre}</text>
      <text x="150" y="408" fill="#D4AF37" font-family="Arial, sans-serif" font-size="11" letter-spacing="3" text-anchor="middle">CINEVAULT</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getMoviePosterUrl(movie) {
  return MOVIE_POSTERS[movie?.id] || getFallbackPosterDataUri(movie);
}
