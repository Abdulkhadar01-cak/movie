export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F'];
export const COLS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

/**
 * Returns seat category, price multiplier/adjustment, and viewing perspective metrics
 * based on row and column coordinates.
 */
export function getSeatMetadata(seatId, basePrice = 420) {
  const row = seatId[0];
  const col = parseInt(seatId.slice(1), 10);
  const rowIndex = ROWS.indexOf(row); // 0 (front) to 5 (rear)
  const colIndex = col - 1; // 0 (left) to 9 (right)

  let category = 'Classic Front';
  let price = basePrice;

  if (rowIndex >= 2 && rowIndex <= 3) {
    category = 'Executive Prime';
    price = basePrice + 40;
  } else if (rowIndex >= 4) {
    category = 'Royal Lounge';
    price = basePrice + 80;
  }

  // Distance from screen in meters (front row ~6.5m, rear row ~16.5m)
  const distanceMeters = (6.5 + rowIndex * 2.0).toFixed(1);

  // Horizontal offset from center (-4.5 to +4.5)
  const centerOffset = colIndex - 4.5;
  const horizontalAngleDeg = Math.round(Math.atan2(centerOffset * 1.15, Number(distanceMeters)) * (180 / Math.PI));

  let angleLabel = 'Center Direct';
  if (horizontalAngleDeg < -12) angleLabel = `${Math.abs(horizontalAngleDeg)}° Left-Angled`;
  else if (horizontalAngleDeg > 12) angleLabel = `${horizontalAngleDeg}° Right-Angled`;
  else if (Math.abs(horizontalAngleDeg) >= 4) {
    angleLabel = horizontalAngleDeg < 0 ? `${Math.abs(horizontalAngleDeg)}° Slight Left` : `${horizontalAngleDeg}° Slight Right`;
  }

  let elevationLabel = 'Eye-Level Balanced';
  if (rowIndex <= 1) elevationLabel = 'Upward Screen Gaze';
  else if (rowIndex >= 4) elevationLabel = 'Elevated Panorama';

  return {
    seatId,
    row,
    col,
    rowIndex,
    colIndex,
    category,
    price,
    distanceMeters,
    angleLabel,
    elevationLabel,
  };
}
