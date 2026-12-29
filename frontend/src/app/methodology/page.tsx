import type { Metadata } from "next";
import type { ReactNode } from "react";
import { ExampleTable } from "@/components/methodology/ExampleTable";
import { LemonBand } from "@/components/ui/LemonBand";
import { strings } from "@/strings";

export const metadata: Metadata = {
  title: strings.methodology.title,
  description: strings.methodology.description,
};

export default function MethodologyPage() {
  const texts = strings.methodology;
  return (
    <main className="space-y-6">
      <LemonBand className="pt-6 [--band-below:5rem] sm:pt-10">
        <header className="space-y-5">
          <h1 className="display text-[clamp(2rem,11vw,3rem)] sm:text-7xl">{texts.title}</h1>
          <p className="max-w-2xl text-lg text-ink-secondary">{texts.description}</p>
        </header>
      </LemonBand>
      <div className="divide-y divide-neutral-200 rounded-3xl border border-neutral-200 bg-white px-6">
        <DataSection />
        <FailingSection />
        <AgeSection />
        <SampleSizeSection />
        <FaultsSection />
        <ModelsSection />
        <LimitsSection />
      </div>
    </main>
  );
}

function DataSection() {
  const texts = strings.methodology.data;
  return (
    <Section heading={texts.heading}>
      <p>{texts.source}</p>
      <p>{texts.years}</p>
      <p>{texts.cars}</p>
      <p className="flex flex-wrap gap-x-6 gap-y-2">
        <a href="https://andmed.eesti.ee/datasets/maismaasoidukite-tehnoulevaatused-eestis">
          {texts.datasetLink}
        </a>
        <a href="https://creativecommons.org/licenses/by/4.0/">{texts.licenceLink}</a>
      </p>
    </Section>
  );
}

function FailingSection() {
  const texts = strings.methodology.failing;
  return (
    <Section heading={texts.heading}>
      <p>{texts.firstAttempt}</p>
      <p>{texts.decisionsIntro}</p>
      <ul className="list-disc space-y-1 pl-5">
        {texts.decisions.map((decision) => (
          <li key={decision.code}>
            {decision.name} <span className="text-sm text-ink-secondary">({decision.code})</span>
          </li>
        ))}
      </ul>
      <p>{texts.inspectionResult}</p>
    </Section>
  );
}

function AgeSection() {
  const texts = strings.methodology.age;
  return (
    <Section heading={texts.heading}>
      <p>{texts.age}</p>
      <p>{texts.sameAge}</p>
      <p>{texts.averageCar}</p>
    </Section>
  );
}

function SampleSizeSection() {
  const texts = strings.methodology.sampleSize;
  return (
    <Section heading={texts.heading}>
      <p>{texts.minimum}</p>
      <p>{texts.interval}</p>
      <p>{texts.comparison}</p>
      <ExampleTable />
    </Section>
  );
}

function FaultsSection() {
  const texts = strings.methodology.faults;
  return (
    <Section heading={texts.heading}>
      <p>{texts.levels}</p>
      <p>{texts.groups}</p>
    </Section>
  );
}

function ModelsSection() {
  const texts = strings.methodology.models;
  return (
    <Section heading={texts.heading}>
      <p>{texts.families}</p>
      <p>{texts.generations}</p>
    </Section>
  );
}

function LimitsSection() {
  const texts = strings.methodology.limits;
  return (
    <Section heading={texts.heading}>
      <dl className="space-y-3">
        {texts.items.map((item) => (
          <div key={item.name} className="sm:grid sm:grid-cols-[9rem_1fr]">
            <dt className="font-medium">{item.name}</dt>
            <dd>{item.text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 py-6 lg:grid-cols-[17rem_1fr] lg:gap-8 lg:py-8">
      <h2 className="text-lg font-semibold">{heading}</h2>
      <div className="max-w-2xl min-w-0 space-y-3 leading-relaxed">{children}</div>
    </section>
  );
}
