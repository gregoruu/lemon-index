import { Line, LineChart, YAxis } from "recharts";
import type { SparklinePoint } from "@/lib/modelSearch";

export function ResultSparkline({ ageBands, highest }: { ageBands: SparklinePoint[]; highest: number }) {
  const domain = [0, highest];
  return (
    <LineChart
      width={88}
      height={30}
      data={ageBands}
      margin={{ top: 3, right: 3, bottom: 3, left: 3 }}
      aria-hidden="true"
      className="shrink-0"
    >
      <YAxis hide domain={domain} />
      <Line
        type="monotone"
        dataKey="averageFailureRate"
        stroke="var(--color-chart-average)"
        strokeWidth={1.5}
        dot={false}
        isAnimationActive={false}
      />
      <Line
        type="monotone"
        dataKey="failureRate"
        stroke="var(--color-chart-model)"
        strokeWidth={2}
        dot={false}
        isAnimationActive={false}
      />
    </LineChart>
  );
}
