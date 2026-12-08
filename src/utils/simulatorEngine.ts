import type { ScenarioInputs } from '@/types';
import { clamp } from './healthScore';

export interface SimulationResult {
  baselineScore: number;
  projectedScore: number;
  delta: number;
  projectedBod: number;
  projectedDo: number;
  projectedTurbidity: number;
  timelineData: Array<{
    month: string;
    baseline: number;
    projected: number;
  }>;
  interventionSummary: string[];
}

export const BASELINE_SCENARIO: ScenarioInputs = {
  sewageTreatmentCoverage: 42,
  plasticWasteReduction: 25,
  communityParticipation: 30,
  wasteCollectionEfficiency: 45,
  pollutionDischargeReduction: 35,
};

/**
 * Educational mathematical scenario model for "River Futures".
 * Explicitly NOT a scientifically validated hydrological forecast.
 */
export function simulateRiverFutures(
  currentBaselineHealth: number,
  inputs: ScenarioInputs
): SimulationResult {
  const sewageGain =
    ((inputs.sewageTreatmentCoverage - BASELINE_SCENARIO.sewageTreatmentCoverage) /
      100) *
    16;
  const dischargeGain =
    ((inputs.pollutionDischargeReduction -
      BASELINE_SCENARIO.pollutionDischargeReduction) /
      100) *
    12;
  const wasteGain =
    ((inputs.wasteCollectionEfficiency -
      BASELINE_SCENARIO.wasteCollectionEfficiency) /
      100) *
    7;
  const plasticGain =
    ((inputs.plasticWasteReduction - BASELINE_SCENARIO.plasticWasteReduction) /
      100) *
    6;
  const communityGain =
    ((inputs.communityParticipation - BASELINE_SCENARIO.communityParticipation) /
      100) *
    5;

  const rawDelta =
    sewageGain + dischargeGain + wasteGain + plasticGain + communityGain;
  const projectedScore = Math.round(
    clamp(currentBaselineHealth + rawDelta, 15, 97)
  );
  const delta = projectedScore - currentBaselineHealth;

  const improvementFactor = clamp(delta / 30, -0.4, 0.7);
  const projectedBod =
    Math.round(clamp(3.6 * (1 - improvementFactor * 0.65), 1.1, 8.5) * 100) /
    100;
  const projectedDo =
    Math.round(clamp(6.8 * (1 + improvementFactor * 0.28), 3.8, 9.2) * 100) /
    100;
  const projectedTurbidity =
    Math.round(clamp(14.7 * (1 - improvementFactor * 0.45), 4.5, 35) * 100) /
    100;

  const months = ['Now', 'M2', 'M4', 'M6', 'M8', 'M10', 'M12'];
  const timelineData = months.map((month, idx) => {
    const progress = idx / (months.length - 1);
    // Logistic-like curve toward projected target
    const eased = 1 - Math.pow(1 - progress, 2);
    return {
      month,
      baseline: Math.round(
        clamp(currentBaselineHealth - progress * 1.5, 20, 98)
      ),
      projected: Math.round(
        clamp(currentBaselineHealth + delta * eased, 20, 98)
      ),
    };
  });

  const interventionSummary: string[] = [];
  if (inputs.sewageTreatmentCoverage >= 75) {
    interventionSummary.push(
      'Expanded STP drain diversion substantially lowers simulated organic BOD load and boosts dissolved oxygen recovery.'
    );
  } else if (inputs.sewageTreatmentCoverage < 40) {
    interventionSummary.push(
      'Low sewage treatment coverage leaves urban drains as the dominant oxygen-depleting pressure.'
    );
  }
  if (inputs.plasticWasteReduction >= 65 && inputs.wasteCollectionEfficiency >= 65) {
    interventionSummary.push(
      'High waste collection and plastic reduction sharply curb visible bank accumulation at cultural ghats.'
    );
  }
  if (inputs.communityParticipation >= 60) {
    interventionSummary.push(
      'Strong student and citizen participation accelerates early anomaly reporting and ghat stewardship.'
    );
  }
  if (interventionSummary.length === 0) {
    interventionSummary.push(
      'Balanced incremental shifts across treatment, waste interception, and citizen participation.'
    );
  }

  return {
    baselineScore: currentBaselineHealth,
    projectedScore,
    delta,
    projectedBod,
    projectedDo,
    projectedTurbidity,
    timelineData,
    interventionSummary,
  };
}
