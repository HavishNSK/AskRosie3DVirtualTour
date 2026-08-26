import { BoxGeometry, PlaneGeometry } from "three";

export interface FloorPlan {
  version: string;
  units: string;
  meta: {
    name: string;
    fidelity: string;
    assumptions: string[];
    sources: string[];
  };
  walls: {
    id: string;
    a: [number, number];
    b: [number, number];
    heightM: number;
    thicknessM: number;
    material: string;
  }[];
  floors: {
    id: string;
    name: string;
    polygon: [number, number][];
    material: string;
    ceilingHeightM: number;
  }[];
  openings: {
    id: string;
    wallId: string;
    offsetM: number;
    widthM: number;
    heightM: number;
    sillM: number;
    kind: string;
  }[];
}

export interface ArtworkPlacement {
  ref: string;
  wallId: string;
  offsetM: number;
  centerYCm: number;
  rotationDeg: number;
  curatorialGuess: boolean;
}

export interface ArtworkIndex {
  artworks: {
    id: string;
    title: string;
    artist: string;
    image: string;
    dimensionsCm: number[] | null;
    parseConfidence: string;
  }[];
}

export interface BuiltWall {
  id: string;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  depth: number;
  material: string;
}

export interface BuiltFloor {
  id: string;
  name: string;
  position: [number, number, number];
  width: number;
  depth: number;
  material: string;
  ceilingHeight: number;
}

export interface ArtworkFrameData {
  id: string;
  artworkRef: string;
  title: string;
  artist: string;
  position: [number, number, number];
  rotationY: number;
  frameWidth: number;
  frameHeight: number;
  textureUrl: string;
  wallId: string;
}

export interface RoomGeometry {
  walls: BuiltWall[];
  floors: BuiltFloor[];
  openings: {
    wallId: string;
    offsetM: number;
    widthM: number;
    heightM: number;
    sillM: number;
    kind: string;
  }[];
}

export function buildRoomGeometry(plan: FloorPlan): RoomGeometry {
  const walls: BuiltWall[] = plan.walls.map((w) => {
    const dx = w.b[0] - w.a[0];
    const dz = w.b[1] - w.a[1];
    const width = Math.sqrt(dx * dx + dz * dz);
    const rotationY = Math.atan2(dx, dz);
    const position: [number, number, number] = [
      (w.a[0] + w.b[0]) / 2,
      w.heightM / 2,
      (w.a[1] + w.b[1]) / 2,
    ];
    return {
      id: w.id,
      position,
      rotationY,
      width,
      height: w.heightM,
      depth: w.thicknessM,
      material: w.material,
    };
  });

  const floors: BuiltFloor[] = plan.floors.map((f) => {
    const xs = f.polygon.map((p) => p[0]);
    const zs = f.polygon.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minZ = Math.min(...zs);
    const maxZ = Math.max(...zs);
    const width = maxX - minX;
    const depth = maxZ - minZ;
    const position: [number, number, number] = [
      (minX + maxX) / 2,
      0,
      (minZ + maxZ) / 2,
    ];
    return {
      id: f.id,
      name: f.name,
      position,
      width,
      depth,
      material: f.material,
      ceilingHeight: f.ceilingHeightM,
    };
  });

  const openings = plan.openings.map((o) => ({
    wallId: o.wallId,
    offsetM: o.offsetM,
    widthM: o.widthM,
    heightM: o.heightM,
    sillM: o.sillM,
    kind: o.kind,
  }));

  return { walls, floors, openings };
}

function getWallById(plan: FloorPlan, wallId: string) {
  return plan.walls.find((w) => w.id === wallId);
}

function projectAlongWall(
  a: [number, number],
  b: [number, number],
  offsetM: number,
): [number, number] {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len = Math.sqrt(dx * dx + dz * dz);
  if (len === 0) return [a[0], a[1]];
  const t = Math.min(Math.max(offsetM / len, 0), 1);
  return [a[0] + dx * t, a[1] + dz * t];
}

export function buildArtworkFrames(
  placements: ArtworkPlacement[] | null,
  artworksIndex: ArtworkIndex,
  plan: FloorPlan,
): ArtworkFrameData[] {
  if (!placements || placements.length === 0) return [];

  const artworkMap = new Map<string, (typeof artworksIndex.artworks)[0]>();
  for (const art of artworksIndex.artworks) {
    artworkMap.set(art.id, art);
  }

  const frames: ArtworkFrameData[] = [];

  for (const placement of placements) {
    const art = artworkMap.get(placement.ref);
    if (!art) continue;

    const wall = getWallById(plan, placement.wallId);
    if (!wall) continue;

    const [wx, wz] = projectAlongWall(wall.a, wall.b, placement.offsetM);
    const centerY = placement.centerYCm / 100;

    const dims = art.dimensionsCm;
    let frameHeight = 1.0;
    let frameWidth = 1.2;
    if (dims && dims.length >= 2) {
      frameHeight = dims[0] / 100;
      frameWidth = dims[1] / 100;
    }

    const dx = wall.b[0] - wall.a[0];
    const dz = wall.b[1] - wall.a[1];
    const wallRotationY = Math.atan2(dx, dz);
    const surfaceOffset = wall.thicknessM / 2 + 0.04;
    const extraRotY = (placement.rotationDeg * Math.PI) / 180;

    frames.push({
      id: `${placement.ref}-${placement.wallId}`,
      artworkRef: placement.ref,
      title: art.title,
      artist: art.artist,
      position: [
        wx + Math.cos(wallRotationY) * surfaceOffset,
        centerY,
        wz - Math.sin(wallRotationY) * surfaceOffset,
      ],
      rotationY: wallRotationY + Math.PI / 2 + extraRotY,
      frameWidth,
      frameHeight,
      textureUrl: art.image,
      wallId: placement.wallId,
    });
  }

  return frames;
}

export function wallGeometry(wall: BuiltWall): BoxGeometry {
  return new BoxGeometry(wall.depth, wall.height, wall.width);
}

export function floorGeometry(floor: BuiltFloor): PlaneGeometry {
  return new PlaneGeometry(floor.width, floor.depth);
}
