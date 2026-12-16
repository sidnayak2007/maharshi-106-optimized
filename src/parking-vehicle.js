import * as THREE from 'three';

const rubber = new THREE.MeshStandardMaterial({ color: 0x252423, roughness: 0.93 });
const trim = new THREE.MeshStandardMaterial({ color: 0x302f2d, roughness: 0.68, metalness: 0.14 });
const alloy = new THREE.MeshStandardMaterial({ color: 0x9b9a96, roughness: 0.43, metalness: 0.6 });
const tintedGlass = new THREE.MeshStandardMaterial({
  color: 0x222a30, roughness: 0.16, metalness: 0.35, envMapIntensity: 0.8, side: THREE.DoubleSide
});
const tailLens = new THREE.MeshStandardMaterial({ color: 0x871b20, roughness: 0.25 });
const headLens = new THREE.MeshStandardMaterial({ color: 0xd6dbd9, roughness: 0.21, metalness: 0.3 });
const plateMaterial = new THREE.MeshStandardMaterial({ color: 0xaeada2, roughness: 0.76 });

function makeBodyGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-2.07, 0.32);
  shape.quadraticCurveTo(-2.16, 0.48, -2.06, 0.83);
  shape.quadraticCurveTo(-1.94, 0.96, -1.70, 0.96);
  shape.lineTo(0.95, 0.96);
  shape.quadraticCurveTo(1.60, 0.93, 2.03, 0.82);
  shape.quadraticCurveTo(2.13, 0.70, 2.10, 0.43);
  shape.lineTo(1.98, 0.32);
  shape.lineTo(1.70, 0.32);
  shape.absarc(1.30, 0.32, 0.40, 0, Math.PI, false);
  shape.lineTo(-0.90, 0.32);
  shape.absarc(-1.30, 0.32, 0.40, 0, Math.PI, false);
  shape.closePath();
  const body = new THREE.ExtrudeGeometry(shape, {
    depth: 1.68, steps: 1, curveSegments: 10, bevelEnabled: true,
    bevelSegments: 2, bevelSize: 0.042, bevelThickness: 0.042
  });
  body.translate(0, 0, -0.84);
  return body;
}

function makeCabinGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.76, 0.90);
  shape.quadraticCurveTo(-1.66, 1.31, -1.40, 1.51);
  shape.quadraticCurveTo(-1.02, 1.57, 0.38, 1.55);
  shape.quadraticCurveTo(0.61, 1.52, 0.82, 1.29);
  shape.lineTo(1.09, 0.90);
  shape.closePath();
  const cabin = new THREE.ExtrudeGeometry(shape, {
    depth: 1.38, steps: 1, curveSegments: 6, bevelEnabled: true,
    bevelSegments: 2, bevelSize: 0.055, bevelThickness: 0.075
  });
  cabin.translate(0, 0, -0.69);
  return cabin;
}

const bodyGeometry = makeBodyGeometry();
const cabinGeometry = makeCabinGeometry();
const tireGeometry = new THREE.CylinderGeometry(0.329, 0.329, 0.226, 20);
const rimGeometry = new THREE.CylinderGeometry(0.206, 0.206, 0.020, 16);
const hubGeometry = new THREE.CylinderGeometry(0.080, 0.080, 0.025, 12);
const contactShadowGeometry = new THREE.PlaneGeometry(4.1, 1.88);
const shadowTexture = new THREE.DataTexture(new Uint8Array(64 * 32 * 4), 64, 32);
for (let y = 0; y < shadowTexture.image.height; y++) {
  for (let x = 0; x < shadowTexture.image.width; x++) {
    const u = ((x + 0.5) / 64 - 0.5) * 2;
    const v = ((y + 0.5) / 32 - 0.5) * 2;
    const radius = Math.max(Math.abs(u), Math.abs(v));
    const i = (y * 64 + x) * 4;
    shadowTexture.image.data[i + 3] = Math.round(138 * (1 - THREE.MathUtils.smoothstep(radius, 0.50, 1)));
  }
}
shadowTexture.magFilter = THREE.LinearFilter;
shadowTexture.needsUpdate = true;
const contactShadow = new THREE.MeshBasicMaterial({
  map: shadowTexture, transparent: true, depthWrite: false, toneMapped: false
});

function cabinPane(points) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(points.flat(), 3));
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, tintedGlass);
}

const windowPoints = [
  [[-1.57, 1.04], [-1.41, 1.40], [-0.74, 1.44], [-0.74, 1.04]],
  [[-0.69, 1.04], [-0.69, 1.44], [-0.01, 1.44], [0.02, 1.04]],
  [[0.08, 1.04], [0.05, 1.44], [0.43, 1.43], [0.78, 1.04]]
];

export function createParkedCar(paint) {
  const group = new THREE.Group();
  const paintMaterial = new THREE.MeshPhysicalMaterial({
    color: paint, metalness: 0.38, roughness: 0.39,
    clearcoat: 0.42, clearcoatRoughness: 0.26, envMapIntensity: 0.89
  });
  for (const geometry of [bodyGeometry, cabinGeometry]) {
    const surface = new THREE.Mesh(geometry, paintMaterial);
    surface.castShadow = true;
    surface.receiveShadow = true;
    group.add(surface);
  }
  const groundShade = new THREE.Mesh(contactShadowGeometry, contactShadow);
  groundShade.rotation.x = -Math.PI / 2;
  groundShade.position.y = 0.006;
  group.add(groundShade);
  const wheelTransform = new THREE.Object3D();
  wheelTransform.rotation.x = Math.PI / 2;
  for (const [geometry, material, depth] of [
    [tireGeometry, rubber, 0.77], [rimGeometry, alloy, 0.890], [hubGeometry, trim, 0.906]
  ]) {
    const wheels = new THREE.InstancedMesh(geometry, material, 4);
    let index = 0;
    for (const x of [-1.30, 1.30]) {
      for (const z of [-depth, depth]) {
        wheelTransform.position.set(x, 0.329, z);
        wheelTransform.updateMatrix();
        wheels.setMatrixAt(index++, wheelTransform.matrix);
      }
    }
    wheels.computeBoundingSphere();
    group.add(wheels);
  }
  for (const side of [-1, 1]) {
    const glassZ = side * 0.767;
    for (const points of windowPoints) {
      group.add(cabinPane(points.map(([x, y]) => [x, y, glassZ])));
    }
    const mirror = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 7), trim);
    mirror.scale.set(0.9, 0.56, 0.78);
    mirror.position.set(0.80, 1.05, side * 0.85);
    group.add(mirror);
    addTrim(group, [0.045, 0.11, 0.25], [-2.145, 0.805, side * 0.65], tailLens);
    addTrim(group, [0.04, 0.09, 0.29], [2.115, 0.783, side * 0.61], headLens);
  }
  group.add(cabinPane([[1.115, 0.96, -0.63], [0.753, 1.43, -0.58], [0.753, 1.43, 0.58], [1.115, 0.96, 0.63]]));
  group.add(cabinPane([[-1.815, 0.99, -0.61], [-1.574, 1.41, -0.58], [-1.574, 1.41, 0.58], [-1.815, 0.99, 0.61]]));
  addTrim(group, [0.10, 0.15, 1.70], [-2.065, 0.426, 0], trim);
  addTrim(group, [0.05, 0.15, 0.86], [2.13, 0.626, 0], trim);
  addTrim(group, [0.022, 0.095, 0.37], [-2.109, 0.647, 0], plateMaterial);
  return group;
}

function addTrim(group, size, position, material) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position);
  group.add(mesh);
}
