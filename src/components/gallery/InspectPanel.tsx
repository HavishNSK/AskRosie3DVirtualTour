"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ROUTES } from "@/data/routes";
import type { Artwork } from "@/data/types";

function first(values?: string[]) {
  return values?.find((value) => value?.trim())?.trim() ?? null;
}

function imageSrc(work: Artwork) {
  return work.image || `/artworks/${work.id}.jpg`;
}

export function InspectPanel({
  artwork,
  onClose,
}: {
  artwork: Artwork;
  onClose: () => void;
}) {
  const [broken, setBroken] = useState(false);
  const [rosieOpen, setRosieOpen] = useState(false);
  const fact = first(artwork.interestingFacts);
  const observe = first(artwork.observationQuestions);
  const discuss = first(artwork.discussionQuestions);
  const rosieHref = `${ROUTES.artwork(artwork.id)}#rosie`;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#1c1914]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspect-title"
      onClick={onClose}
    >
      <article
        className="relative max-h-[min(92dvh,840px)] w-full max-w-3xl overflow-y-auto rounded-sm border border-[var(--gold)]/50 bg-[var(--label)] text-[var(--ink)] shadow-[0_24px_60px_rgba(28,25,20,0.35)]"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-10 border border-[var(--frame)]/20 bg-[var(--label)]/90 px-3 py-1 text-sm text-[var(--ink-soft)] hover:text-[var(--ink)]"
        >
          Close
        </button>

        <div className="grid gap-0 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
          <div className="bg-[#e8dfd0]">
            {broken ? (
              <div className="flex aspect-[4/3] items-center justify-center px-6 text-center text-[var(--ink-soft)]">
                {artwork.title}
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc(artwork)}
                alt={artwork.title}
                className="max-h-[46vh] w-full object-contain md:max-h-[min(80vh,720px)]"
                onError={() => setBroken(true)}
              />
            )}
          </div>

          <div className="space-y-4 px-5 py-6 md:px-6">
            <p className="text-[11px] tracking-[0.2em] uppercase text-[var(--walnut)]">
              On view in the gallery
            </p>
            <div>
              <h2 id="inspect-title" className="display text-2xl leading-tight">
                {artwork.title}
              </h2>
              <p className="mt-2 text-[var(--ink-soft)]">
                {artwork.artist}
                {artwork.artistDates ? ` (${artwork.artistDates})` : ""}
              </p>
              <p className="mt-1 text-sm text-[var(--ink-soft)]">
                {[artwork.date, artwork.medium].filter(Boolean).join(" · ")}
              </p>
            </div>

            {artwork.educationalDescription ? (
              <p className="text-[0.95rem] leading-relaxed">{artwork.educationalDescription}</p>
            ) : null}

            {artwork.whyItMatters ? (
              <section>
                <h3 className="text-xs tracking-[0.16em] uppercase text-[var(--forest)]">
                  Why it matters
                </h3>
                <p className="mt-1 text-sm leading-relaxed">{artwork.whyItMatters}</p>
              </section>
            ) : null}

            {fact ? (
              <section>
                <h3 className="text-xs tracking-[0.16em] uppercase text-[var(--forest)]">
                  Interesting fact
                </h3>
                <p className="mt-1 text-sm leading-relaxed">{fact}</p>
              </section>
            ) : null}

            {observe ? (
              <section>
                <h3 className="text-xs tracking-[0.16em] uppercase text-[var(--forest)]">
                  Look closely
                </h3>
                <p className="mt-1 text-sm leading-relaxed">{observe}</p>
              </section>
            ) : null}

            {discuss ? (
              <section>
                <h3 className="text-xs tracking-[0.16em] uppercase text-[var(--forest)]">
                  Talk about it
                </h3>
                <p className="mt-1 text-sm leading-relaxed">{discuss}</p>
              </section>
            ) : null}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setRosieOpen((open) => !open)}
                className="border border-[var(--forest)] bg-[var(--forest)] px-4 py-2 text-sm text-[var(--paper)] hover:bg-[var(--forest-bright)]"
              >
                Ask Rosie
              </button>
              <Link
                href={ROUTES.artwork(artwork.id)}
                className="border border-[var(--walnut)] px-4 py-2 text-sm text-[var(--walnut)] hover:bg-[var(--paper-deep)]"
              >
                Open artwork page
              </Link>
            </div>

            {rosieOpen ? (
              <div className="border border-[var(--gold)]/40 bg-[var(--paper)] px-4 py-3 text-sm leading-relaxed">
                <p>
                  Rosie can help you notice details, ask better questions, and connect this work
                  to others in the museum.
                </p>
                <Link
                  href={rosieHref}
                  className="mt-2 inline-block text-[var(--forest)] underline-offset-4 hover:underline"
                >
                  Continue with Rosie on the artwork page
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      </article>
    </div>
  );
}
