"use client";

import { PointerLockControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react";
import type { PointerLockControls as PointerLockControlsImpl } from "three-stdlib";
import * as THREE from "three";

export type WalkableFn = (x: number, z: number) => boolean;

export type PlayerControlsHandle = {
  lock: () => void;
  unlock: () => void;
};

type Keys = {
  forward: boolean;
  back: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
};

export const PlayerControls = forwardRef<
  PlayerControlsHandle,
  {
    enabled: boolean;
    startPosition: [number, number, number];
    startLookAt: [number, number, number];
    eyeHeight: number;
    isWalkable: WalkableFn;
    lockSelector: string;
    onLockChange: (locked: boolean) => void;
    onPosition?: (x: number, y: number, z: number) => void;
  }
>(function PlayerControls(
  {
    enabled,
    startPosition,
    startLookAt,
    eyeHeight,
    isWalkable,
    lockSelector,
    onLockChange,
    onPosition,
  },
  ref,
) {
  const { camera } = useThree();
  const controls = useRef<PointerLockControlsImpl>(null);
  const keys = useRef<Keys>({
    forward: false,
    back: false,
    left: false,
    right: false,
    sprint: false,
  });
  const forward = useMemo(() => new THREE.Vector3(), []);
  const rightVec = useMemo(() => new THREE.Vector3(), []);
  const wish = useMemo(() => new THREE.Vector3(), []);
  const euler = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const posed = useRef(false);

  useImperativeHandle(ref, () => ({
    lock: () => controls.current?.lock(),
    unlock: () => controls.current?.unlock(),
  }));

  useEffect(() => {
    if (posed.current) return;
    camera.position.set(...startPosition);
    camera.lookAt(...startLookAt);
    posed.current = true;
    onPosition?.(camera.position.x, camera.position.y, camera.position.z);
  }, [camera, onPosition, startLookAt, startPosition]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (event.code === "KeyW" || event.code === "ArrowUp") keys.current.forward = true;
      if (event.code === "KeyS" || event.code === "ArrowDown") keys.current.back = true;
      if (event.code === "KeyA" || event.code === "ArrowLeft") keys.current.left = true;
      if (event.code === "KeyD" || event.code === "ArrowRight") keys.current.right = true;
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") keys.current.sprint = true;
      if (
        event.code === "ArrowUp" ||
        event.code === "ArrowDown" ||
        event.code === "ArrowLeft" ||
        event.code === "ArrowRight"
      ) {
        event.preventDefault();
      }
    };
    const up = (event: KeyboardEvent) => {
      if (event.code === "KeyW" || event.code === "ArrowUp") keys.current.forward = false;
      if (event.code === "KeyS" || event.code === "ArrowDown") keys.current.back = false;
      if (event.code === "KeyA" || event.code === "ArrowLeft") keys.current.left = false;
      if (event.code === "KeyD" || event.code === "ArrowRight") keys.current.right = false;
      if (event.code === "ShiftLeft" || event.code === "ShiftRight") keys.current.sprint = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  useEffect(() => {
    if (!enabled) controls.current?.unlock();
  }, [enabled]);

  useFrame((_, delta) => {
    camera.position.y = eyeHeight;
    if (!enabled) return;
    if (!controls.current?.isLocked) return;

    const dt = Math.min(delta, 0.05);
    euler.setFromQuaternion(camera.quaternion);
    const yaw = euler.y;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw));
    rightVec.set(Math.cos(yaw), 0, -Math.sin(yaw));
    wish.set(0, 0, 0);
    if (keys.current.forward) wish.add(forward);
    if (keys.current.back) wish.sub(forward);
    if (keys.current.left) wish.sub(rightVec);
    if (keys.current.right) wish.add(rightVec);

    if (wish.lengthSq() > 0) {
      const speed = (keys.current.sprint ? 5.1 : 3.15) * dt;
      wish.normalize().multiplyScalar(speed);
      const nextX = camera.position.x + wish.x;
      const nextZ = camera.position.z + wish.z;
      if (isWalkable(nextX, camera.position.z)) camera.position.x = nextX;
      if (isWalkable(camera.position.x, nextZ)) camera.position.z = nextZ;
    }

    onPosition?.(camera.position.x, camera.position.y, camera.position.z);
  });

  return enabled ? (
    <PointerLockControls
      ref={controls}
      selector={lockSelector}
      onLock={() => onLockChange(true)}
      onUnlock={() => onLockChange(false)}
    />
  ) : null;
});

PlayerControls.displayName = "PlayerControls";
