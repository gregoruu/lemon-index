# 7. Model page rendering

## Context
An unknown model must answer a real 404. With Cache Components, Next.js sends a
prerendered shell first, so the status is already 200 when the page learns that the
model is missing.

## Decision
- Cache Components and Partial Prefetching are off.
- The model page has no `loading.tsx` and no `<Suspense>` around its data, so
  `notFound()` runs before the response starts.

## Consequences
- Every page view calls the API.
- Next.js plans to turn Cache Components on everywhere in its next major release,
  so this decision has to be revisited then.
