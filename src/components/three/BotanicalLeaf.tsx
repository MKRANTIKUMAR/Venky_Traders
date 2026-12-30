"use client";

import { useEffect, useMemo } from "react";
import { useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { seededRandom, taperedTube } from "./geometry";

// Each leaf is lofted along a curved rib. The outer edges wave, twist and hang
// below the centre independently of the direction of the shoot.
function point(t: number, s: number, side: number, phase: number) {
  const wave = Math.sin(Math.PI * t);
  const width = 0.278 * Math.pow(Math.max(0, wave), 0.79) * (1.18 - 0.38 * t);
  const teeth = Math.sin(91 * t + s * 2) * 0.014 * Math.abs(s) ** 6;
  const rib = -side * (wave * (0.13 + 0.035 * Math.cos(phase)) - 0.05 * t ** 4);
  const x = rib + width * s * (1 + teeth + s * 0.07 * Math.sin(5 * t + phase));
  const z =
    wave *
      (0.095 * (1 - Math.abs(s) ** 1.25) +
        s * (0.22 * t - 0.07) +
        Math.abs(s) ** 3 * 0.016 * Math.sin(23 * t + phase + s) +
        0.005 * Math.cos((t - Math.abs(s) * 0.13) * Math.PI * 18)) -
    0.08 * t ** 4;
  return new THREE.Vector3(x, t, z);
}

function createLeaf(side: number, phase: number, detail: boolean) {
  const positions: number[] = [],
    colors: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  const rows = detail ? 56 : 22,
    columns = detail ? 20 : 10;
  for (let i = 0; i <= rows; i++) {
    const t = i / rows;
    for (let j = 0; j <= columns; j++) {
      const s = (j / columns) * 2 - 1;
      const p = point(t, s, side, phase);
      positions.push(p.x, p.y, p.z);
      // Keep the midrib straight and let secondary veins reach the margin.
      uvs.push(0.5 + s * 0.5 * (0.36 + 0.64 * Math.sin(Math.PI * t)), t);
      const edge = Math.abs(s) ** 6;
      const shade = 0.62 + t * 0.43 + 0.14 * Math.cos(phase) + 0.27 * edge;
      colors.push(shade * (1 + 0.35 * edge), shade * 1.1, shade * 0.72);
      if (i < rows && j < columns) {
        const n = i * (columns + 1) + j;
        indices.push(n, n + 1, n + columns + 1, n + 1, n + columns + 2, n + columns + 1);
      }
    }
  }
  const surface = new THREE.BufferGeometry();
  surface.setIndex(indices);
  surface.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  surface.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  surface.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  surface.computeVertexNormals();
  const midrib = Array.from({ length: 25 }, (_, i) => point(i / 24, 0, side, phase));
  const rib = detail ? taperedTube(new THREE.CatmullRomCurve3(midrib), 0.0065, 32, 5, 0.06) : null;
  return { surface, rib };
}

export function useBotanicalAssets(detail = false) {
  const source = useLoader(THREE.TextureLoader, "/images/leaf-surface.webp");
  const assets = useMemo(() => {
    const texture = source.clone();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = detail ? 4 : 1;
    texture.needsUpdate = true;
    const material = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: texture,
      bumpMap: detail ? texture : null,
      bumpScale: 0.023,
      roughness: 0.56,
      side: THREE.DoubleSide,
    });
    // Transmitted sunlight is strongest through the blade facing the sky.
    if (detail)
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        float backlight = clamp(dot(normal, normalize(vec3(-0.55,-0.72,0.68))),0.,1.);
        float rim = pow(1.0 - abs(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight += diffuseColor.rgb * vec3(1.38,1.12,0.38) *
          (0.26 + 2.65 * pow(backlight, 2.) + 1.15 * rim);
        #include <opaque_fragment>
      `,
        );
      };
    const ribMaterial = new THREE.MeshStandardMaterial({ color: "#a3bb59", roughness: 0.8 });
    const shapes = Array.from({ length: detail ? 8 : 1 }, (_, i) =>
      createLeaf(i % 2 ? 1 : -1, i * 2.1, detail),
    );
    return { shapes, texture, material, ribMaterial };
  }, [source, detail]);
  useEffect(
    () => () => {
      assets.shapes.forEach((shape) => {
        shape.surface.dispose();
        shape.rib?.dispose();
      });
      assets.texture.dispose();
      assets.material.dispose();
      assets.ribMaterial.dispose();
    },
    [assets],
  );
  return assets;
}

export function BotanicalLeaf({
  assets,
  detail = true,
  index = 0,
}: {
  assets: ReturnType<typeof useBotanicalAssets>;
  detail?: boolean;
  index?: number;
}) {
  const { surface, rib } = assets.shapes[index];
  return (
    <group dispose={null}>
      <mesh geometry={surface} material={assets.material} castShadow={detail} receiveShadow={detail} />
      {rib && <mesh geometry={rib} material={assets.ribMaterial} />}
    </group>
  );
}

// A single draw call per leaf. Dew samples the sky and ground from the same
// environment as the backdrop, with a Fresnel rim and a small solar highlight.
export function Dew({ index, sparse }: { index: number; sparse: boolean }) {
  const sky = useLoader(THREE.TextureLoader, "/images/dawn-small.webp");
  const drops = useMemo(() => {
    const random = seededRandom(87 + index * 489);
    const geometry = new THREE.SphereGeometry(1, 10, 7);
    const material = new THREE.ShaderMaterial({
      uniforms: { sky: { value: sky } },
      vertexShader: `
        varying vec3 vNormal;
        void main(){
          vNormal=normalize(normalMatrix*normal);
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        uniform sampler2D sky;
        varying vec3 vNormal;
        void main(){
          vec3 n=normalize(vNormal);
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          vec3 light=texture2D(sky,vec2(.65+.33*r.x,.33+.32*r.y)).rgb;
          float glint=pow(max(dot(n,normalize(vec3(.46,.59,.68))),0.),22.);
          float fresnel=pow(1.-abs(n.z),2.);
          gl_FragColor=vec4(mix(light*light*.65,vec3(.72,.85,.45),fresnel)+glint*3.+pow(max(-n.y,0.),4.)*.55,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, sparse ? 5 : 13);
    const matrix = new THREE.Matrix4();
    for (let i = 0; i < mesh.count; i++) {
      const p = point(0.2 + random() * 0.68, (random() - 0.5) * 1.6, index % 2 ? 1 : -1, index * 2.1);
      const radius = i === 0 ? 0.019 : 0.003 + random() ** 3 * 0.009;
      p.z += radius * 0.5;
      mesh.setMatrixAt(i, matrix.makeScale(radius, radius, radius).setPosition(p));
    }
    return mesh;
  }, [index, sky, sparse]);
  useEffect(
    () => () => {
      drops.geometry.dispose();
      drops.material.dispose();
      drops.dispose();
    },
    [drops],
  );
  return <primitive object={drops} />;
}
