"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { HeroAtmosphere } from "./hero-atmosphere";
import { HeroFallback } from "./hero-fallback";

const VillageScene = dynamic(
  () => import("./village-scene").then((m) => m.VillageScene),
  { ssr: false, loading: () => <HeroFallback loading /> },
);

function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

export type HeroSceneQuality = "high" | "medium" | "low";

function detectQuality(): HeroSceneQuality {
  if (typeof window === "undefined") return "medium";
  const w = window.innerWidth;
  const cores = navigator.hardwareConcurrency ?? 4;
  if (w < 640 || cores <= 2) return "low";
  if (w < 1024) return "medium";
  return "high";
}

export function HeroScene() {
  const [mode, setMode] = useState<"loading" | "3d" | "2d">("loading");
  const [quality, setQuality] = useState<HeroSceneQuality>("medium");

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setQuality(detectQuality());

    const onResize = () => setQuality(detectQuality());
    window.addEventListener("resize", onResize);

    if (prefersReduced || !canUseWebGL()) {
      setMode("2d");
    } else {
      setMode("3d");
    }

    return () => window.removeEventListener("resize", onResize);
  }, []);

  if (mode === "loading") {
    return (
      <div className="absolute inset-0 bg-forest-900">
        <HeroFallback loading />
      </div>
    );
  }

  if (mode === "2d") {
    return (
      <div className="absolute inset-0">
        <HeroAtmosphere full />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-earth-900/70 via-transparent to-forest-900/20"
          aria-hidden
        />
      </div>
    );
  }

  return (
    <div className="absolute inset-0 bg-forest-900">
      <HeroAtmosphere minimal />
      <div className="hero-scene-canvas absolute inset-0 md:inset-y-0 md:left-[24%] md:right-[-4%]">
        <VillageScene quality={quality} />
      </div>
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_80%_at_18%_55%,rgba(10,46,13,0.92)_0%,transparent_62%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-earth-900/65 via-transparent to-forest-900/15"
        aria-hidden
      />
    </div>
  );
}
