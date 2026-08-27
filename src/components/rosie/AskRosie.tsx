"use client";

import { FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ARTWORKS } from "@/data/artworks";
import type { Artwork, LearningGoal, VisitorRole } from "@/data/types";
import {
  ROSIE_CHIPS,
  askRosie,
  type RosieChipId,
} from "@/lib/rosie";
import { useExperience } from "@/store/experience";

type AskRosieProps = {
  work: Artwork;
};

type ChatMessage = {
  id: number;
  from: "you" | "rosie";
  text: string;
};

function visitorRole(role: VisitorRole | null): VisitorRole {
  return role ?? "student";
}

function visitorGoal(goal: LearningGoal | null): LearningGoal {
  return goal ?? "discover";
}

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);

  return matches;
}

export function AskRosie({ work }: AskRosieProps) {
  const role = useExperience((state) => visitorRole(state.role));
  const goal = useExperience((state) => visitorGoal(state.goal));
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const reduceMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const [open, setOpen] = useState(false);
  const [picking, setPicking] = useState(false);
  const [wordMode, setWordMode] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [canSpeak, setCanSpeak] = useState(false);

  const idRef = useRef(0);
  const liveId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const threadRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const visible = isDesktop || open;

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

  const copy = {
    title: language === "es" ? "Pregunta a Rosie" : "Ask Rosie",
    intro:
      language === "es"
        ? "Rosie responde solo con el registro de esta obra."
        : "Rosie answers only from this artwork’s museum record.",
    send: language === "es" ? "Enviar" : "Send",
    close: language === "es" ? "Cerrar" : "Close",
    compare: language === "es" ? "Elige otra obra" : "Choose another artwork",
    transcript: language === "es" ? "Conversación con Rosie" : "Chat with Rosie",
    tryAsking: language === "es" ? "Prueba a preguntar" : "Try asking",
    placeholder:
      language === "es" ? "Escríbele a Rosie…" : "Message Rosie…",
    wordPlaceholder:
      language === "es" ? "Escribe una palabra…" : "Type a word to explain…",
    wordHint:
      language === "es"
        ? "Explicando una palabra. Escribe una y envía."
        : "Explaining a word. Type one and send.",
    cancel: language === "es" ? "Cancelar" : "Cancel",
    speak: language === "es" ? "Escuchar" : "Play aloud",
    stop: language === "es" ? "Detener" : "Stop",
  };

  const greeting = useMemo(() => {
    return language === "es"
      ? `Hola, soy Rosie. Puedo conversar sobre “${work.title}” usando solo el registro del museo. ¿Qué te gustaría saber?`
      : `Hi, I’m Rosie. I can chat about “${work.title}” using only this artwork’s museum record. What would you like to know?`;
  }, [language, work.title]);

  useEffect(() => {
    idRef.current = 1;
    setMessages([{ id: 0, from: "rosie", text: greeting }]);
    setPicking(false);
    setWordMode(false);
    setDraft("");
  }, [work.id, greeting]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setCanSpeak("speechSynthesis" in window);
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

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

  useEffect(() => {
    const node = threadRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages]);

  function pushMessages(entries: Omit<ChatMessage, "id">[]) {
    setMessages((current) => {
      const next = [...current];
      for (const entry of entries) {
        next.push({ ...entry, id: idRef.current });
        idRef.current += 1;
      }
      return next;
    });
  }

  function respond(input: Parameters<typeof askRosie>[1]) {
    const turn = askRosie(work, input, ctx);
    const entries: Omit<ChatMessage, "id">[] = [];
    if (turn.prompt) entries.push({ from: "you", text: turn.prompt });
    entries.push({ from: "rosie", text: turn.reply });
    pushMessages(entries);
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
      inputRef.current?.focus();
      return;
    }
    setPicking(false);
    setWordMode(false);
    respond({ kind: "chip", chip });
  }

  function onAsk(event: FormEvent) {
    event.preventDefault();
    const value = draft.trim();
    if (!value) return;
    if (wordMode) {
      respond({ kind: "explain-word", word: value });
      setWordMode(false);
      setDraft("");
      return;
    }
    respond({ kind: "free-text", text: value });
    setDraft("");
  }

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === "es" ? "es-ES" : "en-US";
    utterance.rate = 0.98;
    synth.speak(utterance);
  }

  return (
    <>
      <motion.button
        type="button"
        className="fixed bottom-4 right-4 z-40 rounded-full bg-[var(--forest)] px-5 py-3 text-[var(--label)] shadow-md lg:hidden"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="rosie"
        whileHover={reduceMotion ? undefined : { y: -2, scale: 1.02 }}
        whileTap={reduceMotion ? undefined : { scale: 0.96 }}
      >
        💬 {copy.title}
      </motion.button>

      <motion.div
        id="rosie"
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col overflow-hidden rounded-t-sm border border-[var(--gold)]/40 bg-[var(--paper)] shadow-lg lg:sticky lg:top-24 lg:z-0 lg:h-[calc(100vh-8rem)] lg:max-h-[calc(100vh-8rem)] lg:rounded-sm lg:shadow-none"
        initial={false}
        animate={
          visible
            ? { opacity: 1, scale: 1, y: 0 }
            : { opacity: 0, scale: reduceMotion ? 1 : 0.985, y: reduceMotion ? 0 : "calc(100% + 1rem)" }
        }
        transition={
          reduceMotion
            ? { duration: 0 }
            : { type: "spring", stiffness: 560, damping: 42, mass: 0.78 }
        }
        role="region"
        aria-labelledby="ask-rosie-heading"
        aria-hidden={!visible}
        style={{ pointerEvents: visible ? "auto" : "none" }}
      >
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[var(--gold)]/30 px-4 py-3">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--forest)] text-[var(--label)]"
            >
              R
            </span>
            <div>
              <h2 id="ask-rosie-heading" className="display text-lg text-[var(--forest)]">
                {copy.title}
              </h2>
              <p className="text-xs text-[var(--ink-soft)]">{copy.intro}</p>
            </div>
          </div>
          <motion.button
            ref={closeRef}
            type="button"
            className="rounded-sm border border-[var(--walnut)] px-3 py-1 text-sm text-[var(--walnut)] lg:hidden"
            onClick={() => setOpen(false)}
            whileHover={reduceMotion ? undefined : { y: -1, scale: 1.02 }}
            whileTap={reduceMotion ? undefined : { scale: 0.96 }}
          >
            {copy.close}
          </motion.button>
        </div>

        <div
          ref={threadRef}
          id={liveId}
          className="flex-1 space-y-3 overflow-y-auto px-4 py-4"
          aria-live="polite"
          aria-label={copy.transcript}
        >
          {messages.map((message) =>
            message.from === "you" ? (
              <div key={message.id} className="flex justify-end">
                <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-[var(--forest)] px-3 py-2 text-sm text-[var(--label)]">
                  {message.text}
                </p>
              </div>
            ) : (
              <div key={message.id} className="flex justify-start">
                <div className="max-w-[90%] rounded-2xl rounded-bl-sm bg-[var(--paper-deep)] px-3 py-2 text-sm text-[var(--ink)]">
                  <p className="leading-relaxed">{message.text}</p>
                  {canSpeak ? (
                    <motion.button
                      type="button"
                      onClick={() => speak(message.text)}
                      className="mt-1 text-xs text-[var(--walnut)] underline-offset-2 hover:underline"
                    >
                      🔊 {copy.speak}
                    </motion.button>
                  ) : null}
                </div>
              </div>
            ),
          )}

          {picking ? (
            <div className="rounded-2xl bg-[var(--label)] px-3 py-3">
              <p className="text-sm text-[var(--walnut)]">{copy.compare}</p>
              <ul className="mt-2 max-h-40 space-y-1 overflow-y-auto">
                {others.map((item) => (
                  <li key={item.id}>
                    <motion.button
                      type="button"
                      className="w-full rounded-sm px-2 py-2 text-left text-sm"
                      onClick={() => respond({ kind: "compare", other: item })}
                      whileHover={reduceMotion ? undefined : { x: 2 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.99 }}
                    >
                      {item.title}
                      {item.artist ? ` — ${item.artist}` : ""}
                    </motion.button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="shrink-0 border-t border-[var(--gold)]/30 bg-[var(--paper)] px-4 py-3">
          <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-[var(--walnut)]">
            {copy.tryAsking}
          </p>
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label={copy.tryAsking}>
            {ROSIE_CHIPS.map((chip) => (
              <motion.button
                key={chip.id}
                type="button"
                onClick={() => onChip(chip.id)}
                className="whitespace-nowrap rounded-full border border-[var(--forest)]/30 bg-[var(--label)] px-3 py-1.5 text-xs text-[var(--forest)]"
                whileHover={reduceMotion ? undefined : { y: -2 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
              >
                {language === "es" ? chip.labelEs : chip.label}
              </motion.button>
            ))}
          </div>

          {wordMode ? (
            <p className="mb-2 flex items-center justify-between gap-2 text-xs text-[var(--walnut)]">
              <span>{copy.wordHint}</span>
              <motion.button
                type="button"
                onClick={() => {
                  setWordMode(false);
                  setDraft("");
                }}
                className="underline underline-offset-2"
                whileHover={reduceMotion ? undefined : { opacity: 0.72 }}
              >
                {copy.cancel}
              </motion.button>
            </p>
          ) : null}

          <form onSubmit={onAsk} className="flex items-end gap-2">
            <label className="sr-only" htmlFor="rosie-input">
              {copy.placeholder}
            </label>
            <input
              id="rosie-input"
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={wordMode ? copy.wordPlaceholder : copy.placeholder}
              className="min-h-11 flex-1 rounded-full border border-[var(--walnut)]/40 bg-[var(--label)] px-4 py-2 text-[var(--ink)] focus:border-[var(--forest)] focus:outline-none"
              autoComplete="off"
            />
            <motion.button
              type="submit"
              className="min-h-11 rounded-full bg-[var(--forest)] px-4 py-2 text-sm text-[var(--label)] disabled:opacity-50"
              disabled={!draft.trim()}
              whileHover={reduceMotion ? undefined : { y: -2 }}
              whileTap={reduceMotion ? undefined : { scale: 0.96 }}
            >
              {copy.send}
            </motion.button>
          </form>
        </div>
      </motion.div>
    </>
  );
}
