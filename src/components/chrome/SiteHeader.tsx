"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/data/routes";
import { useExperience } from "@/store/experience";

export function SiteHeader() {
  const pathname = usePathname();
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);

  if (pathname.startsWith(ROUTES.gallery)) {
    return null;
  }

  const es = language === "es";
  const links = [
    {
      href: ROUTES.look,
      label: simplified ? (es ? "Cuadros" : "Pictures") : es ? "Mirar" : "Look",
    },
    {
      href: ROUTES.journey,
      label: simplified ? (es ? "Camino" : "Path") : es ? "Recorrido" : "Journey",
    },
    {
      href: ROUTES.gallery,
      label: es ? "Galería" : "Gallery",
    },
  ];

  return (
    <header className="relative z-30 border-b border-[var(--walnut)]/15 bg-[var(--paper)]">
      <div className="mx-auto flex max-w-[90rem] items-baseline justify-between gap-6 px-4 py-4 sm:px-6">
        <Link
          href={ROUTES.home}
          className="text-[0.95rem] tracking-[0.04em] text-[var(--forest)] no-underline"
        >
          <span className="uppercase tracking-[0.18em]">Crystal Bridges</span>
          <span className="mx-2 text-[var(--gold)]" aria-hidden="true">
            ×
          </span>
          <span>Ask Rosie</span>
        </Link>
        <nav aria-label={es ? "Secciones del museo" : "Museum sections"}>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {links.map((link) => {
              const current =
                link.href === ROUTES.look
                  ? pathname === ROUTES.look || pathname.startsWith("/artwork")
                  : pathname === link.href || pathname.startsWith(`${link.href}/`);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={[
                      "text-[0.92rem] tracking-[0.08em] no-underline",
                      current
                        ? "text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-8"
                        : "text-[var(--ink-soft)] hover:text-[var(--forest)]",
                    ].join(" ")}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
