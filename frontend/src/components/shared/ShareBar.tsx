import { barPosition } from "@/lib/model/faultGroups";
import { cn } from "@/lib/utils";

type ShareBarProps = {
  share: number;
  averageShare: number;
  maximum: number;
  color?: string;
  className?: string;
  barClassName?: string;
};

export function ShareBar({
  share,
  averageShare,
  maximum,
  color = "var(--color-chart-model)",
  className,
  barClassName,
}: ShareBarProps) {
  const shareWidth = barPosition(share, maximum);
  const averageLeft = barPosition(averageShare, maximum);
  return (
    <div aria-hidden="true" className={cn("relative h-7", className)}>
      <span className="absolute inset-y-0 left-0 w-px bg-chart-axis" />
      <span
        className={cn("share-bar-fill absolute top-1/2 left-0 h-3 -translate-y-1/2 rounded-r", barClassName)}
        style={{ width: shareWidth, backgroundColor: color }}
      />
      <span
        className="absolute top-0 h-full w-0.5 -translate-x-1/2 bg-chart-average"
        style={{ left: averageLeft }}
      />
    </div>
  );
}
