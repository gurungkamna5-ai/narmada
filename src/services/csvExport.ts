import { STATION_MAP } from '@/data/stations';
import type { WaterQualityReading } from '@/types';
import { computeReadingHealthScore } from '@/utils/healthScore';

export function exportReadingsToCsv(
  readings: WaterQualityReading[],
  filename = 'narmada-demo-water-quality.csv'
): void {
  const headers = [
    'Date',
    'Timestamp',
    'Station ID',
    'Station Name',
    'pH (units)',
    'Dissolved Oxygen (mg/L)',
    'BOD (mg/L)',
    'COD (mg/L)',
    'Turbidity (NTU)',
    'Temperature (C)',
    'Demo Health Score (0-100)',
    'Simulated Anomaly',
    'Data Type',
  ];

  const rows = readings.map((r) => {
    const stationName = STATION_MAP[r.stationId]?.name ?? r.stationId;
    const health = computeReadingHealthScore(r);
    return [
      r.date,
      r.timestamp,
      r.stationId,
      `"${stationName}"`,
      r.ph ?? '',
      r.dissolvedOxygen ?? '',
      r.bod ?? '',
      r.cod ?? '',
      r.turbidity ?? '',
      r.temperature ?? '',
      health,
      r.isAnomaly ? 'Yes' : 'No',
      'SIMULATED_DEMO_DATA',
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\n');
  downloadTextFile(csvContent, filename, 'text/csv;charset=utf-8;');
}

export function downloadTextFile(
  content: string,
  filename: string,
  mimeType = 'text/plain;charset=utf-8;'
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
