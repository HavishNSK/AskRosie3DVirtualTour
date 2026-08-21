"use client";

import { useExperience } from "@/store/experience";

export function SettingsHeader() {
  const language = useExperience((state) => state.language);
  const es = language === "es";

  return (
    <header className="mb-10">
      <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[var(--on-surface-variant)]">
        Ask Rosie
      </p>
      <h1 className="mt-3 text-4xl text-[var(--primary)] md:text-5xl">
        {es ? "Ajustes" : "Settings"}
      </h1>
      <p className="mt-3 max-w-xl text-[var(--on-surface-variant)]">
        {es
          ? "Personaliza tu visita: elige quién mira y ajusta las preferencias de lectura, accesibilidad e idioma."
          : "Personalize your visit: choose who is looking and adjust reading, accessibility, and language preferences."}
      </p>
    </header>
  );
}
