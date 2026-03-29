import * as React from "react";
import { cn } from "@/lib/utils";

export function Badge({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border border-cyan-300/40 bg-cyan-400/10 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide text-cyan-100",
        className
      )}
      {...props}
    />
  );
}
