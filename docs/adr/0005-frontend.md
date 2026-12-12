# 5. Frontend

## Context
Model pages must be found by search engines, so they have to arrive as finished
HTML. All rules and statistics already live in the Spring API.

## Decision
- Next.js with the App Router renders the pages on the server.
- The frontend only presents data. It calls the API and computes nothing itself.
- TypeScript, ESLint, Vitest and npm, with Node 24 in CI.

## Consequences
- There are two deployables: the Spring API and the Next.js app.
- The API base URL is a server-side setting (`API_BASE_URL`); the browser never
  calls the API directly.
