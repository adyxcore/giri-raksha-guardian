import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Panel } from "@/components/Panel";
import { RiskMap, MapLegend } from "@/components/map/RiskMap";
import { VillageDetail } from "@/components/VillageDetail";
import { SeverityBadge, SourceTag, StatusPill } from "@/components/severity";
import { useStore } from "@/store/appStore";
import { formatAgo } from "@/lib/format";
import { toast } from "sonner";

export const Route = createFileRoute("/risk-map")({
  head: () => ({
    meta: [
      { title: "GIS Risk Map — Giri-Raksha" },
      {
        name: "description",
        content:
          "Interactive risk map of villages, roads, sensors and citizen reports with per-zone risk explanation.",
      },
      { property: "og:title", content: "GIS Risk Map — Giri-Raksha" },
      {
        property: "og:description",
        content: "Villages, roads, sensors and risk zones on an interactive OpenStreetMap layer.",
      },
    ],
  }),
  component: RiskMapPage,
});

function RiskMapPage() {
  const store = useStore();
  const [selected, setSelected] = useState<string | null>("V-03");
  const [road, setRoad] = useState<string | null>(null);
  const [showSensors, setShowSensors] = useState(true);
  const [showReports, setShowReports] = useState(true);
  const roadObj = store.roads.find((r) => r.id === road);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold tracking-wide">GIS Risk Map</h2>
          <p className="text-[11px] text-muted-foreground">
            Villages, road graph, lifeline nodes, instrumented sites and field reports
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="label-xs flex items-center gap-1">
            <input type="checkbox" checked={showSensors} onChange={(e) => setShowSensors(e.target.checked)} />
            Sensors
          </label>
          <label className="label-xs flex items-center gap-1">
            <input type="checkbox" checked={showReports} onChange={(e) => setShowReports(e.target.checked)} />
            Reports
          </label>
          <SourceTag>OpenStreetMap · demo network</SourceTag>
        </div>
      </div>

      <div className="grid gap-3 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel bodyClassName="p-0">
          <div className="h-[560px] w-full">
            <RiskMap
              onSelectVillage={(id) => {
                setSelected(id);
                setRoad(null);
              }}
              onSelectRoad={(id) => setRoad(id)}
              selectedVillage={selected}
              showSensors={showSensors}
              showReports={showReports}
            />
          </div>
          <div className="border-t border-border p-2">
            <MapLegend />
          </div>
        </Panel>

        <div className="space-y-3">
          {roadObj && (
            <Panel
              title={`Road ${roadObj.id}`}
              right={
                <button onClick={() => setRoad(null)} className="label-xs hover:text-foreground">
                  Close
                </button>
              }
            >
              <div className="space-y-2 text-[12px]">
                <div className="font-medium">{roadObj.name}</div>
                <div className="flex flex-wrap gap-2">
                  <StatusPill tone={roadObj.status === "BLOCKED" ? "bad" : roadObj.status === "AT_RISK" ? "warn" : "ok"}>
                    {roadObj.status.replace("_", " ")}
                  </StatusPill>
                  <SeverityBadge severity={roadObj.riskLevel} />
                  <span className="num text-muted-foreground">{roadObj.lengthKm} km</span>
                </div>
                {roadObj.note && <p className="text-muted-foreground">{roadObj.note}</p>}
                <p className="num text-[10px] text-muted-foreground">
                  Updated {formatAgo(roadObj.lastUpdated)}
                </p>
                <div className="flex flex-wrap gap-2">
                  {(["OPEN", "AT_RISK", "BLOCKED"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        store.setRoadStatus(roadObj.id, s);
                        toast.success(`${roadObj.id} set to ${s.replace("_", " ")}`, {
                          description: "Reachability recomputed for all villages.",
                        });
                      }}
                      className="border border-border px-2 py-1 text-[11px] hover:bg-surface-2"
                    >
                      Set {s.replace("_", " ")}
                    </button>
                  ))}
                </div>
              </div>
            </Panel>
          )}

          <Panel title={selected ? "Zone detail" : "Select a zone"} bodyClassName="max-h-[700px] overflow-y-auto">
            {selected ? (
              <VillageDetail villageId={selected} />
            ) : (
              <p className="text-[12px] text-muted-foreground">
                Click any village marker on the map to open its risk breakdown.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
