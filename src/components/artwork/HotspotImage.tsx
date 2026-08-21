"use client";

import { useId, useState } from "react";
import type { Artwork, ArtworkHotspot } from "@/data/types";

type HotspotImageProps = {
  work: Artwork;
  followUp: string;
};

function percent(value: number): number {
  if (Number.isNaN(value)) return 50;
  return value <= 1 ? value * 100 : value;
}

export function HotspotImage({ work, followUp }: HotspotImageProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const labelId = useId();
  const active = work.hotspots.find((spot) => spot.id === activeId);

  return (
    <figure className="space-y-4">
      <div className="relative overflow-hidden rounded-sm bg-[var(--paper-deep)] ring-1 ring-[var(--frame)]/20">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={work.image || `/artworks/${work.id}.jpg`}
          alt={`${work.title} by ${work.artist}`}
          className="mx-auto block h-auto max-h-[min(78vh,52rem)] w-full object-contain"
        />
        {work.hotspots.map((spot, index) => (
          <HotspotButton
            key={spot.id}
            spot={spot}
            index={index}
            selected={spot.id === activeId}
            onSelect={() =>
              setActiveId((current) => (current === spot.id ? null : spot.id))
            }
          />
        ))}
      </div>
      {work.photoCredit && work.photoCredit !== "Unavailable" ? (
        <figcaption className="text-sm text-[var(--ink-soft)]">
          {work.photoCredit}
        </figcaption>
      ) : null}

      {work.hotspots.length === 0 ? (
        <p className="text-[var(--ink-soft)]">
          This picture has no clickable details in the museum record yet. Keep looking
          with your own eyes.
        </p>
      ) : (
        <div
          role="region"
          aria-labelledby={labelId}
          className="min-h-[7rem] rounded-sm border border-[var(--gold)]/50 bg-[var(--label)] px-4 py-3"
        >
          <h3 id={labelId} className="font-medium text-[var(--forest)]">
            {active ? active.title : "Choose a spot on the picture"}
          </h3>
          <p className="mt-2 text-[var(--ink)]">
            {active
              ? active.body
              : "Click or tab to a marker to read what the museum record notes there."}
          </p>
          {active ? (
            <p className="mt-3 text-[var(--walnut)]">{followUp}</p>
          ) : null}
        </div>
      )}
    </figure>
  );
}

function HotspotButton({
  spot,
  index,
  selected,
  onSelect,
}: {
  spot: ArtworkHotspot;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      aria-label={spot.label || spot.title || `Detail ${index + 1}`}
      className={`absolute z-10 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 text-sm font-medium shadow-sm ${
        selected
          ? "border-[var(--label)] bg-[var(--forest)] text-[var(--label)]"
          : "border-[var(--forest)] bg-[var(--gold)] text-[var(--frame)]"
      }`}
      style={{ left: `${percent(spot.x)}%`, top: `${percent(spot.y)}%` }}
    >
      <span aria-hidden="true">{index + 1}</span>
    </button>
  );
}
