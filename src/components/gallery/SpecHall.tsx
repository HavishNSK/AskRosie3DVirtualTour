"use client";

import { useMemo } from "react";
import * as THREE from "three";
import type { RoomGeometry, FloorPlan, ArtworkFrameData } from "../../../engine/spec-loader";
import { buildRoomGeometry, buildArtworkFrames } from "../../../engine/spec-loader";
import type { ArtworkPlacement, ArtworkIndex } from "../../../engine/spec-loader";
import { ArtworkFrame } from "./ArtworkFrame";
import type { Artwork } from "@/data/types";

const WALL_COLOR = "#d8d1c2";
const CEILING_COLOR = "#e9e4d8";
const GLASS_COLOR = "#9dbeba";
const TRIM_COLOR = "#74553b";
const TIMBER_COLOR = "#8a6849";

function splitWallAroundOpenings(
  wall: { id: string; position: [number, number, number]; rotationY: number; width: number; height: number; depth: number; material: string },
  openings: { wallId: string; offsetM: number; widthM: number; heightM: number; sillM: number; kind: string }[],
): { position: [number, number, number]; rotationY: number; width: number; height: number; depth: number; material: string; id: string }[] {
  const wallOpenings = openings.filter((o) => o.wallId === wall.id).sort((a, b) => a.offsetM - b.offsetM);
  if (wallOpenings.length === 0) return [{ ...wall }];

  const segments: { position: [number, number, number]; rotationY: number; width: number; height: number; depth: number; material: string; id: string }[] = [];
  let cursor = 0;

  const addSegment = (start: number, width: number, height: number, centerY: number) => {
    if (width <= 0.05 || height <= 0.05) return;
    const baseX = wall.position[0] - Math.sin(wall.rotationY) * wall.width * 0.5;
    const baseZ = wall.position[2] - Math.cos(wall.rotationY) * wall.width * 0.5;
    const center = start + width / 2;
    segments.push({
      id: `${wall.id}-seg${segments.length}`,
      position: [
        baseX + Math.sin(wall.rotationY) * center,
        centerY,
        baseZ + Math.cos(wall.rotationY) * center,
      ],
      rotationY: wall.rotationY,
      width,
      height,
      depth: wall.depth,
      material: wall.material,
    });
  };

  for (const opening of wallOpenings) {
    const gapStart = Math.max(cursor, opening.offsetM - opening.widthM / 2);
    const gapEnd = Math.min(wall.width, opening.offsetM + opening.widthM / 2);

    if (gapStart > cursor + 0.05) {
      addSegment(cursor, gapStart - cursor, wall.height, wall.height / 2);
    }

    addSegment(gapStart, gapEnd - gapStart, opening.sillM, opening.sillM / 2);
    const headerHeight = wall.height - opening.sillM - opening.heightM;
    addSegment(gapStart, gapEnd - gapStart, headerHeight, opening.sillM + opening.heightM + headerHeight / 2);
    cursor = gapEnd;
  }

  if (cursor < wall.width - 0.05) {
    addSegment(cursor, wall.width - cursor, wall.height, wall.height / 2);
  }

  return segments.length > 0 ? segments : [{ ...wall }];
}

function SpecWall({
  wall,
  openings,
  plaster,
}: {
  wall: { id: string; position: [number, number, number]; rotationY: number; width: number; height: number; depth: number; material: string };
  openings: { wallId: string; offsetM: number; widthM: number; heightM: number; sillM: number; kind: string }[];
  plaster: THREE.Texture | null;
}) {
  const segments = useMemo(() => splitWallAroundOpenings(wall, openings), [wall, openings]);
  const isGlass = wall.material === "glass";

  return (
    <group>
      {segments.map((seg) => (
        <mesh key={seg.id} position={seg.position} rotation={[0, seg.rotationY, 0]}>
          <boxGeometry args={[seg.depth, seg.height, seg.width]} />
          {isGlass ? (
            <meshStandardMaterial
              color={GLASS_COLOR}
              roughness={0.18}
              metalness={0.08}
              transparent
              opacity={0.38}
            />
          ) : (
            <meshStandardMaterial
              map={plaster ?? undefined}
              color={WALL_COLOR}
              roughness={0.9}
            />
          )}
        </mesh>
      ))}
    </group>
  );
}

function SpecFloor({
  floor,
  wood,
}: {
  floor: { id: string; name: string; position: [number, number, number]; width: number; depth: number; material: string; ceilingHeight: number };
  wood: THREE.Texture | null;
}) {
  const isWood = floor.material === "wood";
  const beamCount = Math.max(2, Math.round(floor.depth / 2.4));
  const bridgeMullions = floor.id === "floor-bridge";
  return (
    <group>
      <mesh
        position={floor.position}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[floor.width, floor.depth]} />
        <meshStandardMaterial
          map={isWood ? wood ?? undefined : undefined}
          color={isWood ? (wood ? "#ffffff" : "#806144") : "#b9b5aa"}
          roughness={isWood ? 0.72 : 0.85}
          metalness={0.02}
        />
      </mesh>
      <mesh
        position={[floor.position[0], floor.ceilingHeight, floor.position[2]]}
        rotation={[Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[floor.width, floor.depth]} />
        <meshStandardMaterial color={CEILING_COLOR} roughness={0.92} />
      </mesh>
      {Array.from({ length: beamCount }, (_, index) => {
        const ratio = (index + 1) / (beamCount + 1);
        return (
          <mesh
            key={`${floor.id}-beam-${index}`}
            position={[
              floor.position[0],
              floor.ceilingHeight - 0.12,
              floor.position[2] - floor.depth / 2 + floor.depth * ratio,
            ]}
          >
            <boxGeometry args={[floor.width + 0.08, 0.18, 0.24]} />
            <meshStandardMaterial color={TIMBER_COLOR} roughness={0.68} />
          </mesh>
        );
      })}
      {bridgeMullions && (
        <group>
          {[-1, 1].map((side) =>
            Array.from({ length: 5 }, (_, index) => (
              <mesh
                key={`bridge-mullion-${side}-${index}`}
                position={[
                  floor.position[0] + side * (floor.width / 2 - 0.06),
                  floor.ceilingHeight / 2,
                  floor.position[2] - floor.depth / 2 + (index + 1) * (floor.depth / 6),
                ]}
              >
                <boxGeometry args={[0.09, floor.ceilingHeight, 0.07]} />
                <meshStandardMaterial color={TIMBER_COLOR} roughness={0.58} />
              </mesh>
            )),
          )}
          {[-1, 1].map((side) => (
            <mesh
              key={`bridge-pond-${side}`}
              position={[
                floor.position[0] + side * (floor.width / 2 + 2.5),
                -0.18,
                floor.position[2],
              ]}
              rotation={[-Math.PI / 2, 0, 0]}
            >
              <planeGeometry args={[5, floor.depth + 4]} />
              <meshStandardMaterial color="#5f8f8b" roughness={0.28} metalness={0.2} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

function DoorFrame({
  opening,
  wall,
}: {
  opening: { offsetM: number; widthM: number; heightM: number; sillM: number };
  wall: { a: [number, number]; b: [number, number]; heightM: number };
}) {
  const dx = wall.b[0] - wall.a[0];
  const dz = wall.b[1] - wall.a[1];
  const len = Math.sqrt(dx * dx + dz * dz);
  if (len === 0) return null;
  const nx = dx / len;
  const nz = dz / len;
  const cx = wall.a[0] + nx * opening.offsetM;
  const cz = wall.a[1] + nz * opening.offsetM;
  const wallRotY = Math.atan2(dx, dz);
  const halfW = opening.widthM / 2;
  const headerY = opening.sillM + opening.heightM;

  return (
    <group position={[cx, 0, cz]} rotation={[0, wallRotY, 0]}>
      <mesh position={[0, opening.sillM + opening.heightM / 2, -halfW]}>
        <boxGeometry args={[0.12, opening.heightM, 0.055]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh position={[0, opening.sillM + opening.heightM / 2, halfW]}>
        <boxGeometry args={[0.12, opening.heightM, 0.055]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh position={[0, headerY, 0]}>
        <boxGeometry args={[0.12, 0.055, opening.widthM + 0.12]} />
        <meshStandardMaterial color={TRIM_COLOR} roughness={0.45} metalness={0.08} />
      </mesh>
    </group>
  );
}

export function SpecHall({
  plan,
  geometry,
  wood,
  plaster,
}: {
  plan: FloorPlan;
  geometry: RoomGeometry;
  wood: THREE.Texture | null;
  plaster: THREE.Texture | null;
}) {
  const wallDataMap = useMemo(() => {
    const map = new Map<string, FloorPlan["walls"][0]>();
    for (const w of plan.walls) map.set(w.id, w);
    return map;
  }, [plan]);

  return (
    <group>
      {geometry.floors.map((floor) => (
        <SpecFloor key={floor.id} floor={floor} wood={wood} />
      ))}

      {geometry.walls.map((wall) => (
        <SpecWall
          key={wall.id}
          wall={wall}
          openings={geometry.openings}
          plaster={plaster}
        />
      ))}

      {plan.openings.map((opening) => {
        const wallData = wallDataMap.get(opening.wallId);
        if (!wallData) return null;
        return (
          <DoorFrame
            key={opening.id}
            opening={opening}
            wall={{ a: wallData.a, b: wallData.b, heightM: wallData.heightM }}
          />
        );
      })}
    </group>
  );
}

export function SpecArtworks({
  frames,
  artworks,
  canInspect,
  onInspect,
}: {
  frames: ArtworkFrameData[];
  artworks: Artwork[];
  canInspect: boolean;
  onInspect: (id: string) => void;
}) {
  const artworkMap = useMemo(() => {
    const map = new Map<string, Artwork>();
    for (const a of artworks) map.set(a.id, a);
    return map;
  }, [artworks]);

  return (
    <group>
      {frames.map((frame) => {
        const artwork = artworkMap.get(frame.artworkRef);
        if (!artwork) return null;
        return (
          <ArtworkFrame
            key={frame.id}
            artwork={artwork}
            position={frame.position}
            rotationY={frame.rotationY}
            width={frame.frameWidth}
            height={frame.frameHeight}
            canInspect={canInspect}
            onInspect={onInspect}
          />
        );
      })}
    </group>
  );
}

export function buildWalkableChecker(plan: FloorPlan) {
  const rooms = plan.floors.map((f) => {
    const xs = f.polygon.map((p) => p[0]);
    const zs = f.polygon.map((p) => p[1]);
    return {
      minX: Math.min(...xs),
      maxX: Math.max(...xs),
      minZ: Math.min(...zs),
      maxZ: Math.max(...zs),
    };
  });

  const openingsByWall = new Map<string, FloorPlan["openings"]>();
  for (const opening of plan.openings) {
    const wallOpenings = openingsByWall.get(opening.wallId) ?? [];
    wallOpenings.push(opening);
    openingsByWall.set(opening.wallId, wallOpenings);
  }

  const isInsideWall = (x: number, z: number) => {
    for (const wall of plan.walls) {
      const dx = wall.b[0] - wall.a[0];
      const dz = wall.b[1] - wall.a[1];
      const length = Math.hypot(dx, dz);
      if (length === 0) continue;

      const along = ((x - wall.a[0]) * dx + (z - wall.a[1]) * dz) / length;
      if (along < 0 || along > length) continue;

      const perpendicular = Math.abs((x - wall.a[0]) * -dz + (z - wall.a[1]) * dx) / length;
      if (perpendicular > wall.thicknessM / 2 + 0.12) continue;

      const isPortal = (openingsByWall.get(wall.id) ?? []).some((opening) => {
        if (opening.kind === "window") return false;
        const halfWidth = opening.widthM / 2 - 0.18;
        return along >= opening.offsetM - halfWidth && along <= opening.offsetM + halfWidth;
      });
      if (!isPortal) return true;
    }
    return false;
  };

  return (x: number, z: number): boolean => {
    const isOnFloor = rooms.some(
      (r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ,
    );
    return isOnFloor && !isInsideWall(x, z);
  };
}
