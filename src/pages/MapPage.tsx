import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Flame,
  Layers,
  Map as MapIcon,
  MapPin,
  Maximize2,
  Search,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  HealthStatusBadge,
  ReportStatusBadge,
  RiskLevelBadge,
} from '@/components/common/StatusBadge';
import { MONITORING_STATIONS, STATION_MAP } from '@/data/stations';
import type {
  CitizenReport,
  HotspotAssessment,
  StationId,
  WaterQualityReading,
} from '@/types';
import {
  computeReadingHealthScore,
  getHealthStatusFromScore,
  getLatestReadingsByStation,
} from '@/utils/healthScore';
import {
  addNarmadaVectorBase,
  createTileLayerForMode,
  type BasemapMode,
} from '@/utils/mapLayers';

interface MapPageProps {
  readings: WaterQualityReading[];
  reports: CitizenReport[];
  hotspots: HotspotAssessment[];
  onNavigateToReport: () => void;
}

const CORRIDOR_BOUNDS: L.LatLngBoundsExpression = [
  [22.925, 79.785],
  [23.15, 79.955],
];

export function MapPage({
  readings,
  reports,
  hotspots,
  onNavigateToReport,
}: MapPageProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const layersRef = useRef<{
    vectorBase: L.LayerGroup;
    heatmap: L.LayerGroup;
    hotspots: L.LayerGroup;
    stations: L.LayerGroup;
    reports: L.LayerGroup;
  } | null>(null);

  const [selectedStationId, setSelectedStationId] =
    useState<StationId>('gwarighat');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<
    'all' | 'healthy' | 'moderate' | 'critical'
  >('all');
  const [showHotspotOverlays, setShowHotspotOverlays] = useState(true);
  const [showReportMarkers, setShowReportMarkers] = useState(true);
  const [showHeatmapLayer, setShowHeatmapLayer] = useState(false);
  const [basemapMode, setBasemapMode] = useState<BasemapMode>('osm-dark');
  const [tileFallbackActive, setTileFallbackActive] = useState(false);

  const latestByStation = useMemo(
    () => getLatestReadingsByStation(readings),
    [readings]
  );

  const hotspotById = useMemo(
    () =>
      Object.fromEntries(hotspots.map((h) => [h.station.id, h])) as Record<
        StationId,
        HotspotAssessment
      >,
    [hotspots]
  );

  const filteredStations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MONITORING_STATIONS.filter((st) => {
      const matchesSearch =
        !q ||
        st.name.toLowerCase().includes(q) ||
        st.zone.toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (severityFilter === 'all') return true;

      const latest = latestByStation[st.id];
      const score = latest ? computeReadingHealthScore(latest) : 70;
      const status = getHealthStatusFromScore(score);
      return status === severityFilter;
    });
  }, [searchQuery, severityFilter, latestByStation]);

  // Initialize Leaflet map once
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapInstanceRef.current) return;

    const map = L.map(container, {
      center: [23.06, 79.88],
      zoom: 11,
      zoomControl: true,
    });

    map.fitBounds(CORRIDOR_BOUNDS, { padding: [36, 36] });

    const layers = {
      vectorBase: L.layerGroup().addTo(map),
      heatmap: L.layerGroup().addTo(map),
      hotspots: L.layerGroup().addTo(map),
      stations: L.layerGroup().addTo(map),
      reports: L.layerGroup().addTo(map),
    };

    addNarmadaVectorBase(layers.vectorBase);

    mapInstanceRef.current = map;
    layersRef.current = layers;

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        map.invalidateSize();
      });
      ro.observe(container);
    }

    return () => {
      window.clearTimeout(resizeTimer);
      ro?.disconnect();
      map.remove();
      mapInstanceRef.current = null;
      tileLayerRef.current = null;
      layersRef.current = null;
    };
  }, []);

  // Synchronize basemap tile layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    const nextTile = createTileLayerForMode(basemapMode, () => {
      setTileFallbackActive(true);
    });

    if (nextTile) {
      nextTile.addTo(map);
      tileLayerRef.current = nextTile;
    }
  }, [basemapMode]);

  // Synchronize markers & overlays whenever data or filters change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return;

    layers.stations.clearLayers();
    layers.hotspots.clearLayers();
    layers.reports.clearLayers();
    layers.heatmap.clearLayers();

    // 1. Monitoring Station Markers (Green, Amber, Red)
    filteredStations.forEach((station) => {
      const latest = latestByStation[station.id];
      const healthScore = latest ? computeReadingHealthScore(latest) : 70;
      const status = getHealthStatusFromScore(healthScore);
      const color =
        status === 'healthy'
          ? '#22C55E'
          : status === 'moderate'
            ? '#F59E0B'
            : '#EF4444';

      const isSelected = station.id === selectedStationId;

      const marker = L.circleMarker([station.latitude, station.longitude], {
        radius: isSelected ? 12 : 9,
        color: isSelected ? '#F1F5F9' : color,
        weight: isSelected ? 3 : 2,
        fillColor: color,
        fillOpacity: 0.9,
      });

      marker.bindPopup(
        `<div style="min-width:200px">
          <div style="font-size:10px;color:#38BDF8;text-transform:uppercase;letter-spacing:0.08em">Simulated Station Node</div>
          <div style="font-weight:700;font-size:14px;margin-top:2px">${station.name}</div>
          <div style="font-size:11px;color:#94A3B8;margin-bottom:6px">${station.zone}</div>
          <div style="font-family:monospace;font-size:12px">
            Demo Health: <strong>${healthScore}/100</strong><br/>
            DO: ${latest?.dissolvedOxygen ?? 'N/A'} mg/L · BOD: ${latest?.bod ?? 'N/A'} mg/L<br/>
            pH: ${latest?.ph ?? 'N/A'} · Turb: ${latest?.turbidity ?? 'N/A'} NTU
          </div>
        </div>`
      );

      marker.on('click', () => {
        setSelectedStationId(station.id);
      });

      marker.addTo(layers.stations);
    });

    // 2. Simulated Hotspot Overlays
    if (showHotspotOverlays) {
      filteredStations.forEach((station) => {
        const assessment = hotspotById[station.id];
        if (!assessment || assessment.riskScore <= 30) return;

        const ringColor =
          assessment.riskScore > 80
            ? '#EF4444'
            : assessment.riskScore > 60
              ? '#F97316'
              : '#F59E0B';

        const ring = L.circle([station.latitude, station.longitude], {
          radius: 450 + assessment.riskScore * 8,
          color: ringColor,
          weight: 1.5,
          dashArray: '5 5',
          fillColor: ringColor,
          fillOpacity: 0.14,
        });

        ring.bindTooltip(
          `Simulated Hotspot: ${station.name} (Risk ${assessment.riskScore}/100)`,
          { direction: 'top' }
        );
        ring.addTo(layers.hotspots);
      });
    }

    // 3. Toggleable Heatmap Layer (multi-ring gradient intensity)
    if (showHeatmapLayer) {
      MONITORING_STATIONS.forEach((station) => {
        const assessment = hotspotById[station.id];
        const intensity = assessment ? assessment.riskScore / 100 : 0.3;
        const heatColor =
          intensity > 0.6
            ? '#EF4444'
            : intensity > 0.35
              ? '#F59E0B'
              : '#00D9B5';

        [1800, 1100, 550].forEach((radius, idx) => {
          L.circle([station.latitude, station.longitude], {
            radius,
            stroke: false,
            fillColor: heatColor,
            fillOpacity: 0.09 + idx * 0.07 * intensity,
            interactive: false,
          }).addTo(layers.heatmap);
        });
      });
    }

    // 4. Citizen Report Markers
    if (showReportMarkers) {
      const q = searchQuery.trim().toLowerCase();
      reports.forEach((rep) => {
        if (
          q &&
          !rep.title.toLowerCase().includes(q) &&
          !rep.locationName.toLowerCase().includes(q) &&
          !rep.category.toLowerCase().includes(q)
        ) {
          return;
        }
        const repColor =
          rep.severity === 'Critical'
            ? '#EF4444'
            : rep.severity === 'High'
              ? '#F97316'
              : rep.severity === 'Moderate'
                ? '#F59E0B'
                : '#38BDF8';

        const marker = L.circleMarker([rep.latitude, rep.longitude], {
          radius: 6,
          color: '#050D12',
          weight: 1.5,
          fillColor: repColor,
          fillOpacity: 0.95,
        });

        marker.bindPopup(
          `<div style="min-width:190px">
            <div style="font-size:10px;color:#00D9B5;font-family:monospace">${rep.trackingId} · ${rep.status}</div>
            <div style="font-weight:600;font-size:13px;margin-top:2px">${rep.title}</div>
            <div style="font-size:11px;color:#94A3B8;margin-top:4px">${rep.category} (${rep.severity})</div>
            <div style="font-size:11px;color:#CBD5E1;margin-top:2px">${rep.locationName}</div>
          </div>`
        );
        marker.addTo(layers.reports);
      });
    }
  }, [
    filteredStations,
    latestByStation,
    hotspotById,
    reports,
    selectedStationId,
    showHotspotOverlays,
    showReportMarkers,
    showHeatmapLayer,
    searchQuery,
  ]);

  const handleSelectStation = (stationId: StationId) => {
    setSelectedStationId(stationId);
    const st = STATION_MAP[stationId];
    if (st && mapInstanceRef.current) {
      mapInstanceRef.current.flyTo([st.latitude, st.longitude], 13.5, {
        duration: 0.7,
      });
    }
  };

  const handleResetView = () => {
    mapInstanceRef.current?.fitBounds(CORRIDOR_BOUNDS, { padding: [36, 36] });
  };

  const selectedStation = STATION_MAP[selectedStationId];
  const selectedLatest = latestByStation[selectedStationId];
  const selectedHealth = selectedLatest
    ? computeReadingHealthScore(selectedLatest)
    : 70;
  const selectedHotspot = hotspotById[selectedStationId];

  const stationTrend14 = useMemo(() => {
    return readings
      .filter((r) => r.stationId === selectedStationId)
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14)
      .map((r) => ({
        date: r.date.slice(5),
        health: computeReadingHealthScore(r),
        do: r.dissolvedOxygen,
      }));
  }, [readings, selectedStationId]);

  const stationReports = useMemo(
    () => reports.filter((r) => r.stationId === selectedStationId),
    [reports, selectedStationId]
  );

  return (
    <div className="space-y-5">
      {/* Controls & Search Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-[#0B1921]/90 p-4 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[210px] flex-1 sm:max-w-xs">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ghat, station, or report..."
              aria-label="Search map locations"
              className="w-full rounded-lg border border-white/15 bg-[#10232C] py-2 pr-3 pl-9 text-xs text-[#F1F5F9] placeholder:text-[#94A3B8] focus:border-[#00D9B5] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'all', label: 'All Conditions' },
                { key: 'healthy', label: 'Optimal' },
                { key: 'moderate', label: 'Moderate' },
                { key: 'critical', label: 'Critical' },
              ] as const
            ).map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setSeverityFilter(f.key)}
                className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                  severityFilter === f.key
                    ? 'border-[#00D9B5]/50 bg-[#00D9B5]/15 text-[#00D9B5]'
                    : 'border-white/10 bg-[#10232C] text-[#94A3B8] hover:text-[#F1F5F9]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Layer Toggles & Basemap Mode */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHotspotOverlays((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showHotspotOverlays
                ? 'border-[#F59E0B]/45 bg-[#F59E0B]/15 text-[#F59E0B]'
                : 'border-white/10 bg-[#10232C] text-[#94A3B8]'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Simulated Hotspots
          </button>

          <button
            type="button"
            onClick={() => setShowReportMarkers((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showReportMarkers
                ? 'border-[#38BDF8]/45 bg-[#38BDF8]/15 text-[#38BDF8]'
                : 'border-white/10 bg-[#10232C] text-[#94A3B8]'
            }`}
          >
            <MapPin className="h-3.5 w-3.5" />
            Citizen Reports
          </button>

          <button
            type="button"
            onClick={() => setShowHeatmapLayer((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
              showHeatmapLayer
                ? 'border-[#EF4444]/45 bg-[#EF4444]/15 text-[#EF4444]'
                : 'border-white/10 bg-[#10232C] text-[#94A3B8]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Risk Heatmap
          </button>

          <div className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#10232C] px-2 py-1">
            <MapIcon className="h-3.5 w-3.5 text-[#00D9B5]" />
            <select
              aria-label="Basemap style"
              value={basemapMode}
              onChange={(e) => {
                setTileFallbackActive(false);
                setBasemapMode(e.target.value as BasemapMode);
              }}
              className="bg-transparent text-xs text-[#F1F5F9] focus:outline-none"
            >
              <option value="osm-dark" className="bg-[#0B1921]">
                OSM Dark Map
              </option>
              <option value="osm-street" className="bg-[#0B1921]">
                OSM Street Map
              </option>
              <option value="vector" className="bg-[#0B1921]">
                Corridor Vector
              </option>
            </select>
          </div>

          <button
            type="button"
            onClick={handleResetView}
            title="Fit all 6 Jabalpur stations"
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#10232C] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:border-[#00D9B5]/40 hover:text-[#F1F5F9]"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#00D9B5]" />
            Fit Corridor
          </button>
        </div>
      </div>

      {/* Station Quick-Select Pills */}
      <div className="flex flex-wrap gap-2">
        {MONITORING_STATIONS.map((st) => {
          const isSelected = st.id === selectedStationId;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => handleSelectStation(st.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                isSelected
                  ? 'border-[#00D9B5] bg-[#00D9B5]/15 text-[#00D9B5]'
                  : 'border-white/10 bg-[#10232C]/80 text-[#94A3B8] hover:border-white/25 hover:text-[#F1F5F9]'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-[#00D9B5]" />
              {st.name}
            </button>
          );
        })}
      </div>

      {/* Map + Station Inspection Panel */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div
          className={`relative overflow-hidden rounded-xl border border-white/10 bg-[#07131B] lg:col-span-7 ${
            basemapMode === 'osm-dark' ? 'narmada-osm-dark' : ''
          }`}
        >
          <div
            ref={mapContainerRef}
            className="h-[460px] w-full lg:h-[600px]"
            aria-label="Interactive Narmada River Jabalpur Map"
          />

          {tileFallbackActive && basemapMode !== 'vector' && (
            <div className="absolute top-3 right-3 z-[400] rounded-lg border border-[#38BDF8]/30 bg-[#050D12]/90 px-2.5 py-1 font-mono text-[10px] text-[#38BDF8] backdrop-blur-md">
              Offline Vector Corridor Active (OSM tiles unreachable)
            </div>
          )}

          {/* Map Legend */}
          <div className="pointer-events-auto absolute right-3 bottom-6 z-[400] max-w-[220px] rounded-xl border border-white/15 bg-[#050D12]/90 p-3 text-[11px] backdrop-blur-md">
            <div className="mb-2 font-mono text-[10px] font-semibold tracking-wider text-[#94A3B8] uppercase">
              Demonstration Map Legend
            </div>
            <div className="space-y-1.5 text-[#CBD5E1]">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]" />
                <span>Optimal Demo Index (72+)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]" />
                <span>Moderate Demo Stress (50–71)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                <span>Critical Demo Stress (&lt;50)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full border border-dashed border-[#F59E0B] bg-[#F59E0B]/20" />
                <span>Simulated Hotspot Zone</span>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Station Detail Panel */}
        <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#10232C]/90 p-5 lg:col-span-5">
          <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="font-mono text-[11px] tracking-wider text-[#38BDF8] uppercase">
                Simulated Node · {selectedStation.latitude.toFixed(4)}°N,{' '}
                {selectedStation.longitude.toFixed(4)}°E
              </div>
              <h2 className="mt-1 font-display text-xl font-bold text-[#F1F5F9]">
                {selectedStation.name}
              </h2>
              <p className="text-xs text-[#94A3B8]">{selectedStation.zone}</p>
            </div>
            <HealthStatusBadge
              status={getHealthStatusFromScore(selectedHealth)}
            />
          </div>

          <p className="text-xs leading-relaxed text-[#CBD5E1]">
            {selectedStation.description}
          </p>

          {/* Latest Water Quality Grid */}
          <div className="grid grid-cols-3 gap-2.5">
            {[
              {
                label: 'Health Index',
                val: `${selectedHealth}/100`,
                color: '#00D9B5',
              },
              {
                label: 'pH',
                val: selectedLatest?.ph ?? 'N/A',
                color: '#38BDF8',
              },
              {
                label: 'DO (mg/L)',
                val: selectedLatest?.dissolvedOxygen ?? 'N/A',
                color: '#22C55E',
              },
              {
                label: 'BOD (mg/L)',
                val: selectedLatest?.bod ?? 'N/A',
                color: '#F59E0B',
              },
              {
                label: 'COD (mg/L)',
                val: selectedLatest?.cod ?? 'N/A',
                color: '#F59E0B',
              },
              {
                label: 'Turb (NTU)',
                val: selectedLatest?.turbidity ?? 'N/A',
                color: '#94A3B8',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg border border-white/10 bg-[#050D12]/70 p-2.5"
              >
                <div className="text-[10px] text-[#94A3B8] uppercase">
                  {item.label}
                </div>
                <div
                  className="mt-1 font-mono text-sm font-semibold"
                  style={{ color: item.color }}
                >
                  {item.val}
                </div>
              </div>
            ))}
          </div>

          {/* 14-Day Mini Trend */}
          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-[#F1F5F9]">
                14-Day Demo Health Trajectory
              </span>
              {selectedHotspot && (
                <RiskLevelBadge level={selectedHotspot.riskLevel} />
              )}
            </div>
            <div className="h-28 w-full rounded-lg border border-white/10 bg-[#050D12]/50 p-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stationTrend14}>
                  <XAxis dataKey="date" hide />
                  <YAxis domain={[30, 100]} hide />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1921',
                      borderColor: 'rgba(56,189,248,0.25)',
                      borderRadius: 8,
                      fontSize: 11,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="health"
                    name="Health Score"
                    stroke="#00D9B5"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Citizen Reports Here */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-xs font-semibold tracking-wide text-[#94A3B8] uppercase">
                Recent Citizen Observations ({stationReports.length})
              </h3>
              <button
                type="button"
                onClick={onNavigateToReport}
                className="text-[11px] font-semibold text-[#00D9B5] hover:underline"
              >
                + Log Observation
              </button>
            </div>
            {stationReports.length === 0 ? (
              <p className="rounded-lg border border-white/10 bg-[#050D12]/40 p-2.5 text-xs text-[#94A3B8]">
                No citizen reports logged at this node yet.
              </p>
            ) : (
              <div className="max-h-28 space-y-2 overflow-y-auto pr-1">
                {stationReports.slice(0, 3).map((rep) => (
                  <div
                    key={rep.id}
                    className="flex items-start justify-between gap-2 rounded-lg border border-white/10 bg-[#050D12]/60 p-2.5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-[#F1F5F9]">
                        {rep.title}
                      </p>
                      <p className="text-[10px] text-[#94A3B8]">
                        {rep.category} · {rep.trackingId}
                      </p>
                    </div>
                    <ReportStatusBadge status={rep.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recommended Conservation Actions */}
          <div className="rounded-lg border border-[#00D9B5]/20 bg-[#00D9B5]/5 p-3">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#00D9B5]">
              <Sparkles className="h-3.5 w-3.5" />
              Recommended Conservation Actions
            </div>
            <ul className="space-y-1 text-xs text-[#CBD5E1]">
              {selectedStation.recommendedActions.map((act) => (
                <li key={act} className="flex items-start gap-1.5">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#00D9B5]" />
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-start gap-2 text-[11px] text-[#94A3B8]">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F59E0B]" />
            <span>
              Simulated hotspot overlays illustrate hypothetical environmental
              risk patterns and do not classify real locations as legally polluted.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
