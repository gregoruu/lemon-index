import { strings } from "@/strings";

export function ShowMoreYears({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-3 cursor-pointer rounded-full border border-neutral-200 px-4 py-2 text-sm font-medium outline-none hover:border-neutral-400 focus-visible:ring-2 focus-visible:ring-chart-model"
    >
      {strings.modelPage.showMoreYears}
    </button>
  );
}
