import * as THREE from 'three';
import {
  createPlaidCurtainTexture,
  createTeluguCalendarTexture,
  createNewspaperTexture,
  createDeityTileTexture,
  createDoorWoodTexture,
  createSoftSmudgeTexture
} from './textures.js';

export function buildFixtures(scene) {
  const group = new THREE.Group();

  const matMaroon = new THREE.MeshStandardMaterial({ map: createDoorWoodTexture('#58252b', true), roughness: 0.74 });
  const matDarkWood = new THREE.MeshStandardMaterial({ map: createDoorWoodTexture('#331c13', false), roughness: 0.65 });
  const matFan = new THREE.MeshStandardMaterial({ color: 0x1b1918, roughness: 0.62, metalness: 0.36, envMapIntensity: 0.30 });
  const matIron = new THREE.MeshStandardMaterial({ color: 0x1d1c1b, roughness: 0.55, metalness: 0.65 });
  const matFrostedShade = new THREE.MeshStandardMaterial({
    color: 0xe6dfd0,
    emissive: 0xffe4b5,
    emissiveIntensity: 0.12,
    roughness: 0.4
  });
  const matSwitchPlate = new THREE.MeshStandardMaterial({ color: 0xc9c3b6, roughness: 0.65 });
  const matSwitchGrime = new THREE.MeshStandardMaterial({
    map: createSoftSmudgeTexture(),
    transparent: true,
    depthWrite: false,
    roughness: 0.95
  });
  const matGlass = new THREE.MeshPhysicalMaterial({
    color: 0xd8e2e6,
    transparent: true,
    opacity: 0.21,
    roughness: 0.32,
    depthWrite: false
  });

  // =========================================================================
  // 1. BUILT-IN MAROON SHOWCASE CUPBOARD (Dining North Wall, x=1.55..2.85)
  // =========================================================================
  const cup = new THREE.Group();
  cup.position.set(2.20, 0, -1.11);

  const matCabinetBack = new THREE.MeshStandardMaterial({ map: createDoorWoodTexture('#88765b', true), roughness: 0.9 });
  // Outer frame & interior backing
  const addPart = (w, h, d, x, y, z, mat) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    cup.add(m);
    return m;
  };

  addPart(1.30, 2.20, 0.03, 0, 1.10, -0.104, matCabinetBack); // Back
  addPart(0.04, 2.20, 0.36, -0.63, 1.10, 0, matDarkWood); // Left jamb
  addPart(0.04, 2.20, 0.36, 0.63, 1.10, 0, matDarkWood); // Right jamb
  addPart(0.10, 2.20, 0.36, 0, 1.10, 0, matMaroon); // Center maroon strip (Image 5)
  addPart(1.30, 0.04, 0.36, 0, 2.18, 0, matDarkWood); // Top
  addPart(1.26, 0.04, 0.35, 0, 0.72, 0, matDarkWood); // Mid divider

  // Left bay shelves (x = -0.33)
  for (const sy of [1.05, 1.42, 1.80]) {
    addPart(0.54, 0.025, 0.32, -0.33, sy, -0.01, matDarkWood);
  }
  // Right bay shelves (x = +0.33)
  for (const sy of [1.16, 1.66]) {
    addPart(0.54, 0.025, 0.32, 0.33, sy, -0.01, matDarkWood);
  }
  // Tiny double deity picture sticker on right bay back wall (Image 5)
  const sticker = new THREE.Mesh(
    new THREE.PlaneGeometry(0.11, 0.08),
    new THREE.MeshStandardMaterial({ map: createDeityTileTexture(0), roughness: 0.6 })
  );
  sticker.position.set(0.32, 1.38, -0.087);
  cup.add(sticker);

  // Lower 4 solid maroon doors + dark round knobs
  const lowerDoors = [-0.47, -0.19, 0.19, 0.47];
  lowerDoors.forEach((dx, idx) => {
    addPart(0.25, 0.66, 0.025, dx, 0.35, 0.17, matMaroon);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), matIron);
    knob.position.set(dx + (idx % 2 === 0 ? 0.08 : -0.08), 0.44, 0.195);
    cup.add(knob);
  });

  // Upper Left Glass Door (swung wide open ~96 deg outward)
  const leftDoorPivot = new THREE.Group();
  leftDoorPivot.position.set(-0.60, 0.74, 0.17);
  leftDoorPivot.rotation.y = -1.68;
  const makeGlassDoorLeaf = (frameMat, width, height, withNewspaper = false) => {
    const leaf = new THREE.Group();
    const mk = (w, h, d, x, y, z, m) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
      mesh.position.set(x, y, z);
      mesh.castShadow = !m.transparent;
      leaf.add(mesh);
    };
    mk(0.045, height, 0.03, 0.0225, height / 2, 0, frameMat);
    mk(0.045, height, 0.03, width - 0.0225, height / 2, 0, frameMat);
    mk(width, 0.045, 0.03, width / 2, 0.0225, 0, frameMat);
    mk(width, 0.045, 0.03, width / 2, height - 0.0225, 0, frameMat);
    mk(width - 0.08, height - 0.08, 0.008, width / 2, height / 2, 0, matGlass);
    if (withNewspaper) {
      const newsMat = new THREE.MeshStandardMaterial({
        map: createNewspaperTexture(),
        roughness: 0.9,
        side: THREE.DoubleSide
      });
      const news = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.10, (height - 0.10) * 0.46), newsMat);
      news.position.set(width / 2, (height - 0.10) * 0.27, 0.008);
      leaf.add(news);
    }
    return leaf;
  };
  leftDoorPivot.add(makeGlassDoorLeaf(matMaroon, 0.54, 1.42, false));
  cup.add(leftDoorPivot);

  // Upper Right Glass Door (swung wide open ~82 deg, WITH BROWN NEWSPAPER, Images 1,2,4,5)
  const rightDoorPivot = new THREE.Group();
  rightDoorPivot.position.set(0.60, 0.74, 0.17);
  rightDoorPivot.rotation.y = 1.42;
  const rightLeaf = makeGlassDoorLeaf(matDarkWood, 0.54, 1.42, true);
  // Mirror X so hinges at origin go toward -X when closed, so outward +X rotation points into room
  rightLeaf.scale.x = -1;
  rightDoorPivot.add(rightLeaf);
  cup.add(rightDoorPivot);

  group.add(cup);

  // =========================================================================
  // 2. CEILING FANS (Living Room + Dining Room)
  // =========================================================================
  function createCeilingFan(x, z, scale = 1) {
    const fan = new THREE.Group();
    fan.position.set(x, 3.00, z);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.06, 16), matFan);
    canopy.position.y = -0.03;
    fan.add(canopy);
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.34, 10), matFan);
    rod.position.y = -0.20;
    fan.add(rod);
    const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * scale, 0.10 * scale, 0.08, 20), matFan);
    motor.position.y = -0.39;
    motor.castShadow = true;
    fan.add(motor);
    for (let i = 0; i < 3; i++) {
      const bladePivot = new THREE.Group();
      bladePivot.position.y = -0.39;
      bladePivot.rotation.y = (i * Math.PI * 2) / 3 + 0.4;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56 * scale, 0.01, 0.12 * scale), matFan);
      blade.position.x = 0.36 * scale;
      blade.rotation.x = 0.12;
      blade.castShadow = true;
      bladePivot.add(blade);
      fan.add(bladePivot);
    }
    group.add(fan);
  }
  createCeilingFan(-0.60, 0.15, 1.05); // Living Room fan
  createCeilingFan(3.05, 0.40, 0.88);  // Dining Room fan

  // =========================================================================
  // 3. VINTAGE WALL SCONCES & DOORBELL CHIME
  // =========================================================================
  const sconceGlassMats = [];
  function createWallSconce(x, y, z, rotY = 0) {
    const s = new THREE.Group();
    s.position.set(x, y, z);
    s.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.025, 12), matIron);
    base.rotation.x = Math.PI / 2;
    s.add(base);
    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.01, 8, 12, Math.PI), matIron);
    arm.position.set(0, -0.02, 0.06);
    arm.rotation.y = Math.PI / 2;
    s.add(arm);
    const shadeMat = matFrostedShade.clone();
    sconceGlassMats.push(shadeMat);
    const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.038, 0.11, 14, 1, false), shadeMat);
    shade.position.set(0, 0.05, 0.12);
    shade.castShadow = true;
    s.add(shade);
    group.add(s);
  }
  createWallSconce(-0.65, 2.22, -2.10, 0);          // Living yellow wall (Image 3)
  createWallSconce(3.78, 2.24, -1.01, 0);           // Dining north wall (Image 1,2,4)
  createWallSconce(2.55, 2.22, 1.94, Math.PI);      // Dining south wall (Image 4)

  // Doorbell chime box above cusped arch (Image 2 & 3)
  const chime = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.16, 0.05), matSwitchPlate);
  chime.position.set(0.40, 2.48, -2.09);
  group.add(chime);
  const chimeStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.13, 0.052),
    new THREE.MeshStandardMaterial({ color: 0xb83824, roughness: 0.7 })
  );
  chimeStripe.position.set(0.415, 2.48, -2.09);
  group.add(chimeStripe);

  // =========================================================================
  // 4. TUBE LIGHT FIXTURES
  // =========================================================================
  function createTubeLight(x, y, z, rotY = 0) {
    const t = new THREE.Group();
    t.position.set(x, y, z);
    t.rotation.y = rotY;
    const housing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.04, 0.05), matSwitchPlate);
    t.add(housing);
    const bulb = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 1.14, 10),
      new THREE.MeshStandardMaterial({ color: 0xdedbd2, emissive: 0x2a2926, roughness: 0.3 })
    );
    bulb.rotation.z = Math.PI / 2;
    bulb.position.z = 0.025;
    t.add(bulb);
    group.add(t);
  }
  createTubeLight(-2.57, 2.66, -0.75, Math.PI / 2); // Living Room West Wall (Image 3)
  createTubeLight(4.36, 2.48, 0.40, -Math.PI / 2);  // Dining Room above pelmet (Image 4)

  // =========================================================================
  // 5. PELMET, BLUE PLAID CURTAINS & TELUGU WALL CALENDAR (Dining Window)
  // =========================================================================
  const pelmet = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2.04), matDarkWood);
  pelmet.position.set(4.33, 2.22, 0.40);
  pelmet.castShadow = true;
  group.add(pelmet);

  const curtainMat = new THREE.MeshStandardMaterial({
    map: createPlaidCurtainTexture(),
    roughness: 0.88,
    side: THREE.DoubleSide
  });

  function createCurtainPanel(zPos, width) {
    const geo = new THREE.PlaneGeometry(width, 2.05, 14, 8);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      // Natural vertical pleats + slight inward sway toward bottom
      const wave = Math.sin(px * 49 + (1.025 - py) * 0.9) * 0.024;
      pos.setZ(i, wave - (1.025 - py) * 0.015);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, curtainMat);
    mesh.rotation.y = -Math.PI / 2;
    mesh.position.set(4.30, 1.12, zPos);
    mesh.castShadow = true;
    group.add(mesh);
  }
  // Exact curtain bunching from Image 4: left bay panel & right edge panel, clear of calendar
  createCurtainPanel(0.22, 0.43);
  createCurtainPanel(1.16, 0.29);

  // Telugu Temple Wall Calendar hanging over center mullion (Image 4)
  const calMat = new THREE.MeshStandardMaterial({
    map: createTeluguCalendarTexture(),
    roughness: 0.65,
    side: THREE.DoubleSide
  });
  const calendar = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.52), calMat);
  calendar.rotation.y = -Math.PI / 2;
  calendar.position.set(4.26, 1.72, 0.42);
  calendar.castShadow = true;
  group.add(calendar);

  // =========================================================================
  // 6. SWITCHBOARDS, SOCKETS & DRAPED WIRES
  // =========================================================================
  function addSwitchboard(x, y, z, w, h, rotY = 0, dirty = false) {
    const sb = new THREE.Group();
    sb.position.set(x, y, z);
    sb.rotation.y = rotY;
    if (dirty) {
      const smudge = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.16, h + 0.16), matSwitchGrime);
      smudge.position.z = 0.002;
      sb.add(smudge);
    }
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.025), matSwitchPlate);
    box.position.z = 0.012;
    sb.add(box);
    const count = Math.max(1, Math.round(w / 0.045));
    for (let i = 0; i < count; i++) {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.032, 0.012), matSwitchPlate);
      sw.position.set(-w / 2 + 0.025 + i * 0.04, 0, 0.026);
      sb.add(sw);
    }
    group.add(sb);
  }

  // Exterior corridor switchbox between narrow vent and Main Door (Image 1)
  addSwitchboard(-2.78, 1.16, 1.03, 0.10, 0.10, -Math.PI / 2, true);
  // Living Room East Arch South Pier (Image 2 bottom-right)
  addSwitchboard(1.20, 0.85, 2.02, 0.12, 0.10, -Math.PI / 2, true);
  addSwitchboard(1.20, 0.60, 1.98, 0.18, 0.08, -Math.PI / 2, true);
  // Living Room Yellow Wall sockets (Image 3)
  addSwitchboard(-1.95, 0.56, -2.10, 0.16, 0.08, 0, true);
  addSwitchboard(-0.58, 1.12, -2.10, 0.12, 0.08, 0, true);
  // Living Room West Wall switchboard (Image 2 left edge)
  addSwitchboard(-2.59, 1.12, -1.65, 0.14, 0.08, Math.PI / 2, true);
  // Dining South Wall switchboard left of Kitchen doorway (Image 4)
  addSwitchboard(2.45, 1.18, 1.94, 0.18, 0.08, Math.PI, true);
  // Rear Passage dirty switchboards (Image 7)
  addSwitchboard(0.68, 1.18, -3.63, 0.08, 0.08, 0, true);
  addSwitchboard(0.80, 1.18, -3.63, 0.10, 0.08, 0, true);

  // Draped black electrical cable from Dining switchboard over Kitchen doorframe (Image 4)
  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(2.45, 1.18, 1.93),
    new THREE.Vector3(2.74, 1.72, 1.93),
    new THREE.Vector3(3.04, 2.12, 1.93),
    new THREE.Vector3(3.03, 1.35, 1.92),
    new THREE.Vector3(2.96, 0.45, 1.91),
    new THREE.Vector3(2.85, 0.02, 1.90)
  ]);
  const wireMesh = new THREE.Mesh(
    new THREE.TubeGeometry(wireCurve, 32, 0.0035, 6, false),
    matIron
  );
  group.add(wireMesh);

  // Hanging wire loop on Living Room Arch South Pier socket (Image 2)
  const loopCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.18, 0.85, 2.02),
    new THREE.Vector3(1.16, 0.48, 2.08),
    new THREE.Vector3(1.18, 0.84, 1.99)
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(loopCurve, 18, 0.0035, 6, false), matIron));

  // =========================================================================
  // 7. POOJA ROOM FIXTURES (Image 6)
  // =========================================================================
  // 4 Hindu deity tiles centered cleanly on Pooja back wall (x = 2.735, y = 1.48)
  for (let i = 0; i < 4; i++) {
    const dt = new THREE.Mesh(
      new THREE.PlaneGeometry(0.175, 0.175),
      new THREE.MeshStandardMaterial({ map: createDeityTileTexture(i), roughness: 0.45 })
    );
    dt.rotation.y = -Math.PI / 2;
    dt.position.set(2.735, 1.48, -2.01 + i * 0.20);
    group.add(dt);
  }
  // Circular wall fixture above deity tiles
  const poojaBulbBase = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.04, 14), matSwitchPlate);
  poojaBulbBase.rotation.z = Math.PI / 2;
  poojaBulbBase.position.set(2.72, 2.16, -1.71);
  group.add(poojaBulbBase);
  // Built-in stone/granite pooja shelf
  const poojaShelf = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.04, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x4b4844, roughness: 0.7 })
  );
  poojaShelf.position.set(2.57, 0.65, -1.71);
  poojaShelf.castShadow = true;
  group.add(poojaShelf);
  // Metal S-hooks near top corners of Pooja doorway
  for (const hz of [-2.02, -1.32]) {
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.015, 0.004, 6, 10, Math.PI * 1.4), matIron);
    hook.position.set(1.26, 2.06, hz);
    group.add(hook);
  }

  scene.add(group);
  return { group, sconceGlassMats };
}
