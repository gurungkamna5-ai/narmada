import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bell,
  FileWarning,
  Flame,
  Info,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import CountUp from '@/components/reactbits/CountUp';
import ElectricBorder from '@/components/reactbits/ElectricBorder';
import SpotlightCard from '@/components/reactbits/SpotlightCard';
import { HealthStatusBadge, RiskLevelBadge } from '@/components/common/StatusBadge';
import { MetricCard } from '@/components/dashboard/MetricCard';
import { MONITORING_STATIONS, STATION_MAP } from '@/data/stations';
import type {
  AppRoute,
  CitizenReport,
  EnvironmentalAlert,
  HotspotAssessment,
  StationId,
  WaterQualityReading,
} from '@/types';
import {
  PARAMETER_METADATA,
  computeMetricTrendPercent,
  computeReadingHealthScore,
  getAverageMetric,
  getHealthStatusFromScore,
  getLatestReadingsByStation,
} from '@/utils/healthScore';

interface DashboardPageProps {
  readings: WaterQualityReading[];
  reports: CitizenReport[];
  hotspots: HotspotAssessment[];
  activeAlerts: EnvironmentalAlert[];
  onNavigate: (route: AppRoute) => void;
  onOpenAlertsDrawer: () => void;
  reducedMotion: boolean;
}

export function DashboardPage({
  readings,
  reports,
  hotspots,
  activeAlerts,
  onNavigate,
  onOpenAlertsDrawer,
  reducedMotion,
}: DashboardPageProps) {
  const [selectedStation, setSelectedStation] = useState<StationId | 'all'>('all');

  const scopedReadings = useMemo(
    () =>
      selectedStation === 'all'
        ? readings
        : readings.filter((r) => r.stationId === selectedStation),
    [readings, selectedStation]
  );

  const latestByStation = useMemo(
    () => getLatestReadingsByStation(readings),
    [readings]
  );

  const latestScopedList = useMemo(() => {
    if (selectedStation === 'all') return Object.values(latestByStation);
    const single = latestByStation[selectedStation];
    return single ? [single] : [];
  }, [latestByStation, selectedStation]);

  const latestTimestamp = latestScopedList[0]?.timestamp ?? '2026-12-08T09:30:00.000Z';

  const riverHealthScore = useMemo(() => {
    if (latestScopedList.length === 0) return 70;
    const sum = latestScopedList.reduce(
      (s, r) => s + computeReadingHealthScore(r),
      0
    );
    return Math.round(sum / latestScopedList.length);
  }, [latestScopedList]);

  const avgPh = getAverageMetric(latestScopedList, 'ph') ?? 7.5;
  const avgDo = getAverageMetric(latestScopedList, 'dissolvedOxygen') ?? 6.8;
  const avgBod = getAverageMetric(latestScopedList, 'bod') ?? 3.4;
  const avgCod = getAverageMetric(latestScopedList, 'cod') ?? 16.5;
  const avgTurbidity = getAverageMetric(latestScopedList, 'turbidity') ?? 13.0;
  const avgTemp = getAverageMetric(latestScopedList, 'temperature') ?? 24.1;

  const activeReportsCount = reports.filter((r) => r.status !== 'Resolved').length;
  const highRiskCount = hotspots.filter(
    (h) => h.riskLevel === 'High Risk' || h.riskLevel === 'Critical Risk'
  ).length;

  // 30-day trend chart data
  const healthTrendSeries = useMemo(() => {
    const byDate = new Map<string, WaterQualityReading[]>();
    for (const r of scopedReadings) {
      const arr = byDate.get(r.date) ?? [];
      arr.push(r);
      byDate.set(r.date, arr);
    }
    const dates = Array.from(byDate.keys()).sort().slice(-30);
    return dates.map((date) => {
      const list = byDate.get(date) ?? [];
      const avgHealth = Math.round(
        list.reduce((s, r) => s + computeReadingHealthScore(r), 0) /
          Math.max(1, list.length)
      );
      const avgDoDay = getAverageMetric(list, 'dissolvedOxygen') ?? 6.5;
      return {
        date: date.slice(5),
        healthScore: avgHealth,
        do: avgDoDay,
      };
    });
  }, [scopedReadings]);

  const stationComparisonData = useMemo(() => {
    return MONITORING_STATIONS.map((st) => {
      const r = latestByStation[st.id];
      return {
        name: st.name.replace(' Ghat', ''),
        health: r ? computeReadingHealthScore(r) : 70,
        bod: r?.bod ?? 0,
        do: r?.dissolvedOxygen ?? 0,
      };
    });
  }, [latestByStation]);

  const topCriticalAlert = activeAlerts.find(
    (a) => a.severity === 'critical' && !a.acknowledged
  );

  return (
    <div className="space-y-6">
      {/* Station Scope & Quick Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0B1921]/85 p-4 backdrop-blur-md sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-sm font-semibold text-[#F1F5F9]">
            Monitoring Network Scope
          </h2>
          <p className="text-xs text-[#94A3B8]">
            Switch between all 6 Jabalpur nodes or inspect an individual river station.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select monitoring station scope"
            value={selectedStation}
            onChange={(e) =>
              setSelectedStation(e.target.value as StationId | 'all')
            }
            className="rounded-lg border border-white/15 bg-[#10232C] px-3 py-2 text-xs font-medium text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
          >
            <option value="all">All 6 Jabalpur Stations (Composite)</option>
            {MONITORING_STATIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.zone}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('analytics')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3 py-2 text-xs font-semibold text-[#38BDF8] transition hover:bg-[#38BDF8]/20"
          >
            Full Analytics
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Hero Row: River Health Score + Active Reports + High-Risk Locations */}
      <div className="grid gap-4 lg:grid-cols-12">
        <SpotlightCard
          spotlightColor="rgba(0, 217, 181, 0.25)"
          className="rounded-xl p-6 lg:col-span-6"
          style={
            {
              '--spotlight-card-surface': 'rgba(16, 35, 44, 0.9)',
              '--spotlight-card-border': 'rgba(0, 217, 181, 0.28)',
            } as React.CSSProperties
          }
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="font-mono text-xs tracking-wider text-[#00D9B5] uppercase">
                Composite Water Quality Index (Demo)
              </span>
              <h2 className="mt-1 font-display text-xl font-bold text-[#F1F5F9]">
                River Health Score —{' '}
                {selectedStation === 'all'
                  ? 'Jabalpur Stretch'
                  : STATION_MAP[selectedStation].name}
              </h2>
            </div>
            <HealthStatusBadge
              status={getHealthStatusFromScore(riverHealthScore)}
            />
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-6">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-5xl font-bold text-[#F1F5F9]">
                <CountUp to={riverHealthScore} duration={1.2} trigger="view" />
              </span>
              <span className="font-mono text-lg text-[#94A3B8]">/ 100</span>
            </div>
            <div className="min-w-[180px] flex-1">
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#050D12]">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${riverHealthScore}%`,
                    background:
                      riverHealthScore >= 72
                        ? '#22C55E'
                        : riverHealthScore >= 50
                          ? '#F59E0B'
                          : '#EF4444',
                  }}
                />
              </div>
              <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#94A3B8]">
                <span>0 Critical</span>
                <span>50 Moderate</span>
                <span>72+ Optimal</span>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-lg border border-white/10 bg-[#050D12]/60 p-3 text-xs text-[#94A3B8]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
            <span>
              Simplified demonstration index weighted from DO (30%), BOD (28%),
              pH (16%), COD (14%), and Turbidity (12%). Not an officially certified
              CPCB/MPPCB assessment or safety rating for drinking or bathing.
            </span>
          </div>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(56, 189, 248, 0.22)"
          onClick={() => onNavigate('reports')}
          className="cursor-pointer rounded-xl p-6 transition hover:translate-y-[-2px] lg:col-span-3"
          style={
            {
              '--spotlight-card-surface': 'rgba(16, 35, 44, 0.9)',
              '--spotlight-card-border': 'rgba(56, 189, 248, 0.2)',
            } as React.CSSProperties
          }
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">
              Active Pollution Reports
            </span>
            <FileWarning className="h-5 w-5 text-[#38BDF8]" />
          </div>
          <div className="mt-4 font-mono text-4xl font-bold text-[#F1F5F9]">
            <CountUp to={activeReportsCount} duration={1.1} trigger="view" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
            Unresolved citizen observations stored in LocalStorage ({reports.length}{' '}
            total logged).
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8]">
            Manage & Submit Reports <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </SpotlightCard>

        <SpotlightCard
          spotlightColor="rgba(245, 158, 11, 0.22)"
          onClick={() => onNavigate('hotspots')}
          className="cursor-pointer rounded-xl p-6 transition hover:translate-y-[-2px] lg:col-span-3"
          style={
            {
              '--spotlight-card-surface': 'rgba(16, 35, 44, 0.9)',
              '--spotlight-card-border': 'rgba(245, 158, 11, 0.22)',
            } as React.CSSProperties
          }
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">
              High-Risk Locations
            </span>
            <Flame className="h-5 w-5 text-[#F59E0B]" />
          </div>
          <div className="mt-4 font-mono text-4xl font-bold text-[#F1F5F9]">
            <CountUp to={highRiskCount} duration={1.1} trigger="view" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
            Stations scoring ≥ 61/100 in the transparent rule-based hotspot engine.
          </p>
          <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#F59E0B]">
            Inspect Hotspot Reasoning <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </SpotlightCard>
      </div>

      {/* High-Priority Critical Alert Strip (ElectricBorder used sparingly) */}
      {topCriticalAlert && (
        <div>
          {reducedMotion ? (
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#EF4444]/40 bg-[#10232C] p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
                <div>
                  <div className="font-mono text-[11px] font-semibold text-[#EF4444] uppercase">
                    Priority Simulated Alert · {topCriticalAlert.locationName}
                  </div>
                  <p className="text-sm font-semibold text-[#F1F5F9]">
                    {topCriticalAlert.title}
                  </p>
                  <p className="text-xs text-[#94A3B8]">
                    {topCriticalAlert.description}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenAlertsDrawer}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/15 px-3 py-2 text-xs font-semibold text-[#F1F5F9] hover:bg-[#EF4444]/25"
              >
                <Bell className="h-3.5 w-3.5 text-[#EF4444]" />
                Review All Alerts ({activeAlerts.length})
              </button>
            </div>
          ) : (
            <ElectricBorder
              color="#EF4444"
              glowColor="#EF4444"
              borderRadius={12}
              intensity={0.65}
              speed={0.75}
            >
              <div className="flex flex-col justify-between gap-4 rounded-xl bg-[#10232C]/95 p-4 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#EF4444]" />
                  <div>
                    <div className="font-mono text-[11px] font-semibold text-[#EF4444] uppercase">
                      Priority Simulated Alert · {topCriticalAlert.locationName}
                    </div>
                    <p className="text-sm font-semibold text-[#F1F5F9]">
                      {topCriticalAlert.title}
                    </p>
                    <p className="text-xs text-[#94A3B8]">
                      {topCriticalAlert.description}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenAlertsDrawer}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/15 px-3 py-2 text-xs font-semibold text-[#F1F5F9] hover:bg-[#EF4444]/25"
                >
                  <Bell className="h-3.5 w-3.5 text-[#EF4444]" />
                  Review All Alerts ({activeAlerts.length})
                </button>
              </div>
            </ElectricBorder>
          )}
        </div>
      )}

      {/* 6 Core Water Quality Metric Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard
          title={PARAMETER_METADATA.ph.label}
          value={avgPh}
          unit={PARAMETER_METADATA.ph.unit}
          trendPercent={computeMetricTrendPercent(scopedReadings, 'ph')}
          status={PARAMETER_METADATA.ph.healthyCheck(avgPh)}
          explanation={PARAMETER_METADATA.ph.explanation}
          timestamp={latestTimestamp}
        />
        <MetricCard
          title={PARAMETER_METADATA.dissolvedOxygen.label}
          value={avgDo}
          unit={PARAMETER_METADATA.dissolvedOxygen.unit}
          trendPercent={computeMetricTrendPercent(
            scopedReadings,
            'dissolvedOxygen'
          )}
          status={PARAMETER_METADATA.dissolvedOxygen.healthyCheck(avgDo)}
          explanation={PARAMETER_METADATA.dissolvedOxygen.explanation}
          timestamp={latestTimestamp}
        />
        <MetricCard
          title={PARAMETER_METADATA.bod.label}
          value={avgBod}
          unit={PARAMETER_METADATA.bod.unit}
          trendPercent={computeMetricTrendPercent(scopedReadings, 'bod')}
          lowerIsBetter
          status={PARAMETER_METADATA.bod.healthyCheck(avgBod)}
          explanation={PARAMETER_METADATA.bod.explanation}
          timestamp={latestTimestamp}
        />
        <MetricCard
          title={PARAMETER_METADATA.cod.label}
          value={avgCod}
          unit={PARAMETER_METADATA.cod.unit}
          trendPercent={computeMetricTrendPercent(scopedReadings, 'cod')}
          lowerIsBetter
          status={PARAMETER_METADATA.cod.healthyCheck(avgCod)}
          explanation={PARAMETER_METADATA.cod.explanation}
          timestamp={latestTimestamp}
        />
        <MetricCard
          title={PARAMETER_METADATA.turbidity.label}
          value={avgTurbidity}
          unit={PARAMETER_METADATA.turbidity.unit}
          trendPercent={computeMetricTrendPercent(scopedReadings, 'turbidity')}
          lowerIsBetter
          status={PARAMETER_METADATA.turbidity.healthyCheck(avgTurbidity)}
          explanation={PARAMETER_METADATA.turbidity.explanation}
          timestamp={latestTimestamp}
        />
        <MetricCard
          title={PARAMETER_METADATA.temperature.label}
          value={avgTemp}
          unit={PARAMETER_METADATA.temperature.unit}
          trendPercent={computeMetricTrendPercent(
            scopedReadings,
            'temperature'
          )}
          lowerIsBetter
          status={PARAMETER_METADATA.temperature.healthyCheck(avgTemp)}
          explanation={PARAMETER_METADATA.temperature.explanation}
          timestamp={latestTimestamp}
        />
      </div>

      {/* Interactive Overview Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-xl border border-white/10 bg-[#10232C]/85 p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
                30-Day Demonstration River Health & DO Trajectory
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Daily composite index (0–100) across selected station scope
              </p>
            </div>
            <Activity className="h-4 w-4 text-[#00D9B5]" />
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={healthTrendSeries}>
                <defs>
                  <linearGradient id="healthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D9B5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#00D9B5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  stroke="#94A3B8"
                  tick={{ fontSize: 11 }}
                  minTickGap={20}
                />
                <YAxis
                  domain={[30, 100]}
                  stroke="#94A3B8"
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1921',
                    borderColor: 'rgba(56,189,248,0.25)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="healthScore"
                  name="Demo Health Score"
                  stroke="#00D9B5"
                  strokeWidth={2}
                  fill="url(#healthFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#10232C]/85 p-5 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
                Station Health Comparison (Latest)
              </h3>
              <p className="text-xs text-[#94A3B8]">
                Upstream Bargi Dam through downstream Bhedaghat
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stationComparisonData}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="name" stroke="#94A3B8" tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 100]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0B1921',
                    borderColor: 'rgba(56,189,248,0.25)',
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Bar
                  dataKey="health"
                  name="Demo Health Score"
                  fill="#38BDF8"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Hotspot Priority Preview Table */}
      <div className="rounded-xl border border-white/10 bg-[#10232C]/85 p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
              Jabalpur Monitoring Corridor Snapshot
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Rule-based demonstration risk classification across all 6 locations
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="text-xs font-semibold text-[#00D9B5] hover:underline"
          >
            Inspect on River Map →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#94A3B8]">
                <th className="py-2.5 pr-4 font-medium">Station (Demo)</th>
                <th className="py-2.5 pr-4 font-medium">Health Score</th>
                <th className="py-2.5 pr-4 font-medium">Risk Score</th>
                <th className="py-2.5 pr-4 font-medium">Active Reports</th>
                <th className="py-2.5 font-medium">Classification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {hotspots.map((h) => (
                <tr key={h.station.id} className="hover:bg-white/[0.02]">
                  <td className="py-3 pr-4 font-medium text-[#F1F5F9]">
                    {h.station.name}
                    <span className="block text-[11px] font-normal text-[#94A3B8]">
                      {h.station.zone}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#F1F5F9]">
                    {h.healthScore}/100
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#F1F5F9]">
                    {h.riskScore}/100
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#94A3B8]">
                    {h.recentReportCount}
                  </td>
                  <td className="py-3">
                    <RiskLevelBadge level={h.riskLevel} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
