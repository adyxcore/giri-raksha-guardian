import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Panel } from "@/components/Panel";
import { SeverityBadge, StatusPill } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { formatAgo, formatTime } from "@/lib/format";

export const Route = createFileRoute("/incidents")({
  head: () => ({
    meta: [
      { title: "Incidents — Giri-Raksha" },
      {
        name: "description",
        content: "Active and resolved field incidents with response teams and action logs.",
      },
      { property: "og:title", content: "Incidents — Giri-Raksha" },
      { property: "og:description", content: "Track, dispatch and resolve disaster response incidents." },
    ],
  }),
  component: IncidentsPage,
});

function IncidentsPage() {
  const { incidents, resolveIncident, advanceIncident } = useStore();
  const active = incidents.filter((i) => i.status !== "RESOLVED");
  const history = incidents.filter((i) => i.status === "RESOLVED");

  return (
    <div className="space-y-3">
      <div>
        <h2 className="text-xl font-bold tracking-wide">Incident Register</h2>
        <p className="text-[11px] text-muted-foreground">
          {active.length} in the active queue · {history.length} in history
        </p>
      </div>

      <Panel title={`Active queue (${active.length})`} bodyClassName="space-y-2 p-2">
        {active.length === 0 && (
          <p className="p-4 text-center text-[12px] text-muted-foreground">Active queue is clear.</p>
        )}
        {active.map((i) => (
          <div key={i.id} className="panel bg-surface-2/40 p-3">
            <div className="flex flex-wrap items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="num text-[12px] font-bold">{i.id}</span>
                  <SeverityBadge severity={i.severity} />
                  <StatusPill tone={i.status === "OPEN" ? "warn" : "neutral"}>{i.status.replace("_", " ")}</StatusPill>
                  <span className="num text-[10px] text-muted-foreground">
                    Opened {formatTime(i.openedAt)} ({formatAgo(i.openedAt)})
                  </span>
                </div>
                <div className="mt-1 text-[13px] font-semibold">{i.title}</div>
                <p className="text-[11px] text-muted-foreground">
                  {i.location} · assigned to {i.assignedTeam}
                </p>
                <ul className="mt-2 space-y-0.5">
                  {i.log.map((l, idx) => (
                    <li key={idx} className="num text-[11px] text-muted-foreground">
                      {formatAgo(l.at)} — {l.text}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                <button
                  disabled={i.status !== "OPEN"}
                  onClick={() => {
                    advanceIncident(i.id);
                    toast.success(`${i.id} → IN PROGRESS`);
                  }}
                  className="border border-border px-2 py-1 text-[11px] disabled:opacity-40 hover:enabled:bg-surface-2"
                >
                  Dispatch team
                </button>
                <button
                  onClick={() => {
                    resolveIncident(i.id);
                    toast.success(`${i.id} resolved`, { description: "Moved out of the active queue, kept in history." });
                  }}
                  className="border border-ok/50 px-2 py-1 text-[11px] text-ok hover:bg-ok/10"
                >
                  Resolve
                </button>
              </div>
            </div>
          </div>
        ))}
      </Panel>

      <Panel title={`History (${history.length})`} bodyClassName="p-2">
        <table className="w-full text-[11px]">
          <thead>
            <tr className="label-xs text-left">
              <th className="py-1">ID</th>
              <th>Title</th>
              <th>Location</th>
              <th>Severity</th>
              <th>Resolved</th>
            </tr>
          </thead>
          <tbody>
            {history.map((i) => (
              <tr key={i.id} className="border-b border-border/60 last:border-0">
                <td className="num py-1">{i.id}</td>
                <td className="py-1">{i.title}</td>
                <td className="py-1">{i.location}</td>
                <td className="py-1">
                  <SeverityBadge severity={i.severity} />
                </td>
                <td className="num py-1">{i.resolvedAt ? formatAgo(i.resolvedAt) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
