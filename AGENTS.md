# Agent Brief

## What This App Is

Ask Rosie is an educational companion for Crystal Bridges Museum of American Art.
It combines a walkable 3D gallery, artwork detail pages, and the Ask Rosie guide/chat
experience for students, teachers, and families.

## What Matters Most

- Preserve the museum-first tone: curated, calm, educational, and grounded in records.
- Keep the 3D gallery architectural, not game-like.
- Keep Rosie answers tied to the app's museum data and artwork records.
- Favor minimal, correct changes over broad rewrites.

## Canonical Docs

- `README.md` for the app overview and stack.
- `spec/curatorial-plan.md` for gallery narrative and artwork sequence.
- `spec/evidence-ledger.md` for architectural claims and known defects.
- `spec/references.md` for sources and assumptions.
- `spec/redesign-brief.md` for the current interaction and hallway redesign plan.
- `TODO.md` for current work state and remaining tasks.

## Client Context (Crystal Bridges)

- `spec/client/problem-statement.md` — **HARD CONSTRAINT**: do not deviate from this problem definition.
- `spec/client/requirements.md` — client goals, timeline, deliverables (reference).
- `spec/client/brand-tone.md` — Crystal Bridges tone, brand, and content guidelines (reference).
- `spec/client/artwork-map.md` — school programs tour artwork map and gallery layout (reference).

## Guardrails

- Do not change the app's purpose into a generic chatbot or game.
- Do not remove evidence-backed gallery structure without updating the spec.
- Do not invent museum facts when reference data exists or is called out as unknown.
- Keep accessibility and reduced-motion behavior intact.

## Useful Entry Points

- `src/components/gallery/` for the 3D wing.
- `src/components/rosie/` for the Ask Rosie UI.
- `src/lib/` for answer logic and helpers.
- `src/store/` for shared experience state.
