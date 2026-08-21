"use client";

import { ContactShadows, Text } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { JOURNEY_IDS } from "@/data/artworks";
import type { Artwork } from "@/data/types";
import { ArtworkFrame } from "./ArtworkFrame";
import { GuidedPath, type GuidedWaypoint } from "./GuidedPath";
import { PlayerControls, type PlayerControlsHandle } from "./PlayerControls";

export const EYE_Y = 1.62;
export const LOCK_SELECTOR = "#gallery-lock-target";

const HALF_W = 5.65;
const HALF_L = 21.2;
const HEIGHT = 5.45;
const WALL_T = 0.3;
const DOOR_HALF = 1.85;
const DIVIDER_T = 0.42;
const PLAYER_R = 0.34;
const HANG_Y = 1.58;
const WEST_X = -HALF_W + WALL_T * 0.5 + 0.08;
const EAST_X = HALF_W - WALL_T * 0.5 - 0.08;

export type HungWork = {
  artwork: Artwork;
  work: Artwork;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  viewPosition: [number, number, number];
};

const BENCHES = [
  { minX: -1.15, maxX: 1.15, minZ: 9.55, maxZ: 10.85 },
  { minX: -1.15, maxX: 1.15, minZ: -10.85, maxZ: -9.55 },
];

export function isWalkable(x: number, z: number) {
  if (Math.abs(x) > HALF_W - WALL_T - PLAYER_R) return false;
  if (Math.abs(z) > HALF_L - WALL_T - PLAYER_R) return false;
  const inDivider = Math.abs(z) < DIVIDER_T * 0.5 + PLAYER_R;
  const inDoor = Math.abs(x) < DOOR_HALF - PLAYER_R;
  if (inDivider && !inDoor) return false;
  return !BENCHES.some(
    (bench) =>
      x > bench.minX - PLAYER_R &&
      x < bench.maxX + PLAYER_R &&
      z > bench.minZ - PLAYER_R &&
      z < bench.maxZ + PLAYER_R,
  );
}

function parseSize(work: Artwork) {
  const match = work.dimensions?.match(/([\d.]+)\s*[x×]\s*([\d.]+)/i);
  let w = 1.28;
  let h = 1.05;
  if (match) {
    let a = Number(match[1]);
    let b = Number(match[2]);
    if (Number.isFinite(a) && Number.isFinite(b) && a > 0 && b > 0) {
      const metric = /cm/i.test(work.dimensions);
      const inches = /in/i.test(work.dimensions) || (!metric && a > 8);
      if (inches) {
        a *= 0.0254;
        b *= 0.0254;
      } else if (metric) {
        a *= 0.01;
        b *= 0.01;
      }
      const scale = Math.min(1.85 / Math.max(a, b, 0.01), 1);
      w = THREE.MathUtils.clamp(a * scale, 0.72, 2.15);
      h = THREE.MathUtils.clamp(b * scale, 0.62, 1.95);
    }
  } else {
    let hash = 0;
    for (let i = 0; i < work.id.length; i += 1) hash = (hash * 31 + work.id.charCodeAt(i)) >>> 0;
    w = 1.12 + (hash % 9) * 0.05;
    h = 0.92 + ((hash >> 4) % 8) * 0.04;
  }
  if (!Number.isFinite(w) || w <= 0) w = 1.28;
  if (!Number.isFinite(h) || h <= 0) h = 1.05;
  return { width: w, height: h };
}

function facingOffset(rotationY: number, distance: number): [number, number] {
  return [Math.sin(rotationY) * distance, Math.cos(rotationY) * distance];
}

function slotsAlongZ(count: number, zMin: number, zMax: number) {
  if (count <= 0) return [];
  if (count === 1) return [(zMin + zMax) / 2];
  const pad = 1.55;
  const inner = zMax - zMin - pad * 2;
  return Array.from({ length: count }, (_, i) => zMin + pad + (inner * i) / (count - 1));
}

function placeOnWalls(works: Artwork[], zMin: number, zMax: number): HungWork[] {
  const westN = Math.ceil(works.length / 2);
  const eastWorks = works.slice(westN);
  const westWorks = works.slice(0, westN);
  const westZs = slotsAlongZ(westWorks.length, zMin, zMax);
  const eastZs = slotsAlongZ(eastWorks.length, zMin, zMax);

  const make = (work: Artwork, x: number, z: number, rotationY: number): HungWork => {
    const size = parseSize(work);
    const [ox, oz] = facingOffset(rotationY, 2.55);
    return {
      artwork: work,
      work,
      position: [x, HANG_Y, z],
      rotationY,
      ...size,
      viewPosition: [x + ox, EYE_Y, z + oz],
    };
  };

  return [
    ...westWorks.map((work, i) => make(work, WEST_X, westZs[i]!, Math.PI / 2)),
    ...eastWorks.map((work, i) => make(work, EAST_X, eastZs[i]!, -Math.PI / 2)),
  ];
}

export function layoutGallery(artworks: Artwork[]): HungWork[] {
  const works = artworks.slice(0, artworks.length <= 24 ? artworks.length : 24);
  const northCount = Math.min(16, Math.ceil(works.length / 2));
  return [
    ...placeOnWalls(works.slice(0, northCount), 2.4, 19.4),
    ...placeOnWalls(works.slice(northCount), -19.4, -2.4),
  ];
}

export function startForFocus(hung: HungWork[], focusId?: string | null) {
  const focused = focusId ? hung.find((item) => item.work.id === focusId) : undefined;
  if (!focused) {
    return {
      startPosition: [0, EYE_Y, 0.6] as [number, number, number],
      startLookAt: [0, HANG_Y, 10] as [number, number, number],
    };
  }
  const inNorth = focused.position[2] >= 0;
  return {
    startPosition: [0, EYE_Y, inNorth ? 10.2 : -10.2] as [number, number, number],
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
  const picks = (preferred.length >= 3 ? preferred : hung.filter((_, i) => i % 2 === 0)).slice(0, 6);
  return picks.map((item) => ({
    id: item.work.id,
    position: item.viewPosition,
    lookAt: item.position,
  }));
}

function makeWoodTexture() {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const plank = 36;
  for (let y = 0; y < size; y += plank) {
    const r = 108 + Math.random() * 22;
    const g = 72 + Math.random() * 14;
    const b = 42 + Math.random() * 10;
    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, y, size, plank - 2);
    ctx.fillStyle = "rgb(46,32,20)";
    ctx.fillRect(0, y + plank - 2, size, 2);
    for (let i = 0; i < 14; i += 1) {
      ctx.strokeStyle = `rgba(50,30,16,${0.05 + Math.random() * 0.1})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const gy = y + 5 + Math.random() * (plank - 10);
      ctx.moveTo(0, gy);
      for (let x = 0; x <= size; x += 18) {
        ctx.lineTo(x, gy + Math.sin(x * 0.035 + i) * 1.4);
      }
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 28);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function makePlasterTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#f2ece1";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1200; i += 1) {
    const n = 220 + Math.random() * 22;
    ctx.fillStyle = `rgba(${n},${n - 6},${n - 16},${0.08 + Math.random() * 0.12})`;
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
  const plaster = useMemo(() => (typeof document === "undefined" ? null : makePlasterTexture()), []);

  return (
    <>
      <color attach="background" args={["#cfc8ba"]} />
      <fog attach="fog" args={["#cfc8ba", 20, 52]} />

      <hemisphereLight args={["#fff6ea", "#2f4638", 0.85]} />
      <ambientLight intensity={0.42} color="#f3eadc" />
      <directionalLight
        position={[6, 11, 4]}
        intensity={0.85}
        color="#fff4e4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-far={48}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.00025}
      />
      <pointLight position={[0, 4.55, 11]} intensity={16} distance={15} decay={2} color="#fff1d6" />
      <pointLight position={[0, 4.55, -11]} intensity={16} distance={15} decay={2} color="#fff1d6" />
      <pointLight position={[0, 4.2, 0]} intensity={7} distance={9} decay={2} color="#fff6ea" />
      <pointLight position={[0, 3.1, 19.4]} intensity={13} distance={12} decay={2} color="#8fa67c" />
      <pointLight position={[0, 3.1, -19.4]} intensity={13} distance={12} decay={2} color="#8fa67c" />

      <Hall wood={wood} plaster={plaster} />

      {hung.map((item) => (
        <ArtworkFrame
          key={item.work.id}
          artwork={item.work}
          position={item.position}
          rotationY={item.rotationY}
          width={item.width}
          height={item.height}
          canInspect={(locked || guided) && !inspecting}
          onInspect={onInspect}
        />
      ))}

      <ContactShadows
        frames={1}
        opacity={0.38}
        scale={46}
        blur={2.3}
        far={9}
        resolution={256}
        color="#2a1c12"
        position={[0, 0.01, 0]}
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

function Hall({
  wood,
  plaster,
}: {
  wood: THREE.Texture | null;
  plaster: THREE.Texture | null;
}) {
  const wallColor = "#f1ebe0";
  const ceilingColor = "#f7f3ec";
  const trim = "#3c2a1c";
  const length = HALF_L * 2;
  const width = HALF_W * 2;

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial
          map={wood ?? undefined}
          color={wood ? "#ffffff" : "#6b4f32"}
          roughness={0.72}
          metalness={0.02}
        />
      </mesh>

      <mesh position={[-HALF_W, HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[WALL_T, HEIGHT, length]} />
        <meshStandardMaterial map={plaster ?? undefined} color={wallColor} roughness={0.9} />
      </mesh>
      <mesh position={[HALF_W, HEIGHT / 2, 0]} receiveShadow>
        <boxGeometry args={[WALL_T, HEIGHT, length]} />
        <meshStandardMaterial map={plaster ?? undefined} color={wallColor} roughness={0.9} />
      </mesh>

      <mesh position={[-(DOOR_HALF + (HALF_W - DOOR_HALF) / 2), HEIGHT / 2, 0]}>
        <boxGeometry args={[HALF_W - DOOR_HALF, HEIGHT, DIVIDER_T]} />
        <meshStandardMaterial map={plaster ?? undefined} color={wallColor} roughness={0.9} />
      </mesh>
      <mesh position={[DOOR_HALF + (HALF_W - DOOR_HALF) / 2, HEIGHT / 2, 0]}>
        <boxGeometry args={[HALF_W - DOOR_HALF, HEIGHT, DIVIDER_T]} />
        <meshStandardMaterial map={plaster ?? undefined} color={wallColor} roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.9 + (HEIGHT - 3.4) / 2, 0]}>
        <boxGeometry args={[DOOR_HALF * 2, HEIGHT - 3.4, DIVIDER_T]} />
        <meshStandardMaterial map={plaster ?? undefined} color={wallColor} roughness={0.88} />
      </mesh>

      <mesh position={[-DOOR_HALF, 1.7, 0]}>
        <boxGeometry args={[0.16, 3.4, 0.5]} />
        <meshStandardMaterial color={trim} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh position={[DOOR_HALF, 1.7, 0]}>
        <boxGeometry args={[0.16, 3.4, 0.5]} />
        <meshStandardMaterial color={trim} roughness={0.45} metalness={0.08} />
      </mesh>
      <mesh position={[0, 3.42, 0]}>
        <boxGeometry args={[DOOR_HALF * 2 + 0.16, 0.14, 0.5]} />
        <meshStandardMaterial color={trim} roughness={0.45} metalness={0.08} />
      </mesh>

      <mesh position={[-HALF_W + 0.18, 0.12, 0]}>
        <boxGeometry args={[0.08, 0.24, length - 0.4]} />
        <meshStandardMaterial color={trim} roughness={0.5} />
      </mesh>
      <mesh position={[HALF_W - 0.18, 0.12, 0]}>
        <boxGeometry args={[0.08, 0.24, length - 0.4]} />
        <meshStandardMaterial color={trim} roughness={0.5} />
      </mesh>

      <mesh position={[0, HEIGHT, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, length]} />
        <meshStandardMaterial color={ceilingColor} roughness={0.92} />
      </mesh>

      {[-14, -7, 7, 14].map((z) => (
        <mesh key={z} position={[0, HEIGHT - 0.08, z]}>
          <boxGeometry args={[width - 0.6, 0.12, 0.28]} />
          <meshStandardMaterial color="#e7dfd2" roughness={0.85} />
        </mesh>
      ))}

      <Skylight z={11} />
      <Skylight z={-11} />
      <GlassEnd z={HALF_L} />
      <GlassEnd z={-HALF_L} />
      <Bench z={10.2} />
      <Bench z={-10.2} />

      <mesh position={[0, -0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[80, 90]} />
        <meshStandardMaterial color="#1a2e24" roughness={1} />
      </mesh>
      <mesh position={[0, 2.4, HALF_L + 7]}>
        <planeGeometry args={[28, 10]} />
        <meshStandardMaterial color="#1f3d32" roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.4, -(HALF_L + 7)]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[28, 10]} />
        <meshStandardMaterial color="#1f3d32" roughness={0.95} />
      </mesh>

      <Text
        position={[0, 3.05, DIVIDER_T * 0.55 + 0.02]}
        fontSize={0.13}
        color="#3d2a1c"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.08}
      >
        CRYSTAL BRIDGES
      </Text>
      <Text
        position={[0, 2.86, DIVIDER_T * 0.55 + 0.02]}
        fontSize={0.07}
        color="#6b4f32"
        anchorX="center"
        anchorY="middle"
        letterSpacing={0.14}
      >
        PICTURE MUSEUM
      </Text>
    </group>
  );
}

function Skylight({ z }: { z: number }) {
  return (
    <group position={[0, HEIGHT - 0.02, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 4.4]} />
        <meshBasicMaterial color="#e4eedc" />
      </mesh>
      <mesh position={[0, -0.06, 0]}>
        <boxGeometry args={[3.6, 0.08, 4.6]} />
        <meshStandardMaterial color="#d8cfc0" roughness={0.7} />
      </mesh>
    </group>
  );
}

function GlassEnd({ z }: { z: number }) {
  const inward = z > 0 ? -1 : 1;
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.38, 0]}>
        <boxGeometry args={[HALF_W * 2 - 0.2, 0.76, 0.22]} />
        <meshStandardMaterial color="#4a3424" roughness={0.48} metalness={0.08} />
      </mesh>
      <mesh position={[0, HEIGHT - 0.16, 0]}>
        <boxGeometry args={[HALF_W * 2, 0.32, 0.22]} />
        <meshStandardMaterial color="#3d2a1c" roughness={0.5} />
      </mesh>
      {[-2.7, 0, 2.7].map((x) => (
        <mesh key={x} position={[x, 2.85, 0]}>
          <boxGeometry args={[0.1, 4.2, 0.14]} />
          <meshStandardMaterial color="#3d2a1c" roughness={0.46} metalness={0.1} />
        </mesh>
      ))}
      <mesh position={[0, 2.85, inward * 0.02]}>
        <boxGeometry args={[HALF_W * 2 - 0.35, 4.18, 0.04]} />
        <meshPhysicalMaterial
          color="#d5ddd0"
          metalness={0.04}
          roughness={0.12}
          transmission={0.62}
          thickness={0.18}
          transparent
          opacity={0.42}
          envMapIntensity={0.4}
        />
      </mesh>
    </group>
  );
}

function Bench({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.08, 0.55]} />
        <meshStandardMaterial color="#5c3f28" roughness={0.55} metalness={0.04} />
      </mesh>
      <mesh position={[-0.9, 0.2, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.5]} />
        <meshStandardMaterial color="#4a3220" roughness={0.6} />
      </mesh>
      <mesh position={[0.9, 0.2, 0]} castShadow>
        <boxGeometry args={[0.1, 0.4, 0.5]} />
        <meshStandardMaterial color="#4a3220" roughness={0.6} />
      </mesh>
    </group>
  );
}
