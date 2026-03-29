import { MODIFIER_META } from "@/lib/gameConfig";
import { ChaosModifierType } from "@/types/round";
import { Badge } from "@/components/ui/badge";

interface ChaosBadgeProps {
  modifier: ChaosModifierType;
  compact?: boolean;
}

export function ChaosBadge({ modifier, compact = false }: ChaosBadgeProps) {
  const meta = MODIFIER_META[modifier];

  return (
    <div className="rounded-lg border border-cyan-400/30 bg-cyan-500/10 px-3 py-2">
      <Badge className="mb-1 border-cyan-200/45 bg-cyan-300/10 text-cyan-100">Modifier: {meta.name}</Badge>
      {!compact ? (
        <>
          <p className="text-sm font-medium text-slate-100">{meta.description}</p>
          <p className="text-xs text-slate-300">{meta.flavor}</p>
        </>
      ) : (
        <p className="text-xs text-slate-200">{meta.description}</p>
      )}
    </div>
  );
}
