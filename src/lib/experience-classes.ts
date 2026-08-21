import type { ExperienceLanguage, TextSize } from "@/store/experience";

export type ExperienceClassInput = {
  textSize: TextSize;
  highContrast: boolean;
  reducedMotion: boolean;
  simplified: boolean;
  language: ExperienceLanguage;
};

export const EXPERIENCE_HTML_CLASSES = [
  "text-size-md",
  "text-size-lg",
  "text-size-xl",
  "high-contrast",
  "reduced-motion",
  "simplified",
  "lang-es",
] as const;

export function experienceClasses(settings: ExperienceClassInput): string[] {
  const classes: string[] = [`text-size-${settings.textSize}`];
  if (settings.highContrast) classes.push("high-contrast");
  if (settings.reducedMotion) classes.push("reduced-motion");
  if (settings.simplified) classes.push("simplified");
  if (settings.language === "es") classes.push("lang-es");
  return classes;
}

export function applyExperienceToDocument(settings: ExperienceClassInput) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  for (const className of EXPERIENCE_HTML_CLASSES) {
    root.classList.remove(className);
  }
  for (const className of experienceClasses(settings)) {
    root.classList.add(className);
  }
  root.lang = settings.language;
}
