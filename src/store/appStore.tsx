import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_NOW,
  graphNodes,
  historicalRecords,
  minsAgo,
  roads as seedRoads,
  seedAlerts,
  seedIncidents,
  seedReports,
  sensors as seedSensors,
  trendSeed,
  villages,
} from "@/data/seed";
import { evaluateConnectivity, type ConnectivityResult } from "@/engine/graph";
import { evaluateVillage, severityRank, severityOf } from "@/engine/risk";
import { scenarioSignals } from "@/engine/scenarios";
import type {
  Alert,
  AlertStatus,
  CitizenReport,
  Incident,
  RiskObservation,
  RoadSegment,
  RoadStatus,
  ScenarioId,
  Sensor,
  Severity,
} from "@/types";

const STORAGE_KEY = "giri-raksha-state-v1";
const LIFELINES = ["HQ-01", "HOS-01"];

interface PersistedState {
  scenario: ScenarioId;
  alerts: Alert[];
  reports: CitizenReport[];
  incidents: Incident[];
  roadOverrides: Record<string, RoadStatus>;
  autoAlertStatus: Record<string, AlertStatus>;
  reportCounter: number;
  incidentCounter: number;
  online: boolean;
}

const initialState = (): PersistedState => ({
  scenario: "LIVE",
  alerts: seedAlerts,
  reports: seedReports,
  incidents: seedIncidents,
  roadOverrides: {},
  autoAlertStatus: {},
  reportCounter: 110,
  incidentCounter: 25,
  online: true,
});

export interface VillageView {
  village: (typeof villages)[number];
  observation: RiskObservation;
  connectivity: ConnectivityResult;
  reports: CitizenReport[];
}

interface Store extends PersistedState {
  villageViews: VillageView[];
  byVillage: Record<string, VillageView>;
  roads: RoadSegment[];
  sensors: Sensor[];
  alertsAll: Alert[];
  kpis: {
    activeAlerts: number;
    criticalZones: number;
    villagesAtRisk: number;
    roadsAtRisk: number;
    isolatedVillages: number;
    activeSensors: number;
    totalSensors: number;
  };
  trend: { t: string; rainfall: number; risk: number }[];
  historicalRecords: typeof historicalRecords;
  nodes: typeof graphNodes;
  setScenario: (id: ScenarioId) => void;
  setRoadStatus: (roadId: string, status: RoadStatus) => void;
  setAlertStatus: (alertId: string, status: AlertStatus) => void;
  addReport: (r: Omit<CitizenReport, "id" | "timestamp" | "syncStatus">) => CitizenReport;
  syncReports: () => number;
  setOnline: (v: boolean) => void;
  resolveIncident: (id: string) => void;
  advanceIncident: (id: string) => void;
  createIncidentFromAlert: (alert: Alert) => void;
  resetDemo: () => void;
}

const Ctx = createContext<Store | null>(null);

function load(): PersistedState {
  if (typeof window === "undefined") return initialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState();
    return { ...initialState(), ...(JSON.parse(raw) as PersistedState) };
  } catch {
    return initialState();
  }
}

/** Sensor readings are re-derived from the active signal state (simulated feed). */
function deriveSensors(signalsFor: (villageId: string) => ReturnType<typeof scenarioSignals>): Sensor[] {
  return seedSensors.map((s) => {
    if (s.status === "OFFLINE" || s.status === "NO_DATA" || s.status === "STALE") return s;
    const sig = signalsFor(s.villageId);
    let value = s.value ?? 0;
    switch (s.type) {
      case "Rain Gauge":
        value = Math.round(sig.rainfall);
        break;
      case "Soil Moisture":
        value = Math.round(sig.soilMoisture);
        break;
      case "Tiltmeter":
        value = Number((sig.groundMovement * 0.045).toFixed(2));
        break;
      case "GNSS Displacement":
        value = Number(sig.groundMovement.toFixed(1));
        break;
      case "Water Level Gauge":
        value = Number(sig.waterLevel.toFixed(1));
        break;
    }
    const thresholds: Record<string, [number, number]> = {
      "Rain Gauge": [60, 100],
      "Soil Moisture": [65, 80],
      Tiltmeter: [0.15, 0.3],
      "GNSS Displacement": [3, 8],
      "Water Level Gauge": [1.0, 2.0],
    };
    const [warn, crit] = thresholds[s.type];
    const status = value >= crit ? "CRITICAL" : value >= warn ? "ELEVATED" : "NORMAL";
    return { ...s, value, status };
  });
}

function autoAlertFor(
  view: VillageView,
  roads: RoadSegment[],
  statuses: Record<string, AlertStatus>,
): Alert | null {
  const { observation: o, village: v, connectivity: c } = view;
  const isolated = c.status === "ISOLATED";
  if (!isolated && severityRank[o.severity] < severityRank.ORANGE) return null;
  const engine: Alert["engine"] = isolated
    ? "CONNECTIVITY"
    : o.floodScore > o.landslideScore
      ? "FLASH_FLOOD"
      : "LANDSLIDE";
  const severity: Severity = isolated ? "RED" : o.severity;
  const id = `GR-AL-9${v.id.slice(2)}`;
  const affectedRoads = roads
    .filter((r) => r.fromNode === v.id || r.toNode === v.id)
    .filter((r) => r.status !== "OPEN")
    .map((r) => r.id);
  const trigger = isolated
    ? `Connectivity loss — ${c.reason}`
    : engine === "FLASH_FLOOD"
      ? `Water level ${o.waterLevel} m above normal, rise rate ${o.waterRiseRate} cm/hr with ${o.rainfall} mm/24h rainfall`
      : `${o.rainfall} mm/24h rainfall, soil moisture ${o.soilMoisture}%, displacement ${o.groundMovement} mm/24h`;
  return {
    id,
    severity,
    location: isolated ? `${v.name} (access route)` : `${v.name} — ${v.terrain}`,
    locationId: v.id,
    trigger,
    affectedVillages: [v.name],
    affectedRoads,
    recommendedAction: isolated
      ? `Deploy field team to ${v.name}, establish emergency communication and start clearance of the blocked segment.`
      : o.recommendedAction,
    timestamp: DEMO_NOW,
    status: statuses[id] ?? "ACTIVE",
    engine,
    cascade: [
      { stage: "State Authority", state: "Notified", at: DEMO_NOW },
      { stage: "District Control Room", state: "Received", at: DEMO_NOW },
      { stage: "Block / Panchayat", state: "Dispatched (SIMULATED SMS)", at: DEMO_NOW },
      {
        stage: "Village Volunteer",
        state: statuses[id] === "ACKNOWLEDGED" ? "Acknowledged" : "Queued",
        at: DEMO_NOW,
      },
    ],
    source: "SIMULATED",
  };
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(initialState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage unavailable — demo continues in memory */
    }
  }, [state, hydrated]);

  const derived = useMemo(() => {
    const signalCache = new Map<string, ReturnType<typeof scenarioSignals>>();
    const signalsFor = (villageId: string) => {
      if (!signalCache.has(villageId)) {
        const v = villages.find((x) => x.id === villageId)!;
        signalCache.set(villageId, scenarioSignals(state.scenario, v));
      }
      return signalCache.get(villageId)!;
    };

    const observations = villages.map((v) => {
      const reports = state.reports.filter(
        (r) => r.locationId === v.id && severityRank[r.severity] >= severityRank.YELLOW,
      );
      return {
        village: v,
        reports: state.reports.filter((r) => r.locationId === v.id),
        observation: evaluateVillage(v, signalsFor(v.id), reports.length, DEMO_NOW),
      };
    });

    const obsMap = new Map(observations.map((o) => [o.village.id, o.observation]));

    const roads: RoadSegment[] = seedRoads.map((r) => {
      const override = state.roadOverrides[r.id];
      const endpointSev = [r.fromNode, r.toNode]
        .map((n) => obsMap.get(n)?.severity ?? "BLUE")
        .sort((a, b) => severityRank[b] - severityRank[a])[0] as Severity;
      const reportBlock = state.reports.some(
        (rep) => rep.type === "Road Blockage" && rep.severity === "RED" && (rep.locationId === r.fromNode || rep.locationId === r.toNode),
      );
      let status: RoadStatus = override ?? r.status;
      if (!override && reportBlock) status = "BLOCKED";
      if (!override && !reportBlock && severityRank[endpointSev] >= severityRank.ORANGE && status === "OPEN")
        status = "AT_RISK";
      if (!override && severityRank[endpointSev] < severityRank.ORANGE && r.status === "AT_RISK" && !reportBlock)
        status = "OPEN";
      const riskLevel: Severity = status === "BLOCKED" ? "RED" : status === "AT_RISK" ? "ORANGE" : endpointSev;
      return { ...r, status, riskLevel, lastUpdated: override ? DEMO_NOW : r.lastUpdated };
    });

    const villageViews: VillageView[] = observations.map((o) => ({
      ...o,
      connectivity: evaluateConnectivity(o.village.id, roads, LIFELINES),
    }));

    const byVillage = Object.fromEntries(villageViews.map((v) => [v.village.id, v]));
    const sensors = deriveSensors(signalsFor);

    const autoAlerts = villageViews
      .map((v) => autoAlertFor(v, roads, state.autoAlertStatus))
      .filter((a): a is Alert => a !== null);
    const alertsAll = [...autoAlerts, ...state.alerts].sort(
      (a, b) =>
        severityRank[b.severity] - severityRank[a.severity] ||
        b.timestamp.localeCompare(a.timestamp),
    );

    const activeSensors = sensors.filter((s) => s.status !== "OFFLINE" && s.status !== "NO_DATA").length;
    const scenarioTrend = (() => {
      const nowRisk =
        villageViews.reduce((a, v) => a + v.observation.riskScore, 0) / villageViews.length;
      const nowRain = villageViews.reduce((a, v) => a + v.observation.rainfall, 0) / villageViews.length;
      const scale = nowRisk / 66;
      return [
        ...trendSeed.map((p) => ({
          t: p.t,
          rainfall: Math.round(p.rainfall * Math.max(0.35, Math.min(2.2, nowRain / 60))),
          risk: Math.round(Math.min(100, p.risk * Math.max(0.4, Math.min(1.6, scale)))),
        })),
        { t: "Now", rainfall: Math.round(nowRain), risk: Math.round(nowRisk) },
      ];
    })();

    return {
      villageViews,
      byVillage,
      roads,
      sensors,
      alertsAll,
      trend: scenarioTrend,
      kpis: {
        activeAlerts: alertsAll.filter((a) => a.status === "ACTIVE").length,
        criticalZones: villageViews.filter((v) => v.observation.severity === "RED").length,
        villagesAtRisk: villageViews.filter(
          (v) => severityRank[v.observation.severity] >= severityRank.ORANGE,
        ).length,
        roadsAtRisk: roads.filter((r) => r.status !== "OPEN").length,
        isolatedVillages: villageViews.filter((v) => v.connectivity.status === "ISOLATED").length,
        activeSensors,
        totalSensors: sensors.length,
      },
    };
  }, [state.scenario, state.reports, state.roadOverrides, state.alerts, state.autoAlertStatus]);

  const setScenario = useCallback((id: ScenarioId) => {
    setState((s) => {
      const sc = id === "LIVE" ? null : (require: never) => null;
      void sc;
      return { ...s, scenario: id, roadOverrides: scenarioRoadOverrides(id) };
    });
  }, []);

  const setRoadStatus = useCallback((roadId: string, status: RoadStatus) => {
    setState((s) => ({ ...s, roadOverrides: { ...s.roadOverrides, [roadId]: status } }));
  }, []);

  const setAlertStatus = useCallback((alertId: string, status: AlertStatus) => {
    setState((s) => ({
      ...s,
      alerts: s.alerts.map((a) => (a.id === alertId ? { ...a, status } : a)),
      autoAlertStatus: { ...s.autoAlertStatus, [alertId]: status },
    }));
  }, []);

  const addReport = useCallback(
    (r: Omit<CitizenReport, "id" | "timestamp" | "syncStatus">) => {
      let created!: CitizenReport;
      setState((s) => {
        const n = s.reportCounter + 1;
        created = {
          ...r,
          id: `GR-CR-0${n}`,
          timestamp: DEMO_NOW,
          syncStatus: s.online ? "SYNCED" : "OFFLINE_CAPTURED",
        };
        return { ...s, reportCounter: n, reports: [created, ...s.reports] };
      });
      return created;
    },
    [],
  );

  const syncReports = useCallback(() => {
    let count = 0;
    setState((s) => {
      const reports = s.reports.map((r) => {
        if (r.syncStatus !== "SYNCED") {
          count++;
          return { ...r, syncStatus: "SYNCED" as const };
        }
        return r;
      });
      return { ...s, reports };
    });
    return count;
  }, []);

  const setOnline = useCallback((v: boolean) => {
    setState((s) => ({
      ...s,
      online: v,
      reports: v
        ? s.reports
        : s.reports.map((r) => (r.syncStatus === "SYNCED" ? r : { ...r, syncStatus: "OFFLINE_CAPTURED" })),
    }));
  }, []);

  const resolveIncident = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      incidents: s.incidents.map((i) =>
        i.id === id
          ? {
              ...i,
              status: "RESOLVED",
              resolvedAt: DEMO_NOW,
              log: [...i.log, { at: DEMO_NOW, text: "Incident resolved and moved to history." }],
            }
          : i,
      ),
    }));
  }, []);

  const advanceIncident = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      incidents: s.incidents.map((i) =>
        i.id === id && i.status === "OPEN"
          ? {
              ...i,
              status: "IN_PROGRESS",
              log: [...i.log, { at: DEMO_NOW, text: "Response team dispatched." }],
            }
          : i,
      ),
    }));
  }, []);

  const createIncidentFromAlert = useCallback((alert: Alert) => {
    setState((s) => {
      if (s.incidents.some((i) => i.title.includes(alert.id))) return s;
      const n = s.incidentCounter + 1;
      const incident: Incident = {
        id: `GR-IN-00${n}`,
        title: `Response to ${alert.id} — ${alert.location}`,
        locationId: alert.locationId,
        location: alert.location,
        severity: alert.severity,
        status: "OPEN",
        openedAt: DEMO_NOW,
        assignedTeam: "Block Disaster Response Team",
        log: [{ at: DEMO_NOW, text: `Incident opened from alert ${alert.id}.` }],
      };
      return { ...s, incidentCounter: n, incidents: [incident, ...s.incidents] };
    });
  }, []);

  const resetDemo = useCallback(() => setState(initialState()), []);

  const value: Store = {
    ...state,
    ...derived,
    historicalRecords,
    nodes: graphNodes,
    setScenario,
    setRoadStatus,
    setAlertStatus,
    addReport,
    syncReports,
    setOnline,
    resolveIncident,
    advanceIncident,
    createIncidentFromAlert,
    resetDemo,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

function scenarioRoadOverrides(id: ScenarioId): Record<string, RoadStatus> {
  if (id === "LIVE") return {};
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { getScenario } = require("@/engine/scenarios") as typeof import("@/engine/scenarios");
  return { ...(getScenario(id)?.roadOverrides ?? {}) };
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider");
  return ctx;
}

export { severityOf, minsAgo, LIFELINES };
