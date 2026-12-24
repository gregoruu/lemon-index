export type Road = {
  width: number;
  carWidth: number;
  spacing: number;
  speed: number;
  fallDepth: number;
};

export type ConvoyCar = {
  convoy: number;
  place: number;
  fails: boolean;
};

export type CarPose = {
  x: number;
  y: number;
  rotation: number;
  opacity: number;
  inspected: boolean;
};

export const carsInConvoy = 20;

export function roadOf(width: number): Road {
  const narrow = width < 640;
  const carWidth = narrow ? 74 : 118;
  return {
    width,
    carWidth,
    spacing: carWidth * 1.12,
    speed: narrow ? 105 : 190,
    fallDepth: narrow ? 270 : 400,
  };
}

export function failingPlaces(failureRate: number): number[] {
  const mixedPlaces = [7, 12, 3, 18, 9, 14, 1, 16, 5, 10, 0, 19, 6, 13, 2, 17, 8, 15, 4, 11];
  const failedCars = Math.round(failureRate * carsInConvoy);
  return mixedPlaces.slice(0, failedCars);
}

export function openingSeconds({ width, carWidth, speed }: Road): number {
  return (width * 0.4 + carWidth) / speed;
}

export function stillSeconds(road: Road): number {
  const [firstToFail] = failingPlaces(1);
  const drivenAtStart = drivenDistance(road, { convoy: 0, place: firstToFail, fails: true }, 0);
  const secondsToFall = (fallStartOf(road) - drivenAtStart) / road.speed;
  const midFall = 0.65;
  return secondsToFall + midFall;
}

export function convoyAtGate(road: Road, seconds: number): number {
  const firstCarAtGate = (road.width / 2 + road.carWidth / 2) / road.speed;
  const convoy = Math.floor((seconds - firstCarAtGate) / secondsBetweenConvoys(road));
  return Math.max(0, convoy);
}

export function convoysOnRoad(road: Road, seconds: number): number[] {
  const between = secondsBetweenConvoys(road);
  const secondsOnRoad = (road.width + road.carWidth + convoyLength(road)) / road.speed;
  const newest = Math.floor(seconds / between);
  const oldest = Math.max(0, Math.ceil((seconds - secondsOnRoad) / between));
  const convoys: number[] = [];
  for (let convoy = oldest; convoy <= newest; convoy++) {
    convoys.push(convoy);
  }
  return convoys;
}

export function carPose(road: Road, car: ConvoyCar, seconds: number): CarPose {
  const x = drivenDistance(road, car, seconds);
  const inspected = x >= gateOf(road);
  const fallStart = fallStartOf(road);
  if (car.fails && x > fallStart) {
    const secondsFalling = (x - fallStart) / road.speed;
    return fallingPose(road, fallStart, secondsFalling);
  }
  return { x, y: 0, rotation: 0, opacity: 1, inspected };
}

function gateOf({ width, carWidth }: Road): number {
  return (width - carWidth) / 2;
}

function fallStartOf(road: Road): number {
  return gateOf(road) + road.carWidth * 1.15;
}

function drivenDistance(road: Road, { convoy, place }: ConvoyCar, seconds: number): number {
  const column = Math.floor(place / 2);
  const lane = laneOf(place);
  const secondsDriven = seconds - convoy * secondsBetweenConvoys(road);
  const placeInConvoy = (column + lane * 0.35) * road.spacing;
  return secondsDriven * road.speed - road.carWidth - placeInConvoy;
}

export function laneOf(place: number): number {
  return place % 2;
}

function fallingPose(road: Road, start: number, seconds: number): CarPose {
  const { carWidth, fallDepth } = road;
  const hopSeconds = 0.18;
  const fallSeconds = 0.95;
  const hop = Math.min(seconds / hopSeconds, 1);
  const fall = Math.min(Math.max(seconds - hopSeconds, 0) / fallSeconds, 1);
  const gravity = fall * fall;
  return {
    x: start + carWidth * (hop * 0.12 + fall * 0.5),
    y: -carWidth * 0.09 * hop + fallDepth * gravity,
    rotation: -5 * hop + 63 * gravity,
    opacity: Math.min((1 - fall) * 5, 1),
    inspected: true,
  };
}

function secondsBetweenConvoys(road: Road): number {
  return (convoyLength(road) + road.carWidth) / road.speed;
}

function convoyLength({ spacing }: Road): number {
  return (carsInConvoy / 2) * spacing;
}
