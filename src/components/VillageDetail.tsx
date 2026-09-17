import { ArrowRight, Clock, Droplets, Gauge, Mountain, Waves } from "lucide-react";
import { SeverityBadge, StatusPill, sevText } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { landslideEngine, floodEngine } from "@/engine/risk";
import { scenarioSignals } from "@/engine/scenarios";
import { formatAgo } from "@/lib/format";

export function FactorBar({ label, value, weight }: { label: string; value: number; weight?: number }) {
  const color = value >= 75 ? "bg-sev-red" : value >= 50 ? "bg-sev-orange" : value >= 25 ? "bg-sev-yellow" : "bg-sev-blue";
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_90px_34px] items-center gap-2 text-[11px]">
      <span className="truncate text-muted-foreground">
        {label}
        {weight !== undefined && <span className="num ml-1 opacity-60">×{weight}</span>}
      </span>
      <span className="h-2 w-full bg-surface-2">
        <span className={`block h-2 ${color}`} style={{ width: `${value}%` }} />
      </span>
      <span className="num text-right">{value}</span>
    </div>
  );
}

export function VillageDetail({ villageId }: { villageId: string }) {
  const store = useStore();
  const view = store.byVillage[villageId];
  if (!view) return null;
  const { village: v, observation: o, connectivity: c, reports } = view;
  const signals = scenarioSignals(store.scenario, v);
  const yellowReports = reports.filter((r) => r.severity !== "BLUE").length;
  const ls = landslideEngine(signals, v.siteRisk, yellowReports);
  const fl = floodEngine(signals, v.catchmentRisk, yellowReports);
  const sensors = store.sensors.filter((s) => s.villageId === v.id);

  return (
    <div className="space-y-3 text-[12px]">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-lg leading-tight font-bold">{v.name}</h3>
          <p className="text-[11px] text-muted-foreground">
            {v.district}, {v.state} · pop. {v.population.toLocaleString("en-IN")} · {v.terrain}
          </p>
          <p className="num mt-0.5 text-[10px] text-muted-foreground">
            {v.latitude.toFixed(4)}°N, {v.longitude.toFixed(4)}°E
          </p>
        </div>
        <div className="text-right">
          <SeverityBadge severity={o.severity} />
          <div className={`num mt-1 text-2xl font-bold ${sevText[o.severity]}`}>{o.riskScore}</div>
          <div className="label-xs">risk score /100</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Metric icon={Droplets} label="Rainfall" value={`${o.rainfall} mm/24h`} sub={`${signals.rainfallDurationHrs} h continuous`} />
        <Metric icon={Gauge} label="Soil moisture" value={`${o.soilMoisture}%`} sub="volumetric" />
        <Metric icon={Mountain} label="Displacement" value={`${o.groundMovement} mm/24h`} sub="GNSS / tilt" />
        <Metric icon={Waves} label="Water level" value={`${o.waterLevel} m`} sub={`rise ${o.waterRiseRate} cm/hr`} />
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="panel p-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="label-xs">Landslide engine</span>
            <SeverityBadge severity={ls.severity} label={`${ls.score}`} />
          </div>
          <div className="space-y-1">
            {ls.factors.map((f) => (
              <FactorBar key={f.label} {...f} />
            ))}
          </div>
        </div>
        <div className="panel p-2">
          <div className="mb-1 flex items-center justify-between">
            <span className="label-xs">Flash-flood engine</span>
            <SeverityBadge severity={fl.severity} label={`${fl.score}`} />
          </div>
          <div className="space-y-1">
            {fl.factors.map((f) => (
              <FactorBar key={f.label} {...f} />
            ))}
          </div>
        </div>
      </div>

      <div className="panel p-2">
        <span className="label-xs">System interpretation</span>
        <p className="mt-1">{o.interpretation}</p>
        <p className="mt-2">
          <span className="label-xs">Recommended action</span>
          <br />
          <span className="text-sev-orange">{o.recommendedAction}</span>
        </p>
      </div>

      <div className="panel p-2">
        <div className="flex items-center justify-between">
          <span className="label-xs">Connectivity</span>
          <StatusPill
            tone={c.status === "ISOLATED" ? "bad" : c.status === "AT_RISK" ? "warn" : "ok"}
          >
            {c.status.replace("_", " ")}
          </StatusPill>
        </div>
        <p className="mt-1 text-muted-foreground">{c.reason}</p>
        {c.routeVia.length > 0 && (
          <p className="num mt-1 flex items-center gap-1 text-[11px]">
            Route: {c.routeVia.join(" → ")} <ArrowRight className="size-3" />{" "}
            {store.nodes.find((n) => n.id === c.target)?.name}
          </p>
        )}
        <p className="mt-1 text-[11px] text-muted-foreground">
          Alternative routes detected: {c.alternativeRoutes || "None"}
        </p>
      </div>

      <div className="panel p-2">
        <span className="label-xs">Sensors at this location · simulated feed</span>
        <div className="mt-1 space-y-1">
          {sensors.length === 0 && <p className="text-muted-foreground">No instrumented site here (L2 not deployed).</p>}
          {sensors.map((s) => (
            <div key={s.id} className="num flex items-center justify-between text-[11px]">
              <span>
                {s.id} · {s.type}
              </span>
              <span>
                {s.value ?? "—"} {s.unit}
              </span>
              <StatusPill
                tone={s.status === "CRITICAL" ? "bad" : s.status === "ELEVATED" ? "warn" : s.status === "NORMAL" ? "ok" : "neutral"}
              >
                {s.status}
              </StatusPill>
            </div>
          ))}
        </div>
      </div>

      <div className="panel p-2">
        <span className="label-xs">Recent field reports ({reports.length})</span>
        <div className="mt-1 space-y-1">
          {reports.length === 0 && <p className="text-muted-foreground">No reports from this location.</p>}
          {reports.slice(0, 4).map((r) => (
            <div key={r.id} className="flex items-start gap-2 text-[11px]">
              <SeverityBadge severity={r.severity} label={r.type} />
              <span className="flex-1 text-muted-foreground">{r.description}</span>
              <span className="num shrink-0 text-muted-foreground">{formatAgo(r.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="num flex items-center gap-1 text-[10px] text-muted-foreground">
        <Clock className="size-3" /> Last updated {formatAgo(o.timestamp)} · simulated sensor feed + prototype
        risk engine
      </p>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof Droplets;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="panel p-2">
      <div className="label-xs flex items-center gap-1">
        <Icon className="size-3" /> {label}
      </div>
      <div className="num mt-0.5 text-base font-semibold">{value}</div>
      <div className="text-[10px] text-muted-foreground">{sub}</div>
    </div>
  );
}
