"use client";

import Link from "next/link";
import { ROUTES } from "@/data/routes";
import { useExperience } from "@/store/experience";

export default function HomePage() {
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const es = language === "es";

  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-[1280px] flex-col items-center px-6 py-16 md:py-24"
    >
      <section className="mx-auto mb-20 flex max-w-3xl flex-col items-center gap-8 text-center md:mb-28">
        <div className="space-y-5">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[var(--on-surface-variant)]">
            Ask Rosie · Crystal Bridges Museum of American Art
          </p>
          <h1 className="text-5xl leading-[1.1] text-[var(--primary)] md:text-7xl">
            {es ? (simplified ? "Mira de cerca." : "Mira más de cerca.") : "Look closer."}
          </h1>
          <p className="mx-auto max-w-2xl text-lg leading-relaxed text-[var(--on-surface-variant)] md:text-xl">
            {es
              ? simplified
                ? "Una guía para estudiantes, docentes y familias en la colección de Crystal Bridges."
                : "Un compañero educativo para estudiantes, docentes y familias en la colección de arte estadounidense."
              : simplified
                ? "A guide for students, teachers, and families in the Crystal Bridges collection."
                : "An educational companion for students, teachers, and families in the American art collection."}
          </p>
        </div>

        <div className="mt-2 flex w-full flex-col gap-4 sm:w-auto sm:flex-row">
          <Link
            href={ROUTES.look}
            className="rounded-lg bg-[var(--primary-container)] px-8 py-4 text-center text-[0.85rem] font-semibold uppercase tracking-[0.05em] text-white no-underline transition-colors hover:bg-[var(--primary)]"
          >
            {es
              ? simplified
                ? "Ver los cuadros"
                : "Seguir mirando"
              : "Continue looking"}
          </Link>
          <Link
            href={ROUTES.settings}
            className="rounded-lg border border-[var(--primary-container)] px-8 py-4 text-center text-[0.85rem] font-semibold uppercase tracking-[0.05em] text-[var(--primary-container)] no-underline transition-colors hover:bg-[var(--primary-container)]/10"
          >
            {es ? "Cambiar visitante" : "Change who is looking"}
          </Link>
        </div>
      </section>

      <section className="w-full max-w-4xl">
        <div className="flex flex-col items-center justify-between gap-8 rounded-2xl border border-[var(--featured-border)] bg-[var(--featured-card)] p-8 shadow-[0_4px_20px_rgba(0,0,0,0.04)] md:flex-row md:p-12">
          <div className="flex-grow space-y-3 text-center md:text-left">
            <h3 className="text-2xl text-[var(--primary)]">
              {es ? "Entra en la colección" : "Step Inside the Collection"}
            </h3>
            <p className="text-[var(--on-surface-variant)]">
              {es
                ? "Haz un recorrido virtual de 360° y explora las obras maestras del arte estadounidense desde cualquier lugar."
                : "Take a 360° virtual gallery tour and explore the masterpieces of American art from anywhere in the world."}
            </p>
          </div>
          <Link
            href={ROUTES.gallery}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-[var(--primary-container)] bg-[var(--surface)] px-6 py-3 text-[0.85rem] font-semibold uppercase tracking-[0.05em] text-[var(--primary)] no-underline shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-colors hover:bg-[var(--surface-variant)]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M12 3v18M4 7.5l8 4.5 8-4.5"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </svg>
            {es ? "Iniciar tour virtual" : "Launch Virtual Tour"}
          </Link>
        </div>
      </section>
    </main>
  );
}
