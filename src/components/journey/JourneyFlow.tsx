"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, type ReactNode } from "react";
import { getArtwork, JOURNEY_IDS } from "@/data/artworks";
import { ROUTES } from "@/data/routes";
import type { Artwork } from "@/data/types";
import { isRecorded } from "@/lib/rosie";
import { useExperience } from "@/store/experience";

const STAGES = ["Notice", "Question", "Discover", "Connect"] as const;
type Stage = (typeof STAGES)[number];

function stageFor(index: number, total: number): Stage {
  if (index === 0) return "Notice";
  if (index === 1) return "Question";
  if (index === 2) return "Discover";
  if (index === 3) return "Connect";
  if (index === total - 1) return "Connect";
  return index % 2 === 0 ? "Discover" : "Connect";
}

function promptFor(work: Artwork, stage: Stage): string {
  if (stage === "Notice") {
    return work.observationQuestions[0] || "What do you notice?";
  }
  if (stage === "Question") {
    return (
      work.observationQuestions[1] ||
      work.observationQuestions[0] ||
      work.discussionQuestions[0] ||
      "What question does this picture raise for you?"
    );
  }
  if (stage === "Discover") {
    if (isRecorded(work.findThisChallenge?.prompt)) {
      return work.findThisChallenge.prompt;
    }
    return "Look closer. What detail did you not see at first?";
  }
  if (isRecorded(work.whyItMatters)) return work.whyItMatters;
  return "What idea from this picture do you want to carry with you?";
}

export function JourneyFlow() {
  return (
    <Suspense fallback={<JourneyShell>Loading the journey…</JourneyShell>}>
      <JourneyFlowInner />
    </Suspense>
  );
}

function JourneyFlowInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = useExperience((state) => state.role ?? "student");

  const works = useMemo(
    () => JOURNEY_IDS.map((id) => getArtwork(id)).filter((work): work is Artwork => Boolean(work)),
    [],
  );

  if (works.length === 0) {
    return (
      <JourneyShell>
        <h1 className="display text-3xl text-[var(--forest)]">Picture not found</h1>
        <p className="mt-4 text-[var(--ink-soft)]">
          This journey’s artworks are not in the collection yet.
        </p>
        <p className="mt-6">
          <Link
            href={ROUTES.look}
            className="text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4"
          >
            Return to the picture wall
          </Link>
        </p>
      </JourneyShell>
    );
  }

  const rawStep = Number(searchParams.get("step") ?? "0");
  const step = Number.isFinite(rawStep)
    ? Math.min(Math.max(rawStep, 0), works.length - 1)
    : 0;
  const work = works[step];
  const stage = stageFor(step, works.length);
  const prompt = promptFor(work, stage);
  const isLast = step === works.length - 1;

  function continueJourney() {
    if (isLast) {
      router.push(ROUTES.reflect);
      return;
    }
    router.push(`${ROUTES.journey}?step=${step + 1}`);
  }

  return (
    <JourneyShell>
      <h1 className="text-xs uppercase tracking-[0.2em] text-[var(--walnut)]">
        My Crystal Bridges Journey · {step + 1} of {works.length}
      </h1>
      <p className="mt-2 text-sm text-[var(--forest)]">{stage}</p>
      <h2 className="display mt-2 text-3xl text-[var(--forest)]">{work.title}</h2>
      <p className="mt-1 text-[var(--ink-soft)]">
        {work.artist}
        {isRecorded(work.date) ? ` · ${work.date}` : ""}
      </p>

      <figure className="mt-6 overflow-hidden rounded-sm bg-[var(--paper-deep)] ring-1 ring-[var(--frame)]/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={work.image || `/artworks/${work.id}.jpg`}
          alt={`${work.title} by ${work.artist}`}
          className="mx-auto block max-h-[min(70vh,40rem)] w-full object-contain"
        />
      </figure>

      <p className={`mt-6 max-w-prose ${role === "student" ? "text-lg" : ""}`}>
        {stage === "Notice" ? "Look first. " : null}
        {prompt}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={continueJourney}
          className="rounded-sm bg-[var(--forest)] px-5 py-3 text-[var(--label)]"
        >
          {isLast ? "Continue to reflect" : "Continue"}
        </button>
        <Link
          href={ROUTES.artwork(work.id)}
          className="text-[var(--walnut)] underline decoration-[var(--gold)] underline-offset-4"
        >
          Open the picture
        </Link>
      </div>
    </JourneyShell>
  );
}

function JourneyShell({ children }: { children: ReactNode }) {
  return (
    <main id="main" className="mx-auto max-w-3xl px-4 py-12 text-[var(--ink)]">
      {children}
    </main>
  );
}
