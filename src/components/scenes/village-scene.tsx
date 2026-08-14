"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Float,
  Sparkles,
} from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import type { Group } from "three";
import { Fog } from "three";
import type { HeroSceneQuality } from "./hero-scene";

const COLORS = {
  mud: "#8D6E63",
  mudDark: "#6D4C41",
  thatch: "#5D4037",
  straw: "#C9A66B",
  forest: "#1B5E20",
  grass: "#2E7D32",
  gold: "#F4B942",
  terracotta: "#C75B39",
};

function RoundHut({
  position,
  scale = 1,
  rotation = 0,
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: number;
}) {
  return (
    <group position={position} scale={scale} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.75, 0.9, 1.1, 20]} />
        <meshStandardMaterial color={COLORS.mud} roughness={0.92} metalness={0.02} />
      </mesh>
      <mesh position={[0, 1.35, 0]} castShadow>
        <coneGeometry args={[1.15, 1, 22]} />
        <meshStandardMaterial color={COLORS.thatch} roughness={0.98} />
      </mesh>
      <mesh position={[0, 1.05, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1, 0.07, 10, 28]} />
        <meshStandardMaterial color={COLORS.straw} roughness={1} />
      </mesh>
      <mesh position={[0, 0.5, 0.82]}>
        <planeGeometry args={[0.28, 0.38]} />
        <meshStandardMaterial
          color={COLORS.gold}
          emissive={COLORS.gold}
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function Baobab({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 2.4, 10]} />
        <meshStandardMaterial color={COLORS.mudDark} roughness={0.95} />
      </mesh>
      <mesh position={[0, 2.8, 0]} castShadow>
        <sphereGeometry args={[0.95, 16, 16]} />
        <meshStandardMaterial color={COLORS.grass} roughness={0.85} />
      </mesh>
    </group>
  );
}

function Drum({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <mesh position={position} scale={scale} castShadow rotation={[0.1, 0.4, 0]}>
      <cylinderGeometry args={[0.35, 0.38, 0.5, 16]} />
      <meshStandardMaterial color={COLORS.terracotta} roughness={0.7} metalness={0.1} />
    </mesh>
  );
}

/** Nuages procéduraux — pas de texture externe (évite l’échec CDN drei). */
function StylizedCloud({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  const puffs: [number, number, number, number][] = [
    [0, 0, 0, 1.1],
    [-1.05, 0.08, 0.25, 0.85],
    [1.0, 0.04, -0.15, 0.95],
    [0.35, 0.2, 0.45, 0.65],
    [-0.25, -0.08, -0.55, 0.75],
  ];

  return (
    <group position={position} scale={scale}>
      {puffs.map(([x, y, z, s], i) => (
        <mesh key={i} position={[x, y, z]} scale={s}>
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial
            color="#FAF7F2"
            transparent
            opacity={0.2}
            roughness={1}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function SceneContent({ quality }: { quality: HeroSceneQuality }) {
  const world = useRef<Group>(null);
  const { camera, scene } = useThree();
  const sparkles = quality === "high" ? 90 : quality === "medium" ? 55 : 25;

  useMemo(() => {
    scene.fog = new Fog("#0f2810", 9, 26);
  }, [scene]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (world.current) {
      world.current.rotation.y = Math.sin(t * 0.12) * 0.18 + state.pointer.x * 0.08;
    }
    const targetX = state.pointer.x * 0.6;
    const targetY = 3.2 + state.pointer.y * 0.25;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0.8, 0);
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#FFE8C8" />
      <directionalLight
        position={[6, 10, 4]}
        intensity={1.2}
        color="#FFF5E6"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-4, 3, 2]} intensity={0.45} color={COLORS.gold} />

      {/* Soleil stylisé — discret, loin */}
      <mesh position={[6, 7, -10]}>
        <sphereGeometry args={[0.7, 20, 20]} />
        <meshStandardMaterial
          color={COLORS.gold}
          emissive={COLORS.gold}
          emissiveIntensity={1.4}
          toneMapped={false}
        />
      </mesh>

      <group ref={world}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
          <circleGeometry args={[14, 64]} />
          <meshStandardMaterial color={COLORS.grass} roughness={1} />
        </mesh>

        {/* Collines lointaines */}
        {[
          [-6, 0.3, -5],
          [0, 0.2, -6],
          [7, 0.35, -4.5],
        ].map((pos, i) => (
          <mesh key={i} position={pos as [number, number, number]} scale={[3.5, 1.2, 2.5]}>
            <sphereGeometry args={[1, 16, 12]} />
            <meshStandardMaterial color={COLORS.forest} roughness={1} />
          </mesh>
        ))}

        <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.35}>
          <RoundHut position={[-2.2, 0, 0.5]} scale={1.05} rotation={0.3} />
        </Float>
        <Float speed={0.9} rotationIntensity={0.05} floatIntensity={0.28}>
          <RoundHut position={[0.6, 0, -0.8]} scale={1.2} rotation={-0.2} />
        </Float>
        <Float speed={1.2} rotationIntensity={0.06} floatIntensity={0.32}>
          <RoundHut position={[2.8, 0, 0.9]} scale={0.92} rotation={0.5} />
        </Float>

        <Baobab position={[-4.2, 0, -1.5]} scale={1.1} />
        <Baobab position={[4.5, 0, -2]} scale={0.85} />
        <Drum position={[-0.8, 0.25, 1.8]} scale={1} />

        {quality !== "low" && (
          <Float speed={0.4} rotationIntensity={0} floatIntensity={0.15}>
            <StylizedCloud position={[0, 5.5, -6]} scale={1.4} />
          </Float>
        )}
      </group>

      <Sparkles
        count={sparkles}
        scale={[14, 6, 10]}
        position={[0, 2, 0]}
        size={quality === "high" ? 2.5 : 2}
        speed={0.35}
        color={COLORS.gold}
        opacity={0.65}
      />

      {quality !== "low" && (
        <ContactShadows
          position={[0, 0.01, 0]}
          opacity={0.45}
          scale={16}
          blur={2.5}
          far={8}
          color="#1a120c"
        />
      )}
    </>
  );
}

export function VillageScene({ quality = "medium" }: { quality?: HeroSceneQuality }) {
  const dpr: [number, number] =
    quality === "high" ? [1, 2] : quality === "medium" ? [1, 1.5] : [1, 1];

  return (
    <Canvas
      camera={{ position: [0, 3.2, 7.5], fov: 42, near: 0.1, far: 50 }}
      dpr={dpr}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      shadows={quality !== "low"}
      style={{ background: "transparent" }}
      className="touch-none"
    >
      <Suspense fallback={null}>
        <SceneContent quality={quality} />
      </Suspense>
    </Canvas>
  );
}
