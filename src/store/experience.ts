"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { LearningGoal, VisitorRole } from "@/data/types";

export type TextSize = "md" | "lg" | "xl";
export type ExperienceLanguage = "en" | "es";

export type ExperienceState = {
  role: VisitorRole | null;
  goal: LearningGoal | null;
  textSize: TextSize;
  highContrast: boolean;
  reducedMotion: boolean;
  simplified: boolean;
  language: ExperienceLanguage;
  hasHydrated: boolean;
  setRole: (role: VisitorRole) => void;
  setGoal: (goal: LearningGoal | null) => void;
  setTextSize: (textSize: TextSize) => void;
  setHighContrast: (highContrast: boolean) => void;
  setReducedMotion: (reducedMotion: boolean) => void;
  setSimplified: (simplified: boolean) => void;
  setLanguage: (language: ExperienceLanguage) => void;
  completeOnboarding: (role: VisitorRole, goal: LearningGoal | null) => void;
  setHasHydrated: (hasHydrated: boolean) => void;
};

const STORAGE_KEY = "ask-rosie-experience";

export const useExperience = create<ExperienceState>()(
  persist(
    (set) => ({
      role: null,
      goal: null,
      textSize: "md",
      highContrast: false,
      reducedMotion: false,
      simplified: false,
      language: "en",
      hasHydrated: false,
      setRole: (role) => set({ role }),
      setGoal: (goal) => set({ goal }),
      setTextSize: (textSize) => set({ textSize }),
      setHighContrast: (highContrast) => set({ highContrast }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setSimplified: (simplified) => set({ simplified }),
      setLanguage: (language) => set({ language }),
      completeOnboarding: (role, goal) => set({ role, goal }),
      setHasHydrated: (hasHydrated) => set({ hasHydrated }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        role: state.role,
        goal: state.goal,
        textSize: state.textSize,
        highContrast: state.highContrast,
        reducedMotion: state.reducedMotion,
        simplified: state.simplified,
        language: state.language,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        try {
          const stored = window.localStorage.getItem(STORAGE_KEY);
          if (
            !stored &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ) {
            state.setReducedMotion(true);
          }
        } catch {
          // Storage can be unavailable in private contexts.
        }
        state.setHasHydrated(true);
      },
    },
  ),
);

export function rehydrateExperience() {
  if (typeof window === "undefined") return;
  void useExperience.persist.rehydrate();
}
