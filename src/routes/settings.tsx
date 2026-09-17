import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Panel } from "@/components/Panel";
import { SourceTag, StatusPill } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { WEIGHTS } from "@/engine/risk";
import { scenarios } from "@/engine/scenarios";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings & Data Sources — Giri-Raksha" },
      {
        name: "description",
        content:
          "Demo role, offline mode, risk-engine thresholds and a transparent list of real reference vs simulated data sources.",
      },
      { property: "og:title", content: "Settings & Data Sources — Giri-Raksha" },
      { property: "og:description", content: "What is real reference data and what is simulated in this prototype." },
    ],
  }),
  component: SettingsPage,
});

const roles = ["District Control Room Operator", "Field Officer", "Disaster Management Authority", "Village Volunteer"];

const sources = [
  { name: "OGD India (data.gov.in)", use: "Historical rainfall, soil moisture and disaster statistics used as reference context", kind: "REAL REFERENCE DATA" },
  { name: "IMD (via OGD catalogues)", use: "Station rainfall normals for the Sohra / Mawsynram belt", kind: "REAL REFERENCE DATA" },
  { name: "OpenStreetMap", use: "Basemap tiles; the road graph is a simplified demonstration network", kind: "REAL REFERENCE DATA (basemap)" },
  { name: "Synthetic sensor simulator", use: "Rain gauge, soil moisture, tiltmeter, GNSS and water-level readings", kind: "SIMULATED DEMO DATA" },
  { name: "Scenario engine", use: "Event states such as extreme rainfall, slope movement, flash flood, road blockage", kind: "SIMULATED DEMO DATA" },
  { name: "Alert & cascade dispatch", use: "Alert generation and State → District → Block → Volunteer cascade, including SMS steps", kind: "SIMULATED DEMO DATA" },
  { name: "Citizen / field reports", use: "Seeded reports plus anything submitted in this session", kind: "SIMULATED DEMO DATA" },
];

function SettingsPage() {
  const store = useStore();
  const [role, setRole] = useState(roles[0]!);

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-xl font-bold tracking-wide">Settings &amp; Data Sources</h2>
        <p className="text-[11px] text-muted-foreground">
          SIH prototype · No-login demonstration mode — no authentication exists in this build
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Demo role" subtitle="Changes the label only — there is no authentication or access control">
          <div className="flex flex-wrap gap-1.5">
            {roles.map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`border px-2 py-1 text-[11px] ${role === r ? "border-sev-orange text-sev-orange" : "border-border text-muted-foreground"}`}
              >
                {r}
              </button>
            ))}
          </div>
          <p className="mt-2 text-[12px]">
            Simulated operator: <strong>Aditi Chhetri</strong> — {role}.{" "}
            <span className="text-muted-foreground">Identity is simulated and not authenticated.</span>
          </p>
        </Panel>

        <Panel title="Connectivity & persistence">
          <div className="space-y-2 text-[12px]">
            <div className="flex items-center justify-between">
              <span>Network mode</span>
              <button
                onClick={() => {
                  store.setOnline(!store.online);
                  toast(store.online ? "Offline mode enabled" : "Back online");
                }}
                className="border border-border px-2 py-1 text-[11px] hover:bg-surface-2"
              >
                {store.online ? "Online — switch to offline" : "Offline — go online"}
              </button>
            </div>
            <div className="flex items-center justify-between">
              <span>Local persistence</span>
              <StatusPill tone="ok">Browser localStorage</StatusPill>
            </div>
            <p className="text-muted-foreground">
              Alerts, reports, incidents, road status and the active scenario persist locally, so the demo keeps
              working after a reload and without any backend.
            </p>
            <button
              onClick={() => {
                store.resetDemo();
                toast("Demo state reset to the seed dataset");
              }}
              className="border border-border px-2 py-1 text-[11px] hover:bg-surface-2"
            >
              Reset to seed dataset
            </button>
          </div>
        </Panel>
      </div>

      <Panel title="Risk engine configuration" right={<SourceTag>Prototype risk engine</SourceTag>}>
        <div className="grid gap-3 md:grid-cols-2 text-[12px]">
          <div>
            <span className="label-xs">Combined model weights</span>
            <ul className="num mt-1 space-y-0.5">
              <li>Rainfall — {WEIGHTS.rainfall * 100}%</li>
              <li>Soil moisture — {WEIGHTS.soilMoisture * 100}%</li>
              <li>Ground movement — {WEIGHTS.groundMovement * 100}%</li>
              <li>Water level / rise — {WEIGHTS.waterLevel * 100}%</li>
              <li>Citizen / field reports — {WEIGHTS.citizenReports * 100}%</li>
            </ul>
          </div>
          <div>
            <span className="label-xs">Severity bands</span>
            <ul className="num mt-1 space-y-0.5">
              <li className="text-sev-blue">0–24 BLUE · Normal</li>
              <li className="text-sev-yellow">25–49 YELLOW · Watch</li>
              <li className="text-sev-orange">50–74 ORANGE · High</li>
              <li className="text-sev-red">75–100 RED · Critical</li>
            </ul>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Scoring is deterministic and fully explainable. No machine-learning model is trained, bundled or running.
        </p>
      </Panel>

      <Panel title="Data sources" subtitle="Every source is labelled as real reference data or simulated demo data">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="label-xs text-left">
              <th className="py-1">Source</th>
              <th>Used for</th>
              <th>Classification</th>
            </tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.name} className="border-b border-border/60 align-top last:border-0">
                <td className="py-1 font-medium">{s.name}</td>
                <td className="py-1 text-muted-foreground">{s.use}</td>
                <td className="py-1">
                  <StatusPill tone={s.kind.startsWith("REAL") ? "ok" : "warn"}>{s.kind}</StatusPill>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-3 border-t border-border pt-2 text-[11px] text-muted-foreground">
          <p className="font-semibold text-foreground">What this prototype does not do</p>
          <ul className="mt-1 list-disc pl-4">
            <li>No live ISRO satellite or InSAR feed is connected.</li>
            <li>No live IMD API is connected — rainfall shown in the dashboard is simulated.</li>
            <li>No government SMS gateway is connected; every dispatch step is labelled SIMULATED SMS.</li>
            <li>No physical sensors exist; L2 instrumentation is represented by a deterministic simulator.</li>
            <li>No validated ML accuracy is claimed and no model is deployed.</li>
          </ul>
        </div>
      </Panel>

      <Panel title="Scenario catalogue" bodyClassName="p-2">
        <table className="w-full text-[11px]">
          <tbody>
            {scenarios.map((s) => (
              <tr key={s.id} className="border-b border-border/60 align-top last:border-0">
                <td className="num py-1 font-medium">{s.name}</td>
                <td className="py-1 text-muted-foreground">{s.description}</td>
                <td className="py-1">{s.expected}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
