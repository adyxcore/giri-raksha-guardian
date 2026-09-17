import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { CloudOff, ImagePlus, Send } from "lucide-react";
import { Panel } from "@/components/Panel";
import { SeverityBadge, SourceTag, StatusPill } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { formatAgo } from "@/lib/format";
import type { CitizenReport, RoadStatus, Severity } from "@/types";

export const Route = createFileRoute("/field-operations")({
  head: () => ({
    meta: [
      { title: "Field Operations — Giri-Raksha" },
      {
        name: "description",
        content:
          "Citizen and field reporting, road-status control with live reachability, and recommended response actions.",
      },
      { property: "og:title", content: "Field Operations — Giri-Raksha" },
      {
        property: "og:description",
        content: "Submit field reports offline, block roads and recompute village connectivity.",
      },
    ],
  }),
  component: FieldOps,
});

const reporterTypes: CitizenReport["reporterType"][] = [
  "Village Volunteer",
  "Field Officer",
  "Citizen",
  "Police / Line Dept",
];
const incidentTypes: CitizenReport["type"][] = [
  "Road Blockage",
  "Landslide",
  "Flash Flood",
  "Crack Detected",
  "Water Level Rise",
  "Other",
];
const severities: Severity[] = ["BLUE", "YELLOW", "ORANGE", "RED"];

function FieldOps() {
  const store = useStore();
  const { villageViews, roads, reports, online, setOnline, addReport, syncReports, setRoadStatus } = store;

  const [form, setForm] = useState({
    reporterType: reporterTypes[0]!,
    type: incidentTypes[0]!,
    locationId: villageViews[0]?.village.id ?? "V-01",
    severity: "ORANGE" as Severity,
    description: "",
    hasImage: false,
  });

  const pending = reports.filter((r) => r.syncStatus !== "SYNCED").length;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const view = villageViews.find((v) => v.village.id === form.locationId) ?? villageViews[0];
    if (!view) return;
    const village = view;
    const locationId = village.village.id;
    const created = addReport({
      reporterType: form.reporterType,
      type: form.type,
      locationId: form.locationId,
      location: village.village.name,
      severity: form.severity,
      description: form.description.trim() || `${form.type} reported at ${village.village.name}.`,
      hasImage: form.hasImage,
    });
    toast.success(`Report ${created.id} saved`, {
      description: online
        ? "Synced to the local demo database; risk and connectivity recomputed."
        : "Offline captured — stored locally, will sync when back online.",
    });
    setForm((f) => ({ ...f, description: "", hasImage: false }));
  };

  const actions = villageViews
    .filter((v) => v.observation.severity !== "BLUE" || v.connectivity.status !== "CONNECTED")
    .sort((a, b) => b.observation.riskScore - a.observation.riskScore)
    .slice(0, 6);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-wide">Field Operations</h2>
          <p className="text-[11px] text-muted-foreground">
            L0 community sentinel reporting, road control and recommended response
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setOnline(!online);
              toast(online ? "Switched to offline mode" : "Back online");
            }}
            className="inline-flex items-center gap-1 border border-border px-2 py-1 text-[11px] hover:bg-surface-2"
          >
            <CloudOff className="size-3" /> {online ? "Simulate offline" : "Go online"}
          </button>
          <button
            disabled={!online || pending === 0}
            onClick={() => {
              const n = syncReports();
              toast.success(`${n} report(s) synced`);
            }}
            className="border border-ok/50 px-2 py-1 text-[11px] text-ok disabled:opacity-40 hover:enabled:bg-ok/10"
          >
            Sync {pending > 0 ? `(${pending})` : ""}
          </button>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <Panel title="Submit field / citizen report" subtitle="Offline-first capture — stored in the local demo database">
          <form onSubmit={submit} className="space-y-2 text-[12px]">
            <Field label="Reporter type">
              <select
                value={form.reporterType}
                onChange={(e) => setForm({ ...form, reporterType: e.target.value as CitizenReport["reporterType"] })}
                className="w-full border border-input bg-surface-2 px-2 py-1"
              >
                {reporterTypes.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </Field>
            <Field label="Location">
              <select
                value={form.locationId}
                onChange={(e) => setForm({ ...form, locationId: e.target.value })}
                className="w-full border border-input bg-surface-2 px-2 py-1"
              >
                {villageViews.map((v) => (
                  <option key={v.village.id} value={v.village.id}>
                    {v.village.name} — {v.village.district}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Incident type">
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as CitizenReport["type"] })}
                className="w-full border border-input bg-surface-2 px-2 py-1"
              >
                {incidentTypes.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </Field>
            <Field label="Severity">
              <div className="flex gap-1.5">
                {severities.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => setForm({ ...form, severity: s })}
                    className={`num border px-2 py-1 text-[11px] ${form.severity === s ? "border-sev-orange text-sev-orange" : "border-border text-muted-foreground"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Description">
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                rows={3}
                placeholder="What is observed on the ground?"
                className="w-full border border-input bg-surface-2 px-2 py-1"
              />
            </Field>
            <label className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <input
                type="checkbox"
                checked={form.hasImage}
                onChange={(e) => setForm({ ...form, hasImage: e.target.checked })}
              />
              <ImagePlus className="size-3" /> Attach photo (placeholder — no file upload in this prototype)
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1 border border-sev-orange bg-sev-orange/15 px-3 py-1.5 text-[12px] font-semibold text-sev-orange hover:bg-sev-orange/25"
            >
              <Send className="size-3" /> Submit report
            </button>
            <p className="label-xs">
              A RED road-blockage report closes that village's road segment and re-runs the reachability check.
            </p>
          </form>
        </Panel>

        <div className="space-y-3">
          <Panel title="Road control" subtitle="Changing a status re-runs the graph reachability search" bodyClassName="p-2 max-h-80 overflow-y-auto">
            <table className="w-full text-[11px]">
              <tbody>
                {roads.map((r) => (
                  <tr key={r.id} className="border-b border-border/60 last:border-0">
                    <td className="num py-1 font-medium">{r.id}</td>
                    <td className="py-1">{r.name}</td>
                    <td className="py-1">
                      <StatusPill tone={r.status === "BLOCKED" ? "bad" : r.status === "AT_RISK" ? "warn" : "ok"}>
                        {r.status.replace("_", " ")}
                      </StatusPill>
                    </td>
                    <td className="py-1 text-right">
                      <select
                        value={r.status}
                        onChange={(e) => {
                          setRoadStatus(r.id, e.target.value as RoadStatus);
                          toast.success(`${r.id} → ${e.target.value.replace("_", " ")}`, {
                            description: "Village connectivity recomputed.",
                          });
                        }}
                        className="border border-input bg-surface-2 px-1 py-0.5 text-[11px]"
                      >
                        <option value="OPEN">OPEN</option>
                        <option value="AT_RISK">AT RISK</option>
                        <option value="BLOCKED">BLOCKED</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel title="Recommended response actions" bodyClassName="space-y-2 p-2">
            {actions.map((v) => (
              <div key={v.village.id} className="panel bg-surface-2/40 p-2 text-[12px]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{v.village.name}</span>
                  <SeverityBadge severity={v.observation.severity} />
                  {v.connectivity.status !== "CONNECTED" && (
                    <StatusPill tone={v.connectivity.status === "ISOLATED" ? "bad" : "warn"}>
                      {v.connectivity.status.replace("_", " ")}
                    </StatusPill>
                  )}
                </div>
                <ul className="mt-1 list-disc pl-4 text-[11px] text-muted-foreground">
                  <li>{v.observation.recommendedAction}</li>
                  {v.connectivity.status === "ISOLATED" && (
                    <li className="text-sev-red">
                      Establish emergency communication and air/foot access — {v.connectivity.reason}
                    </li>
                  )}
                  {v.observation.landslideSeverity !== "BLUE" && <li>Inspect slope and cut-slope drainage.</li>}
                  {v.observation.floodSeverity !== "BLUE" && <li>Warn riverside households; monitor gauge.</li>}
                  <li>Pre-position response team at the nearest block headquarters.</li>
                </ul>
              </div>
            ))}
          </Panel>
        </div>
      </div>

      <Panel
        title={`Report log (${reports.length})`}
        right={<SourceTag>Local demo database</SourceTag>}
        bodyClassName="p-2 max-h-96 overflow-y-auto"
      >
        <table className="w-full text-[11px]">
          <thead>
            <tr className="label-xs text-left">
              <th className="py-1">ID</th>
              <th>Type</th>
              <th>Location</th>
              <th>Reporter</th>
              <th>Severity</th>
              <th>Description</th>
              <th>Sync</th>
              <th>When</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.id} className="border-b border-border/60 align-top last:border-0">
                <td className="num py-1">{r.id}</td>
                <td className="py-1">{r.type}</td>
                <td className="py-1">{r.location}</td>
                <td className="py-1 text-muted-foreground">{r.reporterType}</td>
                <td className="py-1">
                  <SeverityBadge severity={r.severity} />
                </td>
                <td className="py-1 text-muted-foreground">{r.description}</td>
                <td className="py-1">
                  <StatusPill tone={r.syncStatus === "SYNCED" ? "ok" : "warn"}>
                    {r.syncStatus.replace("_", " ")}
                  </StatusPill>
                </td>
                <td className="num py-1">{formatAgo(r.timestamp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label-xs">{label}</span>
      <div className="mt-0.5">{children}</div>
    </label>
  );
}
