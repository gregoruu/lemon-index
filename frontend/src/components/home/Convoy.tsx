"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import { CarDrawing } from "@/components/home/CarDrawing";
import { carPose, carsInConvoy, failingPlaces, laneOf, type Road } from "@/lib/home/convoy";
import type { LineCar } from "@/lib/home/inspectionLine";

type ConvoyProps = {
  convoy: number;
  car: LineCar;
  road: Road;
  seconds: MotionValue<number>;
};

export function Convoy({ convoy, car, road, seconds }: ConvoyProps) {
  const failing = failingPlaces(car.failureRate);
  const places = Array.from({ length: carsInConvoy }, (_, place) => place);
  return places.map((place) => (
    <DrivingCar
      key={place}
      convoy={convoy}
      place={place}
      fails={failing.includes(place)}
      car={car}
      road={road}
      seconds={seconds}
    />
  ));
}

type DrivingCarProps = ConvoyProps & {
  place: number;
  fails: boolean;
};

function DrivingCar({ convoy, place, fails, car, road, seconds }: DrivingCarProps) {
  const pose = useTransform(seconds, (now) => carPose(road, { convoy, place, fails }, now));
  const transform = useTransform(
    pose,
    ({ x, y, rotation }) => `translate3d(${x}px, ${y}px, 0) rotate(${rotation}deg)`,
  );
  const opacity = useTransform(pose, (current) => current.opacity);
  const color = useTransform(pose, ({ inspected }) =>
    inspected && fails ? "var(--color-chart-second-model)" : car.color,
  );
  const zIndex = useTransform(pose, ({ inspected }) => (inspected && fails ? 30 : 10));
  const style = {
    top: `calc(${laneOf(place)} * var(--lane-height) + 0.5rem)`,
    width: road.carWidth,
    transform,
    opacity,
    zIndex,
    "--car-color": color,
  };
  return (
    <motion.div
      className="line-car absolute left-0"
      data-fails={fails}
      style={style}
    >
      <CarDrawing body={car.body} />
    </motion.div>
  );
}
