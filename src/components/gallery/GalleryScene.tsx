"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { JOURNEY_IDS } from "@/data/artworks";
import type { Artwork } from "@/data/types";
import { ArtworkFrame } from "./ArtworkFrame";
import { GuidedPath, type GuidedWaypoint } from "./GuidedPath";
import { PlayerControls, type PlayerControlsHandle } from "./PlayerControls";
import { SpecHall, SpecArtworks, buildWalkableChecker } from "./SpecHall";
import { buildRoomGeometry, buildArtworkFrames } from "../../../engine/spec-loader";
import type { FloorPlan, ArtworkFrameData } from "../../../engine/spec-loader";
import floorPlanData from "../../../spec/floor-plan.json";
import placementsData from "../../../spec/placements.json";
import artworksIndexData from "../../../spec/artworks-index.json";

export const EYE_Y = 1.62;
export const LOCK_SELECTOR = "#gallery-lock-target";

const HANG_Y = 1.58;
const PLAYER_R = 0.34;

export type HungWork = {
  artwork: Artwork;
  work: Artwork;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  viewPosition: [number, number, number];
};

const floorPlan = floorPlanData as unknown as FloorPlan;
const placements = (placementsData as { placements: Array<{ ref: string; wallId: string; offsetM: number; centerYCm: number; rotationDeg: number; curatorialGuess: boolean }> }).placements;
const artworksIndex = artworksIndexData as unknown as { artworks: Array<{ id: string; title: string; artist: string; image: string; dimensionsCm: number[] | null; parseConfidence: string }> };

const roomGeometry = buildRoomGeometry(floorPlan);
const specFrames = buildArtworkFrames(placements, artworksIndex, floorPlan);

const isWalkableSpec = buildWalkableChecker(floorPlan);

export function isWalkable(x: number, z: number) {
  return isWalkableSpec(x, z);
}

function buildHungWorks(artworks: Artwork[]): HungWork[] {
  const artworkMap = new Map<string, Artwork>();
  for (const a of artworks) artworkMap.set(a.id, a);

  return specFrames.map((frame) => {
    const artwork = artworkMap.get(frame.artworkRef);
    if (!artwork) return null;

    const [ox, oz] = [
      Math.sin(frame.rotationY) * 2.5,
      Math.cos(frame.rotationY) * 2.5,
    ];

    return {
      artwork,
      work: artwork,
      position: frame.position,
      rotationY: frame.rotationY,
      width: frame.frameWidth,
      height: frame.frameHeight,
      viewPosition: [frame.position[0] + ox, EYE_Y, frame.position[2] + oz] as [number, number, number],
    };
  }).filter((h): h is HungWork => h !== null);
}

export function layoutGallery(artworks: Artwork[]): HungWork[] {
  return buildHungWorks(artworks);
}

export function startForFocus(hung: HungWork[], focusId?: string | null) {
  const focused = focusId ? hung.find((item) => item.work.id === focusId) : undefined;
  if (!focused) {
    const rosie = hung.find((item) => item.work.id === "rosie-the-riveter");
    if (rosie) {
      return {
        startPosition: [rosie.position[0], EYE_Y, rosie.position[2] - 3.4] as [number, number, number],
        startLookAt: rosie.position,
      };
    }
    return {
      startPosition: [0, EYE_Y, 10] as [number, number, number],
      startLookAt: [0, HANG_Y, 16] as [number, number, number],
    };
  }
  const inNorth = focused.position[2] >= 7;
  const corridorZ = inNorth ? 12 : 4;
  return {
    startPosition: [0, EYE_Y, corridorZ] as [number, number, number],
    startLookAt: focused.position,
  };
}

export function nearestHung(hung: HungWork[], x: number, z: number) {
  let best: HungWork | null = null;
  let dist = 3.3;
  for (const item of hung) {
    const d = Math.hypot(item.position[0] - x, item.position[2] - z);
    if (d < dist) {
      dist = d;
      best = item;
    }
  }
  return best;
}

function guidedWaypoints(hung: HungWork[]): GuidedWaypoint[] {
  const preferred = JOURNEY_IDS.map((id) => hung.find((item) => item.work.id === id)).filter(
    (item): item is HungWork => Boolean(item),
  );
  const picks = (preferred.length >= 3 ? preferred : hung.filter((_, i) => i % 2 === 0)).slice(0, 8);
  return picks.map((item) => ({
    id: item.work.id,
    position: item.viewPosition,
    lookAt: item.position,
  }));
}

function makeWoodTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const plank = 42;
  for (let y = 0; y < size; y += plank) {
    const r = 112 + Math.random() * 14;
    const g = 77 + Math.random() * 10;
    const b = 48 + Math.random() * 8;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, size, plank - 1);
    for (let i = 0; i < 26; i += 1) {
      ctx.fillStyle = `rgba(64, 41, 25, ${0.05 + Math.random() * 0.08})`;
      ctx.fillRect(Math.random() * size, y + 5 + Math.random() * (plank - 12), 26 + Math.random() * 70, 1);
    }
    ctx.fillStyle = "rgba(56, 38, 23, 0.4)";
    ctx.fillRect(0, y + plank - 1, size, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 10);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 1;
  return texture;
}

function makeLimestoneTexture() {
  const size = 512;
  const tile = 96;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#c7c0af";
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += tile) {
    for (let x = 0; x < size; x += tile) {
      const tint = 182 + Math.floor(Math.random() * 16);
      ctx.fillStyle = `rgb(${tint + 8}, ${tint + 4}, ${tint - 6})`;
      ctx.fillRect(x + 1, y + 1, tile - 2, tile - 2);
      for (let i = 0; i < 18; i += 1) {
        ctx.fillStyle = "rgba(91, 81, 65, 0.07)";
        ctx.fillRect(x + Math.random() * tile, y + Math.random() * tile, 2, 2);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 1.2);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makePlasterTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#d8d1c2";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1200; i += 1) {
    const n = 188 + Math.random() * 18;
    ctx.fillStyle = `rgba(${n},${n - 5},${n - 12},${0.06 + Math.random() * 0.08})`;
    ctx.fillRect(Math.random() * size, Math.random() * size, 2 + Math.random() * 4, 2);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 3);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function GalleryScene({
  artworks,
  focusId,
  locked,
  guided,
  inspecting,
  playerRef,
  onLockChange,
  onInspect,
  onGuidedComplete,
  onNearby,
}: {
  artworks: Artwork[];
  focusId?: string | null;
  locked: boolean;
  guided: boolean;
  inspecting: boolean;
  playerRef: RefObject<PlayerControlsHandle | null>;
  onLockChange: (locked: boolean) => void;
  onInspect: (id: string) => void;
  onGuidedComplete: () => void;
  onNearby: (id: string | null) => void;
}) {
  const hung = useMemo(() => layoutGallery(artworks), [artworks]);
  const pose = useMemo(() => startForFocus(hung, focusId), [hung, focusId]);
  const waypoints = useMemo(() => guidedWaypoints(hung), [hung]);
  const wood = useMemo(() => (typeof document === "undefined" ? null : makeWoodTexture()), []);
  const limestone = useMemo(() => (typeof document === "undefined" ? null : makeLimestoneTexture()), []);
  const plaster = useMemo(() => (typeof document === "undefined" ? null : makePlasterTexture()), []);

  return (
    <>
      <color attach="background" args={["#b9c5bd"]} />
      <fog attach="fog" args={["#b9c5bd", 35, 70]} />

      <hemisphereLight args={["#f6f3e8", "#4a665d", 1.2]} />
      <ambientLight intensity={0.48} color="#e9dfcf" />
      <directionalLight position={[4, 12, 6]} intensity={1.35} color="#fff7e8" />
      <directionalLight position={[-7, 8, -8]} intensity={0.55} color="#c9e0d5" />

      <SpecHall plan={floorPlan} geometry={roomGeometry} wood={wood} plaster={plaster} limestone={limestone} />

      <SpecArtworks
        frames={specFrames}
        artworks={artworks}
        canInspect={(locked || guided) && !inspecting}
        onInspect={onInspect}
      />

      <PlayerControls
        ref={playerRef}
        enabled={!guided && !inspecting}
        startPosition={pose.startPosition}
        startLookAt={pose.startLookAt}
        eyeHeight={EYE_Y}
        isWalkable={isWalkable}
        lockSelector={LOCK_SELECTOR}
        onLockChange={onLockChange}
      />

      <GuidedPath active={guided} waypoints={waypoints} onComplete={onGuidedComplete} />
      <NearDetector hung={hung} onNearby={onNearby} />
    </>
  );
}

function NearDetector({
  hung,
  onNearby,
}: {
  hung: HungWork[];
  onNearby: (id: string | null) => void;
}) {
  const last = useRef<string | null>(null);
  useFrame(({ camera }) => {
    const near = nearestHung(hung, camera.position.x, camera.position.z);
    const id = near?.work.id ?? null;
    if (id !== last.current) {
      last.current = id;
      onNearby(id);
    }
  });
  return null;
}
