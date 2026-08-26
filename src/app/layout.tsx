import type { Metadata } from "next";
import { ExperienceEffects } from "@/components/chrome/ExperienceEffects";
import { SiteHeader } from "@/components/chrome/SiteHeader";
import { SiteFooter } from "@/components/chrome/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ask Rosie | Crystal Bridges Picture Museum",
  description:
    "Ask Rosie is an educational companion for looking closely at the Crystal Bridges Museum of American Art collection with students, teachers, and families.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="flex min-h-dvh flex-col bg-[var(--paper)] text-[var(--ink)] antialiased">
        <ExperienceEffects />
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
