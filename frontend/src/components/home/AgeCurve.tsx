"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { type PointerEvent, useId, useRef, useState } from "react";
import { AgeFaults } from "@/components/home/AgeFaults";
import { isPageGliding, movePageBy } from "@/components/motion/pageScroll";
import { useElementSize } from "@/hooks/useElementSize";
import type { AgeFailureRate } from "@/lib/api/models";
import { formatCount, formatPercent } from "@/lib/format";
import { faultsAtAge } from "@/lib/home/ageFaults";
import { faultGroupName } from "@/lib/model/faultGroups";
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
        ScrollTrigger.refresh();
        return () => ScrollTrigger.removeEventListener("scrollEnd", releasePage);
      });
    },
    { scope: sectionRef, dependencies: [lastIndex] },
  );

  return (
    <section
      ref={sectionRef}
      id="failures-by-age"
      className="age-curve relative left-1/2 w-screen -translate-x-1/2 bg-asphalt text-white motion-safe:h-[180svh] [--color-chart-grid:#38393c] [--color-ink-secondary:#b4b6ba]"
    >
      <div ref={stageRef} className="top-0 motion-safe:sticky motion-safe:h-svh">
        <div className="mx-auto flex h-full max-w-6xl flex-col gap-4 px-4 pt-8 pb-6 sm:gap-8 sm:pt-14 sm:pb-10">
          <div>
            <h2 className="display max-w-4xl text-[clamp(1.75rem,8vw,2.25rem)] sm:text-5xl xl:text-6xl">
              {texts.heading}
            </h2>
            <p className="mt-2 text-ink-secondary sm:mt-3 sm:text-lg">{texts.description(years)}</p>
          </div>
          <div className="grid min-h-0 flex-1 gap-x-12 gap-y-4 grid-rows-[auto_minmax(0,1fr)_auto] lg:max-h-[34rem] lg:grid-cols-[1fr_21rem] lg:grid-rows-[auto_1fr]">
            <div aria-hidden="true" className="flex items-end justify-between gap-4 tabular-nums lg:block">
              <p className="age-rate display shrink-0 text-5xl whitespace-nowrap text-lemon lg:text-7xl">{formatPercent(shown.failureRate)}</p>
              <p className="text-right text-sm lg:mt-3 lg:text-left lg:text-base">
                <span className="block font-medium">{texts.age(shown.age)}</span>
                <span className="block text-ink-secondary">{texts.results(formatCount(shown.vehicles))}</span>
              </p>
            </div>
            <div className="min-h-44 motion-reduce:h-96 lg:order-first lg:row-span-2">
              <Curve ages={ages} position={position} onPoint={setPointedTo} />
            </div>
            <AgeFaults ages={ages} index={Math.round(position)} />
          </div>
          <ul className="sr-only">
            {ages.map(({ age, failureRate }, index) => (
              <li key={age}>
                {texts.failed(age, formatPercent(failureRate))}
                {faultsAtAge(ages, index).map(({ code, share }) => (
                  <span key={code}>{`, ${faultGroupName(code)} ${formatPercent(share)}`}</span>
                ))}
              </li>
            ))}
          </ul>
        </div>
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
  const { ref, width, height: boxHeight } = useElementSize<HTMLDivElement>();
  const clipId = useId();
  const labelWidth = 44;
  const axisHeight = 52;
  const height = Math.max(0, boxHeight - axisHeight);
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
    <div ref={ref} aria-hidden="true" className="relative h-full">
      {height > 0 && (
        <svg
          width={width}
          height={boxHeight}
          className="absolute inset-0 overflow-visible text-xs text-ink-secondary"
          onPointerMove={pointTo}
          onPointerLeave={() => onPoint(undefined)}
        >
          <rect width={width} height={boxHeight} fill="transparent" />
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
                stroke="white"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            </g>
            <circle cx={x} cy={y} r="8" fill="white" stroke="var(--color-asphalt)" strokeWidth="3" />
          </g>
        </svg>
      )}
    </div>
  );
}
