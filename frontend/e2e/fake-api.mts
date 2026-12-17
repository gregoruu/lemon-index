import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import type { ModelFailureRates } from "@/lib/api/models";

const corollaVerso: ModelFailureRates = {
  make: "TOYOTA",
  model: "COROLLA VERSO",
  years: [2024, 2025],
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
      share: 0.100593,
      averageShare: 0.105111,
      lower: 0.090642,
      upper: 0.111339,
      subgroups: [
        {
          code: "4.1",
          vehiclesWithFault: 100,
          share: 0.026969,
          averageShare: 0.037446,
          lower: 0.021942,
          upper: 0.032802,
        },
        {
          code: "4.5",
          vehiclesWithFault: 99,
          share: 0.026699,
          averageShare: 0.028119,
          lower: 0.021699,
          upper: 0.032506,
        },
        {
          code: "4.3",
          vehiclesWithFault: 86,
          share: 0.023193,
          averageShare: 0.021606,
          lower: 0.018551,
          upper: 0.028644,
        },
        {
          code: "4.7",
          vehiclesWithFault: 85,
          share: 0.022923,
          averageShare: 0.011017,
          lower: 0.01831,
          upper: 0.028346,
        },
        {
          code: "4.2",
          vehiclesWithFault: 57,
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
      share: 0.078479,
      averageShare: 0.090605,
      lower: 0.06972,
      upper: 0.088034,
      subgroups: [
        {
          code: "1.4",
          vehiclesWithFault: 206,
          share: 0.055556,
          averageShare: 0.056741,
          lower: 0.048227,
          upper: 0.063683,
        },
        {
          code: "1.1",
          vehiclesWithFault: 68,
          share: 0.018339,
          averageShare: 0.022302,
          lower: 0.01424,
          upper: 0.023249,
        },
        {
          code: "1.2",
          vehiclesWithFault: 47,
          share: 0.012675,
          averageShare: 0.019999,
          lower: 0.009312,
          upper: 0.016856,
        },
        {
          code: "1.6",
          vehiclesWithFault: 8,
          share: 0.002157,
          averageShare: 0.005801,
          lower: 0.000929,
          upper: 0.004251,
        },
        {
          code: "1.7",
          vehiclesWithFault: 1,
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
      share: 0.054477,
      averageShare: 0.062059,
      lower: 0.047222,
      upper: 0.06253,
      subgroups: [
        {
          code: "8.2",
          vehiclesWithFault: 156,
          share: 0.042071,
          averageShare: 0.04287,
          lower: 0.035728,
          upper: 0.049216,
        },
        {
          code: "8.4",
          vehiclesWithFault: 54,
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
      share: 0.039374,
      averageShare: 0.058126,
      lower: 0.033246,
      upper: 0.046305,
      subgroups: [
        {
          code: "6.1",
          vehiclesWithFault: 134,
          share: 0.036138,
          averageShare: 0.047921,
          lower: 0.030278,
          upper: 0.042801,
        },
        {
          code: "6.2",
          vehiclesWithFault: 16,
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
      share: 0.022114,
      averageShare: 0.065312,
      lower: 0.017588,
      upper: 0.02745,
      subgroups: [
        {
          code: "5.2",
          vehiclesWithFault: 39,
          share: 0.010518,
          averageShare: 0.01446,
          lower: 0.007478,
          upper: 0.014379,
        },
        {
          code: "5.3",
          vehiclesWithFault: 27,
          share: 0.007282,
          averageShare: 0.039816,
          lower: 0.004797,
          upper: 0.010595,
        },
        {
          code: "5.1",
          vehiclesWithFault: 20,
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
      share: 0.009978,
      averageShare: 0.014505,
      lower: 0.007025,
      upper: 0.013754,
      subgroups: [
        {
          code: "7.1",
          vehiclesWithFault: 26,
          share: 0.007012,
          averageShare: 0.011401,
          lower: 0.004579,
          upper: 0.010274,
        },
        {
          code: "7.7",
          vehiclesWithFault: 9,
          share: 0.002427,
          averageShare: 0.002766,
          lower: 0.001108,
          upper: 0.004608,
        },
        {
          code: "7.12",
          vehiclesWithFault: 4,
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
      share: 0.006203,
      averageShare: 0.01207,
      lower: 0.003931,
      upper: 0.009308,
      subgroups: [
        {
          code: "3.7",
          vehiclesWithFault: 7,
          share: 0.001888,
          averageShare: 0.003311,
          lower: 0.000756,
          upper: 0.00389,
        },
        {
          code: "3.5",
          vehiclesWithFault: 6,
          share: 0.001618,
          averageShare: 0.00202,
          lower: 0.000591,
          upper: 0.003522,
        },
        {
          code: "3.2",
          vehiclesWithFault: 5,
          share: 0.001348,
          averageShare: 0.00458,
          lower: 0.000435,
          upper: 0.003147,
        },
        {
          code: "3.3",
          vehiclesWithFault: 3,
          share: 0.000809,
          averageShare: 0.000699,
          lower: 0.000163,
          upper: 0.002364,
        },
        {
          code: "3.4",
          vehiclesWithFault: 3,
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
      share: 0.004585,
      averageShare: 0.021598,
      lower: 0.002669,
      upper: 0.007341,
      subgroups: [
        {
          code: "2.1",
          vehiclesWithFault: 17,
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
      share: 0.001348,
      averageShare: 0.004946,
      lower: 0.000435,
      upper: 0.003147,
      subgroups: [
        {
          code: "0.1",
          vehiclesWithFault: 3,
          share: 0.000809,
          averageShare: 0.000769,
          lower: 0.000163,
          upper: 0.002364,
        },
        {
          code: "0.3",
          vehiclesWithFault: 2,
          share: 0.000539,
          averageShare: 0.001724,
          lower: 6.1e-05,
          upper: 0.001947,
        },
      ],
    },
  ],
};

const saabNineThreeCabrio: ModelFailureRates = {
  make: "SAAB",
  model: "9-3 CABRIO",
  years: [2024, 2025],
  ageBands: [],
};

const ladaNiva: ModelFailureRates = {
  make: "LADA",
  model: "NIVA",
  years: [2024, 2025],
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
      share: 0,
      averageShare: 0,
      lower: 0,
      upper: 0.031,
      subgroups: [],
    },
  ],
};

const modelsByPath = new Map<string, ModelFailureRates>([
  ["/api/models/lada/niva", ladaNiva],
  ["/api/models/toyota/corolla-verso", corollaVerso],
  ["/api/models/saab/9-3-cabrio", saabNineThreeCabrio],
]);

function answer(request: IncomingMessage, response: ServerResponse) {
  const path = request.url ?? "";
  const model = modelsByPath.get(path);
  if (!model) {
    response.writeHead(404);
    response.end();
    return;
  }
  const body = JSON.stringify(model);
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(body);
}

const server = createServer(answer);
const port = Number(process.env.PORT);
server.listen(port);
