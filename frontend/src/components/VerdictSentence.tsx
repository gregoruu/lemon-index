import type { OverallComparison } from "@/lib/api/models";
import { overallDifference } from "@/lib/verdict";
import { strings } from "@/strings";

type VerdictSentenceProps = {
  name: string;
  overall: OverallComparison;
};

export function VerdictSentence({ name, overall }: VerdictSentenceProps) {
  const start = strings.verdict.sentenceStart(name);
  const difference = overallDifference(overall);
  const end = sentenceEnd(overall);
  return (
    <p className="max-w-4xl text-lg">
      {start} <strong>{difference}</strong> {end}
    </p>
  );
}

function sentenceEnd(overall: OverallComparison): string {
  if (overall.comparison === "ABOUT_AVERAGE") {
    return strings.verdict.asTheAverageCar;
  }
  return strings.verdict.thanTheAverageCar;
}
