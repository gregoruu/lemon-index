"use client";

import { motion } from "motion/react";
import Link from "next/link";
import type { Generation } from "@/lib/api/models";
import { generationPath, generationYears, modelPath } from "@/lib/model/modelPage";
import { strings } from "@/strings";

type GenerationTabsProps = {
  makeSlug: string;
  modelSlug: string;
  generations: Generation[];
  activeSlug?: string;
};

type Tab = {
  key: string;
  title: string;
  years?: string;
  href: string;
  active: boolean;
};

export function GenerationTabs({ makeSlug, modelSlug, generations, activeSlug }: GenerationTabsProps) {
  const tabs = tabsOf(makeSlug, modelSlug, generations, activeSlug);
  return (
    <nav aria-label={strings.generationTabs.label} className="flex flex-wrap items-center gap-1">
      {tabs.map((tab) => (
        <GenerationTab key={tab.key} tab={tab} />
      ))}
    </nav>
  );
}

function tabsOf(
  makeSlug: string,
  modelSlug: string,
  generations: Generation[],
  activeSlug: string | undefined,
): Tab[] {
  const allYearsHref = modelPath(makeSlug, modelSlug);
  const allYears: Tab = {
    key: "all",
    title: strings.generationTabs.allYears,
    href: allYearsHref,
    active: activeSlug === undefined,
  };
  const newestFirst = generations.toReversed();
  const generationTabs = newestFirst.map((generation) => {
    const href = generationPath(makeSlug, modelSlug, generation.slug);
    const years = generationYears(generation);
    const active = generation.slug === activeSlug;
    return { key: generation.slug, title: generation.code, years, href, active };
  });
  return [allYears, ...generationTabs];
}

function GenerationTab({ tab }: { tab: Tab }) {
  const current = tab.active ? "page" : undefined;
  return (
    <Link
      href={tab.href}
      scroll={false}
      aria-current={current}
      className="relative rounded-full px-4 py-2 no-underline"
    >
      {tab.active && (
        <motion.div
          layoutId="generationTab"
          transition={{ type: "spring", bounce: 0.3, duration: 0.6 }}
          className="absolute inset-0 rounded-full bg-gray-200"
        />
      )}
      <span className="relative block text-black">
        <span className="font-medium">{tab.title}</span>
        {tab.years && <TabYears years={tab.years} />}
      </span>
    </Link>
  );
}

function TabYears({ years }: { years: string }) {
  return (
    <>
      {" "}
      <span className="ml-1 text-xs text-ink-secondary">{years}</span>
    </>
  );
}
