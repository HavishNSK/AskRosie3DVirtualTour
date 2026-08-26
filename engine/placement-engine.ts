import {
  ArtworkPlacement,
  ArtworkIndex,
  FloorPlan,
  buildArtworkFrames,
} from "./spec-loader";

interface PlacementAccuracyResult {
  id: string;
  expectedCm: number;
  actualCm: number;
  deviation: number;
  pass: boolean;
}

export function validatePlacementAccuracy(
  placements: ArtworkPlacement[],
  artworksIndex: ArtworkIndex,
  plan: FloorPlan
): PlacementAccuracyResult[] {
  const builtFrames = buildArtworkFrames(placements, artworksIndex, plan);

  const artworkMap = new Map<string, (typeof artworksIndex.artworks)[0]>();
  for (const art of artworksIndex.artworks) {
    artworkMap.set(art.id, art);
  }

  const results: PlacementAccuracyResult[] = [];

  for (const frame of builtFrames) {
    const originalRef = frame.id.replace(/-wall-.*$/, "");
    const art = artworkMap.get(originalRef);
    if (!art || !art.dimensionsCm || art.dimensionsCm.length < 2) continue;

    const expectedHeightCm = art.dimensionsCm[0];
    const expectedWidthCm = art.dimensionsCm[1];
    const expectedDiagCm = Math.sqrt(
      expectedHeightCm * expectedHeightCm +
        expectedWidthCm * expectedWidthCm
    );

    const actualHeightCm = frame.frameHeight * 100;
    const actualWidthCm = frame.frameWidth * 100;
    const actualDiagCm = Math.sqrt(
      actualHeightCm * actualHeightCm + actualWidthCm * actualWidthCm
    );

    const deviation = Math.abs(expectedDiagCm - actualDiagCm) / expectedDiagCm;

    results.push({
      id: art.id,
      expectedCm: expectedDiagCm,
      actualCm: actualDiagCm,
      deviation,
      pass: deviation <= 0.02,
    });
  }

  return results;
}
