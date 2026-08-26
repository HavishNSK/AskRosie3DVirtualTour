# building-spec / placements JSON format (v1)

All coordinates in meters, XY plan view. Y-up is scene-space later; here Y is plan north.

## File types

### Floor plan (`floor-plan.json`)
```json
{
  "version": "1.0",
  "units": "meters",
  "meta": {
    "name": "string",
    "fidelity": "proportional | measured",
    "assumptions": ["string"],
    "sources": ["string"]
  },
  "walls": [
    { "id": "w1", "a": [0,0], "b": [6,0], "heightM": 4.2, "thicknessM": 0.3,
      "material": "concrete" }
  ],
  "floors": [
    { "id": "room-1", "name": "Early American Gallery",
      "polygon": [[0,0],[6,0],[6,5],[0,5]],
      "material": "wood", "ceilingHeightM": 4.2 }
  ],
  "openings": [
    { "id": "d1", "wallId": "w1", "offsetM": 2.0, "widthM": 0.95,
      "heightM": 2.2, "sillM": 0, "kind": "doorway" }
  ]
}
```

### Placements (`placements.json`) — validated against a floor plan
```json
{
  "placements": [
    { "ref": "kindred-spirits", "wallId": "w3", "offsetM": 1.4,
      "centerYCm": 148 }
  ]
}
```

## Validation rules (enforced by validate.mjs)
- version must be "1.0", units "meters"
- wall ids unique; a/b are [number,number]; heightM>0; thicknessM>0
- floor polygons have >=3 points
- opening/artwork wallId must exist; offsetM>=0; offsetM+widthM<=wall length
- opening kinds: doorway | passage | window | vitrine
- artwork centerYCm within 80–220 (catches cm/m mixups); target band 145–152
- placement refs should exist in artworks-index.json when --index passed (error)
- fidelity "proportional" requires meta.assumptions non-empty

## CLI
node spec/validate.mjs FILE.json [--index spec/artworks-index.json]
