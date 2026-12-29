import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import { createSubgroupLoader } from "@/hooks/useFaultSubgroups";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import { FaultGroupDetail, FaultGroups, FaultGroupTooltip } from "./FaultGroups";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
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
};

const steering: FaultGroup = {
  code: "2",
  vehiclesWithFault: 340,
  vehicles: 7248,
  share: 0.0469,
  averageShare: 0.0104,
  lower: 0.0421,
  upper: 0.0521,
};

const identification: FaultGroup = {
  code: "0",
  vehiclesWithFault: 0,
  vehicles: 7248,
  share: 0,
  averageShare: 0.004,
  lower: 0,
  upper: 0.0005,
};

test("shows the heading and the legend", () => {
  render(<FaultGroups faultGroups={[brakes]} car="toyota/rav4" bodyShape="suv" />);

  const heading = screen.getByRole("heading", { level: 2 });
  expect(heading.textContent).toBe("Why cars fail");
  const thisModel = screen.getByText("This model");
  const averageCar = screen.getByText("Average car of the same age");
  expect(thisModel).toBeTruthy();
  expect(averageCar).toBeTruthy();
});

test("shows the groups in API order", () => {
  render(<FaultGroups faultGroups={[steering, identification, brakes]} car="toyota/rav4" bodyShape="suv" />);

  const groupNames = document.querySelectorAll(".fault-group-name");
  const names = Array.from(groupNames).map((name) => name.textContent);
  expect(names).toEqual(["Steering", "Identification", "Brakes"]);
});

test("shows the share of the model against the average car", () => {
  render(<FaultGroups faultGroups={[brakes]} car="toyota/rav4" bodyShape="suv" />);

  const row = document.querySelector(".fault-group-row");
  const rowText = row?.textContent;
  expect(rowText).toBe("Brakes5.9% vs 3.9%");
});

test("shows every group as a row that opens a card", () => {
  render(<FaultGroups faultGroups={[brakes, identification]} car="toyota/rav4" bodyShape="suv" />);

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

function answerWith(...answers: Response[]) {
  const fetchSubgroups = vi.fn<typeof fetch>();
  for (const answer of answers) {
    fetchSubgroups.mockResolvedValueOnce(answer);
  }
  vi.stubGlobal("fetch", fetchSubgroups);
  return fetchSubgroups;
}

function openBrakes() {
  const row = document.querySelector(".fault-group-row");
  fireEvent.click(row!);
}

test("loads nothing before a group is opened", () => {
  const fetchSubgroups = answerWith();

  render(<FaultGroups faultGroups={[brakes]} car="toyota/rav4" bodyShape="suv" />);

  expect(fetchSubgroups).not.toHaveBeenCalled();
});

test("loads the subgroups of a group when it is opened", async () => {
  const fetchSubgroups = answerWith(Response.json([parkingBrake, brakePartsWithoutName]));
  render(<FaultGroups faultGroups={[brakes]} car="toyota/rav4" bodyShape="suv" />);

  openBrakes();

  expect(screen.getByRole("status").textContent).toBe("Loading the details");
  await screen.findByText("Parking brake performance");
  const rows = document.querySelectorAll(".fault-subgroup-row");
  const texts = Array.from(rows, (row) => row.textContent);
  expect(texts).toEqual(["Parking brake performance4.7% vs 2.5%", "1.990.0% vs 0.0%"]);
  expect(document.querySelector(".fault-group-share")?.textContent).toBe("5.9% vs 3.9%");
  expect(fetchSubgroups).toHaveBeenCalledWith("/fault-subgroups?car=toyota%2Frav4&group=1");
});

test("loads the subgroups of a group only once", async () => {
  const fetchSubgroups = answerWith(Response.json([parkingBrake]));
  const load = createSubgroupLoader("toyota/rav4");

  await load("1");
  const again = await load("1");

  expect(again).toEqual([parkingBrake]);
  expect(fetchSubgroups).toHaveBeenCalledTimes(1);
});

test("offers to try again when loading fails", async () => {
  answerWith(new Response(null, { status: 500 }), Response.json([parkingBrake]));
  render(<FaultGroups faultGroups={[brakes]} car="toyota/rav4" bodyShape="suv" />);
  openBrakes();
  const message = await screen.findByRole("alert");
  expect(message.textContent).toContain("Could not load the details.");

  fireEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(await screen.findByText("Parking brake performance")).toBeTruthy();
});

test("loads nothing for a group without faults", () => {
  const fetchSubgroups = answerWith();

  render(<FaultGroupDetail faultGroup={identification} maximum={0.07} bodyShape="suv" />);

  expect(document.querySelector(".fault-group-share")?.textContent).toBe("0.0% vs 0.4%");
  expect(fetchSubgroups).not.toHaveBeenCalled();
});
