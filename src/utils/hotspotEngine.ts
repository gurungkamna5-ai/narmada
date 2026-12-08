import { MONITORING_STATIONS } from '@/data/stations';
import type {
  CitizenReport,
  HotspotAssessment,
  HotspotFactor,
  RiskLevel,
  WaterQualityReading,
} from '@/types';
import { clamp, computeReadingHealthScore, getAverageMetric } from './healthScore';

export function classifyRiskLevel(score: number): RiskLevel {
  if (score <= 30) return 'Low Risk';
  if (score <= 60) return 'Moderate Risk';
  if (score <= 80) return 'High Risk';
  return 'Critical Risk';
}

/**
 * Transparent, rule-based demonstration hotspot risk engine (0–100).
 * Combines water quality deviations, citizen report frequency & severity,
 * historical trend direction, and recent dataset anomalies.
 * Not a trained ML model.
 */
export function assessPollutionHotspots(
  readings: WaterQualityReading[],
  reports: CitizenReport[]
): HotspotAssessment[] {
  const assessments: HotspotAssessment[] = MONITORING_STATIONS.map((station) => {
    const stationReadings = readings
      .filter((r) => r.stationId === station.id)
      .sort((a, b) => a.date.localeCompare(b.date));

    const recent14 = stationReadings.slice(-14);
    const prior14 = stationReadings.slice(-28, -14);

    const avgRecentDo = getAverageMetric(recent14, 'dissolvedOxygen') ?? 7;
    const avgRecentBod = getAverageMetric(recent14, 'bod') ?? 2.5;
    const avgRecentCod = getAverageMetric(recent14, 'cod') ?? 12;
    const avgRecentTurb = getAverageMetric(recent14, 'turbidity') ?? 10;
    const avgRecentPh = getAverageMetric(recent14, 'ph') ?? 7.4;

    const latestReading = stationReadings[stationReadings.length - 1];
    const healthScore = latestReading
      ? computeReadingHealthScore(latestReading)
      : 70;

    // 1. Water Quality Deviation (0 - 40 pts)
    let wqDev = 0;
    if (avgRecentDo < 6.5) wqDev += clamp((6.5 - avgRecentDo) * 9, 0, 15);
    if (avgRecentBod > 3.0) wqDev += clamp((avgRecentBod - 3.0) * 4.5, 0, 13);
    if (avgRecentCod > 18) wqDev += clamp((avgRecentCod - 18) * 0.45, 0, 6);
    if (avgRecentTurb > 15) wqDev += clamp((avgRecentTurb - 15) * 0.35, 0, 6);
    if (Math.abs(avgRecentPh - 7.4) > 0.5) wqDev += 4;
    const wqPoints = Math.round(clamp(wqDev, 0, 40));

    // 2. Citizen Report Frequency & Severity (0 - 30 pts)
    const activeStationReports = reports.filter(
      (rep) => rep.stationId === station.id && rep.status !== 'Resolved'
    );
    const severityWeights: Record<CitizenReport['severity'], number> = {
      Low: 4,
      Moderate: 7,
      High: 11,
      Critical: 15,
    };
    const rawReportPoints = activeStationReports.reduce(
      (sum, r) => sum + severityWeights[r.severity],
      0
    );
    const reportPoints = Math.round(clamp(rawReportPoints, 0, 30));

    // 3. Historical Trend Penalty (0 - 15 pts)
    const recentHealth =
      recent14.reduce((s, r) => s + computeReadingHealthScore(r), 0) /
      Math.max(1, recent14.length);
    const priorHealth =
      prior14.reduce((s, r) => s + computeReadingHealthScore(r), 0) /
      Math.max(1, prior14.length);
    const healthDelta = recentHealth - priorHealth;

    let trendDirection: HotspotAssessment['trendDirection'] = 'stable';
    let trendPoints = 5;
    if (healthDelta <= -3) {
      trendDirection = 'worsening';
      trendPoints = clamp(Math.round(8 + Math.abs(healthDelta)), 8, 15);
    } else if (healthDelta >= 3) {
      trendDirection = 'improving';
      trendPoints = 2;
    }

    // 4. Recent Anomalies (0 - 15 pts)
    const recentAnomalies = stationReadings
      .slice(-30)
      .filter((r) => r.isAnomaly);
    const anomalyPoints = Math.round(clamp(recentAnomalies.length * 6, 0, 15));

    const riskScore = clamp(
      wqPoints + reportPoints + trendPoints + anomalyPoints,
      0,
      100
    );
    const riskLevel = classifyRiskLevel(riskScore);

    const factors: HotspotFactor[] = [
      {
        label: 'Water Quality Deviation',
        points: wqPoints,
        maxPoints: 40,
        explanation: `14-day demo averages: DO ${avgRecentDo} mg/L, BOD ${avgRecentBod} mg/L, Turbidity ${avgRecentTurb} NTU.`,
      },
      {
        label: 'Citizen Reports & Severity',
        points: reportPoints,
        maxPoints: 30,
        explanation: `${activeStationReports.length} active citizen report(s) linked to this corridor.`,
      },
      {
        label: 'Historical Environmental Trend',
        points: trendPoints,
        maxPoints: 15,
        explanation: `14-day demonstration health trajectory is ${trendDirection} (${healthDelta >= 0 ? '+' : ''}${Math.round(healthDelta * 10) / 10} pts).`,
      },
      {
        label: 'Recent Dataset Anomalies',
        points: anomalyPoints,
        maxPoints: 15,
        explanation: `${recentAnomalies.length} simulated anomaly event(s) flagged in the past 30 days.`,
      },
    ];

    const simpleLanguageReasons: string[] = [];
    if (avgRecentBod > 3.5 || avgRecentDo < 6.2) {
      simpleLanguageReasons.push(
        `Simulated organic load (BOD ${avgRecentBod} mg/L) and dissolved oxygen (${avgRecentDo} mg/L) indicate higher stress on aquatic life compared to upstream Bargi Dam.`
      );
    } else {
      simpleLanguageReasons.push(
        `Simulated oxygen and organic demand levels remain comparatively balanced at this stretch.`
      );
    }
    if (activeStationReports.length > 0) {
      simpleLanguageReasons.push(
        `Citizens logged ${activeStationReports.length} active environmental observation(s) here (such as ${activeStationReports[0].category.toLowerCase()}).`
      );
    } else {
      simpleLanguageReasons.push(
        'No unresolved citizen pollution reports are currently logged near this location.'
      );
    }
    if (recentAnomalies.length > 0) {
      simpleLanguageReasons.push(
        `The synthetic dataset recorded ${recentAnomalies.length} short-term spike(s) in turbidity or organic demand over the last 30 days.`
      );
    }

    const summaryExplanation = `${station.name} scores ${riskScore}/100 (${riskLevel}) in this rule-based demonstration model, driven primarily by ${
      wqPoints >= reportPoints
        ? 'simulated water quality deviations'
        : 'active citizen observation volume'
    }.`;

    return {
      station,
      riskScore,
      riskLevel,
      healthScore,
      recentReportCount: activeStationReports.length,
      anomalyCount: recentAnomalies.length,
      trendDirection,
      factors,
      summaryExplanation,
      simpleLanguageReasons,
      suggestedInterventions: station.recommendedActions,
    };
  });

  return assessments.sort((a, b) => b.riskScore - a.riskScore);
}
