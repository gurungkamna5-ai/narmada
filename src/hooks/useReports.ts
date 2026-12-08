import { useCallback, useEffect, useState } from 'react';
import {
  createCitizenReport,
  loadReports,
  saveReports,
  updateReportStatusInList,
} from '@/services/reportStorage';
import type { CitizenReport, ReportStatus } from '@/types';

export function useReports() {
  const [reports, setReports] = useState<CitizenReport[]>(() => loadReports());

  useEffect(() => {
    saveReports(reports);
  }, [reports]);

  const addReport = useCallback(
    (
      input: Omit<
        CitizenReport,
        'id' | 'trackingId' | 'status' | 'createdAt' | 'updatedAt'
      >
    ) => {
      const newReport = createCitizenReport(input);
      setReports((prev) => [newReport, ...prev]);
      return newReport;
    },
    []
  );

  const updateReportStatus = useCallback(
    (reportId: string, status: ReportStatus, adminNote?: string) => {
      setReports((prev) =>
        updateReportStatusInList(prev, reportId, status, adminNote)
      );
    },
    []
  );

  const resetDemoReports = useCallback(() => {
    localStorage.removeItem('narmada_citizen_reports_v1');
    setReports(loadReports());
  }, []);

  return {
    reports,
    addReport,
    updateReportStatus,
    resetDemoReports,
  };
}
