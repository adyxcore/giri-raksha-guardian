import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  BrainCircuit,
  FileText,
  LayoutDashboard,
  Map as MapIcon,
  Radio,
  Settings,
  Siren,
  TriangleAlert,
  Wifi,
  WifiOff,
} from "lucide-react";
import type { ReactNode } from "react";
import { useStore } from "@/store/appStore";
import { ScenarioBar } from "@/components/ScenarioBar";
import { cn } from "@/lib/utils";

const nav = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/risk-map", label: "Risk Map", icon: MapIcon },
  { to: "/alerts", label: "Alerts", icon: Siren },
  { to: "/incidents", label: "Incidents", icon: TriangleAlert },
  { to: "/field-operations", label: "Field Operations", icon: Radio },
  { to: "/ai-insights", label: "AI Insights", icon: BrainCircuit },
  { to: "/reports", label: "Reports", icon: FileText },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const { kpis, online } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
          <div className="flex items-center gap-3">
            <div className="grid size-9 place-items-center border border-sev-orange/60 bg-sev-orange/15">
              <Activity className="size-5 text-sev-orange" aria-hidden />
            </div>
            <div>
              <h1 className="text-xl leading-none font-bold tracking-widest">GIRI-RAKSHA</h1>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                AI-Based Early Warning &amp; Landslide Risk Monitoring · North Eastern Region
              </p>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="label-xs border border-dashed border-sev-yellow/50 px-2 py-1 text-sev-yellow">
              SIH prototype · No-login demonstration mode
            </span>
            <span
              className={cn(
                "num inline-flex items-center gap-1 border px-2 py-1 text-[10px] tracking-wider uppercase",
                online ? "border-ok/40 bg-ok/10 text-ok" : "border-sev-orange/40 bg-sev-orange/10 text-sev-orange",
              )}
            >
              {online ? <Wifi className="size-3" /> : <WifiOff className="size-3" />}
              {online ? "Online" : "Offline mode"}
            </span>
            <div className="border-l border-border pl-3">
              <div className="text-xs font-semibold">Aditi Chhetri</div>
              <div className="text-[10px] text-muted-foreground">
                District Control Room Operator · simulated identity, not authenticated
              </div>
            </div>
          </div>
        </div>
        <ScenarioBar />
      </header>

      <div className="flex">
        <nav className="sticky top-[104px] hidden h-[calc(100vh-104px)] w-52 shrink-0 flex-col gap-0.5 border-r border-border bg-surface p-2 lg:flex">
          {nav.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex items-center gap-2 px-2.5 py-2 text-[13px] transition-colors",
                  active
                    ? "border-l-2 border-sev-orange bg-surface-2 font-semibold text-foreground"
                    : "border-l-2 border-transparent text-muted-foreground hover:bg-surface-2 hover:text-foreground",
                )}
              >
                <item.icon className="size-4" aria-hidden />
                {item.label}
                {item.label === "Alerts" && kpis.activeAlerts > 0 && (
                  <span className="num ml-auto bg-sev-red/20 px-1.5 text-[10px] text-sev-red">
                    {kpis.activeAlerts}
                  </span>
                )}
              </Link>
            );
          })}
          <div className="mt-auto space-y-1 border-t border-border p-2 text-[10px] text-muted-foreground">
            <p>Demo data · Historical OGD references + simulated live feeds</p>
            <p>Prototype risk engine · no live government integration</p>
          </div>
        </nav>

        <nav className="flex w-full gap-1 overflow-x-auto border-b border-border bg-surface px-2 py-1 lg:hidden">
          {nav.map((item) => {
            const active = item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "shrink-0 px-2 py-1 text-xs whitespace-nowrap",
                  active ? "bg-surface-2 font-semibold text-sev-orange" : "text-muted-foreground",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="min-w-0 flex-1 p-3 lg:p-4">{children}</main>
      </div>
    </div>
  );
}
