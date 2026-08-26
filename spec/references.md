# Remote references & documented assumptions

## Primary sources (downloaded to captures/raw/maps/)
1. McGill Moshe Safdie Archive, Crystal Bridges record (floor plan, site
   section, gallery-bridge axonometric):
   https://cac.mcgill.ca/moshesafdie/fullrecord.php?ID=10857&d=1
2. CB Event Venues map PDF (floor levels, main entrance):
   https://images.crystalbridges.org/uploads/2024/09/Crystal-Bridges-Venue-Map_updated.pdf
3. Sensory-Friendly Map PDF (gallery-by-gallery): crystalbridges.org assets S3
4. Visit Bentonville inside press map PDF (111523_Inside_PRESS)

## Context articles (drawings + facts)
- Architectural Record 2026-06-05 expansion piece (phasing plan naming
  Eleven Restaurant, Galleries 1/2/5/Bigelow Bridge, North Entrance)
- Dezeen 2026-06-01 expansion; ArchDaily 2021 lobby reconfiguration note
  ("reconfigured main lobby and courtyard completed May 2021")

## Known numbers
- Original building: 200,000 sq ft / 18,600 m² (Safdie Architects project page)
- Post-2026 expansion total: 314,000 sq ft (+114,000)
- Museum opened 2011-11-11; architect Moshe Safdie
- Construction: concrete walls with wood inlays; laminated timber beam roofs;
  bridges double as dams over two spring-fed ponds

## Documented assumptions for proportional build (v1)
| Assumption | Value | Basis |
|---|---|---|
| Doorway width | 0.95 m | ADA/common museum standard |
| Artwork hang center | 148 cm | museum standard band 145–152 |
| Ceiling height galleries | ~4.2 m | archive interior photos proportion |
| Plan scale anchor | original footprint area | Safdie published sq ft |

## Warnings
- June 2026: 114k sq ft expansion opened; some main galleries restricted —
  archive plans may not match current as-built wing interiors.
- Safdie Archive images © Safdie Architects: reference only, no redistribution.

## Patch path to measured 1:1
Capture per captures/raw/README.md → replace assumptions in floor-plan.json
with M1–M8 + per-artwork offsets → re-run validate.mjs gates → rebuild.
