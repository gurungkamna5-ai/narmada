import { useMemo, useState } from 'react';
import {
  Info,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import CountUp from '@/components/reactbits/CountUp';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import type { ScenarioInputs } from '@/types';
import {
  BASELINE_SCENARIO,
  simulateRiverFutures,
} from '@/utils/simulatorEngine';

interface SimulatorPageProps {
  currentBaselineHealth: number;
}

export function SimulatorPage({ currentBaselineHealth }: SimulatorPageProps) {
  const [inputs, setInputs] = useState<ScenarioInputs>({
    sewageTreatmentCoverage: 75,
    plasticWasteReduction: 60,
    communityParticipation: 55,
    wasteCollectionEfficiency: 70,
    pollutionDischargeReduction: 65,
  });

  const result = useMemo(
    () => simulateRiverFutures(currentBaselineHealth, inputs),
    [currentBaselineHealth, inputs]
  );

  const sliderConfigs: Array<{
    key: keyof ScenarioInputs;
    label: string;
    description: string;
  }> = [
    {
      key: 'sewageTreatmentCoverage',
      label: 'Sewage Treatment Coverage (STP Diversion)',
      description:
        'Percentage of urban drains intercepted and routed to functioning STPs.',
    },
    {
      key: 'pollutionDischargeReduction',
      label: 'Pollution Discharge Reduction',
      description:
        'Reduction in untreated greywater, commercial effluent, and chemical runoff.',
    },
    {
      key: 'wasteCollectionEfficiency',
      label: 'Waste Collection Efficiency',
      description:
        'Segregated dry/wet waste & nirmalya collection frequency along riverbanks.',
    },
    {
      key: 'plasticWasteReduction',
      label: 'Plastic Waste Reduction',
      description:
        'Replacement of single-use plastics at ghat markets and tourist zones.',
    },
    {
      key: 'communityParticipation',
      label: 'Community & Student Participation',
      description:
        'Volunteer river audits, citizen reporting, and local stewardship drives.',
    },
  ];

  const applyPreset = (preset: 'baseline' | 'stp' | 'ambitious') => {
    if (preset === 'baseline') setInputs({ ...BASELINE_SCENARIO });
    if (preset === 'stp') {
      setInputs({
        sewageTreatmentCoverage: 85,
        plasticWasteReduction: 45,
        communityParticipation: 45,
        wasteCollectionEfficiency: 65,
        pollutionDischargeReduction: 75,
      });
    }
    if (preset === 'ambitious') {
      setInputs({
        sewageTreatmentCoverage: 95,
        plasticWasteReduction: 88,
        communityParticipation: 85,
        wasteCollectionEfficiency: 90,
        pollutionDischargeReduction: 90,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Educational Model Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#38BDF8]/30 bg-[#0B1921]/90 p-5 backdrop-blur-md md:flex-row md:items-center">
        <div>
          <div className="inline-flex items-center gap-2 font-mono text-xs text-[#38BDF8] uppercase">
            <SlidersHorizontal className="h-4 w-4" />
            River Futures — Interactive Scenario Simulator
          </div>
          <h2 className="mt-1 font-display text-xl font-bold text-[#F1F5F9]">
            Explore Hypothetical Conservation Interventions
          </h2>
          <p className="mt-1 max-w-2xl text-xs text-[#94A3B8]">
            Adjust treatment coverage, waste management, and citizen
            participation levers below. This is an{' '}
            <strong className="text-[#F1F5F9]">
              educational mathematical model
            </strong>{' '}
            designed to illustrate relative leverage—not a scientifically
            validated hydrological forecast.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => applyPreset('baseline')}
            className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#10232C] px-3 py-1.5 text-xs text-[#CBD5E1] hover:text-[#F1F5F9]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Baseline
          </button>
          <button
            type="button"
            onClick={() => applyPreset('stp')}
            className="rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3 py-1.5 text-xs font-medium text-[#38BDF8]"
          >
            STP Focus
          </button>
          <button
            type="button"
            onClick={() => applyPreset('ambitious')}
            className="rounded-lg bg-[#00D9B5] px-3 py-1.5 text-xs font-semibold text-[#050D12]"
          >
            Full River Revival
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sliders Panel */}
        <div className="space-y-4 rounded-xl border border-white/10 bg-[#10232C]/90 p-5 lg:col-span-5">
          <h3 className="font-display text-base font-bold text-[#F1F5F9]">
            Intervention Levers
          </h3>

          {sliderConfigs.map((cfg) => (
            <div
              key={cfg.key}
              className="rounded-xl border border-white/10 bg-[#050D12]/55 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor={`slider-${cfg.key}`}
                  className="text-xs font-semibold text-[#F1F5F9]"
                >
                  {cfg.label}
                </label>
                <span className="font-mono text-sm font-bold text-[#00D9B5]">
                  {inputs[cfg.key]}%
                </span>
              </div>
              <input
                id={`slider-${cfg.key}`}
                type="range"
                min={0}
                max={100}
                value={inputs[cfg.key]}
                onChange={(e) =>
                  setInputs((prev) => ({
                    ...prev,
                    [cfg.key]: Number(e.target.value),
                  }))
                }
                className="mt-2.5 w-full accent-[#00D9B5]"
              />
              <p className="mt-1 text-[11px] text-[#94A3B8]">
                {cfg.description}
              </p>
            </div>
          ))}
        </div>

        {/* Before & After + Trajectory Chart */}
        <div className="space-y-5 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <SpotlightCard
              spotlightColor="rgba(148, 163, 184, 0.15)"
              className="rounded-xl p-4"
              style={
                {
                  '--spotlight-card-surface': 'rgba(16, 35, 44, 0.9)',
                  '--spotlight-card-border': 'rgba(148, 163, 184, 0.2)',
                } as React.CSSProperties
              }
            >
              <span className="font-mono text-[11px] text-[#94A3B8] uppercase">
                Current Demo Baseline
              </span>
              <div className="mt-2 font-mono text-3xl font-bold text-[#CBD5E1]">
                {result.baselineScore}
                <span className="text-sm font-normal text-[#94A3B8]">/100</span>
              </div>
              <p className="mt-1 text-[11px] text-[#94A3B8]">
                Before scenario adjustments
              </p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(0, 217, 181, 0.25)"
              className="rounded-xl p-4"
              style={
                {
                  '--spotlight-card-surface': 'rgba(16, 35, 44, 0.9)',
                  '--spotlight-card-border': 'rgba(0, 217, 181, 0.35)',
                } as React.CSSProperties
              }
            >
              <span className="font-mono text-[11px] text-[#00D9B5] uppercase">
                Projected Score
              </span>
              <div className="mt-2 font-mono text-3xl font-bold text-[#F1F5F9]">
                <CountUp to={result.projectedScore} duration={0.6} trigger="load" />
                <span className="text-sm font-normal text-[#94A3B8]">/100</span>
              </div>
              <p className="mt-1 text-[11px] text-[#00D9B5]">
                Educational model output
              </p>
            </SpotlightCard>

            <SpotlightCard
              spotlightColor="rgba(34, 197, 94, 0.22)"
              className="rounded-xl p-4"
              style={
                {
                  '--spotlight-card-surface': 'rgba(16, 35, 44, 0.9)',
                  '--spotlight-card-border': 'rgba(34, 197, 94, 0.28)',
                } as React.CSSProperties
              }
            >
              <span className="font-mono text-[11px] text-[#94A3B8] uppercase">
                Estimated Shift
              </span>
              <div
                className={`mt-2 flex items-center gap-1.5 font-mono text-3xl font-bold ${
                  result.delta >= 0 ? 'text-[#22C55E]' : 'text-[#EF4444]'
                }`}
              >
                <TrendingUp className="h-5 w-5" />
                {result.delta >= 0 ? '+' : ''}
                {result.delta} pts
              </div>
              <p className="mt-1 text-[11px] text-[#94A3B8]">
                Est. BOD {result.projectedBod} mg/L · DO {result.projectedDo}{' '}
                mg/L
              </p>
            </SpotlightCard>
          </div>

          {/* 12-Month Projected Trajectory */}
          <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
            <h3 className="font-display text-base font-bold text-[#F1F5F9]">
              12-Month Hypothetical Health Score Trajectory
            </h3>
            <p className="mb-4 text-xs text-[#94A3B8]">
              Comparing business-as-usual drift vs. selected intervention curve
            </p>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.timelineData}>
                  <CartesianGrid
                    stroke="rgba(148,163,184,0.12)"
                    strokeDasharray="3 3"
                  />
                  <XAxis dataKey="month" stroke="#94A3B8" tick={{ fontSize: 11 }} />
                  <YAxis domain={[20, 100]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1921',
                      borderColor: 'rgba(56,189,248,0.25)',
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="baseline"
                    name="Unchanged Baseline"
                    stroke="#94A3B8"
                    strokeDasharray="5 5"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="projected"
                    name="Projected Intervention Scenario"
                    stroke="#00D9B5"
                    strokeWidth={3}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Intervention Explanation */}
          <div className="rounded-xl border border-white/10 bg-[#10232C]/90 p-5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[#00D9B5] uppercase">
              <Sparkles className="h-4 w-4" />
              Interpretation of Selected Interventions
            </div>
            <ul className="space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
              {result.interventionSummary.map((line) => (
                <li key={line} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D9B5]" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-start gap-2 border-t border-white/10 pt-3 text-[11px] text-[#94A3B8]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              <span>
                Estimated parameters (BOD {result.projectedBod} mg/L, DO{' '}
                {result.projectedDo} mg/L, Turbidity {result.projectedTurbidity}{' '}
                NTU) are simplified linear-weighted educational projections.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
