"use client";

import type { KeyboardEvent } from "react";

export type ArtworkLayer = "look" | "discover" | "think" | "connect" | "deeper";

const LABELS: Record<ArtworkLayer, { en: string; es: string }> = {
  look: { en: "Look", es: "Mirar" },
  discover: { en: "Discover", es: "Descubrir" },
  think: { en: "Think", es: "Pensar" },
  connect: { en: "Connect", es: "Conectar" },
  deeper: { en: "Go deeper", es: "Profundizar" },
};

type LayerNavProps = {
  layers: ArtworkLayer[];
  current: ArtworkLayer;
  onChange: (layer: ArtworkLayer) => void;
  language: "en" | "es";
};

export function LayerNav({ layers, current, onChange, language }: LayerNavProps) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const index = layers.indexOf(current);
    if (index < 0) return;

    let next = current;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      next = layers[(index + 1) % layers.length];
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      next = layers[(index - 1 + layers.length) % layers.length];
    } else if (event.key === "Home") {
      event.preventDefault();
      next = layers[0];
    } else if (event.key === "End") {
      event.preventDefault();
      next = layers[layers.length - 1];
    }
    if (next !== current) {
      onChange(next);
      queueMicrotask(() => {
        document.getElementById(`layer-tab-${next}`)?.focus();
      });
    }
  }

  return (
    <div
      role="tablist"
      aria-label={language === "es" ? "Capas de aprendizaje" : "Learning layers"}
      onKeyDown={onKeyDown}
      className="flex flex-wrap gap-2 border-b border-[var(--gold)]/40 pb-3"
    >
      {layers.map((layer) => {
        const selected = layer === current;
        return (
          <button
            key={layer}
            type="button"
            role="tab"
            id={`layer-tab-${layer}`}
            aria-selected={selected}
            aria-controls={`layer-panel-${layer}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(layer)}
            className={`rounded-sm px-3 py-2 text-sm tracking-wide ${
              selected
                ? "bg-[var(--forest)] text-[var(--label)]"
                : "text-[var(--walnut)] hover:bg-[var(--paper-deep)]"
            }`}
          >
            {language === "es" ? LABELS[layer].es : LABELS[layer].en}
          </button>
        );
      })}
    </div>
  );
}
