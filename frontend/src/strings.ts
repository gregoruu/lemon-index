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
    intervalLess: (smaller: string, larger: string) => `${smaller} to ${larger} less`,
    intervalMore: (smaller: string, larger: string) => `${smaller} to ${larger} more`,
    intervalAroundAverage: (lower: string, upper: string) => `${lower} to ${upper}`,
    less: (difference: string) => `${difference} less`,
    more: (difference: string) => `${difference} more`,
    sameRate: "the same rate",
    lessThanOnePercent: "less than 1%",
  },
  methodNote: {
    basedOn: (results: string, years: string) =>
      `Based on ${results} inspection results (each car counts once per year) in ${years}.`,
    failed:
      "A car counts as failed when a periodic inspection that year did not pass (re-inspections are not counted).",
    comparedWith:
      "Each age group is compared with every passenger car of the same age; only groups with at least 100 inspection results are shown.",
    band: "The shaded band is the 95% confidence interval: the true rate is almost certainly inside it.",
    overall: (difference: string, interval: string) =>
      `Overall: ${difference} (95% confidence interval: ${interval}).`,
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
