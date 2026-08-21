import type { Metadata } from "next";
import { A11yBar } from "@/components/chrome/A11yBar";
import { SiteHeader } from "@/components/chrome/SiteHeader";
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
      <body className="min-h-dvh bg-[var(--paper)] text-[var(--ink)] antialiased">
        <A11yBar />
        <SiteHeader />
        {children}
      </body>
    </html>
  );
}
