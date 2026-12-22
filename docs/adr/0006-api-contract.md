# 6. API contract

## Context
Hand-written TypeScript types would drift from the Java records unnoticed.

## Decision
- The Java code is the source. The OpenAPI document and the TypeScript types are
  generated from it and committed, and the build fails when they differ.

## Consequences
- An API change shows up in the PR as a diff of the document and the types.
- Changing the API takes two manual steps: copy `backend/target/openapi.json` to
  `frontend/openapi.json`, then run `npm run generate:api`.
