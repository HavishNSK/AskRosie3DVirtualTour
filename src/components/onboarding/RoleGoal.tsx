"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useRouter } from "next/navigation";
import type { LearningGoal, VisitorRole } from "@/data/types";
import { ROUTES } from "@/data/routes";
import { useExperience } from "@/store/experience";

const ROLES: { value: VisitorRole; en: string; es: string; simpleEn: string; simpleEs: string }[] = [
  { value: "student", en: "Student", es: "Estudiante", simpleEn: "Student", simpleEs: "Estudiante" },
  { value: "teacher", en: "Teacher", es: "Docente", simpleEn: "Teacher", simpleEs: "Maestra o maestro" },
  {
    value: "family",
    en: "Parent & Family",
    es: "Familia",
    simpleEn: "Family",
    simpleEs: "Familia",
  },
];

const GOALS: { value: LearningGoal; en: string; es: string; simpleEn: string; simpleEs: string }[] = [
  { value: "discover", en: "I want to discover", es: "Quiero descubrir", simpleEn: "Discover", simpleEs: "Descubrir" },
  {
    value: "understand",
    en: "I want to understand art",
    es: "Quiero entender el arte",
    simpleEn: "Understand art",
    simpleEs: "Entender el arte",
  },
  {
    value: "assignment",
    en: "Help with a school assignment",
    es: "Ayudar con una tarea escolar",
    simpleEn: "School work",
    simpleEs: "Tarea de la escuela",
  },
  {
    value: "quick-tour",
    en: "A quick museum tour",
    es: "Un recorrido breve por el museo",
    simpleEn: "A short visit",
    simpleEs: "Una visita corta",
  },
  { value: "deeper", en: "Go deeper", es: "Profundizar", simpleEn: "Go deeper", simpleEs: "Ver más" },
];

export function RoleGoal() {
  const router = useRouter();
  const headingId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const roleButtonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const storedRole = useExperience((state) => state.role);
  const storedGoal = useExperience((state) => state.goal);
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const reducedMotion = useExperience((state) => state.reducedMotion);
  const completeOnboarding = useExperience((state) => state.completeOnboarding);

  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<VisitorRole | null>(storedRole);
  const [goal, setGoal] = useState<LearningGoal | null>(storedGoal);

  const es = language === "es";

  useEffect(() => {
    setRole(storedRole);
    setGoal(storedGoal);
  }, [storedRole, storedGoal]);

  useEffect(() => {
    if (!open) return;
    headingRef.current?.focus();
    panelRef.current?.scrollIntoView({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "start",
    });
  }, [open, reducedMotion]);

  function begin() {
    setOpen(true);
  }

  function continueLooking() {
    if (storedRole) {
      router.push(ROUTES.look);
      return;
    }
    begin();
  }

  function finish() {
    if (!role) return;
    completeOnboarding(role, goal);
    router.push(ROUTES.look);
  }

  function moveRole(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowDown" && event.key !== "ArrowLeft" && event.key !== "ArrowUp") {
      return;
    }
    event.preventDefault();
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const nextIndex = (index + delta + ROLES.length) % ROLES.length;
    const nextRole = ROLES[nextIndex];
    if (!nextRole) return;
    setRole(nextRole.value);
    roleButtonRefs.current[nextIndex]?.focus();
  }

  return (
    <div className="mt-12 max-w-3xl">
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={storedRole ? continueLooking : begin}
          className="min-h-12 bg-[var(--forest)] px-8 py-3 text-[1.05rem] tracking-[0.06em] text-[var(--label)] transition-colors hover:bg-[var(--forest-bright)]"
        >
          {storedRole
            ? es
              ? simplified
                ? "Ver los cuadros"
                : "Seguir mirando"
              : simplified
                ? "See the pictures"
                : "Continue looking"
            : es
              ? simplified
                ? "Empezar"
                : "Comenzar a mirar"
              : simplified
                ? "Start"
                : "Begin looking"}
        </button>
        {storedRole ? (
          <button
            type="button"
            onClick={begin}
            className="min-h-12 border border-[var(--walnut)]/50 px-5 py-3 text-[0.95rem] text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]"
          >
            {es
              ? simplified
                ? "Cambiar quién visita"
                : "Cambiar visitante"
              : simplified
                ? "Change who is looking"
                : "Change who is looking"}
          </button>
        ) : null}
      </div>

      {open ? (
        <div
          ref={panelRef}
          id="onboarding"
          role="region"
          aria-labelledby={headingId}
          className="mt-14 border-t border-[var(--gold)]/60 pt-10"
        >
          <h2
            ref={headingRef}
            id={headingId}
            tabIndex={-1}
            className="display text-3xl text-[var(--forest)] outline-none sm:text-4xl"
          >
            {es
              ? simplified
                ? "¿Quién mira hoy?"
                : "¿Quién está mirando?"
              : simplified
                ? "Who is looking today?"
                : "Who is looking?"}
          </h2>
          <p className="mt-3 max-w-xl text-[var(--ink-soft)]">
            {es
              ? simplified
                ? "Elige una opción. Luego puedes entrar a ver las obras."
                : "Elige cómo visitas el museo. Después entrarás a la pared de cuadros."
              : simplified
                ? "Choose one. Then you can look at the pictures."
                : "Choose how you are visiting. You will enter the picture wall next."}
          </p>

          <fieldset className="mt-8 border-0 p-0">
            <legend className="mb-3 text-[0.72rem] uppercase tracking-[0.18em] text-[var(--walnut)]">
              {es ? "Rol" : "Role"}
            </legend>
            <div role="radiogroup" aria-label={es ? "Rol" : "Role"} className="flex flex-wrap gap-3">
              {ROLES.map((option, index) => {
                const selected = role === option.value;
                const label = simplified
                  ? es
                    ? option.simpleEs
                    : option.simpleEn
                  : es
                    ? option.es
                    : option.en;
                const tabbable = selected || (role === null && index === 0);
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={tabbable ? 0 : -1}
                    ref={(node) => {
                      roleButtonRefs.current[index] = node;
                    }}
                    onClick={() => setRole(option.value)}
                    onKeyDown={(event) => moveRole(event, index)}
                    className={choiceClass(selected)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="mt-10 border-0 p-0">
            <legend className="mb-3 text-[0.72rem] uppercase tracking-[0.18em] text-[var(--walnut)]">
              {es
                ? simplified
                  ? "Qué quieres hacer (opcional)"
                  : "Qué te gustaría hacer (opcional)"
                : simplified
                  ? "What do you want to do? (optional)"
                  : "What would you like to do? (optional)"}
            </legend>
            <div className="flex flex-wrap gap-3">
              {GOALS.map((option) => {
                const selected = goal === option.value;
                const label = simplified
                  ? es
                    ? option.simpleEs
                    : option.simpleEn
                  : es
                    ? option.es
                    : option.en;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setGoal(selected ? null : option.value)}
                    className={choiceClass(selected)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <button
              type="button"
              disabled={!role}
              onClick={finish}
              className="min-h-12 bg-[var(--forest)] px-8 py-3 text-[1.05rem] tracking-[0.06em] text-[var(--label)] enabled:hover:bg-[var(--forest-bright)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {es
                ? simplified
                  ? "Ir a los cuadros"
                  : "Entrar a la colección"
                : simplified
                  ? "Go to the pictures"
                  : "Enter the picture wall"}
            </button>
            <p className="text-sm text-[var(--ink-soft)]">
              {role
                ? es
                  ? simplified
                    ? "Listo para entrar."
                    : "El objetivo es opcional."
                  : simplified
                    ? "Ready to go in."
                    : "A goal is optional."
                : es
                  ? simplified
                    ? "Primero elige quién eres."
                    : "Elige un rol para continuar."
                  : simplified
                    ? "Choose who you are first."
                    : "Choose a role to continue."}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function choiceClass(selected: boolean) {
  return [
    "min-h-12 px-5 py-3 text-left text-[1rem] tracking-[0.02em] transition-colors",
    "border",
    selected
      ? "border-[var(--forest)] bg-[var(--forest)] text-[var(--label)]"
      : "border-[var(--walnut)]/35 bg-[var(--label)]/40 text-[var(--ink)] hover:border-[var(--forest)]",
  ].join(" ");
}
