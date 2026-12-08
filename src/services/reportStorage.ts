import { INITIAL_CITIZEN_REPORTS } from '@/data/initialReports';
import { INITIAL_PLEDGES } from '@/data/knowledgeBase';
import type { CitizenReport, PledgeItem, ReportStatus } from '@/types';

const REPORTS_KEY = 'narmada_citizen_reports_v1';
const ACK_ALERTS_KEY = 'narmada_ack_alerts_v1';
const DISMISSED_ALERTS_KEY = 'narmada_dismissed_alerts_v1';
const PLEDGES_KEY = 'narmada_pledges_v1';

export function loadReports(): CitizenReport[] {
  try {
    const raw = localStorage.getItem(REPORTS_KEY);
    if (!raw) {
      localStorage.setItem(REPORTS_KEY, JSON.stringify(INITIAL_CITIZEN_REPORTS));
      return INITIAL_CITIZEN_REPORTS;
    }
    const parsed = JSON.parse(raw) as CitizenReport[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : INITIAL_CITIZEN_REPORTS;
  } catch {
    return INITIAL_CITIZEN_REPORTS;
  }
}

export function saveReports(reports: CitizenReport[]): void {
  try {
    localStorage.setItem(REPORTS_KEY, JSON.stringify(reports));
  } catch {
    // Handle storage quota gracefully (e.g. strip oversized photos if needed)
  }
}

export function generateTrackingId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const suffix =
    chars[Math.floor(Math.random() * chars.length)] +
    chars[Math.floor(Math.random() * chars.length)];
  return `NRM-${num}-${suffix}`;
}

export function createCitizenReport(
  input: Omit<
    CitizenReport,
    'id' | 'trackingId' | 'status' | 'createdAt' | 'updatedAt'
  >
): CitizenReport {
  const nowIso = new Date().toISOString();
  return {
    ...input,
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    trackingId: generateTrackingId(),
    status: 'Submitted',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function updateReportStatusInList(
  reports: CitizenReport[],
  reportId: string,
  status: ReportStatus,
  adminNote?: string
): CitizenReport[] {
  return reports.map((r) =>
    r.id === reportId
      ? {
          ...r,
          status,
          adminNote: adminNote ?? r.adminNote,
          updatedAt: new Date().toISOString(),
        }
      : r
  );
}

export function loadStringArray(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStringArray(key: string, items: string[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // ignore storage errors
  }
}

export const loadAcknowledgedAlertIds = () => loadStringArray(ACK_ALERTS_KEY);
export const saveAcknowledgedAlertIds = (ids: string[]) =>
  saveStringArray(ACK_ALERTS_KEY, ids);

export const loadDismissedAlertIds = () => loadStringArray(DISMISSED_ALERTS_KEY);
export const saveDismissedAlertIds = (ids: string[]) =>
  saveStringArray(DISMISSED_ALERTS_KEY, ids);

export function loadPledges(): PledgeItem[] {
  try {
    const raw = localStorage.getItem(PLEDGES_KEY);
    if (!raw) return INITIAL_PLEDGES;
    const parsed = JSON.parse(raw) as PledgeItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_PLEDGES;
  } catch {
    return INITIAL_PLEDGES;
  }
}

export function savePledges(pledges: PledgeItem[]): void {
  try {
    localStorage.setItem(PLEDGES_KEY, JSON.stringify(pledges));
  } catch {
    // ignore
  }
}
