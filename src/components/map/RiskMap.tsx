import { Suspense, lazy, useEffect, useState } from "react";

const LeafletMap = lazy(() => import("./LeafletMap"));

function MapFallback() {
  return (
    <div className="grid h-full w-full place-items-center bg-surface-2 text-xs text-muted-foreground">
      Loading GIS layer…
    </div>
  );
}

export function RiskMap(props: {
  onSelectVillage?: (id: string) => void;
  onSelectRoad?: (id: string) => void;
  selectedVillage?: string | null;
  showSensors?: boolean;
  showReports?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <MapFallback />;
  return (
    <Suspense fallback={<MapFallback />}>
      <LeafletMap {...props} />
    </Suspense>
  );
}

export function MapLegend() {
  const items = [
    { c: "#4d8fe0", l: "Normal" },
    { c: "#e0b526", l: "Watch" },
    { c: "#e8863a", l: "High" },
    { c: "#d63b30", l: "Critical" },
  ];
  return (
    <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
      {items.map((i) => (
        <span key={i.l} className="inline-flex items-center gap-1">
          <span className="size-2.5 rounded-full" style={{ background: i.c }} /> {i.l}
        </span>
      ))}
      <span className="inline-flex items-center gap-1">
        <span className="h-0.5 w-4 bg-sev-red" /> Blocked road
      </span>
      <span className="inline-flex items-center gap-1">
        <span className="size-2.5 rounded-full border border-dashed border-white" /> Isolated village
      </span>
    </div>
  );
}
