import { averageCarRatio, type RatioScale, ratioPosition } from "@/lib/make/makePage";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type RatioScaleLabelsProps = {
  scale: RatioScale;
  className?: string;
};

export function RatioScaleLabels({ scale, className }: RatioScaleLabelsProps) {
  const texts = strings.makePage;
  const averageCarLeft = ratioPosition(averageCarRatio, scale);
  return (
    <div className={className}>
      <div className="relative h-5">
        <span
          className="absolute -translate-x-full pr-3 whitespace-nowrap"
          style={{ left: averageCarLeft }}
        >
          {texts.lessOften}
        </span>
        <span className="absolute pl-3 whitespace-nowrap" style={{ left: averageCarLeft }}>
          {texts.moreOften}
        </span>
      </div>
      <div className="relative h-4 tabular-nums">
        {scale.ticks.map((tick) => (
          <TickLabel key={tick} tick={tick} scale={scale} />
        ))}
      </div>
    </div>
  );
}

function TickLabel({ tick, scale }: { tick: number; scale: RatioScale }) {
  const isFirst = tick === 0;
  const isLast = tick === scale.end;
  const isAverageCar = tick === averageCarRatio;
  const text = isAverageCar ? strings.makePage.averageCar : strings.makePage.times(tick);
  const left = ratioPosition(tick, scale);
  return (
    <span
      className={cn(
        "absolute -translate-x-1/2 whitespace-nowrap",
        isFirst && "translate-x-0",
        isLast && "-translate-x-full",
        isAverageCar && "font-medium text-ink",
      )}
      style={{ left }}
    >
      {isFirst ? "0" : text}
    </span>
  );
}
