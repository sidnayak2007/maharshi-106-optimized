import * as THREE from 'three';
import {
  createStiltConcreteTexture,
  createTealWireMeshTexture,
  createCementSackTexture,
  createDeityTileTexture,
  createTeluguCalendarTexture,
  createPlasterBumpMap,
  createConcreteBumpMap
} from './textures.js';
import { createParkedCar } from './parking-vehicle.js';
import { buildStreetFacade } from './street-facade.js';

export function buildParkingLot(scene, addCollider) {
  const group = new THREE.Group();
  const Y0 = -2.88; // Ground stilt level

  const concreteBump = createConcreteBumpMap(14, 9);
  const plasterBump = createPlasterBumpMap(2, 2);

  const matFloor = new THREE.MeshStandardMaterial({
    map: createStiltConcreteTexture(),
    bumpMap: concreteBump,
    bumpScale: 0.012,
    roughness: 0.72,
    envMapIntensity: 0.42
  });
  const matPillar = new THREE.MeshStandardMaterial({ color: 0xc2bab0, bumpMap: plasterBump, bumpScale: 0.008, roughness: 0.92, envMapIntensity: 0.24 });
  const matCeiling = new THREE.MeshStandardMaterial({ color: 0xa8a39b, bumpMap: plasterBump, bumpScale: 0.008, roughness: 0.94, envMapIntensity: 0.20 });
  const matTealFrame = new THREE.MeshStandardMaterial({ color: 0x176985, roughness: 0.48, metalness: 0.42, envMapIntensity: 0.75 });
  const matTealMesh = new THREE.MeshStandardMaterial({
    map: createTealWireMeshTexture(5, 7),
    alphaTest: 0.42,
    side: THREE.DoubleSide,
    roughness: 0.45
  });
  const matIron = new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.42, metalness: 0.76, envMapIntensity: 0.9 });
  const matPipe = new THREE.MeshStandardMaterial({ color: 0x8a8b87, roughness: 0.62, envMapIntensity: 0.5 });
  const matWood = new THREE.MeshStandardMaterial({ color: 0x785639, roughness: 0.85 });
  const matSack = new THREE.MeshStandardMaterial({ map: createCementSackTexture(), bumpMap: plasterBump, bumpScale: 0.008, roughness: 0.92 });

  function makeBox(w, h, d, x, y, z, mat, { cast = true, receive = true, collide = false, parent = group } = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    parent.add(m);
    if (collide) addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, 'ground');
    return m;
  }

  // =========================================================================
  // 1. STILT GARAGE FLOOR, CEILING & STRUCTURAL COLUMNS
  // =========================================================================
  makeBox(21.0, 0.10, 13.0, -5.0, Y0 - 0.05, 1.0, matFloor, { cast: false });
  // Stilt ceiling slabs leaving stairwell opening (x = -2.55..+0.95, z = +2.54..+4.58) clear!
  makeBox(21.0, 0.14, 8.10, -5.0, -0.10, -1.52, matCeiling, { cast: false }); // North bay
  makeBox(21.0, 0.14, 3.00, -5.0, -0.10, 6.08, matCeiling, { cast: false });  // South bay
  makeBox(12.9, 0.14, 2.04, -9.05, -0.10, 3.56, matCeiling, { cast: false }); // West of stairs
  makeBox(4.60, 0.14, 2.04, 3.25, -0.10, 3.56, matCeiling, { cast: false });  // East of stairs

  // Concrete structural columns (ground layer colliders)
  const colPositions = [
    [-4.30, 1.85], [-4.30, 4.65],
    [-2.55, -0.40], [-2.55, 5.20],
    [-8.20, 0.80], [-8.20, 4.65],
    [-12.20, 0.80], [-12.20, 4.65],
    [1.60, -0.40], [1.60, 4.65],
    [4.80, -0.40], [4.80, 4.65]
  ];
  for (const [cx, cz] of colPositions) {
    makeBox(0.38, 2.78, 0.38, cx, Y0 + 1.39, cz, matPillar, { collide: true });
  }
  // Painted bases catch tire scuffs below the lighter column finish.
  const basePaint = new THREE.MeshStandardMaterial({ color: 0x555752, roughness: 0.94 });
  for (const [cx, cz] of colPositions) {
    makeBox(0.385, 0.27, 0.385, cx, Y0 + 0.135, cz, basePaint, { cast: false });
  }

  // The ceiling fittings mark the existing light points without adding light sources.
  const fixtureHousing = new THREE.MeshStandardMaterial({ color: 0x8f8c7d, roughness: 0.75 });
  const fixtureDiffuser = new THREE.MeshStandardMaterial({
    color: 0xd8d2be, emissive: 0xe9e0ce, emissiveIntensity: 0.57, roughness: 0.55
  });
  for (const [x, z] of [[-3.80, 3.20], [-7.50, 1.80], [3.60, 1.50]]) {
    makeBox(1.02, 0.043, 0.112, x, -0.193, z, fixtureHousing, { cast: false });
    makeBox(0.91, 0.022, 0.073, x, -0.222, z, fixtureDiffuser, { cast: false });
  }

  // Outer perimeter compound walls & sunlit street backdrop on East (+X)
  makeBox(21.0, 1.40, 0.18, -5.0, Y0 + 0.70, -5.50, matPillar, { collide: true });
  makeBox(21.0, 1.40, 0.18, -5.0, Y0 + 0.70, 7.50, matPillar, { collide: true });
  makeBox(0.18, 2.80, 13.0, -15.5, Y0 + 1.40, 1.0, matPillar, { collide: true });
  // East sunlit street & green-fronted shop across the road (seen behind white SUV!)
  makeBox(5.5, 0.08, 13.0, 8.2, Y0 - 0.04, 1.0, new THREE.MeshStandardMaterial({ color: 0xc8c5bc, roughness: 0.9 }), { cast: false });
  makeBox(0.20, 3.60, 13.0, 10.8, Y0 + 1.80, 1.0, new THREE.MeshStandardMaterial({ color: 0xe8e2d4, emissive: 0x454238, roughness: 0.85 }));
  makeBox(0.24, 1.40, 2.40, 10.7, Y0 + 1.60, 1.15, new THREE.MeshStandardMaterial({ color: 0x267546, emissive: 0x0a2414, roughness: 0.6 }));
  // The stilt floor opens onto the short street in front of the building.
  buildStreetFacade(group, addCollider);

  // =========================================================================
  // 2. FOOT-OF-STAIRS DETAILS: DOORMAT, LEANING PLANKS, OVERHEAD PIPES
  // =========================================================================
  // Black honeycomb rubber doormat at foot of bottom stairs
  makeBox(0.56, 0.02, 0.78, -2.42, Y0 + 0.01, 3.04, matIron);

  // Leaning wooden planks & boards along left black stair railing (z = 2.48)
  for (let i = 0; i < 6; i++) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.08), matWood);
    plank.position.set(-1.75 + i * 0.06, Y0 + 0.36 + i * 0.04, 2.42 - i * 0.02);
    plank.rotation.z = 0.48 + i * 0.03;
    plank.rotation.y = (i - 2.5) * 0.04;
    plank.castShadow = true;
    group.add(plank);
  }
  addCollider(-2.35, -1.10, 2.25, 2.55, 'ground');

  // Overhead grey PVC drainage pipes on left ceiling (visible top-left of photo!)
  const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.20, 12), matPipe);
  p1.rotation.z = Math.PI / 2 - 0.35;
  p1.position.set(-1.75, -0.58, 2.05);
  const p2 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.60, 12), matPipe);
  p2.rotation.x = Math.PI / 2;
  p2.position.set(-2.55, -0.78, 1.35);
  group.add(p1, p2);
  const collarMaterial = new THREE.MeshStandardMaterial({ color: 0x555754, roughness: 0.69 });
  const collarShape = new THREE.CylinderGeometry(0.069, 0.069, 0.045, 12);
  for (const [pipe, offsets] of [[p1, [-0.91, 0.23, 0.93]], [p2, [-0.65, 0.62]]]) {
    for (const offset of offsets) {
      const collar = new THREE.Mesh(collarShape, collarMaterial);
      collar.position.y = offset;
      pipe.add(collar);
    }
  }

  // Two cast-iron drain inspection covers in concrete floor (bottom-right)
  makeBox(0.30, 0.01, 0.30, -2.05, Y0 + 0.005, 4.35, matIron);
  makeBox(0.32, 0.01, 0.32, -2.65, Y0 + 0.005, 4.60, matIron);

  // =========================================================================
  // 3. TEAL-BLUE WIRE-MESH UTILITY CAGE, DEITY FRAMES & ZUARI CEMENT SACKS
  // =========================================================================
  // Located right of bottom stairs (x = -2.05..-0.90, z = 3.56..4.54, y = Y0..Y0+2.68)
  const cageX = -2.05;
  const cageW = 1.15;
  const cageH = 2.68;
  // Teal angle-iron posts & horizontal rails
  makeBox(0.04, cageH, 0.04, cageX, Y0 + cageH / 2, 3.56, matTealFrame);
  makeBox(0.04, cageH, 0.04, cageX, Y0 + cageH / 2, 4.52, matTealFrame);
  makeBox(0.04, cageH, 0.04, cageX, Y0 + cageH / 2, 4.04, matTealFrame);
  makeBox(0.04, 0.04, 0.98, cageX, Y0 + cageH, 4.04, matTealFrame);
  makeBox(0.04, 0.04, 0.98, cageX, Y0 + 1.88, 4.04, matTealFrame);
  makeBox(0.04, 0.04, 0.98, cageX, Y0 + 0.02, 4.04, matTealFrame);

  // Teal wire-mesh front & side return panels
  const frontMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.96, cageH - 0.06), matTealMesh);
  frontMesh.rotation.y = -Math.PI / 2;
  frontMesh.position.set(cageX - 0.01, Y0 + cageH / 2, 4.04);
  group.add(frontMesh);
  const sideMesh = new THREE.Mesh(new THREE.PlaneGeometry(cageW, cageH - 0.06), matTealMesh);
  sideMesh.position.set(cageX + cageW / 2, Y0 + cageH / 2, 3.56);
  group.add(sideMesh);
  addCollider(cageX - 0.12, cageX + cageW, 3.54, 4.56, 'ground');

  // White plastic water cans inside the cage
  for (const cz of [3.85, 4.18]) {
    const can = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.13, 0.34, 12),
      new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.45 })
    );
    can.position.set(cageX + 0.38, Y0 + 0.17, cz);
    group.add(can);
  }

  // 6 Framed Hindu Deity Pictures & Calendars hung on front of teal mesh cage (matching photo!)
  const frameConfigs = [
    [Y0 + 2.15, 3.74, 0.24, 0.28, 0],
    [Y0 + 2.22, 4.04, 0.28, 0.34, 1],
    [Y0 + 2.14, 4.35, 0.24, 0.22, 2],
    [Y0 + 1.62, 3.68, 0.22, 0.28, 3],
    [Y0 + 1.54, 3.92, 0.24, 0.30, 0],
    [Y0 + 1.64, 4.16, 0.22, 0.28, 1],
    [Y0 + 1.24, 3.68, 0.22, 0.26, 2]
  ];
  for (const [fy, fz, fw, fh, texIdx] of frameConfigs) {
    const tex = texIdx === 0 ? createTeluguCalendarTexture() : createDeityTileTexture(texIdx);
    const pic = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, fh, fw),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55 })
    );
    pic.position.set(cageX - 0.03, fy, fz);
    group.add(pic);
  }
  // Two hanging flower garlands draped over upper frames
  for (const gz of [3.74, 4.04]) {
    const garland = new THREE.Mesh(
      new THREE.TorusGeometry(0.11, 0.018, 6, 14),
      new THREE.MeshStandardMaterial({ color: 0xe6a832, roughness: 0.7 })
    );
    garland.scale.set(0.5, 2.4, 1);
    garland.rotation.y = Math.PI / 2;
    garland.position.set(cageX - 0.045, Y0 + 2.02, gz);
    group.add(garland);
  }

  // Two stacked white "Zuari Cement" sacks at bottom-left of blue mesh cage
  for (const [sy, sx, sz, ry] of [
    [Y0 + 0.14, cageX - 0.16, 3.68, 0.25],
    [Y0 + 0.38, cageX - 0.15, 3.70, -0.18]
  ]) {
    const sack = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.24, 0.36), matSack);
    sack.position.set(sx, sy, sz);
    sack.rotation.y = ry;
    sack.castShadow = true;
    group.add(sack);
  }

  // =========================================================================
  // 4. PARKED VEHICLES
  // =========================================================================
  function parkCar(x, z, rotation, paint) {
    const car = createParkedCar(paint);
    car.position.set(x, Y0, z);
    car.rotation.y = rotation;
    group.add(car);
    const turned = Math.abs(Math.sin(rotation)) > 0.5;
    const halfWidth = turned ? 0.95 : 2.15;
    const halfDepth = turned ? 2.15 : 0.95;
    addCollider(x - halfWidth, x + halfWidth, z - halfDepth, z + halfDepth, 'ground');
  }

  parkCar(0.65, 0.95, 0.02, 0xc9c6ba);
  parkCar(-6.80, -1.65, Math.PI / 2, 0x838b93);

  // Black scooter/motorcycle parked beside White SUV + bicycle near foreground pillar
  function buildTwoWheeler(x, z, rotY) {
    const bike = new THREE.Group();
    bike.position.set(x, Y0, z);
    bike.rotation.y = rotY;
    for (const wx of [-0.52, 0.52]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 14), matIron);
      w.rotation.x = Math.PI / 2;
      w.position.set(wx, 0.24, 0);
      bike.add(w);
    }
    makeBox(0.95, 0.32, 0.24, 0, 0.52, 0, matIron, { parent: bike });
    makeBox(0.18, 0.56, 0.14, -0.44, 0.68, 0, matIron, { parent: bike });
    makeBox(0.08, 0.04, 0.52, -0.44, 0.96, 0, matIron, { parent: bike });
    group.add(bike);
    addCollider(x - 0.60, x + 0.60, z - 0.35, z + 0.35, 'ground');
  }
  buildTwoWheeler(0.55, -0.75, 0.12);
  buildTwoWheeler(-3.15, 0.85, 0.45);
  buildTwoWheeler(-9.60, 0.90, -0.30);

  scene.add(group);
  return { group };
}
