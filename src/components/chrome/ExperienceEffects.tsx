"use client";

import { useEffect } from "react";
import { rehydrateExperience, useExperience } from "@/store/experience";
import { applyExperienceToDocument } from "@/lib/experience-classes";

export function ExperienceEffects() {
  const textSize = useExperience((state) => state.textSize);
  const highContrast = useExperience((state) => state.highContrast);
  const reducedMotion = useExperience((state) => state.reducedMotion);
  const simplified = useExperience((state) => state.simplified);
  const language = useExperience((state) => state.language);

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
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-[60] focus:rounded-lg focus:bg-[var(--primary)] focus:px-4 focus:py-2 focus:text-white"
    >
      {es ? "Saltar al contenido" : "Skip to content"}
    </a>
  );
}
