"use client";

import { useAnimationFrame, useMotionValue, useMotionValueEvent } from "motion/react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Convoy } from "@/components/home/Convoy";
import { InspectionRoad } from "@/components/home/InspectionRoad";
import { useElementWidth } from "@/hooks/useElementWidth";
import { usePrefersLessMotion } from "@/hooks/usePrefersLessMotion";
import { convoyAtGate, convoysOnRoad, openingSeconds, roadOf, stillSeconds } from "@/lib/home/convoy";
import { formatPercent } from "@/lib/format";
import type { LineCar } from "@/lib/home/inspectionLine";
import { strings } from "@/strings";

export function InspectionLine({ cars }: { cars: LineCar[] }) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const road = useMemo(() => roadOf(width), [width]);
  const seconds = useMotionValue(0);
  const prefersStill = usePrefersLessMotion();
  const [chosenToPlay, setChosenToPlay] = useState<boolean>();
  const [convoys, setConvoys] = useState<number[]>([]);
  const [atGate, setAtGate] = useState(0);
  const playing = chosenToPlay ?? !prefersStill;
  const measured = width > 0;

  useEffect(() => {
    if (measured && seconds.get() === 0) {
      seconds.set(prefersStill ? stillSeconds(road) : openingSeconds(road));
    }
  }, [measured, prefersStill, road, seconds]);

  useMotionValueEvent(seconds, "change", (now) => {
    const onRoad = convoysOnRoad(road, now);
    setConvoys((shown) => (shown.join() === onRoad.join() ? shown : onRoad));
    setAtGate(convoyAtGate(road, now));
  });

  useAnimationFrame((_, milliseconds) => {
    if (playing && measured) {
      const longestStep = 50;
      seconds.set(seconds.get() + Math.min(milliseconds, longestStep) / 1000);
    }
  });

  return (
    <section>
      <CarResult car={cars[atGate % cars.length]} />
      <InspectionRoad ref={ref}>
        {convoys.map((convoy) => (
          <Convoy
            key={convoy}
            convoy={convoy}
            car={cars[convoy % cars.length]}
            road={road}
            seconds={seconds}
          />
        ))}
      </InspectionRoad>
      <button
        type="button"
        aria-label={playing ? strings.home.line.pause : strings.home.line.play}
        onClick={() => setChosenToPlay(!playing)}
        className="relative z-40 mx-auto -mt-26 mb-16 flex size-10 cursor-pointer items-center justify-center rounded-full bg-neutral-900 text-white transition outline-none hover:scale-105 hover:bg-neutral-700 focus-visible:ring-2 focus-visible:ring-chart-model focus-visible:ring-offset-2"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
      </button>
    </section>
  );
}

function PauseIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <rect x="2" y="1" width="3.5" height="12" rx="1.2" />
      <rect x="8.5" y="1" width="3.5" height="12" rx="1.2" />
    </svg>
  );
}

function PlayIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor" aria-hidden="true">
      <path d="M3 2.2a1 1 0 0 1 1.5-.87l7.5 4.8a1 1 0 0 1 0 1.74l-7.5 4.8A1 1 0 0 1 3 11.8Z" />
    </svg>
  );
}

function CarResult({ car }: { car: LineCar }) {
  const texts = strings.home.line;
  const failureRate = formatPercent(car.failureRate);
  const averageRate = formatPercent(car.averageFailureRate);
  return (
    <p className="h-24 text-center tabular-nums">
      <Link href={car.href} className="inline-block no-underline">
        <span className="block sm:text-lg">{texts.car(car.name, car.years)}</span>{" "}
        <span className="block text-2xl font-semibold sm:text-3xl">{texts.failed(failureRate)}</span>{" "}
        <span className="block text-sm text-ink-secondary sm:text-base">
          {texts.averageCar(car.years, averageRate)}
        </span>
      </Link>
    </p>
  );
}
