"use client";

import { RoleGoal } from "@/components/onboarding/RoleGoal";
import { useExperience } from "@/store/experience";

export default function HomePage() {
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const es = language === "es";

  return (
    <main
      id="main"
      className="relative mx-auto flex min-h-[calc(100dvh-8.5rem)] max-w-[90rem] flex-col justify-center px-6 py-16 sm:px-10 lg:px-16"
    >
      <div
        className="pointer-events-none absolute inset-y-16 right-[8%] hidden w-px bg-[var(--gold)]/70 lg:block"
        aria-hidden="true"
      />

      <p className="text-[0.72rem] uppercase tracking-[0.22em] text-[var(--walnut)]">
        {es
          ? "Ask Rosie · Crystal Bridges Museum of American Art"
          : "Ask Rosie · Crystal Bridges Museum of American Art"}
      </p>
      <h1 className="display mt-8 max-w-4xl text-6xl leading-[1.05] text-[var(--forest)] sm:text-7xl lg:text-8xl">
        {es ? (simplified ? "Mira de cerca." : "Mira más de cerca.") : "Look closer."}
      </h1>
      <p className="mt-8 max-w-xl text-xl leading-relaxed text-[var(--ink-soft)] sm:text-2xl">
        {es
          ? simplified
            ? "Una guía para estudiantes, docentes y familias que visitan la colección de Crystal Bridges."
            : "Compañero educativo para estudiantes, docentes y familias en la colección de arte estadounidense."
          : simplified
            ? "A guide for students, teachers, and families visiting the Crystal Bridges collection."
            : "An educational companion for students, teachers, and families in the American art collection."}
      </p>

      <RoleGoal />
    </main>
  );
}
