import { useMemo, useState } from 'react';
import { AlertsDrawer } from '@/components/dashboard/AlertsDrawer';
import { ToastContainer } from '@/components/common/ToastContainer';
import { MONITORING_STATIONS } from '@/data/stations';
import { WATER_QUALITY_DATASET } from '@/data/waterQualityData';
import { useAlerts } from '@/hooks/useAlerts';
import { useReducedMotion, useToastManager } from '@/hooks/useAppHelpers';
import { useLanguage } from '@/hooks/useLanguage';
import { useReports } from '@/hooks/useReports';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { AboutPage } from '@/pages/AboutPage';
import { AnalyticsPage } from '@/pages/AnalyticsPage';
import { ConservationHubPage } from '@/pages/ConservationHubPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { HotspotsPage } from '@/pages/HotspotsPage';
import { LandingPage } from '@/pages/LandingPage';
import { MapPage } from '@/pages/MapPage';
import { NarmadaAIPage } from '@/pages/NarmadaAIPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { SimulatorPage } from '@/pages/SimulatorPage';
import type { AppRoute } from '@/types';
import {
  computeReadingHealthScore,
  getLatestReadingsByStation,
} from '@/utils/healthScore';
import { assessPollutionHotspots } from '@/utils/hotspotEngine';

export function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [alertsDrawerOpen, setAlertsDrawerOpen] = useState(false);

  const reducedMotion = useReducedMotion();
  const { language, toggleLanguage, t } = useLanguage();
  const { toasts, pushToast, dismissToast } = useToastManager();
  const { reports, addReport, updateReportStatus } = useReports();

  const readings = WATER_QUALITY_DATASET;

  const hotspots = useMemo(
    () => assessPollutionHotspots(readings, reports),
    [readings, reports]
  );

  const { alerts, activeAlerts, acknowledgeAlert, dismissAlert, resetAlerts } =
    useAlerts(readings, reports);

  const riverHealthScore = useMemo(() => {
    const latest = Object.values(getLatestReadingsByStation(readings));
    if (latest.length === 0) return 70;
    const sum = latest.reduce((s, r) => s + computeReadingHealthScore(r), 0);
    return Math.round(sum / latest.length);
  }, [readings]);

  const navigate = (next: AppRoute) => {
    setRoute(next);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  if (route === 'landing') {
    return (
      <>
        <LandingPage
          onNavigate={navigate}
          stats={{
            monitoringLocations: MONITORING_STATIONS.length,
            citizenReports: reports.length,
            identifiedHotspots: hotspots.filter((h) => h.riskScore > 30).length,
            riverHealthScore,
          }}
          language={language}
          onToggleLanguage={toggleLanguage}
          reducedMotion={reducedMotion}
          t={t}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <>
      <DashboardLayout
        activeRoute={route}
        onNavigate={navigate}
        language={language}
        onToggleLanguage={toggleLanguage}
        activeAlertCount={activeAlerts.length}
        onOpenAlertsDrawer={() => setAlertsDrawerOpen(true)}
        reducedMotion={reducedMotion}
        demoNotice={t.demoNotice}
        navLabels={t.nav}
      >
        {route === 'overview' && (
          <DashboardPage
            readings={readings}
            reports={reports}
            hotspots={hotspots}
            activeAlerts={activeAlerts}
            onNavigate={navigate}
            onOpenAlertsDrawer={() => setAlertsDrawerOpen(true)}
            reducedMotion={reducedMotion}
          />
        )}

        {route === 'map' && (
          <MapPage
            readings={readings}
            reports={reports}
            hotspots={hotspots}
            onNavigateToReport={() => navigate('reports')}
          />
        )}

        {route === 'analytics' && (
          <AnalyticsPage
            readings={readings}
            reports={reports}
            onExportToast={(count) =>
              pushToast({
                type: 'success',
                title: 'CSV Export Ready',
                description: `Downloaded ${count} filtered demonstration records.`,
              })
            }
          />
        )}

        {route === 'hotspots' && (
          <HotspotsPage hotspots={hotspots} reducedMotion={reducedMotion} />
        )}

        {route === 'reports' && (
          <ReportsPage
            reports={reports}
            onAddReport={addReport}
            onUpdateStatus={updateReportStatus}
            onNotify={pushToast}
          />
        )}

        {route === 'ai' && (
          <NarmadaAIPage
            readings={readings}
            reports={reports}
            hotspots={hotspots}
          />
        )}

        {route === 'conservation' && (
          <ConservationHubPage
            reducedMotion={reducedMotion}
            onNotify={pushToast}
          />
        )}

        {route === 'simulator' && (
          <SimulatorPage currentBaselineHealth={riverHealthScore} />
        )}

        {route === 'about' && <AboutPage />}
      </DashboardLayout>

      <AlertsDrawer
        open={alertsDrawerOpen}
        onClose={() => setAlertsDrawerOpen(false)}
        alerts={alerts}
        onAcknowledge={(id) => {
          acknowledgeAlert(id);
          pushToast({
            type: 'info',
            title: 'Alert acknowledged',
          });
        }}
        onDismiss={(id) => {
          dismissAlert(id);
          pushToast({
            type: 'info',
            title: 'Alert dismissed',
          });
        }}
        onResetAlerts={() => {
          resetAlerts();
          pushToast({
            type: 'info',
            title: 'Alerts restored',
            description: 'All simulated anomaly alerts are active again.',
          });
        }}
        reducedMotion={reducedMotion}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

export default App;
