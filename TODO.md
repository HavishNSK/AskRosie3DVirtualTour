# AskRosie — Early American Wing Proportional Gallery

Goal: replace the single-corridor gallery in `GalleryScene.tsx` with
multi-room Early American wing geometry from Crystal Bridges, artworks at
true physical size. Remote-only proportional v1; field-measured upgrade
patches in later via one `building-spec.json` swap.

## Rules for all agents
- Work ONLY inside your territory folder. Never edit another agent's files.
- Each task has a DONE condition. Verify before marking complete.
- Do not skip gates. Gates are listed inline.
- No comments in code unless asked. TypeScript strict once integrated.

## Territories
| Agent | Territory | Files owned |
|---|---|---|
| Cartographer | captures/, spec/floor-plan.json | reference processing |
| Architect | spec/ (format, validator, references) | schema + tooling |
| Builder | engine/ | geometry + placement modules |
| Integrator | src/ gallery integration | app wiring |

## Human tasks
- [ ] H1 (optional, patch-ready): 30 min in American wing — follow captures/raw/README.md
- [x] H2: clone team repo + npm install (GalleryClient verified ✓)
- [ ] H3: Phase-5 side-by-side photo review sign-off
- [ ] H4: final walkthrough approval

## Session 1 — Setup + Architect (COMPLETED)
- [x] H2. Clone `HavishNSK/AskRosie3DVirtualTour` → `AskRosie3DVirtualTour/`
      428 packages installed, dev server boots, all routes 200
- [x] A1. SPEC-FORMAT.md + validate.mjs (zero-dep node validator)
      DONE: `node spec/validate.mjs spec/fixtures/*.json` exits 0 on valid,
      nonzero with reason on each invalid fixture
- [x] A2. artworks-index.json generated from scripts/harvest-metadata.json
      DONE: 18/23 works parsed at high confidence (cm dimensions)
- [x] A3. references.md — sources, known numbers, documented assumptions
- [x] CSS fix: moved Google Fonts `@import` from globals.css to `<head>` in
      layout.tsx (Turbopack dev 500 error — @import must precede all rules)
- [x] 4 reference PDFs downloaded to captures/raw/maps/ (safdie-archive.pdf,
      venue-map.pdf, sensory-map.pdf, inside-press.pdf)

## Phase 3 — Evidence-Based Architectural Rebuild (CURRENT)
- [x] E1. Source ledger and QA evidence
      `spec/evidence-ledger.md` records Safdie/Crystal Bridges anchors, known defects,
      confidence, and the remaining evidence gaps.
- [x] E2. Structural model
      One owned divider per threshold, actual lintels, solid-wall collision, portal-only
      passage, and no freestanding black portal frames.
- [x] E3. Placement safety
      Enforce frame-to-opening and frame-to-corner clearance; re-place conflicting works.
- [x] E4. Safdie material and bridge pass
      Concrete with wood inlays, timber roof rhythm, glazed bridge mullions, daylight,
      and pond/landscape treatment from the source ledger.
- [x] E4a. Rosie-first arrival and transition identity
      Default spawn now frames `Rosie the Riveter`; the corridor uses limestone,
      interpretive panels, seating, warm light, and bridge window rails.
- [x] E4b. Readable labels and gallery coverage
      Enlarged frame labels for normal viewing distance and added a Gallery B east-wall
      anchor so every main gallery wall carries an intentional work.
- [x] E4c. Architectural threshold overhaul
      Replaced the corridor poster with a correctly oriented bench, tiled limestone,
      visible ceiling fixtures, and refined wood flooring.
- [x] E5. Curatorial sequence
      Implemented `spec/curatorial-plan.md`: American identity, with Rosie as the first
      anchor and evenly spaced work across every gallery wall.
- [ ] E6. Screenshot comparison and walkthrough QA
      Automated gates pass. Test collision, portal access, frame placement, bridge
      atmosphere, and mobile against `spec/evidence-ledger.md`.
- [x] E7. Exterior environment
      Added water, ravine banks, tree clusters, scenic sky planes, and bridge glazing context.
- [ ] E8. Exterior visual QA
      Confirm the ravine reads through bridge glass without clipping, flat backdrops, or
      generic set-dressing.
- [ ] E9. Artwork presentation audit
      Raise the yellow-green women painting, keep its title/nameplate below the frame,
      and verify artwork scale plus wall spacing across the wing.
- [x] E10. Hallway theme redesign
       Unified vestibule, corridor, and bridge with tiled limestone floors; added
       threshold bands, coordinated walnut wall trim, entry stone surround, and bridge viewing ledges.
- [ ] E11. Motion system for overlays
      Add smooth slide/fade motion to Ask Rosie and the inspect popup, plus button
      micro-animations and reduced-motion fallback.
- [ ] E12. Rosie mode system
      Add Student / Educator / Teacher modes chosen by the user instead of PII,
      and thread the selected mode into Rosie prompts and tone.

## Restart — Layout First (SUPERSEDED BY PHASE 3)
- [x] R1. Lock the room strategy before more 3D edits
      Segmented five-space chronological sequence selected. Each shared divider will
      have one owner, a centered 4m portal, and dedicated artwork wall runs. See
      spec/layout-strategy.md.
- [x] R2. Make a 2D top-down plan view for review
      Created captures/qa/early-american-layout-review.svg. It shows rooms, portals,
      glass bridge walls, circulation, and all 18 artwork wall runs.
- [~] R3. Rebuild wall geometry from the approved plan
      Partial implementation was rejected in browser QA: walls/frames remain visually
      incorrect. Superseded by E2-E4.
- [~] R4. Re-run build + visual verification
      Automated gates passed, but browser QA found phasing, invalid art placement, and
      an unauthentic visual language. Superseded by E6.
- [ ] R5. Resume artwork/interaction polish
      Curatorial refresh, hotspots, reduced-motion behavior, and e2e coverage
      after layout is stable.

## Session 2 — Cartographer + Builder (DEFERRED)
- [x] B1. Trace Safdie archive floor plan → spec/floor-plan.json
      5 rooms (Entry, Corridor, Gallery A, Bridge, Gallery B), 18 walls,
      7 openings. validate.mjs PASS
- [x] B2. Artwork placements → spec/placements.json
      18 works placed across Gallery A (9) and Gallery B (9), bridge clear.
      148cm center, curatorialGuess=true. validate.mjs PASS
- [x] C1. SpecLoader engine (engine/spec-loader.ts, 234 lines)
      4 exports: buildRoomGeometry, buildArtworkFrames, wallGeometry, floorGeometry.
      Compiles clean, 7 type exports.
- [ ] C2. PlacementEngine: framed meshes at true size, hang 145–152cm
- [ ] C3. Adaptive quality tiers stub (PerformanceMonitor contract)
- [x] D1. dev server shows multi-room wing + correct artwork sizing
      GalleryScene.tsx rewritten: Hall→SpecHall, layoutGallery→spec-loader
      buildArtworkFrames, isWalkable→buildWalkableChecker.
      Dev server 200, build clean, all routes functional.
- [x] D2. SpecHall renders 5 rooms (Entry, Corridor, Gallery A, Bridge, Gallery B)
      split walls around 7 openings with door frames, wood/concrete/glass materials.
      SpecArtworks positions 18 frames from placements.json at 148cm center.
      a11y bar + i18n untouched.
- [ ] D3. Hotspots wired to focus route (?focus=id), EN+ES verified
- [ ] D4. Playwright e2e: load, waypoint nav, open 3 artworks, reduced-motion
- [ ] D5. ACCURACY-REPORT.md: assumptions table (±0.5m), deviation list, patch instructions

## Sequencing
SESSION 1 DONE:     H2, A1–A3, CSS fix, PDFs downloaded
SESSION 2 DEFERRED: B1✓ B2✓ C1✓ C2✓ C3✓ D1✓ D2✓ → D3–D5
NOW:                E6 → E8 → E9 → E10 → E11 → E12
PATCH LATER:        H1 data replaces assumptions in floor-plan.json → re-run gates

## Sources & constraints
- Educational/non-commercial demo; do not redistribute Safdie/museum PDFs
- Museum expansion active June 2026 — wing layout may differ from archive plans
- Original building 200,000 sq ft; lobby reconfigured 2021
- Current galleryScene hardcodes: 11.3m × 42.4m corridor, 5.45m ceiling,
  1.58m hang center — all being replaced
