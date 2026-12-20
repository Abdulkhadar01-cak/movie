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
  ctx.font = '600 20px Inter, sans-serif';
  ctx.fillText('CINEVAULT CITY', 256, 68);

  ctx.fillStyle = '#F5F1E8';
  ctx.font = '700 44px Cinzel, Georgia, serif';
  ctx.fillText(city.cityName.toUpperCase(), 256, 138);

  ctx.fillStyle = '#F5D98E';
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText(`${city.theatres.length} Luxury Theatres`, 256, 194);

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
  ctx.fillStyle = 'rgba(8, 8, 8, 0.84)';
  ctx.fillRect(28, 30, 178, 36);
  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, 30, 178, 36);
  ctx.fillStyle = '#F5D98E';
  ctx.font = '700 17px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`★ ${movie.movieRating}/10 Demo`, 117, 54);

  // Top status pill
  ctx.fillStyle = isComingSoon ? 'rgba(139, 23, 23, 0.9)' : 'rgba(8, 8, 8, 0.84)';
  ctx.fillRect(306, 30, 178, 36);
  ctx.strokeStyle = '#D4AF37';
  ctx.strokeRect(306, 30, 178, 36);
  ctx.fillStyle = '#F5F1E8';
  ctx.font = '700 15px Inter, sans-serif';
  ctx.fillText(movie.releaseStatus.toUpperCase(), 395, 54);

  // Title & Theatre info at bottom
  ctx.fillStyle = '#F5F1E8';
  ctx.font = '700 28px Cinzel, Georgia, serif';
  ctx.fillText(movie.title.slice(0, 26), 256, 650);

  ctx.fillStyle = '#F5D98E';
  ctx.font = '600 17px Inter, sans-serif';
  const footerText = isComingSoon
    ? `${movie.language}  •  ${movie.duration}  •  Upcoming`
    : `${movie.language}  •  ${theatreCount} Theatres in ${cityName}`;
  ctx.fillText(footerText, 256, 692);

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
  ctx.font = '700 22px Cinzel, Georgia, serif';
  ctx.fillText(movie.genre.toUpperCase(), 256, 300);

  ctx.fillStyle = '#F5F1E8';
  ctx.font = 'italic 19px Inter, sans-serif';
  ctx.fillText(movie.tagline, 256, 360);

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
  ctx.font = '600 19px Inter, sans-serif';
  const theatreLabel = theatre ? `${theatre.theatreName.toUpperCase()} (${theatre.area.toUpperCase()})` : 'CINEVAULT LUXURY HALL';
  ctx.fillText(`${theatreLabel}  •  ${movie.format.toUpperCase()}`, 512, 145);

  ctx.fillStyle = '#F5F1E8';
  ctx.font = '700 54px Cinzel, Georgia, serif';
  ctx.fillText(movie.title.toUpperCase(), 512, 230);

  ctx.fillStyle = '#F5D98E';
  ctx.font = 'italic 22px Inter, sans-serif';
  ctx.fillText(movie.tagline, 512, 290);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
