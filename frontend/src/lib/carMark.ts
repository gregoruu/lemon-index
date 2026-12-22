export function carColor(slot: number): string {
  const colors = [
    "var(--color-chart-model)",
    "var(--color-chart-second-model)",
    "var(--color-chart-third-model)",
    "var(--color-chart-fourth-model)",
    "var(--color-chart-fifth-model)",
  ];
  return colors[slot];
}

export function carMarkPath(slot: number, radius: number): string {
  if (slot === 1) {
    return squarePath(radius * 0.9);
  }
  if (slot === 2) {
    return trianglePath(radius * 1.25);
  }
  if (slot === 3) {
    return diamondPath(radius * 1.3);
  }
  if (slot === 4) {
    return crossPath(radius * 1.15);
  }
  return circlePath(radius);
}

function circlePath(radius: number): string {
  const halfCircle = `A${radius},${radius} 0 1 1`;
  return `M${-radius},0${halfCircle} ${radius},0${halfCircle} ${-radius},0Z`;
}

function squarePath(size: number): string {
  return `M${-size},${-size}H${size}V${size}H${-size}Z`;
}

function trianglePath(size: number): string {
  return `M0,${-size}L${size},${size * 0.8}H${-size}Z`;
}

function diamondPath(size: number): string {
  return `M0,${-size}L${size},0L0,${size}L${-size},0Z`;
}

function crossPath(size: number): string {
  const arm = size * 0.4;
  const right = `M${-arm},${-size}H${arm}V${-arm}H${size}V${arm}H${arm}`;
  const left = `V${size}H${-arm}V${arm}H${-size}V${-arm}H${-arm}Z`;
  return right + left;
}
