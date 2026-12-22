"use client";

import { MotionConfig, motion } from "motion/react";
import type { OverallComparison } from "@/lib/api/models";
import {
  averageCarRatio,
  intervalWidth,
  type RatioScale,
  ratioDescription,
  ratioPosition,
} from "@/lib/makePage";
import { cn } from "@/lib/utils";

type RatioPlotProps = {
  overall?: OverallComparison;
  index: number;
  scale: RatioScale;
  className?: string;
};

export function RatioPlot({ overall, index, scale, className }: RatioPlotProps) {
  return (
    <span className={cn("relative block", className)}>
      {scale.ticks.map((tick) => (
        <GridLine key={tick} tick={tick} scale={scale} />
      ))}
      {overall && <RatioDot overall={overall} index={index} scale={scale} />}
    </span>
  );
}

function GridLine({ tick, scale }: { tick: number; scale: RatioScale }) {
  const isAverageCar = tick === averageCarRatio;
  const left = ratioPosition(tick, scale);
  return (
    <span
      className={cn(
        "absolute inset-y-0 w-px -translate-x-1/2",
        isAverageCar ? "bg-neutral-400" : "bg-neutral-100",
      )}
      style={{ left }}
    />
  );
}

type RatioDotProps = {
  overall: OverallComparison;
  index: number;
  scale: RatioScale;
};

function RatioDot({ overall, index, scale }: RatioDotProps) {
  const description = ratioDescription(overall);
  const averageCarLeft = ratioPosition(averageCarRatio, scale);
  const ratioLeft = ratioPosition(overall.ratio, scale);
  const intervalLeft = ratioPosition(overall.lower, scale);
  const width = intervalWidth(overall, scale);
  const isCutOff = overall.upper > scale.end;
  const dotDelay = Math.min(index * 0.025, 0.4);
  const intervalDelay = dotDelay + 0.3;
  const movement = { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <MotionConfig reducedMotion="user">
      <span role="img" aria-label={description} className="absolute inset-0">
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...movement, delay: intervalDelay }}
          className={cn(
            "ratio-interval absolute top-1/2 h-1 -translate-y-1/2 rounded-full",
            isCutOff
              ? "bg-linear-to-r from-chart-model/25 from-60% to-transparent"
              : "bg-chart-model/25",
          )}
          style={{ left: intervalLeft, width }}
        />
        <motion.span
          initial={{ left: averageCarLeft }}
          animate={{ left: ratioLeft }}
          transition={{ ...movement, delay: dotDelay }}
          className="ratio-dot absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-chart-model"
        />
      </span>
    </MotionConfig>
  );
}
