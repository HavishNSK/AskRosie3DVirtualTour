import type { Metadata } from "next";
import { SettingsHeader } from "@/components/settings/SettingsHeader";
import { SettingsPanel } from "@/components/settings/SettingsPanel";

export const metadata: Metadata = {
  title: "Settings | Ask Rosie",
  description:
    "Choose who is looking and adjust reading, accessibility, and language preferences for Ask Rosie.",
};

export default function SettingsPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-3xl px-6 py-12 md:py-16">
      <SettingsHeader />
      <SettingsPanel />
    </main>
  );
}
