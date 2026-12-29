import {
  BoxGeometry,
  type BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  CylinderGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { type BodyOutline, halfWidthAt, heightAt, lengthRange } from "@/lib/car/bodyOutline";
import { lowerBody, upperBody } from "@/lib/car/bodySurface";

export type CarMaterial = "body" | "glass" | "dark" | "metal" | "headlamp" | "rearLamp" | "plate";

export type CarPart = {
  groupCode: string;
  material: CarMaterial;
  geometry: BufferGeometry;
};

type Position = [x: number, y: number, z: number];

const quarterTurn = Math.PI / 2;
const sides = [1, -1];

export function carParts(outline: BodyOutline): CarPart[] {
  return [
    ...plates(outline),
    ...brakes(outline),
    ...steering(outline),
    ...visibility(outline),
    ...lights(outline),
    ...axles(outline),
    ...body(outline),
    ...seats(outline),
    ...exhaust(outline),
  ];
}

function plates(outline: BodyOutline): CarPart[] {
  const [rear, front] = lengthRange(outline);
  const size = () => new BoxGeometry(0.02, 0.11, 0.5);
  return [
    part("0", "plate", size(), [front + 0.01, outline.bottom + 0.2, 0]),
    part("0", "plate", size(), [rear - 0.01, outline.bottom + 0.36, 0]),
  ];
}

function brakes(outline: BodyOutline): CarPart[] {
  return wheelPlaces(outline).flatMap(({ x, side }) => {
    const z = side * (outline.halfWidth - 0.11);
    const radius = outline.wheelRadius * 0.47;
    const disc = new CylinderGeometry(radius, radius, 0.028, 40).rotateX(quarterTurn);
    const caliper = new BoxGeometry(0.08, 0.15, 0.09);
    const towardsMiddle = x > 0 ? -1 : 1;
    const caliperX = x + towardsMiddle * radius * 0.85;
    return [
      part("1", "metal", disc, [x, outline.wheelRadius, z]),
      part("1", "dark", caliper, [caliperX, outline.wheelRadius + 0.03, z]),
    ];
  });
}

function steering(outline: BodyOutline): CarPart[] {
  const wheelX = outline.seatRows[0] + 0.46;
  const wheelY = outline.belt - 0.01;
  const wheelZ = 0.36;
  const rackX = outline.wheels[1] - 0.18;
  const rackY = outline.wheelRadius + 0.07;
  const rim = new TorusGeometry(0.17, 0.018, 12, 40).rotateY(quarterTurn);
  const hub = new CylinderGeometry(0.045, 0.045, 0.03, 20).rotateZ(quarterTurn);
  const spoke = new BoxGeometry(0.02, 0.03, 0.32);
  const column = tube([[wheelX, wheelY, wheelZ], [rackX, rackY, 0.3]], 0.018);
  const rack = new CylinderGeometry(0.028, 0.028, 1.15, 12).rotateX(quarterTurn);
  return [
    part("2", "dark", rim, [wheelX, wheelY, wheelZ]),
    part("2", "dark", hub, [wheelX, wheelY, wheelZ]),
    part("2", "dark", spoke, [wheelX, wheelY, wheelZ]),
    part("2", "metal", column),
    part("2", "metal", rack, [rackX, rackY, 0]),
  ];
}

function visibility(outline: BodyOutline): CarPart[] {
  const { glass } = upperBody(outline);
  const windscreenBase = outline.windscreen[1];
  const mirrorsAndWipers = sides.flatMap((side) => {
    const mirror = new SphereGeometry(1, 20, 14).scale(0.06, 0.075, 0.11);
    const wiper = new BoxGeometry(0.02, 0.012, 0.55).rotateY(0.12);
    return [
      part("3", "dark", mirror, [windscreenBase - 0.26, outline.belt + 0.06, side * (outline.halfWidth + 0.05)]),
      part("3", "dark", wiper, [windscreenBase + 0.03, outline.belt + 0.035, side * 0.33 - 0.05]),
    ];
  });
  return [part("3", "glass", glass), ...mirrorsAndWipers];
}

function lights(outline: BodyOutline): CarPart[] {
  const [rear, front] = lengthRange(outline);
  const headlampX = front - 0.2;
  const headlampY = heightAt(outline.lower, headlampX) - 0.09;
  const rearLampX = rear + 0.06;
  const rearLampY = heightAt(outline.lower, rearLampX) - 0.12;
  return sides.flatMap((side) => {
    const headlamp = new SphereGeometry(1, 28, 18).scale(0.13, 0.065, 0.17).rotateY(side * 0.5);
    const rearLamp = new SphereGeometry(1, 24, 16).scale(0.06, 0.12, 0.15).rotateY(side * -0.3);
    const headlampZ = side * (halfWidthAt(outline, headlampX) - 0.17);
    const rearLampZ = side * (halfWidthAt(outline, rearLampX) - 0.12);
    return [
      part("4", "headlamp", headlamp, [headlampX, headlampY, headlampZ]),
      part("4", "rearLamp", rearLamp, [rearLampX, rearLampY, rearLampZ]),
    ];
  });
}

function axles(outline: BodyOutline): CarPart[] {
  const { wheelRadius, wheels } = outline;
  const wheelParts = wheelPlaces(outline).flatMap(({ x, side }) => wheel(outline, x, side));
  const shafts = wheels.map((x) => {
    const shaft = new CylinderGeometry(0.03, 0.03, 1.3, 12).rotateX(quarterTurn);
    return part("5", "metal", shaft, [x, wheelRadius, 0]);
  });
  return [...wheelParts, ...shafts];
}

function wheel(outline: BodyOutline, x: number, side: number): CarPart[] {
  const { wheelRadius, halfWidth } = outline;
  const z = side * (halfWidth - 0.13);
  const faceZ = z + side * 0.09;
  const tyreWidth = 0.085;
  const rimRadius = wheelRadius * 0.56;
  const tyre = new TorusGeometry(wheelRadius - tyreWidth, tyreWidth, 20, 48).scale(1, 1, 1.25);
  const rim = new TorusGeometry(rimRadius, 0.018, 10, 48);
  const spokes = [0, 1, 2, 3, 4].map((spoke) => {
    const geometry = new BoxGeometry(rimRadius, 0.035, 0.03)
      .translate(rimRadius / 2, 0, 0)
      .rotateZ((spoke / 5) * Math.PI * 2);
    return part("5", "metal", geometry, [x, wheelRadius, faceZ]);
  });
  return [
    part("5", "dark", tyre, [x, wheelRadius, z]),
    part("5", "metal", rim, [x, wheelRadius, faceZ]),
    ...spokes,
    part("5", "metal", spring(), [x, wheelRadius + 0.12, side * 0.54]),
  ];
}

function spring(): BufferGeometry {
  const points = Array.from({ length: 61 }, (_, index): Position => {
    const part = index / 60;
    const angle = part * Math.PI * 10;
    return [Math.cos(angle) * 0.055, part * 0.3, Math.sin(angle) * 0.055];
  });
  return tube(points, 0.011);
}

function body(outline: BodyOutline): CarPart[] {
  const surfaces = [...lowerBody(outline), upperBody(outline).body];
  return surfaces.map((surface) => part("6", "body", surface));
}

function seats(outline: BodyOutline): CarPart[] {
  const floor = outline.bottom + 0.29;
  const [frontRow, ...rearRows] = outline.seatRows;
  const frontSeats = sides.flatMap((side) => seat([frontRow, floor, side * 0.36], 0.26));
  const benches = rearRows.flatMap((row) => seat([row, floor, 0], 0.95));
  return [...frontSeats, ...benches];
}

function seat([x, y, z]: Position, width: number): CarPart[] {
  const cushion = new CapsuleGeometry(0.075, width, 6, 14).rotateX(quarterTurn).scale(3, 1, 1);
  const back = new CapsuleGeometry(0.07, width, 6, 14).rotateX(quarterTurn).scale(1, 4, 1).rotateZ(0.2);
  const headrest = new CapsuleGeometry(0.055, 0.1, 6, 12).rotateX(quarterTurn);
  return [
    part("7", "dark", cushion, [x + 0.12, y, z]),
    part("7", "dark", back, [x - 0.17, y + 0.3, z]),
    part("7", "dark", headrest, [x - 0.26, y + 0.67, z]),
  ];
}

function exhaust(outline: BodyOutline): CarPart[] {
  const [rear] = lengthRange(outline);
  const [rearWheel, frontWheel] = outline.wheels;
  const y = outline.bottom + 0.02;
  const overAxle = outline.wheelRadius + 0.17;
  const pipe = tube(
    [
      [frontWheel, y + 0.3, -0.1],
      [frontWheel - 0.35, y + 0.05, -0.1],
      [0.2, y, -0.12],
      [rearWheel + 0.45, y, -0.12],
      [rearWheel, overAxle, -0.25],
      [rearWheel - 0.42, y + 0.09, -0.4],
      [rear - 0.05, y + 0.05, -0.45],
    ],
    0.03,
  );
  const catalyst = new CapsuleGeometry(0.085, 0.4, 8, 20).rotateZ(quarterTurn);
  const silencer = new CapsuleGeometry(0.11, 0.32, 8, 20).rotateX(quarterTurn);
  return [
    part("8", "metal", pipe),
    part("8", "metal", catalyst, [0.1, y, -0.12]),
    part("8", "metal", silencer, [rearWheel - 0.5, y + 0.09, -0.36]),
  ];
}

function wheelPlaces({ wheels }: BodyOutline) {
  return wheels.flatMap((x) => sides.map((side) => ({ x, side })));
}

function tube(points: Position[], radius: number): BufferGeometry {
  const path = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  return new TubeGeometry(path, points.length * 12, radius, 10);
}

function part(
  groupCode: string,
  material: CarMaterial,
  geometry: BufferGeometry,
  position: Position = [0, 0, 0],
): CarPart {
  geometry.translate(...position);
  return { groupCode, material, geometry };
}
