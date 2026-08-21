"use client";

import Link from "next/link";
import { useState } from "react";
import { ARTWORKS } from "@/data/artworks";
import { ROUTES } from "@/data/routes";
import type { Artwork } from "@/data/types";

function imageSrc(work: Artwork) {
  return work.image || `/artworks/${work.id}.jpg`;
}

function FallbackTile({ work }: { work: Artwork }) {
  const [broken, setBroken] = useState(false);
  return (
    <Link
      href={ROUTES.artwork(work.id)}
      className="group block overflow-hidden rounded-sm border border-[var(--gold)]/35 bg-[var(--label)] shadow-[0_12px_28px_rgba(28,25,20,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_32px_rgba(28,25,20,0.12)]"
    >
      <div className="relative aspect-[4/3] bg-[#e4d9c8]">
        {broken ? (
          <div className="flex h-full items-center justify-center px-4 text-center text-sm text-[var(--ink-soft)]">
            {work.title}
          </div>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc(work)}
            alt={work.title}
            className="h-full w-full object-cover"
            onError={() => setBroken(true)}
          />
        )}
      </div>
      <div className="border-t border-[var(--walnut)]/15 px-4 py-3">
        <p className="font-medium leading-snug text-[var(--ink)]">{work.title}</p>
        <p className="mt-1 text-sm text-[var(--ink-soft)]">
          {work.artist}
          {work.date ? `, ${work.date}` : ""}
        </p>
      </div>
    </Link>
  );
}

export function WebGLFallback({
  empty = false,
  artworks = ARTWORKS,
}: {
  empty?: boolean;
  artworks?: Artwork[];
}) {
  const works = artworks ?? [];

  if (empty || works.length === 0) {
    return (
      <main
        id="main"
        className="flex min-h-dvh flex-col items-center justify-center bg-[var(--paper)] px-6 text-center text-[var(--ink)]"
      >
        <p className="text-xs tracking-[0.22em] uppercase text-[var(--walnut)]">
          Crystal Bridges Picture Museum
        </p>
        <h1 className="display mt-4 max-w-xl text-3xl">The gallery is still being prepared</h1>
        <p className="mt-4 max-w-md text-[var(--ink-soft)]">
          Artworks are being gathered for the walkable hall. Please check back in a moment, or
          return home and try another way into the collection.
        </p>
        <Link
          href={ROUTES.home}
          className="mt-8 border border-[var(--forest)] px-5 py-2 text-sm text-[var(--forest)] transition hover:bg-[var(--forest)] hover:text-[var(--paper)]"
        >
          Return home
        </Link>
      </main>
    );
  }

  return (
    <main id="main" className="min-h-dvh bg-[var(--paper)] px-6 py-10 text-[var(--ink)]">
      <div className="mx-auto max-w-6xl">
        <p className="text-xs tracking-[0.22em] uppercase text-[var(--walnut)]">
          Crystal Bridges Picture Museum
        </p>
        <h1 className="display mt-3 text-3xl">Browse the collection</h1>
        <p className="mt-3 max-w-2xl text-[var(--ink-soft)]">
          This device cannot show the 3D gallery, so here is a quiet picture grid of the same
          works. Open any piece to read more and talk with Rosie.
        </p>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {works.map((work) => (
            <FallbackTile key={work.id} work={work} />
          ))}
        </div>
        <p className="mt-10">
          <Link href={ROUTES.home} className="text-[var(--forest)] underline-offset-4 hover:underline">
            Return home
          </Link>
        </p>
      </div>
    </main>
  );
}
