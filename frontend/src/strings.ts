export const strings = {
  title: "Lemon Index",
  description:
    "Car reliability based on the periodic inspection data of the Estonian Transport Administration.",
  source: "Source: Estonian Transport Administration (Transpordiamet), CC BY 4.0",
  failureRateTable: {
    ageBand: "Age (years)",
    failureRate: "Failed",
    confidenceInterval: "95% confidence interval",
    averageFailureRate: "Average car",
    vehicles: "Cars",
    comparison: "Compared with average",
  },
  comparison: {
    BETTER: "Better than average",
    ABOUT_AVERAGE: "About average",
    WORSE: "Worse than average",
  },
  failureRateChart: {
    label: (name: string) =>
      `Failure rate of the ${name} by car age, compared with the average car of the same age`,
    confidenceInterval: "95% confidence interval",
    averageCar: "Average car of the same age",
    averageCarShort: "Average car",
    yAxis: "Failed the inspection",
    xAxis: "Car age (years)",
    ageBand: (ageBand: string) => `${ageBand} years old`,
    confidenceIntervalRange: (lower: string, upper: string) =>
      `95% confidence interval: ${lower}–${upper}`,
    carsInspected: (vehicles: string) => `${vehicles} cars inspected`,
  },
  modelPage: {
    reliability: "reliability",
    intro:
      "How many cars failed their first periodic inspection, by age group, compared with every passenger car of the same age.",
    inspectionYear: "Inspection year",
    inspectionYears: "Inspection years",
    minimumVehicles: "Only age groups with at least 100 cars are shown.",
    noAgeBands:
      "No age group has at least 100 inspected cars yet, so there are no results to show.",
  },
  modelNotFound: {
    heading: "Model not found",
    homeLink: "Back to the home page",
  },
};
