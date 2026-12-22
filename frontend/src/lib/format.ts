export function formatPercent(rate: number): string {
  const percentFormat = new Intl.NumberFormat("en-US", {
    style: "percent",
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
  return percentFormat.format(rate);
}

export function formatCount(count: number): string {
  const countFormat = new Intl.NumberFormat("en-US");
  return countFormat.format(count);
}

export function formatWholePercent(rate: number): string {
  const percentFormat = new Intl.NumberFormat("en-US", {
    style: "percent",
    maximumFractionDigits: 0,
  });
  return percentFormat.format(rate);
}

export function roundRate(rate: number): number {
  return Math.round(rate * 1000) / 1000;
}
