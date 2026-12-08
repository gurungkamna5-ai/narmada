export type Language = 'en' | 'hi';

export type StationId =
  | 'gwarighat'
  | 'tilwara-ghat'
  | 'bhedaghat'
  | 'lamheta-ghat'
  | 'bargi-dam'
  | 'jilhari-ghat';

export type ParameterKey =
  | 'ph'
  | 'dissolvedOxygen'
  | 'bod'
  | 'cod'
  | 'turbidity'
  | 'temperature';

export type HealthStatus = 'healthy' | 'moderate' | 'critical';

export type RiskLevel = 'Low Risk' | 'Moderate Risk' | 'High Risk' | 'Critical Risk';

export type PollutionCategory =
  | 'Plastic waste'
  | 'Suspected sewage discharge'
  | 'Suspected industrial discharge'
  | 'Religious waste'
  | 'Oil or chemical contamination'
  | 'Dead aquatic organisms'
  | 'Solid waste dumping'
  | 'Other environmental concerns';

export type ReportSeverity = 'Low' | 'Moderate' | 'High' | 'Critical';

export type ReportStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Verified'
  | 'Action Required'
  | 'Resolved';

export interface MonitoringStation {
  id: StationId;
  name: string;
  nameHi: string;
  zone: string;
  zoneHi: string;
  latitude: number;
  longitude: number;
  riverKilometer: number;
  elevationM: number;
  description: string;
  descriptionHi: string;
  characteristics: string[];
  recommendedActions: string[];
  isDemonstration: true;
}

export interface WaterQualityReading {
  id: string;
  stationId: StationId;
  date: string; // ISO YYYY-MM-DD
  timestamp: string; // ISO datetime
  ph: number | null;
  dissolvedOxygen: number | null; // mg/L
  bod: number | null; // mg/L
  cod: number | null; // mg/L
  turbidity: number | null; // NTU
  temperature: number | null; // °C
  isAnomaly?: boolean;
  anomalyNote?: string;
}

export interface CitizenReport {
  id: string;
  trackingId: string;
  title: string;
  category: PollutionCategory;
  description: string;
  stationId: StationId | 'custom';
  locationName: string;
  latitude: number;
  longitude: number;
  observedAt: string;
  photoDataUrl?: string;
  severity: ReportSeverity;
  contactInfo?: string;
  status: ReportStatus;
  createdAt: string;
  updatedAt: string;
  adminNote?: string;
  isDemoSeed?: boolean;
}

export interface EnvironmentalAlert {
  id: string;
  title: string;
  description: string;
  severity: 'moderate' | 'high' | 'critical';
  sourceType: 'sensor-anomaly' | 'citizen-cluster' | 'pollution-event';
  stationId?: StationId;
  locationName: string;
  timestamp: string;
  acknowledged: boolean;
  dismissed: boolean;
  metricDetail?: string;
}

export interface HotspotFactor {
  label: string;
  points: number;
  maxPoints: number;
  explanation: string;
}

export interface HotspotAssessment {
  station: MonitoringStation;
  riskScore: number; // 0 - 100
  riskLevel: RiskLevel;
  healthScore: number; // 0 - 100
  recentReportCount: number;
  anomalyCount: number;
  trendDirection: 'improving' | 'stable' | 'worsening';
  factors: HotspotFactor[];
  summaryExplanation: string;
  simpleLanguageReasons: string[];
  suggestedInterventions: string[];
}

export interface ScenarioInputs {
  sewageTreatmentCoverage: number; // 0 - 100 %
  plasticWasteReduction: number; // 0 - 100 %
  communityParticipation: number; // 0 - 100 %
  wasteCollectionEfficiency: number; // 0 - 100 %
  pollutionDischargeReduction: number; // 0 - 100 %
}

export interface PledgeItem {
  id: string;
  title: string;
  titleHi: string;
  description: string;
  category: string;
  completed: boolean;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description?: string;
}

export type AppRoute =
  | 'landing'
  | 'overview'
  | 'map'
  | 'analytics'
  | 'hotspots'
  | 'reports'
  | 'ai'
  | 'conservation'
  | 'simulator'
  | 'about';
