import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, test } from "vitest";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import { FaultGroupDetail, FaultGroups, FaultGroupTooltip } from "./FaultGroups";

afterEach(() => {
  cleanup();
});

const parkingBrake: FaultSubgroup = {
  code: "1.4",
  vehiclesWithFault: 340,
  vehicles: 7248,
  share: 0.0469,
  averageShare: 0.0251,
  lower: 0.0421,
  upper: 0.0521,
};

const brakePartsWithoutName: FaultSubgroup = {
  code: "1.99",
  vehiclesWithFault: 3,
  vehicles: 7248,
  share: 0.0004,
  averageShare: 0.0002,
  lower: 0.0001,
  upper: 0.0012,
};

const brakes: FaultGroup = {
  code: "1",
  vehiclesWithFault: 427,
  vehicles: 7248,
  share: 0.0589,
  averageShare: 0.0393,
  lower: 0.0534,
  upper: 0.0647,
  subgroups: [parkingBrake, brakePartsWithoutName],
};

const steering: FaultGroup = {
  code: "2",
  vehiclesWithFault: 340,
  vehicles: 7248,
  share: 0.0469,
  averageShare: 0.0104,
  lower: 0.0421,
  upper: 0.0521,
  subgroups: [
    {
      code: "2.1",
      vehiclesWithFault: 340,
      vehicles: 7248,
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
  vehicles: 7248,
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
  expect(rowText).toBe("Brakes5.9% vs 3.9%");
});

test("shows every group as a row that opens a card", () => {
  render(<FaultGroups faultGroups={[brakes, identification]} />);

  const rows = screen.getAllByRole("button");
  const rowNames = rows.map((row) => row.querySelector(".fault-group-name")?.textContent);
  expect(rowNames).toEqual(["Brakes", "Identification"]);
  expect(rows[0].getAttribute("aria-haspopup")).toBe("dialog");
  expect(rows[0].getAttribute("title")).toBeNull();
});

test("describes a group in the tooltip", () => {
  const { container } = render(<FaultGroupTooltip faultGroup={brakes} />);

  const lines = Array.from(container.firstElementChild?.children ?? []);
  const lineTexts = lines.map((line) => line.textContent);
  expect(lineTexts).toEqual([
    "Brakes",
    "5.9% of these cars vs 3.9% of the average car of the same age",
    "95% confidence interval: 5.3%–6.5%",
    "427 of 7,248 inspection results",
  ]);
});

test("shows the group and its subgroups in the card", () => {
  const maximum = 0.07;

  render(<FaultGroupDetail faultGroup={brakes} maximum={maximum} />);

  const subgroupRows = document.querySelectorAll(".fault-subgroup-row");
  const subgroupTexts = Array.from(subgroupRows).map((row) => row.textContent);
  const groupShare = document.querySelector(".fault-group-share")?.textContent;
  expect(groupShare).toBe("5.9% vs 3.9%");
  expect(subgroupTexts).toEqual(["Parking brake performance4.7% vs 2.5%", "1.990.0% vs 0.0%"]);
});

test("shows only the group in the card when it has no subgroups", () => {
  const maximum = 0.07;

  render(<FaultGroupDetail faultGroup={identification} maximum={maximum} />);

  const subgroupRows = document.querySelectorAll(".fault-subgroup-row");
  const groupShare = document.querySelector(".fault-group-share")?.textContent;
  expect(groupShare).toBe("0.0% vs 0.4%");
  expect(subgroupRows).toHaveLength(0);
});
