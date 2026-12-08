import type {
  CitizenReport,
  HotspotAssessment,
  WaterQualityReading,
} from '@/types';
import {
  computeReadingHealthScore,
  getAverageMetric,
  getLatestReadingsByStation,
} from '@/utils/healthScore';

export interface AIContextPayload {
  readings: WaterQualityReading[];
  reports: CitizenReport[];
  hotspots: HotspotAssessment[];
}

export interface AIResponse {
  text: string;
  source: 'gemini-endpoint' | 'local-knowledge-engine';
  disclaimer: string;
}

/**
 * Sends a prompt to an optional server-side Gemini endpoint (/api/narmada-ai)
 * when configured, never exposing API keys in frontend code.
 * Gracefully falls back to a curated, context-aware environmental knowledge engine
 * grounded in live demonstration dashboard metrics.
 */
export async function askNarmadaAI(
  question: string,
  context: AIContextPayload
): Promise<AIResponse> {
  const apiEndpoint = import.meta.env.VITE_AI_ENDPOINT as string | undefined;

  if (apiEndpoint) {
    try {
      const latestMap = getLatestReadingsByStation(context.readings);
      const summaryContext = {
        avgHealth: Math.round(
          Object.values(latestMap).reduce(
            (s, r) => s + computeReadingHealthScore(r),
            0
          ) / Math.max(1, Object.values(latestMap).length)
        ),
        topHotspot: context.hotspots[0]?.station.name,
        topHotspotScore: context.hotspots[0]?.riskScore,
        activeReports: context.reports.filter((r) => r.status !== 'Resolved')
          .length,
      };

      const res = await fetch(apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, summaryContext }),
      });

      if (res.ok) {
        const data = (await res.json()) as { answer?: string };
        if (data.answer) {
          return {
            text: data.answer,
            source: 'gemini-endpoint',
            disclaimer:
              'AI-generated explanation via server-side Gemini endpoint using demonstration metrics. Always verify scientific thresholds against official CPCB/MPPCB guidelines.',
          };
        }
      }
    } catch {
      // Fall back smoothly to local knowledge engine
    }
  }

  // Local curated knowledge + live dashboard synthesis
  const answer = generateLocalKnowledgeResponse(question, context);
  return {
    text: answer,
    source: 'local-knowledge-engine',
    disclaimer:
      'AI-assisted educational summary generated locally from curated environmental knowledge and live demonstration telemetry (not an official regulatory assessment).',
  };
}

function generateLocalKnowledgeResponse(
  rawQuery: string,
  { readings, reports, hotspots }: AIContextPayload
): string {
  const q = rawQuery.toLowerCase();

  const latestByStation = getLatestReadingsByStation(readings);
  const latestList = Object.values(latestByStation);
  const avgHealth = Math.round(
    latestList.reduce((s, r) => s + computeReadingHealthScore(r), 0) /
      Math.max(1, latestList.length)
  );
  const avgDo = getAverageMetric(latestList, 'dissolvedOxygen') ?? 6.8;
  const avgBod = getAverageMetric(latestList, 'bod') ?? 3.4;
  const avgPh = getAverageMetric(latestList, 'ph') ?? 7.6;
  const avgTurb = getAverageMetric(latestList, 'turbidity') ?? 13.0;
  const activeReports = reports.filter((r) => r.status !== 'Resolved').length;
  const topHotspot = hotspots[0];
  const healthiest = hotspots[hotspots.length - 1];

  if (
    q.includes('current health') ||
    q.includes('summary') ||
    q.includes('status') ||
    q.includes('demo')
  ) {
    return `**Live Demonstration River Snapshot (Jabalpur Stretch)**\n\n• **Composite Demo River Health Score:** **${avgHealth}/100** (simplified educational index)\n• **Latest Station Averages:** pH **${avgPh}**, Dissolved Oxygen **${avgDo} mg/L**, BOD **${avgBod} mg/L**, Turbidity **${avgTurb} NTU**\n• **Highest Simulated Risk Node:** **${topHotspot.station.name}** (${topHotspot.riskScore}/100 — ${topHotspot.riskLevel})\n• **Healthiest Baseline Node:** **${healthiest.station.name}** (${healthiest.riskScore}/100 risk)\n• **Active Citizen Reports:** ${activeReports} unresolved observation(s) stored in this browser.\n\n*Note: These figures come from the 90-day synthetic demonstration dataset and do not imply real-time official regulatory conditions.*`;
  }

  if (q.includes('dissolved oxygen') || q.includes(' do ') || q.endsWith('do?')) {
    return `**Why Dissolved Oxygen (DO) Is Critical**\n\nDissolved oxygen (measured in mg/L) is the oxygen gas freely available in water for fish, crustaceans, and beneficial microbes.\n\n• **Healthy River Benchmark:** Typically **≥ 6.0 mg/L** for diverse freshwater ecosystems (current demo average across stations: **${avgDo} mg/L**).\n• **What Drops DO:** Untreated sewage and organic waste feed aerobic bacteria that rapidly consume oxygen, creating hypoxic stress zones.\n• **Physical Recovery:** Turbulent reaches like **Bhedaghat** recover DO naturally through cascade reaeration, whereas stagnant or drain-impacted pools recover slowly.`;
  }

  if (q.includes('sewage') || q.includes('untreated') || q.includes('bod') || q.includes('cod')) {
    return `**How Untreated Sewage & Drain Gaps Affect Aquatic Life**\n\nWhen domestic drains bypass Sewage Treatment Plants (STPs):\n\n1. **Oxygen Depletion (High BOD):** Aerobic microorganisms consume dissolved oxygen to break down organic matter, driving **BOD** up (current demo average: **${avgBod} mg/L**) and **DO** down.\n2. **Nutrient & Algal Surges:** Excess phosphates and nitrates trigger surface algal blooms that block sunlight to submerged plants.\n3. **Pathogen & Ammonia Risk:** Untreated greywater introduces fecal coliforms and ammonia toxicity.\n\n*Policy Context:* Joint committee reviews submitted to the National Green Tribunal (NGT) emphasize closing gaps in sewer connectivity and intercepting drains into treatment facilities.`;
  }

  if (
    q.includes('highest') ||
    q.includes('hotspot') ||
    q.includes('risk') ||
    q.includes('which monitoring') ||
    q.includes('which location')
  ) {
    const reasons = topHotspot.simpleLanguageReasons
      .map((r) => `• ${r}`)
      .join('\n');
    return `**Highest Simulated Risk Location: ${topHotspot.station.name}**\n\n• **Demonstration Risk Score:** **${topHotspot.riskScore}/100 (${topHotspot.riskLevel})**\n• **Current Demo Health Score:** ${topHotspot.healthScore}/100\n\n**Why this location ranked highest in the demo engine:**\n${reasons}\n\n**Suggested Educational Interventions:**\n${topHotspot.suggestedInterventions.map((a) => `• ${a}`).join('\n')}`;
  }

  if (
    q.includes('student') ||
    q.includes('help') ||
    q.includes('conserve') ||
    q.includes('waste') ||
    q.includes('dispose')
  ) {
    return `**How Students & Citizens Can Help Conserve the Narmada**\n\n• **Zero-Plastic Ghat Visits:** Carry steel/reusable bottles and keep wrappers out of river steps.\n• **Nirmalya Segregation:** Separate polythene bags and synthetic foil before placing floral offerings in composting bins.\n• **Ghat Audits & Cleanups:** Use the **Conservation Hub** planner to organize a monthly 1-hour dry-waste audit with your school or college eco-club.\n• **Factual Citizen Reporting:** Log clear location-tagged observations in the **Citizen Reports** tab to map recurring litter or drain hotspots.\n• **Household Prevention:** Never dispose of cooking oils, paints, or harsh chemicals into storm drains.`;
  }

  if (q.includes('report') || q.includes('how to') || q.includes('submit')) {
    return `**How to Submit a Citizen Observation**\n\n1. Open **Citizen Reports** from the sidebar (or click **Report Pollution**).\n2. Enter a clear title, select the pollution category (e.g., *Plastic waste*, *Suspected sewage discharge*, *Religious waste*), and pick severity.\n3. Click a location directly on the interactive picker map or select one of the 6 Jabalpur ghat corridors.\n4. Optionally attach a photo for visual context and submit to receive a unique tracking ID (e.g., \`NRM-XXXX-XX\`).\n\n*Important:* Reports are persisted locally in your browser for demonstration and are not transmitted to government authorities.`;
  }

  if (q.includes('ph') || q.includes('turbidity') || q.includes('temperature')) {
    return `**Understanding Key Water Parameters in This Platform**\n\n• **pH (6.5–8.5 ideal):** Indicates acidity/alkalinity. Demo average is **${avgPh}**.\n• **Turbidity (≤ 12 NTU ideal):** Measures water cloudiness from suspended silt or organic solids. Demo average is **${avgTurb} NTU**.\n• **Temperature (°C):** Warmer water naturally holds less dissolved oxygen.\n• **BOD vs COD:** BOD reflects biodegradable organic waste; COD measures total chemically oxidizable matter (both biodegradable and non-biodegradable).`;
  }

  return `**Narmada AI — Environmental Intelligence Assistant**\n\nBased on the active demonstration dataset across 6 Jabalpur locations:\n• **Demo River Health Score:** **${avgHealth}/100**\n• **Top Simulated Hotspot:** **${topHotspot.station.name}** (${topHotspot.riskScore}/100)\n• **Active Citizen Reports:** ${activeReports}\n\nYou can ask me to:\n• Summarize the current river health in this demo\n• Explain **Dissolved Oxygen**, **BOD**, **COD**, **pH**, or **Turbidity**\n• Explain why a monitoring node has a higher simulated risk\n• Share student conservation actions or responsible reporting steps.`;
}
