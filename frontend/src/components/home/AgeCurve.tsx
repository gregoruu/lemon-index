"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type PointerEvent, useId, useRef, useState } from "react";
import { isPageGliding, movePageBy } from "@/components/motion/pageScroll";
import { useElementWidth } from "@/hooks/useElementWidth";
import type { AgeFailureRate } from "@/lib/api/models";
import { formatPercent } from "@/lib/format";
import { areaPath, gridRates, heightOf, linePath, pointAt } from "@/lib/home/ageCurve";
import { strings } from "@/strings";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type AgeCurveProps = {
  ages: AgeFailureRate[];
  years: string;
};

export function AgeCurve({ ages, years }: AgeCurveProps) {
  const texts = strings.home.age;
  const lastIndex = ages.length - 1;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [scrolledTo, setScrolledTo] = useState(lastIndex);
  const [pointedTo, setPointedTo] = useState<number>();
  const position = pointedTo ?? scrolledTo;
  const shown = ages[Math.round(position)];

  useGSAP(
    () => {
      let isDrawn = false;
      let isReleased = false;

      function drawTo({ progress }: ScrollTrigger) {
        const part = Math.min(1, progress / 0.9);
        isDrawn = isDrawn || part === 1;
        setScrolledTo(isDrawn ? lastIndex : part * lastIndex);
      }

      function releasePage() {
        const section = sectionRef.current;
        const stage = stageRef.current;
        if (!isDrawn || isReleased || !section || !stage) {
          return;
        }
        isReleased = true;
        const page = document.documentElement;
        page.style.overflowAnchor = "none";
        const before = stage.getBoundingClientRect().top;
        section.style.height = "100svh";
        const after = stage.getBoundingClientRect().top;
        movePageBy(after - before);
        ScrollTrigger.refresh();
        requestAnimationFrame(() => page.style.removeProperty("overflow-anchor"));
      }

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top 30%",
          end: "bottom bottom",
          onUpdate: (trigger) => {
            setPointedTo(undefined);
            drawTo(trigger);
            if (trigger.direction < 0 && isPageGliding()) {
              queueMicrotask(releasePage);
            }
          },
          onRefresh: drawTo,
        });
        ScrollTrigger.addEventListener("scrollEnd", releasePage);
        return () => ScrollTrigger.removeEventListener("scrollEnd", releasePage);
      });
    },
    { scope: sectionRef, dependencies: [lastIndex] },
  );

  return (
    <section ref={sectionRef} className="age-curve motion-safe:h-[180svh]">
      <div
        ref={stageRef}
        className="top-0 flex flex-col justify-center gap-8 py-16 motion-safe:sticky motion-safe:h-svh"
      >
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_auto]">
          <div>
            <h2 className="display max-w-3xl text-[clamp(2rem,9vw,2.5rem)] sm:text-6xl">{texts.heading}</h2>
            <p className="mt-4 max-w-xl text-lg text-ink-secondary">{texts.description(years)}</p>
          </div>
          <p aria-hidden="true" className="tabular-nums lg:text-right">
            <span className="block text-lg">{texts.age(shown.age)}</span>
            <span className="age-rate display block text-6xl sm:text-8xl">{formatPercent(shown.failureRate)}</span>
          </p>
        </div>
        <Curve ages={ages} position={position} onPoint={setPointedTo} />
        <ul className="sr-only">
          {ages.map(({ age, failureRate }) => (
            <li key={age}>{texts.failed(age, formatPercent(failureRate))}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

type CurveProps = {
  ages: AgeFailureRate[];
  position: number;
  onPoint: (position: number | undefined) => void;
};

function Curve({ ages, position, onPoint }: CurveProps) {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const clipId = useId();
  const labelWidth = 44;
  const height = 340;
  const rates = gridRates(ages);
  const size = { width: Math.max(0, width - labelWidth - 12), height, highestRate: rates[rates.length - 1] };
  const { x, y } = pointAt(ages, position, size);

  function pointTo(event: PointerEvent<SVGSVGElement>) {
    if (event.pointerType !== "mouse") {
      return;
    }
    const { left } = event.currentTarget.getBoundingClientRect();
    const part = (event.clientX - left - labelWidth) / size.width;
    const index = Math.round(part * (ages.length - 1));
    onPoint(Math.min(ages.length - 1, Math.max(0, index)));
  }

  return (
    <div ref={ref} aria-hidden="true" className="h-96">
      {width > 0 && (
        <svg
          width={width}
          height={384}
          className="overflow-visible text-xs text-ink-secondary"
          onPointerMove={pointTo}
          onPointerLeave={() => onPoint(undefined)}
        >
          <rect width={width} height={384} fill="transparent" />
          <clipPath id={clipId}>
            <rect x={-4} y={-10} width={x + 4} height={height + 20} />
          </clipPath>
          <g transform={`translate(${labelWidth} 8)`}>
            {rates.map((rate) => (
              <g key={rate} transform={`translate(0 ${heightOf(rate, size)})`}>
                <line x2={size.width} stroke="var(--color-chart-grid)" />
                <text x={-10} dy="0.32em" textAnchor="end" fill="currentColor">
                  {Math.round(rate * 100)}%
                </text>
              </g>
            ))}
            {ages.map(({ age }, index) => {
              const isLabelled = age % 4 === 0;
              return (
                isLabelled && (
                  <text
                    key={age}
                    x={pointAt(ages, index, size).x}
                    y={height + 22}
                    textAnchor="middle"
                    fill="currentColor"
                  >
                    {age}
                  </text>
                )
              );
            })}
            <text x={size.width / 2} y={height + 42} textAnchor="middle" fill="currentColor">
              {strings.home.age.axis}
            </text>
            <g clipPath={`url(#${clipId})`}>
              <path d={areaPath(ages, size)} fill="var(--color-lemon)" />
              <path
                d={linePath(ages, size)}
                fill="none"
                stroke="var(--color-ink)"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </g>
            <circle cx={x} cy={y} r="8" fill="var(--color-ink)" stroke="white" strokeWidth="3" />
          </g>
        </svg>
      )}
    </div>
  );
}
