import type { AgeFailureRate } from "@/lib/api/models";
import { formatPercent } from "@/lib/format";
import { faultsAtAge, highestFaultShare } from "@/lib/home/ageFaults";
import { barPosition, faultGroupName } from "@/lib/model/faultGroups";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

type AgeFaultsProps = {
  ages: AgeFailureRate[];
  index: number;
};

export function AgeFaults({ ages, index }: AgeFaultsProps) {
  const highest = highestFaultShare(ages);
  if (highest === 0) {
    return null;
  }
  return (
    <div aria-hidden="true" className="[--row:2.125rem] lg:[--row:2.75rem]">
      <p className="mb-2 text-sm text-ink-secondary">{strings.home.age.faults}</p>
      <ul className="relative h-[calc(4*var(--row))] overflow-hidden lg:h-[calc(6*var(--row))]">
        {faultsAtAge(ages, index).map(({ code, share, rank }) => (
          <li
            key={code}
            className="absolute inset-x-0 top-0 h-(--row) text-sm transition-transform duration-500 ease-out"
            style={{ transform: `translateY(calc(${rank} * var(--row)))` }}
          >
            <div className="flex justify-between gap-3">
              <span className="truncate">{faultGroupName(code)}</span>
              <span className="font-semibold tabular-nums">{formatPercent(share)}</span>
            </div>
            <div
              className={cn(
                "mt-1 h-1.5 rounded-r transition-[width,background-color] duration-300 lg:h-2",
                rank === 0 ? "bg-lemon" : "bg-white/40",
              )}
              style={{ width: barPosition(share, highest) }}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
