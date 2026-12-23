import { carColor, carMarkPath } from "@/lib/compare/carMark";

export function CarMark({ slot, size = 16 }: { slot: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-8 -8 16 16" aria-hidden="true" className="shrink-0">
      <path d={carMarkPath(slot, 6)} fill={carColor(slot)} />
    </svg>
  );
}
