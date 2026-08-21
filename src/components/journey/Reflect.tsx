"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { getArtwork, JOURNEY_IDS } from "@/data/artworks";
import { ROUTES } from "@/data/routes";
import type { Artwork } from "@/data/types";
import { useExperience } from "@/store/experience";

const CHOICES = [
  { id: "loved", label: "An artwork I loved" },
  { id: "surprised", label: "An artwork that surprised me" },
  { id: "learnMore", label: "An artwork I want to learn more about" },
  { id: "material", label: "A material I found interesting" },
  { id: "idea", label: "An idea I want to remember" },
] as const;

type ChoiceId = (typeof CHOICES)[number]["id"];
type Selection = Partial<Record<ChoiceId, string>>;

export function Reflect() {
  const works = useMemo(
    () => JOURNEY_IDS.map((id) => getArtwork(id)).filter((work): work is Artwork => Boolean(work)),
    [],
  );
  const [selection, setSelection] = useState<Selection>({});
  const role = useExperience((state) => state.role ?? "student");

  if (works.length === 0) {
    return (
      <main id="main" className="mx-auto max-w-xl px-4 py-16 text-[var(--ink)]">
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
      </main>
    );
  }

  function toggleChoice(id: ChoiceId) {
    setSelection((current) => {
      const next = { ...current };
      if (id in next) {
        delete next[id];
      } else {
        next[id] = works[0]?.id;
      }
      return next;
    });
  }

  function setWork(id: ChoiceId, artworkId: string) {
    setSelection((current) => ({ ...current, [id]: artworkId }));
  }

  const recap = recapSentences(selection, works);

  return (
    <main id="main" className="mx-auto max-w-2xl px-4 py-12 text-[var(--ink)]">
      <p className="text-xs uppercase tracking-[0.2em] text-[var(--walnut)]">
        My Crystal Bridges Journey
      </p>
      <h1 className="display mt-3 text-3xl text-[var(--forest)]">
        What did you discover?
      </h1>
      <p className="mt-3 max-w-prose text-[var(--ink-soft)]">
        Choose as many as you like. Then we will sit with the titles you picked.
      </p>

      <form className="mt-8 space-y-6">
        {CHOICES.map((choice) => {
          const checked = choice.id in selection;
          return (
            <fieldset
              key={choice.id}
              className="rounded-sm border border-[var(--gold)]/40 bg-[var(--label)] px-4 py-3"
            >
              <label className="flex items-start gap-3">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleChoice(choice.id)}
                  className="mt-1 h-4 w-4 accent-[var(--forest)]"
                />
                <span>{choice.label}</span>
              </label>
              {checked ? (
                <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={choice.label}>
                  {works.map((work) => {
                    const selected = selection[choice.id] === work.id;
                    return (
                      <button
                        key={work.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setWork(choice.id, work.id)}
                        className={`rounded-sm px-3 py-1.5 text-sm ${
                          selected
                            ? "bg-[var(--forest)] text-[var(--label)]"
                            : "border border-[var(--walnut)]/40 text-[var(--walnut)]"
                        }`}
                      >
                        {work.title}
                      </button>
                    );
                  })}
                </div>
              ) : null}
            </fieldset>
          );
        })}
      </form>

      <section className="mt-10" aria-live="polite">
        <h2 className="text-sm uppercase tracking-[0.16em] text-[var(--walnut)]">
          A quiet recap
        </h2>
        {recap.length === 0 ? (
          <p className="mt-3 text-[var(--ink-soft)]">
            {role === "student"
              ? "Pick one or two things that stayed with you."
              : "Select a few discoveries to see them gathered here."}
          </p>
        ) : (
          <div className="mt-4 space-y-3 text-lg leading-relaxed">
            {recap.map((sentence) => (
              <p key={sentence}>{sentence}</p>
            ))}
          </div>
        )}
      </section>

      <p className="mt-10">
        <Link
          href={ROUTES.look}
          className="text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4"
        >
          Return to the picture wall
        </Link>
      </p>
    </main>
  );
}

function titleFor(id: string | undefined, works: Artwork[]): string | undefined {
  if (!id) return undefined;
  return works.find((work) => work.id === id)?.title;
}

function recapSentences(selection: Selection, works: Artwork[]): string[] {
  const sentences: string[] = [];
  const loved = titleFor(selection.loved, works);
  const surprised = titleFor(selection.surprised, works);
  const learnMore = titleFor(selection.learnMore, works);
  const material = titleFor(selection.material, works);
  const idea = titleFor(selection.idea, works);

  if (loved) sentences.push(`You loved ${loved}.`);
  if (surprised) sentences.push(`${surprised} surprised you.`);
  if (learnMore) sentences.push(`You want to learn more about ${learnMore}.`);
  if (material) sentences.push(`A material that stayed with you came from ${material}.`);
  if (idea) sentences.push(`An idea you want to remember came from ${idea}.`);
  return sentences;
}
