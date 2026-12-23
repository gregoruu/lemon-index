import { carKey, type CarChoice, type CompareModel } from "@/lib/compare/compare";
import { generationYears } from "@/lib/model/modelPage";
import { modelName } from "@/lib/search/modelSearch";
import { strings } from "@/strings";

type GenerationSelectProps = {
  choice: CarChoice<CompareModel>;
  position: number;
  otherKeys: string[];
  onSwitch: (key: string) => void;
};

export function GenerationSelect({
  choice,
  position,
  otherKeys,
  onSwitch,
}: GenerationSelectProps) {
  const { model, generation } = choice;
  const newestFirst = model.generations.toReversed();
  const allYears = strings.generationTabs.allYears;
  const modelKey = carKey(model);
  const label = strings.compare.generationOf(position, modelName(model));
  return (
    <span className="relative inline-flex items-center gap-1 rounded px-1 py-1 whitespace-nowrap text-ink-secondary hover:text-ink has-focus-visible:ring-2 has-focus-visible:ring-chart-model">
      <span aria-hidden="true">{generation?.code ?? allYears}</span>
      <ChevronIcon />
      <select
        aria-label={label}
        value={carKey(model, generation)}
        onChange={(event) => onSwitch(event.target.value)}
        className="absolute inset-0 w-full cursor-pointer text-base opacity-0"
      >
        <option value={modelKey} disabled={otherKeys.includes(modelKey)}>
          {allYears}
        </option>
        {newestFirst.map((option) => {
          const key = carKey(model, option);
          return (
            <option key={key} value={key} disabled={otherKeys.includes(key)}>
              {option.code} {generationYears(option)}
            </option>
          );
        })}
      </select>
    </span>
  );
}

function ChevronIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}
