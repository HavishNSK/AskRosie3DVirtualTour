"use client";

import { useTexture } from "@react-three/drei";
import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import type { Artwork } from "@/data/types";

const WALNUT = "#4e3827";
const GOLD = "#b08a4f";
const MAT = "#f4efe4";
const PLATE = "#f7f3ea";

const MOLD = 0.05;
const DEPTH = 0.055;
const GOLD_T = 0.018;
const MAT_T = 0.028;
const CANVAS_Z = DEPTH * 0.42;

function hashHue(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  return hash % 360;
}

function imageSrc(work: Artwork) {
  return work.image || `/artworks/${work.id}.jpg`;
}

function fallbackColor(id: string) {
  return `hsl(${hashHue(id)}, 28%, 58%)`;
}

// Fit the picture inside the wall slot (maxW x maxH) while preserving the
// image's real pixel aspect ratio, so it is never squished or stretched.
function fitToAspect(
  image: { naturalWidth?: number; naturalHeight?: number; width?: number; height?: number } | undefined,
  maxW: number,
  maxH: number,
) {
  const iw = image?.naturalWidth || image?.width || 0;
  const ih = image?.naturalHeight || image?.height || 0;
  if (!iw || !ih) return { w: maxW, h: maxH };
  const aspect = iw / ih;
  let w = maxW;
  let h = w / aspect;
  if (h > maxH) {
    h = maxH;
    w = h * aspect;
  }
  return { w, h };
}

function ellipsize(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let next = text;
  while (next.length > 1 && ctx.measureText(`${next}…`).width > maxWidth) {
    next = next.slice(0, -1);
  }
  return `${next}…`;
}

function makePlateTexture(title: string, subtitle: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 180;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = PLATE;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1c1914";
  ctx.font = "600 48px Palatino, Georgia, serif";
  ctx.fillText(ellipsize(ctx, title, 920), 512, 66);
  ctx.fillStyle = "#4a4338";
  ctx.font = "400 34px Palatino, Georgia, serif";
  ctx.fillText(ellipsize(ctx, subtitle, 920), 512, 126);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 1;
  texture.minFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  return texture;
}

export function ArtworkFrame({
  artwork,
  position,
  rotationY,
  width,
  height,
  hangOffsetY = 0,
  canInspect,
  onInspect,
}: {
  artwork: Artwork;
  position: [number, number, number];
  rotationY: number;
  width: number;
  height: number;
  hangOffsetY?: number;
  canInspect: boolean;
  onInspect: (id: string) => void;
}) {
  const src = imageSrc(artwork);
  const fallback = fallbackColor(artwork.id);
  const subtitle = `${artwork.artist}${artwork.date ? `, ${artwork.date}` : ""}`;

  const pointerHandlers = {
    onClick: (event: { stopPropagation: () => void }) => {
      event.stopPropagation();
      if (canInspect) onInspect(artwork.id);
    },
    onPointerOver: () => {
      if (typeof document !== "undefined") document.body.style.cursor = canInspect ? "pointer" : "default";
    },
    onPointerOut: () => {
      if (typeof document !== "undefined") document.body.style.cursor = "default";
    },
  };

  const fallbackFrame = (
    <FrameChrome w={width} h={height} title={artwork.title} subtitle={subtitle} hangOffsetY={hangOffsetY}>
      <mesh position={[0, 0, CANVAS_Z]} userData={{ artworkId: artwork.id }} {...pointerHandlers}>
        <planeGeometry args={[width, height]} />
        <meshBasicMaterial color={fallback} toneMapped={false} />
      </mesh>
    </FrameChrome>
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <TextureErrorBoundary resetKey={src} fallback={fallbackFrame}>
        <Suspense fallback={fallbackFrame}>
          <PhotoFrame
            src={src}
            maxW={width}
            maxH={height}
            title={artwork.title}
            subtitle={subtitle}
            artworkId={artwork.id}
            hangOffsetY={hangOffsetY}
            {...pointerHandlers}
          />
        </Suspense>
      </TextureErrorBoundary>
    </group>
  );
}

function FrameChrome({
  w,
  h,
  title,
  subtitle,
  hangOffsetY,
  children,
}: {
  w: number;
  h: number;
  title: string;
  subtitle: string;
  hangOffsetY: number;
  children: ReactNode;
}) {
  const innerW = w + MAT_T * 2;
  const innerH = h + MAT_T * 2;
  const plateMap = useMemo(
    () => (typeof document === "undefined" ? null : makePlateTexture(title, subtitle)),
    [title, subtitle],
  );

  useEffect(() => {
    return () => {
      plateMap?.dispose();
    };
  }, [plateMap]);

  return (
    <>
      <group position={[0, hangOffsetY, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <boxGeometry args={[innerW + MOLD * 2 + 0.04, innerH + MOLD * 2 + 0.08, 0.02]} />
          <meshStandardMaterial color="#ebe4d6" roughness={0.92} />
        </mesh>

        <FrameBars w={innerW} h={innerH} t={MOLD} d={DEPTH} color={WALNUT} metalness={0.12} roughness={0.42} />
        <FrameBars
          w={innerW - 0.012}
          h={innerH - 0.012}
          t={GOLD_T}
          d={DEPTH + 0.008}
          color={GOLD}
          metalness={0.55}
          roughness={0.28}
        />

        <mesh position={[0, 0, DEPTH * 0.12]}>
          <planeGeometry args={[innerW - 0.004, innerH - 0.004]} />
          <meshStandardMaterial color={MAT} roughness={0.88} />
        </mesh>

        {children}

        <mesh position={[0, innerH / 2 + MOLD + 0.04, 0.02]}>
          <boxGeometry args={[Math.min(innerW * 0.84, 1.45), 0.025, 0.09]} />
          <meshBasicMaterial color="#f6efdf" />
        </mesh>
      </group>

      <mesh position={[0, -innerH / 2 - MOLD - 0.22, 0.03]}>
        <planeGeometry args={[Math.min(Math.max(innerW, 1.8), 2.4), 0.24]} />
        {plateMap ? (
          <meshBasicMaterial map={plateMap} toneMapped={false} />
        ) : (
          <meshBasicMaterial color={PLATE} toneMapped={false} />
        )}
      </mesh>
    </>
  );
}

function PhotoFrame({
  src,
  maxW,
  maxH,
  title,
  subtitle,
  artworkId,
  hangOffsetY,
  onClick,
  onPointerOver,
  onPointerOut,
}: {
  src: string;
  maxW: number;
  maxH: number;
  title: string;
  subtitle: string;
  artworkId: string;
  hangOffsetY: number;
  onClick: (event: { stopPropagation: () => void }) => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}) {
  const texture = useTexture(src, (map) => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 1;
    map.minFilter = THREE.LinearMipmapLinearFilter;
    map.generateMipmaps = true;
    map.needsUpdate = true;
  });

  const { w, h } = useMemo(
    () => fitToAspect(texture.image as HTMLImageElement | undefined, maxW, maxH),
    [texture, maxW, maxH],
  );

  return (
    <FrameChrome w={w} h={h} title={title} subtitle={subtitle} hangOffsetY={hangOffsetY}>
      <mesh
        position={[0, 0, CANVAS_Z]}
        userData={{ artworkId }}
        onClick={onClick}
        onPointerOver={onPointerOver}
        onPointerOut={onPointerOut}
      >
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={texture} color="#ffffff" toneMapped={false} />
      </mesh>
    </FrameChrome>
  );
}

class TextureErrorBoundary extends Component<
  { fallback: ReactNode; resetKey: string; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev: { resetKey: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) {
      this.setState({ failed: false });
    }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function FrameBars({
  w,
  h,
  t,
  d,
  color,
  roughness,
  metalness,
}: {
  w: number;
  h: number;
  t: number;
  d: number;
  color: string;
  roughness: number;
  metalness: number;
}) {
  const bars: [number, number, number, number, number, number][] = [
    [0, h / 2 + t / 2, 0, w + t * 2, t, d],
    [0, -(h / 2 + t / 2), 0, w + t * 2, t, d],
    [-(w / 2 + t / 2), 0, 0, t, h, d],
    [w / 2 + t / 2, 0, 0, t, h, d],
  ];
  return (
    <group>
      {bars.map(([x, y, z, bw, bh, bd], index) => (
        <mesh key={index} position={[x, y, z]}>
          <boxGeometry args={[bw, bh, bd]} />
          <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} />
        </mesh>
      ))}
    </group>
  );
}
