import type { ReactNode } from "react";
import type { AgeBandFailureRate } from "@/lib/api/models";
import { formatCount, formatPercent } from "@/lib/format";
import { strings } from "@/strings";

export function FailureRateTable({
  ageBands,
}: {
  ageBands: AgeBandFailureRate[];
}) {
  const headers = strings.failureRateTable;
  return (
    <div className="overflow-x-auto">
      <table className="w-full tabular-nums">
        <thead>
          <tr className="border-b">
            <ColumnHeader>{headers.ageBand}</ColumnHeader>
            <ColumnHeader>{headers.failureRate}</ColumnHeader>
            <ColumnHeader>{headers.confidenceInterval}</ColumnHeader>
            <ColumnHeader>{headers.averageFailureRate}</ColumnHeader>
            <ColumnHeader>{headers.vehicles}</ColumnHeader>
            <ColumnHeader>{headers.comparison}</ColumnHeader>
          </tr>
        </thead>
        <tbody>
          {ageBands.map((ageBand) => (
            <AgeBandRow key={ageBand.ageBand} ageBand={ageBand} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AgeBandRow({ ageBand }: { ageBand: AgeBandFailureRate }) {
  const failureRate = formatPercent(ageBand.failureRate);
  const lower = formatPercent(ageBand.lower);
  const upper = formatPercent(ageBand.upper);
  const confidenceInterval = `${lower}–${upper}`;
  const averageFailureRate = formatPercent(ageBand.averageFailureRate);
  const vehicles = formatCount(ageBand.vehicles);
  const comparison = strings.comparison[ageBand.comparison];
  return (
    <tr className="border-b">
      <th scope="row" className="p-2 text-left font-normal">
        {ageBand.ageBand}
      </th>
      <NumberCell>{failureRate}</NumberCell>
      <NumberCell>{confidenceInterval}</NumberCell>
      <NumberCell>{averageFailureRate}</NumberCell>
      <NumberCell>{vehicles}</NumberCell>
      <TextCell>{comparison}</TextCell>
    </tr>
  );
}

function ColumnHeader({ children }: { children: ReactNode }) {
  return (
    <th scope="col" className="p-2 text-right font-medium first:text-left last:text-left">
      {children}
    </th>
  );
}

function NumberCell({ children }: { children: ReactNode }) {
  return <td className="p-2 text-right whitespace-nowrap">{children}</td>;
}

function TextCell({ children }: { children: ReactNode }) {
  return <td className="p-2 text-left whitespace-nowrap">{children}</td>;
}
