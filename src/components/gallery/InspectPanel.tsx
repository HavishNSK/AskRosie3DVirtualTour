"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
  const reduceMotion = useReducedMotion();
  const fact = first(artwork.interestingFacts);
  const observe = first(artwork.observationQuestions);
  const discuss = first(artwork.discussionQuestions);
  const rosieHref = `${ROUTES.artwork(artwork.id)}#rosie`;
  const prompts = [
    observe ? { label: observe, kind: "Look closely" } : null,
    discuss ? { label: discuss, kind: "Discuss the work" } : null,
    fact ? { label: "What is one detail worth knowing?", kind: "Learn more" } : null,
  ].filter((prompt): prompt is { label: string; kind: string } => Boolean(prompt));

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      className="absolute inset-0 z-30 flex items-center justify-center bg-[#1c1914]/65 p-2 backdrop-blur-[3px] sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspect-title"
      onClick={onClose}
      initial={false}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.2, ease: "easeOut" }}
    >
      <motion.article
        className="relative flex max-h-[min(96dvh,900px)] w-full max-w-6xl flex-col overflow-y-auto rounded-sm border border-white/50 bg-[var(--label)] text-[var(--ink)] shadow-[0_28px_80px_rgba(28,25,20,0.42)] md:grid md:grid-cols-[minmax(0,1.28fr)_minmax(20rem,0.82fr)] md:overflow-hidden"
        onClick={(event) => event.stopPropagation()}
        initial={reduceMotion ? false : { y: 24, scale: 0.985, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={reduceMotion ? { opacity: 0 } : { y: 18, scale: 0.99, opacity: 0 }}
        transition={reduceMotion ? { duration: 0 } : { type: "spring", stiffness: 560, damping: 40, mass: 0.8 }}
      >
          <motion.button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-20 rounded-full border border-[var(--frame)]/20 bg-[var(--label)]/90 px-3 py-1 text-sm text-[var(--ink-soft)] shadow-sm"
            whileHover={reduceMotion ? undefined : { y: -1, scale: 1.03 }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          >
          <span aria-hidden="true" className="text-lg leading-none">×</span>
          <span className="sr-only">Close artwork guide</span>
        </motion.button>

        <div className="flex min-h-0 flex-col bg-[#e8dfd0]">
          <div className="flex min-h-[18rem] flex-1 items-center justify-center p-5 sm:p-8 md:min-h-0">
            {broken ? (
              <div className="flex aspect-[4/3] w-full items-center justify-center border border-[var(--gold)]/20 bg-[#f5f0e7] px-6 text-center text-[var(--ink-soft)]">
                {artwork.title}
              </div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageSrc(artwork)}
                alt={artwork.title}
                className="max-h-[48vh] w-full object-contain drop-shadow-[0_18px_18px_rgba(28,25,20,0.18)] md:max-h-[min(68vh,640px)]"
                onError={() => setBroken(true)}
              />
            )}
          </div>

          <div className="border-t border-[var(--walnut)]/15 bg-[var(--label)] px-5 py-5 sm:px-8">
            <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--walnut)]">
              On view in the gallery
            </p>
            <h2 id="inspect-title" className="display mt-2 text-3xl leading-tight sm:text-4xl">
                {artwork.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
              <p className="font-medium text-[var(--ink)]">
                {artwork.artist}
                {artwork.artistDates ? ` (${artwork.artistDates})` : ""}
              </p>
              <p className="text-[var(--ink-soft)]">
                {[artwork.date, artwork.medium].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-col bg-[#f8f7f3]">
          <div className="flex-1 space-y-5 overflow-y-auto px-5 pb-6 pt-6 sm:px-7 md:pt-8">
            <div className="flex items-center gap-3 border-b border-[var(--frame)]/10 pb-5 pr-10">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--forest)] text-lg font-medium text-[var(--paper)]">
                R
              </div>
              <div>
                <p className="display text-xl leading-none">Ask Rosie</p>
                <p className="mt-1 text-xs text-[var(--ink-soft)]">Your art docent companion</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="mt-1 h-8 w-8 shrink-0 rounded-lg bg-[var(--forest)] text-center text-sm leading-8 text-[var(--paper)]">
                R
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-[#eeece7] px-4 py-3 text-sm leading-relaxed shadow-sm">
                Hello! I&apos;m Rosie. I can help you explore <em>{artwork.title}</em>. What would you
                like to notice first?
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[var(--walnut)]">
                Questions to explore
              </p>
              {prompts.map((prompt) => (
                <Link
                  key={prompt.label}
                  href={rosieHref}
                  className="group flex items-center justify-between gap-4 rounded-md border border-[var(--frame)]/15 bg-white/55 px-4 py-3 text-left text-sm transition-[transform,border-color,background-color] duration-200 ease-out motion-safe:hover:-translate-y-0.5 motion-safe:hover:border-[var(--forest)]/40 motion-safe:hover:bg-white motion-safe:active:scale-[0.99] motion-reduce:transition-none"
                >
                  <span>
                    <span className="block text-[10px] tracking-[0.12em] uppercase text-[var(--ink-soft)]">
                      {prompt.kind}
                    </span>
                    <span className="mt-1 block leading-snug">{prompt.label}</span>
                  </span>
                  <span aria-hidden="true" className="text-lg text-[var(--ink-soft)] transition-transform duration-200 ease-out motion-safe:group-hover:translate-x-1 motion-reduce:transition-none">
                    →
                  </span>
                </Link>
              ))}
            </div>

            {artwork.educationalDescription || artwork.whyItMatters || fact ? (
              <section>
                <h3 className="text-[10px] font-medium tracking-[0.18em] uppercase text-[var(--walnut)]">
                  A little context
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
                  {artwork.educationalDescription ?? artwork.whyItMatters ?? fact}
                </p>
              </section>
            ) : null}
          </div>

          <div className="border-t border-[var(--frame)]/10 bg-white/45 px-5 py-4 sm:px-7">
            <Link
              href={rosieHref}
              className="flex items-center justify-between rounded-md border border-[var(--forest)] bg-[var(--forest)] px-4 py-3 text-sm text-[var(--paper)] transition hover:bg-[var(--forest-bright)]"
            >
              <span>Continue exploring with Rosie</span>
              <span aria-hidden="true" className="text-lg">→</span>
            </Link>
            <Link
              href={ROUTES.artwork(artwork.id)}
              className="mt-3 block text-center text-xs text-[var(--walnut)] underline-offset-4 hover:underline"
            >
              Open full artwork page
            </Link>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
