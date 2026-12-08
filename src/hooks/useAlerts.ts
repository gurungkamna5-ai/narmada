import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  loadAcknowledgedAlertIds,
  loadDismissedAlertIds,
  saveAcknowledgedAlertIds,
  saveDismissedAlertIds,
} from '@/services/reportStorage';
import type { CitizenReport, WaterQualityReading } from '@/types';
import { generateEnvironmentalAlerts } from '@/utils/anomalyDetector';

export function useAlerts(
  readings: WaterQualityReading[],
  reports: CitizenReport[]
) {
  const [acknowledgedIds, setAcknowledgedIds] = useState<string[]>(() =>
    loadAcknowledgedAlertIds()
  );
  const [dismissedIds, setDismissedIds] = useState<string[]>(() =>
    loadDismissedAlertIds()
  );

  useEffect(() => {
    saveAcknowledgedAlertIds(acknowledgedIds);
  }, [acknowledgedIds]);

  useEffect(() => {
    saveDismissedAlertIds(dismissedIds);
  }, [dismissedIds]);

  const alerts = useMemo(
    () =>
      generateEnvironmentalAlerts(
        readings,
        reports,
        acknowledgedIds,
        dismissedIds
      ),
    [readings, reports, acknowledgedIds, dismissedIds]
  );

  const activeAlerts = useMemo(
    () => alerts.filter((a) => !a.dismissed),
    [alerts]
  );

  const acknowledgeAlert = useCallback((id: string) => {
    setAcknowledgedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const dismissAlert = useCallback((id: string) => {
    setDismissedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  const resetAlerts = useCallback(() => {
    setAcknowledgedIds([]);
    setDismissedIds([]);
  }, []);

  return {
    alerts,
    activeAlerts,
    acknowledgeAlert,
    dismissAlert,
    resetAlerts,
  };
}
