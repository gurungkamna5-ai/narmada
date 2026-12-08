import { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Camera,
  CheckCircle2,
  Crosshair,
  FileWarning,
  MapPin,
  Search,
  Shield,
  Trash2,
} from 'lucide-react';
import {
  ReportStatusBadge,
  SeverityBadge,
} from '@/components/common/StatusBadge';
import { MONITORING_STATIONS, STATION_MAP } from '@/data/stations';
import {
  addNarmadaVectorBase,
  createTileLayerForMode,
} from '@/utils/mapLayers';
import type {
  CitizenReport,
  PollutionCategory,
  ReportSeverity,
  ReportStatus,
  StationId,
} from '@/types';

interface ReportsPageProps {
  reports: CitizenReport[];
  onAddReport: (
    input: Omit<
      CitizenReport,
      'id' | 'trackingId' | 'status' | 'createdAt' | 'updatedAt'
    >
  ) => CitizenReport;
  onUpdateStatus: (
    reportId: string,
    status: ReportStatus,
    adminNote?: string
  ) => void;
  onNotify: (msg: {
    type: 'success' | 'info' | 'warning' | 'error';
    title: string;
    description?: string;
  }) => void;
}

const POLLUTION_CATEGORIES: PollutionCategory[] = [
  'Plastic waste',
  'Suspected sewage discharge',
  'Suspected industrial discharge',
  'Religious waste',
  'Oil or chemical contamination',
  'Dead aquatic organisms',
  'Solid waste dumping',
  'Other environmental concerns',
];

const REPORT_STATUSES: ReportStatus[] = [
  'Submitted',
  'Under Review',
  'Verified',
  'Action Required',
  'Resolved',
];

function getDefaultLocalDateTime(): string {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 16);
}

export function ReportsPage({
  reports,
  onAddReport,
  onUpdateStatus,
  onNotify,
}: ReportsPageProps) {
  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PollutionCategory>('Plastic waste');
  const [description, setDescription] = useState('');
  const [stationId, setStationId] = useState<StationId | 'custom'>('gwarighat');
  const [locationName, setLocationName] = useState('Gwarighat');
  const [latitude, setLatitude] = useState(23.1081);
  const [longitude, setLongitude] = useState(79.9283);
  const [observedAt, setObservedAt] = useState(getDefaultLocalDateTime);
  const [severity, setSeverity] = useState<ReportSeverity>('Moderate');
  const [contactInfo, setContactInfo] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [lastSubmitted, setLastSubmitted] = useState<CitizenReport | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);

  // Tracking & Demo Admin State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ReportStatus | 'All'>('All');
  const [demoAdminMode, setDemoAdminMode] = useState(false);

  // Location Picker Leaflet Map
  const pickerMapRef = useRef<HTMLDivElement | null>(null);
  const mapObjRef = useRef<L.Map | null>(null);
  const pinMarkerRef = useRef<L.CircleMarker | null>(null);

  useEffect(() => {
    const container = pickerMapRef.current;
    if (!container || mapObjRef.current) return;

    const map = L.map(container, {
      center: [23.1081, 79.9283],
      zoom: 12,
      zoomControl: true,
    });

    const vectorGroup = L.layerGroup().addTo(map);
    addNarmadaVectorBase(vectorGroup);

    const tiles = createTileLayerForMode('osm-dark');
    tiles?.addTo(map);

    const marker = L.circleMarker([23.1081, 79.9283], {
      radius: 8,
      color: '#F1F5F9',
      weight: 2,
      fillColor: '#00D9B5',
      fillOpacity: 0.9,
    }).addTo(map);

    map.on('click', (e: L.LeafletMouseEvent) => {
      const lat = Math.round(e.latlng.lat * 10000) / 10000;
      const lng = Math.round(e.latlng.lng * 10000) / 10000;
      setLatitude(lat);
      setLongitude(lng);
      setStationId('custom');
      setLocationName(`Pinned Coordinate (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E)`);
    });

    mapObjRef.current = map;
    pinMarkerRef.current = marker;

    const timer = window.setTimeout(() => map.invalidateSize(), 150);

    return () => {
      window.clearTimeout(timer);
      map.remove();
      mapObjRef.current = null;
      pinMarkerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (pinMarkerRef.current && mapObjRef.current) {
      pinMarkerRef.current.setLatLng([latitude, longitude]);
      mapObjRef.current.panTo([latitude, longitude]);
    }
  }, [latitude, longitude]);

  const handleStationSelect = (value: StationId | 'custom') => {
    setStationId(value);
    if (value !== 'custom') {
      const st = STATION_MAP[value];
      setLocationName(st.name);
      setLatitude(st.latitude);
      setLongitude(st.longitude);
    }
  };

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      onNotify({
        type: 'error',
        title: 'Geolocation unavailable',
        description: 'Your browser does not support geolocation.',
      });
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Math.round(pos.coords.latitude * 10000) / 10000;
        const lng = Math.round(pos.coords.longitude * 10000) / 10000;
        setLatitude(lat);
        setLongitude(lng);
        setStationId('custom');
        setLocationName(`Browser GPS (${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E)`);
        setGeoLoading(false);
        onNotify({
          type: 'info',
          title: 'Location captured',
          description: `Pinned ${lat}°N, ${lng}°E from browser GPS.`,
        });
      },
      () => {
        setGeoLoading(false);
        onNotify({
          type: 'warning',
          title: 'Geolocation permission declined',
          description: 'Please select a ghat or click directly on the picker map.',
        });
      },
      { timeout: 8000 }
    );
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setFormErrors((prev) => ({
        ...prev,
        photo: 'Please choose an image smaller than 1.5 MB for local storage.',
      }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setFormErrors((prev) => {
          const copy = { ...prev };
          delete copy.photo;
          return copy;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (title.trim().length < 5) {
      errors.title = 'Please enter a concise title (at least 5 characters).';
    }
    if (description.trim().length < 12) {
      errors.description =
        'Please describe what you observed (at least 12 characters).';
    }
    if (!locationName.trim()) {
      errors.locationName = 'Please specify or pick a location.';
    }
    if (!observedAt) {
      errors.observedAt = 'Observation date and time is required.';
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const created = onAddReport({
      title: title.trim(),
      category,
      description: description.trim(),
      stationId,
      locationName: locationName.trim(),
      latitude,
      longitude,
      observedAt: new Date(observedAt).toISOString(),
      photoDataUrl,
      severity,
      contactInfo: contactInfo.trim() || undefined,
    });

    setLastSubmitted(created);
    setTitle('');
    setDescription('');
    setContactInfo('');
    setPhotoDataUrl(undefined);
    setFormErrors({});

    onNotify({
      type: 'success',
      title: `Report ${created.trackingId} logged locally`,
      description:
        'Dashboard metrics, alerts, and the River Map have been updated.',
    });
  };

  const filteredReports = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return reports.filter((rep) => {
      if (statusFilter !== 'All' && rep.status !== statusFilter) return false;
      if (
        q &&
        !rep.title.toLowerCase().includes(q) &&
        !rep.trackingId.toLowerCase().includes(q) &&
        !rep.locationName.toLowerCase().includes(q) &&
        !rep.category.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [reports, searchTerm, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Submission Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4 rounded-xl border border-white/10 bg-[#10232C]/90 p-5 lg:col-span-6"
        >
          <div className="border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <FileWarning className="h-5 w-5 text-[#00D9B5]" />
              <h2 className="font-display text-lg font-bold text-[#F1F5F9]">
                Submit Citizen Pollution Observation
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Reports persist locally in your browser&apos;s LocalStorage for
              demonstration and are not transmitted to government agencies.
            </p>
          </div>

          {lastSubmitted && (
            <div className="flex items-start gap-3 rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 text-xs">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#22C55E]" />
              <div>
                <p className="font-semibold text-[#F1F5F9]">
                  Observation Recorded — Tracking ID:{' '}
                  <span className="font-mono text-[#00D9B5]">
                    {lastSubmitted.trackingId}
                  </span>
                </p>
                <p className="mt-0.5 text-[#CBD5E1]">
                  Status: {lastSubmitted.status}. Saved locally and visible on the
                  River Map and Hotspot Intelligence engine.
                </p>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="rep-title"
              className="mb-1 block text-xs font-medium text-[#F1F5F9]"
            >
              Report Title *
            </label>
            <input
              id="rep-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Plastic bottles near steps or suspected drain outflow"
              className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-sm text-[#F1F5F9] placeholder:text-[#94A3B8]/60 focus:border-[#00D9B5] focus:outline-none"
            />
            {formErrors.title && (
              <p className="mt-1 text-xs text-[#EF4444]">{formErrors.title}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="rep-category"
                className="mb-1 block text-xs font-medium text-[#F1F5F9]"
              >
                Pollution Category *
              </label>
              <select
                id="rep-category"
                value={category}
                onChange={(e) =>
                  setCategory(e.target.value as PollutionCategory)
                }
                className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
              >
                {POLLUTION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rep-severity"
                className="mb-1 block text-xs font-medium text-[#F1F5F9]"
              >
                Observed Severity *
              </label>
              <select
                id="rep-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as ReportSeverity)}
                className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-sm text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
              >
                {(['Low', 'Moderate', 'High', 'Critical'] as const).map(
                  (sev) => (
                    <option key={sev} value={sev}>
                      {sev}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="rep-desc"
              className="mb-1 block text-xs font-medium text-[#F1F5F9]"
            >
              Observation Description *
            </label>
            <textarea
              id="rep-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe visible conditions, approximate extent, and nearby landmarks..."
              className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-sm text-[#F1F5F9] placeholder:text-[#94A3B8]/60 focus:border-[#00D9B5] focus:outline-none"
            />
            {formErrors.description && (
              <p className="mt-1 text-xs text-[#EF4444]">
                {formErrors.description}
              </p>
            )}
          </div>

          {/* Location Selector + Interactive Map Picker */}
          <div className="space-y-2 rounded-lg border border-white/10 bg-[#050D12]/50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="rep-station"
                className="text-xs font-medium text-[#F1F5F9]"
              >
                Location (Select Ghat, Click Map, or Use GPS) *
              </label>
              <button
                type="button"
                onClick={handleUseGeolocation}
                disabled={geoLoading}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-2.5 py-1 text-[11px] font-medium text-[#38BDF8] hover:bg-[#38BDF8]/20 disabled:opacity-50"
              >
                <Crosshair className="h-3 w-3" />
                {geoLoading ? 'Locating...' : 'Use Browser Geolocation'}
              </button>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <select
                id="rep-station"
                value={stationId}
                onChange={(e) =>
                  handleStationSelect(e.target.value as StationId | 'custom')
                }
                className="rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
              >
                {MONITORING_STATIONS.map((s) => (
                  <option key={s.id} value={s.id}>
                    Near {s.name}
                  </option>
                ))}
                <option value="custom">Custom Map Pin / GPS</option>
              </select>

              <input
                type="text"
                aria-label="Location label"
                value={locationName}
                onChange={(e) => setLocationName(e.target.value)}
                placeholder="Location label"
                className="rounded-lg border border-white/15 bg-[#0B1921] px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
              />
            </div>

            <div
              ref={pickerMapRef}
              className="narmada-osm-dark h-44 w-full overflow-hidden rounded-lg border border-white/10"
              aria-label="Click map to select report coordinates"
            />
            <div className="flex items-center justify-between font-mono text-[11px] text-[#94A3B8]">
              <span>Click anywhere on map to adjust pin</span>
              <span className="text-[#00D9B5]">
                {latitude.toFixed(4)}°N, {longitude.toFixed(4)}°E
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="rep-datetime"
                className="mb-1 block text-xs font-medium text-[#F1F5F9]"
              >
                Date & Time Observed *
              </label>
              <input
                id="rep-datetime"
                type="datetime-local"
                value={observedAt}
                onChange={(e) => setObservedAt(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="rep-contact"
                className="mb-1 block text-xs font-medium text-[#F1F5F9]"
              >
                Optional Contact (Name / Email)
              </label>
              <input
                id="rep-contact"
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Optional (stored locally only)"
                className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-xs text-[#F1F5F9] placeholder:text-[#94A3B8]/60 focus:border-[#00D9B5] focus:outline-none"
              />
            </div>
          </div>

          {/* Optional Photo Upload with Preview */}
          <div>
            <label
              htmlFor="rep-photo"
              className="mb-1 block text-xs font-medium text-[#F1F5F9]"
            >
              Optional Photograph Evidence
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="rep-photo"
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-xs font-medium text-[#CBD5E1] transition hover:border-[#00D9B5]/40"
              >
                <Camera className="h-4 w-4 text-[#00D9B5]" />
                <span>{photoDataUrl ? 'Replace Photo' : 'Attach Image'}</span>
              </label>
              <input
                id="rep-photo"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
              {photoDataUrl && (
                <button
                  type="button"
                  onClick={() => setPhotoDataUrl(undefined)}
                  className="inline-flex items-center gap-1 text-xs text-[#EF4444] hover:underline"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
            {formErrors.photo && (
              <p className="mt-1 text-xs text-[#EF4444]">{formErrors.photo}</p>
            )}
            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="Uploaded observation preview"
                className="mt-2 h-28 w-44 rounded-lg border border-white/15 object-cover"
              />
            )}
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#00D9B5] px-5 py-3 text-sm font-semibold text-[#050D12] transition hover:bg-[#0af0ca]"
          >
            Submit Citizen Observation
          </button>
        </form>

        {/* Report Tracking & Demo Admin Interface */}
        <div className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#10232C]/90 p-5 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h2 className="font-display text-lg font-bold text-[#F1F5F9]">
                Report Tracking Registry ({filteredReports.length})
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Track submission lifecycle and verification status
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDemoAdminMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                demoAdminMode
                  ? 'border-[#F59E0B] bg-[#F59E0B]/15 text-[#F59E0B]'
                  : 'border-white/15 bg-[#050D12]/60 text-[#94A3B8] hover:text-[#F1F5F9]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              {demoAdminMode ? 'Demo Admin Active' : 'Demo Admin Interface'}
            </button>
          </div>

          {demoAdminMode && (
            <div className="rounded-lg border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3 text-xs text-[#FDE68A]">
              <strong>Demonstration Administrator Interface:</strong> Status
              transitions below are simulated locally to demonstrate civic
              verification workflows. Reports are not linked to official
              government portals.
            </div>
          )}

          {/* Filters */}
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-[180px] flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#94A3B8]" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ID, title, or ghat..."
                aria-label="Search citizen reports"
                className="w-full rounded-lg border border-white/15 bg-[#050D12]/80 py-2 pr-3 pl-8 text-xs text-[#F1F5F9] placeholder:text-[#94A3B8] focus:border-[#00D9B5] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter reports by status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ReportStatus | 'All')
              }
              className="rounded-lg border border-white/15 bg-[#050D12]/80 px-3 py-2 text-xs text-[#F1F5F9] focus:border-[#00D9B5] focus:outline-none"
            >
              <option value="All">All Statuses</option>
              {REPORT_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          {/* Report Cards */}
          <div className="max-h-[650px] space-y-3 overflow-y-auto pr-1">
            {filteredReports.length === 0 ? (
              <div className="rounded-xl border border-white/10 bg-[#050D12]/50 p-8 text-center text-xs text-[#94A3B8]">
                No citizen reports match your search or status filter.
              </div>
            ) : (
              filteredReports.map((rep) => (
                <div
                  key={rep.id}
                  className="rounded-xl border border-white/10 bg-[#050D12]/65 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-[#00D9B5]">
                        {rep.trackingId}
                      </span>
                      <SeverityBadge severity={rep.severity} />
                      <ReportStatusBadge status={rep.status} />
                    </div>
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      {new Date(rep.observedAt).toLocaleString()}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-sm font-semibold text-[#F1F5F9]">
                    {rep.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    {rep.description}
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-[#CBD5E1]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#38BDF8]" />
                      {rep.locationName}
                    </span>
                    <span className="rounded bg-white/5 px-2 py-0.5 text-[#94A3B8]">
                      {rep.category}
                    </span>
                  </div>

                  {rep.photoDataUrl && (
                    <img
                      src={rep.photoDataUrl}
                      alt={`Evidence for ${rep.trackingId}`}
                      className="mt-3 h-24 w-36 rounded-lg border border-white/10 object-cover"
                    />
                  )}

                  {rep.adminNote && (
                    <p className="mt-2 rounded bg-[#10232C] px-2.5 py-1.5 text-[11px] text-[#38BDF8]">
                      Demo Review Note: {rep.adminNote}
                    </p>
                  )}

                  {demoAdminMode && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                      <span className="font-mono text-[10px] text-[#F59E0B] uppercase">
                        Demo Status Action:
                      </span>
                      {REPORT_STATUSES.map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            onUpdateStatus(
                              rep.id,
                              st,
                              `Updated to "${st}" via Demonstration Admin Interface.`
                            );
                            onNotify({
                              type: 'info',
                              title: `${rep.trackingId} → ${st}`,
                              description: 'Updated in demonstration registry.',
                            });
                          }}
                          className={`rounded px-2 py-1 text-[11px] font-medium transition ${
                            rep.status === st
                              ? 'bg-[#00D9B5] text-[#050D12]'
                              : 'border border-white/10 bg-[#10232C] text-[#94A3B8] hover:text-[#F1F5F9]'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
