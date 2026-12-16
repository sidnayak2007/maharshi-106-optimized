import * as THREE from 'three';

function createVentScreen() {
  const width = 192;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#b4ada1';
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  for (let row = 0; row < 13; row++) {
    for (let col = 0; col < 9; col++) {
      const x = 12 + col * 21 + (row % 2 ? 5 : 0);
      const y = 10 + row * 19;
      const spread = (row + col) % 4;
      ctx.moveTo(x + 7, y);
      ctx.ellipse(x, y, 7, 5.3 + spread * 0.55, spread * 0.39, 0, Math.PI * 2);
    }
  }
  ctx.fill();
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

function standard(color, roughness = 0.85) {
  return new THREE.MeshStandardMaterial({ color, roughness, envMapIntensity: 0.42 });
}

export function buildStreetFacade(parent, addCollider) {
  const group = new THREE.Group();
  group.name = 'Maharshi street facade';

  const cream = standard(0xc8c1b3);
  const cement = standard(0xaaa496);
  const accent = standard(0x715246);
  const sill = standard(0xb5a78e);
  const frame = standard(0xb88632, 0.64);
  const recess = standard(0x504a40);
  const glass = standard(0x747c7d, 0.32);
  const grille = standard(0x292c2b, 0.68);
  const screen = new THREE.MeshStandardMaterial({
    map: createVentScreen(), side: THREE.DoubleSide, alphaTest: 0.5, roughness: 0.88
  });

  const boxBatches = new Map();
  const panelBatches = [];
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const panelGeometry = new THREE.PlaneGeometry(1, 1);
  const transform = new THREE.Object3D();

  function box(material, width, height, depth, x, y, z) {
    if (!boxBatches.has(material)) boxBatches.set(material, []);
    boxBatches.get(material).push([width, height, depth, x, y, z]);
  }

  // Upper slab bands remain continuous above the open stilt parking bays.
  const front = 5.45;
  const facadeZ = 0.95;
  const floorHeight = 2.88;
  const bayCenters = [-4.13, -1.62, 0.89, 3.40, 5.91];
  box(cream, 0.42, 0.40, 12.92, front, 0.07, facadeZ);
  box(accent, 0.15, 0.12, 12.85, front + 0.25, 0.27, facadeZ);
  box(cement, 0.28, 0.32, 12.92, front - 0.05, 0.42, facadeZ);

  for (const z of [-4.95, -2.90, -0.38, 2.14, 4.66, 7.04]) {
    box(cement, 0.41, 2.73, 0.39, front - 0.16, -1.48, z);
    box(recess, 0.416, 0.30, 0.398, front - 0.16, -2.72, z);
    addCollider(front - 0.37, front + 0.05, z - 0.20, z + 0.20, 'ground');
  }

  for (let level = 0; level < 4; level++) {
    const y = level * floorHeight;
    box(cream, 0.48, 0.15, 12.92, front, y + 2.78, facadeZ);
    box(accent, 0.15, 0.09, 12.80, front + 0.27, y + 2.68, facadeZ);

    bayCenters.forEach((z, bay) => {
      box(recess, 0.16, 2.54, 2.49, front - 0.17, y + 1.43, z);
      box(cream, 0.36, 0.70, 2.50, front, y + 0.61, z);
      box(cream, 0.38, 0.19, 2.50, front, y + 2.54, z);
      box(cream, 0.44, 2.54, 0.18, front, y + 1.43, z - 1.19);

      if (bay === 1 || bay === 3) {
        box(accent, 0.24, 1.53, 2.08, front - 0.02, y + 1.71, z + 0.02);
        const width = 1.31;
        panelBatches.push([width, 1.29, front + 0.111, y + 1.70, z + 0.03]);
        for (const side of [-1, 1]) {
          box(cream, 0.14, 1.40, 0.045, front + 0.14, y + 1.70, z + 0.03 + side * 0.68);
        }
        for (const elevation of [1.02, 2.38]) {
          box(cream, 0.14, 0.05, 1.40, front + 0.14, y + elevation, z + 0.03);
        }
        return;
      }

      box(cement, 0.24, 1.53, 0.42, front - 0.03, y + 1.71, z - 0.84);
      box(cement, 0.24, 1.53, 0.49, front - 0.03, y + 1.71, z + 0.86);
      box(sill, 0.46, 0.09, 1.91, front + 0.02, y + 0.98, z);
      box(glass, 0.03, 1.24, 1.30, front - 0.07, y + 1.69, z);
      for (const edge of [-0.65, -0.22, 0.22, 0.65]) {
        box(frame, 0.08, 1.31, 0.046, front - 0.02, y + 1.69, z + edge);
      }
      for (const elevation of [1.04, 2.34]) {
        box(frame, 0.08, 0.045, 1.35, front - 0.02, y + elevation, z);
      }
      for (const offset of [-0.51, -0.35, 0, 0.35, 0.51]) {
        box(grille, 0.025, 1.18, 0.019, front + 0.04, y + 1.69, z + offset);
      }
      box(grille, 0.027, 0.021, 1.29, front + 0.04, y + 1.38, z);
    });
  }

  const roof = 4 * floorHeight;
  box(cream, 0.83, 0.21, 13.02, front - 0.10, roof, facadeZ);
  box(cement, 0.24, 0.61, 12.86, front - 0.12, roof + 0.35, facadeZ);
  box(cream, 0.32, 0.075, 12.96, front - 0.12, roof + 0.69, facadeZ);
  box(accent, 0.39, 11.62, 0.29, front + 0.18, 6.23, -5.48);
  box(accent, 0.39, 11.62, 0.29, front + 0.18, 6.23, 7.38);
  for (const z of [-3.05, 1.99, 7.02]) {
    box(cream, 0.36, 11.35, 0.19, front + 0.21, 6.00, z);
  }

  const streetCurb = standard(0x6c6559);
  box(streetCurb, 0.20, 0.035, 12.54, front + 0.40, -2.862, facadeZ);
  for (const [material, boxes] of boxBatches) {
    const mesh = new THREE.InstancedMesh(boxGeometry, material, boxes.length);
    boxes.forEach(([width, height, depth, x, y, z], index) => {
      transform.position.set(x, y, z);
      transform.scale.set(width, height, depth);
      transform.updateMatrix();
      mesh.setMatrixAt(index, transform.matrix);
    });
    mesh.computeBoundingSphere();
    group.add(mesh);
  }

  const screens = new THREE.InstancedMesh(panelGeometry, screen, panelBatches.length);
  transform.rotation.y = Math.PI / 2;
  panelBatches.forEach(([width, height, x, y, z], index) => {
    transform.position.set(x, y, z);
    transform.scale.set(width, height, 1);
    transform.updateMatrix();
    screens.setMatrixAt(index, transform.matrix);
  });
  screens.computeBoundingSphere();
  group.add(screens);
  parent.add(group);
}
