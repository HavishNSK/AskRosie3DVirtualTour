import * as THREE from "three";

export interface QualityTier {
  name: "low" | "medium" | "high";
  maxDpr: number;
  shadowsEnabled: boolean;
  antialias: boolean;
  toneMapping: THREE.ToneMapping;
  shadowsType: THREE.ShadowMapType | null;
}

export const QUALITY_TIERS: Record<string, QualityTier> = {
  low: {
    name: "low",
    maxDpr: 1,
    shadowsEnabled: false,
    antialias: false,
    toneMapping: THREE.NoToneMapping,
    shadowsType: null,
  },
  medium: {
    name: "medium",
    maxDpr: 1.5,
    shadowsEnabled: true,
    antialias: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    shadowsType: THREE.BasicShadowMap,
  },
  high: {
    name: "high",
    maxDpr: 2,
    shadowsEnabled: true,
    antialias: true,
    toneMapping: THREE.ACESFilmicToneMapping,
    shadowsType: THREE.PCFSoftShadowMap,
  },
};

export function selectTier(fps: number): QualityTier {
  if (fps < 30) return QUALITY_TIERS.low;
  if (fps < 50) return QUALITY_TIERS.medium;
  return QUALITY_TIERS.high;
}
