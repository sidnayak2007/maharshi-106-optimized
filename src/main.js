import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { buildArchitecture } from './architecture.js';
import { buildFixtures } from './fixtures.js';
import { buildClutter } from './clutter.js';

// =========================================================================
// SCENE, CAMERA & RENDERER
// =========================================================================
const app = document.getElementById('app');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x141210);
scene.fog = new THREE.FogExp2(0x161310, 0.024);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.08, 60);
const EYE_HEIGHT = 1.58;

const highQuality = new URLSearchParams(window.location.search).get('quality') === 'high';

function renderPixelRatio(width, height) {
  const pixelBudget = 1280 * 720;
  if (highQuality) return Math.min(window.devicePixelRatio, 1.35);
  return Math.min(window.devicePixelRatio, 1, Math.sqrt(pixelBudget / (width * height)));
}

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(renderPixelRatio(window.innerWidth, window.innerHeight));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
app.appendChild(renderer.domElement);

// Physically-Based Image-Based Lighting (IBL) for realistic tile/chrome/glass reflections
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTexture;
scene.environmentIntensity = 0.42;
pmremGenerator.dispose();

// =========================================================================
// BUILD APARTMENT 106 ("MAHARSHI")
// =========================================================================
const {
  colliders,
  washroomDoorPivot,
  washroomDoorCollider,
  bedroomDoorPivot,
  bedroomDoorCollider,
  attachedDoorPivot,
  attachedDoorCollider,
  gateSlidePivot,
  gateCollider
} = buildArchitecture(scene);
const { sconceGlassMats } = buildFixtures(scene);
const { dustMotes } = buildClutter(scene);

// =========================================================================
// LIGHTING (Natural Window Daylight + Corridor Shadows + Flashlight + Sconces)
// =========================================================================
const hemiLight = new THREE.HemisphereLight(0xd9e1e8, 0x3b3124, 0.36);
scene.add(hemiLight);

// Dining Room East Window Daylight (streams through Semicircular Arch into Living Room)
const windowDaylight = new THREE.SpotLight(0xfff5e4, 15.5, 14, Math.PI * 0.44, 0.58, 1.25);
windowDaylight.position.set(4.85, 1.85, 0.40);
windowDaylight.target.position.set(-0.80, 0.55, 0.40);
windowDaylight.castShadow = true;
const daylightShadowSize = highQuality ? 2048 : 1024;
windowDaylight.shadow.mapSize.set(daylightShadowSize, daylightShadowSize);
windowDaylight.shadow.bias = -0.0012;
windowDaylight.shadow.normalBias = 0.025;
scene.add(windowDaylight, windowDaylight.target);

const windowBounce = new THREE.PointLight(0xeef4fa, 2.0, 8.0, 1.45);
windowBounce.position.set(3.85, 1.75, 0.40);
scene.add(windowBounce);

// Kitchen Window Daylight & Subtle Interior Fill
const kitchenLight = new THREE.SpotLight(0xfff3de, 12.0, 8.5, Math.PI * 0.45, 0.6, 1.3);
kitchenLight.position.set(4.80, 1.85, 2.85);
kitchenLight.target.position.set(2.40, 0.90, 3.30);
kitchenLight.castShadow = true;
kitchenLight.shadow.mapSize.set(1024, 1024);
kitchenLight.shadow.bias = -0.0012;
kitchenLight.shadow.normalBias = 0.02;
scene.add(kitchenLight, kitchenLight.target);
const kitchenFill = new THREE.PointLight(0xf3ece0, 1.8, 6.0, 1.4);
kitchenFill.position.set(3.35, 2.25, 2.85);
scene.add(kitchenFill);

// Living Room Soft Ambient Bounce (kept subtle so shadows & corners stay rich)
const livingFill = new THREE.PointLight(0xf3ead8, 1.15, 7.5, 1.5);
livingFill.position.set(-0.65, 2.40, 0.15);
scene.add(livingFill);

// Exterior Corridor Moody Angled Light (casting diagonal railing/frame shadows like Image 1)
const corridorLight = new THREE.SpotLight(0xd2dde8, 9.5, 9.0, Math.PI * 0.38, 0.45, 1.3);
corridorLight.position.set(-5.25, 2.75, 1.25);
corridorLight.target.position.set(-2.75, 0.80, 0.05);
corridorLight.castShadow = true;
corridorLight.shadow.mapSize.set(1024, 1024);
corridorLight.shadow.bias = -0.0012;
corridorLight.shadow.normalBias = 0.025;
scene.add(corridorLight, corridorLight.target);

// Exterior Stairwell / Landing Light (lights gate, Ganesha plaque, and casts lattice shadows into corridor)
const gateLandingLight = new THREE.SpotLight(0xfff1dc, 12.0, 9.5, Math.PI * 0.42, 0.5, 1.2);
gateLandingLight.position.set(-3.45, 2.75, 4.35);
gateLandingLight.target.position.set(-3.30, 0.90, 1.35);
gateLandingLight.castShadow = true;
gateLandingLight.shadow.mapSize.set(1024, 1024);
gateLandingLight.shadow.bias = -0.0012;
gateLandingLight.shadow.normalBias = 0.02;
scene.add(gateLandingLight, gateLandingLight.target);
const landingFill = new THREE.PointLight(0xe6dfd4, 1.8, 5.0, 1.4);
landingFill.position.set(-3.65, 2.35, 3.55);
scene.add(landingFill);

// Dog-Leg Staircase Window Daylight & Lower Landing Fill
const stairWinLight = new THREE.PointLight(0xfff1d4, 4.2, 7.5, 1.3);
stairWinLight.position.set(0.35, 2.35, 3.45);
scene.add(stairWinLight);
const stairMidFill = new THREE.PointLight(0xded9cf, 2.4, 6.0, 1.4);
stairMidFill.position.set(-1.65, 2.30, 3.55);
scene.add(stairMidFill);
const stairLowerFill = new THREE.PointLight(0xc8c2b8, 1.4, 5.0, 1.5);
stairLowerFill.position.set(0.15, -0.35, 4.05);
scene.add(stairLowerFill);

// Ground-Floor Stilt Parking Daylight & Garage Lights
const parkingStreetLight = new THREE.DirectionalLight(0xfff5e4, 1.6);
parkingStreetLight.position.set(10.0, 0.5, 1.5);
parkingStreetLight.target.position.set(-4.0, -2.8, 2.5);
scene.add(parkingStreetLight, parkingStreetLight.target);
for (const [px, pz, col, inten] of [
  [-3.8, 3.2, 0xf2ede4, 3.8],
  [-0.5, 1.2, 0xfff3de, 4.2],
  [-7.5, 1.8, 0xe8ecf0, 3.6],
  [3.6, 1.5, 0xfff5e4, 4.8]
]) {
  const pl = new THREE.PointLight(col, inten, 9.5, 1.3);
  pl.position.set(px, -0.55, pz);
  scene.add(pl);
}

// Building Atrium Corridor Lights (daylight filtering through left/right shafts + far windows)
for (const [cx, col, inten] of [
  [-6.2, 0xfff3de, 3.2],
  [-9.5, 0xdfe8f0, 3.5],
  [-12.8, 0xfff1d4, 4.0],
  [-14.8, 0xffe4b8, 3.8]
]) {
  const cl = new THREE.PointLight(col, inten, 7.5, 1.3);
  cl.position.set(cx, 2.35, 3.50);
  scene.add(cl);
}
// Soft open-shaft skylight bounce along left/right corridor lightwells
for (const sz of [2.10, 4.90]) {
  const sl = new THREE.PointLight(0xd9e4ee, 2.2, 7.0, 1.3);
  sl.position.set(-6.40, 2.60, sz);
  scene.add(sl);
}

// Toggleable Dim Interior Sconce / Utility Bulbs ('L' key)
const interiorLights = [];
function addWarmBulb(x, y, z, intensity = 1.6, dist = 4.5) {
  const pl = new THREE.PointLight(0xffb86c, intensity, dist, 1.7);
  pl.position.set(x, y, z);
  scene.add(pl);
  interiorLights.push(pl);
}
addWarmBulb(-0.65, 2.30, -1.92, 1.8, 5.2); // Living yellow wall sconce
addWarmBulb(3.78, 2.30, -0.84, 1.1, 4.2);  // Dining north sconce
addWarmBulb(2.55, 2.30, 1.76, 1.1, 4.2);   // Dining south sconce
addWarmBulb(0.35, 2.45, -2.95, 2.2, 4.8);  // Rear passage fill glow
addWarmBulb(2.45, 2.25, -1.71, 1.8, 4.0);  // Pooja alcove fill glow

// Washroom Ventilator Daylight & Dim Interior Fill
const washroomVentLight = new THREE.PointLight(0xdce6ee, 2.8, 4.2, 1.4);
washroomVentLight.position.set(0.15, 1.95, -5.25);
scene.add(washroomVentLight);
// Master Bedroom East 3-Bay Window Shadow-Casting Daylight & Balcony Fill
const bedroomEastLight = new THREE.SpotLight(0xeef4fa, 18.0, 9.5, Math.PI * 0.48, 0.6, 1.3);
bedroomEastLight.position.set(4.38, 1.75, -3.65);
bedroomEastLight.target.position.set(1.40, 0.70, -3.65);
bedroomEastLight.castShadow = true;
bedroomEastLight.shadow.mapSize.set(1024, 1024);
bedroomEastLight.shadow.bias = -0.0012;
bedroomEastLight.shadow.normalBias = 0.02;
scene.add(bedroomEastLight, bedroomEastLight.target);
const bedroomNorthLight = new THREE.PointLight(0xfff5e4, 1.6, 6.0, 1.4);
bedroomNorthLight.position.set(3.45, 1.75, -4.95);
scene.add(bedroomNorthLight);
addWarmBulb(2.85, 2.40, -3.85, 0.85, 5.2); // Bedroom interior fill ('L')

// West Bedroom 3-Bay North Window Shadow-Casting Daylight & Fill
const guestWindowLight = new THREE.SpotLight(0xeef4fa, 18.0, 9.5, Math.PI * 0.48, 0.6, 1.3);
guestWindowLight.position.set(-2.55, 1.65, -5.10);
guestWindowLight.target.position.set(-2.00, 0.65, -2.40);
guestWindowLight.castShadow = true;
guestWindowLight.shadow.mapSize.set(1024, 1024);
guestWindowLight.shadow.bias = -0.0012;
guestWindowLight.shadow.normalBias = 0.02;
scene.add(guestWindowLight, guestWindowLight.target);
addWarmBulb(-2.05, 2.35, -3.75, 0.85, 5.2); // West bedroom interior fill ('L')
// Restore washroom interior bulb + Attached Master Washroom light
addWarmBulb(0.32, 2.35, -4.45, 0.9, 3.6); // Washroom interior bulb ('L')
addWarmBulb(3.55, 2.25, -1.65, 1.15, 4.5); // Master Attached Washroom bulb ('L')
const attachedBounce = new THREE.PointLight(0xeae4dc, 0.85, 3.8, 1.5);
attachedBounce.position.set(3.85, 1.85, -1.68);
scene.add(attachedBounce);
const passageBounce = new THREE.PointLight(0xcfd6de, 0.9, 4.0, 1.6);
passageBounce.position.set(0.35, 1.90, -2.90);
scene.add(passageBounce);
const poojaBounce = new THREE.PointLight(0xd9d4c8, 0.7, 3.2, 1.6);
poojaBounce.position.set(2.35, 1.90, -1.71);
scene.add(poojaBounce);

let interiorLightsOn = true;
function setInteriorLights(on) {
  interiorLightsOn = on;
  for (const light of interiorLights) {
    light.visible = on;
  }
  for (const mat of sconceGlassMats) {
    mat.emissiveIntensity = on ? 0.35 : 0.02;
  }
}
setInteriorLights(true);

// Handheld Flashlight attached to Camera ('F' key)
const flashlight = new THREE.SpotLight(0xfff2d6, 0, 13, Math.PI * 0.22, 0.48, 1.2);
camera.add(flashlight);
camera.add(flashlight.target);
flashlight.position.set(0.12, -0.08, 0);
flashlight.target.position.set(0, -0.05, -2.0);
scene.add(camera);

let flashlightOn = false;
function toggleFlashlight() {
  flashlightOn = !flashlightOn;
  flashlight.intensity = flashlightOn ? 12.0 : 0;
}

// =========================================================================
// PHOTO-MATCHED CAMERA PRESETS (1-7)
// =========================================================================
const PRESETS = {
  entry: {
    pos: new THREE.Vector3(-4.25, 1.54, 1.38),
    yaw: -1.40,
    pitch: -0.04,
    btnIndex: 0
  },
  living: {
    pos: new THREE.Vector3(-1.65, EYE_HEIGHT, 1.85),
    yaw: -0.82,
    pitch: -0.05,
    btnIndex: 1
  },
  yellowWall: {
    pos: new THREE.Vector3(-0.75, EYE_HEIGHT, 1.55),
    yaw: 0.04,
    pitch: -0.04,
    btnIndex: 2
  },
  dining: {
    pos: new THREE.Vector3(1.36, EYE_HEIGHT, 0.42),
    yaw: -Math.PI / 2,
    pitch: -0.03,
    btnIndex: 3
  },
  cupboard: {
    pos: new THREE.Vector3(2.22, 1.52, 0.55),
    yaw: 0.02,
    pitch: -0.05,
    btnIndex: 4
  },
  pooja: {
    pos: new THREE.Vector3(1.35, 1.54, -1.68),
    yaw: -Math.PI / 2,
    pitch: -0.04,
    btnIndex: 5
  },
  passage: {
    pos: new THREE.Vector3(0.30, 1.54, -2.24),
    yaw: -0.02,
    pitch: -0.04,
    btnIndex: 6
  },
  kitchen: {
    pos: new THREE.Vector3(3.48, 1.54, 1.25),
    yaw: Math.PI,
    pitch: -0.02,
    btnIndex: 7
  },
  washroom: {
    pos: new THREE.Vector3(0.12, 1.52, -3.28),
    yaw: -0.04,
    pitch: -0.10,
    btnIndex: 8
  },
  bedroom: {
    pos: new THREE.Vector3(1.28, 1.54, -2.92),
    yaw: -0.72,
    pitch: -0.06,
    btnIndex: 9
  },
  guestBedroom: {
    pos: new THREE.Vector3(-0.38, 1.54, -2.92),
    yaw: 0.72,
    pitch: -0.06,
    btnIndex: 10
  },
  attachedWashroom: {
    pos: new THREE.Vector3(3.24, 1.54, -2.62),
    yaw: Math.PI + 0.44,
    pitch: -0.08,
    btnIndex: 11
  },
  gate: {
    pos: new THREE.Vector3(-3.65, 1.54, 4.18),
    yaw: -0.10,
    pitch: -0.02,
    btnIndex: 12
  },
  corridor: {
    pos: new THREE.Vector3(-4.85, 1.54, 3.50),
    yaw: Math.PI / 2,
    pitch: -0.02,
    btnIndex: 13
  },
  staircase: {
    pos: new THREE.Vector3(-3.35, 1.54, 3.65),
    yaw: -Math.PI / 2,
    pitch: -0.02,
    btnIndex: 14
  },
  parking: {
    pos: new THREE.Vector3(-4.25, -2.88 + 1.54, 3.22),
    yaw: -Math.PI / 2,
    pitch: -0.04,
    btnIndex: 15
  }
};

let yaw = PRESETS.entry.yaw;
let pitch = PRESETS.entry.pitch;
camera.position.copy(PRESETS.entry.pos);
let playerFloorY = 0;

let washroomOpen = false;
let washroomDoorAngle = 0;
let bedroomOpen = false;
let bedroomDoorAngle = 0;
let attachedOpen = false;
let attachedDoorAngle = 0;
let gateOpen = false;
let gateScaleX = 1.0;

function setWashroomDoor(open) {
  washroomOpen = open;
  washroomDoorCollider.enabled = !open;
}

function setBedroomDoor(open) {
  bedroomOpen = open;
  bedroomDoorCollider.enabled = !open;
}

function setAttachedDoor(open) {
  attachedOpen = open;
  attachedDoorCollider.enabled = !open;
}

function setGateOpen(open) {
  gateOpen = open;
  gateCollider.enabled = !open;
}

function toggleNearestDoor() {
  if (camera.position.x < -2.60 && camera.position.z > 1.35 && playerFloorY > -1.0) {
    setGateOpen(!gateOpen);
  } else if (camera.position.x > 2.55 && camera.position.z > -3.15 && camera.position.z < -1.05) {
    setAttachedDoor(!attachedOpen);
  } else if (camera.position.x > 1.05 && camera.position.z < -2.15) {
    setBedroomDoor(!bedroomOpen);
  } else if (camera.position.x > 0.45 && camera.position.z > -3.45 && camera.position.z < -2.15) {
    setBedroomDoor(!bedroomOpen);
  } else {
    setWashroomDoor(!washroomOpen);
  }
}

const presetButtons = Array.from(document.querySelectorAll('#presets button'));
const presetKeys = Object.keys(PRESETS);
let currentPresetIndex = 0;

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  currentPresetIndex = p.btnIndex;
  playerFloorY = name === 'parking' ? -2.88 : 0;
  camera.position.copy(p.pos);
  yaw = p.yaw;
  pitch = p.pitch;
  if (name === 'washroom') {
    setWashroomDoor(true);
    washroomDoorAngle = 1.48;
    washroomDoorPivot.rotation.y = 1.48;
  }
  if (name === 'bedroom') {
    setBedroomDoor(true);
    bedroomDoorAngle = -1.48;
    bedroomDoorPivot.rotation.y = -1.48;
  }
  if (name === 'attachedWashroom') {
    setAttachedDoor(true);
    attachedDoorAngle = -1.48;
    attachedDoorPivot.rotation.y = -1.48;
  }
  presetButtons.forEach((b, i) => b.classList.toggle('active', i === p.btnIndex));
}

presetButtons.forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    applyPreset(btn.dataset.preset);
  });
});

// =========================================================================
// FIRST-PERSON CONTROLS (Pointer Lock + Drag Fallback + Collision)
// =========================================================================
const overlay = document.getElementById('overlay');
const startBtn = document.getElementById('start-btn');
const roomLabel = document.getElementById('room-label');

let pointerLocked = false;
let isDragging = false;
let lastMouseX = 0;
let lastMouseY = 0;

function safeRequestPointerLock() {
  try {
    const res = renderer.domElement.requestPointerLock?.();
    if (res && typeof res.catch === 'function') {
      res.catch(() => {});
    }
  } catch {
    // Fallback drag-to-look remains active when pointer lock is unavailable
  }
}

function requestWalkthroughLock() {
  overlay.classList.add('hidden');
  safeRequestPointerLock();
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  requestWalkthroughLock();
});

renderer.domElement.addEventListener('click', () => {
  if (!pointerLocked && overlay.classList.contains('hidden')) {
    safeRequestPointerLock();
  }
});

document.addEventListener('pointerlockchange', () => {
  pointerLocked = document.pointerLockElement === renderer.domElement;
});

document.addEventListener('mousemove', (e) => {
  if (pointerLocked) {
    yaw -= e.movementX * 0.0022;
    pitch -= e.movementY * 0.0022;
    pitch = Math.max(-1.42, Math.min(1.42, pitch));
  } else if (isDragging) {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    yaw -= dx * 0.004;
    pitch -= dy * 0.004;
    pitch = Math.max(-1.42, Math.min(1.42, pitch));
  }
});

renderer.domElement.addEventListener('mousedown', (e) => {
  isDragging = true;
  lastMouseX = e.clientX;
  lastMouseY = e.clientY;
});
window.addEventListener('mouseup', () => {
  isDragging = false;
});

const hud = document.getElementById('hud');
const keys = new Set();
window.addEventListener('keydown', (e) => {
  const code = e.code;
  keys.add(code);
  if (code === 'KeyE') toggleNearestDoor();
  if (code === 'KeyF') toggleFlashlight();
  if (code === 'KeyL') setInteriorLights(!interiorLightsOn);
  if (code === 'KeyH') hud.classList.toggle('minimal');
  if (code === 'BracketRight') {
    applyPreset(presetKeys[(currentPresetIndex + 1) % presetKeys.length]);
  }
  if (code === 'BracketLeft') {
    applyPreset(presetKeys[(currentPresetIndex - 1 + presetKeys.length) % presetKeys.length]);
  }
  if (code === 'Digit1') applyPreset('entry');
  if (code === 'Digit2') applyPreset('living');
  if (code === 'Digit3') applyPreset('yellowWall');
  if (code === 'Digit4') applyPreset('dining');
  if (code === 'Digit5') applyPreset('cupboard');
  if (code === 'Digit6') applyPreset('pooja');
  if (code === 'Digit7') applyPreset('passage');
  if (code === 'Digit8') applyPreset('kitchen');
  if (code === 'Digit9') applyPreset('washroom');
  if (code === 'Digit0') applyPreset('bedroom');
});
window.addEventListener('keyup', (e) => keys.delete(e.code));

// Circle-vs-AABB collision resolution (level-aware for 1st floor vs Ground Stilt Parking)
const PLAYER_RADIUS = 0.22;
function resolveCollisions(pos) {
  const onGround = playerFloorY < -1.8;
  const onUpper = playerFloorY > -1.0;

  for (const c of colliders) {
    if (c.enabled === false) continue;
    const layer = c.layer || 'upper';
    if (layer === 'upper' && !onUpper) continue;
    if (layer === 'ground' && !onGround) continue;

    const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
    const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
    const dx = pos.x - closestX;
    const dz = pos.z - closestZ;
    const distSq = dx * dx + dz * dz;
    if (distSq < PLAYER_RADIUS * PLAYER_RADIUS) {
      const dist = Math.sqrt(distSq) || 0.0001;
      const overlap = PLAYER_RADIUS - dist;
      pos.x += (dx / dist) * overlap;
      pos.z += (dz / dist) * overlap;
    }
  }
  if (onGround) {
    pos.x = Math.max(-14.8, Math.min(5.1, pos.x));
    pos.z = Math.max(-5.2, Math.min(7.1, pos.z));
  } else {
    pos.x = Math.max(-13.75, Math.min(4.70, pos.x));
    pos.z = Math.max(-5.55, Math.min(4.35, pos.z));
  }
}

function updateFloorHeight(pos) {
  // Walkable dog-leg staircase connecting 1st floor (y=0) <-> Lower Mid-Landing (-1.44) <-> Stilt Parking (-2.88)
  if (pos.x >= -2.55 && pos.x <= 0.95 && pos.z >= 2.54 && pos.z <= 4.55) {
    if (pos.z > 3.52 && playerFloorY > -1.65) {
      // South flight: x = -1.10 (y=0) -> x = -0.22..+0.80 (y=-1.44)
      const t = Math.max(0, Math.min(1, (pos.x - (-1.10)) / 1.92));
      playerFloorY = -1.44 * t;
      return;
    }
    if (pos.x > -0.22 && playerFloorY <= -0.95) {
      playerFloorY = -1.44;
      return;
    }
    if (pos.z <= 3.52 && playerFloorY <= -0.95) {
      // Bottom flight: x = -0.22 (y=-1.44) -> x = -2.14 (y=-2.88)
      const t = Math.max(0, Math.min(1, (-0.22 - pos.x) / 1.92));
      playerFloorY = -1.44 - 1.44 * t;
      return;
    }
  }
  if (playerFloorY < -2.1) {
    playerFloorY = -2.88;
  } else if (playerFloorY > -0.7) {
    playerFloorY = 0;
  }
}

function detectRoom(pos) {
  if (playerFloorY < -2.2) return 'Ground Floor — Stilt Parking Lot';
  if (pos.x < -4.70 && pos.z > 2.40) return 'Building Atrium Corridor';
  if (pos.x > -2.65 && pos.x < 1.05 && pos.z > 2.45) return 'Building Staircase';
  if (pos.x < -2.70 && pos.z > 2.40) {
    return gateOpen ? 'Staircase Landing (Press E to Lock Gate)' : 'Staircase Landing — Exterior Gate (Press E to Open)';
  }
  if (pos.x < -2.70) return 'Exterior Corridor — Door 106 (Maharshi)';
  if (pos.x > 2.15 && pos.z > 1.95) return 'Kitchen';
  if (pos.x > 2.82 && pos.z > -2.26 && pos.z < -1.10) return 'Attached Master Washroom';
  if (pos.x > 1.05 && pos.z < -2.20) return 'Master Bedroom (Press E near Washroom Door)';
  if (pos.x < -0.44 && pos.z < -2.20) return 'West Bedroom';
  if (pos.x > 1.30 && pos.z < -1.10) return 'Pooja Alcove';
  if (pos.x > 1.30) return 'Dining & Window Room';
  if (pos.z < -3.65) return 'Washroom';
  if (pos.z < -2.20) {
    return 'Rear Passage (Press E near Doors to Open)';
  }
  return 'Living Room (Main Hall)';
}

// =========================================================================
// POST-PROCESSING PIPELINE (GTAO Contact Shadows + Subtle Window Bloom + ACES)
// =========================================================================
function createComposer() {
  const composer = new EffectComposer(renderer);
  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const gtaoPass = new GTAOPass(scene, camera, window.innerWidth, window.innerHeight);
  gtaoPass.output = GTAOPass.OUTPUT.Default;
  gtaoPass.updateGtaoMaterial({
    radius: 0.42,
    distanceExponent: 1.5,
    thickness: 1.0,
    scale: 1.05,
    samples: 8
  });
  gtaoPass.updatePdMaterial({
    samples: 6,
    rings: 2
  });
  gtaoPass.blendIntensity = 0.58;
  composer.addPass(gtaoPass);

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.14,
    0.45,
    0.94
  );
  composer.addPass(bloomPass);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);
  return composer;
}
const composer = highQuality ? createComposer() : null;

// Freeze world matrices on static geometry to skip per-frame scene graph transforms
const dynamicObjects = new Set([scene]);
function markDynamicTree(obj) {
  let curr = obj;
  while (curr) {
    dynamicObjects.add(curr);
    curr = curr.parent;
  }
  obj.traverse((child) => dynamicObjects.add(child));
}
[
  camera,
  dustMotes,
  washroomDoorPivot,
  bedroomDoorPivot,
  attachedDoorPivot,
  gateSlidePivot
].forEach(markDynamicTree);

scene.updateMatrixWorld(true);
scene.traverse((obj) => {
  if (!dynamicObjects.has(obj)) {
    obj.matrixAutoUpdate = false;
    obj.matrixWorldAutoUpdate = false;
  }
});

// =========================================================================
// ANIMATION LOOP
// =========================================================================
const clock = new THREE.Clock();
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _step = new THREE.Vector3();
let bobPhase = 0;
let lastRoomName = '';

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Apply look orientation
  _euler.set(pitch, yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(_euler);

  // Movement vector
  let moveZ = 0;
  let moveX = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;

  if (moveZ !== 0 || moveX !== 0) {
    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.2 : 1.85;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
    right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

    _step
      .set(0, 0, 0)
      .addScaledVector(forward, moveZ)
      .addScaledVector(right, moveX)
      .normalize()
      .multiplyScalar(speed * dt);

    camera.position.x += _step.x;
    camera.position.z += _step.z;
    updateFloorHeight(camera.position);
    resolveCollisions(camera.position);

    bobPhase += dt * (speed > 2.5 ? 11 : 7.5);
    camera.position.y = playerFloorY + EYE_HEIGHT + Math.sin(bobPhase) * 0.022;
  } else {
    const targetY = playerFloorY + EYE_HEIGHT;
    camera.position.y += (targetY - camera.position.y) * 0.15;
  }

  // Gentle floating dust motes
  const mPos = dustMotes.geometry.attributes.position;
  for (let i = 0; i < mPos.count; i++) {
    let my = mPos.getY(i) + Math.sin(elapsed * 0.4 + i) * 0.0004;
    if (my > 2.7) my = 0.25;
    mPos.setY(i, my);
  }
  mPos.needsUpdate = true;

  // Smoothly animate doors & gate, updating cached shadow maps only while moving
  let shadowsDirty = false;
  const targetAngle = washroomOpen ? 1.48 : 0;
  if (Math.abs(washroomDoorAngle - targetAngle) > 0.005) {
    washroomDoorAngle += (targetAngle - washroomDoorAngle) * Math.min(1, dt * 8);
    washroomDoorPivot.rotation.y = washroomDoorAngle;
    shadowsDirty = true;
  }
  const bTargetAngle = bedroomOpen ? -1.48 : 0;
  if (Math.abs(bedroomDoorAngle - bTargetAngle) > 0.005) {
    bedroomDoorAngle += (bTargetAngle - bedroomDoorAngle) * Math.min(1, dt * 8);
    bedroomDoorPivot.rotation.y = bedroomDoorAngle;
    shadowsDirty = true;
  }
  const aTargetAngle = attachedOpen ? -1.48 : 0;
  if (Math.abs(attachedDoorAngle - aTargetAngle) > 0.005) {
    attachedDoorAngle += (aTargetAngle - attachedDoorAngle) * Math.min(1, dt * 8);
    attachedDoorPivot.rotation.y = attachedDoorAngle;
    shadowsDirty = true;
  }
  const gTargetScale = gateOpen ? 0.16 : 1.0;
  if (Math.abs(gateScaleX - gTargetScale) > 0.004) {
    gateScaleX += (gTargetScale - gateScaleX) * Math.min(1, dt * 7);
    gateSlidePivot.scale.x = gateScaleX;
    shadowsDirty = true;
  }
  if (shadowsDirty) {
    renderer.shadowMap.needsUpdate = true;
  }

  const nextRoom = detectRoom(camera.position);
  if (nextRoom !== lastRoomName) {
    lastRoomName = nextRoom;
    roomLabel.textContent = nextRoom;
  }
  if (composer) composer.render();
  else renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(renderPixelRatio(w, h));
  renderer.setSize(w, h);
  composer?.setPixelRatio(renderer.getPixelRatio());
  composer?.setSize(w, h);
});

animate();
