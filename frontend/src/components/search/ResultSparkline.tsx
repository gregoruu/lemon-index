import { Line, LineChart, YAxis } from "recharts";
import type { SparklinePoint } from "@/lib/search/modelSearch";

export function ResultSparkline({ ageBands, highest }: { ageBands: SparklinePoint[]; highest: number }) {
  const domain = [0, highest];
  const onlyOneAgeBand = ageBands.length === 1;
  const averageDot = onlyOneAgeBand && { r: 1.5, fill: "var(--color-chart-average)", strokeWidth: 0 };
  const modelDot = onlyOneAgeBand && { r: 2, fill: "var(--color-chart-model)", strokeWidth: 0 };
  return (
    <LineChart
      width={88}
      height={30}
      data={ageBands}
      margin={{ top: 3, right: 3, bottom: 3, left: 3 }}
      aria-hidden="true"
      accessibilityLayer={false}
      className="shrink-0"
    >
      <YAxis hide domain={domain} />
      <Line
        type="monotone"
        dataKey="averageFailureRate"
        stroke="var(--color-chart-average)"
        strokeWidth={1.5}
        dot={averageDot}
        isAnimationActive={false}
      />
      <Line
        type="monotone"
        dataKey="failureRate"
        stroke="var(--color-chart-model)"
        strokeWidth={2}
        dot={modelDot}
        isAnimationActive={false}
      />
    </LineChart>
  );
}
