import { STATION_MAP } from '@/data/stations';
import type {
  CitizenReport,
  EnvironmentalAlert,
  WaterQualityReading,
} from '@/types';

/**
 * Generates transparent rule-based environmental alerts from synthetic dataset
 * anomalies and newly submitted / unresolved citizen reports.
 */
export function generateEnvironmentalAlerts(
  readings: WaterQualityReading[],
  reports: CitizenReport[],
  acknowledgedIds: string[],
  dismissedIds: string[]
): EnvironmentalAlert[] {
  const alerts: EnvironmentalAlert[] = [];

  // 1. Detect recent dataset anomalies (last 20 days)
  const sortedRecent = [...readings]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 120);

  for (const r of sortedRecent) {
    if (!r.isAnomaly) continue;
    const station = STATION_MAP[r.stationId];
    const id = `alert-anom-${r.id}`;
    const isCritical =
      (r.dissolvedOxygen !== null && r.dissolvedOxygen < 4.3) ||
      (r.turbidity !== null && r.turbidity > 38);

    alerts.push({
      id,
      title: `Simulated Parameter Anomaly at ${station.name}`,
      description:
        r.anomalyNote ??
        'Elevated turbidity or reduced dissolved oxygen observed in demonstration telemetry.',
      severity: isCritical ? 'critical' : 'high',
      sourceType: 'sensor-anomaly',
      stationId: r.stationId,
      locationName: station.name,
      timestamp: r.timestamp,
      acknowledged: acknowledgedIds.includes(id),
      dismissed: dismissedIds.includes(id),
      metricDetail: `DO: ${r.dissolvedOxygen ?? 'N/A'} mg/L · BOD: ${r.bod ?? 'N/A'} mg/L · Turbidity: ${r.turbidity ?? 'N/A'} NTU`,
    });
  }

  // 2. Detect citizen report clusters (>= 2 active reports at a station)
  const countsByStation = new Map<string, CitizenReport[]>();
  for (const rep of reports) {
    if (rep.status === 'Resolved') continue;
    const list = countsByStation.get(rep.stationId) ?? [];
    list.push(rep);
    countsByStation.set(rep.stationId, list);
  }

  for (const [stationKey, list] of countsByStation.entries()) {
    if (list.length >= 2 && stationKey !== 'custom') {
      const station = STATION_MAP[stationKey as keyof typeof STATION_MAP];
      if (!station) continue;
      const id = `alert-cluster-${stationKey}`;
      alerts.push({
        id,
        title: `Multiple Citizen Reports Near ${station.name}`,
        description: `${list.length} active demonstration citizen observations are clustered near ${station.name}.`,
        severity: list.some((r) => r.severity === 'Critical')
          ? 'critical'
          : 'high',
        sourceType: 'citizen-cluster',
        stationId: station.id,
        locationName: station.name,
        timestamp: list[0].createdAt,
        acknowledged: acknowledgedIds.includes(id),
        dismissed: dismissedIds.includes(id),
        metricDetail: `Latest category: ${list[0].category}`,
      });
    }
  }

  // 3. Highlight individual critical citizen reports
  for (const rep of reports) {
    if (rep.status === 'Resolved') continue;
    if (rep.severity === 'Critical' || rep.severity === 'High') {
      const id = `alert-rep-${rep.id}`;
      alerts.push({
        id,
        title: `${rep.severity} Priority Citizen Observation (${rep.trackingId})`,
        description: `${rep.title} — ${rep.category} at ${rep.locationName}.`,
        severity: rep.severity === 'Critical' ? 'critical' : 'moderate',
        sourceType: 'pollution-event',
        stationId: rep.stationId === 'custom' ? undefined : rep.stationId,
        locationName: rep.locationName,
        timestamp: rep.createdAt,
        acknowledged: acknowledgedIds.includes(id),
        dismissed: dismissedIds.includes(id),
        metricDetail: `Status: ${rep.status}`,
      });
    }
  }

  return alerts.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
}
