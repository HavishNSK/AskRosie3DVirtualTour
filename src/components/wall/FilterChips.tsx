"use client";

import type { ReactNode } from "react";
import { useExperience } from "@/store/experience";

export type WallFilters = {
  onViewOnly: boolean;
  artists: string[];
  media: string[];
  themes: string[];
};

export const EMPTY_FILTERS: WallFilters = {
  onViewOnly: false,
  artists: [],
  media: [],
  themes: [],
};

export function filtersAreActive(filters: WallFilters) {
  return (
    filters.onViewOnly ||
    filters.artists.length > 0 ||
    filters.media.length > 0 ||
    filters.themes.length > 0
  );
}

type FilterChipsProps = {
  filters: WallFilters;
  artists: string[];
  media: string[];
  themes: string[];
  onChange: (filters: WallFilters) => void;
};

export function FilterChips({
  filters,
  artists,
  media,
  themes,
  onChange,
}: FilterChipsProps) {
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const es = language === "es";

  function toggle(list: string[], value: string) {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  const artistLabel = es ? "Artista" : "Artist";
  const mediaLabel = es
    ? simplified
      ? "Técnica"
      : "Medio"
    : simplified
      ? "How it was made"
      : "Medium";
  const themeLabel = es ? "Tema" : simplified ? "Ideas" : "Theme";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <p className="text-[0.72rem] uppercase tracking-[0.18em] text-[var(--walnut)]">
          {es
            ? simplified
              ? "Elegir obras"
              : "Afinar la pared"
            : simplified
              ? "Choose pictures"
              : "Wander by"}
        </p>
        {filtersAreActive(filters) ? (
          <button
            type="button"
            onClick={() => onChange(EMPTY_FILTERS)}
            className="text-sm tracking-wide text-[var(--forest)] underline decoration-[var(--gold)] underline-offset-4"
          >
            {es ? (simplified ? "Quitar filtros" : "Quitar filtros") : simplified ? "Show all" : "Clear filters"}
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        <Chip
          label={
            es
              ? simplified
                ? "Se pueden ver ahora"
                : "Obras en exhibición"
              : simplified
                ? "On view now"
                : "Works currently on view"
          }
          pressed={filters.onViewOnly}
          onClick={() => onChange({ ...filters, onViewOnly: !filters.onViewOnly })}
        />
      </div>

      <div className="flex flex-wrap gap-3">
        {artists.length > 0 ? (
          <ChipDrawer
            legend={artistLabel}
            count={filters.artists.length}
          >
            {artists.map((artist) => (
              <Chip
                key={artist}
                label={artist}
                pressed={filters.artists.includes(artist)}
                onClick={() =>
                  onChange({ ...filters, artists: toggle(filters.artists, artist) })
                }
              />
            ))}
          </ChipDrawer>
        ) : null}

        {media.length > 0 ? (
          <ChipDrawer legend={mediaLabel} count={filters.media.length}>
            {media.map((item) => (
              <Chip
                key={item}
                label={item}
                pressed={filters.media.includes(item)}
                onClick={() =>
                  onChange({ ...filters, media: toggle(filters.media, item) })
                }
              />
            ))}
          </ChipDrawer>
        ) : null}

        {themes.length > 0 ? (
          <ChipDrawer legend={themeLabel} count={filters.themes.length}>
            {themes.map((theme) => (
              <Chip
                key={theme}
                label={theme}
                pressed={filters.themes.includes(theme)}
                onClick={() =>
                  onChange({ ...filters, themes: toggle(filters.themes, theme) })
                }
              />
            ))}
          </ChipDrawer>
        ) : null}
      </div>
    </div>
  );
}

function ChipDrawer({
  legend,
  count,
  children,
}: {
  legend: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <details className="min-w-[12rem] flex-1 rounded-sm border border-[var(--walnut)]/15 bg-[var(--label)]/40 px-3 py-2">
      <summary className="cursor-pointer text-[0.72rem] uppercase tracking-[0.16em] text-[var(--ink-soft)]">
        {legend}
        {count > 0 ? ` · ${count}` : ""}
      </summary>
      <div className="mt-2 flex max-h-36 flex-wrap gap-2 overflow-auto pb-1">
        {children}
      </div>
    </details>
  );
}

function Chip({
  label,
  pressed,
  onClick,
}: {
  label: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={[
        "min-h-9 px-3.5 py-1.5 text-left text-[0.92rem] tracking-[0.03em] transition-colors",
        "border",
        pressed
          ? "border-[var(--forest)] bg-[var(--forest)] text-[var(--label)]"
          : "border-[var(--gold)] bg-[var(--label)]/70 text-[var(--ink)] hover:border-[var(--walnut)]",
      ].join(" ")}
    >
      {label}
    </button>
  );
}
