import * as THREE from 'three';
import { MOVIE_POSTERS } from '@data/moviePosters.js';

/**
 * Generates rich, lightweight procedural CanvasTextures for 3D city plaques,
 * 3D movie poster monoliths (compositing real vertical poster images when available),
 * and the auditorium cinema screen.
 */
export function createCityPlaqueTexture(city, isSelected = false) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, isSelected ? '#3b2808' : '#171513');
  grad.addColorStop(1, '#080808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = isSelected ? '#F5D98E' : '#D4AF37';
  ctx.lineWidth = isSelected ? 6 : 3;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 24px Inter, sans-serif';
  ctx.fillText('CINEVAULT CITY', 256, 66);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 52px Cinzel, Georgia, serif';
  ctx.fillText(city.cityName.toUpperCase(), 256, 138, 460);

  ctx.fillStyle = '#F5D98E';
  ctx.font = '500 26px Inter, sans-serif';
  ctx.fillText(`${city.theatres.length} Luxury Theatres`, 256, 198, 460);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawPosterFooterAndFrame(ctx, movie, theatreCount, cityName) {
  const isComingSoon = movie.releaseStatus === 'Coming Soon';

  // Bottom dark gradient scrim for crisp readability
  const scrim = ctx.createLinearGradient(0, 520, 0, 768);
  scrim.addColorStop(0, 'rgba(8, 8, 8, 0)');
  scrim.addColorStop(0.45, 'rgba(8, 8, 8, 0.85)');
  scrim.addColorStop(1, 'rgba(8, 8, 8, 0.96)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 520, 512, 248);

  // Top rating pill
  ctx.fillStyle = 'rgba(8, 8, 8, 0.88)';
  ctx.fillRect(28, 28, 190, 42);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 28, 190, 42);
  ctx.fillStyle = '#F5D98E';
  ctx.font = '700 21px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`★ ${movie.movieRating}/10 Demo`, 123, 56, 178);

  // Top status pill
  ctx.fillStyle = isComingSoon ? 'rgba(139, 23, 23, 0.92)' : 'rgba(8, 8, 8, 0.88)';
  ctx.fillRect(294, 28, 190, 42);
  ctx.strokeStyle = '#D4AF37';
  ctx.strokeRect(294, 28, 190, 42);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 19px Inter, sans-serif';
  ctx.fillText(movie.releaseStatus.toUpperCase(), 389, 56, 178);

  // Title & Theatre info at bottom
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 34px Cinzel, Georgia, serif';
  ctx.fillText(movie.title.slice(0, 26), 256, 648, 452);

  ctx.fillStyle = '#F5D98E';
  ctx.font = '600 21px Inter, sans-serif';
  const footerText = isComingSoon
    ? `${movie.language}  •  ${movie.duration}  •  Upcoming`
    : `${movie.language}  •  ${theatreCount} Theatres in ${cityName}`;
  ctx.fillText(footerText, 256, 694, 452);

  // Gold & bronze frame
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 5;
  ctx.strokeRect(18, 18, 476, 732);
}

export function createPosterTexture(movie, { theatreCount = 0, cityName = 'Bengaluru' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  // Fallback luxury poster background while/if image loads
  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, movie.accentColor || '#8B1717');
  grad.addColorStop(0.5, '#171513');
  grad.addColorStop(1, '#080808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5D98E';
  ctx.font = '700 28px Cinzel, Georgia, serif';
  ctx.fillText(movie.genre.toUpperCase(), 256, 295, 450);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'italic 24px Inter, sans-serif';
  ctx.fillText(movie.tagline, 256, 360, 440);

  drawPosterFooterAndFrame(ctx, movie, theatreCount, cityName);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const posterUrl = MOVIE_POSTERS[movie.id];
  if (posterUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Draw cover-fitted poster image
      const imgRatio = img.width / img.height;
      const boxRatio = 512 / 768;
      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (imgRatio > boxRatio) {
        sw = img.height * boxRatio;
        sx = (img.width - sw) / 2;
      } else {
        sh = img.width / boxRatio;
        sy = (img.height - sh) / 2;
      }
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 512, 768);
      drawPosterFooterAndFrame(ctx, movie, theatreCount, cityName);
      texture.needsUpdate = true;
    };
    img.src = posterUrl;
  }

  return texture;
}

export function createScreenTexture(movie, theatre = null) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 440;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(512, 220, 40, 512, 220, 620);
  grad.addColorStop(0, '#2a1c10');
  grad.addColorStop(0.55, '#171513');
  grad.addColorStop(1, '#080808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 440);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 984, 400);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#D4AF37';
  ctx.font = '600 24px Inter, sans-serif';
  const theatreLabel = theatre ? `${theatre.theatreName.toUpperCase()} (${theatre.area.toUpperCase()})` : 'CINEVAULT LUXURY HALL';
  ctx.fillText(`${theatreLabel}  •  ${movie.format.toUpperCase()}`, 512, 140, 940);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 64px Cinzel, Georgia, serif';
  ctx.fillText(movie.title.toUpperCase(), 512, 232, 940);

  ctx.fillStyle = '#F5D98E';
  ctx.font = 'italic 28px Inter, sans-serif';
  ctx.fillText(movie.tagline, 512, 296, 920);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
