import { cn } from "@/lib/utils";

interface ProgressProps {
  value: number;
  className?: string;
  indicatorClassName?: string;
}

export function Progress({ value, className, indicatorClassName }: ProgressProps) {
  const safe = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("relative h-2.5 w-full overflow-hidden rounded-full bg-slate-800/80", className)}>
      <div
        className={cn("h-full rounded-full bg-cyan-300 transition-all", indicatorClassName)}
        style={{ width: safe + "%" }}
      />
    </div>
  );
}
