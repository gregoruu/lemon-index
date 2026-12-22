import { isOpenEnded, type YearSpan } from "@/lib/registrationYears";
import { strings } from "@/strings";

type YearTickProps = {
  oldest: YearSpan;
  narrow: boolean;
  x?: number;
  y?: number;
  payload?: { value: number };
};

export function YearTick({ oldest, narrow, x = 0, y = 0, payload }: YearTickProps) {
  const year = payload?.value ?? 0;
  const coversOldestYears = isOpenEnded(oldest) && year <= oldest.to;
  const oldestText = narrow ? strings.registrationYears.upTo(oldest.to) : oldest.label;
  return (
    <text
      x={x}
      y={y}
      dy="0.8em"
      textAnchor="middle"
      fontSize={12}
      fill="var(--color-ink-secondary)"
      className="year-tick"
    >
      {coversOldestYears ? oldestText : year}
    </text>
  );
}
