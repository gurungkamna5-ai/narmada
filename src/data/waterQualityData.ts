import type { StationId, WaterQualityReading } from '@/types';

/**
 * Deterministic pseudo-random generator so synthetic demonstration readings
 * are reproducible across sessions while maintaining realistic environmental variance.
 */
function seededNoise(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

interface StationBaseline {
  ph: number;
  do: number;
  bod: number;
  cod: number;
  turbidity: number;
  temp: number;
}

const STATION_BASELINES: Record<StationId, StationBaseline> = {
  'bargi-dam': { ph: 7.45, do: 8.1, bod: 1.8, cod: 8.5, turbidity: 6.2, temp: 22.8 },
  'jilhari-ghat': { ph: 7.58, do: 7.3, bod: 2.9, cod: 13.8, turbidity: 10.5, temp: 24.0 },
  gwarighat: { ph: 7.82, do: 5.9, bod: 5.2, cod: 24.5, turbidity: 19.2, temp: 25.1 },
  'tilwara-ghat': { ph: 7.68, do: 6.4, bod: 4.1, cod: 19.0, turbidity: 15.8, temp: 24.8 },
  'lamheta-ghat': { ph: 7.76, do: 5.6, bod: 4.8, cod: 22.6, turbidity: 17.5, temp: 25.0 },
  bhedaghat: { ph: 7.52, do: 7.7, bod: 2.5, cod: 11.4, turbidity: 9.1, temp: 23.6 },
};

const STATION_ORDER: StationId[] = [
  'bargi-dam',
  'jilhari-ghat',
  'gwarighat',
  'tilwara-ghat',
  'lamheta-ghat',
  'bhedaghat',
];

function round2(val: number): number {
  return Math.round(val * 100) / 100;
}

/**
 * Generates 90 days of structured synthetic demonstration water quality data
 * across 6 Jabalpur monitoring locations, anchored to a recent reference date.
 * Includes seasonal drift, realistic missing sensor values (nulls), and
 * simulated environmental anomalies for testing alert and hotspot engines.
 */
export function generateSyntheticDataset(days = 90): WaterQualityReading[] {
  const readings: WaterQualityReading[] = [];
  // Anchor end date to today's date in local calendar
  const endDate = new Date();
  endDate.setHours(9, 30, 0, 0);

  for (let d = days - 1; d >= 0; d--) {
    const dayDate = new Date(endDate);
    dayDate.setDate(endDate.getDate() - d);
    const isoDate = dayDate.toISOString().slice(0, 10);
    const dayIndex = days - 1 - d; // 0 (oldest) -> 89 (newest)

    // Mild seasonal wave across 90 days
    const seasonalWave = Math.sin((dayIndex / 90) * Math.PI * 2);

    STATION_ORDER.forEach((stationId, sIdx) => {
      const base = STATION_BASELINES[stationId];
      const seedBase = dayIndex * 31 + sIdx * 97;

      const n1 = seededNoise(seedBase + 1) - 0.5;
      const n2 = seededNoise(seedBase + 2) - 0.5;
      const n3 = seededNoise(seedBase + 3) - 0.5;
      const n4 = seededNoise(seedBase + 4) - 0.5;
      const n5 = seededNoise(seedBase + 5) - 0.5;
      const n6 = seededNoise(seedBase + 6) - 0.5;

      let ph: number | null = round2(base.ph + seasonalWave * 0.12 + n1 * 0.28);
      let dissolvedOxygen: number | null = round2(
        Math.max(2.5, base.do - seasonalWave * 0.35 + n2 * 0.7)
      );
      let bod: number | null = round2(
        Math.max(0.8, base.bod + seasonalWave * 0.4 + n3 * 0.9)
      );
      let cod: number | null = round2(
        Math.max(4.0, base.cod + seasonalWave * 1.8 + n4 * 3.5)
      );
      let turbidity: number | null = round2(
        Math.max(2.0, base.turbidity + seasonalWave * 2.1 + n5 * 4.2)
      );
      let temperature: number | null = round2(
        base.temp + seasonalWave * 1.4 + n6 * 1.1
      );

      let isAnomaly = false;
      let anomalyNote: string | undefined;

      // Simulated missing sensor readings (~2.5% gaps, never on the most recent day)
      const missingRoll = seededNoise(seedBase + 19);
      if (d > 1) {
        if (missingRoll > 0.985) {
          turbidity = null;
        } else if (missingRoll < 0.012) {
          cod = null;
        } else if (missingRoll > 0.495 && missingRoll < 0.503) {
          bod = null;
        }
      }

      // Inject realistic simulated anomalies on specific recent & mid-window days
      if (stationId === 'gwarighat' && (d === 2 || d === 18 || d === 47)) {
        dissolvedOxygen = round2(3.9 + (d === 2 ? 0.2 : 0.4));
        bod = round2(8.4 + (d === 2 ? 0.9 : 0.3));
        cod = round2(39.5 + (d === 2 ? 4.2 : 1.5));
        turbidity = round2(36.8);
        isAnomaly = true;
        anomalyNote =
          'Simulated high organic load & low DO spike (demo festival / drain surcharge scenario)';
      }

      if (stationId === 'lamheta-ghat' && (d === 1 || d === 29)) {
        dissolvedOxygen = round2(4.2);
        bod = round2(7.6);
        cod = round2(34.2);
        turbidity = round2(31.4);
        isAnomaly = true;
        anomalyNote =
          'Simulated downstream DO depression & elevated BOD anomaly';
      }

      if (stationId === 'tilwara-ghat' && (d === 5 || d === 38)) {
        turbidity = round2(42.5);
        ph = round2(8.35);
        isAnomaly = true;
        anomalyNote =
          'Simulated stormwater sediment & turbidity surge near bridge corridor';
      }

      if (stationId === 'jilhari-ghat' && d === 12) {
        turbidity = round2(28.4);
        bod = round2(5.4);
        isAnomaly = true;
        anomalyNote = 'Simulated localized post-gathering turbidity elevation';
      }

      const timestampDate = new Date(dayDate);
      timestampDate.setHours(8 + sIdx, 15 + ((dayIndex * 7) % 40), 0, 0);

      readings.push({
        id: `${stationId}-${isoDate}`,
        stationId,
        date: isoDate,
        timestamp: timestampDate.toISOString(),
        ph,
        dissolvedOxygen,
        bod,
        cod,
        turbidity,
        temperature,
        isAnomaly,
        anomalyNote,
      });
    });
  }

  return readings;
}

export const WATER_QUALITY_DATASET: WaterQualityReading[] =
  generateSyntheticDataset(90);
