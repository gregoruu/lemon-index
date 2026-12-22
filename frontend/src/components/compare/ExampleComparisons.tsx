import { CarMark } from "@/components/compare/CarMark";
import { carKey, comparisonName, examplesAmong, shortName, type CompareModel } from "@/lib/compare";
import { modelName } from "@/lib/modelSearch";

type ExampleComparisonsProps = {
  models: CompareModel[];
  onChoose: (keys: string[]) => void;
};

export function ExampleComparisons({ models, onChoose }: ExampleComparisonsProps) {
  const examples = examplesAmong(models);
  if (examples.length === 0) {
    return null;
  }
  return (
    <ul className="absolute top-10 left-0 min-[360px]:left-10 space-y-0.5 rounded-2xl border border-neutral-200 bg-white p-1 sm:left-16">
      {examples.map((example) => (
        <li key={comparisonName(example)}>
          <ExampleButton example={example} onChoose={onChoose} />
        </li>
      ))}
    </ul>
  );
}

type ExampleButtonProps = {
  example: CompareModel[];
  onChoose: (keys: string[]) => void;
};

function ExampleButton({ example, onChoose }: ExampleButtonProps) {
  const keys = example.map(carKey);
  return (
    <button
      type="button"
      aria-label={comparisonName(example)}
      onClick={() => onChoose(keys)}
      className="flex w-full cursor-pointer gap-x-3 rounded-xl px-2 py-2 text-left text-sm transition outline-none hover:bg-neutral-100 focus-visible:ring-2 focus-visible:ring-chart-model sm:gap-x-4 sm:px-3"
    >
      {example.map((model, slot) => (
        <span key={carKey(model)} className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <CarMark slot={slot} size={12} />
          <span className="sm:hidden">{shortName(model)}</span>
          <span className="hidden sm:inline">{modelName(model)}</span>
        </span>
      ))}
    </button>
  );
}
