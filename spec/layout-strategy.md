# Early American Wing Layout Strategy

## Decision

Use a **five-space sequential gallery**: Entry Vestibule, Great Hall Corridor,
Gallery A, Bridge Gallery, and Gallery B. This preserves the bridge-over-pond
character documented in the Safdie material while providing discrete walls for
the artwork program.

The visitor moves through the spaces in chronological order, from an arrival
threshold to early American works in Gallery A, a light-filled bridge pause,
and a broader American-story presentation in Gallery B. This is a narrative
sequence, not a literal reconstruction of current curation.

## Geometry Rules For R3

- A shared boundary is represented by exactly one wall object. Never create a
  duplicate wall for each adjoining room.
- Each internal divider has one centered 4 m portal, leaving two equal 5 m
  artwork-bearing wall runs on a 14 m-wide room.
- The outer side walls are segmented only where their material changes.
- Gallery walls and dividers use a 4.2 m height and 0.15 m thickness.
- The bridge side walls use 4.2 m-tall, 0.05 m glass panels. Its 3.8 m ceiling
  is a deliberate transition, not a mismatched wall height.
- Door frames sit on the two portal edges and header, not at the portal center.
- The active geometry must be derived from the approved plan; do not hand-place
  secondary walls in the React scene.

## Review Criteria

- The plan reads as five connected spaces from north to south.
- Every artwork placement remains on a solid, dedicated hanging surface.
- The bridge has glass on both side walls and stays free of hung works.
- No divider is duplicated in the geometry input.
- The central circulation path remains unobstructed from entry to Gallery B.
