"use client";

import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GrowingPlant } from "./GrowingPlant";
import { Soil } from "./Soil";
import { seededRandom, smoothstep } from "./geometry";

type SceneProps = {
  replayKey: number;
  reducedMotion: boolean;
  mobile: boolean;
  active: boolean;
  lowPower: boolean;
  onReady: (ready: boolean) => void;
};

function Garden({ replayKey, reducedMotion, mobile, active, lowPower, onReady }: SceneProps) {
  const { size, invalidate } = useThree();
  const time = useRef(0);
  const previous = useRef<number | null>(null);
  const dust = useRef<THREE.Points>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const aim = useRef({ x: 0, y: 0, currentX: 0, currentY: 0 });
  const sparse = lowPower || mobile;
  const particles = useMemo(() => {
    const random = seededRandom(102);
    return Float32Array.from({ length: (sparse ? 16 : 48) * 3 }, (_, i) =>
      i % 3 === 1 ? random() * 3.5 : (random() - 0.5) * 5,
    );
  }, [sparse]);

  useLayoutEffect(() => {
    time.current = reducedMotion ? 6 : 0;
    previous.current = null;
    invalidate();
  }, [replayKey, reducedMotion, invalidate]);
  useEffect(() => {
    onReady(true);
  }, [onReady]);
  useEffect(() => {
    previous.current = null;
    invalidate();
    const target = aim.current;
    const pointer = (e: PointerEvent) => {
      if (e.pointerType === "mouse") target.x = (e.clientX / window.innerWidth - 0.5) * 1.15;
    };
    const scroll = () => {
      target.y = Math.min(1, window.scrollY / window.innerHeight);
    };
    if (active && !reducedMotion) {
      scroll();
      window.addEventListener("pointermove", pointer, { passive: true });
      window.addEventListener("scroll", scroll, { passive: true });
    }
    return () => {
      clearTimeout(timer.current);
      window.removeEventListener("pointermove", pointer);
      window.removeEventListener("scroll", scroll);
    };
  }, [active, invalidate, reducedMotion]);

  useFrame(({ camera }) => {
    const now = performance.now();
    if (active && !reducedMotion && previous.current !== null)
      time.current += (now - previous.current) / 1000;
    previous.current = active ? now : null;
    const t = time.current;
    const target = aim.current;
    if (active) {
      target.currentX += (target.x - target.currentX) * 0.095;
      target.currentY += (target.y - target.currentY) * 0.14;
    }
    // Orbit around the soil line. Keep the root fixed as the lens pulls back.
    const height = Math.max(mobile ? 4.52 : 5.08, (3.98 * size.height) / size.width);
    const distance = 8;
    const ground = mobile ? 0.727 : 0.747;
    const pullback = 0.85 + smoothstep(0.1, 3.9, t) * 0.15;
    const frame = height * pullback;
    const tilt = 0.102 + (reducedMotion ? 0 : target.currentY * 0.09);
    const yaw = reducedMotion ? 0 : target.currentX * 0.22 + Math.sin(t * 0.34) * 0.025;
    camera.zoom = size.height / frame;
    camera.position.set(Math.sin(yaw) * distance, Math.tan(tilt) * distance, Math.cos(yaw) * distance);
    camera.lookAt(0, 0, 0);
    camera.translateY(frame * (ground - 0.5));
    camera.updateProjectionMatrix();
    if (dust.current && !reducedMotion) {
      dust.current.rotation.y = t * 0.034;
      dust.current.position.y = Math.sin(t * 0.5) * 0.13;
    }
    if (!active || reducedMotion) return;
    clearTimeout(timer.current);
    if (t < 4.4) invalidate();
    else timer.current = setTimeout(invalidate, lowPower ? 72 : mobile ? 39 : 24);
  }, -1);
  return (
    <>
      <hemisphereLight args={["#fffadb", "#67402a", 1.37]} />
      <directionalLight
        position={[3, 5, -3]}
        intensity={4.25}
        color="#ffe3a4"
        castShadow={!lowPower}
        shadow-mapSize-width={mobile ? 512 : 1024}
        shadow-mapSize-height={mobile ? 512 : 1024}
        shadow-camera-left={-2.5}
        shadow-camera-right={2.5}
        shadow-camera-top={3.4}
        shadow-camera-bottom={-2}
        shadow-bias={-0.0004}
        shadow-normalBias={0.012}
      />
      <directionalLight position={[-3, 3, 4]} intensity={1.35} color="#f8ffe5" />
      <Soil sparse={sparse} />
      <GrowingPlant timeRef={time} reducedMotion={reducedMotion} sparse={sparse} />
      <points ref={dust}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#ffdc89"
          size={sparse ? 1.35 : 2.0}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </points>
    </>
  );
}

export default function PlantScene(props: SceneProps) {
  const { lowPower, mobile } = props;
  return (
    <Canvas
      orthographic
      camera={{ position: [0, 1, 8], near: 0.1, far: 30 }}
      shadows={lowPower ? false : { type: THREE.PCFShadowMap }}
      dpr={lowPower ? 1 : [1, mobile ? 1.35 : 1.65]}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <Suspense fallback={null}>
        <Garden {...props} />
      </Suspense>
    </Canvas>
  );
}
