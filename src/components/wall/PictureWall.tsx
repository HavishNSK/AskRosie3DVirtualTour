"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ALL_ARTISTS,
  ALL_MEDIA,
  ALL_THEMES,
  ARTWORKS,
} from "@/data/artworks";
import { ROUTES } from "@/data/routes";
import type { Artwork } from "@/data/types";
import { useExperience } from "@/store/experience";
import {
  EMPTY_FILTERS,
  FilterChips,
  filtersAreActive,
  type WallFilters,
} from "./FilterChips";

const MIN_ZOOM = 0.7;
const MAX_ZOOM = 2.4;
const BASE_WIDTH = 1680;

function asList(source: string[] | (() => string[])) {
  return typeof source === "function" ? source() : source;
}

function hashId(id: string) {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 33 + id.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

function matchesFilters(work: Artwork, filters: WallFilters) {
  if (filters.onViewOnly && work.onView !== true) return false;
  if (filters.artists.length > 0 && !filters.artists.includes(work.artist)) {
    return false;
  }
  if (filters.media.length > 0 && !filters.media.includes(work.classification)) {
    return false;
  }
  if (
    filters.themes.length > 0 &&
    !filters.themes.some((theme) => work.themes.includes(theme))
  ) {
    return false;
  }
  return true;
}

export function PictureWall() {
  const language = useExperience((state) => state.language);
  const simplified = useExperience((state) => state.simplified);
  const reducedMotion = useExperience((state) => state.reducedMotion);
  const es = language === "es";

  const [filters, setFilters] = useState<WallFilters>(EMPTY_FILTERS);
  const [zoom, setZoom] = useState(1);
  const [baseHeight, setBaseHeight] = useState(900);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const viewportRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef(zoom);
  const didDragRef = useRef(false);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    scrollLeft: number;
    scrollTop: number;
  } | null>(null);

  zoomRef.current = zoom;

  const artists = useMemo(() => asList(ALL_ARTISTS), []);
  const media = useMemo(() => asList(ALL_MEDIA), []);
  const themes = useMemo(() => asList(ALL_THEMES), []);

  const visible = useMemo(
    () => ARTWORKS.filter((work) => matchesFilters(work, filters)),
    [filters],
  );

  const loading = ARTWORKS.length === 0;
  const emptyFilter = !loading && visible.length === 0;

  useEffect(() => {
    const node = innerRef.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setBaseHeight(node.offsetHeight);
    });
    observer.observe(node);
    setBaseHeight(node.offsetHeight);
    return () => observer.disconnect();
  }, [visible.length, loading]);

  const applyZoom = useCallback(
    (nextZoom: number, origin?: { x: number; y: number }) => {
      const viewport = viewportRef.current;
      const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
      setZoom((previous) => {
        if (!viewport || previous === clamped) return clamped;
        const ratio = clamped / previous;
        const x = origin?.x ?? viewport.clientWidth / 2;
        const y = origin?.y ?? viewport.clientHeight / 2;
        const nextLeft = (viewport.scrollLeft + x) * ratio - x;
        const nextTop = (viewport.scrollTop + y) * ratio - y;
        requestAnimationFrame(() => {
          viewport.scrollTo({ left: nextLeft, top: nextTop });
        });
        return clamped;
      });
    },
    [],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || loading) return;

    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const factor = event.deltaY > 0 ? 0.92 : 1.08;
      const rect = viewport.getBoundingClientRect();
      applyZoom(zoomRef.current * factor, {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      });
    };

    viewport.addEventListener("wheel", onWheel, { passive: false });
    return () => viewport.removeEventListener("wheel", onWheel);
  }, [applyZoom, loading]);

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    const target = event.target as Element | null;
    if (target?.closest("a, button, input, select, textarea, summary")) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    didDragRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      scrollLeft: viewport.scrollLeft,
      scrollTop: viewport.scrollTop,
    };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    const viewport = viewportRef.current;
    if (!drag || !viewport || drag.pointerId !== event.pointerId) return;
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!didDragRef.current) {
      if (Math.abs(dx) < 12 && Math.abs(dy) < 12) return;
      didDragRef.current = true;
      if (!viewport.hasPointerCapture(event.pointerId)) {
        viewport.setPointerCapture(event.pointerId);
      }
    }
    viewport.scrollLeft = drag.scrollLeft - dx;
    viewport.scrollTop = drag.scrollTop - dy;
  }

  function endDrag(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
  }

  function onClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!didDragRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    didDragRef.current = false;
  }

  const transition = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 380, damping: 34, mass: 0.7 };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="shrink-0 border-b border-[var(--walnut)]/10 bg-[var(--paper)] px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-[90rem]">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="display text-3xl text-[var(--forest)] sm:text-4xl">
                {es
                  ? simplified
                    ? "La pared de cuadros"
                    : "Pared de cuadros"
                  : simplified
                    ? "Picture wall"
                    : "Picture wall"}
              </h1>
              <p className="mt-2 max-w-2xl text-[var(--ink-soft)]">
                {es
                  ? simplified
                    ? "Elige un cuadro para mirarlo de cerca. Arrastra para moverte. Usa los botones para acercar."
                    : "Arrastra para recorrer. Desplaza para acercar. Entra en una obra para mirarla de cerca."
                  : simplified
                    ? "Choose a picture to look closely. Drag to move. Use the buttons to zoom."
                    : "Drag to wander. Scroll to zoom. Open a work to look closer."}
              </p>
            </div>
            <div className="flex items-center gap-2" role="group" aria-label={es ? "Zoom" : "Zoom"}>
              <ZoomButton
                label={es ? "Alejar" : "Zoom out"}
                onClick={() => applyZoom(zoom * 0.85)}
              >
                −
              </ZoomButton>
              <ZoomButton
                label={es ? "Acercar" : "Zoom in"}
                onClick={() => applyZoom(zoom * 1.15)}
              >
                +
              </ZoomButton>
              <ZoomButton
                label={es ? "Restablecer vista" : "Reset view"}
                onClick={() => {
                  setZoom(1);
                  viewportRef.current?.scrollTo({ left: 0, top: 0 });
                }}
              >
                {es ? "Encajar" : "Fit"}
              </ZoomButton>
            </div>
          </div>
          <FilterChips
            filters={filters}
            artists={artists}
            media={media}
            themes={themes}
            onChange={setFilters}
          />
        </div>
      </div>

      <div
        ref={viewportRef}
        className="relative min-h-0 flex-1 cursor-grab overflow-auto bg-[var(--paper-deep)] select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        aria-label={es ? "Atlas de obras" : "Artwork atlas"}
      >
        {loading ? (
          <div className="flex h-full min-h-[60dvh] items-center justify-center px-6 text-center">
            <p className="max-w-md text-xl text-[var(--ink-soft)]">
              {es
                ? simplified
                  ? "Los cuadros se están cargando."
                  : "Cargando la colección…"
                : simplified
                  ? "The pictures are loading."
                  : "Loading the collection…"}
            </p>
          </div>
        ) : emptyFilter ? (
          <div className="flex h-full min-h-[60dvh] flex-col items-center justify-center gap-4 px-6 text-center">
            <p className="max-w-md text-xl text-[var(--ink-soft)]">
              {es
                ? simplified
                  ? "Ningún cuadro coincide."
                  : "Ninguna obra coincide con estos filtros."
                : simplified
                  ? "No pictures match."
                  : "No works match these filters."}
            </p>
            {filtersAreActive(filters) ? (
              <button
                type="button"
                onClick={() => setFilters(EMPTY_FILTERS)}
                className="border border-[var(--forest)] px-5 py-2 text-[var(--forest)]"
              >
                {es ? "Ver toda la pared" : "Show the full wall"}
              </button>
            ) : null}
          </div>
        ) : (
          <div
            style={{
              width: BASE_WIDTH * zoom,
              height: baseHeight * zoom,
              position: "relative",
            }}
          >
            <div
              ref={innerRef}
              className="grid grid-cols-2 gap-5 p-6 sm:grid-cols-3 lg:grid-cols-4"
              style={{
                width: BASE_WIDTH,
                transform: `scale(${zoom})`,
                transformOrigin: "top left",
              }}
            >
              <AnimatePresence mode="popLayout">
                {visible.map((work, index) => {
                  const featured = hashId(work.id) % 7 === 0;
                  return (
                    <motion.figure
                      key={work.id}
                      layout={!reducedMotion}
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
                      transition={transition}
                      className={[
                        "m-0 min-w-0",
                        featured ? "sm:col-span-2" : "",
                      ].join(" ")}
                    >
                      <Link
                        href={ROUTES.artwork(work.id)}
                        className="group block no-underline"
                        aria-label={`${work.title}, ${work.artist}`}
                      >
                        <div
                          className={[
                            "relative overflow-hidden bg-[var(--paper)]",
                            featured ? "aspect-[5/4]" : "aspect-[4/5]",
                          ].join(" ")}
                        >
                          {failedImages[work.id] || !work.image ? (
                            <div className="flex h-full items-end p-5">
                              <p className="text-[var(--ink)]">{work.title}</p>
                            </div>
                          ) : (
                            <Image
                              src={work.image}
                              alt={`${work.title} by ${work.artist}`}
                              fill
                              sizes={
                                featured
                                  ? "(max-width: 640px) 100vw, 50vw"
                                  : "(max-width: 640px) 50vw, 25vw"
                              }
                              priority={index < 4}
                              draggable={false}
                              className={
                                reducedMotion
                                  ? "object-cover"
                                  : "object-cover transition-transform duration-700 group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
                              }
                              onError={() =>
                                setFailedImages((current) => ({
                                  ...current,
                                  [work.id]: true,
                                }))
                              }
                            />
                          )}
                        </div>
                        <figcaption className="mt-3 pr-2">
                          <p className="text-[1.02rem] leading-snug text-[var(--ink)]">
                            {work.title}
                          </p>
                          <p className="mt-0.5 text-sm text-[var(--ink-soft)]">
                            {work.artist}
                            {work.date ? `, ${work.date}` : ""}
                          </p>
                        </figcaption>
                      </Link>
                    </motion.figure>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ZoomButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="min-h-10 min-w-10 border border-[var(--walnut)]/40 px-3 text-[var(--ink)] hover:border-[var(--forest)] hover:text-[var(--forest)]"
    >
      <span aria-hidden="true">{children}</span>
      <span className="sr-only">{label}</span>
    </button>
  );
}
