import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type {
  Generation,
  GenerationSummary,
  MakeModels,
  ModelFailureRates,
  ModelSummary,
  RegistrationYearFailureRate,
} from "@/lib/api/models";

const corollaVersoYears: RegistrationYearFailureRate[] = [
  {
    fromYear: 2002,
    toYear: 2004,
    vehicles: 1480,
    failedVehicles: 370,
    failureRate: 0.25,
    lower: 0.2286,
    upper: 0.2727,
    averageFailureRate: 0.2721,
    comparison: "ABOUT_AVERAGE",
  },
  {
    fromYear: 2005,
    toYear: 2005,
    vehicles: 1228,
    failedVehicles: 264,
    failureRate: 0.215,
    lower: 0.1929,
    upper: 0.2388,
    averageFailureRate: 0.2517,
    comparison: "BETTER",
  },
  {
    fromYear: 2006,
    toYear: 2006,
    vehicles: 1000,
    failedVehicles: 140,
    failureRate: 0.14,
    lower: 0.1199,
    upper: 0.1629,
    averageFailureRate: 0.2368,
    comparison: "BETTER",
  },
];

const corollaVersoTotal: RegistrationYearFailureRate = {
  fromYear: 2002,
  toYear: 2006,
  vehicles: 3708,
  failedVehicles: 774,
  failureRate: 0.2087,
  lower: 0.1959,
  upper: 0.2221,
  averageFailureRate: 0.2558,
  comparison: "BETTER",
};

const ladaNivaYears: RegistrationYearFailureRate = {
  fromYear: 1995,
  toYear: 2001,
  vehicles: 120,
  failedVehicles: 0,
  failureRate: 0,
  lower: 0,
  upper: 0.031,
  averageFailureRate: 0,
  comparison: "ABOUT_AVERAGE",
};

const threeSeriesE90Total: RegistrationYearFailureRate = {
  fromYear: 2005,
  toYear: 2006,
  vehicles: 2228,
  failedVehicles: 404,
  failureRate: 0.1813,
  lower: 0.1659,
  upper: 0.1979,
  averageFailureRate: 0.245,
  comparison: "BETTER",
};

const corollaVerso: ModelFailureRates = {
  registrationYears: corollaVersoYears,
  registrationYearTotal: corollaVersoTotal,
  make: "Toyota",
  model: "Corolla Verso",
  years: [2024, 2025],
  generations: [],
  ageBands: [
    {
      ageBand: "14-15",
      vehicles: 169,
      failedVehicles: 25,
      failureRate: 0.14792899408284024,
      lower: 0.10224951246025135,
      upper: 0.20925882812442267,
      averageFailureRate: 0.17145842953313728,
      comparison: "ABOUT_AVERAGE",
    },
    {
      ageBand: "16+",
      vehicles: 3539,
      failedVehicles: 749,
      failureRate: 0.211641706696807,
      lower: 0.1985001169532083,
      upper: 0.22540864600136462,
      averageFailureRate: 0.25387333120963773,
      comparison: "BETTER",
    },
  ],
  overall: {
    failedVehicles: 774,
    expectedFailedVehicles: 927.4341937420081,
    ratio: 0.8345605599002853,
    lower: 0.7767923836447388,
    upper: 0.8954872846284536,
    comparison: "BETTER",
  },
  faultGroups: [
    {
      code: "4",
      vehiclesWithFault: 373,
      vehicles: 3708,
      share: 0.100593,
      averageShare: 0.105111,
      lower: 0.090642,
      upper: 0.111339,
      subgroups: [
        {
          code: "4.1",
          vehiclesWithFault: 100,
          vehicles: 3708,
          share: 0.026969,
          averageShare: 0.037446,
          lower: 0.021942,
          upper: 0.032802,
        },
        {
          code: "4.5",
          vehiclesWithFault: 99,
          vehicles: 3708,
          share: 0.026699,
          averageShare: 0.028119,
          lower: 0.021699,
          upper: 0.032506,
        },
        {
          code: "4.3",
          vehiclesWithFault: 86,
          vehicles: 3708,
          share: 0.023193,
          averageShare: 0.021606,
          lower: 0.018551,
          upper: 0.028644,
        },
        {
          code: "4.7",
          vehiclesWithFault: 85,
          vehicles: 3708,
          share: 0.022923,
          averageShare: 0.011017,
          lower: 0.01831,
          upper: 0.028346,
        },
        {
          code: "4.2",
          vehiclesWithFault: 57,
          vehicles: 3708,
          share: 0.015372,
          averageShare: 0.011689,
          lower: 0.011642,
          upper: 0.019917,
        },
      ],
    },
    {
      code: "1",
      vehiclesWithFault: 291,
      vehicles: 3708,
      share: 0.078479,
      averageShare: 0.090605,
      lower: 0.06972,
      upper: 0.088034,
      subgroups: [
        {
          code: "1.4",
          vehiclesWithFault: 206,
          vehicles: 3708,
          share: 0.055556,
          averageShare: 0.056741,
          lower: 0.048227,
          upper: 0.063683,
        },
        {
          code: "1.1",
          vehiclesWithFault: 68,
          vehicles: 3708,
          share: 0.018339,
          averageShare: 0.022302,
          lower: 0.01424,
          upper: 0.023249,
        },
        {
          code: "1.2",
          vehiclesWithFault: 47,
          vehicles: 3708,
          share: 0.012675,
          averageShare: 0.019999,
          lower: 0.009312,
          upper: 0.016856,
        },
        {
          code: "1.6",
          vehiclesWithFault: 8,
          vehicles: 3708,
          share: 0.002157,
          averageShare: 0.005801,
          lower: 0.000929,
          upper: 0.004251,
        },
        {
          code: "1.7",
          vehiclesWithFault: 1,
          vehicles: 3708,
          share: 0.00027,
          averageShare: 0.000224,
          lower: 4e-06,
          upper: 0.001501,
        },
      ],
    },
    {
      code: "8",
      vehiclesWithFault: 202,
      vehicles: 3708,
      share: 0.054477,
      averageShare: 0.062059,
      lower: 0.047222,
      upper: 0.06253,
      subgroups: [
        {
          code: "8.2",
          vehiclesWithFault: 156,
          vehicles: 3708,
          share: 0.042071,
          averageShare: 0.04287,
          lower: 0.035728,
          upper: 0.049216,
        },
        {
          code: "8.4",
          vehiclesWithFault: 54,
          vehicles: 3708,
          share: 0.014563,
          averageShare: 0.022553,
          lower: 0.010939,
          upper: 0.019002,
        },
      ],
    },
    {
      code: "6",
      vehiclesWithFault: 146,
      vehicles: 3708,
      share: 0.039374,
      averageShare: 0.058126,
      lower: 0.033246,
      upper: 0.046305,
      subgroups: [
        {
          code: "6.1",
          vehiclesWithFault: 134,
          vehicles: 3708,
          share: 0.036138,
          averageShare: 0.047921,
          lower: 0.030278,
          upper: 0.042801,
        },
        {
          code: "6.2",
          vehiclesWithFault: 16,
          vehicles: 3708,
          share: 0.004315,
          averageShare: 0.014146,
          lower: 0.002465,
          upper: 0.007008,
        },
      ],
    },
    {
      code: "5",
      vehiclesWithFault: 82,
      vehicles: 3708,
      share: 0.022114,
      averageShare: 0.065312,
      lower: 0.017588,
      upper: 0.02745,
      subgroups: [
        {
          code: "5.2",
          vehiclesWithFault: 39,
          vehicles: 3708,
          share: 0.010518,
          averageShare: 0.01446,
          lower: 0.007478,
          upper: 0.014379,
        },
        {
          code: "5.3",
          vehiclesWithFault: 27,
          vehicles: 3708,
          share: 0.007282,
          averageShare: 0.039816,
          lower: 0.004797,
          upper: 0.010595,
        },
        {
          code: "5.1",
          vehiclesWithFault: 20,
          vehicles: 3708,
          share: 0.005394,
          averageShare: 0.016583,
          lower: 0.003293,
          upper: 0.008331,
        },
      ],
    },
    {
      code: "7",
      vehiclesWithFault: 37,
      vehicles: 3708,
      share: 0.009978,
      averageShare: 0.014505,
      lower: 0.007025,
      upper: 0.013754,
      subgroups: [
        {
          code: "7.1",
          vehiclesWithFault: 26,
          vehicles: 3708,
          share: 0.007012,
          averageShare: 0.011401,
          lower: 0.004579,
          upper: 0.010274,
        },
        {
          code: "7.7",
          vehiclesWithFault: 9,
          vehicles: 3708,
          share: 0.002427,
          averageShare: 0.002766,
          lower: 0.001108,
          upper: 0.004608,
        },
        {
          code: "7.12",
          vehiclesWithFault: 4,
          vehicles: 3708,
          share: 0.001079,
          averageShare: 0.00071,
          lower: 0.00029,
          upper: 0.002762,
        },
      ],
    },
    {
      code: "3",
      vehiclesWithFault: 23,
      vehicles: 3708,
      share: 0.006203,
      averageShare: 0.01207,
      lower: 0.003931,
      upper: 0.009308,
      subgroups: [
        {
          code: "3.7",
          vehiclesWithFault: 7,
          vehicles: 3708,
          share: 0.001888,
          averageShare: 0.003311,
          lower: 0.000756,
          upper: 0.00389,
        },
        {
          code: "3.5",
          vehiclesWithFault: 6,
          vehicles: 3708,
          share: 0.001618,
          averageShare: 0.00202,
          lower: 0.000591,
          upper: 0.003522,
        },
        {
          code: "3.2",
          vehiclesWithFault: 5,
          vehicles: 3708,
          share: 0.001348,
          averageShare: 0.00458,
          lower: 0.000435,
          upper: 0.003147,
        },
        {
          code: "3.3",
          vehiclesWithFault: 3,
          vehicles: 3708,
          share: 0.000809,
          averageShare: 0.000699,
          lower: 0.000163,
          upper: 0.002364,
        },
        {
          code: "3.4",
          vehiclesWithFault: 3,
          vehicles: 3708,
          share: 0.000809,
          averageShare: 0.001385,
          lower: 0.000163,
          upper: 0.002364,
        },
      ],
    },
    {
      code: "2",
      vehiclesWithFault: 17,
      vehicles: 3708,
      share: 0.004585,
      averageShare: 0.021598,
      lower: 0.002669,
      upper: 0.007341,
      subgroups: [
        {
          code: "2.1",
          vehiclesWithFault: 17,
          vehicles: 3708,
          share: 0.004585,
          averageShare: 0.021277,
          lower: 0.002669,
          upper: 0.007341,
        },
      ],
    },
    {
      code: "0",
      vehiclesWithFault: 5,
      vehicles: 3708,
      share: 0.001348,
      averageShare: 0.004946,
      lower: 0.000435,
      upper: 0.003147,
      subgroups: [
        {
          code: "0.1",
          vehiclesWithFault: 3,
          vehicles: 3708,
          share: 0.000809,
          averageShare: 0.000769,
          lower: 0.000163,
          upper: 0.002364,
        },
        {
          code: "0.3",
          vehiclesWithFault: 2,
          vehicles: 3708,
          share: 0.000539,
          averageShare: 0.001724,
          lower: 6.1e-05,
          upper: 0.001947,
        },
      ],
    },
  ],
};

const saabNineThree: ModelFailureRates = {
  registrationYears: [],
  make: "Saab",
  model: "9-3",
  years: [2024, 2025],
  generations: [],
  ageBands: [],
};

const ladaNiva: ModelFailureRates = {
  registrationYears: [ladaNivaYears],
  registrationYearTotal: ladaNivaYears,
  make: "Lada",
  model: "Niva",
  years: [2024, 2025],
  generations: [],
  ageBands: [
    {
      ageBand: "16+",
      vehicles: 120,
      failedVehicles: 0,
      failureRate: 0,
      lower: 0,
      upper: 0.031,
      averageFailureRate: 0,
      comparison: "ABOUT_AVERAGE",
    },
  ],
  faultGroups: [
    {
      code: "1",
      vehiclesWithFault: 0,
      vehicles: 120,
      share: 0,
      averageShare: 0,
      lower: 0,
      upper: 0.031,
      subgroups: [],
    },
  ],
};

const e90: Generation = {
  code: "E90",
  slug: "e90",
  fromYear: 2005,
  toYear: 2011,
  source: "https://en.wikipedia.org/wiki/BMW_3_Series_(E90)",
};

const g20: Generation = {
  code: "G20",
  slug: "g20",
  fromYear: 2019,
  source: "https://en.wikipedia.org/wiki/BMW_3_Series_(G20)",
};

const threeSeries: ModelFailureRates = {
  ...corollaVerso,
  make: "BMW",
  model: "3 Series",
  years: [2019, 2020, 2021, 2022, 2023, 2024, 2025],
  generations: [e90, g20],
};

const threeSeriesE90: ModelFailureRates = {
  ...threeSeries,
  registrationYears: corollaVersoYears.filter(({ fromYear }) => fromYear >= 2005),
  registrationYearTotal: threeSeriesE90Total,
  generation: e90,
};

const threeSeriesG20: ModelFailureRates = {
  registrationYears: [],
  make: "BMW",
  model: "3 Series",
  years: [2019, 2020, 2021, 2022, 2023, 2024, 2025],
  ageBands: [],
  generations: [e90, g20],
  generation: g20,
};

const outlanderThirdGeneration: Generation = {
  code: "3rd gen",
  slug: "3rd-gen",
  fromYear: 2012,
  toYear: 2021,
  source: "https://en.wikipedia.org/wiki/Mitsubishi_Outlander",
};

const outlanderFourthGeneration: Generation = {
  code: "4th gen",
  slug: "4th-gen",
  fromYear: 2022,
  source: "https://en.wikipedia.org/wiki/Mitsubishi_Outlander",
};

const outlander: ModelFailureRates = {
  ...corollaVerso,
  make: "Mitsubishi",
  model: "Outlander",
  generations: [outlanderThirdGeneration, outlanderFourthGeneration],
};

const outlanderFourthGenerationRates: ModelFailureRates = {
  ...outlander,
  registrationYears: [],
  registrationYearTotal: undefined,
  generation: outlanderFourthGeneration,
};

const qashqai: ModelFailureRates = { ...ladaNiva, make: "Nissan", model: "Qashqai" };
const audiA4: ModelFailureRates = { ...corollaVerso, make: "Audi", model: "A4" };
const astra: ModelFailureRates = { ...corollaVerso, make: "Opel", model: "Astra" };
const cClass: ModelFailureRates = { ...corollaVerso, make: "Mercedes-Benz", model: "C-Class" };

const [corollaFourteen, corollaSixteen] = corollaVerso.ageBands;
const qashqaiPlusTwo: ModelFailureRates = {
  ...corollaVerso,
  make: "Nissan",
  model: "Qashqai+2",
  ageBands: [corollaFourteen],
  registrationYears: corollaVersoYears.slice(0, 2),
};
const townAndCountry: ModelFailureRates = {
  ...corollaVerso,
  make: "Chrysler",
  model: "Town & Country",
  ageBands: [{ ...corollaSixteen, failureRate: 0.15 }],
  registrationYears: corollaVersoYears.map((years) => ({ ...years, failureRate: 0.15 })),
};
const listedWithoutDetails: ModelFailureRates = { ...corollaVerso, make: "Volvo", model: "V70" };

function yearRate(fromYear: number, toYear: number): RegistrationYearFailureRate {
  return { ...corollaVersoTotal, fromYear, toYear };
}

const yearsWithAGap = Array.from({ length: 36 }, (_, index) => 1986 + index)
  .filter((year) => year < 2005 || year > 2011)
  .map((year) => yearRate(year, year));

const volvoV40: ModelFailureRates = {
  make: "Volvo",
  model: "V40",
  years: [2024, 2025],
  ageBands: [],
  registrationYears: [yearRate(1955, 1985), ...yearsWithAGap],
  registrationYearTotal: yearRate(1955, 2021),
  generations: [],
};

const teslaModelThree: ModelFailureRates = {
  make: "Tesla",
  model: "Model 3",
  years: [2024, 2025],
  ageBands: [],
  registrationYears: [yearRate(2019, 2019)],
  registrationYearTotal: yearRate(2019, 2019),
  generations: [],
};

const modelsByPath = new Map<string, ModelFailureRates>([
  ["/api/models/mitsubishi/outlander", outlander],
  ["/api/models/mitsubishi/outlander/4th-gen", outlanderFourthGenerationRates],
  ["/api/models/bmw/3-series", threeSeries],
  ["/api/models/bmw/3-series/e90", threeSeriesE90],
  ["/api/models/bmw/3-series/g20", threeSeriesG20],
  ["/api/models/audi/a4", audiA4],
  ["/api/models/opel/astra", astra],
  ["/api/models/mercedes-benz/c-class", cClass],
  ["/api/models/nissan/qashqai-plus-2", qashqaiPlusTwo],
  ["/api/models/chrysler/town-country", townAndCountry],
  ["/api/models/volvo/v70", listedWithoutDetails],
  ["/api/models/lada/niva", ladaNiva],
  ["/api/models/nissan/qashqai", qashqai],
  ["/api/models/toyota/corolla-verso", corollaVerso],
  ["/api/models/saab/9-3", saabNineThree],
  ["/api/models/volvo/v40", volvoV40],
  ["/api/models/tesla/model-3", teslaModelThree],
]);

const toyota: MakeModels = {
  make: "Toyota",
  makeSlug: "toyota",
  models: [
    {
      model: "Corolla Verso",
      modelSlug: "corolla-verso",
      inspectionResults: 3708,
      overall: corollaVerso.overall,
      ageBands: [
        { ageBand: "14-15", failureRate: 0.148, averageFailureRate: 0.171 },
        { ageBand: "16+", failureRate: 0.212, averageFailureRate: 0.254 },
      ],
    },
    {
      model: "Proace City Verso",
      modelSlug: "proace-city-verso",
      inspectionResults: 240,
      overall: {
        failedVehicles: 26,
        expectedFailedVehicles: 8.2,
        ratio: 3.17,
        lower: 2.07,
        upper: 4.65,
        comparison: "WORSE",
      },
      ageBands: [{ ageBand: "4-5", failureRate: 0.108, averageFailureRate: 0.034 }],
    },
    {
      model: "Aygo X",
      modelSlug: "aygo-x",
      inspectionResults: 120,
      ageBands: [{ ageBand: "4-5", failureRate: 0, averageFailureRate: 0 }],
    },
  ],
};

const makesByPath = new Map<string, MakeModels>([["/api/makes/toyota", toyota]]);

function generationSummaryOf({ code, slug, fromYear, toYear }: Generation): GenerationSummary {
  return { code, slug, fromYear, toYear };
}

function summaryOf(path: string, failureRates: ModelFailureRates): ModelSummary {
  const [makeSlug, modelSlug] = path.replace("/api/models/", "").split("/");
  const inspectionResults = failureRates.ageBands.reduce((sum, ageBand) => sum + ageBand.vehicles, 0);
  const ageBands = failureRates.ageBands.map((ageBand) => ({
    ageBand: ageBand.ageBand,
    failureRate: ageBand.failureRate,
    averageFailureRate: ageBand.averageFailureRate,
  }));
  const generations = failureRates.generations.map(generationSummaryOf);
  return {
    make: failureRates.make,
    model: failureRates.model,
    makeSlug,
    modelSlug,
    inspectionResults,
    ageBands,
    generations,
  };
}

function modelList(): ModelSummary[] {
  const modelPaths = [...modelsByPath.entries()].filter(([path]) => path.split("/").length === 5);
  const withAgeBands = modelPaths.filter(([, failureRates]) => failureRates.ageBands.length > 0);
  const summaries = withAgeBands.map(([path, failureRates]) => summaryOf(path, failureRates));
  return summaries.sort((left, right) => right.inspectionResults - left.inspectionResults);
}

function answer(request: IncomingMessage, response: ServerResponse) {
  const path = request.url ?? "";
  if (path === "/api/models") {
    const body = JSON.stringify(modelList());
    response.writeHead(200, { "Content-Type": "application/json" });
    response.end(body);
    return;
  }
  const found = modelsByPath.get(path) ?? makesByPath.get(path);
  if (!found || found === listedWithoutDetails) {
    response.writeHead(404);
    response.end();
    return;
  }
  const body = JSON.stringify(found);
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(body);
}

const server = createServer(answer);
const port = Number(process.env.PORT);
server.listen(port);
