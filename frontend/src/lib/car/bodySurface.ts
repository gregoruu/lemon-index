import { BufferGeometry, Float32BufferAttribute, Shape, ShapeGeometry, Vector2 } from "three";
import { type BodyOutline, bottomAt, halfWidthAt, heightAt, lengthRange } from "@/lib/car/bodyOutline";

type SectionPoint = [z: number, y: number];

type Surface = {
  sections: SectionPoint[][];
  stations: number[];
};

type IsGlass = (x: number, step: number) => boolean;

const sideSteps = 8;
const cornerSteps = 6;
const roofStep = sideSteps + cornerSteps;

export function lowerBody(outline: BodyOutline): BufferGeometry[] {
  const [rear, front] = lengthRange(outline);
  const stations = evenStations(rear, front, 240);
  const sections = stations.map((x) => lowerSection(outline, x));
  const { body } = splitSurface({ sections, stations }, () => false);
  return [body, endCap(sections[0], rear), endCap(sections[sections.length - 1], front)];
}

export function upperBody(outline: BodyOutline): { body: BufferGeometry; glass: BufferGeometry } {
  const points = outline.upper;
  const stations = points.slice(1).flatMap(([x], index) => evenStations(points[index][0], x, 24));
  const sections = stations.map((x) => upperSection(outline, x));
  const isGlass: IsGlass = (x, step) => isWindow(outline, x, step);
  return splitSurface({ sections, stations }, isGlass);
}

function isWindow({ windscreen, rearWindow, pillars }: BodyOutline, x: number, step: number): boolean {
  if (step >= roofStep) {
    return isBetween(x, windscreen) || isBetween(x, rearWindow);
  }
  const besidePillar = pillars.every((pillar) => Math.abs(x - pillar) > 0.04);
  const besideWindscreen = x < windscreen[1] - 0.24 && x > rearWindow[1];
  return step > 0 && step < sideSteps && besidePillar && besideWindscreen;
}

function isBetween(x: number, [from, to]: [number, number]): boolean {
  return x > from && x < to;
}

function evenStations(from: number, to: number, count: number): number[] {
  return Array.from({ length: count + 1 }, (_, index) => from + ((to - from) * index) / count);
}

function lowerSection(outline: BodyOutline, x: number): SectionPoint[] {
  const width = halfWidthAt(outline, x);
  const bottom = bottomAt(outline, x);
  const top = Math.max(heightAt(outline.lower, x), bottom + 0.02);
  const radius = Math.min(0.13, (top - bottom) / 2);
  const side = evenStations(0, 1, sideSteps).map((part): SectionPoint => {
    const tuckedIn = 0.05 * (1 - part) ** 2;
    return [width - tuckedIn, bottom + (top - radius - bottom) * part];
  });
  return closedSection(side, width, top, radius);
}

function upperSection(outline: BodyOutline, x: number): SectionPoint[] {
  const { belt } = outline;
  const top = Math.max(heightAt(outline.upper, x), belt + 0.002);
  const radius = Math.min(0.09, (top - belt) * 0.4);
  const base = halfWidthAt(outline, x) - 0.09;
  const side = evenStations(belt, top - radius, sideSteps).map((y): SectionPoint => {
    const leaning = 0.3 * (y - belt);
    return [base - leaning, y];
  });
  const shoulder = side[sideSteps][0];
  return closedSection(side, shoulder, top, radius);
}

function closedSection(side: SectionPoint[], width: number, top: number, radius: number): SectionPoint[] {
  const cornerWidth = radius * 1.3;
  const corner = evenStations(0, Math.PI / 2, cornerSteps)
    .slice(1)
    .map((angle): SectionPoint => {
      const z = width - cornerWidth + Math.cos(angle) * cornerWidth;
      const y = top - radius + Math.sin(angle) * radius;
      return [z, y];
    });
  const half: SectionPoint[] = [...side, ...corner, [width * 0.4, top + 0.012]];
  const otherHalf = half.map(([z, y]): SectionPoint => [-z, y]).reverse();
  return [...half, [0, top + 0.016], ...otherHalf];
}

function splitSurface({ sections, stations }: Surface, isGlass: IsGlass) {
  const pointsInSection = sections[0].length;
  const positions = sections.flatMap((section, index) => section.flatMap(([z, y]) => [stations[index], y, z]));
  const bodyFaces: number[] = [];
  const glassFaces: number[] = [];
  for (let station = 0; station < stations.length - 1; station++) {
    const x = (stations[station] + stations[station + 1]) / 2;
    for (let point = 0; point < pointsInSection - 1; point++) {
      const step = Math.min(point, pointsInSection - 2 - point);
      const near = station * pointsInSection + point;
      const far = near + pointsInSection;
      const faces = isGlass(x, step) ? glassFaces : bodyFaces;
      faces.push(near, near + 1, far, far, near + 1, far + 1);
    }
  }
  const whole = geometryOf(positions, [...bodyFaces, ...glassFaces]);
  whole.computeVertexNormals();
  return { body: partOf(whole, bodyFaces), glass: partOf(whole, glassFaces) };
}

function geometryOf(positions: number[], faces: number[]): BufferGeometry {
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(positions, 3));
  geometry.setIndex(faces);
  return geometry;
}

function partOf(whole: BufferGeometry, faces: number[]): BufferGeometry {
  const part = new BufferGeometry();
  part.setAttribute("position", whole.getAttribute("position"));
  part.setAttribute("normal", whole.getAttribute("normal"));
  part.setIndex(faces);
  return part;
}

function endCap(section: SectionPoint[], x: number): BufferGeometry {
  const points = section.map(([z, y]) => new Vector2(z, y));
  const cap = new ShapeGeometry(new Shape(points));
  cap.rotateY(-Math.PI / 2);
  cap.translate(x, 0, 0);
  return cap;
}
