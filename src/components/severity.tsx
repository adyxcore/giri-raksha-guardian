import { AlertTriangle, CheckCircle2, CircleAlert, ShieldAlert } from "lucide-react";
import type { Severity } from "@/types";
import { cn } from "@/lib/utils";

export const sevText: Record<Severity, string> = {
  BLUE: "text-sev-blue",
  YELLOW: "text-sev-yellow",
  ORANGE: "text-sev-orange",
  RED: "text-sev-red",
};
export const sevBg: Record<Severity, string> = {
  BLUE: "bg-sev-blue/15 border-sev-blue/50",
  YELLOW: "bg-sev-yellow/15 border-sev-yellow/50",
  ORANGE: "bg-sev-orange/15 border-sev-orange/50",
  RED: "bg-sev-red/20 border-sev-red/60",
};
export const sevHex: Record<Severity, string> = {
  BLUE: "#4d8fe0",
  YELLOW: "#e0b526",
  ORANGE: "#e8863a",
  RED: "#d63b30",
};
export const sevWord: Record<Severity, string> = {
  BLUE: "NORMAL",
  YELLOW: "WATCH",
  ORANGE: "HIGH",
  RED: "CRITICAL",
};

const icons: Record<Severity, typeof AlertTriangle> = {
  BLUE: CheckCircle2,
  YELLOW: CircleAlert,
  ORANGE: AlertTriangle,
  RED: ShieldAlert,
};

export function SeverityBadge({
  severity,
  label,
  className,
}: {
  severity: Severity;
  label?: string;
  className?: string;
}) {
  const Icon = icons[severity];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 border px-1.5 py-0.5 num text-[10px] font-semibold tracking-wider",
        sevBg[severity],
        sevText[severity],
        className,
      )}
    >
      <Icon className="size-3" aria-hidden />
      {label ?? sevWord[severity]}
    </span>
  );
}

export function StatusPill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: "neutral" | "ok" | "warn" | "bad";
  className?: string;
}) {
  const tones = {
    neutral: "bg-muted text-muted-foreground border-border",
    ok: "bg-ok/15 text-ok border-ok/40",
    warn: "bg-sev-orange/15 text-sev-orange border-sev-orange/40",
    bad: "bg-sev-red/15 text-sev-red border-sev-red/40",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 border px-1.5 py-0.5 num text-[10px] tracking-wider uppercase",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SourceTag({ children }: { children: React.ReactNode }) {
  return (
    <span className="label-xs inline-flex items-center gap-1 border border-dashed border-border px-1.5 py-0.5">
      {children}
    </span>
  );
}
