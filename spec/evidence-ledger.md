# Crystal Bridges Evidence Ledger

## Verified Architectural Anchors

| Claim | Evidence | Implementation consequence | Confidence |
|---|---|---|---|
| Galleries occur in a series of independent structures beside and over the ponds. | McGill Safdie Archive, Crystal Bridges project record | Model connected gallery pavilions rather than a single uninterrupted hall. | High |
| Gallery bridge contains galleries and spans the ravine/pond system. | McGill Safdie Archive, project description and gallery-bridge axonometric | Bridge becomes a glazed pause with exterior water/light views, not an empty corridor. | High |
| Concrete walls include wood inlays. | McGill Safdie Archive, project description | Use light aggregate-concrete surfaces with restrained warm wood reveal details; remove heavy black portal frames. | High |
| Laminated wood beams compose roofs. | McGill Safdie Archive, project description | Add a repeated timber roof rhythm in gallery and bridge ceilings. | High |
| Glass is used liberally to make the site visible. | McGill Safdie Archive, project description | Bridge sides use transparent glazing, mullions, daylight, and pond/landscape treatment. | High |
| Fieldstone and limestone aggregate are indigenous site materials. | McGill Safdie Archive, project description | Use stone/aggregate at bridge and threshold surfaces, not generic beige plaster everywhere. | High |
| The target is a proportional, remote-only v1. | `spec/references.md` and no field capture set | All unmeasured dimensions remain documented assumptions with ±0.5m tolerance. | High |

## Verified Current Defects

| Defect | Evidence | Repair |
|---|---|---|
| Art appears in openings and corner zones. | Browser QA screenshots; `placements.json` has no opening or edge clearance validation. | Add placement validation against opening spans and wall-end clearance; update conflicting offsets. |
| Player can phase through walls. | Browser QA screenshots; `buildWalkableChecker` currently checks floor rectangles only. | Derive collision from solid wall segments and explicitly exempt portals. |
| Portal geometry looks like heavy freestanding black frames. | Browser QA screenshots; `SpecHall.tsx` renders dark trim separately without a masonry lintel. | Generate actual wall headers above portal openings and change trim to thin wood reveals. |
| The gallery reads as generic. | Browser QA screenshots; current scene uses uniform plaster, wood floor, fog, and no bridge/site treatment. | Apply evidence-backed concrete, wood, glazing, daylight, timber-beam, and pond-view layers. |
| Current art roster is mixed-era. | `spec/placements.json` and `spec/artworks-index.json` include Warhol, Kusama, Nick Cave, and other non-Early-American works. | Curate a documented American-history sequence or explicitly label the tour as cross-era American art. |

## Evidence Gaps

- Exact current gallery finish, beam spacing, lighting fixtures, and signage for the target wing.
- Current as-built interior layout after the 2026 expansion.
- Measured room, portal, glazing, and artwork offsets.

These gaps block a 1:1 claim but do not block a sourced proportional reconstruction.
