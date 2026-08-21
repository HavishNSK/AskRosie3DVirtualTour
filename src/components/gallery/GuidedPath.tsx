"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export type GuidedWaypoint = {
  id: string;
  position: [number, number, number];
  lookAt: [number, number, number];
};

const MOVE_SPEED = 2.15;
const DWELL_SECONDS = 3.4;
const REDUCED_DWELL = 0.35;

export function GuidedPath({
  active,
  waypoints,
  onArrive,
  onComplete,
}: {
  active: boolean;
  waypoints: GuidedWaypoint[];
  onArrive?: (id: string) => void;
  onComplete: () => void;
}) {
  const { camera } = useThree();
  const index = useRef(0);
  const phase = useRef<"move" | "dwell">("move");
  const dwell = useRef(0);
  const arrived = useRef<string | null>(null);
  const finished = useRef(false);
  const dir = useMemo(() => new THREE.Vector3(), []);
  const lookQuat = useMemo(() => new THREE.Quaternion(), []);
  const lookMatrix = useMemo(() => new THREE.Matrix4(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const targetPos = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);
  const reduced = useRef(false);

  useEffect(() => {
    reduced.current =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  useEffect(() => {
    if (!active) return;
    index.current = 0;
    phase.current = "move";
    dwell.current = 0;
    arrived.current = null;
    finished.current = false;
  }, [active]);

  useFrame((_, delta) => {
    if (!active || finished.current || waypoints.length === 0) return;
    const dt = Math.min(delta, 0.05);
    const point = waypoints[index.current];
    if (!point) {
      finished.current = true;
      onComplete();
      return;
    }

    targetPos.set(...point.position);
    lookAt.set(...point.lookAt);

    if (reduced.current && phase.current === "move") {
      camera.position.copy(targetPos);
      camera.lookAt(lookAt);
      phase.current = "dwell";
      dwell.current = 0;
      if (arrived.current !== point.id) {
        arrived.current = point.id;
        onArrive?.(point.id);
      }
      return;
    }

    if (phase.current === "move") {
      const distance = camera.position.distanceTo(targetPos);
      if (distance < 0.08) {
        camera.position.copy(targetPos);
        phase.current = "dwell";
        dwell.current = 0;
        if (arrived.current !== point.id) {
          arrived.current = point.id;
          onArrive?.(point.id);
        }
      } else {
        const step = Math.min(MOVE_SPEED * dt, distance);
        dir.copy(targetPos).sub(camera.position).normalize();
        camera.position.addScaledVector(dir, step);
      }
    } else {
      dwell.current += dt;
      const pause = reduced.current ? REDUCED_DWELL : DWELL_SECONDS;
      if (dwell.current >= pause) {
        if (index.current >= waypoints.length - 1) {
          finished.current = true;
          onComplete();
          return;
        }
        index.current += 1;
        phase.current = "move";
        dwell.current = 0;
      }
    }

    lookMatrix.lookAt(camera.position, lookAt, up);
    lookQuat.setFromRotationMatrix(lookMatrix);
    const blend = reduced.current ? 1 : 1 - Math.pow(0.012, dt);
    camera.quaternion.slerp(lookQuat, blend);
  });

  return null;
}
