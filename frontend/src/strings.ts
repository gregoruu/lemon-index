export const strings = {
  title: "Lemon Index",
  description:
    "Car reliability based on the periodic inspection data of the Estonian Transport Administration.",
  source: "Source: Estonian Transport Administration (Transpordiamet), CC BY 4.0",
  siteNavigation: {
    label: "Main",
    compare: "Compare",
    methodology: "Methodology",
  },
  home: {
    description:
      "How often does your car fail the periodic inspection compared with the average car of the same age?",
    searchLabel: "Search for a make, model or generation",
    open: "Open the result",
    results: "Search results",
    inspectionResults: " inspection results",
    modelCount: (count: number) => (count === 1 ? "1 model" : `${count} models`),
    noMatch: (query: string) => `No model with enough inspections matches “${query}”.`,
  },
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
  faultGroups: {
    heading: "Why cars fail",
    thisModel: "This model",
    averageCar: "Average car of the same age",
    versus: (averageShare: string) => `vs ${averageShare}`,
    confidenceInterval: (lower: string, upper: string) =>
      `95% confidence interval: ${lower}–${upper}`,
    ofTheseCars: (averageShare: string) =>
      `of these cars vs ${averageShare} of the average car of the same age`,
    inspectionResults: (vehiclesWithFault: string, vehicles: string) =>
      `${vehiclesWithFault} of ${vehicles} inspection results`,
    close: "Close",
    groupNames: {
      "0": "Identification",
      "1": "Brakes",
      "2": "Steering",
      "3": "Visibility",
      "4": "Lights and electrics",
      "5": "Axles, wheels, tyres and suspension",
      "6": "Chassis and body",
      "7": "Other equipment",
      "8": "Emissions",
    } as Record<string, string>,
    subgroupNames: {
      "0.1": "Registration plates",
      "0.2": "VIN / serial number",
      "0.3": "Match with the vehicle register",
      "0.4": "Corrective measures",
      "1.1": "Brake parts: condition and operation",
      "1.2": "Service brake performance",
      "1.3": "Secondary brake performance",
      "1.4": "Parking brake performance",
      "1.5": "Endurance braking system",
      "1.6": "ABS",
      "1.7": "Electronic braking system (EBS)",
      "1.8": "Brake fluid",
      "2.1": "Steering: mechanical condition",
      "2.2": "Steering wheel and column",
      "2.3": "Steering play",
      "2.4": "Turntable",
      "2.5": "Electric power steering",
      "3.1": "Field of vision",
      "3.2": "Glass condition",
      "3.3": "Mirrors",
      "3.4": "Windscreen wipers",
      "3.5": "Windscreen washers",
      "3.6": "Windscreen demister",
      "3.7": "Window lifts",
      "4.1": "Headlamps",
      "4.2": "Position and daytime running lamps",
      "4.3": "Brake lamps",
      "4.4": "Indicators and hazard lamps",
      "4.5": "Fog lamps",
      "4.6": "Reversing lamps",
      "4.7": "Rear number plate lamp",
      "4.8": "Reflectors and markings",
      "4.9": "Tell-tales for lighting",
      "4.10": "Trailer electrical connections",
      "4.11": "Electrical wiring",
      "4.12": "Other lamps and signals",
      "4.13": "Battery",
      "5.1": "Axles",
      "5.2": "Wheels and tyres",
      "5.3": "Suspension",
      "6.1": "Chassis and attachments",
      "6.2": "Body, cab and superstructure",
      "7.1": "Seat belts and restraint systems",
      "7.2": "Fire extinguisher",
      "7.3": "Door locks and anti-theft device",
      "7.4": "Warning triangle",
      "7.5": "First-aid kit",
      "7.6": "Wheel chocks",
      "7.7": "Horn",
      "7.8": "Speedometer",
      "7.9": "Tachograph",
      "7.10": "Speed limiter",
      "7.11": "Odometer",
      "7.12": "Electronic stability control (ESC)",
      "7.13": "eCall",
      "8.1": "Noise",
      "8.2": "Exhaust emissions",
      "8.3": "Electromagnetic interference",
      "8.4": "Other environmental defects",
    } as Record<string, string>,
  },
  generationTabs: {
    label: "Generations",
    allYears: "All years",
  },
  chartCard: {
    generationSource: "Generation years from Wikipedia",
  },
  breadcrumb: {
    label: "Breadcrumb",
    models: "Models",
  },
  makePage: {
    title: (make: string) => `${make} reliability`,
    description: (make: string) =>
      `How often each ${make} model fails its periodic inspection, compared with the average car of the same age.`,
    models: "Models",
    inspectionResults: "Inspection results",
    model: "Model",
    failed: "Failed",
    versusAverageCar: "vs average car",
    versus: (averageFailureRate: string) => `vs ${averageFailureRate}`,
    averageCar: "Average car",
    results: "Results",
    lessOften: "Less often",
    moreOften: "More often",
    times: (ratio: number) => `${ratio}×`,
    ratio: (ratio: string, lower: string, upper: string) =>
      `${ratio} times the failures of the average car, 95% confidence interval ${lower} to ${upper}`,
    legend:
      "Failures against the average car of the same age, with the 95% confidence interval",
  },
  modelPage: {
    reliability: "reliability",
    allNumbers: "All numbers",
    noAgeBands:
      "No age group has at least 100 inspection results yet, so there are no results to show.",
    compare: "Compare",
    allMakeModels: (make: string) => `All ${make} models`,
    description: (name: string) =>
      `How often the ${name} fails its periodic inspection at each age, compared with the average car of the same age, and which faults it fails for.`,
    inspectionResults: "Inspection results",
    inspectionYears: "Inspection years",
    firstRegistered: "First registered",
    allYears: "all years",
    fromYear: (year: number) => `from ${year}`,
    yearRange: (from: number, to: number) => `${from}–${to}`,
    openYearRange: (from: number) => `${from}–`,
  },
  compare: {
    title: "Compare cars",
    description: "How many cars fail the periodic inspection at each age.",
    copyLink: "Copy link",
    copied: "Copied",
    copyFailed: "Could not copy the link.",
    addCar: "Add a car",
    examples: "For example",
    modelPage: "Model page",
    modelPageOf: (name: string) => `of the ${name}`,
    remove: (name: string) => `Remove ${name}`,
    interval: (lower: string, upper: string) => `${lower}–${upper}`,
    chart: {
      label: (names: string) => `Failure rate by car age: ${names}`,
      emptyLabel: "Failure rate of every model by car age",
      everyModel: "Every model",
      averageCarNarrow: "Average",
      interval: (interval: string) => `95% interval ${interval}`,
      average: (averageRate: string) => `average ${averageRate}`,
      tooFewResults: "Fewer than 100 inspection results",
      announcedCar: (name: string, failureRate: string, interval: string, averageRate: string) =>
        `${name}: ${failureRate} failed, 95% interval ${interval}, average car ${averageRate}.`,
      announcedGap: (name: string) => `${name}: fewer than 100 inspection results.`,
    },
    table: {
      caption: "Failed the inspection, with the 95% confidence interval as a range",
      age: "Age",
      average: "average",
      averageNarrow: "avg.",
      results: (results: string) => `, ${results} results`,
      totalResults: (results: string) => `${results} results`,
      noRate: "–",
      noRateNote: "– fewer than 100 inspection results",
    },
  },
  methodology: {
    title: "Methodology",
    description:
      "Every failure rate on this site is counted from the periodic inspections of passenger cars in Estonia since 2019.",
    data: {
      heading: "Data",
      source:
        "The inspections come from an open dataset of the Estonian Transport Administration (Transpordiamet), licensed under CC BY 4.0. The rates and comparisons are calculated by this site, not by the Transport Administration.",
      years:
        "Only full years are used, so the current year is left out. This site uses the data from 2019 on, because the inspection rules changed in mid-2018: 12.6–16.0% of periodic inspections failed in each month from January to June 2018, and 18.7–20.3% from July to December.",
      cars: "Passenger cars are the vehicle categories M1 and M1G (off-road). Rows without a vehicle ID, make, model, first registration year or decision are not counted.",
      datasetLink: "Dataset on andmed.eesti.ee",
      licenceLink: "CC BY 4.0 licence",
    },
    failing: {
      heading: "What counts as failing",
      firstAttempt:
        "Only regular periodic inspections count. A car that fails and then passes the repeat inspection still counts as failed. Other inspection types, such as those for taxis and ambulances, are not counted.",
      decisionsIntro: "A car has failed when the inspection ended with one of three decisions:",
      decisions: [
        { name: "Repeat inspection needed", code: "KORDUVALE" },
        { name: "Unfit to drive", code: "SOITMISEKS_KOLBMATU" },
        { name: "Inspection interrupted", code: "KATKESTATUD" },
      ],
      inspectionResult:
        "One inspection result is one car in one year. A car inspected in 2022, 2023 and 2024 gives three results. A car with two periodic inspections in the same year gives one, and it is a fail if either inspection failed.",
    },
    age: {
      heading: "Age and the average car",
      age: "Age is the inspection year minus the year the car was first registered in any country. A car first registered in 2015 and inspected in 2024 is 9 years old. Ages are shown in pairs from 4–5 to 14–15, then 16+. Younger cars are not shown.",
      sameAge:
        "Older cars fail more often. In 2019–2025 the Volkswagen Passat failed 2.2% of the time at 4–5 years and 27.7% at 16+. Each age group is therefore compared with the average car of the same age, not with all cars.",
      averageCar:
        "The average car is every passenger car in the data, weighted to the same ages and inspection years as the model. This is why the average differs between models: in 2019–2025 it was 28.3% for the Passat and 22.3% for the Nissan Qashqai at 16+.",
    },
    sampleSize: {
      heading: "Small samples",
      minimum:
        "An age group is shown only when it has at least 100 inspection results. With 20 results, a single car would move the rate by 5 percentage points.",
      interval:
        "Each failure rate has a 95% confidence interval (Wilson score). It shows how far the rate could be off by chance. At the same rate, fewer results give a wider interval.",
      comparison:
        "In an age group, a model is better than average when its whole interval is below the average, and worse when its whole interval is above. Otherwise it is about average.",
      examplesCaption: "Examples from 2019–2025, with the 95% confidence interval under each rate",
      car: "Car",
      carDetails: (ageBand: string, vehicles: string) =>
        `${ageBand} years, ${vehicles} results`,
      examples: [
        {
          car: "Volkswagen Passat",
          ageBand: "8–9",
          vehicles: "7,857",
          failureRate: "6.8%",
          confidenceInterval: "6.3–7.4%",
          averageFailureRate: "9.9%",
          comparison: "BETTER",
        },
        {
          car: "Nissan Qashqai",
          ageBand: "6–7",
          vehicles: "3,655",
          failureRate: "5.7%",
          confidenceInterval: "5.0–6.5%",
          averageFailureRate: "6.2%",
          comparison: "ABOUT_AVERAGE",
        },
        {
          car: "Peugeot 207",
          ageBand: "8–9",
          vehicles: "100",
          failureRate: "22.0%",
          confidenceInterval: "15.0–31.1%",
          averageFailureRate: "11.1%",
          comparison: "WORSE",
        },
      ] as const,
    },
    faults: {
      heading: "Faults",
      levels:
        "Faults are graded minor, major or dangerous. “Why cars fail” counts major and dangerous faults and leaves out minor ones.",
      groups:
        "The nine groups follow the official list of inspected parts. A share is the part of the inspection results in the shown age groups with at least one such fault. A car with a brake fault and a headlamp fault counts in both groups, so the shares can add up to more than the failure rate. The 95% intervals of the shares use Byar’s approximation.",
    },
    models: {
      heading: "Models and generations",
      families:
        "The data spells one model in many ways. “320D”, “320D XDRIVE” and “318I” are all counted as the BMW 3 Series, and “PASSAT VARIANT” as the Volkswagen Passat. Engine, drive and body versions are usually counted together.",
      generations:
        "The data does not name the generation, so it is taken from the first registration year. A 3 Series first registered in 2005–2011 counts as an E90, and one first registered in 2012–2018 as an F30. In a changeover year all cars count as the newer generation, even if some are the older one. The start years are checked against Wikipedia, and not every model has generations listed.",
    },
    limits: {
      heading: "What the numbers cannot say",
      items: [
        {
          name: "Mileage",
          text: "The data has no mileage. A model that is driven a lot is compared with cars that may be driven less.",
        },
        {
          name: "Care",
          text: "The data does not say how the owner looked after the car.",
        },
        {
          name: "Scrapped cars",
          text: "A car that has been scrapped is no longer inspected. The oldest age groups show only the cars that were still in use when inspected.",
        },
        {
          name: "Breakdowns",
          text: "The data records inspections, not breakdowns or repair costs.",
        },
        {
          name: "Other countries",
          text: "All inspections were made in Estonia. The same model may do better or worse elsewhere.",
        },
      ],
    },
  },
  makeNotFound: {
    heading: "Make not found",
    homeLink: "Back to the home page",
  },
  modelNotFound: {
    heading: "Model not found",
    homeLink: "Back to the home page",
  },
};
