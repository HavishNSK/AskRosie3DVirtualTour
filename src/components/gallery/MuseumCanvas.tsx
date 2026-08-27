"use client";

import { Canvas } from "@react-three/fiber";
import Link from "next/link";
import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "framer-motion";
import * as THREE from "three";
import { ARTWORKS, getArtwork } from "@/data/artworks";
import { ROUTES } from "@/data/routes";
import { GalleryScene } from "./GalleryScene";
import { InspectPanel } from "./InspectPanel";
import type { PlayerControlsHandle } from "./PlayerControls";
import { WebGLFallback } from "./WebGLFallback";

class CanvasErrorBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError();
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export function MuseumCanvas({ focusId }: { focusId?: string | null }) {
  const [failed, setFailed] = useState(false);
  const [locked, setLocked] = useState(false);
  const [guided, setGuided] = useState(false);
  const [nearbyId, setNearbyId] = useState<string | null>(null);
  const [inspectId, setInspectId] = useState<string | null>(null);
  const playerRef = useRef<PlayerControlsHandle | null>(null);
  const nearbyArtwork = nearbyId ? getArtwork(nearbyId) : undefined;
  const inspectArtwork = inspectId ? getArtwork(inspectId) : undefined;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code === "KeyG" && !inspectId) {
        event.preventDefault();
        setGuided((open) => !open);
        playerRef.current?.unlock();
        setLocked(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inspectId]);

  useEffect(() => {
    if (!inspectId) return;
    playerRef.current?.unlock();
    setLocked(false);
    setGuided(false);
  }, [inspectId]);

  const onLockChange = useCallback((next: boolean) => setLocked(next), []);
  const onNearby = useCallback((id: string | null) => setNearbyId(id), []);
  const onInspect = useCallback((id: string) => {
    setInspectId(id);
  }, []);
  const onGuidedComplete = useCallback(() => setGuided(false), []);
  const markFailed = useCallback(() => setFailed(true), []);

  const closeInspect = useCallback(() => {
    setInspectId(null);
  }, []);

  if (failed) {
    return <WebGLFallback artworks={ARTWORKS} />;
  }

  return (
    <div className="fixed inset-0 z-[60] bg-[#1c1914]" id="main">
      <div id="gallery-lock-target" className="absolute inset-0" style={{ touchAction: "none" }}>
        <CanvasErrorBoundary onError={markFailed}>
          <Canvas
            dpr={[1, 1.25]}
            camera={{ fov: 68, near: 0.12, far: 80, position: [0, 1.62, 0.6] }}
            gl={{
              antialias: true,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.12,
            }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (event) => {
                event.preventDefault();
                markFailed();
              });
            }}
          >
            <Suspense fallback={null}>
              <GalleryScene
                artworks={ARTWORKS}
                focusId={focusId}
                locked={locked}
                guided={guided}
                inspecting={Boolean(inspectId)}
                playerRef={playerRef}
                onLockChange={onLockChange}
                onInspect={onInspect}
                onGuidedComplete={onGuidedComplete}
                onNearby={onNearby}
              />
            </Suspense>
          </Canvas>
        </CanvasErrorBoundary>
      </div>

      <div className="pointer-events-none absolute inset-0 z-10">
        {locked && (
          <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2">
            <div className="absolute left-1/2 top-0 h-3 w-px -translate-x-1/2 bg-white/70" />
            <div className="absolute left-0 top-1/2 h-px w-3 -translate-y-1/2 bg-white/70" />
          </div>
        )}

        <div className="pointer-events-auto absolute left-4 top-4 max-w-sm rounded-sm border border-[var(--gold)]/35 bg-[var(--label)]/92 px-4 py-3 text-[var(--ink)] shadow-[0_8px_24px_rgba(28,25,20,0.16)] backdrop-blur-sm">
          <p className="text-[10px] tracking-[0.2em] uppercase text-[var(--walnut)]">
            Crystal Bridges Picture Museum
          </p>
          <p className="mt-1 text-sm leading-snug">
            {locked
              ? "WASD or arrows to walk · mouse to look · Esc to release"
              : guided
                ? "Guided walk in progress · press G to stop"
                : "Click the hall to look around"}
          </p>
          {!locked && !guided && (
            <p className="mt-1 text-xs text-[var(--ink-soft)]">
              WASD walk · mouse look · Esc exits lock · G guided walk
            </p>
          )}
        </div>

        <div className="pointer-events-auto absolute right-4 top-4 flex gap-2">
          <button
            type="button"
            onClick={() => {
              setGuided((open) => !open);
              playerRef.current?.unlock();
              setLocked(false);
            }}
            className="border border-[var(--forest)] bg-[var(--forest)] px-3 py-2 text-sm text-[var(--paper)] hover:bg-[var(--forest-bright)]"
          >
            {guided ? "Stop walk" : "Guided walk"}
          </button>
          <Link
            href={ROUTES.home}
            className="border border-[var(--walnut)] bg-[var(--label)]/92 px-3 py-2 text-sm text-[var(--walnut)] hover:bg-[var(--paper-deep)]"
          >
            Leave
          </Link>
        </div>

        {(locked || guided) && nearbyArtwork && !inspectId && (
          <div className="absolute bottom-8 left-1/2 w-[min(90vw,28rem)] -translate-x-1/2 rounded-sm border border-[var(--gold)]/40 bg-[var(--label)]/94 px-5 py-3 text-center shadow-[0_10px_30px_rgba(28,25,20,0.18)]">
            <p className="text-sm font-medium text-[var(--ink)]">Look closer — click to inspect</p>
            <p className="mt-1 text-xs text-[var(--ink-soft)]">{nearbyArtwork.title}</p>
          </div>
        )}
      </div>

      <AnimatePresence initial={false} mode="wait">
        {inspectArtwork ? <InspectPanel key={inspectArtwork.id} artwork={inspectArtwork} onClose={closeInspect} /> : null}
      </AnimatePresence>
    </div>
  );
}

export default MuseumCanvas;
