import type { RiskObservation, Severity, Signals, Village } from "@/types";

/** Transparent, deterministic scoring. No ML model is used in this prototype. */

export const WEIGHTS = {
  rainfall: 0.3,
  soilMoisture: 0.2,
  groundMovement: 0.25,
  waterLevel: 0.15,
  citizenReports: 0.1,
};

const clamp = (n: number) => Math.max(0, Math.min(100, n));
export const round = (n: number, d = 0) => Number(n.toFixed(d));

/** Normalisers — each maps a physical reading to 0–100. */
export const norm = {
  rainfall: (mm: number) => clamp((mm / 150) * 100),
  duration: (h: number) => clamp((h / 18) * 100),
  soil: (pct: number) => clamp(((pct - 25) / 70) * 100),
  movement: (mm: number) => clamp((mm / 20) * 100),
  water: (m: number) => clamp((m / 4) * 100),
  riseRate: (cmh: number) => clamp((cmh / 15) * 100),
  reports: (count: number) => clamp(count * 25),
};

export function severityOf(score: number): Severity {
  if (score >= 75) return "RED";
  if (score >= 50) return "ORANGE";
  if (score >= 25) return "YELLOW";
  return "BLUE";
}

export const severityLabel: Record<Severity, string> = {
  BLUE: "Normal",
  YELLOW: "Watch",
  ORANGE: "High",
  RED: "Critical",
};

/** LANDSLIDE ENGINE — rainfall intensity/duration, soil, displacement, site susceptibility. */
export function landslideEngine(s: Signals, siteRisk: number, reportCount: number) {
  const rain = 0.7 * norm.rainfall(s.rainfall) + 0.3 * norm.duration(s.rainfallDurationHrs);
  const soil = norm.soil(s.soilMoisture);
  const move = norm.movement(s.groundMovement);
  const site = clamp(siteRisk);
  const reports = norm.reports(reportCount);
  const score = clamp(rain * 0.32 + soil * 0.22 + move * 0.26 + site * 0.12 + reports * 0.08);
  return {
    score: round(score),
    severity: severityOf(score),
    factors: [
      { label: "Rainfall intensity & duration", value: round(rain), weight: 0.32 },
      { label: "Soil moisture", value: round(soil), weight: 0.22 },
      { label: "Ground displacement", value: round(move), weight: 0.26 },
      { label: "Site susceptibility (historical)", value: round(site), weight: 0.12 },
      { label: "Field / citizen reports", value: round(reports), weight: 0.08 },
    ],
  };
}

/** FLASH-FLOOD ENGINE — rainfall, water level, rise rate, catchment susceptibility. */
export function floodEngine(s: Signals, catchmentRisk: number, reportCount: number) {
  const rain = norm.rainfall(s.rainfall);
  const level = norm.water(s.waterLevel);
  const rise = norm.riseRate(s.waterRiseRate);
  const catchment = clamp(catchmentRisk);
  const reports = norm.reports(reportCount);
  const score = clamp(rain * 0.28 + level * 0.28 + rise * 0.24 + catchment * 0.12 + reports * 0.08);
  return {
    score: round(score),
    severity: severityOf(score),
    factors: [
      { label: "Rainfall", value: round(rain), weight: 0.28 },
      { label: "Water level above normal", value: round(level), weight: 0.28 },
      { label: "Water-level rise rate", value: round(rise), weight: 0.24 },
      { label: "Catchment susceptibility", value: round(catchment), weight: 0.12 },
      { label: "Field / citizen reports", value: round(reports), weight: 0.08 },
    ],
  };
}

/** Combined transparent 5-signal score used for the headline zone risk. */
export function combinedScore(s: Signals, reportCount: number) {
  const parts = [
    { label: "Rainfall", value: round(norm.rainfall(s.rainfall)), weight: WEIGHTS.rainfall },
    { label: "Soil moisture", value: round(norm.soil(s.soilMoisture)), weight: WEIGHTS.soilMoisture },
    { label: "Ground movement", value: round(norm.movement(s.groundMovement)), weight: WEIGHTS.groundMovement },
    { label: "Water level / rise", value: round((norm.water(s.waterLevel) + norm.riseRate(s.waterRiseRate)) / 2), weight: WEIGHTS.waterLevel },
    { label: "Citizen / field reports", value: round(norm.reports(reportCount)), weight: WEIGHTS.citizenReports },
  ];
  const score = clamp(parts.reduce((a, p) => a + p.value * p.weight, 0));
  return { score: round(score), parts };
}

function interpret(v: Village, drivers: { label: string; value: number }[], sev: Severity) {
  const top = [...drivers].sort((a, b) => b.value - a.value).slice(0, 3);
  const names = top.map((d) => d.label.toLowerCase()).join(", ");
  const verdict: Record<Severity, string> = {
    RED: `has pushed ${v.name} into RED risk. Immediate operational response is warranted.`,
    ORANGE: `places ${v.name} in ORANGE (high) risk. Field verification is advised.`,
    YELLOW: `keeps ${v.name} in YELLOW (watch) state. Continue monitoring.`,
    BLUE: `keeps ${v.name} within normal limits.`,
  };
  return `Elevated ${names} ${verdict[sev]}`;
}

function recommend(sev: Severity, landslide: Severity, flood: Severity, name: string) {
  if (sev === "RED")
    return flood === "RED"
      ? `Evacuate low-lying households in ${name}, close river approaches and pre-position rescue boats.`
      : `Evacuate exposed households in ${name}, stop traffic on the affected slope road and deploy the response team.`;
  if (sev === "ORANGE")
    return landslide === "ORANGE" || landslide === "RED"
      ? `Send a field team to verify slope condition at ${name} and keep the evacuation route clear.`
      : `Warn riverside households at ${name} and keep the response team on standby.`;
  if (sev === "YELLOW") return `Hourly volunteer observation at ${name}; no movement restriction yet.`;
  return `Routine monitoring at ${name}.`;
}

export function evaluateVillage(
  village: Village,
  signals: Signals,
  reportCount: number,
  timestamp: string,
): RiskObservation {
  const ls = landslideEngine(signals, village.siteRisk, reportCount);
  const fl = floodEngine(signals, village.catchmentRisk, reportCount);
  const combined = combinedScore(signals, reportCount);
  // Headline score: the transparent weighted model, floored by the worse engine
  // so a single dominant hazard is never averaged away.
  const score = round(Math.max(combined.score, ls.score * 0.95, fl.score * 0.95));
  const severity = severityOf(score);
  return {
    id: `OBS-${village.id}`,
    locationId: village.id,
    locationName: village.name,
    rainfall: signals.rainfall,
    soilMoisture: signals.soilMoisture,
    groundMovement: signals.groundMovement,
    waterLevel: signals.waterLevel,
    waterRiseRate: signals.waterRiseRate,
    citizenReports: reportCount,
    riskScore: score,
    landslideScore: ls.score,
    floodScore: fl.score,
    severity,
    landslideSeverity: ls.severity,
    floodSeverity: fl.severity,
    drivers: combined.parts,
    interpretation: interpret(village, combined.parts, severity),
    recommendedAction: recommend(severity, ls.severity, fl.severity, village.name),
    timestamp,
  };
}

export const severityRank: Record<Severity, number> = { BLUE: 0, YELLOW: 1, ORANGE: 2, RED: 3 };
