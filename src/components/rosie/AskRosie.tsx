"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { ARTWORKS } from "@/data/artworks";
import type { Artwork, LearningGoal, VisitorRole } from "@/data/types";
import {
  ROSIE_CHIPS,
  askRosie,
  type RosieChipId,
  type RosieTurn,
} from "@/lib/rosie";
import { useExperience } from "@/store/experience";

type AskRosieProps = {
  work: Artwork;
};

function visitorRole(role: VisitorRole | null): VisitorRole {
  return role ?? "student";
}

function visitorGoal(goal: LearningGoal | null): LearningGoal {
  return goal ?? "discover";
}

export function AskRosie({ work }: AskRosieProps) {
  const role = useExperience((state) => visitorRole(state.role));
  const goal = useExperience((state) => visitorGoal(state.goal));
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);

  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [wordMode, setWordMode] = useState(false);
  const [draft, setDraft] = useState("");
  const [word, setWord] = useState("");
  const [turns, setTurns] = useState<RosieTurn[]>([]);
  const liveId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const latest = turns[turns.length - 1];

  const others = useMemo(
    () => ARTWORKS.filter((item) => item.id !== work.id),
    [work.id],
  );

  const ctx = useMemo(
    () => ({
      language,
      role,
      goal,
      simplified,
      otherWorks: others,
    }),
    [language, role, goal, simplified, others],
  );

  useEffect(() => {
    setTurns([]);
    setPicking(false);
    setWordMode(false);
    setDraft("");
    setWord("");
  }, [work.id]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash === "#rosie") {
      setOpen(true);
    }
  }, [work.id]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function respond(input: Parameters<typeof askRosie>[1]) {
    setTurns((current) => [...current, askRosie(work, input, ctx)]);
    if (input.kind !== "chip" || input.chip !== "compare") {
      setPicking(false);
    }
  }

  function onChip(chip: RosieChipId) {
    if (chip === "compare") {
      setWordMode(false);
      setPicking(true);
      respond({ kind: "chip", chip });
      return;
    }
    if (chip === "explain-word") {
      setPicking(false);
      setWordMode(true);
      respond({ kind: "chip", chip });
      return;
    }
    setPicking(false);
    setWordMode(false);
    respond({ kind: "chip", chip });
  }

  function onAsk(event: FormEvent) {
    event.preventDefault();
    if (wordMode) {
      const value = word.trim();
      if (!value) return;
      respond({ kind: "explain-word", word: value });
      setWord("");
      return;
    }
    const value = draft.trim();
    if (!value) return;
    respond({ kind: "free-text", text: value });
    setDraft("");
  }

  const copy = {
    title: language === "es" ? "Pregunta a Rosie" : "Ask Rosie",
    intro:
      language === "es"
        ? "Rosie responde solo con el registro de esta obra."
        : "Rosie answers only from this artwork’s museum record.",
    ask: language === "es" ? "Preguntar" : "Ask",
    close: language === "es" ? "Cerrar" : "Close",
    word: language === "es" ? "Palabra" : "Word",
    question: language === "es" ? "Tu pregunta" : "Your question",
    compare: language === "es" ? "Elige otra obra" : "Choose another artwork",
    transcript: language === "es" ? "Transcripción de Rosie" : "Rosie transcript",
  };

  return (
    <>
      <button
        type="button"
        className="fixed bottom-4 right-4 z-40 rounded-sm bg-[var(--forest)] px-4 py-3 text-[var(--label)] shadow-md lg:hidden"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="rosie"
      >
        {copy.title}
      </button>

      <div
        id="rosie"
        ref={panelRef}
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-sm border border-[var(--gold)]/40 bg-[var(--paper)] p-4 shadow-lg lg:sticky lg:top-24 lg:z-0 lg:max-h-[calc(100vh-8rem)] lg:rounded-sm lg:shadow-none ${
          open ? "block" : "hidden lg:block"
        }`}
        role="region"
        aria-labelledby="ask-rosie-heading"
      >
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-[var(--walnut)]">
              Crystal Bridges
            </p>
            <h2 id="ask-rosie-heading" className="display text-xl text-[var(--forest)]">
              {copy.title}
            </h2>
            <p className="mt-1 text-sm text-[var(--ink-soft)]">{copy.intro}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="rounded-sm border border-[var(--walnut)] px-3 py-1 text-sm text-[var(--walnut)] lg:hidden"
            onClick={() => setOpen(false)}
          >
            {copy.close}
          </button>
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label={copy.title}>
          {ROSIE_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={() => onChip(chip.id)}
              className="rounded-sm border border-[var(--forest)]/30 bg-[var(--label)] px-3 py-1.5 text-left text-sm text-[var(--forest)] hover:border-[var(--forest)]"
            >
              {language === "es" ? chip.labelEs : chip.label}
            </button>
          ))}
        </div>

        {picking ? (
          <div className="mt-4">
            <p className="text-sm text-[var(--walnut)]">{copy.compare}</p>
            <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
              {others.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="w-full rounded-sm px-2 py-2 text-left text-sm hover:bg-[var(--paper-deep)]"
                    onClick={() => respond({ kind: "compare", other: item })}
                  >
                    {item.title}
                    {item.artist ? ` — ${item.artist}` : ""}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <form onSubmit={onAsk} className="mt-4 space-y-2">
          {wordMode ? (
            <label className="block text-sm text-[var(--ink-soft)]">
              {copy.word}
              <input
                value={word}
                onChange={(event) => setWord(event.target.value)}
                className="mt-1 w-full rounded-sm border border-[var(--walnut)]/40 bg-[var(--label)] px-3 py-2 text-[var(--ink)]"
                autoComplete="off"
              />
            </label>
          ) : (
            <label className="block text-sm text-[var(--ink-soft)]">
              {copy.question}
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                className="mt-1 w-full rounded-sm border border-[var(--walnut)]/40 bg-[var(--label)] px-3 py-2 text-[var(--ink)]"
                autoComplete="off"
              />
            </label>
          )}
          <button
            type="submit"
            className="rounded-sm bg-[var(--walnut)] px-4 py-2 text-[var(--label)]"
          >
            {copy.ask}
          </button>
        </form>

        <section
          id={liveId}
          className="mt-5 space-y-3"
          aria-live="polite"
          aria-label={copy.transcript}
        >
          <h3 className="text-xs uppercase tracking-[0.16em] text-[var(--walnut)]">
            {copy.transcript}
          </h3>
          {latest ? (
            <figure className="rounded-sm bg-[var(--paper-deep)] px-3 py-3">
              {latest.prompt ? (
                <p className="text-sm text-[var(--ink-soft)]">You: {latest.prompt}</p>
              ) : null}
              <blockquote className="mt-1 text-[var(--ink)]">
                <p>{latest.reply}</p>
              </blockquote>
              <figcaption className="sr-only">{copy.transcript}</figcaption>
            </figure>
          ) : (
            <p className="text-sm text-[var(--ink-soft)]">
              {language === "es"
                ? "Elige una pregunta o escribe la tuya."
                : "Choose a prompt or type your own question."}
            </p>
          )}
          {turns.length > 1 ? (
            <ol className="space-y-2 text-sm">
              {turns.slice(0, -1).map((turn, index) => (
                <li key={`${turn.prompt}-${index}`} className="text-[var(--ink-soft)]">
                  <span className="block">{turn.prompt}</span>
                  <span className="block text-[var(--ink)]">{turn.reply}</span>
                </li>
              ))}
            </ol>
          ) : null}
        </section>
      </div>
    </>
  );
}
