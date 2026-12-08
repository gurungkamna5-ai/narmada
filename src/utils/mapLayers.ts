import L from 'leaflet';
import { MONITORING_STATIONS } from '@/data/stations';

export type BasemapMode = 'osm-dark' | 'osm-street' | 'vector';

/**
 * Approximate geospatial centerline of the Narmada River channel
 * through Jabalpur (Bargi Dam -> Jilhari -> Gwarighat -> Tilwara -> Lamheta -> Bhedaghat).
 */
export const NARMADA_RIVER_CHANNEL: L.LatLngExpression[] = [
  [22.928, 79.935], // Bargi Reservoir south
  [22.9393, 79.921], // Bargi Dam
  [22.962, 79.925],
  [22.995, 79.938],
  [23.035, 79.946],
  [23.072, 79.944],
  [23.1058, 79.9345], // Jilhari Ghat
  [23.1081, 79.9283], // Gwarighat
  [23.1095, 79.904],
  [23.1146, 79.8763], // Tilwara Ghat
  [23.128, 79.871],
  [23.1328, 79.8652], // Lamheta Ghat
  [23.131, 79.835],
  [23.132, 79.801], // Bhedaghat
  [23.129, 79.776], // Downstream gorge
];

/**
 * Draws a clean cartographic coordinate grid, Jabalpur corridor reference polygon,
 * and Narmada River channel inside Leaflet so the map always has rich geographical
 * context even before/without external raster tiles.
 */
export function addNarmadaVectorBase(group: L.LayerGroup): void {
  // Subtle lat/lng coordinate graticule across Jabalpur study bounds
  const latLines = [22.9, 22.95, 23.0, 23.05, 23.1, 23.15];
  const lngLines = [79.78, 79.82, 79.86, 79.9, 79.94, 79.98];

  latLines.forEach((lat) => {
    L.polyline(
      [
        [lat, 79.75],
        [lat, 80.0],
      ],
      {
        color: '#163544',
        weight: 1,
        opacity: 0.5,
        dashArray: '4 6',
        interactive: false,
      }
    ).addTo(group);
  });

  lngLines.forEach((lng) => {
    L.polyline(
      [
        [22.88, lng],
        [23.18, lng],
      ],
      {
        color: '#163544',
        weight: 1,
        opacity: 0.5,
        dashArray: '4 6',
        interactive: false,
      }
    ).addTo(group);
  });

  // Jabalpur urban watershed reference zone
  L.circle([23.155, 79.935], {
    radius: 5500,
    color: '#38BDF8',
    weight: 1,
    opacity: 0.25,
    dashArray: '6 6',
    fillColor: '#0E2A38',
    fillOpacity: 0.25,
    interactive: false,
  })
    .bindTooltip('Jabalpur Urban Watershed Sector', {
      permanent: false,
      direction: 'center',
    })
    .addTo(group);

  // Bargi Reservoir basin shape
  L.polygon(
    [
      [22.938, 79.918],
      [22.926, 79.945],
      [22.905, 79.958],
      [22.902, 79.922],
      [22.925, 79.912],
    ],
    {
      color: '#00D9B5',
      weight: 1,
      opacity: 0.35,
      fillColor: '#073B4C',
      fillOpacity: 0.45,
      interactive: false,
    }
  ).addTo(group);

  // Outer river glow + inner Narmada channel
  L.polyline(NARMADA_RIVER_CHANNEL, {
    color: '#0EA5E9',
    weight: 12,
    opacity: 0.16,
    lineCap: 'round',
    lineJoin: 'round',
    interactive: false,
  }).addTo(group);

  L.polyline(NARMADA_RIVER_CHANNEL, {
    color: '#38BDF8',
    weight: 3.5,
    opacity: 0.72,
    lineCap: 'round',
    lineJoin: 'round',
    interactive: false,
  }).addTo(group);

  // Subtle station name labels for immediate orientation
  MONITORING_STATIONS.forEach((st) => {
    L.tooltip({
      permanent: true,
      direction: 'right',
      offset: [10, 0],
      className: 'narmada-station-label',
    })
      .setLatLng([st.latitude, st.longitude])
      .setContent(st.name)
      .addTo(group);
  });
}

export function createTileLayerForMode(
  mode: BasemapMode,
  onTileError?: () => void
): L.TileLayer | null {
  if (mode === 'vector') return null;

  const url =
    mode === 'osm-dark'
      ? 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
      : 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

  const layer = L.tileLayer(url, {
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 18,
    crossOrigin: 'anonymous',
  });

  if (onTileError) {
    let errorCount = 0;
    layer.on('tileerror', () => {
      errorCount += 1;
      if (errorCount >= 3) {
        onTileError();
      }
    });
  }

  return layer;
}
