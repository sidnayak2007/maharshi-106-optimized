import * as THREE from 'three';

export function buildClutter(scene) {
  const group = new THREE.Group();

  const matPipe = new THREE.MeshStandardMaterial({ color: 0x8f8e88, roughness: 0.78 });
  const matDustyBox = new THREE.MeshStandardMaterial({ color: 0x7a766d, roughness: 0.85, metalness: 0.15 });
  const matWoodScrap = new THREE.MeshStandardMaterial({ color: 0x6b4c33, roughness: 0.85 });
  const matCardboard = new THREE.MeshStandardMaterial({ color: 0xa69d8d, roughness: 0.92 });
  const matDarkMetal = new THREE.MeshStandardMaterial({ color: 0x22201e, roughness: 0.5, metalness: 0.65 });
  const matSilverMetal = new THREE.MeshStandardMaterial({ color: 0xa4a8ab, roughness: 0.35, metalness: 0.8 });
  const matPlastic = new THREE.MeshStandardMaterial({ color: 0xd9dad6, roughness: 0.55 });

  // =========================================================================
  // 1. EXTERIOR CORRIDOR CLUTTER (West side, Image 1)
  // =========================================================================
  // Vertical PVC drain pipe in North-East corridor corner
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.95, 14), matPipe);
  pipe.position.set(-2.86, 1.475, -0.98);
  pipe.castShadow = true;
  group.add(pipe);

  // Leaning long dusty rectangular light/sign box against pipe (Image 1)
  const lightBox = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.38, 0.16), matDustyBox);
  lightBox.position.set(-2.95, 0.69, -0.76);
  lightBox.rotation.x = -0.08;
  lightBox.rotation.z = -0.06;
  lightBox.castShadow = true;
  group.add(lightBox);

  // Leaning discarded wooden/aluminum frame on North corridor wall (Image 1)
  const frameGroup = new THREE.Group();
  frameGroup.position.set(-3.36, 0.0, -1.04);
  frameGroup.rotation.x = 0.18;
  frameGroup.rotation.y = 0.25;
  const f1 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.72, 0.05), matWoodScrap);
  f1.position.set(0, 0.86, 0);
  const f2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.72, 0.05), matWoodScrap);
  f2.position.set(-0.38, 0.86, 0);
  const f3 = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 0.05), matWoodScrap);
  f3.position.set(-0.19, 1.70, 0);
  frameGroup.add(f1, f2, f3);
  group.add(frameGroup);

  // Square tile/cardboard panel propped at bottom of narrow grilled vent (Image 1)
  const ventPanel = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.42, 0.38), matCardboard);
  ventPanel.position.set(-2.74, 0.26, 0.70);
  ventPanel.rotation.z = -0.24;
  ventPanel.rotation.x = 0.05;
  ventPanel.castShadow = true;
  group.add(ventPanel);

  // Circular stain/cutout decal on the propped panel
  const ventDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.10, 16),
    new THREE.MeshStandardMaterial({ color: 0xc2b9a5, roughness: 0.9 })
  );
  ventDisc.rotation.y = -Math.PI / 2;
  ventDisc.position.set(-2.752, 0.28, 0.70);
  ventDisc.rotation.z = -0.24;
  group.add(ventDisc);

  // Crumpled paper/cardboard scrap at bottom-left of open Main Door (Image 1)
  const doorScrap = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.14), matCardboard);
  doorScrap.position.set(-2.58, 0.015, 1.18);
  doorScrap.rotation.y = 0.45;
  doorScrap.rotation.z = 0.14;
  group.add(doorScrap);

  // =========================================================================
  // 2. LIVING ROOM TANGLED CABLES & FLOOR DEBRIS (Image 2)
  // =========================================================================
  const cableBundle = new THREE.Group();
  cableBundle.position.set(1.04, 0.015, 1.80);
  for (let i = 0; i < 6; i++) {
    const loop = new THREE.Mesh(
      new THREE.TorusGeometry(0.06 + (i % 3) * 0.025, 0.005, 6, 16),
      matDarkMetal
    );
    loop.rotation.x = Math.PI / 2 + (Math.random() - 0.5) * 0.35;
    loop.rotation.z = Math.random() * Math.PI;
    loop.position.set((Math.random() - 0.5) * 0.14, 0.01 * i * 0.4, (Math.random() - 0.5) * 0.12);
    cableBundle.add(loop);
  }
  group.add(cableBundle);

  // A few irregular flakes sit above the dusty tile material. Batch each room separately.
  const chipGeometry = new THREE.DodecahedronGeometry(1, 0);
  const chipMaterial = new THREE.MeshStandardMaterial({ roughness: 0.94 });
  const chip = new THREE.Object3D();
  const color = new THREE.Color();
  const chipZones = [
    { x: -2.3, z: -2.0, width: 3.3, depth: 4.0, count: 28 },
    { x: 1.5, z: -0.9, width: 2.7, depth: 2.6, count: 19 }
  ];
  for (const zone of chipZones) {
    const batch = new THREE.InstancedMesh(chipGeometry, chipMaterial, zone.count);
    for (let i = 0; i < zone.count; i++) {
      const size = 0.004 + Math.random() * 0.014;
      chip.position.set(zone.x + Math.random() * zone.width, 0.003, zone.z + Math.random() * zone.depth);
      chip.rotation.y = Math.random() * Math.PI * 2;
      chip.scale.set(size * 1.6, size * 0.21, size);
      chip.updateMatrix();
      batch.setMatrixAt(i, chip.matrix);
      batch.setColorAt(i, color.setHex(i % 4 === 0 ? 0xa39784 : 0x6c5d4e));
    }
    batch.computeBoundingSphere();
    batch.receiveShadow = true;
    group.add(batch);
  }

  // =========================================================================
  // 3. MAROON CUPBOARD CONTENTS (Image 5)
  // =========================================================================
  // Small blue-framed mirror/clock on left bay shelf (y = 1.06)
  const blueFrame = new THREE.Mesh(
    new THREE.BoxGeometry(0.11, 0.14, 0.025),
    new THREE.MeshStandardMaterial({ color: 0x2a3b59, roughness: 0.6 })
  );
  blueFrame.position.set(1.66, 1.135, -1.09);
  blueFrame.rotation.y = 0.4;
  group.add(blueFrame);

  // Plastic spray bottle on left bay shelf (x = 1.98, y = 1.06)
  const bottleBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.03, 0.14, 10),
    new THREE.MeshStandardMaterial({ color: 0x9aa39a, transparent: true, opacity: 0.78, roughness: 0.3 })
  );
  bottleBody.position.set(1.98, 1.13, -1.05);
  group.add(bottleBody);
  const triggerHead = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.028, 0.025), matPlastic);
  triggerHead.position.set(1.98, 1.21, -1.05);
  group.add(triggerHead);

  // Folded dark glasses near spray bottle
  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.02, 0.04), matDarkMetal);
  glasses.position.set(1.86, 1.075, -1.03);
  glasses.rotation.y = 0.25;
  group.add(glasses);

  // Loose paper sheets on upper & lower shelves
  for (const [px, py, pz, ry] of [
    [1.86, 1.435, -1.08, 0.12],
    [2.52, 1.675, -1.00, -0.08],
    [2.45, 0.745, -1.07, 0.22],
    [2.64, 0.745, -1.09, -0.15]
  ]) {
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.006, 0.16), matCardboard);
    paper.position.set(px, py, pz);
    paper.rotation.y = ry;
    group.add(paper);
  }

  // =========================================================================
  // 4. POOJA ROOM DIAGONAL RODS & PACKET (Image 6)
  // =========================================================================
  // Long diagonal dark rod from upper-right to lower-left of Pooja back wall
  const diagRod1 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1.38, 8), matDarkMetal);
  diagRod1.position.set(2.67, 1.38, -1.71);
  diagRod1.rotation.x = 0.56;
  diagRod1.castShadow = true;
  group.add(diagRod1);

  // Lower thinner silver rod leaning diagonally
  const diagRod2 = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.94, 8), matSilverMetal);
  diagRod2.position.set(2.61, 0.88, -1.71);
  diagRod2.rotation.x = 1.18;
  group.add(diagRod2);

  // White plastic pouch/packet on right side of Pooja stone shelf
  const pouch = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.12, 0.055), matPlastic);
  pouch.position.set(2.58, 0.735, -1.40);
  pouch.rotation.z = -0.18;
  pouch.rotation.y = 0.3;
  group.add(pouch);

  // =========================================================================
  // 5. FLOATING DUST MOTES (subtle atmospheric particles)
  // =========================================================================
  const moteCount = 96;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3 + 0] = -2.4 + Math.random() * 6.6;
    motePositions[i * 3 + 1] = 0.2 + Math.random() * 2.5;
    motePositions[i * 3 + 2] = -3.4 + Math.random() * 7.2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xffe8c2,
    size: 0.009,
    transparent: true,
    opacity: 0.17,
    depthWrite: false
  });
  const dustMotes = new THREE.Points(moteGeo, moteMat);
  group.add(dustMotes);

  // =========================================================================
  // 6. SUBTLE VOLUMETRIC WINDOW LIGHT SHAFTS (Dining & West Bedroom)
  // =========================================================================
  const shaftCanvas = document.createElement('canvas');
  shaftCanvas.width = 128;
  shaftCanvas.height = 256;
  const sCtx = shaftCanvas.getContext('2d');
  const sGrad = sCtx.createLinearGradient(0, 0, 0, 256);
  sGrad.addColorStop(0, 'rgba(255,244,224,0.38)');
  sGrad.addColorStop(0.55, 'rgba(255,244,224,0.10)');
  sGrad.addColorStop(1, 'rgba(255,244,224,0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 128, 256);
  // Feather left/right edges
  sCtx.globalCompositeOperation = 'destination-in';
  const hGrad = sCtx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0, 'rgba(0,0,0,0)');
  hGrad.addColorStop(0.2, 'rgba(0,0,0,1)');
  hGrad.addColorStop(0.8, 'rgba(0,0,0,1)');
  hGrad.addColorStop(1, 'rgba(0,0,0,0)');
  sCtx.fillStyle = hGrad;
  sCtx.fillRect(0, 0, 128, 256);

  const shaftTex = new THREE.CanvasTexture(shaftCanvas);
  const shaftMat = new THREE.MeshBasicMaterial({
    map: shaftTex,
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Dining Room East Window light beam (kept within Dining Room)
  for (const sz of [0.02, 0.76]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.75), shaftMat);
    beam.position.set(3.65, 1.18, sz);
    beam.rotation.y = Math.PI / 2;
    beam.rotation.x = 0.88;
    group.add(beam);
  }

  scene.add(group);
  return { group, dustMotes };
}
