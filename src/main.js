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
const compactView = matchMedia('(max-width: 740px), (pointer: coarse), (orientation: landscape) and (max-height: 520px) and (max-width: 1100px)');
const facadeSky = new THREE.Color(0xb7c4cb);
const indoorSky = scene.background;

const resolutionScales = [1, 0.85, 0.70, 0.55];
let resolutionLevel = 0;

function renderPixelRatio(width, height) {
  const compact = compactView.matches;
  if (highQuality && !compact) return Math.min(window.devicePixelRatio, 1.35);
  const pixelBudget = compact ? (highQuality ? 850000 : 460000) : 1280 * 720;
  const maxDensity = compact ? (highQuality ? 1.2 : 0.95) : 1;
  return Math.min(window.devicePixelRatio, maxDensity, Math.sqrt(pixelBudget / (width * height))) * resolutionScales[resolutionLevel];
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({
    antialias: highQuality || !compactView.matches,
    powerPreference: 'high-performance'
  });
} catch (error) {
  const startButton = document.getElementById('start-btn');
  startButton.disabled = true;
  startButton.textContent = '3D rendering is unavailable';
  document.querySelector('#overlay .card p').textContent = 'Open the walkthrough in a browser with WebGL 2 enabled.';
  throw error;
}
renderer.setPixelRatio(renderPixelRatio(window.innerWidth, window.innerHeight));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = highQuality ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.90;
app.appendChild(renderer.domElement);

// Physically-Based Image-Based Lighting (IBL) for realistic tile/chrome/glass reflections
const pmremGenerator = new THREE.PMREMGenerator(renderer);
const roomEnvironment = new RoomEnvironment();
const envTexture = pmremGenerator.fromScene(roomEnvironment, 0.04).texture;
roomEnvironment.dispose();
scene.environment = envTexture;
scene.environmentIntensity = 0.34;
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
buildClutter(scene);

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
windowDaylight.shadow.normalBias = 0.018;
windowDaylight.shadow.radius = 2.8;
windowDaylight.shadow.intensity = 0.70;
scene.add(windowDaylight, windowDaylight.target);

const windowBounce = new THREE.PointLight(0xeef4fa, 0.85, 7.0, 1.45);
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
const livingFill = new THREE.PointLight(0xf3ead8, 0.30, 6.0, 1.5);
livingFill.position.set(-0.65, 2.40, 0.15);
scene.add(livingFill);

// Exterior Corridor Moody Angled Light (casting diagonal railing/frame shadows like Image 1)
const corridorLight = new THREE.SpotLight(0xc3d9ee, 8.0, 9.0, Math.PI * 0.38, 0.57, 1.3);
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
const parkingStreetLight = new THREE.DirectionalLight(0xfff5e4, 0);
parkingStreetLight.position.set(10.0, 0.5, 1.5);
parkingStreetLight.target.position.set(-4.0, -2.8, 2.5);
scene.add(parkingStreetLight, parkingStreetLight.target);
const parkingLights = [];
for (const [px, pz, col, inten] of [
  [-3.8, 3.2, 0xf2ede4, 3.8],
  [-0.5, 1.2, 0xfff3de, 4.2],
  [-7.5, 1.8, 0xe8ecf0, 3.6],
  [3.6, 1.5, 0xfff5e4, 4.8]
]) {
  const pl = new THREE.PointLight(col, inten, 9.5, 1.3);
  pl.position.set(px, -0.55, pz);
  pl.visible = false;
  parkingLights.push({ light: pl, intensity: inten });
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
const poojaBounce = new THREE.PointLight(0xd9d4c8, 0.22, 2.3, 1.6);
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
setInteriorLights(false);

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
    pos: new THREE.Vector3(-4.48, 1.54, 0.90),
    yaw: -1.74,
    pitch: -0.13,
    fov: 70,
    btnIndex: 0
  },
  living: {
    pos: new THREE.Vector3(-1.88, EYE_HEIGHT, 2.10),
    yaw: -1.07,
    pitch: -0.04,
    btnIndex: 1
  },
  yellowWall: {
    pos: new THREE.Vector3(-0.75, EYE_HEIGHT, 1.55),
    yaw: 0.04,
    pitch: -0.04,
    btnIndex: 2
  },
  dining: {
    pos: new THREE.Vector3(1.07, EYE_HEIGHT, 0.42),
    yaw: -Math.PI / 2,
    pitch: -0.075,
    fov: 69,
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
  },
  exterior: {
    pos: new THREE.Vector3(10.0, -2.88 + 1.58, 6.65),
    yaw: 0.78,
    pitch: 0.39,
    fov: 79,
    btnIndex: 16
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
  if (playerFloorY < -0.7) return;
  const { x, z } = camera.position;
  const doors = [
    [gateCollider, () => setGateOpen(!gateOpen)],
    [attachedDoorCollider, () => setAttachedDoor(!attachedOpen)],
    [bedroomDoorCollider, () => setBedroomDoor(!bedroomOpen)],
    [washroomDoorCollider, () => setWashroomDoor(!washroomOpen)]
  ];
  let closest = null;
  let distance = activeView === 'gate' ? 1.85 : 1.15;
  for (const [bounds, toggle] of doors) {
    const dx = x - THREE.MathUtils.clamp(x, bounds.minX, bounds.maxX);
    const dz = z - THREE.MathUtils.clamp(z, bounds.minZ, bounds.maxZ);
    const toDoor = Math.hypot(dx, dz);
    if (toDoor < distance) {
      closest = toggle;
      distance = toDoor;
    }
  }
  closest?.();
}

const presetButtons = Array.from(document.querySelectorAll('#presets button'));
const presetKeys = Object.keys(PRESETS);
const viewpointSelect = document.getElementById('viewpoint-select');
const viewpointOptions = presetButtons.map((button) => new Option(button.textContent, button.dataset.preset));
viewpointSelect.replaceChildren(...viewpointOptions);
let currentPresetIndex = 0;
let activeView = 'entry';

function applyPreset(name) {
  const p = PRESETS[name];
  if (!p) return;
  currentPresetIndex = p.btnIndex;
  activeView = name;
  requestRender();
  playerFloorY = name === 'parking' || name === 'exterior' ? -2.88 : 0;
  camera.position.copy(p.pos);
  viewpointSelect.value = name;
  adjustCameraProjection();
  yaw = p.yaw;
  pitch = p.pitch;
  if (name === 'washroom') {
    setWashroomDoor(true);
    washroomDoorAngle = 1.48;
    washroomDoorPivot.rotation.y = 1.48;
    renderer.shadowMap.needsUpdate = true;
  }
  if (name === 'bedroom') {
    setBedroomDoor(true);
    bedroomDoorAngle = -1.48;
    bedroomDoorPivot.rotation.y = -1.48;
    renderer.shadowMap.needsUpdate = true;
  }
  if (name === 'attachedWashroom') {
    setAttachedDoor(true);
    attachedDoorAngle = -1.48;
    attachedDoorPivot.rotation.y = -1.48;
    renderer.shadowMap.needsUpdate = true;
  }
  presetButtons.forEach((button, index) => {
    const selected = index === p.btnIndex;
    button.classList.toggle('active', selected);
    button.setAttribute('aria-pressed', String(selected));
  });
}

viewpointSelect.addEventListener('change', () => applyPreset(viewpointSelect.value));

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
const hud = document.getElementById('hud');
const touchStick = document.getElementById('touch-stick');
const stickThumb = touchStick.querySelector('span');
const torchButton = document.getElementById('touch-flashlight');
const lightsButton = document.getElementById('touch-lights');
const touchMove = new THREE.Vector2();
let stickPointer = null;
let lookPointer = null;
let stickCenterX = 0;
let stickCenterY = 0;
let stickRadius = 1;
let lookX = 0;
let lookY = 0;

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

function requestWalkthroughLock(isTouch) {
  overlay.classList.add('hidden');
  overlay.inert = true;
  hud.classList.add('playing');
  requestRender();
  if (!isTouch && !compactView.matches) safeRequestPointerLock();
}

startBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  requestWalkthroughLock(e.pointerType === 'touch');
});

renderer.domElement.addEventListener('click', (e) => {
  if (e.pointerType !== 'touch' && !compactView.matches && !pointerLocked && overlay.classList.contains('hidden')) {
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
    requestRender();
  } else if (isDragging) {
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    yaw -= dx * 0.004;
    pitch -= dy * 0.004;
    pitch = Math.max(-1.42, Math.min(1.42, pitch));
    requestRender();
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

function handleTouchLook(event) {
  if (event.pointerId !== lookPointer) return;
  yaw -= (event.clientX - lookX) * 0.0055;
  pitch = THREE.MathUtils.clamp(pitch - (event.clientY - lookY) * 0.0055, -1.42, 1.42);
  lookX = event.clientX;
  lookY = event.clientY;
  requestRender();
}

renderer.domElement.addEventListener('pointerdown', (event) => {
  if (event.pointerType !== 'touch' || lookPointer !== null || !hud.classList.contains('playing')) return;
  lookPointer = event.pointerId;
  lookX = event.clientX;
  lookY = event.clientY;
  renderer.domElement.setPointerCapture(event.pointerId);
});
renderer.domElement.addEventListener('pointermove', handleTouchLook);
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  renderer.domElement.addEventListener(eventName, (event) => {
    if (event.pointerId === lookPointer) lookPointer = null;
  });
}

function updateStick(event) {
  if (event.pointerId !== stickPointer) return;
  const dx = (event.clientX - stickCenterX) / stickRadius;
  const dy = (event.clientY - stickCenterY) / stickRadius;
  const distance = Math.hypot(dx, dy);
  const visibleDistance = Math.max(1, distance);
  stickThumb.style.translate = (dx / visibleDistance * stickRadius) + 'px ' + (dy / visibleDistance * stickRadius) + 'px';
  if (distance <= 0.14) {
    touchMove.set(0, 0);
  } else {
    const strength = (Math.min(distance, 1) - 0.14) / 0.86;
    touchMove.set(dx / distance * strength, -dy / distance * strength);
  }
  requestRender();
}
function resetStick() {
  stickPointer = null;
  touchMove.set(0, 0);
  stickThumb.style.translate = '';
  requestRender();
}

touchStick.addEventListener('pointerdown', (event) => {
  if (stickPointer !== null || event.button !== 0) return;
  event.preventDefault();
  const bounds = touchStick.getBoundingClientRect();
  stickPointer = event.pointerId;
  stickCenterX = bounds.left + bounds.width / 2;
  stickCenterY = bounds.top + bounds.height / 2;
  stickRadius = Math.max(1, bounds.width * 0.33);
  touchStick.setPointerCapture(event.pointerId);
  updateStick(event);
});
touchStick.addEventListener('pointermove', updateStick);
for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  touchStick.addEventListener(eventName, (event) => {
    if (event.pointerId === stickPointer) resetStick();
  });
}

function toggleRoomLights() {
  setInteriorLights(!interiorLightsOn);
  lightsButton.setAttribute('aria-pressed', String(interiorLightsOn));
  requestRender();
}

function toggleTorch() {
  toggleFlashlight();
  torchButton.setAttribute('aria-pressed', String(flashlightOn));
  requestRender();
}

document.getElementById('touch-door').addEventListener('click', () => {
  toggleNearestDoor();
  requestRender();
});
torchButton.addEventListener('click', toggleTorch);
lightsButton.addEventListener('click', toggleRoomLights);

const movementKeys = new Set(['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight']);
const keys = new Set();
window.addEventListener('keydown', (e) => {
  const code = e.code;
  if (!overlay.classList.contains('hidden') || e.target === viewpointSelect || e.ctrlKey || e.altKey || e.metaKey) return;
  if (movementKeys.has(code)) {
    e.preventDefault();
    keys.add(code);
  }
  requestRender();
  if (e.repeat) return;
  if (code === 'KeyE') toggleNearestDoor();
  if (code === 'KeyF') toggleTorch();
  if (code === 'KeyL') toggleRoomLights();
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
window.addEventListener('blur', clearMovement);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearMovement();
  else requestRender();
});

function clearMovement() {
  keys.clear();
  isDragging = false;
  lookPointer = null;
  resetStick();
}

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
      if (distSq === 0) {
        const sides = [pos.x - c.minX, c.maxX - pos.x, pos.z - c.minZ, c.maxZ - pos.z];
        const side = sides.indexOf(Math.min(...sides));
        if (side === 0) pos.x = c.minX - PLAYER_RADIUS;
        if (side === 1) pos.x = c.maxX + PLAYER_RADIUS;
        if (side === 2) pos.z = c.minZ - PLAYER_RADIUS;
        if (side === 3) pos.z = c.maxZ + PLAYER_RADIUS;
      } else {
        const dist = Math.sqrt(distSq);
        const overlap = PLAYER_RADIUS - dist;
        pos.x += (dx / dist) * overlap;
        pos.z += (dz / dist) * overlap;
      }
    }
  }
  if (onGround) {
    pos.x = Math.max(-14.8, Math.min(10.4, pos.x));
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
  if (playerFloorY < -2.2) return pos.x > 5.45 ? 'Maharshi Apartments — Street Front' : 'Ground Floor — Stilt Parking Lot';
  const presetLabels = {
    yellowWall: 'Yellow Wall',
    dining: 'Dining & Window Room',
    cupboard: 'Maroon Cupboard',
    kitchen: 'Kitchen',
    washroom: 'Washroom',
    guestBedroom: 'West Bedroom',
    attachedWashroom: 'Attached Master Washroom',
    staircase: 'Building Staircase'
  };
  if (activeView && presetLabels[activeView]) return presetLabels[activeView];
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
const forward = new THREE.Vector3();
const right = new THREE.Vector3();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _step = new THREE.Vector3();
let bobPhase = 0;
let lastRoomName = '';
let framePending = false;
let previousFrame = null;
let frameAverage = 1000 / 60;
let resolutionSamples = 0;
let lastShadowRefresh = -Infinity;
let shadowsPending = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function requestRender() {
  if (framePending || document.hidden) return;
  framePending = true;
  requestAnimationFrame(animate);
}

function adaptResolution(frameMs) {
  if (highQuality || frameMs < 5) return;
  frameAverage += (Math.min(frameMs, 100) - frameAverage) * 0.12;
  if (++resolutionSamples < 30) return;
  resolutionSamples = 0;
  const adjustment = frameAverage > 24 ? 1 : frameAverage < 17.4 ? -1 : 0;
  const level = THREE.MathUtils.clamp(resolutionLevel + adjustment, 0, resolutionScales.length - 1);
  if (level === resolutionLevel) return;
  resolutionLevel = level;
  renderer.setPixelRatio(renderPixelRatio(window.innerWidth, window.innerHeight));
}

function animate(now) {
  framePending = false;
  if (document.hidden) {
    previousFrame = null;
    return;
  }
  const frameMs = previousFrame === null ? 1000 / 60 : now - previousFrame;
  previousFrame = now;
  const dt = Math.min(frameMs / 1000, 0.05);

  // Apply look orientation
  _euler.set(pitch, yaw, 0, 'YXZ');
  camera.quaternion.setFromEuler(_euler);

  // Movement vector
  let moveZ = touchMove.y;
  let moveX = touchMove.x;
  if (keys.has('KeyW') || keys.has('ArrowUp')) moveZ += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) moveZ -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) moveX -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) moveX += 1;

  const moving = moveZ !== 0 || moveX !== 0;
  if (moving) {
    activeView = null;
    adaptResolution(frameMs);
    const speed = keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.2 : 1.85;
    forward.set(-Math.sin(yaw), 0, -Math.cos(yaw)).normalize();
    right.set(Math.cos(yaw), 0, -Math.sin(yaw)).normalize();

    _step
      .set(0, 0, 0)
      .addScaledVector(forward, moveZ)
      .addScaledVector(right, moveX)
      .clampLength(0, 1)
      .multiplyScalar(speed * dt);

    camera.position.x += _step.x;
    camera.position.z += _step.z;
    updateFloorHeight(camera.position);
    resolveCollisions(camera.position);

    bobPhase += dt * (speed > 2.5 ? 11 : 7.5);
    const bob = reducedMotion.matches ? 0 : Math.sin(bobPhase) * 0.019;
    camera.position.y = playerFloorY + EYE_HEIGHT + bob;
  } else {
    const targetY = playerFloorY + EYE_HEIGHT;
    camera.position.y += (targetY - camera.position.y) * (1 - Math.exp(-dt * 10));
  }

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
  shadowsPending ||= shadowsDirty;
  if (shadowsPending && (!shadowsDirty || now - lastShadowRefresh >= 85)) {
    renderer.shadowMap.needsUpdate = true;
    shadowsPending = false;
    lastShadowRefresh = now;
  }

  // Street daylight fades as the player leaves the open parking level.
  scene.background = playerFloorY < -2.2 && camera.position.x > 5.45 ? facadeSky : indoorSky;
  const parkingLightBlend = THREE.MathUtils.smoothstep(-playerFloorY, 0.35, 2.35);
  parkingStreetLight.visible = parkingLightBlend > 0;
  parkingStreetLight.intensity = 1.6 * parkingLightBlend;
  for (const { light, intensity } of parkingLights) {
    light.visible = parkingLightBlend > 0;
    light.intensity = intensity * parkingLightBlend;
  }

  const nextRoom = detectRoom(camera.position);
  if (nextRoom !== lastRoomName) {
    lastRoomName = nextRoom;
    roomLabel.textContent = nextRoom;
  }
  if (composer) composer.render();
  else renderer.render(scene, camera);
  const settling = Math.abs(camera.position.y - playerFloorY - EYE_HEIGHT) > 0.0005;
  if (moving || settling || shadowsDirty || shadowsPending) requestRender();
  else previousFrame = null;
}

function adjustCameraProjection() {
  const preferredFov = PRESETS[presetKeys[currentPresetIndex]].fov ?? 64;
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const portraitFov = THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(27)) / aspect));
  camera.aspect = aspect;
  camera.fov = compactView.matches ? Math.min(92, Math.max(preferredFov, portraitFov)) : preferredFov;
  camera.updateProjectionMatrix();
}

function resizeWalkthrough() {
  const w = window.innerWidth;
  const h = Math.max(1, window.innerHeight);
  adjustCameraProjection();
  renderer.setPixelRatio(renderPixelRatio(w, h));
  renderer.setSize(w, h);
  composer?.setPixelRatio(renderer.getPixelRatio());
  composer?.setSize(w, h);
  requestRender();
}
window.addEventListener('resize', resizeWalkthrough);
compactView.addEventListener('change', resizeWalkthrough);

applyPreset('entry');
