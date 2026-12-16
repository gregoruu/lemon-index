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
};

const saabNineThreeCabrio: ModelFailureRates = {
  make: "SAAB",
  model: "9-3 CABRIO",
  years: [2024, 2025],
  ageBands: [],
};

const modelsByPath = new Map<string, ModelFailureRates>([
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
