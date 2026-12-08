import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Flame,
  HelpCircle,
  Info,
  TrendingDown,
  TrendingUp,
  Minus,
  X,
} from 'lucide-react';
import ElectricBorder from '@/components/reactbits/ElectricBorder';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { RiskLevelBadge } from '@/components/common/StatusBadge';
import type { HotspotAssessment } from '@/types';

interface HotspotsPageProps {
  hotspots: HotspotAssessment[];
  reducedMotion: boolean;
}

export function HotspotsPage({ hotspots, reducedMotion }: HotspotsPageProps) {
  const [selectedForWhy, setSelectedForWhy] =
    useState<HotspotAssessment | null>(null);

  return (
    <div className="space-y-6">
      {/* Transparent Rule-Based Header */}
      <div className="rounded-xl border border-white/10 bg-[#0B1921]/90 p-5 backdrop-blur-md">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 font-mono text-xs tracking-wider text-[#F59E0B] uppercase">
              <Flame className="h-4 w-4" />
              Rule-Based Environmental Risk Engine (0–100)
            </div>
            <h2 className="mt-1 font-display text-xl font-bold text-[#F1F5F9]">
              Simulated Pollution Hotspot Ranking
            </h2>
            <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#94A3B8]">
              This transparent, deterministic scoring engine combines water
              quality deviations (40 pts), active citizen reports &amp; severity
              (30 pts), 14-day trend trajectory (15 pts), and recent dataset
              anomalies (15 pts). It is a rule-based analytical heuristic—not a
              trained machine learning model.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4 md:shrink-0">
            {[
              { label: '0–30', name: 'Low Risk', color: '#22C55E' },
              { label: '31–60', name: 'Moderate', color: '#F59E0B' },
              { label: '61–80', name: 'High Risk', color: '#F97316' },
              { label: '81–100', name: 'Critical', color: '#EF4444' },
            ].map((tier) => (
              <div
                key={tier.name}
                className="rounded-lg border border-white/10 bg-[#10232C] px-2.5 py-2 text-center"
              >
                <div
                  className="font-mono font-bold"
                  style={{ color: tier.color }}
                >
                  {tier.label}
                </div>
                <div className="text-[10px] text-[#94A3B8]">{tier.name}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ranked Hotspot Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {hotspots.map((item, idx) => {
          const isPriority = item.riskScore >= 61;

          const cardContent = (
            <SpotlightCard
              spotlightColor={
                item.riskScore >= 61
                  ? 'rgba(239, 68, 68, 0.2)'
                  : 'rgba(0, 217, 181, 0.18)'
              }
              className="flex h-full flex-col justify-between rounded-xl p-5"
              style={
                {
                  '--spotlight-card-surface': 'rgba(16, 35, 44, 0.92)',
                  '--spotlight-card-border': 'rgba(56, 189, 248, 0.16)',
                } as React.CSSProperties
              }
            >
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-[#050D12] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#38BDF8]">
                        Rank #{idx + 1}
                      </span>
                      <span className="font-mono text-[11px] text-[#94A3B8]">
                        Simulated Node
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold text-[#F1F5F9]">
                      {item.station.name}
                    </h3>
                    <p className="text-xs text-[#94A3B8]">
                      {item.station.zone}
                    </p>
                  </div>

                  <div className="text-right">
                    <RiskLevelBadge level={item.riskLevel} />
                    <div className="mt-2 font-mono text-2xl font-bold text-[#F1F5F9]">
                      {item.riskScore}
                      <span className="text-xs font-normal text-[#94A3B8]">
                        /100
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contributing Factors Bars */}
                <div className="mt-4 space-y-2.5">
                  {item.factors.map((f) => (
                    <div key={f.label}>
                      <div className="flex justify-between text-xs">
                        <span className="text-[#CBD5E1]">{f.label}</span>
                        <span className="font-mono text-[#00D9B5]">
                          {f.points} / {f.maxPoints} pts
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#050D12]">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#00D9B5] to-[#38BDF8]"
                          style={{
                            width: `${(f.points / f.maxPoints) * 100}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Trend & Meta */}
                <div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-white/10 bg-[#050D12]/60 px-3 py-2 text-xs">
                  <span className="inline-flex items-center gap-1 font-mono text-[#CBD5E1]">
                    {item.trendDirection === 'worsening' && (
                      <TrendingDown className="h-3.5 w-3.5 text-[#EF4444]" />
                    )}
                    {item.trendDirection === 'improving' && (
                      <TrendingUp className="h-3.5 w-3.5 text-[#22C55E]" />
                    )}
                    {item.trendDirection === 'stable' && (
                      <Minus className="h-3.5 w-3.5 text-[#94A3B8]" />
                    )}
                    Trend: {item.trendDirection}
                  </span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="font-mono text-[#CBD5E1]">
                    Reports: {item.recentReportCount}
                  </span>
                  <span className="text-[#94A3B8]">·</span>
                  <span className="font-mono text-[#CBD5E1]">
                    Anomalies: {item.anomalyCount}
                  </span>
                </div>

                {/* Interventions */}
                <div className="mt-4">
                  <div className="text-[11px] font-semibold tracking-wide text-[#94A3B8] uppercase">
                    Suggested Interventions
                  </div>
                  <ul className="mt-1.5 space-y-1 text-xs text-[#CBD5E1]">
                    {item.suggestedInterventions.slice(0, 2).map((act) => (
                      <li key={act} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00D9B5]" />
                        <span>{act}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3">
                <span className="text-[11px] text-[#94A3B8]">
                  Demo Health: {item.healthScore}/100
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedForWhy(item)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-3 py-1.5 text-xs font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
                >
                  <HelpCircle className="h-3.5 w-3.5" />
                  Why this location?
                </button>
              </div>
            </SpotlightCard>
          );

          if (isPriority && idx === 0 && !reducedMotion) {
            return (
              <ElectricBorder
                key={item.station.id}
                color="#EF4444"
                glowColor="#F97316"
                borderRadius={12}
                intensity={0.6}
                speed={0.75}
              >
                {cardContent}
              </ElectricBorder>
            );
          }

          return <div key={item.station.id}>{cardContent}</div>;
        })}
      </div>

      {/* "Why This Location?" Modal */}
      {selectedForWhy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSelectedForWhy(null)}
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Risk explanation for ${selectedForWhy.station.name}`}
            className="relative z-10 max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#38BDF8]/30 bg-[#0B1921] p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <span className="font-mono text-xs text-[#00D9B5] uppercase">
                  Plain-Language Risk Breakdown
                </span>
                <h3 className="mt-1 font-display text-xl font-bold text-[#F1F5F9]">
                  Why {selectedForWhy.station.name} Scored{' '}
                  {selectedForWhy.riskScore}/100
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedForWhy(null)}
                aria-label="Close modal"
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5F9]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-center gap-3">
                <RiskLevelBadge level={selectedForWhy.riskLevel} />
                <span className="text-xs text-[#94A3B8]">
                  {selectedForWhy.station.zone}
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#10232C] p-4">
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[#F1F5F9] uppercase">
                  <Info className="h-3.5 w-3.5 text-[#38BDF8]" />
                  In Simple Words
                </h4>
                <ul className="space-y-2 text-xs leading-relaxed text-[#CBD5E1]">
                  {selectedForWhy.simpleLanguageReasons.map((r) => (
                    <li key={r} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#00D9B5]" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold text-[#94A3B8] uppercase">
                  Rule-Based Point Allocation
                </h4>
                {selectedForWhy.factors.map((f) => (
                  <div
                    key={f.label}
                    className="rounded-lg border border-white/10 bg-[#050D12]/60 p-3 text-xs"
                  >
                    <div className="flex justify-between font-semibold text-[#F1F5F9]">
                      <span>{f.label}</span>
                      <span className="font-mono text-[#00D9B5]">
                        {f.points} / {f.maxPoints} pts
                      </span>
                    </div>
                    <p className="mt-1 text-[#94A3B8]">{f.explanation}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-[11px] text-[#FDE68A]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  This explanation is generated strictly from synthetic
                  demonstration measurements and local browser citizen entries.
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
