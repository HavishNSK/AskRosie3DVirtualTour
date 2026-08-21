"use client";

import Link from "next/link";
import type { LearningGoal, VisitorRole } from "@/data/types";
import { ROUTES } from "@/data/routes";
import {
  useExperience,
  type ExperienceLanguage,
  type TextSize,
} from "@/store/experience";

const ROLES: { value: VisitorRole; en: string; es: string; simpleEn: string; simpleEs: string }[] = [
  { value: "student", en: "Student", es: "Estudiante", simpleEn: "Student", simpleEs: "Estudiante" },
  { value: "teacher", en: "Teacher", es: "Docente", simpleEn: "Teacher", simpleEs: "Maestra o maestro" },
  { value: "family", en: "Parent & Family", es: "Familia", simpleEn: "Family", simpleEs: "Familia" },
];

const GOALS: { value: LearningGoal; en: string; es: string; simpleEn: string; simpleEs: string }[] = [
  { value: "discover", en: "Discover", es: "Descubrir", simpleEn: "Discover", simpleEs: "Descubrir" },
  { value: "understand", en: "Understand art", es: "Entender el arte", simpleEn: "Understand art", simpleEs: "Entender el arte" },
  { value: "assignment", en: "School assignment", es: "Tarea escolar", simpleEn: "School work", simpleEs: "Tarea de la escuela" },
  { value: "quick-tour", en: "A quick tour", es: "Un recorrido breve", simpleEn: "A short visit", simpleEs: "Una visita corta" },
  { value: "deeper", en: "Go deeper", es: "Profundizar", simpleEn: "Go deeper", simpleEs: "Ver más" },
];

const TEXT_SIZES: { value: TextSize; en: string; es: string }[] = [
  { value: "md", en: "Medium", es: "Mediano" },
  { value: "lg", en: "Large", es: "Grande" },
  { value: "xl", en: "Extra large", es: "Muy grande" },
];

export function SettingsPanel() {
  const role = useExperience((state) => state.role);
  const goal = useExperience((state) => state.goal);
  const textSize = useExperience((state) => state.textSize);
  const highContrast = useExperience((state) => state.highContrast);
  const reducedMotion = useExperience((state) => state.reducedMotion);
  const simplified = useExperience((state) => state.simplified);
  const language = useExperience((state) => state.language);

  const setRole = useExperience((state) => state.setRole);
  const setGoal = useExperience((state) => state.setGoal);
  const setTextSize = useExperience((state) => state.setTextSize);
  const setHighContrast = useExperience((state) => state.setHighContrast);
  const setReducedMotion = useExperience((state) => state.setReducedMotion);
  const setSimplified = useExperience((state) => state.setSimplified);
  const setLanguage = useExperience((state) => state.setLanguage);

  const es = language === "es";
  const label = <T,>(opt: { en: T; es: T; simpleEn: T; simpleEs: T }) =>
    simplified ? (es ? opt.simpleEs : opt.simpleEn) : es ? opt.es : opt.en;

  return (
    <div className="space-y-12">
      <Section
        title={es ? "¿Quién está mirando?" : "Who is looking?"}
        description={
          es
            ? "Rosie adapta el lenguaje y las preguntas según quién visita."
            : "Rosie tailors its language and questions to who is visiting."
        }
      >
        <Group legend={es ? "Rol" : "Role"}>
          {ROLES.map((option) => (
            <Choice
              key={option.value}
              selected={role === option.value}
              onClick={() => setRole(option.value)}
            >
              {label(option)}
            </Choice>
          ))}
        </Group>
        <Group legend={es ? "Objetivo (opcional)" : "Goal (optional)"}>
          {GOALS.map((option) => {
            const selected = goal === option.value;
            return (
              <Choice
                key={option.value}
                selected={selected}
                pressed
                onClick={() => setGoal(selected ? null : option.value)}
              >
                {label(option)}
              </Choice>
            );
          })}
        </Group>
      </Section>

      <Section
        title={es ? "Lectura y accesibilidad" : "Reading & accessibility"}
        description={
          es
            ? "Ajusta el tamaño del texto y otras preferencias de visualización."
            : "Adjust the text size and other display preferences."
        }
      >
        <Group legend={es ? "Tamaño del texto" : "Text size"}>
          {TEXT_SIZES.map((size) => (
            <Choice
              key={size.value}
              selected={textSize === size.value}
              onClick={() => setTextSize(size.value)}
            >
              {es ? size.es : size.en}
            </Choice>
          ))}
        </Group>

        <div className="flex flex-wrap gap-3">
          <Toggle
            label={es ? "Alto contraste" : "High contrast"}
            pressed={highContrast}
            onLabel={es ? "Activado" : "On"}
            offLabel={es ? "Desactivado" : "Off"}
            onChange={setHighContrast}
          />
          <Toggle
            label={es ? "Menos movimiento" : "Reduce motion"}
            pressed={reducedMotion}
            onLabel={es ? "Activado" : "On"}
            offLabel={es ? "Desactivado" : "Off"}
            onChange={setReducedMotion}
          />
          <Toggle
            label={es ? "Lenguaje sencillo" : "Simpler language"}
            pressed={simplified}
            onLabel={es ? "Activado" : "On"}
            offLabel={es ? "Desactivado" : "Off"}
            onChange={setSimplified}
          />
        </div>
      </Section>

      <Section
        title={es ? "Idioma" : "Language"}
        description={
          es ? "Elige el idioma de Rosie y del contenido." : "Choose the language for Rosie and the content."
        }
      >
        <Group legend={es ? "Idioma" : "Language"}>
          <Choice selected={language === "en"} onClick={() => setLanguage("en")}>
            English
          </Choice>
          <Choice selected={language === "es"} onClick={() => setLanguage("es")}>
            Español
          </Choice>
        </Group>
      </Section>

      <div className="flex flex-wrap gap-4 border-t border-[var(--outline-variant)] pt-8">
        <Link
          href={ROUTES.look}
          className="rounded-lg bg-[var(--primary-container)] px-6 py-3 text-[0.85rem] font-semibold uppercase tracking-[0.05em] text-white no-underline transition-colors hover:bg-[var(--primary)]"
        >
          {es ? "Ir a los cuadros" : "Go to the pictures"}
        </Link>
        <Link
          href={ROUTES.home}
          className="rounded-lg border border-[var(--primary-container)] px-6 py-3 text-[0.85rem] font-semibold uppercase tracking-[0.05em] text-[var(--primary-container)] no-underline transition-colors hover:bg-[var(--primary-container)]/10"
        >
          {es ? "Volver al inicio" : "Back to home"}
        </Link>
      </div>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[var(--featured-border)] bg-[var(--surface-bright)] p-6 md:p-8">
      <h2 className="text-2xl text-[var(--primary)]">{title}</h2>
      <p className="mt-2 text-[var(--on-surface-variant)]">{description}</p>
      <div className="mt-6 space-y-6">{children}</div>
    </section>
  );
}

function Group({ legend, children }: { legend: string; children: React.ReactNode }) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-3 text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
        {legend}
      </legend>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </fieldset>
  );
}

function Choice({
  selected,
  pressed,
  onClick,
  children,
}: {
  selected: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed ? selected : undefined}
      onClick={onClick}
      className={[
        "min-h-11 rounded-lg border px-5 py-2.5 text-[0.95rem] transition-colors",
        selected
          ? "border-[var(--primary-container)] bg-[var(--primary-container)] text-white"
          : "border-[var(--outline-variant)] bg-[var(--surface)] text-[var(--on-surface)] hover:border-[var(--primary-container)]",
      ].join(" ")}
    >
      {children}
    </button>
  );
}

function Toggle({
  label,
  pressed,
  onLabel,
  offLabel,
  onChange,
}: {
  label: string;
  pressed: boolean;
  onLabel: string;
  offLabel: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      className={[
        "flex min-h-11 items-center gap-3 rounded-lg border px-4 py-2.5 text-left transition-colors",
        pressed
          ? "border-[var(--primary-container)] bg-[var(--primary-container)]/10"
          : "border-[var(--outline-variant)] bg-[var(--surface)] hover:border-[var(--primary-container)]",
      ].join(" ")}
    >
      <span className="text-[0.95rem] text-[var(--on-surface)]">{label}</span>
      <span
        className={[
          "rounded-full px-2 py-0.5 text-xs font-semibold uppercase",
          pressed
            ? "bg-[var(--primary-container)] text-white"
            : "bg-[var(--surface-variant)] text-[var(--on-surface-variant)]",
        ].join(" ")}
      >
        {pressed ? onLabel : offLabel}
      </span>
    </button>
  );
}
