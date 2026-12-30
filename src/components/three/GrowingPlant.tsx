"use client";

import { useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BotanicalLeaf, Dew, useBotanicalAssets } from "./BotanicalLeaf";
import { seededRandom, smoothstep, stemCurve, taperedTube } from "./geometry";

// Stem node, blade length, spread from vertical, pitch, roll, stalk length.
const nodes = [
  [0.27, 0.97, 1.69, 0.24, 1.12, 0.27],
  [0.33, 1.22, 1.47, 0.28, 0.78, 0.31],
  [0.51, 1.44, 1.29, -0.19, 0.66, 0.36],
  [0.62, 1.35, 1.19, -0.26, 0.55, 0.32],
  [0.77, 0.93, 1.09, 0.65, 0.86, 0.22],
  [0.84, 0.96, 0.71, 0.2, 0.28, 0.21],
  [0.98, 0.9, 0.79, -0.18, 0.33, 0.12],
  [1, 0.57, 0.09, 0.21, 1.05, 0.065],
];
const rings = 128,
  sides = 10;
const origin = new THREE.Vector3();

function seedCoat(side: number) {
  const random = seededRandom(481 + side);
  const shell = new THREE.SphereGeometry(1, 32, 28, (side * Math.PI) / 2, Math.PI, 0, 1.68);
  const positions = shell.getAttribute("position");
  const colors = [];
  const color = new THREE.Color();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i),
      z = positions.getZ(i);
    const grain = random() * 0.35 + 0.55 + Math.cos(28 * x + y * 3) * 0.09;
    positions.setXYZ(i, x * (1 - 0.14 * y), y, z * (0.97 + 0.04 * grain));
    color.set(Math.abs(x) < 0.04 ? "#543014" : "#ba763c").multiplyScalar(grain * (0.3 + 0.75 * y));
    colors.push(color.r, color.g, color.b);
  }
  shell.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  shell.computeVertexNormals();
  return shell;
}

function makeModel() {
  const stem = taperedTube(stemCurve, 0.048, rings, sides, 0.23);
  const colour = new THREE.Color();
  const base = new THREE.Color("#49341b"),
    tipColour = new THREE.Color("#9cb743");
  const colours = [];
  for (let i = 0; i <= rings; i++) {
    const t = i / rings;
    for (let j = 0; j < sides; j++) {
      colour
        .copy(base)
        .lerp(tipColour, (0.64 + 0.36 * t) * smoothstep(0, 0.13, t))
        .multiplyScalar(0.96 + 0.07 * Math.cos(j * 2.1));
      colours.push(colour.r, colour.g, colour.b);
    }
  }
  stem.setAttribute("color", new THREE.Float32BufferAttribute(colours, 3));
  const shoots = nodes.map(([node, length, angle, pitch, roll, reach], i) => {
    const side = i % 2 ? 1 : -1;
    const tip = new THREE.Vector3(side * reach, reach * (i > 4 ? 1.04 : 0.55), reach * pitch);
    const curve = new THREE.CatmullRomCurve3([
      origin,
      tip
        .clone()
        .multiplyScalar(0.5)
        .add(new THREE.Vector3(0, 0.033, 0)),
      tip,
    ]);
    return {
      node,
      length,
      angle,
      pitch,
      roll,
      side,
      tip,
      position: stemCurve.getPointAt(node),
      stalk: taperedTube(curve, 0.022 - i * 0.0015, 12, 7, 0.48),
    };
  });
  return { stem, shoots, shells: [seedCoat(-1), seedCoat(1)] };
}

export function GrowingPlant({
  timeRef,
  reducedMotion,
  sparse,
}: {
  timeRef: RefObject<number>;
  reducedMotion: boolean;
  sparse: boolean;
}) {
  const crown = useRef<THREE.Group>(null);
  const seed = useRef<THREE.Group>(null);
  const bud = useRef<THREE.Group>(null);
  const leaves = useRef<(THREE.Group | null)[]>([]);
  const stalks = useRef<(THREE.Group | null)[]>([]);
  const assets = useBotanicalAssets(true);
  const model = useMemo(() => makeModel(), []);

  useFrame(() => {
    const time = timeRef.current;
    const growth = smoothstep(0.26, 3.1, time);
    const breeze = reducedMotion ? 0 : Math.sin(time * 1.12) * 0.017 + Math.sin(time * 1.91) * 0.006;
    if (crown.current) crown.current.rotation.z = breeze;
    model.stem.setDrawRange(0, Math.ceil(growth * rings) * sides * 6);
    if (bud.current) {
      bud.current.visible = time > 0.35 && time < 3.6;
      stemCurve.getPointAt(growth, bud.current.position);
      const width = 0.21 * smoothstep(0.35, 0.75, time) * (1 - smoothstep(2.8, 3.6, time));
      bud.current.scale.setScalar(width);
      bud.current.rotation.z = Math.cos(5 * growth) * 0.28;
    }
    if (seed.current) {
      const open = smoothstep(0.32, 1.26, time);
      seed.current.visible = time < 1.26;
      seed.current.children.forEach((half, i) => {
        half.rotation.z = (i ? -1 : 1) * open * 0.52;
        half.position.x = (i ? 1 : -1) * open * 0.11;
      });
      seed.current.position.y = 0.005 - open * 0.03;
      seed.current.scale.setScalar(1 - open * 0.92);
    }
    model.shoots.forEach(({ node, side, pitch, angle, roll, length }, i) => {
      const blade = leaves.current[i],
        stalk = stalks.current[i];
      if (!blade || !stalk) return;
      // Invert smoothstep to start each lateral exactly when the tip reaches it.
      const start = 0.26 + 2.84 * (0.5 - Math.sin(Math.asin(1 - 2 * node) / 3));
      const extend = smoothstep(start, start + 0.54, time);
      const open = smoothstep(start + 0.08, start + 1.18, time);
      stalk.visible = extend > 0;
      stalk.scale.setScalar(Math.max(0.001, extend));
      blade.scale.set(
        length * (0.035 + 0.965 * open),
        length * (0.23 + 0.77 * open),
        length * (0.3 + open * 0.7),
      );
      const flutter = reducedMotion ? 0 : 0.026 * Math.sin(time * 1.5 + i * 1.8);
      blade.rotation.set(
        pitch + flutter,
        -side * (roll + 0.6 * (1 - open) + flutter),
        -side * (0.23 + (angle - 0.23) * open + flutter) + breeze,
        "ZXY",
      );
    });
  });

  return (
    <group>
      <group ref={seed} position={[0, 0.005, 0.06]}>
        {model.shells.map((shell, i) => (
          <mesh key={i} geometry={shell} scale={[0.135, 0.135, 0.095]} castShadow>
            <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.77} />
          </mesh>
        ))}
      </group>
      <group ref={crown}>
        <group ref={bud}>
          <group rotation-z={0.38} position-y={-0.12}>
            <BotanicalLeaf assets={assets} index={2} />
          </group>
          <group rotation-z={-0.42} position-y={-0.12}>
            <BotanicalLeaf assets={assets} index={1} />
          </group>
        </group>
        <mesh geometry={model.stem} castShadow receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.72} />
        </mesh>
        {model.shoots.map((shoot, i) => (
          <group
            key={i}
            position={shoot.position}
            ref={(el) => {
              stalks.current[i] = el;
            }}
          >
            <mesh geometry={shoot.stalk} castShadow>
              <meshStandardMaterial color="#98b840" roughness={0.67} />
            </mesh>
            <group
              position={shoot.tip}
              ref={(el) => {
                leaves.current[i] = el;
              }}
            >
              <BotanicalLeaf assets={assets} index={i} />
              {i < 6 && <Dew index={i} sparse={sparse} />}
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}
