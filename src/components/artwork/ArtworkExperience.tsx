"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Artwork, LearningGoal, VisitorRole } from "@/data/types";
import { ROUTES } from "@/data/routes";
import { isRecorded } from "@/lib/rosie";
import { useExperience } from "@/store/experience";
import { AskRosie } from "@/components/rosie/AskRosie";
import { HotspotImage } from "@/components/artwork/HotspotImage";
import { LayerNav, type ArtworkLayer } from "@/components/artwork/LayerNav";

type ArtworkExperienceProps = {
  work: Artwork;
  prev?: Artwork;
  next?: Artwork;
};

function roleOf(role: VisitorRole | null): VisitorRole {
  return role ?? "student";
}

function goalOf(goal: LearningGoal | null): LearningGoal {
  return goal ?? "discover";
}

function onViewLabel(onView: Artwork["onView"]): string {
  if (onView === true) return "On view";
  if (onView === false) return "Not currently on view";
  return "On-view status unavailable";
}

export function ArtworkExperience({ work, prev, next }: ArtworkExperienceProps) {
  const role = useExperience((state) => roleOf(state.role));
  const goal = useExperience((state) => goalOf(state.goal));
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);

  const hideDeeper = goal === "quick-tour";
  const shortenDeeper = role === "student" && goal !== "deeper";
  const showFullDeeper = role === "teacher" || goal === "deeper";

  const layers = useMemo<ArtworkLayer[]>(() => {
    const list: ArtworkLayer[] = ["look", "discover", "think", "connect"];
    if (!hideDeeper) list.push("deeper");
    return list;
  }, [hideDeeper]);

  const [layer, setLayer] = useState<ArtworkLayer>("look");
  const [foundIt, setFoundIt] = useState(false);
  const current = layers.includes(layer) ? layer : "look";

  const observation =
    work.observationQuestions[0] ||
    (language === "es" ? "¿Qué notas?" : "What do you notice?");
  const followUp =
    language === "es" ? "¿Qué te hace pensar eso?" : "What makes you think that?";

  const thinkPrompt = thinkCopy(work, role);
  const fact = work.interestingFacts.find(isRecorded);
  const deeperBody = deeperCopy(work, { showFullDeeper, shortenDeeper, simplified });

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_20.5rem] lg:px-6">
        <article id="main" tabIndex={-1}>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--walnut)]">
            Crystal Bridges Picture Museum
          </p>
          <h1 className="display mt-2 text-3xl text-[var(--forest)] sm:text-4xl">
            {work.title}
          </h1>
          <p className="mt-2 text-lg text-[var(--ink-soft)]">
            {work.artist}
            {isRecorded(work.artistDates) ? `, ${work.artistDates}` : ""}
          </p>

          <dl className="mt-4 grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            <Meta label="Date" value={work.date} />
            <Meta label="Medium" value={work.medium} />
            <Meta label="Dimensions" value={work.dimensions} />
            <Meta label="Credit" value={work.creditLine} />
            <Meta label="On view" value={onViewLabel(work.onView)} />
            {work.signed ? <Meta label="Signed" value={work.signed} /> : null}
          </dl>

          {isRecorded(work.sourceUrl) ? (
            <p className="mt-3 text-sm">
              <a
                href={work.sourceUrl}
                className="text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4"
                target="_blank"
                rel="noreferrer"
              >
                Crystal Bridges source
              </a>
            </p>
          ) : null}

          {role === "teacher" ? (
            <p className="mt-4 rounded-sm bg-[var(--paper-deep)] px-3 py-2 text-sm">
              Learning focus: look closely at {work.title}
              {work.observationQuestions[0]
                ? ` and discuss: ${work.observationQuestions[0]}`
                : "."}
            </p>
          ) : null}

          {role === "family" && isRecorded(work.lookTogetherPrompt) ? (
            <p className="mt-4 text-[var(--walnut)]">{work.lookTogetherPrompt}</p>
          ) : null}

          {role === "student" ? (
            <p className="mt-4 text-[var(--ink)]">
              {language === "es" ? "Mira el cuadro primero." : "Look at the picture first."}
            </p>
          ) : null}

          {fact ? (
            <p className="mt-3 text-sm text-[var(--ink-soft)]">
              {role === "student" ? "A detail from the museum record: " : "Interesting fact: "}
              {fact}
            </p>
          ) : null}

          <div className="mt-8">
            <LayerNav
              layers={layers}
              current={current}
              onChange={setLayer}
              language={language}
            />
          </div>

          <div
            role="tabpanel"
            id={`layer-panel-${current}`}
            aria-labelledby={`layer-tab-${current}`}
            className="mt-6"
          >
            {current === "look" ? (
              <LookLayer
                work={work}
                observation={observation}
                role={role}
                language={language}
                foundIt={foundIt}
                onFound={() => setFoundIt(true)}
              />
            ) : null}
            {current === "discover" ? (
              <HotspotImage work={work} followUp={followUp} />
            ) : null}
            {current === "think" ? (
              <ThinkLayer work={work} prompt={thinkPrompt} role={role} />
            ) : null}
            {current === "connect" ? (
              <ConnectLayer work={work} simplified={simplified} />
            ) : null}
            {current === "deeper" ? (
              deeperBody ? (
                <details className="rounded-sm border border-[var(--gold)]/40 bg-[var(--label)] px-4 py-3">
                  <summary className="cursor-pointer text-[var(--forest)]">
                    {language === "es" ? "Profundizar" : "Go deeper"}
                  </summary>
                  <p className="mt-3 max-w-prose leading-relaxed">{deeperBody}</p>
                </details>
              ) : (
                <p className="text-[var(--ink-soft)]">
                  The museum record does not include a deeper note for this work.
                </p>
              )
            ) : null}
          </div>

          <nav
            aria-label="More pictures"
            className="mt-10 flex flex-col gap-4 border-t border-[var(--gold)]/40 pt-6 sm:flex-row sm:items-center sm:justify-between"
          >
            {prev ? (
              <Link
                href={ROUTES.artwork(prev.id)}
                className="text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4"
              >
                Previous picture: {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={ROUTES.artwork(next.id)}
                className="text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4 sm:text-right"
              >
                Next picture: {next.title}
              </Link>
            ) : null}
          </nav>

          <p className="mt-6">
            <Link
              href={ROUTES.galleryArtwork(work.id)}
              className="inline-block rounded-sm bg-[var(--forest)] px-5 py-3 text-[var(--label)]"
            >
              Enter the gallery
            </Link>
          </p>
        </article>

        <aside>
          <AskRosie work={work} />
        </aside>
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  if (!isRecorded(value) && label !== "On view") return null;
  return (
    <div>
      <dt className="text-[var(--walnut)]">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function LookLayer({
  work,
  observation,
  role,
  language,
  foundIt,
  onFound,
}: {
  work: Artwork;
  observation: string;
  role: VisitorRole;
  language: "en" | "es";
  foundIt: boolean;
  onFound: () => void;
}) {
  return (
    <div className="space-y-5">
      <figure className="overflow-hidden rounded-sm bg-[var(--paper-deep)] ring-1 ring-[var(--frame)]/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={work.image || `/artworks/${work.id}.jpg`}
          alt={`${work.title} by ${work.artist}`}
          className="mx-auto block h-auto max-h-[min(78vh,52rem)] w-full object-contain"
        />
        {isRecorded(work.photoCredit) ? (
          <figcaption className="px-3 py-2 text-sm text-[var(--ink-soft)]">
            {work.photoCredit}
          </figcaption>
        ) : null}
      </figure>
      <div>
        <p className="text-xl text-[var(--forest)]">
          {language === "es" ? "¿Qué notas?" : "What do you notice?"}
        </p>
        <p className="mt-2 max-w-prose">{observation}</p>
      </div>
      {role === "student" && isRecorded(work.findThisChallenge?.prompt) ? (
        <div className="rounded-sm border border-[var(--walnut)]/30 bg-[var(--label)] px-4 py-4">
          <p className="font-medium text-[var(--walnut)]">Find this</p>
          <p className="mt-2">{work.findThisChallenge.prompt}</p>
          {foundIt ? (
            <p className="mt-3 text-[var(--forest)]" role="status">
              {work.findThisChallenge.success}
            </p>
          ) : (
            <button
              type="button"
              onClick={onFound}
              className="mt-3 rounded-sm bg-[var(--walnut)] px-4 py-2 text-[var(--label)]"
            >
              I found it
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
}

function ThinkLayer({
  work,
  prompt,
  role,
}: {
  work: Artwork;
  prompt: string;
  role: VisitorRole;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_16rem]">
      <div>
        <p className="text-xl text-[var(--forest)]">{prompt}</p>
        {role === "teacher" ? (
          <p className="mt-4 text-sm text-[var(--walnut)]">
            Ask students to point to evidence.
          </p>
        ) : null}
        {role === "family" && work.observationQuestions[1] ? (
          <p className="mt-4 text-sm text-[var(--ink-soft)]">
            For older visitors: {work.observationQuestions[1]}
          </p>
        ) : null}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={work.image || `/artworks/${work.id}.jpg`}
        alt=""
        className="h-auto w-full rounded-sm object-contain ring-1 ring-[var(--frame)]/15"
      />
    </div>
  );
}

function ConnectLayer({
  work,
  simplified,
}: {
  work: Artwork;
  simplified: boolean;
}) {
  if (!isRecorded(work.whyItMatters)) {
    return (
      <p className="text-[var(--ink-soft)]">
        The museum record does not include a short note on why this work matters.
      </p>
    );
  }
  return (
    <p className={`max-w-prose leading-relaxed ${simplified ? "text-lg" : ""}`}>
      {work.whyItMatters}
    </p>
  );
}

function thinkCopy(work: Artwork, role: VisitorRole): string {
  if (role === "teacher" && work.discussionQuestions[0]) {
    return work.discussionQuestions[0];
  }
  if (role === "family" && isRecorded(work.lookTogetherPrompt)) {
    return work.lookTogetherPrompt;
  }
  return work.observationQuestions[0] || "What do you notice when you look a little longer?";
}

function deeperCopy(
  work: Artwork,
  options: { showFullDeeper: boolean; shortenDeeper: boolean; simplified: boolean },
): string {
  if (options.showFullDeeper && isRecorded(work.deeperContext)) {
    return work.deeperContext;
  }
  if (options.shortenDeeper) {
    const fact = work.interestingFacts.find(isRecorded);
    if (fact) return fact;
    if (isRecorded(work.deeperContext)) {
      return work.deeperContext.split(/(?<=[.!?])\s+/).slice(0, 1).join(" ");
    }
  }
  if (isRecorded(work.deeperContext)) return work.deeperContext;
  if (isRecorded(work.educationalDescription) && !options.simplified) {
    return work.educationalDescription;
  }
  return "";
}
