import type { HTMLAttributes } from "react";
import { cn } from "../../lib/utils";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-[20px] border border-slate-200/90 bg-white/95 shadow-card backdrop-blur-sm", className)} {...props} />;
}
