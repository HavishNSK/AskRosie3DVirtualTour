# Redesign Brief

## Goal

Make the Crystal Bridges gallery feel like a signature, state-of-the-art museum
experience while keeping Ask Rosie calm, educational, and grounded in records.

## Decisions

- Hallways should read as a cohesive Crystal Bridges threshold language.
- All hallway floors should use the tiled limestone treatment.
- Ask Rosie should open with smooth slide-in / slide-out motion.
- The app should support three explicit Rosie modes: Student, Educator, Teacher.
- Mode selection should be user-chosen, not inferred from PII.

## Open Questions

- How bold should the hallway identity become relative to the current gallery rooms?
- Should mode selection happen once at entry or remain switchable later?
- Which room details should become consistent across every space?

## Next Implementation Buckets

1. Artwork presentation
   - Raise misaligned works.
   - Put nameplates below frames.
   - Audit artwork scale and wall spacing.

2. Hallway system
   - Apply one coordinated floor and trim language.
   - Replace generic corridor feel with Crystal Bridges material rhythm.
   - Add room-specific architectural details.

3. Motion system
   - Animate Rosie HUD open/close.
   - Animate inspect panel open/close.
   - Add button and focus-state micro-motion.

4. Rosie modes
   - Add Student / Educator / Teacher mode selection.
   - Thread the chosen mode into response tone and prompts.
   - Remove any PII-based branching.
