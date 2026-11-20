/**
 * Tile provider kept configurable for future replacement.
 * Public OSM tiles are best-effort for a low-volume prototype.
 */
export const mapConfig = {
  tileUrl: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  attributionText: '© OpenStreetMap contributors',
  maxZoom: 19,
  defaultCenter: [23.79, 90.4],
  defaultZoom: 12,
}
