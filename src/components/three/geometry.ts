import * as THREE from "three";

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n));
export function smoothstep(a: number, b: number, value: number) {
  const t = clamp01((value - a) / (b - a));
  return t * t * (3 - 2 * t);
}

export function seededRandom(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// A tapered tube follows a curve while retaining a natural, narrowing tip.
export function taperedTube(curve: THREE.Curve<THREE.Vector3>, radius: number, segments = 32, sides = 8, tip = 0.2) {
  const frames = curve.computeFrenetFrames(segments, false);
  const vertices: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const center = curve.getPointAt(t);
    const r = radius * (1 - t * (1 - tip));
    for (let j = 0; j < sides; j++) {
      const angle = j / sides * Math.PI * 2;
      const p = center.clone()
        .addScaledVector(frames.normals[i], Math.cos(angle) * r)
        .addScaledVector(frames.binormals[i], Math.sin(angle) * r);
      vertices.push(p.x, p.y, p.z);
      if (i < segments) {
        const a = i * sides + j;
        const b = i * sides + (j + 1) % sides;
        indices.push(a, b, a + sides, b, b + sides, a + sides);
      }
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export const stemCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, -0.04, 0),
  new THREE.Vector3(-0.075, 0.51, 0.01),
  new THREE.Vector3(0.055, 1.07, -0.035),
  new THREE.Vector3(0.021, 1.65, 0.035),
  new THREE.Vector3(0.127, 2.19, 0),
]);
