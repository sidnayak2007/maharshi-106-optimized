import * as THREE from 'three';
import {
  createCreamWallTexture,
  createMustardWallTexture,
  createDustyTileFloorTexture,
  createGraniteSkirtingTexture,
  createStainedGlassTexture,
  createEntryPlasterTexture,
  createDiningGlassTexture,
  createPoojaTilesTexture,
  createDoorWoodTexture,
  createDoor106PlaqueTexture,
  createPlasterBumpMap,
  createTileBumpMap,
  createConcreteBumpMap
} from './textures.js';
import { buildKitchen } from './kitchen.js';
import { buildWashroom } from './washroom.js';
import { buildMasterBedroom } from './bedroom.js';
import { buildGuestBedroom } from './bedroom2.js';
import { buildMasterWashroom } from './washroom2.js';
import { buildExteriorGate } from './gate.js';
import { buildAtriumCorridor } from './corridor.js';
import { buildStaircase } from './staircase.js';
import { buildParkingLot } from './parking.js';
import { createFloorOcclusion, setFloorOcclusionUV } from './floor-occlusion.js';

export function buildArchitecture(scene) {
  const group = new THREE.Group();
  const colliders = [];

  const addCollider = (minX, maxX, minZ, maxZ, layer = 'upper') => {
    colliders.push({ minX, maxX, minZ, maxZ, layer });
  };

  // Shared materials
  const creamPlainTex = createCreamWallTexture('plain');
  const creamWestTex = createCreamWallTexture('livingWest');
  const mustardPlainTex = createMustardWallTexture('plain');
  const mustardLivingTex = createMustardWallTexture('livingBack');
  const mainFloorTex = createDustyTileFloorTexture('main', 7, 7);
  const corridorFloorTex = createDustyTileFloorTexture('corridor', 3, 2);
  const passageFloorTex = createDustyTileFloorTexture('passage', 2, 2);
  const skirtingTex = createGraniteSkirtingTexture();
  const poojaTileTex = createPoojaTilesTexture(4, 6);
  const stainedGlassTex = createStainedGlassTexture();
  const darkWoodTex = createDoorWoodTexture('#452719', true);
  const greyDoorTex = createDoorWoodTexture('#7c756c', true);
  const plaqueTex = createDoor106PlaqueTexture();

  const plasterBump = createPlasterBumpMap(2, 2);
  const mainFloorBump = createTileBumpMap(7, 7, 2);
  const poojaTileBump = createTileBumpMap(4, 6, 2);
  const concreteBump = createConcreteBumpMap(3, 2);

  const matCream = new THREE.MeshStandardMaterial({ map: creamPlainTex, bumpMap: plasterBump, bumpScale: 0.005, roughness: 0.90, envMapIntensity: 0.28 });
  const matCreamWest = new THREE.MeshStandardMaterial({ map: creamWestTex, bumpMap: plasterBump, bumpScale: 0.005, roughness: 0.92, envMapIntensity: 0.25 });
  const matMustard = new THREE.MeshStandardMaterial({ map: mustardPlainTex, bumpMap: plasterBump, bumpScale: 0.005, roughness: 0.88, envMapIntensity: 0.30 });
  const matMustardLiving = new THREE.MeshStandardMaterial({ map: mustardLivingTex, bumpMap: plasterBump, bumpScale: 0.005, roughness: 0.90, envMapIntensity: 0.28 });
  const matEntryPlaster = new THREE.MeshStandardMaterial({
    map: createEntryPlasterTexture(),
    bumpMap: plasterBump,
    bumpScale: 0.008,
    roughness: 0.96,
    envMapIntensity: 0.24
  });
  const matCorridorWall = new THREE.MeshStandardMaterial({ color: 0x76746e, bumpMap: plasterBump, bumpScale: 0.006, roughness: 0.94, envMapIntensity: 0.25 });
  const matCeiling = new THREE.MeshStandardMaterial({ color: 0xd8d3c8, bumpMap: plasterBump, bumpScale: 0.004, roughness: 0.92, envMapIntensity: 0.22 });
  const matSkirting = new THREE.MeshStandardMaterial({ map: skirtingTex, roughness: 0.36, metalness: 0.06, envMapIntensity: 0.75 });
  const matMainFloor = new THREE.MeshStandardMaterial({ map: mainFloorTex, bumpMap: mainFloorBump, bumpScale: 0.004, roughness: 0.56, envMapIntensity: 0.42 });
  const matCorridorFloor = new THREE.MeshStandardMaterial({ map: corridorFloorTex, bumpMap: concreteBump, bumpScale: 0.008, roughness: 0.62, envMapIntensity: 0.48 });
  const matPassageFloor = new THREE.MeshStandardMaterial({ map: passageFloorTex, bumpMap: concreteBump, bumpScale: 0.006, roughness: 0.64, envMapIntensity: 0.45 });
  const matPoojaTile = new THREE.MeshStandardMaterial({ map: poojaTileTex, bumpMap: poojaTileBump, bumpScale: 0.007, roughness: 0.22, envMapIntensity: 0.95 });
  const matDarkWood = new THREE.MeshStandardMaterial({ map: darkWoodTex, roughness: 0.58, envMapIntensity: 0.55 });
  const matGreyDoor = new THREE.MeshStandardMaterial({ map: greyDoorTex, roughness: 0.74, envMapIntensity: 0.40 });
  const matShutterWood = new THREE.MeshStandardMaterial({ map: createDoorWoodTexture('#9e907e', true), roughness: 0.78, envMapIntensity: 0.35 });
  const matPurpleTrim = new THREE.MeshStandardMaterial({ color: 0x9b8db0, bumpMap: plasterBump, bumpScale: 0.004, roughness: 0.85 });
  const matIron = new THREE.MeshStandardMaterial({ color: 0x1e1d1c, roughness: 0.46, metalness: 0.72, envMapIntensity: 0.9 });
  const matWhiteGrille = new THREE.MeshStandardMaterial({ color: 0xc9c6bc, roughness: 0.48, metalness: 0.30, envMapIntensity: 0.65 });
  const matYellowFrame = new THREE.MeshStandardMaterial({ color: 0xc7922c, roughness: 0.56, envMapIntensity: 0.5 });
  const matFrostedGlass = new THREE.MeshPhysicalMaterial({
    color: 0xdce4e8,
    emissive: 0x454f54,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    transparent: true,
    opacity: 0.72
  });
  const matStainedGlass = new THREE.MeshStandardMaterial({
    map: stainedGlassTex,
    emissiveMap: stainedGlassTex,
    emissive: new THREE.Color(0xffdbc0),
    emissiveIntensity: 0.38,
    roughness: 0.27
  });

  // Helper to place box wall/slab + optional collider
  function makeBox(w, h, d, x, y, z, mat, { cast = true, receive = true, collide = false } = {}) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    group.add(mesh);
    if (collide) {
      addCollider(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
    }
    return mesh;
  }

  function addSkirting(w, d, x, z, h = 0.11) {
    makeBox(w, h, d, x, h / 2, z, matSkirting, { cast: false, receive: true });
  }

  // =========================================================================
  // 1. FLOORS & CEILINGS
  // =========================================================================
  const floorOcclusion = createFloorOcclusion();
  const shadedTile = matMainFloor.clone();
  shadedTile.aoMap = floorOcclusion;
  const shadedStone = matPassageFloor.clone();
  shadedStone.aoMap = floorOcclusion;
  const rooms = [
    [3.90, 4.55, -0.65, 0.075, shadedTile],
    [3.10, 3.05, 2.85, 0.425, shadedTile],
    [1.44, 0.90, 2.02, -1.71, shadedStone],
    [1.57, 1.50, 0.335, -2.95, shadedStone]
  ];
  for (const [width, depth, x, z, material] of rooms) {
    const floor = makeBox(width, 0.08, depth, x, -0.04, z, material, { cast: false });
    setFloorOcclusionUV(floor);
  }
  // Exterior Corridor floor on West side (-4.70..-2.60, -1.15..2.40)
  makeBox(2.10, 0.08, 3.55, -3.65, -0.04, 0.625, matCorridorFloor, { cast: false, receive: true });

  // Ceilings
  makeBox(3.90, 0.10, 4.55, -0.65, 3.05, 0.075, matCeiling, { cast: false, receive: true });
  makeBox(3.10, 0.10, 3.05, 2.85, 3.05, 0.425, matCeiling, { cast: false, receive: true });
  makeBox(1.44, 0.10, 0.90, 2.02, 2.80, -1.71, matCeiling, { cast: false, receive: true });
  makeBox(1.57, 0.10, 1.50, 0.335, 2.90, -2.95, matCeiling, { cast: false, receive: true });
  makeBox(2.10, 0.10, 3.55, -3.65, 2.98, 0.625, matCorridorWall, { cast: false, receive: true });

  // Living Room ceiling cove molding
  makeBox(3.90, 0.08, 0.08, -0.65, 2.96, -2.16, matCeiling, { cast: false });
  makeBox(3.90, 0.08, 0.08, -0.65, 2.96, 2.31, matCeiling, { cast: false });
  makeBox(0.08, 0.08, 4.55, -2.56, 2.96, 0.075, matCeiling, { cast: false });

  // =========================================================================
  // 2. LIVING ROOM SOUTH WALL (z = +2.35) — Solid wall closing South end
  // =========================================================================
  makeBox(3.90, 3.00, 0.18, -0.65, 1.50, 2.44, matCream, { collide: true });
  addSkirting(3.90, 0.02, -0.65, 2.34);

  // =========================================================================
  // 3. NORTH YELLOW WALL (z = -2.20) WITH CUSPED PASSAGE ARCH (Image 3 & 7)
  // =========================================================================
  // Build as extruded 2D profile spanning x = -2.60 to +1.30 (width 3.90, height 3.00)
  // Cusped arch cutout: x = -0.25 to +0.85 (width 1.10), height up to 2.18 with stepped cusps
  const yellowShape = new THREE.Shape();
  yellowShape.moveTo(-2.60, 0);
  yellowShape.lineTo(-0.25, 0);
  yellowShape.lineTo(-0.25, 1.82);
  // Stepped Moorish/cusped arch curve (Image 7)
  yellowShape.absarc(-0.08, 1.82, 0.17, Math.PI, Math.PI * 0.5, true);
  yellowShape.lineTo(-0.04, 2.06);
  yellowShape.lineTo(0.02, 2.06);
  yellowShape.lineTo(0.06, 2.15);
  yellowShape.lineTo(0.54, 2.15);
  yellowShape.lineTo(0.58, 2.06);
  yellowShape.lineTo(0.64, 2.06);
  yellowShape.absarc(0.68, 1.82, 0.17, Math.PI * 0.5, 0, true);
  yellowShape.lineTo(0.85, 0);
  yellowShape.lineTo(1.30, 0);
  yellowShape.lineTo(1.30, 3.00);
  yellowShape.lineTo(-2.60, 3.00);
  yellowShape.closePath();

  const yellowExtrude = new THREE.ExtrudeGeometry(yellowShape, { depth: 0.18, bevelEnabled: false });
  // Normalize UVs across x=[-2.6..1.3], y=[0..3] so sofa soot stains map accurately
  const yPos = yellowExtrude.attributes.position;
  const yUv = yellowExtrude.attributes.uv;
  for (let i = 0; i < yPos.count; i++) {
    const px = yPos.getX(i);
    const py = yPos.getY(i);
    yUv.setXY(i, (px + 2.60) / 3.90, py / 3.00);
  }
  const yellowWallMesh = new THREE.Mesh(yellowExtrude, matMustardLiving);
  yellowWallMesh.position.set(0, 0, -2.29);
  yellowWallMesh.castShadow = true;
  yellowWallMesh.receiveShadow = true;
  group.add(yellowWallMesh);

  // Colliders for North Yellow Wall on either side of cusped arch
  addCollider(-2.60, -0.25, -2.29, -2.11);
  addCollider(0.85, 1.30, -2.29, -2.11);

  // Horizontal upper cornice ledge across yellow wall (Image 3)
  makeBox(3.90, 0.14, 0.06, -0.65, 2.86, -2.08, matMustard, { cast: true });
  // Skirting along yellow wall left & right of arch
  addSkirting(2.35, 0.02, -1.425, -2.10);
  addSkirting(0.45, 0.02, 1.075, -2.10);

  // Purple/lilac seamless extruded arch trim inside cusped opening (Image 7)
  const trimOuter = new THREE.Shape();
  trimOuter.moveTo(-0.25, 0);
  trimOuter.lineTo(-0.25, 1.82);
  trimOuter.absarc(-0.08, 1.82, 0.17, Math.PI, Math.PI * 0.5, true);
  trimOuter.lineTo(-0.04, 2.06);
  trimOuter.lineTo(0.02, 2.06);
  trimOuter.lineTo(0.06, 2.15);
  trimOuter.lineTo(0.54, 2.15);
  trimOuter.lineTo(0.58, 2.06);
  trimOuter.lineTo(0.64, 2.06);
  trimOuter.absarc(0.68, 1.82, 0.17, Math.PI * 0.5, 0, true);
  trimOuter.lineTo(0.85, 0);
  trimOuter.lineTo(0.81, 0);
  trimOuter.lineTo(0.81, 1.80);
  trimOuter.absarc(0.66, 1.80, 0.14, 0, Math.PI * 0.5, false);
  trimOuter.lineTo(0.56, 2.02);
  trimOuter.lineTo(0.52, 2.11);
  trimOuter.lineTo(0.08, 2.11);
  trimOuter.lineTo(0.04, 2.02);
  trimOuter.lineTo(-0.06, 2.02);
  trimOuter.absarc(-0.06, 1.80, 0.14, Math.PI * 0.5, Math.PI, false);
  trimOuter.lineTo(-0.21, 0);
  trimOuter.closePath();

  const trimMesh = new THREE.Mesh(
    new THREE.ExtrudeGeometry(trimOuter, { depth: 0.19, bevelEnabled: false }),
    matPurpleTrim
  );
  trimMesh.position.set(0, 0, -2.295);
  group.add(trimMesh);

  // =========================================================================
  // 4. EAST WALL OF LIVING ROOM (x = +1.30) — Pooja Doorway + Semicircular Arch
  // =========================================================================
  // Runs along Z from -2.20 to +2.35 (length 4.55).
  // Cutouts:
  //   Pooja Doorway: z = -2.06 to -1.28 (width 0.78), height 2.15
  //   Large Semicircular Arch: z = -0.45 to +1.85 (width 2.30, r = 1.15), springing y = 1.35, apex y = 2.50
  const eastShape = new THREE.Shape();
  eastShape.moveTo(-2.20, 0);
  eastShape.lineTo(-2.06, 0);
  eastShape.lineTo(-2.06, 2.15);
  eastShape.lineTo(-1.28, 2.15);
  eastShape.lineTo(-1.28, 0);
  eastShape.lineTo(-0.45, 0);
  eastShape.lineTo(-0.45, 1.35);
  // Semicircular arch centered at z = +0.70, y = 1.35, radius = 1.15
  eastShape.absarc(0.70, 1.35, 1.15, Math.PI, 0, true);
  eastShape.lineTo(1.85, 0);
  eastShape.lineTo(2.35, 0);
  eastShape.lineTo(2.35, 3.00);
  eastShape.lineTo(-2.20, 3.00);
  eastShape.closePath();

  const eastExtrude = new THREE.ExtrudeGeometry(eastShape, {
    depth: 0.18,
    bevelEnabled: false,
    curveSegments: 36
  });
  const ePos = eastExtrude.attributes.position;
  const eUv = eastExtrude.attributes.uv;
  for (let i = 0; i < ePos.count; i++) {
    eUv.setXY(i, (ePos.getX(i) + 2.20) / 4.55, ePos.getY(i) / 3.00);
  }
  const eastWallMesh = new THREE.Mesh(eastExtrude, matCream);
  eastWallMesh.rotation.y = -Math.PI / 2;
  eastWallMesh.position.set(1.39, 0, 0);
  eastWallMesh.castShadow = true;
  eastWallMesh.receiveShadow = true;
  group.add(eastWallMesh);

  // Colliders for East wall piers (Pooja doorway and big Arch stay open)
  addCollider(1.21, 1.39, -2.20, -2.06);
  addCollider(1.21, 1.39, -1.28, -0.45);
  addCollider(1.21, 1.39, 1.85, 2.35);

  // Skirting on East wall piers
  addSkirting(0.02, 0.14, 1.20, -2.13);
  addSkirting(0.02, 0.83, 1.20, -0.865);
  addSkirting(0.02, 0.50, 1.20, 2.10);

  // Dining-side skirting on Arch piers
  addSkirting(0.02, 0.65, 1.40, -0.775);
  addSkirting(0.02, 0.15, 1.40, 1.90);

  // =========================================================================
  // 5. WEST ENTRANCE WALL (x = -2.60) — Door 106, Stained Glass Arch, Grilled Vent
  // =========================================================================
  // Spans z = -2.20 to +2.35 (4.55m), facing East (+X) directly toward Semicircular Arch!
  // Cutouts:
  //   Narrow Grilled Window: z = +0.45 to +0.95 (w=0.50), y = 0.08 to 2.05
  //   Main Door 106: z = +1.10 to +2.05 (w=0.95), y = 0 to 2.05 + arch to y=2.525 (r=0.475)
  const westShape = new THREE.Shape();
  westShape.moveTo(-2.20, 0);
  westShape.lineTo(1.10, 0);
  westShape.lineTo(1.10, 2.05);
  westShape.absarc(1.575, 2.05, 0.475, Math.PI, 0, true);
  westShape.lineTo(2.05, 0);
  westShape.lineTo(2.35, 0);
  westShape.lineTo(2.35, 3.00);
  westShape.lineTo(-2.20, 3.00);
  westShape.closePath();

  const ventHole = new THREE.Path();
  ventHole.moveTo(0.45, 0.08);
  ventHole.lineTo(0.45, 2.05);
  ventHole.lineTo(0.95, 2.05);
  ventHole.lineTo(0.95, 0.08);
  ventHole.closePath();
  westShape.holes.push(ventHole);

  const westExtrude = new THREE.ExtrudeGeometry(westShape, {
    depth: 0.18,
    bevelEnabled: false,
    curveSegments: 24
  });
  const wPos = westExtrude.attributes.position;
  const wUv = westExtrude.attributes.uv;
  for (let i = 0; i < wPos.count; i++) {
    wUv.setXY(i, (wPos.getX(i) + 2.20) / 4.55, wPos.getY(i) / 3.00);
  }
  // Local +Z faces the corridor after the wall is rotated into place.
  const normals = westExtrude.attributes.normal;
  westExtrude.clearGroups();
  let start = 0;
  let materialIndex = normals.getZ(0) > 0.99 ? 1 : 0;
  for (let i = 3; i < normals.count; i += 3) {
    const nextIndex = normals.getZ(i) > 0.99 ? 1 : 0;
    if (materialIndex === nextIndex) continue;
    westExtrude.addGroup(start, i - start, materialIndex);
    start = i;
    materialIndex = nextIndex;
  }
  westExtrude.addGroup(start, normals.count - start, materialIndex);
  const westWallMesh = new THREE.Mesh(westExtrude, [matCreamWest, matEntryPlaster]);
  westWallMesh.rotation.y = -Math.PI / 2;
  westWallMesh.position.set(-2.60, 0, 0);
  westWallMesh.castShadow = true;
  westWallMesh.receiveShadow = true;
  group.add(westWallMesh);

  addCollider(-2.78, -2.60, -2.20, 1.10);
  addCollider(-2.78, -2.60, 2.05, 2.35);
  addSkirting(0.02, 2.65, -2.59, -0.875);
  addSkirting(0.02, 0.30, -2.59, 2.20);

  // Dark wooden frame around Main Door 106 & Stained Glass Transom (Image 1)
  makeBox(0.21, 2.05, 0.06, -2.69, 1.025, 1.13, matDarkWood);
  makeBox(0.21, 2.05, 0.06, -2.69, 1.025, 2.02, matDarkWood);
  makeBox(0.21, 0.06, 0.95, -2.69, 2.05, 1.575, matDarkWood);

  // Stained Glass Semicircular Transom Panel
  const transomGeo = new THREE.CircleGeometry(0.45, 24, 0, Math.PI);
  const transomMesh = new THREE.Mesh(transomGeo, matStainedGlass);
  transomMesh.rotation.y = -Math.PI / 2;
  transomMesh.position.set(-2.69, 2.07, 1.575);
  matStainedGlass.side = THREE.DoubleSide;
  group.add(transomMesh);

  // Dark wood radial mullions across stained glass arch (Image 1)
  for (const ang of [Math.PI * 0.24, Math.PI * 0.5, Math.PI * 0.76]) {
    const mullion = makeBox(0.04, 0.45, 0.035, -2.69, 2.07 + Math.sin(ang) * 0.22, 1.575 + Math.cos(ang) * 0.22, matDarkWood);
    mullion.rotation.x = -(ang - Math.PI / 2);
  }
  const archRim = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 8, 24, Math.PI), matDarkWood);
  archRim.rotation.y = -Math.PI / 2;
  archRim.position.set(-2.69, 2.07, 1.575);
  group.add(archRim);

  // Main Wooden Door Leaf (hinged on South jamb z=2.02, swung INWARD +X into Living Room!)
  const mainDoorPivot = new THREE.Group();
  mainDoorPivot.position.set(-2.60, 0, 2.02);
  mainDoorPivot.rotation.y = -1.52; // Swings -Z leaf INWARD (+X) into Living Room against South wall!
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.02, 0.86), matDarkWood);
  doorLeaf.position.set(0, 1.01, -0.43);
  doorLeaf.castShadow = true;
  doorLeaf.receiveShadow = true;
  mainDoorPivot.add(doorLeaf);

  // Black metal D-handle & Aldrop sliding bolt on exterior-turned-North face (-X local -> faces -Z into room, Image 1 & 2)
  const handleBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, 0.025), matIron);
  handleBar.position.set(-0.042, 1.04, -0.76);
  mainDoorPivot.add(handleBar);
  const boltBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.022, 0.16), matIron);
  boltBar.position.set(-0.034, 0.92, -0.76);
  mainDoorPivot.add(boltBar);
  const innerHandle = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.15, 0.022), matIron);
  innerHandle.position.set(0.038, 1.04, -0.76);
  mainDoorPivot.add(innerHandle);

  // Maharshi Door 106 plaque on exterior face of door & exterior wall lintel
  const plaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.14, 0.28),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.5, metalness: 0.35 })
  );
  plaqueMesh.position.set(-0.028, 1.56, -0.43);
  mainDoorPivot.add(plaqueMesh);

  const lintelPlaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.02, 0.14, 0.32),
    new THREE.MeshStandardMaterial({ map: plaqueTex, roughness: 0.45, metalness: 0.4 })
  );
  lintelPlaque.position.set(-2.79, 2.18, 0.70);
  group.add(lintelPlaque);

  group.add(mainDoorPivot);

  // Narrow Grilled Window/Vent to the left of Main Door (z = +0.45..+0.95, Image 1)
  makeBox(0.21, 1.98, 0.04, -2.69, 1.06, 0.47, matCorridorWall);
  makeBox(0.21, 1.98, 0.04, -2.69, 1.06, 0.93, matCorridorWall);
  makeBox(0.21, 0.04, 0.50, -2.69, 0.08, 0.70, matCorridorWall);
  makeBox(0.21, 0.04, 0.50, -2.69, 2.03, 0.70, matCorridorWall);

  // Black wrought-iron vertical bars + arched top motif inside narrow vent (Image 1)
  for (let bz = 0.55; bz <= 0.85; bz += 0.10) {
    makeBox(0.014, 1.94, 0.014, -2.65, 1.05, bz, matIron);
  }
  for (let by = 0.36; by <= 1.86; by += 0.30) {
    makeBox(0.014, 0.014, 0.46, -2.65, by, 0.70, matIron);
  }
  const grilleArch = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.009, 6, 16, Math.PI), matIron);
  grilleArch.rotation.y = -Math.PI / 2;
  grilleArch.position.set(-2.65, 1.65, 0.70);
  group.add(grilleArch);

  // Outward-opening narrow wooden shutter with brass padlock & hanging keys (Image 1)
  const shutterPivot = new THREE.Group();
  shutterPivot.position.set(-2.78, 0.10, 0.47);
  shutterPivot.rotation.y = -1.10; // Swings +Z leaf OUTWARD (-X) into West corridor!
  const shutterLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.92, 0.44), matShutterWood);
  shutterLeaf.position.set(0, 0.96, 0.22);
  shutterLeaf.castShadow = true;
  shutterPivot.add(shutterLeaf);

  // Hasp plate + Brass Padlock + Key hanging cleanly on the corridor-facing side of the open shutter
  const haspPlate = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.03, 0.06), matIron);
  haspPlate.position.set(0.022, 1.12, 0.41);
  shutterPivot.add(haspPlate);

  const padlockBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.022, 0.06, 0.052),
    new THREE.MeshStandardMaterial({ color: 0xc59a3a, metalness: 0.75, roughness: 0.32 })
  );
  padlockBody.position.set(0.038, 1.05, 0.41);
  shutterPivot.add(padlockBody);
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.018, 0.0045, 6, 12, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xb8b8b8, metalness: 0.85, roughness: 0.25 })
  );
  shackle.rotation.y = -Math.PI / 2;
  shackle.position.set(0.038, 1.08, 0.41);
  shutterPivot.add(shackle);
  const keyStem = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.06, 0.01), matIron);
  keyStem.position.set(0.048, 0.99, 0.41);
  keyStem.rotation.x = 0.2;
  shutterPivot.add(keyStem);

  group.add(shutterPivot);

  // =========================================================================
  // 6. DINING ROOM (x = 1.30..4.40, z = -1.10..1.95)
  // =========================================================================
  // North wall (z = -1.10) with recessed pocket for Maroon Cupboard (x = 1.55..2.85)
  makeBox(0.35, 3.00, 0.16, 1.475, 1.50, -1.10, matCream, { collide: true });
  makeBox(1.55, 3.00, 0.16, 3.625, 1.50, -1.10, matCream, { collide: true });
  // Above cupboard header (y = 2.22..3.00)
  makeBox(1.30, 0.78, 0.16, 2.20, 2.61, -1.10, matCream);
  // Cupboard recess back wall at z = -1.30 (cleanly separated from Pooja Room)
  makeBox(1.34, 2.25, 0.06, 2.20, 1.125, -1.30, matCream, { collide: true });
  // Skirting on dining north wall right of cupboard
  addSkirting(1.55, 0.02, 3.625, -1.01);

  // East Yellow Window Wall (x = +4.40, spanning z = -1.10..+1.95)
  // Window opening: z = -0.50 to +1.30 (w=1.80), y = 0.70 to 2.15 (h=1.45)
  makeBox(0.18, 0.70, 3.05, 4.49, 0.35, 0.425, matMustard, { collide: true }); // Below sill
  makeBox(0.18, 0.85, 3.05, 4.49, 2.575, 0.425, matMustard); // Above window
  makeBox(0.18, 1.45, 0.60, 4.49, 1.425, -0.80, matMustard, { collide: true }); // Left of window
  makeBox(0.18, 1.45, 0.65, 4.49, 1.425, 1.625, matMustard, { collide: true }); // Right of window
  addSkirting(0.02, 3.05, 4.39, 0.425);

  // Dark arched iron grilles sit in front of the backlit window panes.
  const diningGlass = createDiningGlassTexture();
  const diningPane = new THREE.MeshStandardMaterial({
    map: diningGlass,
    emissiveMap: diningGlass,
    color: 0x9ba6aa,
    emissive: 0xeaf1f5,
    emissiveIntensity: 1.08,
    roughness: 0.76
  });
  makeBox(0.10, 0.06, 1.84, 4.42, 0.72, 0.40, matYellowFrame);
  makeBox(0.10, 0.06, 1.84, 4.42, 2.12, 0.40, matYellowFrame);
  for (const wz of [-0.48, 0.40, 1.28]) {
    makeBox(0.10, 1.44, 0.06, 4.42, 1.42, wz, matYellowFrame);
  }
  makeBox(0.02, 1.38, 1.74, 4.46, 1.42, 0.40, diningPane, { cast: false });
  for (const centerZ of [-0.04, 0.84]) {
    for (const offset of [-0.24, 0, 0.24]) {
      const top = offset === 0 ? 1.93 : 1.72;
      makeBox(0.012, top - 0.75, 0.012, 4.39, (top + 0.75) / 2, centerZ + offset, matIron);
    }
    for (const gy of [0.86, 0.99, 1.22, 1.49, 1.72, 2.04]) {
      makeBox(0.012, 0.012, 0.81, 4.39, gy, centerZ, matIron);
    }
    const bayArch = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.006, 5, 12, Math.PI), matIron);
    bayArch.rotation.y = Math.PI / 2;
    bayArch.position.set(4.39, 1.72, centerZ);
    bayArch.castShadow = true;
    group.add(bayArch);
  }

  // Dining South Wall (z = +1.95, x = 1.30..4.40) with Kitchen Doorway (x = 3.05..3.90, y = 0..2.10)
  makeBox(1.75, 3.00, 0.18, 2.175, 1.50, 2.04, matCream, { collide: true });
  makeBox(0.50, 3.00, 0.18, 4.15, 1.50, 2.04, matCream, { collide: true });
  makeBox(0.85, 0.90, 0.18, 3.475, 2.55, 2.04, matCream);
  addSkirting(1.75, 0.02, 2.175, 1.94);
  addSkirting(0.50, 0.02, 4.15, 1.94);
  // Kitchen doorway wooden jambs (overlapped cleanly with wall opening to avoid corner seam)
  makeBox(0.05, 2.12, 0.21, 3.075, 1.06, 2.04, matShutterWood);
  makeBox(0.05, 2.12, 0.21, 3.875, 1.06, 2.04, matShutterWood);
  makeBox(0.90, 0.06, 0.21, 3.475, 2.09, 2.04, matShutterWood);

  // =========================================================================
  // 7. POOJA ROOM (x = 1.30..2.74, z = -2.14..-1.28) — Image 6
  // =========================================================================
  // North wall (z = -2.14)
  makeBox(1.44, 2.75, 0.14, 2.02, 1.375, -2.18, matPoojaTile, { collide: true });
  // Back East wall (x = +2.74)
  makeBox(0.14, 2.75, 0.96, 2.81, 1.375, -1.71, matPoojaTile, { collide: true });
  // South wall (z = -1.28) with subtle inward step at x = 1.85..2.74 (z = -1.32)
  makeBox(0.55, 2.75, 0.08, 1.575, 1.375, -1.24, matPoojaTile, { collide: true });
  makeBox(0.89, 2.75, 0.12, 2.295, 1.375, -1.29, matPoojaTile, { collide: true });
  addSkirting(0.02, 0.80, 2.73, -1.71);

  // =========================================================================
  // 8. REAR PASSAGE & BEDROOM STUBS (z = -2.20..-3.70) — Image 7
  // =========================================================================
  // Passage boundary walls: x = -0.35 (left) and x = +1.05 (right), doorway openings z = -3.35..-2.50
  makeBox(0.14, 2.85, 0.30, -0.42, 1.425, -2.35, matCream, { collide: true });
  makeBox(0.14, 2.85, 0.35, -0.42, 1.425, -3.525, matCream, { collide: true });
  makeBox(0.14, 0.80, 0.85, -0.42, 2.45, -2.925, matCream);
  // Left bedroom doorway wood frame
  makeBox(0.16, 2.05, 0.05, -0.42, 1.025, -2.525, matShutterWood);
  makeBox(0.16, 2.05, 0.05, -0.42, 1.025, -3.325, matShutterWood);

  makeBox(0.14, 2.85, 0.30, 1.12, 1.425, -2.35, matCream, { collide: true });
  makeBox(0.14, 2.85, 0.35, 1.12, 1.425, -3.525, matCream, { collide: true });
  makeBox(0.14, 0.80, 0.85, 1.12, 2.45, -2.925, matCream);
  // Right bedroom doorway wood frame & interactive Master Bedroom Door
  makeBox(0.16, 2.05, 0.05, 1.12, 1.025, -2.525, matShutterWood);
  makeBox(0.16, 2.05, 0.05, 1.12, 1.025, -3.325, matShutterWood);

  const bedroomDoorPivot = new THREE.Group();
  bedroomDoorPivot.position.set(1.12, 0, -2.54);
  const bDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.02, 0.78), matGreyDoor);
  bDoorLeaf.position.set(0, 1.01, -0.39);
  bDoorLeaf.castShadow = true;
  bDoorLeaf.receiveShadow = true;
  bedroomDoorPivot.add(bDoorLeaf);
  const bBoltOut = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.022, 0.16), matIron);
  bBoltOut.position.set(-0.032, 0.98, -0.64);
  const bHandleOut = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.025), matIron);
  bHandleOut.position.set(-0.036, 1.12, -0.68);
  const bBoltIn = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.022, 0.16), matIron);
  bBoltIn.position.set(0.032, 0.98, -0.64);
  const bHandleIn = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.025), matIron);
  bHandleIn.position.set(0.036, 1.12, -0.68);
  bedroomDoorPivot.add(bBoltOut, bHandleOut, bBoltIn, bHandleIn);
  group.add(bedroomDoorPivot);

  const bedroomDoorCollider = { minX: 1.06, maxX: 1.18, minZ: -3.34, maxZ: -2.52, enabled: true };
  colliders.push(bedroomDoorCollider);

  // Passage back wall (z = -3.65) with open Washroom doorway (x = -0.25..+0.50, y = 0..2.05)
  makeBox(0.20, 2.85, 0.16, -0.35, 1.425, -3.72, matCream, { collide: true }); // Left of doorway
  makeBox(0.65, 2.85, 0.16, 0.825, 1.425, -3.72, matCream, { collide: true }); // Right of doorway (with switchboards)
  makeBox(0.75, 0.80, 0.16, 0.125, 2.45, -3.72, matCream); // Above doorway

  // Door jambs
  makeBox(0.04, 2.06, 0.18, -0.26, 1.03, -3.70, matShutterWood);
  makeBox(0.04, 2.06, 0.18, 0.51, 1.03, -3.70, matShutterWood);
  makeBox(0.80, 0.04, 0.18, 0.125, 2.06, -3.70, matShutterWood);

  // Interactive Washroom Door Pivot (hinged at left jamb x=-0.25, swings INWARD -Z on +Y rotation)
  const washroomDoorPivot = new THREE.Group();
  washroomDoorPivot.position.set(-0.24, 0, -3.66);
  const wDoorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.74, 2.03, 0.045), matGreyDoor);
  wDoorLeaf.position.set(0.37, 1.015, 0);
  wDoorLeaf.castShadow = true;
  wDoorLeaf.receiveShadow = true;
  washroomDoorPivot.add(wDoorLeaf);
  // Outer bolt + handle (+Z passage side)
  const wBoltOut = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.025), matIron);
  wBoltOut.position.set(0.62, 0.98, 0.032);
  const wHandleOut = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.03), matIron);
  wHandleOut.position.set(0.66, 1.12, 0.036);
  // Inner bolt + handle (-Z washroom side, visible on left in washroom photo)
  const wBoltIn = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 0.025), matIron);
  wBoltIn.position.set(0.62, 0.98, -0.032);
  const wHandleIn = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.12, 0.03), matIron);
  wHandleIn.position.set(0.66, 1.12, -0.036);
  washroomDoorPivot.add(wBoltOut, wHandleOut, wBoltIn, wHandleIn);
  group.add(washroomDoorPivot);

  const washroomDoorCollider = { minX: -0.25, maxX: 0.50, minZ: -3.74, maxZ: -3.58, enabled: true };
  colliders.push(washroomDoorCollider);

  // Dark brown wooden ceiling fascia border inside passage (Image 7)
  makeBox(1.42, 0.24, 0.08, 0.35, 2.74, -3.60, matDarkWood);
  makeBox(0.08, 0.24, 1.45, -0.32, 2.74, -2.92, matDarkWood);
  makeBox(0.08, 0.24, 1.45, 1.02, 2.74, -2.92, matDarkWood);

  // =========================================================================
  // 9. KITCHEN (x = 2.20..4.95, z = 1.95..3.95) — Built via kitchen.js
  // =========================================================================
  buildKitchen(scene, addCollider);

  // =========================================================================
  // 10. WASHROOM (x = -0.32..0.95, z = -5.75..-3.65) — Built via washroom.js
  // =========================================================================
  buildWashroom(scene, addCollider);

  // =========================================================================
  // 11. MASTER BEDROOM (x = 1.12..4.45, z = -5.40..-2.26) — Built via bedroom.js
  // =========================================================================
  const { attachedDoorPivot, attachedDoorCollider } = buildMasterBedroom(scene, addCollider);
  colliders.push(attachedDoorCollider);

  // =========================================================================
  // 11B. MASTER ATTACHED WASHROOM (x = 2.86..4.85, z = -2.26..-1.12)
  // =========================================================================
  buildMasterWashroom(scene, addCollider);

  // =========================================================================
  // 12. WEST BEDROOM (x = -2.65..-0.46, z = -5.20..-2.30) — Built via bedroom2.js
  // =========================================================================
  buildGuestBedroom(scene, addCollider);

  // =========================================================================
  // 13. WEST EXTERIOR CORRIDOR (x = -4.70..-2.78, z = -1.15..2.40) — Image 1
  // =========================================================================
  // Left/North corridor wall (z = -1.15) with small high grilled window
  makeBox(2.05, 1.45, 0.16, -3.74, 0.725, -1.15, matCorridorWall, { collide: true });
  makeBox(2.05, 0.65, 0.16, -3.74, 2.65, -1.15, matCorridorWall);
  makeBox(0.85, 0.90, 0.16, -3.14, 1.90, -1.15, matCorridorWall, { collide: true });
  makeBox(0.65, 0.90, 0.16, -4.44, 1.90, -1.15, matCorridorWall, { collide: true });
  // Small high window frame + glass
  makeBox(0.56, 0.85, 0.05, -3.84, 1.90, -1.10, matFrostedGlass, { cast: false });
  makeBox(0.58, 0.03, 0.06, -3.84, 1.90, -1.07, matIron);

  // West corridor boundary parapet + open railing bars (-1.15..+1.55; +1.55..+4.55 handled by gate.js)
  makeBox(0.16, 1.00, 2.70, -4.70, 0.50, 0.20, matCorridorWall, { collide: true });
  for (let rz = -0.95; rz <= 1.45; rz += 0.25) {
    makeBox(0.025, 1.95, 0.025, -4.70, 1.975, rz, matIron);
  }
  makeBox(0.05, 0.04, 2.70, -4.70, 2.25, 0.20, matIron);

  const { gateSlidePivot, gateCollider } = buildExteriorGate(scene, addCollider);
  colliders.push(gateCollider);

  buildAtriumCorridor(scene, addCollider);
  buildStaircase(scene, addCollider);
  buildParkingLot(scene, addCollider);

  scene.add(group);
  return {
    group,
    colliders,
    washroomDoorPivot,
    washroomDoorCollider,
    bedroomDoorPivot,
    bedroomDoorCollider,
    attachedDoorPivot,
    attachedDoorCollider,
    gateSlidePivot,
    gateCollider
  };
}
