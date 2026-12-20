import * as THREE from 'three';

/**
 * Generates rich, lightweight procedural CanvasTextures for 3D city plaques,
 * 3D movie poster monoliths, and the auditorium cinema screen.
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

export function createPosterTexture(movie, { theatreCount = 0, cityName = 'Bengaluru' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, movie.accentColor || '#8B1717');
  grad.addColorStop(0.45, '#171513');
  grad.addColorStop(1, '#080808');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  const spot = ctx.createRadialGradient(256, 255, 20, 256, 255, 310);
  spot.addColorStop(0, 'rgba(212, 175, 55, 0.35)');
  spot.addColorStop(1, 'rgba(8, 8, 8, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = '#D4AF37';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 468, 724);

  ctx.strokeStyle = 'rgba(156, 113, 53, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(32, 32, 448, 704);

  const isComingSoon = movie.releaseStatus === 'Coming Soon';
  ctx.fillStyle = isComingSoon ? '#8B1717' : 'rgba(212, 175, 55, 0.18)';
  ctx.fillRect(146, 54, 220, 34);
  ctx.strokeStyle = isComingSoon ? '#F5D98E' : '#D4AF37';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(146, 54, 220, 34);

  ctx.fillStyle = '#F5D98E';
  ctx.font = '700 17px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(movie.releaseStatus.toUpperCase(), 256, 77);

  ctx.fillStyle = 'rgba(245, 241, 232, 0.85)';
  ctx.font = '600 18px Inter, sans-serif';
  ctx.fillText(`${movie.language.toUpperCase()}  •  ${movie.rating}  •  ★ ${movie.movieRating}/10`, 256, 122);

  ctx.beginPath();
  ctx.arc(256, 280, 86, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.6)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#F5D98E';
  ctx.font = '700 20px Cinzel, Georgia, serif';
  ctx.fillText(movie.genre.toUpperCase(), 256, 288);

  ctx.fillStyle = '#F5F1E8';
  ctx.font = '700 38px Cinzel, Georgia, serif';
  const words = movie.title.split(' ');
  let line = '';
  let y = 455;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > 420) {
      ctx.fillText(line, 256, y);
      line = word;
      y += 46;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, 256, y);

  ctx.fillStyle = '#F5D98E';
  ctx.font = 'italic 19px Inter, sans-serif';
  ctx.fillText(movie.tagline, 256, 610);

  ctx.fillStyle = 'rgba(245, 241, 232, 0.88)';
  ctx.font = '600 19px Inter, sans-serif';
  const footerText = isComingSoon
    ? `${movie.duration}  •  Upcoming Demo`
    : `${movie.duration}  •  ${theatreCount} Theatres in ${cityName}`;
  ctx.fillText(footerText, 256, 688);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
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
