"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/data/routes";
import { useExperience } from "@/store/experience";

export function SiteFooter() {
  const pathname = usePathname();
  const language = useExperience((state) => state.language);

  if (pathname.startsWith(ROUTES.gallery) || pathname.startsWith(ROUTES.look)) {
    return null;
  }

  const es = language === "es";
  const year = new Date().getFullYear();

  const links = [
    { href: "#", label: es ? "Acerca de" : "About" },
    { href: "#", label: es ? "Privacidad" : "Privacy Policy" },
    { href: ROUTES.settings, label: es ? "Accesibilidad" : "Accessibility" },
    { href: "#", label: es ? "Contacto" : "Contact" },
  ];

  return (
    <footer className="mt-20 border-t border-[var(--outline-variant)] bg-[var(--surface-bright)]">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-4 px-6 py-10 md:flex-row md:justify-between">
        <p className="text-center text-[0.72rem] uppercase tracking-[0.16em] text-[var(--on-surface-variant)]">
          © {year} Crystal Bridges Museum of American Art
        </p>
        <nav
          aria-label={es ? "Enlaces del pie" : "Footer links"}
          className="flex flex-wrap justify-center gap-x-6 gap-y-2"
        >
          {links.map((link, index) => (
            <Link
              key={`${link.label}-${index}`}
              href={link.href}
              className="text-sm text-[var(--on-surface-variant)] no-underline transition-opacity hover:text-[var(--primary)] hover:opacity-80"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
