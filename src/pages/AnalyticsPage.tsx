import { useMemo, useState } from 'react';
import { Download, Filter, Info } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MONITORING_STATIONS, STATION_MAP } from '@/data/stations';
import { exportReadingsToCsv } from '@/services/csvExport';
import type {
  CitizenReport,
  ParameterKey,
  StationId,
  WaterQualityReading,
} from '@/types';
import {
  PARAMETER_METADATA,
  computeReadingHealthScore,
  getAverageMetric,
} from '@/utils/healthScore';

interface AnalyticsPageProps {
  readings: WaterQualityReading[];
  reports: CitizenReport[];
  onExportToast: (count: number) => void;
}

const PIE_COLORS = [
  '#00D9B5',
  '#38BDF8',
  '#F59E0B',
  '#EF4444',
  '#A855F7',
  '#22C55E',
  '#FB923C',
  '#94A3B8',
];

export function AnalyticsPage({
  readings,
  reports,
  onExportToast,
}: AnalyticsPageProps) {
  const [timeWindow, setTimeWindow] = useState<7 | 30 | 90>(30);
  const [selectedStation, setSelectedStation] = useState<StationId | 'all'>(
    'all'
  );
  const [focusParam, setFocusParam] = useState<ParameterKey | 'all'>('all');

  const filteredReadings = useMemo(() => {
    const allDates = Array.from(new Set(readings.map((r) => r.date))).sort();
    const allowedDates = new Set(allDates.slice(-timeWindow));

    return readings
      .filter((r) => {
        if (!allowedDates.has(r.date)) return false;
        if (selectedStation !== 'all' && r.stationId !== selectedStation) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [readings, timeWindow, selectedStation]);

  // Daily aggregated time series (preserves nulls for single-station missing points)
  const timeSeriesData = useMemo(() => {
    const byDate = new Map<string, WaterQualityReading[]>();
    for (const r of filteredReadings) {
      const list = byDate.get(r.date) ?? [];
      list.push(r);
      byDate.set(r.date, list);
    }

    return Array.from(byDate.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, list]) => {
        const health = Math.round(
          list.reduce((s, r) => s + computeReadingHealthScore(r), 0) /
            Math.max(1, list.length)
        );
        return {
          date: date.slice(5),
          ph: getAverageMetric(list, 'ph'),
          dissolvedOxygen: getAverageMetric(list, 'dissolvedOxygen'),
          bod: getAverageMetric(list, 'bod'),
          cod: getAverageMetric(list, 'cod'),
          turbidity: getAverageMetric(list, 'turbidity'),
          temperature: getAverageMetric(list, 'temperature'),
          healthScore: health,
        };
      });
  }, [filteredReadings]);

  // Location-wise environmental comparison across the selected time window
  const locationComparisonData = useMemo(() => {
    const allDates = Array.from(new Set(readings.map((r) => r.date))).sort();
    const allowedDates = new Set(allDates.slice(-timeWindow));

    return MONITORING_STATIONS.map((st) => {
      const list = readings.filter(
        (r) => r.stationId === st.id && allowedDates.has(r.date)
      );
      return {
        station: st.name.replace(' Ghat', ''),
        do: getAverageMetric(list, 'dissolvedOxygen') ?? 0,
        bod: getAverageMetric(list, 'bod') ?? 0,
        turbidity: getAverageMetric(list, 'turbidity') ?? 0,
      };
    });
  }, [readings, timeWindow]);

  // Pollution category distribution from Citizen Reports
  const categoryDistribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const rep of reports) {
      counts.set(rep.category, (counts.get(rep.category) ?? 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, value]) => ({
      name,
      value,
    }));
  }, [reports]);

  // Count missing sensor points transparently
  const missingCount = useMemo(() => {
    let nulls = 0;
    for (const r of filteredReadings) {
      if (r.ph === null) nulls++;
      if (r.dissolvedOxygen === null) nulls++;
      if (r.bod === null) nulls++;
      if (r.cod === null) nulls++;
      if (r.turbidity === null) nulls++;
      if (r.temperature === null) nulls++;
    }
    return nulls;
  }, [filteredReadings]);

  const anomalyCount = useMemo(
    () => filteredReadings.filter((r) => r.isAnomaly).length,
    [filteredReadings]
  );

  const handleExport = () => {
    const label =
      selectedStation === 'all' ? 'all-stations' : selectedStation;
    exportReadingsToCsv(
      filteredReadings,
      `narmada-demo-${label}-${timeWindow}d.csv`
    );
    onExportToast(filteredReadings.length);
  };

  const tooltipStyle = {
    backgroundColor: '#0B1921',
    borderColor: 'rgba(56,189,248,0.25)',
    borderRadius: 8,
    fontSize: 12,
  };

  const shouldShow = (param: ParameterKey) =>
    focusParam === 'all' || focusParam === param;

  return (
    <div className="space-y-6">
      {/* Filter & Export Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0B1921]/90 p-4 backdrop-blur-md lg:flex-row lg:items-center">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
            <Filter className="h-3.5 w-3.5 text-[#00D9B5]" />
            <span>Range:</span>
          </div>
          {([7, 30, 90] as const).map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setTimeWindow(days)}
              className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                timeWindow === days
                  ? 'border-[#00D9B5] bg-[#00D9B5]/15 text-[#00D9B5]'
                  : 'border-white/10 bg-[#10232C] text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              Last {days} days
            </button>
          ))}

          <select
            aria-label="Filter analytics by location"
            value={selectedStation}
            onChange={(e) =>
              setSelectedStation(e.target.value as StationId | 'all')
            }
            className="rounded-lg border border-white/15 bg-[#10232C] px-3 py-1.5 text-xs text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
          >
            <option value="all">All 6 Locations</option>
            {MONITORING_STATIONS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter analytics by parameter"
            value={focusParam}
            onChange={(e) =>
              setFocusParam(e.target.value as ParameterKey | 'all')
            }
            className="rounded-lg border border-white/15 bg-[#10232C] px-3 py-1.5 text-xs text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
          >
            <option value="all">All Parameters</option>
            {(Object.keys(PARAMETER_METADATA) as ParameterKey[]).map((key) => (
              <option key={key} value={key}>
                {PARAMETER_METADATA[key].label} ({PARAMETER_METADATA[key].unit})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#00D9B5] px-4 py-2 text-xs font-semibold text-[#050D12] transition hover:bg-[#0af0ca]"
        >
          <Download className="h-3.5 w-3.5" />
          Export Filtered CSV ({filteredReadings.length} rows)
        </button>
      </div>

      {/* Data Completeness & Anomaly Transparency Strip */}
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#10232C]/80 p-3.5">
          <div className="font-mono text-[11px] text-[#94A3B8] uppercase">
            Active Sample Records
          </div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F1F5F9]">
            {filteredReadings.length}{' '}
            <span className="text-xs font-normal text-[#94A3B8]">
              readings ({selectedStation === 'all' ? '6 stations' : STATION_MAP[selectedStation].name})
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#10232C]/80 p-3.5">
          <div className="font-mono text-[11px] text-[#94A3B8] uppercase">
            Missing-Data Gaps Handled
          </div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#38BDF8]">
            {missingCount}{' '}
            <span className="text-xs font-normal text-[#94A3B8]">
              simulated null readings
            </span>
          </div>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#10232C]/80 p-3.5">
          <div className="font-mono text-[11px] text-[#94A3B8] uppercase">
            Simulated Anomaly Events
          </div>
          <div className="mt-1 font-mono text-xl font-semibold text-[#F59E0B]">
            {anomalyCount}{' '}
            <span className="text-xs font-normal text-[#94A3B8]">
              flagged in window
            </span>
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. pH Variation */}
        {shouldShow('ph') && (
          <ChartCard
            title="pH Variation Over Time"
            subtitle="Ideal freshwater range: 6.5 – 8.5 pH units. Null sensor gaps are left uninterpolated."
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} minTickGap={18} />
                <YAxis domain={[6.0, 9.0]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="ph"
                  name="pH"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* 2. Dissolved Oxygen Trends */}
        {shouldShow('dissolvedOxygen') && (
          <ChartCard
            title="Dissolved Oxygen (DO) Trends"
            subtitle="Measured in mg/L. Values ≥ 6.0 mg/L support balanced aquatic biodiversity."
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="doFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} minTickGap={18} />
                <YAxis domain={[2, 10]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="dissolvedOxygen"
                  name="DO (mg/L)"
                  stroke="#22C55E"
                  strokeWidth={2}
                  fill="url(#doFill)"
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* 3. BOD and COD Comparison */}
        {(focusParam === 'all' ||
          focusParam === 'bod' ||
          focusParam === 'cod') && (
          <ChartCard
            title="BOD & COD Comparison"
            subtitle="Oxygen demand indicators (mg/L). Elevated BOD points to biodegradable sewage load; COD captures total chemical oxidation demand."
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} minTickGap={18} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="bod"
                  name="BOD (mg/L)"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="cod"
                  name="COD (mg/L)"
                  stroke="#EF4444"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* 4. Turbidity Fluctuations */}
        {shouldShow('turbidity') && (
          <ChartCard
            title="Turbidity Fluctuations"
            subtitle="Measured in Nephelometric Turbidity Units (NTU). Spikes reflect runoff silt or particulate suspension."
          >
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timeSeriesData}>
                <defs>
                  <linearGradient id="turbFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} minTickGap={18} />
                <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="turbidity"
                  name="Turbidity (NTU)"
                  stroke="#F59E0B"
                  strokeWidth={2}
                  fill="url(#turbFill)"
                  connectNulls={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* 5. Water Temperature Trends */}
        {shouldShow('temperature') && (
          <ChartCard
            title="Water Temperature Trends"
            subtitle="Measured in °C. Higher water temperature lowers maximum oxygen saturation capacity."
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timeSeriesData}>
                <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} minTickGap={18} />
                <YAxis domain={[18, 30]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="temperature"
                  name="Temp (°C)"
                  stroke="#FB923C"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        )}

        {/* 6. Historical River Health Trends */}
        <ChartCard
          title="Historical River Health Trends (Demo Index)"
          subtitle="Composite 0–100 demonstration score tracked across the selected time horizon."
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={timeSeriesData}>
              <defs>
                <linearGradient id="histHealthFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00D9B5" stopOpacity={0.38} />
                  <stop offset="95%" stopColor="#00D9B5" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#94A3B8" tick={{ fontSize: 11 }} minTickGap={18} />
              <YAxis domain={[30, 100]} stroke="#94A3B8" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area
                type="monotone"
                dataKey="healthScore"
                name="Health Score"
                stroke="#00D9B5"
                strokeWidth={2}
                fill="url(#histHealthFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 7. Location-wise Environmental Comparison */}
        <ChartCard
          title="Location-Wise Environmental Comparison"
          subtitle={`Average DO vs BOD (mg/L) across all 6 Jabalpur nodes over the last ${timeWindow} days.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={locationComparisonData}>
              <CartesianGrid stroke="rgba(148,163,184,0.12)" strokeDasharray="3 3" />
              <XAxis dataKey="station" stroke="#94A3B8" tick={{ fontSize: 10 }} />
              <YAxis stroke="#94A3B8" tick={{ fontSize: 11 }} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="do" name="Avg DO (mg/L)" fill="#22C55E" radius={[4, 4, 0, 0]} />
              <Bar dataKey="bod" name="Avg BOD (mg/L)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* 8. Pollution Category Distribution */}
        <ChartCard
          title="Citizen Report Category Distribution"
          subtitle="Breakdown of logged citizen environmental observations stored in this browser."
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={categoryDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={88}
                paddingAngle={3}
              >
                {categoryDistribution.map((entry, idx) => (
                  <Cell
                    key={entry.name}
                    fill={PIE_COLORS[idx % PIE_COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Accessible Parameter Glossary */}
      <div className="rounded-xl border border-white/10 bg-[#10232C]/85 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Info className="h-4 w-4 text-[#00D9B5]" />
          <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
            Scientific Parameter Guide
          </h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(Object.keys(PARAMETER_METADATA) as ParameterKey[]).map((key) => {
            const meta = PARAMETER_METADATA[key];
            return (
              <div
                key={key}
                className="rounded-lg border border-white/10 bg-[#050D12]/60 p-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-sm font-semibold text-[#F1F5F9]">
                    {meta.label}
                  </span>
                  <span className="font-mono text-[11px] text-[#00D9B5]">
                    {meta.idealRange}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                  {meta.explanation}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ChartCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-white/10 bg-[#10232C]/85 p-5">
      <div className="mb-4">
        <h3 className="font-display text-base font-semibold text-[#F1F5F9]">
          {title}
        </h3>
        <p className="mt-0.5 text-xs text-[#94A3B8]">{subtitle}</p>
      </div>
      <div className="h-64 w-full">{children}</div>
    </div>
  );
}
