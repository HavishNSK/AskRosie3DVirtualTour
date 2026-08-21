"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ROUTES } from "@/data/routes";
import { useExperience } from "@/store/experience";

export function SiteHeader() {
  const pathname = usePathname();
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const setLanguage = useExperience((state) => state.setLanguage);

  if (pathname.startsWith(ROUTES.gallery)) {
    return null;
  }

  const es = language === "es";
  const links = [
    {
      href: ROUTES.look,
      label: simplified ? (es ? "Cuadros" : "Pictures") : es ? "Mirar" : "Look",
      match: (path: string) => path === ROUTES.look || path.startsWith("/artwork"),
    },
    {
      href: ROUTES.journey,
      label: simplified ? (es ? "Camino" : "Path") : es ? "Recorrido" : "Journey",
      match: (path: string) => path === ROUTES.journey || path.startsWith(`${ROUTES.journey}/`),
    },
    {
      href: ROUTES.gallery,
      label: es ? "Galería" : "Gallery",
      match: (path: string) => path.startsWith(ROUTES.gallery),
    },
  ];

  return (
    <header className="sticky top-0 z-40 h-[72px] border-b border-[var(--outline-variant)] bg-[var(--surface)]/95 backdrop-blur">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={ROUTES.home}
          className="display shrink-0 text-[var(--primary)] no-underline"
          aria-label="Ask Rosie, Crystal Bridges home"
        >
          <span className="hidden text-lg font-bold tracking-tight sm:inline">
            CRYSTAL BRIDGES
          </span>
          <span className="text-lg font-bold tracking-tight sm:hidden">CB</span>
          <span className="mx-2 font-normal text-[var(--secondary)]" aria-hidden="true">
            ×
          </span>
          <span className="text-lg font-bold tracking-tight">Ask Rosie</span>
        </Link>

        <nav
          aria-label={es ? "Secciones del museo" : "Museum sections"}
          className="min-w-0 flex-1 overflow-x-auto"
        >
          <ul className="flex items-center justify-center gap-4 sm:gap-6">
            {links.map((link) => {
              const current = link.match(pathname);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={current ? "page" : undefined}
                    className={[
                      "whitespace-nowrap pb-1 text-[0.8rem] font-semibold uppercase tracking-[0.06em] no-underline transition-colors sm:text-[0.85rem]",
                      current
                        ? "border-b-2 border-[var(--primary)] text-[var(--primary)]"
                        : "text-[var(--on-surface-variant)] hover:text-[var(--primary)]",
                    ].join(" ")}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            href={ROUTES.gallery}
            className="hidden items-center gap-2 rounded-lg border border-[var(--primary-container)] px-4 py-2 text-[0.8rem] font-semibold uppercase tracking-[0.05em] text-[var(--primary-container)] no-underline transition-colors hover:bg-[var(--primary-container)]/10 md:flex"
          >
            <TourIcon />
            {es ? "Tour virtual" : "Virtual Tour"}
          </Link>

          <button
            type="button"
            onClick={() => setLanguage(es ? "en" : "es")}
            aria-label={es ? "Cambiar a inglés" : "Switch to Spanish"}
            className="flex items-center gap-1 rounded-full px-2 py-2 text-[var(--primary)] transition-colors hover:bg-[var(--surface-container)]"
          >
            <GlobeIcon />
            <span className="text-xs font-semibold uppercase">{es ? "ES" : "EN"}</span>
          </button>

          <Link
            href={ROUTES.settings}
            aria-label={es ? "Ajustes" : "Settings"}
            aria-current={pathname.startsWith(ROUTES.settings) ? "page" : undefined}
            className={[
              "flex items-center rounded-full p-2 transition-colors hover:bg-[var(--surface-container)]",
              pathname.startsWith(ROUTES.settings)
                ? "text-[var(--primary)] bg-[var(--surface-container)]"
                : "text-[var(--primary)]",
            ].join(" ")}
          >
            <GearIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}

function GlobeIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3 12h18M12 3c2.5 2.5 2.5 15.5 0 18M12 3c-2.5 2.5-2.5 15.5 0 18"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function GearIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 2.5v2.2M12 19.3v2.2M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TourIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M12 3v18M4 7.5l8 4.5 8-4.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}
