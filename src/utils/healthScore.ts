import type {
  HealthStatus,
  ParameterKey,
  StationId,
  WaterQualityReading,
} from '@/types';

export interface ParameterMeta {
  key: ParameterKey;
  label: string;
  shortLabel: string;
  unit: string;
  idealRange: string;
  explanation: string;
  healthyCheck: (v: number) => HealthStatus;
}

export const PARAMETER_METADATA: Record<ParameterKey, ParameterMeta> = {
  ph: {
    key: 'ph',
    label: 'Average pH',
    shortLabel: 'pH',
    unit: 'pH units',
    idealRange: '6.5 – 8.5',
    explanation:
      'Measures acidity or alkalinity. Neutral river water (6.5–8.5) supports native aquatic life and safe biological processes.',
    healthyCheck: (v) => {
      if (v >= 6.8 && v <= 8.2) return 'healthy';
      if (v >= 6.3 && v <= 8.6) return 'moderate';
      return 'critical';
    },
  },
  dissolvedOxygen: {
    key: 'dissolvedOxygen',
    label: 'Dissolved Oxygen',
    shortLabel: 'DO',
    unit: 'mg/L',
    idealRange: '≥ 6.0 mg/L',
    explanation:
      'Oxygen dissolved in water needed by fish and aquatic organisms. Sharp drops indicate heavy organic sewage decomposition.',
    healthyCheck: (v) => {
      if (v >= 6.5) return 'healthy';
      if (v >= 5.0) return 'moderate';
      return 'critical';
    },
  },
  bod: {
    key: 'bod',
    label: 'Biological Oxygen Demand',
    shortLabel: 'BOD',
    unit: 'mg/L',
    idealRange: '≤ 3.0 mg/L',
    explanation:
      'Amount of oxygen microbes consume breaking down biodegradable organic matter; elevated BOD signals untreated domestic sewage.',
    healthyCheck: (v) => {
      if (v <= 3.0) return 'healthy';
      if (v <= 6.0) return 'moderate';
      return 'critical';
    },
  },
  cod: {
    key: 'cod',
    label: 'Chemical Oxygen Demand',
    shortLabel: 'COD',
    unit: 'mg/L',
    idealRange: '≤ 15.0 mg/L',
    explanation:
      'Total oxygen needed to chemically oxidize both organic and inorganic pollutants, reflecting urban runoff and chemical load.',
    healthyCheck: (v) => {
      if (v <= 15) return 'healthy';
      if (v <= 28) return 'moderate';
      return 'critical';
    },
  },
  turbidity: {
    key: 'turbidity',
    label: 'Turbidity',
    shortLabel: 'Turbidity',
    unit: 'NTU',
    idealRange: '≤ 12 NTU',
    explanation:
      'Cloudiness caused by suspended silt, organic particulates, or runoff. High turbidity blocks sunlight from submerged plants.',
    healthyCheck: (v) => {
      if (v <= 12) return 'healthy';
      if (v <= 24) return 'moderate';
      return 'critical';
    },
  },
  temperature: {
    key: 'temperature',
    label: 'Water Temperature',
    shortLabel: 'Temp',
    unit: '°C',
    idealRange: '18 – 27 °C',
    explanation:
      'Governs oxygen solubility and metabolic rates. Warmer water holds less dissolved oxygen and accelerates algal growth.',
    healthyCheck: (v) => {
      if (v <= 26) return 'healthy';
      if (v <= 29) return 'moderate';
      return 'critical';
    },
  },
};

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes a simplified demonstration River Health Score (0–100)
 * using weighted sub-indices for DO, BOD, pH, COD, and Turbidity.
 * Explicitly for educational demonstration — not an official CPCB WQI certification.
 */
export function computeReadingHealthScore(reading: {
  ph: number | null;
  dissolvedOxygen: number | null;
  bod: number | null;
  cod: number | null;
  turbidity: number | null;
}): number {
  let weightedSum = 0;
  let totalWeight = 0;

  if (reading.dissolvedOxygen !== null) {
    // DO >= 8 -> 100, DO = 4 -> 30, DO <= 2 -> 0
    const score = clamp(((reading.dissolvedOxygen - 2) / 6.2) * 100, 0, 100);
    weightedSum += score * 0.3;
    totalWeight += 0.3;
  }

  if (reading.bod !== null) {
    // BOD <= 1.5 -> 100, BOD = 5 -> 50, BOD >= 10 -> 0
    const score = clamp(((10 - reading.bod) / 8.5) * 100, 0, 100);
    weightedSum += score * 0.28;
    totalWeight += 0.28;
  }

  if (reading.ph !== null) {
    // Ideal 7.0 - 7.8 -> ~100, deviation penalizes score
    const dist = Math.max(0, Math.abs(reading.ph - 7.4) - 0.3);
    const score = clamp(100 - dist * 55, 0, 100);
    weightedSum += score * 0.16;
    totalWeight += 0.16;
  }

  if (reading.cod !== null) {
    // COD <= 8 -> 100, COD >= 45 -> 0
    const score = clamp(((45 - reading.cod) / 37) * 100, 0, 100);
    weightedSum += score * 0.14;
    totalWeight += 0.14;
  }

  if (reading.turbidity !== null) {
    // Turbidity <= 5 -> 100, >= 45 -> 0
    const score = clamp(((45 - reading.turbidity) / 40) * 100, 0, 100);
    weightedSum += score * 0.12;
    totalWeight += 0.12;
  }

  if (totalWeight === 0) return 50;
  return Math.round(weightedSum / totalWeight);
}

export function getHealthStatusFromScore(score: number): HealthStatus {
  if (score >= 72) return 'healthy';
  if (score >= 50) return 'moderate';
  return 'critical';
}

export function getAverageMetric(
  readings: WaterQualityReading[],
  key: ParameterKey
): number | null {
  const valid = readings
    .map((r) => r[key])
    .filter((v): v is number => v !== null && !Number.isNaN(v));
  if (valid.length === 0) return null;
  const avg = valid.reduce((acc, v) => acc + v, 0) / valid.length;
  return Math.round(avg * 100) / 100;
}

export function getLatestReadingsByStation(
  readings: WaterQualityReading[]
): Record<StationId, WaterQualityReading> {
  const map = {} as Record<StationId, WaterQualityReading>;
  for (const r of readings) {
    const existing = map[r.stationId];
    if (!existing || r.date > existing.date) {
      map[r.stationId] = r;
    }
  }
  return map;
}

export function computeMetricTrendPercent(
  readings: WaterQualityReading[],
  key: ParameterKey
): number {
  const sorted = [...readings].sort((a, b) => a.date.localeCompare(b.date));
  if (sorted.length < 6) return 0;
  const recent = sorted.slice(-Math.min(7, Math.floor(sorted.length / 2)));
  const prev = sorted.slice(
    -Math.min(14, sorted.length),
    -Math.min(7, Math.floor(sorted.length / 2))
  );
  const recentAvg = getAverageMetric(recent, key);
  const prevAvg = getAverageMetric(prev, key);
  if (recentAvg === null || prevAvg === null || prevAvg === 0) return 0;
  return Math.round(((recentAvg - prevAvg) / prevAvg) * 1000) / 10;
}
