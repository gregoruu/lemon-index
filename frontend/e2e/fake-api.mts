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
    },
    {
      ageBand: "16+",
      vehicles: 3539,
      failedVehicles: 749,
      failureRate: 0.211641706696807,
      lower: 0.1985001169532083,
      upper: 0.22540864600136462,
      averageFailureRate: 0.25387333120963773,
    },
  ],
};

function answer(request: IncomingMessage, response: ServerResponse) {
  if (request.url !== "/api/models/TOYOTA/COROLLA%20VERSO") {
    response.writeHead(404);
    response.end();
    return;
  }
  const body = JSON.stringify(corollaVerso);
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(body);
}

const server = createServer(answer);
const port = Number(process.env.PORT);
server.listen(port);
