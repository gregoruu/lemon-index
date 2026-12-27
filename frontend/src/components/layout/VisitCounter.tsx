export function VisitCounter() {
  const token = process.env.NEXT_PUBLIC_ANALYTICS_TOKEN;
  if (!token) {
    return null;
  }
  return (
    <script
      async
      type="module"
      src="https://static.cloudflareinsights.com/beacon.min.js"
      data-cf-beacon={JSON.stringify({ token })}
    />
  );
}
