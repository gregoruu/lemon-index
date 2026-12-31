"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef, useState } from "react";
import { ShareBar } from "@/components/shared/ShareBar";
import { ShareNumbers } from "@/components/shared/ShareNumbers";
import type { FaultGroup, FaultSubgroup } from "@/lib/api/models";
import type { BodyShape } from "@/lib/car/bodyShape";
import type { CarView } from "@/lib/car/carView";
import { formatCount, formatPercent } from "@/lib/format";
import { shownStep } from "@/lib/home/storySteps";
import { barScaleMaximum, faultGroupName, faultSubgroupName } from "@/lib/model/faultGroups";
import { cn } from "@/lib/utils";
import { strings } from "@/strings";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type StoryStep = {
  faultGroup: FaultGroup;
  subgroups: FaultSubgroup[];
};

type FaultStoryProps = {
  name: string;
  href: string;
  years: string;
  inspectionResults: string;
  bodyShape: BodyShape;
  steps: StoryStep[];
};

export function FaultStory({ name, href, years, inspectionResults, bodyShape, steps }: FaultStoryProps) {
  const texts = strings.home.story;
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const [step, setStep] = useState(0);
  const groupCodes = steps.map(({ faultGroup }) => faultGroup.code);
  const maximum = barScaleMaximum(steps.flatMap(({ subgroups }) => subgroups));

  useGSAP(
    () => {
      let left = false;
      let view: CarView | undefined;
      let showProgress = () => {};

      const trigger = ScrollTrigger.create({
        trigger: stepsRef.current,
        start: "top center",
        end: "bottom center",
        onUpdate: ({ progress }) => {
          setStep(shownStep(steps.length, progress));
          showProgress();
        },
      });

      async function loadCar() {
        const { createCarView } = await import("@/lib/car/carView");
        const { storyPose } = await import("@/lib/home/faultStory");
        const container = stageRef.current;
        if (left || view || !container) {
          return;
        }
        const highlightColor = getComputedStyle(container).color;
        const created = createCarView({ container, shape: bodyShape, highlightColor, draggable: false });
        view = created;
        showProgress = () => {
          const { direction, highlights } = storyPose(groupCodes, trigger.progress);
          created.look(direction);
          created.highlight(highlights);
        };
        showProgress();
      }

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top bottom+=600",
        once: true,
        onEnter: () => void loadCar().catch(() => {}),
      });

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        for (const item of gsap.utils.toArray<HTMLElement>(".story-step")) {
          gsap.from(item.children, {
            y: 60,
            opacity: 0,
            stagger: 0.08,
            ease: "none",
            scrollTrigger: { trigger: item, start: "top 85%", end: "top 50%", scrub: 0.4 },
          });
        }
      });

      return () => {
        left = true;
        view?.remove();
      };
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="fault-story relative left-1/2 w-screen -translate-x-1/2 bg-asphalt text-white before:absolute before:inset-x-0 before:top-0 before:h-[3px] before:bg-[repeating-linear-gradient(90deg,var(--color-lemon)_0_46px,transparent_46px_92px)] [--color-ink-secondary:#b4b6ba] [--color-ink:white]"
    >
      <div className="mx-auto max-w-6xl px-4 pt-20 sm:pt-24">
        <h2 className="display max-w-4xl text-4xl sm:text-7xl">{texts.heading}</h2>
        <p className="mt-6 max-w-2xl text-xl">{texts.mostInspected(name, inspectionResults, years)}</p>
        <p className="mt-3 max-w-2xl text-lg text-white/70">{texts.description}</p>
        <p className="mt-3 max-w-2xl text-lg text-white/70">{texts.sameAge(name)}</p>
      </div>
      <div className="mx-auto max-w-6xl px-4 lg:-mt-24 lg:grid lg:grid-cols-[1fr_24rem] lg:gap-8">
        <div className="sticky top-0 z-10 h-[42svh] bg-asphalt lg:h-svh lg:bg-transparent">
          <div ref={stageRef} aria-hidden="true" className="story-car h-full text-lemon lg:-ml-24 lg:h-[calc(100%-15rem)]" />
          <StoryOverview steps={steps} shown={step} />
        </div>
        <ol ref={stepsRef}>
          {steps.map(({ faultGroup, subgroups }) => (
            <li
              key={faultGroup.code}
              className="story-step flex min-h-[54svh] flex-col justify-center py-8 lg:min-h-[80svh]"
            >
              <h3 className="text-xl font-medium">{faultGroupName(faultGroup.code)}</h3>
              <p className="display mt-2 text-7xl text-lemon tabular-nums sm:text-8xl">
                {formatPercent(faultGroup.share)}
              </p>
              <p className="mt-4 text-lg text-white/70">
                {texts.averageCar(formatPercent(faultGroup.averageShare))}
              </p>
              <p className="mt-1 text-sm text-white/70">
                {strings.faultGroups.inspectionResults(
                  formatCount(faultGroup.vehiclesWithFault),
                  formatCount(faultGroup.vehicles),
                )}
              </p>
              <ul className="mt-6 space-y-3">
                {subgroups.map((subgroup) => (
                  <li key={subgroup.code} className="text-sm">
                    <div className="flex items-baseline justify-between gap-4">
                      <span>{faultSubgroupName(subgroup.code)}</span>
                      <ShareNumbers entry={subgroup} className="whitespace-nowrap" />
                    </div>
                    <ShareBar
                      share={subgroup.share}
                      averageShare={subgroup.averageShare}
                      maximum={maximum}
                      color="var(--color-lemon)"
                      className="h-5"
                      barClassName="h-2"
                    />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-24">
        <Link
          href={href}
          className="inline-flex rounded-full bg-lemon px-7 py-4 text-lg font-semibold text-asphalt no-underline transition hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          {texts.open(name)}
        </Link>
      </div>
    </section>
  );
}

function StoryOverview({ steps, shown }: { steps: StoryStep[]; shown: number }) {
  const maximum = barScaleMaximum(steps.map(({ faultGroup }) => faultGroup));
  return (
    <ul aria-hidden="true" className="story-overview hidden max-w-lg space-y-3 lg:block">
      {steps.map(({ faultGroup }, index) => (
        <li
          key={faultGroup.code}
          className={cn(
            "grid grid-cols-[15rem_1fr_3rem] items-center gap-4 text-sm transition-opacity duration-300",
            index !== shown && "opacity-45",
          )}
        >
          <span>{faultGroupName(faultGroup.code)}</span>
          <ShareBar
            share={faultGroup.share}
            averageShare={faultGroup.averageShare}
            maximum={maximum}
            color={index === shown ? "var(--color-lemon)" : "white"}
            className="h-5"
            barClassName="h-2"
          />
          <span className="text-right font-semibold tabular-nums">{formatPercent(faultGroup.share)}</span>
        </li>
      ))}
    </ul>
  );
}
