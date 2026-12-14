# 6. API contract

## Context
The frontend reads the JSON of the Spring API. Hand-written TypeScript types
would drift from the Java records without anyone noticing.

## Decision
- The Java code is the source. springdoc generates the OpenAPI document at
  `/v3/api-docs`, with Swagger UI at `/swagger-ui.html`.
- The document is committed as `frontend/openapi.json`. `OpenApiTests` fails
  when the code and the file differ.
- openapi-typescript generates `frontend/src/lib/api/schema.d.ts` from it. The
  file is committed; CI regenerates it and fails on any difference.
- openapi-fetch calls the API with these types.

## Consequences
- An API change shows up in the PR as a diff of the document and the types.
- Changing the API takes two manual steps: copy `backend/target/openapi.json` to
  `frontend/openapi.json`, then run `npm run generate:api`.
- Response fields are marked required, so the types have no optional fields the
  API never leaves out.
