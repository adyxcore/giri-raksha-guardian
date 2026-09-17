import type { RoadStatus, ScenarioId, Signals, Village } from "@/types";

export interface ScenarioDef {
  id: ScenarioId;
  name: string;
  description: string;
  expected: string;
  /** villages most affected (rest get a milder version) */
  focus: string[];
  roadOverrides: Record<string, RoadStatus>;
  transform: (s: Signals, focused: boolean) => Signals;
}

const cap = (n: number, max: number) => Math.min(n, max);

export const scenarios: ScenarioDef[] = [
  {
    id: "NORMAL",
    name: "Normal Conditions",
    description: "Post-monsoon lull. Light rainfall, drained slopes, all lifeline roads open.",
    expected: "Mostly BLUE/YELLOW, no critical alerts, all villages connected.",
    focus: [],
    roadOverrides: { "R-28": "OPEN", "R-15": "OPEN", "R-17": "OPEN" },
    transform: (s) => ({
      ...s,
      rainfall: Math.round(s.rainfall * 0.22),
      rainfallDurationHrs: Math.round(s.rainfallDurationHrs * 0.3),
      soilMoisture: Math.round(s.soilMoisture * 0.62),
      groundMovement: Number((s.groundMovement * 0.2).toFixed(1)),
      waterLevel: Number((s.waterLevel * 0.25).toFixed(1)),
      waterRiseRate: 0,
    }),
  },
  {
    id: "HEAVY_RAIN",
    name: "Heavy Rainfall",
    description: "Active monsoon spell over the Sohra belt for the last 12 hours.",
    expected: "Rainfall and soil moisture rise; several zones move to YELLOW/ORANGE.",
    focus: ["V-03", "V-04", "V-06", "V-02"],
    roadOverrides: {},
    transform: (s, f) => ({
      ...s,
      rainfall: Math.round(cap(s.rainfall * (f ? 1.5 : 1.25), 148)),
      rainfallDurationHrs: cap(s.rainfallDurationHrs + 3, 18),
      soilMoisture: Math.round(cap(s.soilMoisture + (f ? 10 : 6), 95)),
      groundMovement: Number((s.groundMovement * 1.2).toFixed(1)),
      waterLevel: Number((s.waterLevel * 1.2).toFixed(1)),
      waterRiseRate: Math.round(s.waterRiseRate * 1.4),
    }),
  },
  {
    id: "EXTREME_RAIN",
    name: "Extreme Rainfall",
    description: "Cloudburst-grade rainfall over Mawphu and Sohra; ground already saturated.",
    expected: "145 mm/24h, soil ~91%, displacement elevated, RED zone and critical alert.",
    focus: ["V-03", "V-04", "V-02", "V-01"],
    roadOverrides: { "R-15": "AT_RISK", "R-17": "AT_RISK" },
    transform: (s, f) =>
      f
        ? {
            rainfall: 145,
            rainfallDurationHrs: 17,
            soilMoisture: 91,
            groundMovement: Number((s.groundMovement * 1.9 + 2).toFixed(1)),
            waterLevel: Number((s.waterLevel * 1.6).toFixed(1)),
            waterRiseRate: Math.round(s.waterRiseRate * 1.8 + 2),
          }
        : {
            ...s,
            rainfall: Math.round(cap(s.rainfall * 1.45, 130)),
            rainfallDurationHrs: cap(s.rainfallDurationHrs + 4, 18),
            soilMoisture: Math.round(cap(s.soilMoisture + 12, 94)),
            groundMovement: Number((s.groundMovement * 1.3).toFixed(1)),
            waterLevel: Number((s.waterLevel * 1.4).toFixed(1)),
            waterRiseRate: Math.round(s.waterRiseRate * 1.5),
          },
  },
  {
    id: "SLOPE_MOVEMENT",
    name: "Slope Movement Detected",
    description: "GNSS and tiltmeter at the Mawphu crown show accelerating creep.",
    expected: "Landslide engine escalates to ORANGE/RED, slope road becomes AT RISK.",
    focus: ["V-03", "V-02", "V-01"],
    roadOverrides: { "R-15": "AT_RISK", "R-17": "AT_RISK" },
    transform: (s, f) => ({
      ...s,
      rainfall: Math.round(cap(s.rainfall * 1.15, 140)),
      rainfallDurationHrs: cap(s.rainfallDurationHrs + 2, 18),
      soilMoisture: Math.round(cap(s.soilMoisture + (f ? 8 : 3), 93)),
      groundMovement: Number((f ? s.groundMovement * 2.4 + 6 : s.groundMovement * 1.3).toFixed(1)),
      waterLevel: s.waterLevel,
      waterRiseRate: s.waterRiseRate,
    }),
  },
  {
    id: "FLASH_FLOOD",
    name: "Flash Flood Rising",
    description: "Upstream discharge into the Umngot and Shella confluence rising sharply.",
    expected: "Flood engine triggers; riverside villages highlighted RED.",
    focus: ["V-08", "V-09", "V-12"],
    roadOverrides: {},
    transform: (s, f) => ({
      ...s,
      rainfall: Math.round(cap(s.rainfall * 1.3, 140)),
      rainfallDurationHrs: cap(s.rainfallDurationHrs + 2, 18),
      soilMoisture: Math.round(cap(s.soilMoisture + 5, 92)),
      groundMovement: s.groundMovement,
      waterLevel: Number((f ? s.waterLevel * 1.8 + 1.4 : s.waterLevel * 1.2).toFixed(1)),
      waterRiseRate: Math.round(f ? s.waterRiseRate * 2 + 6 : s.waterRiseRate * 1.3),
    }),
  },
  {
    id: "ROAD_BLOCKAGE",
    name: "Road Blockage",
    description: "Debris slide closes the Mawphu slope road; bypass already blocked.",
    expected: "Road turns BLOCKED, reachability recomputed, response priority rises.",
    focus: ["V-03", "V-04"],
    roadOverrides: { "R-15": "BLOCKED", "R-28": "BLOCKED" },
    transform: (s, f) => ({
      ...s,
      rainfall: Math.round(cap(s.rainfall * 1.25, 140)),
      soilMoisture: Math.round(cap(s.soilMoisture + (f ? 8 : 4), 92)),
      rainfallDurationHrs: cap(s.rainfallDurationHrs + 2, 18),
      groundMovement: Number((s.groundMovement * (f ? 1.6 : 1.1)).toFixed(1)),
      waterLevel: s.waterLevel,
      waterRiseRate: s.waterRiseRate,
    }),
  },
  {
    id: "VILLAGE_ISOLATION",
    name: "Village Isolation",
    description: "The sole access track to Nongriat (R-17) fails during sustained rainfall.",
    expected: "Reachability search finds no path — Nongriat marked ISOLATED, priority CRITICAL.",
    focus: ["V-01", "V-02", "V-03"],
    roadOverrides: { "R-17": "BLOCKED", "R-15": "AT_RISK", "R-28": "BLOCKED" },
    transform: (s, f) => ({
      ...s,
      rainfall: Math.round(cap(s.rainfall * 1.4, 142)),
      rainfallDurationHrs: cap(s.rainfallDurationHrs + 4, 18),
      soilMoisture: Math.round(cap(s.soilMoisture + (f ? 12 : 5), 93)),
      groundMovement: Number((s.groundMovement * (f ? 1.8 : 1.2)).toFixed(1)),
      waterLevel: Number((s.waterLevel * 1.2).toFixed(1)),
      waterRiseRate: Math.round(s.waterRiseRate * 1.3),
    }),
  },
];

export const getScenario = (id: ScenarioId) => scenarios.find((s) => s.id === id);

export function scenarioSignals(scenarioId: ScenarioId, village: Village): Signals {
  const sc = getScenario(scenarioId);
  if (!sc) return village.signals; // LIVE: unmodified baseline demo feed
  if (sc.id === "NORMAL") return sc.transform(village.signals, false);
  const focused = sc.focus.includes(village.id);
  return sc.transform(village.signals, focused);
}

export const LIVE_LABEL = "Live baseline feed (simulated)";
