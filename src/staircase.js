import * as THREE from 'three';
import {
  createCreamWallTexture,
  createDustyTileFloorTexture,
  createStairStoneTexture,
  createPlasterBumpMap
} from './textures.js';

export function buildStaircase(scene, addCollider) {
  const group = new THREE.Group();

  const plasterBump = createPlasterBumpMap(2, 2);
  const matWall = new THREE.MeshStandardMaterial({ map: createCreamWallTexture('plain'), bumpMap: plasterBump, bumpScale: 0.005, roughness: 0.90, envMapIntensity: 0.28 });
  const matDarkPlaster = new THREE.MeshStandardMaterial({ color: 0x7a756d, bumpMap: plasterBump, bumpScale: 0.007, roughness: 0.92, envMapIntensity: 0.25 });
  const matMarble = new THREE.MeshStandardMaterial({ map: createStairStoneTexture(), roughness: 0.57, envMapIntensity: 0.42 });
  const matStepFront = new THREE.MeshStandardMaterial({ color: 0x858077, bumpMap: plasterBump, bumpScale: 0.006, roughness: 0.76 });
  const matIron = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.38, metalness: 0.78, envMapIntensity: 0.95 });
  const matPipe = new THREE.MeshStandardMaterial({ color: 0x8f8e88, roughness: 0.75 });
  const matYellowFrame = new THREE.MeshStandardMaterial({ color: 0xc7922c, roughness: 0.68 });
  const matFrostedGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdce4e8,
    emissive: 0xffe4b8,
    emissiveIntensity: 0.72,
    roughness: 0.35,
    transparent: true,
    opacity: 0.8
  });

  function makeBox(w, h, d, x, y, z, mat, { cast = true, receive = true, collide = false, layer = 'upper' } = {}) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = receive;
    group.add(m);
    if (collide) addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2, layer);
    return m;
  }

  // =========================================================================
  // 1. STAIRWELL ENCLOSURE: x = -2.60..+0.90 (3.50m), z = +2.54..+4.55 (2.01m)
  // =========================================================================
  // North Wall (z = +2.54, above ground stilt level y = -0.05..+3.85 so ground parking stays open underneath!)
  makeBox(3.52, 3.90, 0.06, -0.85, 1.90, 2.55, matWall, { collide: true, layer: 'upper' });
  // South Wall (z = +4.55, full height down to stilt parking y = -2.90)
  makeBox(3.52, 6.80, 0.14, -0.85, 0.50, 4.62, matWall, { collide: true, layer: 'all' });
  // East Back Wall (x = +0.90, full height down to stilt parking y = -2.90)
  makeBox(0.14, 4.30, 2.02, 0.97, -0.75, 3.55, matDarkPlaster, { collide: true, layer: 'all' });
  makeBox(0.14, 1.40, 2.02, 0.97, 3.50, 3.55, matDarkPlaster);
  makeBox(0.14, 1.35, 0.55, 0.97, 2.30, 2.82, matDarkPlaster);
  makeBox(0.14, 1.35, 0.72, 0.97, 2.30, 4.19, matDarkPlaster);

  // Glowing Yellow-Framed Stairwell Window on Upper Mid-Landing (x = +0.92, z = 3.10..3.82, y = 1.65..2.55)
  makeBox(0.06, 0.90, 0.74, 0.92, 2.10, 3.46, matYellowFrame);
  makeBox(0.02, 0.82, 0.68, 0.94, 2.10, 3.46, matFrostedGlass, { cast: false });

  // =========================================================================
  // 2. LEFT FLIGHT (GOING UP EAST +X: z = +2.58..+3.50, x = -2.55..-0.40)
  // =========================================================================
  const stepsUp = 9;
  const stepRun = 0.24;
  const stepRise = 0.18;
  for (let i = 0; i < stepsUp; i++) {
    const sx = -2.52 + i * stepRun;
    const sy = (i + 1) * stepRise;
    // Marble tread + slightly darker riser
    makeBox(stepRun + 0.02, sy, 0.92, sx + stepRun / 2, sy / 2, 3.04, matStepFront);
    makeBox(stepRun + 0.04, 0.03, 0.94, sx + stepRun / 2, sy - 0.01, 3.04, matMarble);
  }
  // Guard UP flight on upper level so player uses right flight to go down
  addCollider(-2.55, 0.90, 2.54, 3.52, 'upper');

  // Upper Mid-Landing Platform (x = -0.36..+0.90, y = 1.62, z = 2.58..4.55)
  makeBox(1.28, 0.16, 1.98, 0.27, 1.54, 3.56, matMarble);

  // Black Iron Arched Guard Grille on Upper Mid-Landing (matching photo!)
  makeBox(0.025, 0.03, 0.96, -0.34, 2.56, 3.06, matIron);
  makeBox(0.025, 0.03, 0.96, -0.34, 2.14, 3.06, matIron);
  for (let gz = 2.64; gz <= 3.48; gz += 0.14) {
    makeBox(0.016, 0.96, 0.016, -0.34, 2.10, gz, matIron);
  }
  for (const cz of [2.85, 3.27]) {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.008, 6, 12, Math.PI), matIron);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(-0.34, 2.34, cz);
    group.add(arch);
  }

  // Sloped White Soffit Ceiling Overhead (Upper flight going UP-WEST from mid-landing!)
  const upperSoffit = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.18, 1.02), matWall);
  upperSoffit.position.set(-1.35, 2.95, 4.04);
  upperSoffit.rotation.z = -0.56;
  upperSoffit.castShadow = true;
  group.add(upperSoffit);
  // Top ceiling slab over left half
  makeBox(3.55, 0.12, 2.04, -0.85, 3.85, 3.55, matWall, { cast: false });

  // =========================================================================
  // 3. RIGHT LANDING & FLIGHT GOING DOWN (z = +3.55..+4.55)
  // =========================================================================
  // Flat Marble Landing extending from Gate Landing (-2.60..-1.15)
  const rightFloorMat = new THREE.MeshStandardMaterial({ map: createDustyTileFloorTexture('corridor', 2, 1), roughness: 0.72 });
  makeBox(1.50, 0.08, 1.02, -1.85, -0.04, 4.05, rightFloorMat, { cast: false });

  // Downward steps (x = -1.10..+0.90, descending from y=0 to y=-1.44)
  for (let i = 0; i < 8; i++) {
    const dx = -1.10 + i * 0.24;
    const dy = -(i + 1) * 0.18;
    makeBox(0.26, 0.18, 1.00, dx + 0.12, dy + 0.09, 4.05, matMarble);
  }
  // Lower mid-landing slab (y = -1.44, x = -0.22..+0.90, z = 2.56..4.55)
  makeBox(1.14, 0.14, 1.98, 0.34, -1.51, 3.55, matMarble, { cast: false });
  // Round pipe cap & white plaster patch on Lower Mid-Landing back wall (visible from parking!)
  makeBox(0.28, 0.20, 0.02, 0.89, -0.58, 2.85, matWall);
  const lowHole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 12), matDarkPlaster);
  lowHole.rotation.z = Math.PI / 2;
  lowHole.position.set(0.88, -0.62, 3.20);
  group.add(lowHole);

  // =========================================================================
  // 3B. BOTTOM FLIGHT TO STILT PARKING (z = 2.58..3.50, x = -0.22..-2.14, y = -1.44..-2.88)
  // =========================================================================
  for (let i = 0; i < 8; i++) {
    const bx = -0.22 - (i + 1) * 0.24;
    const by = -1.44 - (i + 1) * 0.18;
    const h = by - (-2.88);
    makeBox(0.24, Math.max(0.18, h), 0.92, bx + 0.12, -2.88 + Math.max(0.18, h) / 2, 3.04, matStepFront);
    makeBox(0.26, 0.03, 0.94, bx + 0.12, by - 0.01, 3.04, matMarble);
  }
  // Black iron railings on BOTH sides of bottom flight (z = 2.58 North & z = 3.50 South)
  for (const rz of [2.58, 3.50]) {
    makeBox(0.035, 0.96, 0.035, -2.10, -2.40, rz, matIron);
    makeBox(0.035, 0.96, 0.035, -0.22, -0.96, rz, matIron);
    const botRailLen = Math.hypot(1.88, 1.44);
    const botRail = makeBox(botRailLen, 0.036, 0.04, -1.16, -1.68, rz, matIron);
    botRail.rotation.z = Math.atan2(1.44, 1.88);
    for (let i = 1; i <= 6; i++) {
      const t = i / 7;
      makeBox(0.016, 0.96, 0.016, -2.10 + t * 1.88, -2.88 + t * 1.44 + 0.48, rz, matIron);
    }
  }
  // Ground-level railing collider along North edge of bottom stairs (keeps front open to walk UP stairs!)
  addCollider(-2.12, 0.95, 2.50, 2.62, 'ground');
  // Dividing handrail collider between UP and DOWN flights
  addCollider(-2.55, -0.38, 3.44, 3.60, 'all');

  // PVC pipes on East back wall (both upper & lower mid-landings, matching photo!)
  makeBox(0.04, 2.80, 0.04, 0.88, 1.60, 2.66, matPipe);
  makeBox(0.04, 0.04, 1.15, 0.88, 3.10, 3.20, matPipe);
  makeBox(0.04, 1.60, 0.04, 0.88, 0.10, 4.42, matPipe);
  makeBox(0.04, 0.04, 1.25, 0.88, 0.92, 3.80, matPipe);

  // =========================================================================
  // 4. BLACK IRON DIVIDING HANDRAIL (Between UP & DOWN flights at z = 3.52)
  // =========================================================================
  // Vertical newel posts at bottom-left, edge of downward pit, and top
  makeBox(0.035, 1.02, 0.035, -2.52, 0.51, 3.52, matIron);
  makeBox(0.035, 1.02, 0.035, -1.20, 0.51, 3.52, matIron);
  makeBox(0.035, 1.02, 0.035, -0.40, 2.10, 3.52, matIron);

  // Sloped handrail ascending along the left UP flight (x = -2.52..-0.40, y = 1.02..2.62)
  const upRailLen = Math.hypot(2.12, 1.60);
  const upRail = makeBox(upRailLen, 0.038, 0.045, -1.46, 1.82, 3.52, matIron);
  upRail.rotation.z = Math.atan2(1.60, 2.12);

  // Balusters under sloped UP handrail
  for (let i = 1; i <= 7; i++) {
    const t = i / 8;
    const bx = -2.52 + t * 2.12;
    const baseH = t * 1.44;
    makeBox(0.016, 1.00, 0.016, bx, baseH + 0.50, 3.52, matIron);
  }

  // Horizontal handrail across downward opening (x = -2.52..-1.20, y = 0.96) + balusters
  makeBox(1.36, 0.038, 0.045, -1.86, 0.96, 3.52, matIron);
  for (let bx = -2.35; bx <= -1.35; bx += 0.25) {
    makeBox(0.016, 0.96, 0.016, bx, 0.48, 3.52, matIron);
  }

  // Sloped handrail descending on the right DOWN flight (x = -1.20..+0.60, y = 0.96..-0.35)
  const dnRailLen = Math.hypot(1.80, 1.31);
  const dnRail = makeBox(dnRailLen, 0.036, 0.04, -0.30, 0.30, 3.52, matIron);
  dnRail.rotation.z = -Math.atan2(1.31, 1.80);

  scene.add(group);
  return { group };
}
