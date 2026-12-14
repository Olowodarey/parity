import { Card } from "@/components/shared/card";
import { formatCompactUsd } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Overview } from "@/lib/types";

function Tile({
  label,
  value,
  valueClass,
}: {
  label: string;
  value: React.ReactNode;
  valueClass?: string;
}) {
  return (
    <Card className="p-5">
      <div className="text-sm text-muted">{label}</div>
      <div className={cn("nums mt-2 text-2xl font-semibold tracking-tight text-ink", valueClass)}>
        {value}
      </div>
    </Card>
  );
}

export function OverviewStats({ overview }: { overview: Overview }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <Tile label="Supported assets" value={overview.assetsCount} />
      <Tile
        label="Cross-chain gaps"
        value={overview.crossChainGapCount}
        valueClass={overview.crossChainGapCount > 0 ? "text-accent" : "text-ink"}
      />
      <Tile label="Pool liquidity" value={formatCompactUsd(overview.totalLiquidityUsd)} />
      <Tile label="24h volume" value={formatCompactUsd(overview.totalVolume24hUsd)} />
    </div>
  );
}
