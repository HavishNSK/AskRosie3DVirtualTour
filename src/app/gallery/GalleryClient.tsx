"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { ARTWORKS } from "@/data/artworks";
import { WebGLFallback } from "@/components/gallery/WebGLFallback";

const MuseumCanvas = dynamic(
  () => import("@/components/gallery/MuseumCanvas").then((mod) => mod.MuseumCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--paper)] text-[var(--ink-soft)]">
        Opening the gallery…
      </div>
    ),
  },
);

function GalleryInner() {
  const params = useSearchParams();
  const focus = params.get("focus") ?? undefined;
  const [webgl, setWebgl] = useState(true);

  useEffect(() => {
    try {
      const canvas = document.createElement("canvas");
      setWebgl(Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")));
    } catch {
      setWebgl(false);
    }
  }, []);

  if (ARTWORKS.length === 0) {
    return <WebGLFallback empty />;
  }
  if (!webgl) {
    return <WebGLFallback artworks={ARTWORKS} />;
  }
  return <MuseumCanvas focusId={focus} />;
}

export function GalleryClient() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-[var(--paper)] text-[var(--ink-soft)]">
          Opening the gallery…
        </div>
      }
    >
      <GalleryInner />
    </Suspense>
  );
}
