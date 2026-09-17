import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Download, Printer } from "lucide-react";
import { Panel } from "@/components/Panel";
import { SeverityBadge, SourceTag, StatusPill } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { downloadCsv, formatTime } from "@/lib/format";

export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Situation Reports — Giri-Raksha" },
      {
        name: "description",
        content:
          "Risk summary, alert history, affected villages, road status and sensor anomalies, exportable as CSV.",
      },
      { property: "og:title", content: "Situation Reports — Giri-Raksha" },
      { property: "og:description", content: "Export a district situation report from the current demo state." },
    ],
  }),
  component: ReportsPage,
});

function ReportsPage() {
  const store = useStore();
  const { villageViews, alertsAll, roads, sensors, incidents, historicalRecords } = store;
  const anomalies = sensors.filter((s) => ["CRITICAL", "OFFLINE", "STALE", "NO_DATA"].includes(s.status));

  const exportCsv = () => {
    const rows: (string | number)[][] = [
      ["GIRI-RAKSHA DISTRICT SITUATION REPORT (SIH PROTOTYPE — SIMULATED DATA)"],
      ["Generated at", formatTime(new Date().toISOString())],
      ["Active scenario", store.scenario],
      [],
      ["VILLAGE RISK SUMMARY"],
      ["Village", "District", "Population", "Risk score", "Severity", "Landslide", "Flood", "Connectivity"],
      ...villageViews.map((v) => [
        v.village.name,
        v.village.district,
        v.village.population,
        v.observation.riskScore,
        v.observation.severity,
        v.observation.landslideScore,
        v.observation.floodScore,
        v.connectivity.status,
      ]),
      [],
      ["ALERTS"],
      ["ID", "Severity", "Location", "Trigger", "Status", "Recommended action"],
      ...alertsAll.map((a) => [a.id, a.severity, a.location, a.trigger, a.status, a.recommendedAction]),
      [],
      ["ROAD STATUS"],
      ["ID", "Name", "Status", "Risk", "Length km"],
      ...roads.map((r) => [r.id, r.name, r.status, r.riskLevel, r.lengthKm]),
      [],
      ["SENSOR ANOMALIES (SIMULATED FEED)"],
      ["ID", "Type", "Location", "Value", "Unit", "Status"],
      ...anomalies.map((s) => [s.id, s.type, s.location, s.value ?? "NO DATA", s.unit, s.status]),
      [],
      ["RESPONSE ACTIONS"],
      ["Incident", "Location", "Status", "Team"],
      ...incidents.map((i) => [i.title, i.location, i.status, i.assignedTeam]),
    ];
    downloadCsv("giri-raksha-situation-report.csv", rows);
    toast.success("Demo report exported", { description: "CSV downloaded from the local demo state." });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-wide">Situation Reports</h2>
          <p className="text-[11px] text-muted-foreground">
            Generated from the current demo state — simulated measurements, not an official SITREP
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1 border border-sev-orange bg-sev-orange/15 px-3 py-1.5 text-[12px] font-semibold text-sev-orange hover:bg-sev-orange/25"
          >
            <Download className="size-3" /> Export Demo Report (CSV)
          </button>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1 border border-border px-3 py-1.5 text-[12px] hover:bg-surface-2"
          >
            <Printer className="size-3" /> Print
          </button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="Active risk summary" bodyClassName="p-2">
          <table className="w-full text-[11px]">
            <thead>
              <tr className="label-xs text-left">
                <th className="py-1">Village</th>
                <th>Score</th>
                <th>Severity</th>
                <th>Landslide</th>
                <th>Flood</th>
                <th>Connectivity</th>
              </tr>
            </thead>
            <tbody>
              {[...villageViews]
                .sort((a, b) => b.observation.riskScore - a.observation.riskScore)
                .map((v) => (
                  <tr key={v.village.id} className="border-b border-border/60 last:border-0">
                    <td className="py-1">{v.village.name}</td>
                    <td className="num py-1">{v.observation.riskScore}</td>
                    <td className="py-1">
                      <SeverityBadge severity={v.observation.severity} />
                    </td>
                    <td className="num py-1">{v.observation.landslideScore}</td>
                    <td className="num py-1">{v.observation.floodScore}</td>
                    <td className="py-1">
                      <StatusPill
                        tone={
                          v.connectivity.status === "ISOLATED" ? "bad" : v.connectivity.status === "AT_RISK" ? "warn" : "ok"
                        }
                      >
                        {v.connectivity.status.replace("_", " ")}
                      </StatusPill>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="Alert history" bodyClassName="p-2 max-h-96 overflow-y-auto">
          <table className="w-full text-[11px]">
            <tbody>
              {alertsAll.map((a) => (
                <tr key={a.id} className="border-b border-border/60 last:border-0">
                  <td className="num py-1">{a.id}</td>
                  <td className="py-1">
                    <SeverityBadge severity={a.severity} />
                  </td>
                  <td className="py-1">{a.location}</td>
                  <td className="py-1">
                    <StatusPill tone={a.status === "ACTIVE" ? "bad" : a.status === "ACKNOWLEDGED" ? "warn" : "ok"}>
                      {a.status}
                    </StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="Road status" bodyClassName="p-2 max-h-80 overflow-y-auto">
          <table className="w-full text-[11px]">
            <tbody>
              {roads.map((r) => (
                <tr key={r.id} className="border-b border-border/60 last:border-0">
                  <td className="num py-1">{r.id}</td>
                  <td className="py-1">{r.name}</td>
                  <td className="py-1">
                    <StatusPill tone={r.status === "BLOCKED" ? "bad" : r.status === "AT_RISK" ? "warn" : "ok"}>
                      {r.status.replace("_", " ")}
                    </StatusPill>
                  </td>
                  <td className="num py-1 text-right">{r.lengthKm} km</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="Sensor anomalies" subtitle="SIMULATED SENSOR FEED" bodyClassName="p-2">
          <table className="w-full text-[11px]">
            <tbody>
              {anomalies.map((s) => (
                <tr key={s.id} className="border-b border-border/60 last:border-0">
                  <td className="num py-1">{s.id}</td>
                  <td className="py-1">{s.type}</td>
                  <td className="py-1">{s.location}</td>
                  <td className="num py-1 text-right">
                    {s.value ?? "—"} {s.unit}
                  </td>
                  <td className="py-1 pl-2">
                    <StatusPill tone={s.status === "CRITICAL" ? "bad" : "neutral"}>{s.status}</StatusPill>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <Panel
        title="Historical / reference records"
        subtitle="Distinguished from simulated live feeds"
        right={<SourceTag>OGD India / IMD reference</SourceTag>}
        bodyClassName="p-2"
      >
        <table className="w-full text-[11px]">
          <thead>
            <tr className="label-xs text-left">
              <th className="py-1">Station</th>
              <th>Period</th>
              <th>Metric</th>
              <th>Value</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {historicalRecords.map((h) => (
              <tr key={h.id} className="border-b border-border/60 last:border-0">
                <td className="py-1">{h.station}</td>
                <td className="py-1">{h.period}</td>
                <td className="py-1">{h.metric}</td>
                <td className="num py-1">
                  {h.value} {h.unit}
                </td>
                <td className="py-1 text-muted-foreground">{h.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="label-xs mt-2">
          Historical reference figures only — they are not a live IMD feed and are not used as sensor readings.
        </p>
      </Panel>
    </div>
  );
}
