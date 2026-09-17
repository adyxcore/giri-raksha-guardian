import { RotateCcw, Play } from "lucide-react";
import { toast } from "sonner";
import { scenarios } from "@/engine/scenarios";
import { useStore } from "@/store/appStore";
import { cn } from "@/lib/utils";
import type { ScenarioId } from "@/types";

export function ScenarioBar() {
  const { scenario, setScenario, resetDemo, kpis } = useStore();

  const run = (id: ScenarioId, name: string) => {
    setScenario(id);
    toast.success(`Scenario applied: ${name}`, {
      description: "Sensors, risk scores, map, alerts and connectivity recomputed.",
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 border-t border-border bg-surface-2/60 px-4 py-1.5">
      <span className="label-xs flex items-center gap-1 pr-1">
        <Play className="size-3" /> Demo scenarios
      </span>
      <button
        onClick={() => run("LIVE", "Live baseline feed")}
        className={cn(
          "num border px-2 py-1 text-[11px] tracking-wide transition-colors",
          scenario === "LIVE"
            ? "border-sev-orange bg-sev-orange/15 text-sev-orange"
            : "border-border text-muted-foreground hover:bg-surface-2 hover:text-foreground",
        )}
      >
        LIVE BASELINE
      </button>
      {scenarios.map((s) => (
        <button
          key={s.id}
          title={`${s.description} — expected: ${s.expected}`}
          onClick={() => run(s.id, s.name)}
          className={cn(
            "num border px-2 py-1 text-[11px] tracking-wide transition-colors",
            scenario === s.id
              ? "border-sev-orange bg-sev-orange/15 text-sev-orange"
              : "border-border text-muted-foreground hover:bg-surface-2 hover:text-foreground",
          )}
        >
          {s.name.toUpperCase()}
        </button>
      ))}
      <span className="num ml-auto text-[11px] text-muted-foreground">
        {kpis.activeAlerts} active · {kpis.isolatedVillages} isolated
      </span>
      <button
        onClick={() => {
          resetDemo();
          toast("Demo state reset", { description: "Seed dataset restored." });
        }}
        className="inline-flex items-center gap-1 border border-border px-2 py-1 text-[11px] text-muted-foreground hover:text-foreground"
      >
        <RotateCcw className="size-3" /> Reset demo
      </button>
    </div>
  );
}
