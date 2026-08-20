import type { Artwork } from "./types";

/**
 * Stub until harvest agent writes the full Crystal Bridges records.
 * Image paths are /artworks/{id}.jpg
 */
export const ARTWORKS: Artwork[] = [];

export function getArtwork(id: string) {
  return ARTWORKS.find((work) => work.id === id);
}

export function adjacentArtwork(id: string) {
  const index = ARTWORKS.findIndex((work) => work.id === id);
  if (index < 0) return { prev: undefined, next: undefined };
  return {
    prev: ARTWORKS[index - 1],
    next: ARTWORKS[index + 1],
  };
}

export const ALL_THEMES = () =>
  Array.from(new Set(ARTWORKS.flatMap((work) => work.themes))).sort();

export const ALL_MEDIA = () =>
  Array.from(new Set(ARTWORKS.map((work) => work.classification))).sort();

export const ALL_ARTISTS = () =>
  Array.from(new Set(ARTWORKS.map((work) => work.artist))).sort();

export const JOURNEY_IDS = [
  "kindred-spirits",
  "jimson-weed",
  "florida-mexicana",
  "baptism",
  "soundsuit",
  "we-the-people",
] as const;
