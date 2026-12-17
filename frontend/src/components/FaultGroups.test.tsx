import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import { FaultGroups } from "./FaultGroups";

afterEach(() => {
  cleanup();
});

const parkingBrake: FaultSubgroup = {
  code: "1.4",
  vehiclesWithFault: 340,
  share: 0.0469,
  averageShare: 0.0251,
  lower: 0.0421,
  upper: 0.0521,
};

const brakePartsWithoutName: FaultSubgroup = {
  code: "1.99",
  vehiclesWithFault: 3,
  share: 0.0004,
  averageShare: 0.0002,
  lower: 0.0001,
  upper: 0.0012,
};

const brakes: FaultGroup = {
  code: "1",
  vehiclesWithFault: 427,
  share: 0.0589,
  averageShare: 0.0393,
  lower: 0.0534,
  upper: 0.0647,
  subgroups: [parkingBrake, brakePartsWithoutName],
};

const steering: FaultGroup = {
  code: "2",
  vehiclesWithFault: 340,
  share: 0.0469,
  averageShare: 0.0104,
  lower: 0.0421,
  upper: 0.0521,
  subgroups: [
    {
      code: "2.1",
      vehiclesWithFault: 340,
      share: 0.0469,
      averageShare: 0.0101,
      lower: 0.0421,
      upper: 0.0521,
    },
  ],
};

const identification: FaultGroup = {
  code: "0",
  vehiclesWithFault: 0,
  share: 0,
  averageShare: 0.004,
  lower: 0,
  upper: 0.0005,
  subgroups: [],
};

test("shows the heading and the legend", () => {
  render(<FaultGroups faultGroups={[brakes]} />);

  const heading = screen.getByRole("heading", { level: 2 });
  expect(heading.textContent).toBe("Why cars fail");
  const thisModel = screen.getByText("This model");
  const averageCar = screen.getByText("Average car of the same age");
  expect(thisModel).toBeTruthy();
  expect(averageCar).toBeTruthy();
});

test("shows the groups in API order", () => {
  render(<FaultGroups faultGroups={[steering, identification, brakes]} />);

  const groupNames = document.querySelectorAll(".fault-group-name");
  const names = Array.from(groupNames).map((name) => name.textContent);
  expect(names).toEqual(["Steering", "Identification", "Brakes"]);
});

test("shows the share of the model against the average car", () => {
  render(<FaultGroups faultGroups={[brakes]} />);

  const row = document.querySelector(".fault-group-row");
  const rowText = row?.textContent;
  expect(rowText).toBe("Brakes▸5.9% vs 3.9%");
});

test("puts the 95% confidence interval in the row's title", () => {
  render(<FaultGroups faultGroups={[brakes]} />);

  const row = document.querySelector(".fault-group-row");
  const title = row?.getAttribute("title");
  expect(title).toBe("95% confidence interval: 5.3%–6.5%");
});

test("lists the subgroups inside their group", () => {
  render(<FaultGroups faultGroups={[brakes, steering]} />);

  const brakesGroup = screen.getByText("Brakes").closest("details");
  const subgroupRows = brakesGroup?.querySelectorAll(".fault-subgroup-row") ?? [];
  const subgroupTexts = Array.from(subgroupRows).map((row) => row.textContent);
  expect(subgroupTexts).toEqual(["Parking brake performance4.7% vs 2.5%", "1.990.0% vs 0.0%"]);
});

test("turns the arrow down when the group is open", () => {
  render(<FaultGroups faultGroups={[brakes]} />);

  const arrow = document.querySelector(".fault-group-arrow");
  const arrowClasses = arrow?.className;
  expect(arrowClasses).toContain("group-open:rotate-90");
});

test("shows a group without subgroups as a row that does not open", () => {
  render(<FaultGroups faultGroups={[identification]} />);

  const details = document.querySelector("details");
  const arrow = document.querySelector(".fault-group-arrow");
  const rowText = document.querySelector(".fault-group-row")?.textContent;
  expect(details).toBeNull();
  expect(arrow).toBeNull();
  expect(rowText).toBe("Identification0.0% vs 0.4%");
});
