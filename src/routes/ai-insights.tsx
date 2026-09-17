import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Panel } from "@/components/Panel";
import { FactorBar } from "@/components/VillageDetail";
import { SeverityBadge, SourceTag, sevText } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { WEIGHTS, landslideEngine, floodEngine } from "@/engine/risk";
import { scenarioSignals } from "@/engine/scenarios";

export const Route = createFileRoute("/ai-insights")({
  head: () => ({
    meta: [
      { title: "Explainable Risk Analysis — Giri-Raksha" },
      {
        name: "description",
        content:
          "Transparent weighted risk scoring: contributing factors, engine comparison and plain-language interpretation.",
      },
      { property: "og:title", content: "Explainable Risk Analysis — Giri-Raksha" },
      {
        property: "og:description",
        content: "See exactly which signals drive each zone's landslide and flash-flood risk score.",
      },
    ],
  }),
  component: Insights,
});

function Insights() {
  const store = useStore();
  const ranked = [...store.villageViews].sort((a, b) => b.observation.riskScore - a.observation.riskScore);
  const [sel, setSel] = useState(ranked[0]!.village.id);
  const view = store.byVillage[sel]!;
  const signals = scenarioSignals(store.scenario, view.village);
  const reportCount = view.reports.filter((r) => r.severity !== "BLUE").length;
  const ls = landslideEngine(signals, view.village.siteRisk, reportCount);
  const fl = floodEngine(signals, view.village.catchmentRisk, reportCount);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-wide">Explainable Risk Analysis</h2>
          <p className="text-[11px] text-muted-foreground">
            Deterministic weighted scoring — no trained ML model is running in this prototype
          </p>
        </div>
        <SourceTag>Prototype risk engine v0.4</SourceTag>
      </div>

      <div className="grid gap-3 lg:grid-cols-[220px_minmax(0,1fr)]">
        <Panel title="Zones by risk" bodyClassName="p-1 max-h-[520px] overflow-y-auto">
          {ranked.map((v) => (
            <button
              key={v.village.id}
              onClick={() => setSel(v.village.id)}
              className={`flex w-full items-center justify-between gap-2 px-2 py-1.5 text-left text-[12px] ${sel === v.village.id ? "bg-surface-2" : "hover:bg-surface-2/60"}`}
            >
              <span className="truncate">{v.village.name}</span>
              <span className={`num font-semibold ${sevText[v.observation.severity]}`}>
                {v.observation.riskScore}
              </span>
            </button>
          ))}
        </Panel>

        <div className="space-y-3">
          <Panel title={`${view.village.name} — combined weighted model`}>
            <div className="flex flex-wrap items-center gap-3">
              <div>
                <div className={`num text-4xl font-bold ${sevText[view.observation.severity]}`}>
                  {view.observation.riskScore}
                </div>
                <div className="label-xs">risk score /100</div>
              </div>
              <SeverityBadge severity={view.observation.severity} />
            </div>
            <div className="mt-3 space-y-1">
              {view.observation.drivers.map((d) => (
                <FactorBar key={d.label} label={d.label} value={d.value} weight={d.weight} />
              ))}
            </div>
            <p className="mt-3 text-[12px]">{view.observation.interpretation}</p>
            <div className="mt-3 border-t border-border pt-2 text-[11px] text-muted-foreground">
              <span className="label-xs">Formula</span>
              <p className="num mt-1">
                risk = rainfall×{WEIGHTS.rainfall} + soil×{WEIGHTS.soilMoisture} + movement×
                {WEIGHTS.groundMovement} + water×{WEIGHTS.waterLevel} + reports×{WEIGHTS.citizenReports}
              </p>
              <p className="mt-1">
                Each signal is normalised to 0–100 before weighting. The headline score is floored by the
                worse of the two hazard engines so a single dominant hazard is never averaged away.
              </p>
            </div>
          </Panel>

          <div className="grid gap-3 md:grid-cols-2">
            <Panel title="Landslide engine" right={<SeverityBadge severity={ls.severity} label={`${ls.score}/100`} />}>
              <div className="space-y-1">
                {ls.factors.map((f) => (
                  <FactorBar key={f.label} {...f} />
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Inputs: rainfall intensity &amp; duration, soil moisture, GNSS/tilt displacement, historical
                site susceptibility, field reports.
              </p>
            </Panel>
            <Panel title="Flash-flood engine" right={<SeverityBadge severity={fl.severity} label={`${fl.score}/100`} />}>
              <div className="space-y-1">
                {fl.factors.map((f) => (
                  <FactorBar key={f.label} {...f} />
                ))}
              </div>
              <p className="mt-2 text-[11px] text-muted-foreground">
                Inputs: rainfall, water level above normal, rise rate, catchment susceptibility, field reports.
              </p>
            </Panel>
          </div>

          <Panel title="ML refinement layer" subtitle="Not implemented — placeholder for a future validated model">
            <p className="text-[12px] text-muted-foreground">
              No trained model is bundled with this prototype, so no accuracy figure is claimed. A future L3
              refinement layer would ingest the same normalised signals plus multi-temporal InSAR screening and
              output a calibrated probability, evaluated against recorded events before being trusted
              operationally.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
