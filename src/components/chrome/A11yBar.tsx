"use client";

import { useEffect, useRef } from "react";
import {
  rehydrateExperience,
  useExperience,
  type ExperienceLanguage,
  type TextSize,
} from "@/store/experience";
import { applyExperienceToDocument } from "@/lib/experience-classes";

const TEXT_SIZES: { value: TextSize; en: string; es: string }[] = [
  { value: "md", en: "Medium", es: "Mediano" },
  { value: "lg", en: "Large", es: "Grande" },
  { value: "xl", en: "Extra large", es: "Muy grande" },
];

export function A11yBar() {
  const textSize = useExperience((state) => state.textSize);
  const highContrast = useExperience((state) => state.highContrast);
  const reducedMotion = useExperience((state) => state.reducedMotion);
  const simplified = useExperience((state) => state.simplified);
  const language = useExperience((state) => state.language);
  const setTextSize = useExperience((state) => state.setTextSize);
  const setHighContrast = useExperience((state) => state.setHighContrast);
  const setReducedMotion = useExperience((state) => state.setReducedMotion);
  const setSimplified = useExperience((state) => state.setSimplified);
  const setLanguage = useExperience((state) => state.setLanguage);
  const textSizeRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    rehydrateExperience();
  }, []);

  useEffect(() => {
    applyExperienceToDocument({
      textSize,
      highContrast,
      reducedMotion,
      simplified,
      language,
    });
  }, [textSize, highContrast, reducedMotion, simplified, language]);

  const es = language === "es";

  return (
    <div className="relative z-40 border-b border-[var(--gold)]/50 bg-[var(--paper)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:bg-[var(--forest)] focus:px-4 focus:py-2 focus:text-[var(--label)]"
      >
        {es ? "Saltar al contenido" : "Skip to content"}
      </a>
      <div
        role="region"
        aria-label={es ? "Opciones de accesibilidad" : "Accessibility options"}
        className="mx-auto flex max-w-[90rem] flex-wrap items-end gap-x-8 gap-y-3 px-4 py-2.5 sm:px-6"
      >
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="mb-1 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            {es ? "Tamaño del texto" : "Text size"}
          </legend>
          <div
            role="radiogroup"
            aria-label={es ? "Tamaño del texto" : "Text size"}
            className="flex flex-wrap gap-1"
          >
            {TEXT_SIZES.map((size, index) => {
              const selected = textSize === size.value;
              return (
                <button
                  key={size.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  tabIndex={selected ? 0 : -1}
                  ref={(node) => {
                    textSizeRefs.current[index] = node;
                  }}
                  onClick={() => setTextSize(size.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key !== "ArrowRight" &&
                      event.key !== "ArrowDown" &&
                      event.key !== "ArrowLeft" &&
                      event.key !== "ArrowUp"
                    ) {
                      return;
                    }
                    event.preventDefault();
                    const delta =
                      event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
                    const nextIndex =
                      (index + delta + TEXT_SIZES.length) % TEXT_SIZES.length;
                    const next = TEXT_SIZES[nextIndex];
                    if (!next) return;
                    setTextSize(next.value);
                    textSizeRefs.current[nextIndex]?.focus();
                  }}
                  className={chipClass(selected)}
                >
                  {es ? size.es : size.en}
                </button>
              );
            })}
          </div>
        </fieldset>

        <Toggle
          label={es ? "Alto contraste" : "High contrast"}
          pressed={highContrast}
          onLabel={es ? "Activado" : "On"}
          offLabel={es ? "Desactivado" : "Off"}
          onPressedChange={setHighContrast}
        />
        <Toggle
          label={es ? "Menos movimiento" : "Reduce motion"}
          pressed={reducedMotion}
          onLabel={es ? "Activado" : "On"}
          offLabel={es ? "Desactivado" : "Off"}
          onPressedChange={setReducedMotion}
        />
        <Toggle
          label={es ? "Lenguaje sencillo" : "Simpler language"}
          pressed={simplified}
          onLabel={es ? "Activado" : "On"}
          offLabel={es ? "Desactivado" : "Off"}
          onPressedChange={setSimplified}
        />

        <fieldset className="m-0 ml-auto border-0 p-0">
          <legend className="mb-1 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
            {es ? "Idioma" : "Language"}
          </legend>
          <div className="flex gap-1">
            <LangButton
              code="en"
              label="English"
              current={language}
              onSelect={setLanguage}
            />
            <LangButton
              code="es"
              label="Español"
              current={language}
              onSelect={setLanguage}
            />
          </div>
        </fieldset>
      </div>
    </div>
  );
}

function Toggle({
  label,
  pressed,
  onLabel,
  offLabel,
  onPressedChange,
}: {
  label: string;
  pressed: boolean;
  onLabel: string;
  offLabel: string;
  onPressedChange: (value: boolean) => void;
}) {
  return (
    <div className="min-w-0">
      <p className="mb-1 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
        {label}
      </p>
      <button
        type="button"
        aria-pressed={pressed}
        onClick={() => onPressedChange(!pressed)}
        className={chipClass(pressed)}
      >
        {pressed ? onLabel : offLabel}
        <span className="sr-only"> {label}</span>
      </button>
    </div>
  );
}

function LangButton({
  code,
  label,
  current,
  onSelect,
}: {
  code: ExperienceLanguage;
  label: string;
  current: ExperienceLanguage;
  onSelect: (language: ExperienceLanguage) => void;
}) {
  const selected = current === code;
  return (
    <button
      type="button"
      lang={code}
      aria-pressed={selected}
      onClick={() => onSelect(code)}
      className={chipClass(selected)}
    >
      {label}
    </button>
  );
}

function chipClass(selected: boolean) {
  return [
    "min-h-9 px-3 text-[0.85rem] tracking-wide transition-colors",
    "border border-[var(--walnut)]/40",
    selected
      ? "bg-[var(--forest)] text-[var(--label)] border-[var(--forest)]"
      : "bg-transparent text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]",
  ].join(" ");
}
