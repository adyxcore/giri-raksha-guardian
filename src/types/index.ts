export type Severity = "BLUE" | "YELLOW" | "ORANGE" | "RED";
export type Connectivity = "CONNECTED" | "AT_RISK" | "ISOLATED";
export type RoadStatus = "OPEN" | "AT_RISK" | "BLOCKED";
export type SensorStatus = "NORMAL" | "ELEVATED" | "CRITICAL" | "OFFLINE" | "STALE" | "NO_DATA";
export type AlertStatus = "ACTIVE" | "ACKNOWLEDGED" | "RESOLVED";
export type SyncStatus = "OFFLINE_CAPTURED" | "PENDING_SYNC" | "SYNCED";

export interface Village {
  id: string;
  name: string;
  district: string;
  state: string;
  latitude: number;
  longitude: number;
  population: number;
  /** baseline signal profile (synthetic demo baseline) */
  signals: Signals;
  siteRisk: number; // historical landslide susceptibility 0-100
  catchmentRisk: number; // flash-flood catchment susceptibility 0-100
  terrain: string;
}

export interface Signals {
  rainfall: number; // mm / 24h
  rainfallDurationHrs: number;
  soilMoisture: number; // %
  groundMovement: number; // mm / 24h displacement
  waterLevel: number; // m above normal
  waterRiseRate: number; // cm / hr
}

export interface GraphNode {
  id: string;
  name: string;
  kind: "VILLAGE" | "JUNCTION" | "DISTRICT_HQ" | "HOSPITAL";
  latitude: number;
  longitude: number;
}

export interface RoadSegment {
  id: string;
  name: string;
  fromNode: string;
  toNode: string;
  status: RoadStatus;
  riskLevel: Severity;
  lengthKm: number;
  lastUpdated: string;
  note?: string;
}

export interface Sensor {
  id: string;
  type: "Rain Gauge" | "Soil Moisture" | "Tiltmeter" | "GNSS Displacement" | "Water Level Gauge";
  location: string;
  villageId: string;
  latitude: number;
  longitude: number;
  value: number | null;
  unit: string;
  status: SensorStatus;
  lastUpdated: string;
  battery: number;
}

export interface RiskObservation {
  id: string;
  locationId: string;
  locationName: string;
  rainfall: number;
  soilMoisture: number;
  groundMovement: number;
  waterLevel: number;
  waterRiseRate: number;
  citizenReports: number;
  riskScore: number;
  landslideScore: number;
  floodScore: number;
  severity: Severity;
  landslideSeverity: Severity;
  floodSeverity: Severity;
  drivers: { label: string; value: number; weight: number }[];
  interpretation: string;
  recommendedAction: string;
  timestamp: string;
}

export interface Alert {
  id: string;
  severity: Severity;
  location: string;
  locationId: string;
  trigger: string;
  affectedVillages: string[];
  affectedRoads: string[];
  recommendedAction: string;
  timestamp: string;
  status: AlertStatus;
  engine: "LANDSLIDE" | "FLASH_FLOOD" | "CONNECTIVITY";
  cascade: { stage: string; state: string; at: string }[];
  source: "SIMULATED";
}

export interface CitizenReport {
  id: string;
  reporterType: "Village Volunteer" | "Field Officer" | "Citizen" | "Police / Line Dept";
  type:
    | "Road Blockage"
    | "Landslide"
    | "Flash Flood"
    | "Crack Detected"
    | "Water Level Rise"
    | "Other";
  locationId: string;
  location: string;
  severity: Severity;
  description: string;
  hasImage: boolean;
  timestamp: string;
  syncStatus: SyncStatus;
}

export interface Incident {
  id: string;
  title: string;
  locationId: string;
  location: string;
  severity: Severity;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED";
  openedAt: string;
  resolvedAt?: string;
  assignedTeam: string;
  log: { at: string; text: string }[];
}

export interface HistoricalRecord {
  id: string;
  station: string;
  district: string;
  period: string;
  metric: string;
  value: number;
  unit: string;
  source: string;
}

export type ScenarioId =
  | "LIVE"
  | "NORMAL"
  | "HEAVY_RAIN"
  | "EXTREME_RAIN"
  | "SLOPE_MOVEMENT"
  | "FLASH_FLOOD"
  | "ROAD_BLOCKAGE"
  | "VILLAGE_ISOLATION";
