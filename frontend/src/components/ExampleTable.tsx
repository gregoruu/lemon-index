import type { ReactNode } from "react";
import { strings } from "@/strings";

export function ExampleTable() {
  const texts = strings.methodology.sampleSize;
  const headers = strings.failureRateTable;
  return (
    <div role="region" aria-label={texts.examplesCaption} tabIndex={0} className="overflow-x-auto">
      <table className="w-full text-sm tabular-nums">
        <caption className="py-2 text-left text-ink-secondary">{texts.examplesCaption}</caption>
        <thead>
          <tr className="border-b border-neutral-200">
            <ColumnHeader>{texts.car}</ColumnHeader>
            <ColumnHeader>{headers.failureRate}</ColumnHeader>
            <ColumnHeader>{headers.averageFailureRate}</ColumnHeader>
            <ColumnHeader>{headers.comparison}</ColumnHeader>
          </tr>
        </thead>
        <tbody>
          {texts.examples.map((example) => (
            <tr key={example.car} className="border-b border-neutral-200 align-top last:border-0">
              <th scope="row" className="py-2 pr-2 text-left font-normal">
                {example.car}
                <Detail>{texts.carDetails(example.ageBand, example.vehicles)}</Detail>
              </th>
              <td className="py-2 pr-2 whitespace-nowrap">
                {example.failureRate}
                <Detail>{example.confidenceInterval}</Detail>
              </td>
              <td className="py-2 pr-2">{example.averageFailureRate}</td>
              <td className="py-2">{strings.comparison[example.comparison]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ColumnHeader({ children }: { children: ReactNode }) {
  return (
    <th scope="col" className="py-2 pr-2 text-left align-bottom font-medium last:pr-0">
      {children}
    </th>
  );
}

function Detail({ children }: { children: ReactNode }) {
  return <span className="block text-xs text-ink-secondary">{children}</span>;
}
