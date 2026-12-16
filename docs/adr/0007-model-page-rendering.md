# 7. Model page rendering

## Context
The API answers 404 for a model it doesn't know, and the model page must pass
that on as a real 404. With Cache Components, Next.js sends a prerendered shell
first, so the status is already 200 when the page learns that the model is
missing. It can only add a `noindex` tag.

## Decision
- Cache Components and Partial Prefetching are off.
- The model page renders on each request, with no `loading.tsx` and no
  `<Suspense>` around its data, so `notFound()` runs before the response starts.
- The page and its metadata share one API call per request through React `cache`.

## Consequences
- An unknown model answers 404. The server sends an empty body; the browser
  draws the not-found text with JavaScript.
- Every page view calls the API; nothing is cached yet.
- Next.js plans to turn Cache Components on everywhere in its next major
  release, so this decision has to be revisited then.
