import type { HealthStatus, ReportSeverity, ReportStatus, RiskLevel } from '@/types';
import { cn } from '@/utils/cn';

export function HealthStatusBadge({ status }: { status: HealthStatus }) {
  const styles: Record<HealthStatus, string> = {
    healthy: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
    moderate: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    critical: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
  };
  const labels: Record<HealthStatus, string> = {
    healthy: 'Optimal',
    moderate: 'Moderate',
    critical: 'Critical',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide uppercase',
        styles[status]
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          status === 'healthy' && 'bg-[#22C55E]',
          status === 'moderate' && 'bg-[#F59E0B]',
          status === 'critical' && 'bg-[#EF4444]'
        )}
      />
      {labels[status]}
    </span>
  );
}

export function RiskLevelBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    'Low Risk': 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
    'Moderate Risk': 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    'High Risk': 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    'Critical Risk': 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
        styles[level]
      )}
    >
      {level}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: ReportSeverity }) {
  const styles: Record<ReportSeverity, string> = {
    Low: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
    Moderate: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    High: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
    Critical: 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium',
        styles[severity]
      )}
    >
      {severity}
    </span>
  );
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const styles: Record<ReportStatus, string> = {
    Submitted: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
    'Under Review': 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
    Verified: 'bg-[#00D9B5]/15 text-[#00D9B5] border-[#00D9B5]/30',
    'Action Required': 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/30',
    Resolved: 'bg-[#22C55E]/15 text-[#22C55E] border-[#22C55E]/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium',
        styles[status]
      )}
    >
      {status}
    </span>
  );
}
