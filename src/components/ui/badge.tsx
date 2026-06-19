import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import type { RiskLevel } from "../../types";

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700",
        className,
      )}
      {...props}
    />
  );
}

export function RiskBadge({ level }: { level: RiskLevel }) {
  const styles = {
    Low: "border-emerald-200 bg-emerald-50 text-emerald-700",
    Medium: "border-amber-200 bg-amber-50 text-amber-700",
    High: "border-orange-200 bg-orange-50 text-orange-700",
    Critical: "border-red-200 bg-red-50 text-red-700",
  };
  return <Badge className={styles[level]}>{level}</Badge>;
}

export function StatusBadge({ children }: { children: string }) {
  const normalized = children.toLowerCase();
  const style =
    normalized.includes("signed") || normalized.includes("approved") || normalized.includes("closed")
      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
      : normalized.includes("waiting") || normalized.includes("pending") || normalized.includes("sent")
        ? "border-amber-200 bg-amber-50 text-amber-700"
        : normalized.includes("rejected") || normalized.includes("escalated")
          ? "border-red-200 bg-red-50 text-red-700"
          : "border-sky-200 bg-sky-50 text-sky-700";
  return <Badge className={style}>{children}</Badge>;
}
