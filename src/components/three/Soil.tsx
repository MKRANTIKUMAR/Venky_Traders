"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { seededRandom, taperedTube } from "./geometry";

// The photographic soil extends to the horizon. Instanced clods and root
// fibres form the foreground where the plant breaks through it.
export function Soil({ sparse }: { sparse: boolean }) {
  const model = useMemo(() => {
    const random = seededRandom(91);
    const count = sparse ? 165 : 350;
    const geometry = new THREE.DodecahedronGeometry(1);
    const material = new THREE.MeshStandardMaterial({ flatShading: true, roughness: 1 });
    const grains = new THREE.InstancedMesh(geometry, material, count);
    const dummy = new THREE.Object3D();
    const palette = ["#25160f", "#442813", "#653d20", "#2e1b13", "#62371d", "#925931"].map(
      (v) => new THREE.Color(v),
    );
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2,
        r = random() ** 1.4;
      const size = (0.005 + random() ** 2 * 0.038) * (1 - 0.65 * r);
      dummy.position.set(
        Math.sin(a) * r * 0.69,
        random() * 0.04 - r * 0.06 - 0.01,
        Math.cos(a) * r * 0.34 + 0.058,
      );
      dummy.rotation.set(random() * 3, random() * 3, random() * 3);
      dummy.scale.set(size * (1 + random()), size * 0.7, size);
      dummy.updateMatrix();
      grains.setMatrixAt(i, dummy.matrix);
      grains.setColorAt(i, palette[Math.floor(random() * palette.length)]);
    }
    const roots = [-1, 1].map((side) =>
      taperedTube(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.034, 0),
          new THREE.Vector3(0.06 * side, 0.002, 0.04),
          new THREE.Vector3(0.14 * side, -0.01, 0.09),
          new THREE.Vector3(0.22 * side, -0.033, 0.14),
        ]),
        0.013,
        14,
        5,
        0.04,
      ),
    );
    return { grains, roots };
  }, [sparse]);
  useEffect(
    () => () => {
      model.grains.geometry.dispose();
      model.grains.material.dispose();
      model.grains.dispose();
    },
    [model],
  );
  return (
    <group>
      <primitive object={model.grains} receiveShadow />
      {model.roots.map((geometry, i) => (
        <mesh geometry={geometry} key={i}>
          <meshStandardMaterial color="#93663c" />
        </mesh>
      ))}
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[3.6, 2.3]} />
        <shadowMaterial
          transparent
          opacity={0.32}
          depthWrite={false}
          onBeforeCompile={(shader) => {
            shader.vertexShader =
              "varying vec2 soilUV;\n" +
              shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nsoilUV = uv;");
            shader.fragmentShader =
              "varying vec2 soilUV;\n" +
              shader.fragmentShader.replace(
                "#include <tonemapping_fragment>",
                "gl_FragColor.a *= 1. - smoothstep(.14,.49,length(soilUV - .5));\n#include <tonemapping_fragment>",
              );
          }}
        />
      </mesh>
    </group>
  );
}
