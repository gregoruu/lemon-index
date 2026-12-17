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
    vehicles: "Inspection results",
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
    inspectionResults: (vehicles: string) => `${vehicles} inspection results`,
    announcement: (
      age: string,
      failureRate: string,
      confidenceInterval: string,
      averageFailureRate: string,
      vehicles: string,
      comparison: string,
    ) =>
      `${age}: ${failureRate} failed, ${confidenceInterval}. Average car: ${averageFailureRate}. ${vehicles}. ${comparison}.`,
  },
  verdict: {
    sentenceStart: (name: string) => `The ${name} fails its periodic inspection`,
    lessOften: (difference: string) => `${difference} less often`,
    moreOften: (difference: string) => `${difference} more often`,
    aboutAsOften: "about as often",
    thanTheAverageCar: "than the average car of the same age.",
    asTheAverageCar: "as the average car of the same age.",
    lessThanOnePercent: "less than 1%",
  },
  modelPage: {
    reliability: "reliability",
    allNumbers: "All numbers",
    noAgeBands:
      "No age group has at least 100 inspection results yet, so there are no results to show.",
  },
  modelNotFound: {
    heading: "Model not found",
    homeLink: "Back to the home page",
  },
};
