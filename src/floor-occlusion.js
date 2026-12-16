import * as THREE from 'three';

const bounds = { x: -2.60, z: -3.70, width: 7, depth: 6.05 };

// Ground-floor joints under solid walls. The arch and door openings are left open.
const joints = [
  [-2.60, 2.35, 1.30, 2.35],
  [-2.60, -2.20, -0.25, -2.20],
  [0.85, -2.20, 1.30, -2.20],
  [-2.60, -2.20, -2.60, 1.10],
  [-2.60, 2.05, -2.60, 2.35],
  [1.30, 1.85, 1.30, 2.35],
  [1.30, -1.28, 1.30, -0.45],
  [1.30, -1.10, 4.40, -1.10],
  [4.40, -1.10, 4.40, 1.95],
  [1.30, 1.95, 3.05, 1.95],
  [3.90, 1.95, 4.40, 1.95],
  [1.30, -2.14, 2.74, -2.14],
  [2.74, -2.14, 2.74, -1.28],
  [1.30, -1.28, 2.74, -1.28],
  [-0.42, -2.55, -0.42, -2.20],
  [1.12, -2.55, 1.12, -2.20]
].map(([x, z, endX, endZ]) => {
  const dx = endX - x;
  const dz = endZ - z;
  return { x, z, dx, dz, inverseLength: 1 / (dx * dx + dz * dz) };
});

export function createFloorOcclusion() {
  const size = 192;
  const pixels = new Uint8Array(size * size).fill(255);
  for (let row = 0; row < size; row++) {
    const z = bounds.z + (row + 0.5) / size * bounds.depth;
    for (let column = 0; column < size; column++) {
      const x = bounds.x + (column + 0.5) / size * bounds.width;
      let distanceSquared = 0.22;
      for (const joint of joints) {
        const localX = x - joint.x;
        const localZ = z - joint.z;
        const t = THREE.MathUtils.clamp((localX * joint.dx + localZ * joint.dz) * joint.inverseLength, 0, 1);
        const dx = localX - joint.dx * t;
        const dz = localZ - joint.dz * t;
        distanceSquared = Math.min(distanceSquared, dx * dx + dz * dz);
      }
      const occlusion = 1 - THREE.MathUtils.smoothstep(Math.sqrt(distanceSquared), 0.035, 0.44);
      pixels[row * size + column] = Math.round(255 - 166 * occlusion);
    }
  }
  const texture = new THREE.DataTexture(pixels, size, size, THREE.RedFormat);
  texture.magFilter = THREE.LinearFilter;
  texture.minFilter = THREE.LinearFilter;
  texture.channel = 1;
  texture.needsUpdate = true;
  return texture;
}

export function setFloorOcclusionUV(mesh) {
  const positions = mesh.geometry.attributes.position;
  const uv = new Float32Array(positions.count * 2);
  for (let i = 0; i < positions.count; i++) {
    uv[i * 2] = (positions.getX(i) + mesh.position.x - bounds.x) / bounds.width;
    uv[i * 2 + 1] = (positions.getZ(i) + mesh.position.z - bounds.z) / bounds.depth;
  }
  mesh.geometry.setAttribute('uv1', new THREE.BufferAttribute(uv, 2));
}
