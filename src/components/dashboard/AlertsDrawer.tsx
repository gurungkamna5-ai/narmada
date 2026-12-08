import { useState } from 'react';
import { AlertTriangle, Check, Filter, RotateCcw, Trash2, X } from 'lucide-react';
import ElectricBorder from '@/components/reactbits/ElectricBorder';
import type { EnvironmentalAlert } from '@/types';

interface AlertsDrawerProps {
  open: boolean;
  onClose: () => void;
  alerts: EnvironmentalAlert[];
  onAcknowledge: (id: string) => void;
  onDismiss: (id: string) => void;
  onResetAlerts: () => void;
  reducedMotion: boolean;
}

export function AlertsDrawer({
  open,
  onClose,
  alerts,
  onAcknowledge,
  onDismiss,
  onResetAlerts,
  reducedMotion,
}: AlertsDrawerProps) {
  const [filterSeverity, setFilterSeverity] = useState<
    'all' | 'critical' | 'high' | 'moderate'
  >('all');

  if (!open) return null;

  const visibleAlerts = alerts.filter((a) => {
    if (a.dismissed) return false;
    if (filterSeverity !== 'all' && a.severity !== filterSeverity) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        aria-label="Environmental Alert Centre"
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0B1921] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 text-[#F59E0B]" />
            <div>
              <h2 className="font-display text-base font-semibold text-[#F1F5F9]">
                Environmental Alert Centre
              </h2>
              <p className="font-mono text-[11px] text-[#94A3B8]">
                Simulated Anomalies & Citizen Clusters
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close alerts drawer"
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5F9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-3">
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-[#94A3B8]" />
            {(['all', 'critical', 'high', 'moderate'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setFilterSeverity(sev)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium capitalize transition ${
                  filterSeverity === sev
                    ? 'bg-[#00D9B5]/20 text-[#00D9B5]'
                    : 'text-[#94A3B8] hover:bg-white/5'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onResetAlerts}
            className="inline-flex items-center gap-1 text-[11px] text-[#38BDF8] hover:underline"
          >
            <RotateCcw className="h-3 w-3" />
            Reset
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          <p className="rounded-lg border border-white/10 bg-[#10232C]/70 p-2.5 text-[11px] text-[#94A3B8]">
            Alerts are rule-based detections from synthetic dataset spikes and
            local citizen reports — not official government warnings.
          </p>

          {visibleAlerts.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#10232C]/50 p-8 text-center">
              <p className="text-sm font-medium text-[#F1F5F9]">
                No active alerts matching this filter
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Dismissed alerts can be restored anytime using Reset.
              </p>
            </div>
          ) : (
            visibleAlerts.map((alert) => {
              const cardInner = (
                <div
                  className={`rounded-xl border p-4 ${
                    alert.acknowledged
                      ? 'border-white/10 bg-[#10232C]/50 opacity-75'
                      : 'border-white/15 bg-[#10232C]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                        alert.severity === 'critical'
                          ? 'bg-[#EF4444]/20 text-[#EF4444]'
                          : alert.severity === 'high'
                            ? 'bg-orange-500/20 text-orange-400'
                            : 'bg-[#F59E0B]/20 text-[#F59E0B]'
                      }`}
                    >
                      {alert.severity}
                    </span>
                    <span className="font-mono text-[10px] text-[#94A3B8]">
                      {new Date(alert.timestamp).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="mt-2 text-sm font-semibold text-[#F1F5F9]">
                    {alert.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    {alert.description}
                  </p>
                  {alert.metricDetail && (
                    <p className="mt-2 rounded bg-[#050D12]/70 px-2.5 py-1.5 font-mono text-[11px] text-[#38BDF8]">
                      {alert.metricDetail}
                    </p>
                  )}

                  <div className="mt-3 flex items-center justify-end gap-2">
                    {!alert.acknowledged && (
                      <button
                        type="button"
                        onClick={() => onAcknowledge(alert.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-[#00D9B5]/35 bg-[#00D9B5]/10 px-2.5 py-1 text-[11px] font-medium text-[#00D9B5] hover:bg-[#00D9B5]/20"
                      >
                        <Check className="h-3 w-3" />
                        Acknowledge
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDismiss(alert.id)}
                      className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2.5 py-1 text-[11px] text-[#94A3B8] hover:bg-white/5 hover:text-[#F1F5F9]"
                    >
                      <Trash2 className="h-3 w-3" />
                      Dismiss
                    </button>
                  </div>
                </div>
              );

              if (alert.severity === 'critical' && !alert.acknowledged && !reducedMotion) {
                return (
                  <ElectricBorder
                    key={alert.id}
                    color="#EF4444"
                    glowColor="#EF4444"
                    borderRadius={12}
                    intensity={0.75}
                    speed={0.8}
                  >
                    {cardInner}
                  </ElectricBorder>
                );
              }

              return <div key={alert.id}>{cardInner}</div>;
            })
          )}
        </div>
      </aside>
    </div>
  );
}
