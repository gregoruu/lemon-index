"use client";

import { useState, type ReactNode } from "react";
import { YearsShownButtons } from "@/components/shared/YearsShownButtons";
import { intervalText } from "@/lib/model/failureRateChart";
import { formatCount, formatPercent } from "@/lib/format";
import type { YearSpan } from "@/lib/model/registrationYears";
import { strings } from "@/strings";

export function FailureRateTable({ spans }: { spans: YearSpan[] }) {
  const headers = strings.failureRateTable;
  const firstRowCount = 10;
  const [rowCount, setRowCount] = useState(firstRowCount);
  const shownSpans = spans.toReversed().slice(0, rowCount);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full tabular-nums">
          <thead>
            <tr className="border-b">
              <ColumnHeader>{headers.firstRegistered}</ColumnHeader>
              <ColumnHeader>{headers.failureRate}</ColumnHeader>
              <ColumnHeader>{headers.confidenceInterval}</ColumnHeader>
              <ColumnHeader>{headers.averageFailureRate}</ColumnHeader>
              <ColumnHeader>{headers.vehicles}</ColumnHeader>
              <ColumnHeader>{headers.comparison}</ColumnHeader>
            </tr>
          </thead>
          <tbody>
            {shownSpans.map((span) => (
              <YearRow key={span.to} span={span} />
            ))}
          </tbody>
        </table>
      </div>
      <YearsShownButtons
        hasMore={rowCount < spans.length}
        hasExtra={rowCount > firstRowCount}
        onShowMore={() => setRowCount(rowCount + 10)}
        onShowLess={() => setRowCount(firstRowCount)}
      />
    </>
  );
}

function YearRow({ span }: { span: YearSpan }) {
  const { label, rate } = span;
  const failureRate = formatPercent(rate.failureRate);
  const confidenceInterval = intervalText(rate);
  const averageFailureRate = formatPercent(rate.averageFailureRate);
  const vehicles = formatCount(rate.vehicles);
  const comparison = strings.comparison[rate.comparison];
  return (
    <tr className="border-b">
      <th scope="row" className="p-2 text-left font-normal whitespace-nowrap">
        {label}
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
