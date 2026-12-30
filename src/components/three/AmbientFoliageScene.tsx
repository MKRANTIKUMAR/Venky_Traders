"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { BotanicalLeaf, useBotanicalAssets } from "./BotanicalLeaf";
import { smoothstep, taperedTube } from "./geometry";

function Foliage({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<THREE.Group>(null);
  const leaves = useRef<(THREE.Group | null)[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const start = useRef<number | null>(null);
  const { size, invalidate } = useThree();
  const assets = useBotanicalAssets();
  const model = useMemo(() => {
    const main = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.05, -4.1, 0),
      new THREE.Vector3(-0.15, -2.3, 0),
      new THREE.Vector3(-0.6, -0.2, 0.1),
      new THREE.Vector3(-0.9, 1.6, 0),
      new THREE.Vector3(-1.5, 3.1, -0.1),
    ]);
    const paths = [
      main,
      new THREE.CatmullRomCurve3([
        main.getPointAt(0.44),
        new THREE.Vector3(0.25, 0.2, -0.1),
        new THREE.Vector3(0.8, 1.4, -0.2),
        new THREE.Vector3(0.7, 2.5, -0.1),
      ]),
    ];
    const specs = paths.flatMap((path, branch) =>
      (branch === 0 ? [0.22, 0.34, 0.46, 0.57, 0.68, 0.79, 0.9, 0.98] : [0.32, 0.52, 0.73, 0.94]).map(
        (t, i) => ({
          position: path.getPointAt(t),
          angle: (i % 2 ? 1 : -1) * (0.75 + (i % 3) * 0.13),
          length: (branch ? 0.85 : 1.1) * (1 - t * 0.24) * (0.94 + (i % 3) * 0.06),
          tilt: Math.sin(i * 2.1 + branch) * 0.38,
          twist: Math.cos(i * 1.8 + branch) * 0.57,
          width: 0.87 + (i % 3) * 0.075,
          node: t,
          branch,
        }),
      ),
    );
    const petiole = taperedTube(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(),
        new THREE.Vector3(0, 0.07, 0.01),
        new THREE.Vector3(0, 0.14, 0),
      ]),
      0.012,
      8,
      5,
      0.4,
    );
    return { stems: paths.map((path) => taperedTube(path, 0.035, 28, 7, 0.18)), petiole, specs };
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      model.stems.forEach((stem) => stem.dispose());
      model.petiole.dispose();
    },
    [model],
  );

  useFrame(() => {
    if (!group.current) return;
    const time = performance.now() / 1000;
    if (start.current === null) start.current = time;
    const age = reducedMotion ? 4 : time - start.current;
    const aspect = size.width / Math.max(1, size.height);
    const scale = aspect < 0.8 ? 0.78 : 1;
    const scroll = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    group.current.position.set(aspect * 3.45 + (aspect < 0.8 ? -0.05 : 0.42), -0.25, 0);
    group.current.scale.setScalar(scale);
    group.current.rotation.z = reducedMotion ? 0 : Math.sin(time * 0.58) * 0.026 - scroll * 0.04;
    model.stems.forEach((stem, branch) => {
      const growth = branch ? smoothstep(1.25, 2.8, age) : smoothstep(0, 2.6, age);
      stem.setDrawRange(0, Math.floor(growth * 28) * 7 * 6);
    });
    model.specs.forEach((spec, i) => {
      const leaf = leaves.current[i];
      if (!leaf) return;
      const fraction = Math.ceil(spec.node * 28) / 28;
      const reached = 0.5 - Math.sin(Math.asin(1 - 2 * fraction) / 3);
      const emergence = spec.branch ? 1.25 + 1.55 * reached : 2.6 * reached;
      const open = smoothstep(emergence, emergence + 1.1, age);
      leaf.visible = open > 0.001;
      leaf.scale.setScalar(Math.max(0.001, open));
      leaf.rotation.set(
        spec.tilt,
        spec.twist,
        -spec.angle + (reducedMotion ? 0 : Math.sin(time * 0.8 + i) * 0.045),
        "ZYX",
      );
    });
    if (!reducedMotion) {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(invalidate, aspect < 0.8 ? 42 : 30);
    }
  });

  return (
    <group ref={group}>
      {model.stems.map((geometry, i) => (
        <mesh key={i} geometry={geometry}>
          <meshStandardMaterial color="#718c4b" roughness={0.85} />
        </mesh>
      ))}
      {model.specs.map((spec, i) => (
        <group key={i} position={spec.position}>
          <group
            ref={(el) => {
              leaves.current[i] = el;
            }}
          >
            <mesh geometry={model.petiole}>
              <meshStandardMaterial color="#718c4b" roughness={0.85} />
            </mesh>
            <group position={[0, 0.13, 0]} scale={[spec.length * spec.width, spec.length, spec.length]}>
              <BotanicalLeaf assets={assets} detail={false} />
            </group>
          </group>
        </group>
      ))}
    </group>
  );
}

export default function AmbientFoliageScene({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 9], fov: 42 }}
      dpr={1}
      frameloop="demand"
      gl={{ alpha: true, antialias: true, powerPreference: "low-power" }}
      aria-hidden="true"
    >
      <ambientLight intensity={1.7} color="#e1e9c8" />
      <directionalLight position={[-3, 5, 5]} intensity={2.2} color="#fff1d4" />
      <directionalLight position={[3, 1, -3]} intensity={1.1} color="#b6ce8b" />
      <Foliage reducedMotion={reducedMotion} />
    </Canvas>
  );
}
