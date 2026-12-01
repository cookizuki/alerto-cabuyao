// Same box as chk_cabuyao_bounds in 001_initial_schema.sql.
export const CABUYAO_CENTER = { lat: 14.2745, lng: 121.125 } as const;

export const CABUYAO_BOUNDS: [[number, number], [number, number]] = [
  [14.15, 121.0],
  [14.35, 121.2],
];

export function isInsideCabuyao(lat: number, lng: number): boolean {
  return lat >= 14.15 && lat <= 14.35 && lng >= 121.0 && lng <= 121.2;
}
