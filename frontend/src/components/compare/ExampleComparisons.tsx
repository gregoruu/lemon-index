import { carKey, comparisonName, examplesAmong, shortName, type CompareModel } from "@/lib/compare/compare";
import { strings } from "@/strings";

type ExampleComparisonsProps = {
  models: CompareModel[];
  onChoose: (keys: string[]) => void;
};

export function ExampleComparisons({ models, onChoose }: ExampleComparisonsProps) {
  const examples = examplesAmong(models);

  function choose(example: CompareModel[]) {
    const keys = example.map((model) => carKey(model));
    onChoose(keys);
  }

  if (examples.length === 0) {
    return null;
  }
  return (
    <div className="flex flex-wrap items-baseline gap-x-4 px-1 text-sm text-ink-secondary sm:content-center sm:pl-4 md:col-span-2 xl:col-span-3">
      <p>{strings.compare.examples}</p>
      <ul className="contents">
        {examples.map((example) => (
          <li key={comparisonName(example)}>
            <button
              type="button"
              aria-label={comparisonName(example)}
              onClick={() => choose(example)}
              className="cursor-pointer rounded py-1 text-left underline decoration-neutral-300 underline-offset-4 outline-none hover:text-ink hover:decoration-ink focus-visible:ring-2 focus-visible:ring-chart-model"
            >
              {example.map(shortName).join(", ")}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
