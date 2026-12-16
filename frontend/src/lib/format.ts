export function formatPercent(rate: number): string {
  const percentFormat = new Intl.NumberFormat("et-EE", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return percentFormat.format(rate);
}

export function formatCount(count: number): string {
  const countFormat = new Intl.NumberFormat("et-EE");
  return countFormat.format(count);
}
