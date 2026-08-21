/** Shared file map for parallel agents. Do not invent new top-level routes. */

export const ROUTES = {
  home: "/",
  look: "/look",
  artwork: (id: string) => `/artwork/${id}`,
  gallery: "/gallery",
  galleryArtwork: (id: string) => `/gallery?focus=${id}`,
  journey: "/journey",
  reflect: "/journey/reflect",
  settings: "/settings",
} as const;

export const ARTWORK_IDS = [
  "bentwood-sphere",
  "florida-mexicana",
  "baptism",
  "george-washington",
  "kindred-spirits",
  "the-cathedral",
  "spring-homer",
  "rosie-the-riveter",
  "jimson-weed",
  "ambulance-call",
  "oh-mary-dont-you-weep",
  "coca-cola-3",
  "number-30",
  "sun-in-an-empty-room",
  "mischief",
  "what-we-want",
  "silver-upper-white-river",
  "soundsuit",
  "untitled-la",
  "we-the-people",
  "untitled-america",
  "florentine-nobleman",
  "infinity-mirrored-room",
] as const;
