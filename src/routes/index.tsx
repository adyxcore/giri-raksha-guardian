import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import {
  Area,
  ComposedChart,
  CartesianGrid,
  Line,
  ResponsiveContainer,
  Tooltip as RTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Siren, MapPin, Mountain, Route as RouteIcon, Unplug, Radio } from "lucide-react";
import { Panel } from "@/components/Panel";
import { RiskMap, MapLegend } from "@/components/map/RiskMap";
import { SeverityBadge, SourceTag, StatusPill, sevText } from "@/components/severity";
import { VillageDetail } from "@/components/VillageDetail";
import { useStore } from "@/store/appStore";
import { severityRank } from "@/engine/risk";
import { formatAgo } from "@/lib/format";
import { getScenario } from "@/engine/scenarios";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — Giri-Raksha District Control Room" },
      {
        name: "description",
        content:
          "Live operational overview of landslide and flash-flood risk, alerts, roads and village connectivity for the pilot district.",
      },
      { property: "og:title", content: "Overview — Giri-Raksha District Control Room" },
      {
        property: "og:description",
        content: "Risk KPIs, GIS map, alerts and village isolation status in one control-room view.",
      },
    ],
  }),
  component: Overview,
});

function Overview() {
  const store = useStore();
  const { kpis, villageViews, alertsAll, sensors, trend, scenario } = store;
  const [selected, setSelected] = useState<string | null>(null);
  const sc = getScenario(scenario);

  const criticalAlerts = alertsAll.filter((a) => a.status !== "RESOLVED").slice(0, 6);
  const priority = [...villageViews]
    .map((v) => ({
      v,
      score:
        v.observation.riskScore +
        (v.connectivity.status === "ISOLATED" ? 40 : v.connectivity.status === "AT_RISK" ? 12 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

  const kpiCards = [
    { label: "Active Alerts", value: kpis.activeAlerts, icon: Siren, tone: kpis.activeAlerts > 3 ? "RED" : "ORANGE" },
    { label: "Critical Zones", value: kpis.criticalZones, icon: Mountain, tone: kpis.criticalZones > 0 ? "RED" : "BLUE" },
    { label: "Villages At Risk", value: kpis.villagesAtRisk, icon: MapPin, tone: kpis.villagesAtRisk > 2 ? "ORANGE" : "YELLOW" },
    { label: "Roads At Risk", value: kpis.roadsAtRisk, icon: RouteIcon, tone: kpis.roadsAtRisk > 2 ? "ORANGE" : "YELLOW" },
    { label: "Isolated Villages", value: kpis.isolatedVillages, icon: Unplug, tone: kpis.isolatedVillages > 0 ? "RED" : "BLUE" },
    { label: "Active Sensors", value: `${kpis.activeSensors}/${kpis.totalSensors}`, icon: Radio, tone: "BLUE" },
  ] as const;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-wide">District Operations Overview</h2>
          <p className="text-[11px] text-muted-foreground">
            Pilot district: East Khasi Hills, Meghalaya · active state:{" "}
            <span className="text-sev-orange">{sc ? sc.name : "Live baseline feed (simulated)"}</span>
            {sc && ` — ${sc.description}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <SourceTag>Simulated sensor feed</SourceTag>
          <SourceTag>Demo road network (OSM)</SourceTag>
          <SourceTag>Prototype risk engine</SourceTag>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((k) => (
          <div key={k.label} className="panel p-3">
            <div className="label-xs flex items-center gap-1">
              <k.icon className="size-3" /> {k.label}
            </div>
            <div className={`num mt-1 text-3xl font-bold ${sevText[k.tone]}`}>{k.value}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Panel
          title="A · Live Risk Map"
          subtitle="Click a village marker or road segment for details"
          right={<SourceTag>OpenStreetMap basemap</SourceTag>}
          bodyClassName="p-0"
        >
          <div className="h-[420px] w-full">
            <RiskMap onSelectVillage={setSelected} selectedVillage={selected} />
          </div>
          <div className="border-t border-border p-2">
            <MapLegend />
          </div>
        </Panel>

        <Panel
          title="B · Active Alerts"
          subtitle={`${kpis.activeAlerts} active · ${alertsAll.length} total in queue`}
          right={
            <Link to="/alerts" className="label-xs text-sev-orange hover:underline">
              Open queue
            </Link>
          }
          bodyClassName="space-y-2 p-2 max-h-[470px] overflow-y-auto"
        >
          {criticalAlerts.map((a) => (
            <div key={a.id} className="panel bg-surface-2/40 p-2">
              <div className="flex items-center justify-between gap-2">
                <span className="num text-[11px] font-semibold">{a.id}</span>
                <SeverityBadge severity={a.severity} />
              </div>
              <div className="mt-1 text-[12px] font-medium">{a.location}</div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">{a.trigger}</p>
              <div className="mt-1 flex items-center justify-between">
                <StatusPill tone={a.status === "ACTIVE" ? "bad" : a.status === "ACKNOWLEDGED" ? "warn" : "ok"}>
                  {a.status}
                </StatusPill>
                <span className="num text-[10px] text-muted-foreground">{formatAgo(a.timestamp)}</span>
              </div>
            </div>
          ))}
        </Panel>
      </div>

      {selected && (
        <Panel
          title={`Zone detail · ${store.byVillage[selected]?.village.name ?? ""}`}
          right={
            <button onClick={() => setSelected(null)} className="label-xs hover:text-foreground">
              Close
            </button>
          }
        >
          <VillageDetail villageId={selected} />
        </Panel>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel title="C · Rainfall & Risk Trend (24 h)" subtitle="Synthetic district aggregate">
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={trend} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4d8fe0" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="#4d8fe0" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#ffffff12" />
                <XAxis dataKey="t" tick={{ fontSize: 10, fill: "#9aa6b8" }} />
                <YAxis tick={{ fontSize: 10, fill: "#9aa6b8" }} />
                <RTooltip
                  contentStyle={{ background: "#2a3244", border: "1px solid #3b465c", fontSize: 11 }}
                />
                <Area
                  type="monotone"
                  dataKey="rainfall"
                  name="Rainfall mm"
                  stroke="#4d8fe0"
                  fill="url(#g1)"
                />
                <Line type="monotone" dataKey="risk" name="Mean risk" stroke="#e8863a" dot={false} strokeWidth={2} isAnimationActive={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          title="D · Sensor Health"
          subtitle="SIMULATED SENSOR FEED — L2 instrumented sites"
          right={
            <span className="num text-[11px] text-muted-foreground">
              {kpis.activeSensors}/{kpis.totalSensors} reporting
            </span>
          }
          bodyClassName="p-2 max-h-52 overflow-y-auto"
        >
          <table className="w-full text-[11px]">
            <tbody>
              {sensors.map((s) => (
                <tr key={s.id} className="border-b border-border/60 last:border-0">
                  <td className="num py-1 font-medium">{s.id}</td>
                  <td className="py-1 text-muted-foreground">{s.type}</td>
                  <td className="num py-1 text-right">
                    {s.value ?? "—"} {s.unit}
                  </td>
                  <td className="py-1 pl-2 text-right">
                    <StatusPill
                      tone={
                        s.status === "CRITICAL" ? "bad" : s.status === "ELEVATED" ? "warn" : s.status === "NORMAL" ? "ok" : "neutral"
                      }
                    >
                      {s.status}
                    </StatusPill>
                  </td>
                  <td className="num py-1 pl-2 text-right text-muted-foreground">{formatAgo(s.lastUpdated)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <Panel
          title="E · Village Isolation"
          subtitle="Computed by graph reachability to district HQ / hospital"
          right={
            <Link to="/field-operations" className="label-xs text-sev-orange hover:underline">
              Road control
            </Link>
          }
          bodyClassName="p-2 max-h-72 overflow-y-auto"
        >
          <table className="w-full text-[11px]">
            <thead>
              <tr className="label-xs text-left">
                <th className="py-1">Village</th>
                <th>Status</th>
                <th>Route / reason</th>
              </tr>
            </thead>
            <tbody>
              {[...villageViews]
                .sort(
                  (a, b) =>
                    (b.connectivity.status === "ISOLATED" ? 2 : b.connectivity.status === "AT_RISK" ? 1 : 0) -
                    (a.connectivity.status === "ISOLATED" ? 2 : a.connectivity.status === "AT_RISK" ? 1 : 0),
                )
                .map(({ village, connectivity }) => (
                  <tr key={village.id} className="border-b border-border/60 last:border-0 align-top">
                    <td className="py-1 font-medium">{village.name}</td>
                    <td className="py-1">
                      <StatusPill
                        tone={
                          connectivity.status === "ISOLATED" ? "bad" : connectivity.status === "AT_RISK" ? "warn" : "ok"
                        }
                      >
                        {connectivity.status.replace("_", " ")}
                      </StatusPill>
                    </td>
                    <td className="py-1 pl-2 text-muted-foreground">{connectivity.reason}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Panel>

        <Panel title="F · Response Priority" subtitle="Ranked by risk score + connectivity penalty" bodyClassName="p-2">
          <ol className="space-y-2">
            {priority.map(({ v, score }, i) => (
              <li key={v.village.id} className="panel flex items-center gap-3 bg-surface-2/40 p-2">
                <span className="num text-lg font-bold text-muted-foreground">{i + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-semibold">{v.village.name}</span>
                    <SeverityBadge severity={v.observation.severity} />
                    {v.connectivity.status !== "CONNECTED" && (
                      <StatusPill tone={v.connectivity.status === "ISOLATED" ? "bad" : "warn"}>
                        {v.connectivity.status.replace("_", " ")}
                      </StatusPill>
                    )}
                  </div>
                  <p className="truncate text-[11px] text-muted-foreground">{v.observation.recommendedAction}</p>
                </div>
                <span className="num text-sm font-semibold">{Math.round(score)}</span>
              </li>
            ))}
          </ol>
          <p className="label-xs mt-2">
            Priority index = weighted risk score + isolation penalty · prototype heuristic
          </p>
        </Panel>
      </div>

      <p className="label-xs">
        Severity scale: BLUE 0–24 normal · YELLOW 25–49 watch · ORANGE 50–74 high · RED 75–100 critical.
        Ranking respects {severityRank.RED + 1} severity bands.
      </p>
    </div>
  );
}
