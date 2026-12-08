import { Clock, TrendingDown, TrendingUp, Minus } from 'lucide-react';
import CountUp from '@/components/reactbits/CountUp';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { HealthStatusBadge } from '@/components/common/StatusBadge';
import type { HealthStatus } from '@/types';

interface MetricCardProps {
  title: string;
  value: number;
  decimals?: number;
  unit: string;
  trendPercent: number;
  lowerIsBetter?: boolean;
  status: HealthStatus;
  explanation: string;
  timestamp: string;
  onClick?: () => void;
}

export function MetricCard({
  title,
  value,
  decimals = 2,
  unit,
  trendPercent,
  lowerIsBetter = false,
  status,
  explanation,
  timestamp,
  onClick,
}: MetricCardProps) {
  const isNeutral = Math.abs(trendPercent) < 0.5;
  const isPositiveShift = lowerIsBetter ? trendPercent < 0 : trendPercent > 0;

  return (
    <SpotlightCard
      onClick={onClick}
      spotlightColor={
        status === 'critical'
          ? 'rgba(239, 68, 68, 0.22)'
          : status === 'moderate'
            ? 'rgba(245, 158, 11, 0.2)'
            : 'rgba(0, 217, 181, 0.22)'
      }
      className={`flex h-full flex-col justify-between rounded-xl p-5 transition ${
        onClick ? 'cursor-pointer hover:translate-y-[-2px]' : ''
      }`}
      style={
        {
          '--spotlight-card-surface': 'rgba(16, 35, 44, 0.88)',
          '--spotlight-card-border': 'rgba(56, 189, 248, 0.15)',
        } as React.CSSProperties
      }
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">
            {title}
          </span>
          <HealthStatusBadge status={status} />
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="font-mono text-3xl font-bold text-[#F1F5F9]">
            <CountUp to={value} decimals={decimals} duration={1.1} trigger="view" />
          </span>
          <span className="font-mono text-xs text-[#38BDF8]">{unit}</span>
        </div>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          {isNeutral ? (
            <span className="inline-flex items-center gap-1 font-mono text-[#94A3B8]">
              <Minus className="h-3.5 w-3.5" />
              Stable vs prior 7d
            </span>
          ) : (
            <span
              className={`inline-flex items-center gap-1 font-mono ${
                isPositiveShift ? 'text-[#22C55E]' : 'text-[#F59E0B]'
              }`}
            >
              {trendPercent > 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {trendPercent > 0 ? '+' : ''}
              {trendPercent}% vs prior 7d
            </span>
          )}
        </div>

        <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
          {explanation}
        </p>
      </div>

      <div className="mt-4 flex items-center gap-1.5 border-t border-white/10 pt-2.5 font-mono text-[11px] text-[#94A3B8]">
        <Clock className="h-3 w-3 text-[#00D9B5]" />
        <span>Updated {new Date(timestamp).toLocaleString()}</span>
      </div>
    </SpotlightCard>
  );
}
