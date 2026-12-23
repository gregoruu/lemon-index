import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { MakeModels } from "@/lib/api/models";
import { MakePageHeader } from "./MakePageHeader";

afterEach(() => {
  cleanup();
});

const toyota: MakeModels = {
  make: "Toyota",
  makeSlug: "toyota",
  models: [
    { model: "Corolla", modelSlug: "corolla", inspectionResults: 1200, ageBands: [] },
    { model: "Aygo", modelSlug: "aygo", inspectionResults: 100, ageBands: [] },
  ],
};

function factValue(label: string) {
  const term = screen.getByText(label, { selector: "dt" });
  return term.nextElementSibling?.textContent;
}

test("names the make and says what the page compares", () => {
  render(<MakePageHeader makeModels={toyota} />);

  const heading = screen.getByRole("heading", { level: 1 });
  const description = screen.getByText(
    "How often each Toyota model fails its periodic inspection, compared with the average car of the same age.",
  );
  expect(heading.textContent).toBe("Toyota");
  expect(description).toBeTruthy();
});

test("gives the number of models and inspection results", () => {
  render(<MakePageHeader makeModels={toyota} />);

  const models = factValue("Models");
  const results = factValue("Inspection results");
  expect(models).toBe("2");
  expect(results).toBe("1,300");
});
