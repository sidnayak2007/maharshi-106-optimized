import * as THREE from 'three';

// Share maps whose drawing parameters and UV settings are identical.
function sharedTexture(draw) {
  const cache = new Map();
  return (...args) => {
    const key = JSON.stringify(args);
    if (!cache.has(key)) cache.set(key, draw(...args));
    return cache.get(key);
  };
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export const createPlasterBumpMap = sharedTexture((repeatX = 2, repeatY = 2) => {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const v = 96 + Math.floor(Math.random() * 64);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 1 + Math.random() * 2.5, 1 + Math.random() * 2.5);
  }
  drawGrimeBlobs(ctx, [
    { x: 180, y: 200, r: 120, color: 'rgba(105,105,105,0.22)' },
    { x: 380, y: 360, r: 140, color: 'rgba(155,155,155,0.20)' }
  ]);
  return finalizeTexture(canvas, { repeatX, repeatY, srgb: false });
});

export const createTileBumpMap = sharedTexture((repeatX = 4, repeatY = 4, grid = 2) => {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#dadada';
  ctx.fillRect(0, 0, 512, 512);
  const step = 512 / grid;
  ctx.strokeStyle = '#383838';
  ctx.lineWidth = 6;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  addNoise(ctx, 512, 512, 0.025, 1200);
  return finalizeTexture(canvas, { repeatX, repeatY, srgb: false });
});

export function createConcreteBumpMap(repeatX = 6, repeatY = 6) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 8000; i++) {
    const v = 70 + Math.floor(Math.random() * 115);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(Math.random() * 512, Math.random() * 512, 1.5 + Math.random() * 3.5, 1.5 + Math.random() * 3.5);
  }
  ctx.strokeStyle = 'rgba(40,40,40,0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(60, 80); ctx.lineTo(140, 190); ctx.lineTo(120, 290);
  ctx.moveTo(340, 210); ctx.lineTo(410, 330); ctx.lineTo(460, 440);
  ctx.stroke();
  return finalizeTexture(canvas, { repeatX, repeatY, srgb: false });
}

function addNoise(ctx, w, h, alpha = 0.05, count = 3500) {
  for (let i = 0; i < count; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 0.5 + Math.random() * 2.2;
    const dark = Math.random() > 0.45;
    ctx.fillStyle = dark ? `rgba(25,18,12,${alpha})` : `rgba(255,248,235,${alpha * 0.7})`;
    ctx.fillRect(x, y, r, r);
  }
}

function drawGrimeBlobs(ctx, blobs) {
  for (const blob of blobs) {
    ctx.save();
    ctx.translate(blob.x, blob.y);
    ctx.scale(blob.sx || 1, blob.sy || 1);
    const gradient = ctx.createRadialGradient(0, 0, blob.r * 0.06, 0, 0, blob.r);
    gradient.addColorStop(0, blob.color);
    gradient.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(-blob.r, -blob.r, 2 * blob.r, 2 * blob.r);
    ctx.restore();
  }
}

function addPlasterMottling(ctx, strength) {
  const baseY = [660, 716, 795, 861, 928, 970];
  const blobs = Array.from({ length: 65 }, (_, i) => ({
    x: Math.random() * 1024,
    y: baseY[i % baseY.length] + Math.random() * 48,
    r: 6 + Math.random() * 42,
    sx: 0.65 + Math.random() * 1.25,
    sy: 0.28 + Math.random() * 0.8,
    color: i % 4 ? 'rgba(75,42,25,' + strength + ')' : 'rgba(244,219,176,' + strength * 0.66 + ')'
  }));
  drawGrimeBlobs(ctx, blobs);
}

export const createCreamWallTexture = sharedTexture((variant = 'plain') => {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#ddd0b8';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle organic plaster variation & hairline aging
  drawGrimeBlobs(ctx, [
    { x: 220, y: 800, r: 280, color: 'rgba(95,78,56,0.08)', sx: 1.7, sy: 0.7 },
    { x: 760, y: 740, r: 260, color: 'rgba(85,70,50,0.07)', sx: 1.5, sy: 0.8 },
    { x: 500, y: 200, r: 300, color: 'rgba(245,238,224,0.12)', sx: 1.8, sy: 0.9 },
    { x: 350, y: 950, r: 340, color: 'rgba(65,52,38,0.09)', sx: 2.2, sy: 0.3 }
  ]);
  // Faint hairline plaster cracks
  ctx.strokeStyle = 'rgba(70,58,44,0.16)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(180, 140); ctx.lineTo(205, 220); ctx.lineTo(195, 310);
  ctx.moveTo(740, 260); ctx.lineTo(760, 340); ctx.lineTo(750, 410);
  ctx.stroke();

  if (variant === 'livingWest') {
    // Heavy dark sofa/furniture grime smear on North-West section (left wall in Image 3)
    drawGrimeBlobs(ctx, [
      { x: 220, y: 710, r: 220, color: 'rgba(42,32,22,0.28)', sx: 1.4, sy: 0.65 },
      { x: 380, y: 690, r: 190, color: 'rgba(38,28,18,0.24)', sx: 1.3, sy: 0.55 },
      { x: 140, y: 780, r: 170, color: 'rgba(48,36,24,0.22)', sx: 1.2, sy: 0.6 },
      { x: 280, y: 920, r: 220, color: 'rgba(45,35,25,0.16)', sx: 1.6, sy: 0.35 }
    ]);
    addPlasterMottling(ctx, 0.24);
  } else if (variant === 'dirtySwitch') {
    drawGrimeBlobs(ctx, [
      { x: 512, y: 512, r: 220, color: 'rgba(35,28,20,0.28)', sx: 1.2, sy: 1.0 }
    ]);
  }

  addNoise(ctx, 1024, 1024, 0.045, 5000);
  // Subtle ambient dirt gradient near skirting & ceiling corners
  const topGrad = ctx.createLinearGradient(0, 0, 0, 180);
  topGrad.addColorStop(0, 'rgba(35,28,20,0.18)');
  topGrad.addColorStop(1, 'rgba(35,28,20,0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, 1024, 180);
  const botGrad = ctx.createLinearGradient(0, 840, 0, 1024);
  botGrad.addColorStop(0, 'rgba(42,34,24,0)');
  botGrad.addColorStop(1, 'rgba(42,34,24,0.22)');
  ctx.fillStyle = botGrad;
  ctx.fillRect(0, 840, 1024, 184);
  return finalizeTexture(canvas);
});

export const createMustardWallTexture = sharedTexture((variant = 'plain') => {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#b77d2d';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle uneven paint roll texture
  drawGrimeBlobs(ctx, [
    { x: 260, y: 260, r: 300, color: 'rgba(220,165,65,0.14)', sx: 1.5, sy: 1.0 },
    { x: 780, y: 400, r: 280, color: 'rgba(130,80,18,0.12)', sx: 1.3, sy: 1.1 }
  ]);

  if (variant === 'livingBack') {
    // Broad horizontal smears and smaller moisture marks following the source wall.
    drawGrimeBlobs(ctx, [
      { x: 116, y: 747, r: 128, color: 'rgba(82,38,17,0.56)', sx: 1.38, sy: 0.54 },
      { x: 245, y: 754, r: 124, color: 'rgba(81,41,18,0.54)', sx: 1.32, sy: 0.55 },
      { x: 365, y: 768, r: 116, color: 'rgba(92,45,21,0.46)', sx: 1.14, sy: 0.43 },
      { x: 289, y: 882, r: 104, color: 'rgba(99,48,23,0.48)', sx: 1.22, sy: 0.46 },
      { x: 419, y: 908, r: 104, color: 'rgba(88,40,22,0.45)', sx: 1.30, sy: 0.45 },
      { x: 145, y: 581, r: 87, color: 'rgba(102,63,31,0.24)', sx: 1.35, sy: 0.68 },
      { x: 500, y: 648, r: 60, color: 'rgba(86,38,22,0.24)', sx: 1.08, sy: 0.63 }
    ]);
    addPlasterMottling(ctx, 0.23);
  }

  addNoise(ctx, 1024, 1024, 0.05, 5000);
  return finalizeTexture(canvas);
});

export const createDustyTileFloorTexture = sharedTexture((tone = 'main', repeatX = 6, repeatY = 6) => {
  const { canvas, ctx } = makeCanvas(1024, 1024);

  if (tone === 'corridor') {
    ctx.fillStyle = '#68706d';
    ctx.fillRect(0, 0, 1024, 1024);
    // Natural Kota stone & cement slab tonal variation
    const slabTones = ['rgba(128,134,128,0.22)', 'rgba(84,90,88,0.20)', 'rgba(112,116,110,0.18)', 'rgba(92,98,94,0.22)'];
    for (let gx = 0; gx < 2; gx++) {
      for (let gy = 0; gy < 2; gy++) {
        ctx.fillStyle = slabTones[(gx * 2 + gy) % 4];
        ctx.fillRect(gx * 512, gy * 512, 512, 512);
      }
    }
    drawGrimeBlobs(ctx, [
      { x: 300, y: 400, r: 290, color: 'rgba(26,30,28,0.28)', sx: 1.5, sy: 1.1 },
      { x: 760, y: 720, r: 260, color: 'rgba(175,175,165,0.16)', sx: 1.3, sy: 0.9 },
      { x: 480, y: 180, r: 220, color: 'rgba(42,38,32,0.22)', sx: 1.8, sy: 0.6 }
    ]);
    // Large stone slab seams
    ctx.strokeStyle = 'rgba(24,26,25,0.52)';
    ctx.lineWidth = 4;
    for (let i = 0; i <= 1024; i += 512) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
    }
    addNoise(ctx, 1024, 1024, 0.085, 7000);
  } else if (tone === 'passage') {
    ctx.fillStyle = '#4c4842';
    ctx.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 9500; i++) {
      ctx.fillStyle = Math.random() > 0.45 ? 'rgba(175,166,152,0.28)' : 'rgba(26,24,20,0.34)';
      ctx.fillRect(Math.random() * 1024, Math.random() * 1024, 2 + Math.random() * 3, 2 + Math.random() * 3);
    }
    addNoise(ctx, 1024, 1024, 0.04, 2000);
  } else {
    // Main apartment vitrified beige/cream tiles with subtle organic dust & specks
    ctx.fillStyle = '#aaa18f';
    ctx.fillRect(0, 0, 1024, 1024);

    // Very subtle tile-to-tile tone variation (2x2 grid per repeat)
    const tones = ['rgba(208,195,174,0.16)', 'rgba(178,165,144,0.14)', 'rgba(194,181,160,0.15)', 'rgba(168,155,136,0.16)'];
    for (let gx = 0; gx < 2; gx++) {
      for (let gy = 0; gy < 2; gy++) {
        ctx.fillStyle = tones[(gx * 2 + gy) % 4];
        ctx.fillRect(gx * 512, gy * 512, 512, 512);
      }
    }

    // Crisp narrow grout lines
    ctx.strokeStyle = 'rgba(92,82,68,0.38)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 1024; i += 512) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
    }

    // Soft broad dust sweep (no dark polka-dots)
    drawGrimeBlobs(ctx, [
      { x: 320, y: 310, r: 290, color: 'rgba(92,78,60,0.09)', sx: 1.7, sy: 1.1 },
      { x: 760, y: 690, r: 310, color: 'rgba(82,70,54,0.10)', sx: 1.5, sy: 1.4 }
    ]);

    // Fine scattered abandoned dirt specks, flakes & tiny debris
    for (let i = 0; i < 360; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      const w = 1.5 + Math.random() * 4.5;
      const h = 1.0 + Math.random() * 3.0;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.random() * Math.PI);
      ctx.fillStyle = Math.random() > 0.35 ? 'rgba(42,32,24,0.48)' : 'rgba(96,80,62,0.36)';
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    addNoise(ctx, 1024, 1024, 0.045, 5500);
  }

  return finalizeTexture(canvas, { repeatX, repeatY });
});

export const createGraniteSkirtingTexture = sharedTexture(() => {
  const { canvas, ctx } = makeCanvas(512, 128);
  ctx.fillStyle = '#7e7d78';
  ctx.fillRect(0, 0, 512, 128);
  for (let i = 0; i < 4000; i++) {
    const r = Math.random();
    ctx.fillStyle = r < 0.35 ? '#484844' : r < 0.7 ? '#a9a7a0' : '#2f2f2c';
    ctx.fillRect(Math.random() * 512, Math.random() * 128, 2, 2);
  }
  return finalizeTexture(canvas, { repeatX: 6, repeatY: 1 });
});

function seedTexture(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function createEntryPlasterTexture() {
  const { canvas, ctx } = makeCanvas(1024, 768);
  const paint = ctx.createLinearGradient(0, 0, 0, 768);
  paint.addColorStop(0, '#62676a');
  paint.addColorStop(0.55, '#737979');
  paint.addColorStop(1, '#515b5e');
  ctx.fillStyle = paint;
  ctx.fillRect(0, 0, 1024, 768);
  drawGrimeBlobs(ctx, [
    { x: 256, y: 601, r: 270, sx: 1.45, sy: 0.43, color: 'rgba(29,33,30,.42)' },
    { x: 701, y: 675, r: 263, sx: 1.5, sy: 0.42, color: 'rgba(31,32,26,.39)' },
    { x: 327, y: 182, r: 183, sx: 1.22, sy: 0.76, color: 'rgba(149,158,150,.24)' },
    { x: 862, y: 456, r: 128, sx: 0.30, sy: 1.65, color: 'rgba(46,42,31,.28)' }
  ]);
  const next = seedTexture(106);
  for (let i = 0; i < 1850; i++) {
    const x = next() * 1024;
    const y = next() * 768;
    const chip = next();
    ctx.fillStyle = i % 3 ? 'rgba(32,36,32,.15)' : 'rgba(183,185,171,.22)';
    ctx.fillRect(x, y, 0.8 + chip * 2.3, 0.7 + next() * (i < 140 ? 12 : 2));
  }
  return finalizeTexture(canvas);
}

export function createStainedGlassTexture() {
  const width = 768;
  const height = 768;
  const { canvas, ctx } = makeCanvas(width, height);
  const next = seedTexture(928);
  const palette = ['#b75d51', '#ce875a', '#dbaa71', '#92778f', '#487988', '#99635d', '#b2754a', '#d7b49c'];
  const columns = 19;
  const rows = 21;
  const vertices = Array.from({ length: rows + 1 }, (_, row) =>
    Array.from({ length: columns + 1 }, (_, column) => [
      (column + (column && column < columns ? (next() - 0.5) * 0.58 : 0)) * width / columns,
      (row + (row && row < rows ? (next() - 0.5) * 0.65 : 0)) * height / rows
    ])
  );
  ctx.fillStyle = '#221719';
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = '#2c2221';
  ctx.lineWidth = 4;
  ctx.lineJoin = 'round';
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const topLeft = vertices[row][column];
      const topRight = vertices[row][column + 1];
      const bottomLeft = vertices[row + 1][column];
      const bottomRight = vertices[row + 1][column + 1];
      const facets = (row + column) % 3
        ? [[topLeft, topRight, bottomRight, bottomLeft]]
        : [[topLeft, topRight, bottomLeft], [topRight, bottomRight, bottomLeft]];
      for (const facet of facets) {
        const base = palette[Math.floor(next() * palette.length)];
        const gradient = ctx.createLinearGradient(topLeft[0], topLeft[1], bottomRight[0], bottomRight[1]);
        gradient.addColorStop(0, base);
        gradient.addColorStop(1, palette[Math.floor(next() * palette.length)]);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.moveTo(...facet[0]);
        facet.slice(1).forEach((vertex) => ctx.lineTo(...vertex));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
  }
  for (const [x, y, radius] of [[151, 320, 43], [343, 112, 41], [644, 275, 48], [458, 337, 39]]) {
    for (const [scale, color] of [[1, '#c78a56'], [0.73, '#824f68'], [0.42, '#628e92']]) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, radius * scale, radius * scale * 0.83, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  addNoise(ctx, width, height, 0.055, 6800);
  return finalizeTexture(canvas);
}

export function createDiningGlassTexture() {
  const { canvas, ctx } = makeCanvas(192, 256);
  const light = ctx.createLinearGradient(0, 0, 0, 256);
  light.addColorStop(0, '#eef0eb');
  light.addColorStop(0.5, '#ccd5d8');
  light.addColorStop(1, '#a6b4ba');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, 192, 256);
  drawGrimeBlobs(ctx, [
    { x: 42, y: 192, r: 50, sx: 0.68, sy: 0.98, color: 'rgba(117,120,109,.13)' },
    { x: 145, y: 230, r: 45, sx: 0.91, sy: 0.74, color: 'rgba(103,128,133,.21)' }
  ]);
  addNoise(ctx, 192, 256, 0.033, 1800);
  return finalizeTexture(canvas);
}

export function createPlaidCurtainTexture() {
  const { canvas, ctx } = makeCanvas(512, 1024);
  ctx.fillStyle = '#d8d5c8';
  ctx.fillRect(0, 0, 512, 1024);

  // Broad checks from the reference fabric.
  for (let x = 0; x < 512; x += 144) {
    ctx.fillStyle = 'rgba(42, 74, 112, 0.72)';
    ctx.fillRect(x, 0, 69, 1024);
    ctx.fillStyle = 'rgba(72, 112, 152, 0.35)';
    ctx.fillRect(x + 77, 0, 13, 1024);
  }
  // Horizontal blue stripes
  for (let y = 0; y < 1024; y += 144) {
    ctx.fillStyle = 'rgba(38, 68, 106, 0.65)';
    ctx.fillRect(0, y, 512, 67);
    ctx.fillStyle = 'rgba(72, 112, 152, 0.3)';
    ctx.fillRect(0, y + 76, 512, 14);
  }
  // Dust near bottom hem
  const grad = ctx.createLinearGradient(0, 820, 0, 1024);
  grad.addColorStop(0, 'rgba(60,48,32,0)');
  grad.addColorStop(1, 'rgba(55,44,30,0.42)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 820, 512, 204);

  addNoise(ctx, 512, 1024, 0.04, 2000);
  return finalizeTexture(canvas);
}

export function createTeluguCalendarTexture() {
  const { canvas, ctx } = makeCanvas(512, 720);
  ctx.fillStyle = '#efe9dc';
  ctx.fillRect(0, 0, 512, 720);

  // Printed temple-calendar artwork with aged paper and muted ink.
  const ink = ctx.createLinearGradient(0, 20, 0, 415);
  ink.addColorStop(0, '#20192a');
  ink.addColorStop(1, '#3a2c44');
  ctx.fillStyle = ink;
  ctx.fillRect(18, 14, 476, 410);
  ctx.strokeStyle = '#675033';
  ctx.lineWidth = 3;
  ctx.strokeRect(28, 24, 456, 391);
  const gold = ctx.createLinearGradient(78, 20, 434, 385);
  gold.addColorStop(0, '#84603c');
  gold.addColorStop(0.38, '#b78d50');
  gold.addColorStop(0.68, '#dac18b');
  gold.addColorStop(1, '#785435');
  ctx.strokeStyle = gold;
  ctx.lineWidth = 27;
  ctx.beginPath();
  ctx.moveTo(94, 370);
  ctx.lineTo(94, 179);
  ctx.bezierCurveTo(97, 111, 186, 124, 256, 55);
  ctx.bezierCurveTo(326, 124, 415, 111, 418, 179);
  ctx.lineTo(418, 370);
  ctx.stroke();
  ctx.fillStyle = '#120e13';
  ctx.beginPath();
  ctx.ellipse(256, 212, 47, 61, 0, 0, Math.PI * 2);
  ctx.ellipse(256, 318, 96, 97, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#af895c';
  ctx.lineWidth = 5;
  for (const [width, height, center] of [[73, 37, 253], [92, 55, 266], [103, 62, 282]]) {
    ctx.beginPath();
    ctx.ellipse(256, center, width, height, 0, 0.12, Math.PI - 0.12);
    ctx.stroke();
    for (let i = 1; i < 20; i++) {
      const angle = Math.PI * i / 20;
      ctx.fillStyle = ['#b75f4d', '#d1bd90', '#ae9653', '#d6b38a'][i % 4];
      ctx.beginPath();
      ctx.ellipse(256 + Math.cos(angle) * width, center + Math.sin(angle) * height, 5, 6.5, angle, 0, 2 * Math.PI);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#cebc9b';
  ctx.fillRect(252, 195, 8, 29);
  ctx.fillRect(242, 194, 5, 18);
  ctx.fillRect(265, 194, 5, 18);
  ctx.fillStyle = '#b28a50';
  ctx.beginPath();
  ctx.moveTo(228, 181);
  ctx.lineTo(238, 147);
  ctx.lineTo(256, 127);
  ctx.lineTo(274, 147);
  ctx.lineTo(284, 181);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c0a369';
  ctx.fillRect(147, 369, 218, 17);

  ctx.fillStyle = '#d3bd9e';
  ctx.fillRect(16, 425, 480, 34);
  ctx.fillStyle = '#7d2e2c';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('శ్రీ కాళహస్తీశ్వర దేవస్థానం', 256, 450);

  // Calendar grid below
  ctx.fillStyle = '#d9c9af';
  ctx.fillRect(16, 462, 480, 242);
  ctx.strokeStyle = '#c5bdb0';
  ctx.lineWidth = 2;
  for (let c = 0; c <= 7; c++) {
    ctx.beginPath(); ctx.moveTo(24 + c * 66, 480); ctx.lineTo(24 + c * 66, 688); ctx.stroke();
  }
  for (let r = 0; r <= 5; r++) {
    ctx.beginPath(); ctx.moveTo(24, 480 + r * 41); ctx.lineTo(486, 480 + r * 41); ctx.stroke();
  }
  ctx.font = '14px sans-serif';
  let day = 1;
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 7; c++) {
      if (day <= 31) {
        ctx.fillStyle = c === 0 ? '#a82222' : '#33302c';
        ctx.fillText(String(day), 57 + c * 66, 506 + r * 41);
        day++;
      }
    }
  }
  addNoise(ctx, 512, 720, 0.10, 4500);
  return finalizeTexture(canvas);
}

export function createNewspaperTexture() {
  const { canvas, ctx } = makeCanvas(512, 640);
  ctx.fillStyle = '#b48753';
  ctx.fillRect(0, 0, 512, 640);
  ctx.fillStyle = '#2d2319';
  ctx.fillRect(24, 24, 464, 34);
  ctx.fillStyle = '#473828';
  // Columns of text lines & photo blocks
  for (let col = 0; col < 3; col++) {
    const x = 24 + col * 158;
    for (let y = 78; y < 600; y += 14) {
      if (col === 1 && y > 160 && y < 310) continue;
      ctx.fillRect(x, y, 138, 6);
    }
  }
  ctx.fillStyle = '#33281d';
  ctx.fillRect(182, 165, 144, 135);
  addNoise(ctx, 512, 640, 0.08, 2500);
  return finalizeTexture(canvas);
}

export function createPoojaTilesTexture(repeatX = 4, repeatY = 6) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#cbc1b0';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#5f5549';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 256) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  drawGrimeBlobs(ctx, [
    { x: 180, y: 180, r: 120, color: 'rgba(60,48,34,0.12)' },
    { x: 390, y: 380, r: 100, color: 'rgba(55,44,30,0.14)' }
  ]);
  addNoise(ctx, 512, 512, 0.05, 1500);
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export const createDeityTileTexture = sharedTexture((index = 0) => {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#d4cbb8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#625648';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 250);

  const bgColors = ['#8c2b22', '#263a6b', '#944a1c', '#6e2349'];
  ctx.fillStyle = bgColors[index % 4];
  ctx.fillRect(24, 24, 208, 208);

  // Ornate gold arch
  ctx.strokeStyle = '#e6b84c';
  ctx.lineWidth = 10;
  ctx.strokeRect(32, 32, 192, 192);

  // Deity silhouette + halo
  ctx.fillStyle = '#f5cb5c';
  ctx.beginPath();
  ctx.arc(128, 102, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = index === 1 ? '#1e161a' : '#d96b38';
  ctx.beginPath();
  ctx.arc(128, 106, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e89d3c';
  ctx.fillRect(92, 130, 72, 82);
  ctx.fillStyle = '#c42b2b';
  ctx.fillRect(102, 146, 52, 58);

  return finalizeTexture(canvas);
});

export const createDoorWoodTexture = sharedTexture((hex = '#523121', grime = true) => {
  const { canvas, ctx } = makeCanvas(512, 1024);
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 512, 1024);

  // Subtle painted surface variation & faint wood brush strokes (no harsh stripes)
  for (let i = 0; i < 120; i++) {
    const x = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.025)' : 'rgba(255,235,210,0.02)';
    ctx.fillRect(x, 0, 4 + Math.random() * 14, 1024);
  }

  if (grime) {
    drawGrimeBlobs(ctx, [
      { x: 380, y: 520, r: 155, color: 'rgba(26,18,12,0.30)', sx: 0.9, sy: 1.4 },
      { x: 256, y: 930, r: 230, color: 'rgba(28,20,14,0.28)', sx: 1.6, sy: 0.5 },
      { x: 220, y: 280, r: 190, color: 'rgba(48,38,28,0.12)', sx: 1.2, sy: 1.4 }
    ]);
  }
  addNoise(ctx, 512, 1024, 0.05, 3200);
  return finalizeTexture(canvas);
});

export function createDoor106PlaqueTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#291c13';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = '#c2984b';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 488, 232);

  ctx.fillStyle = '#dfc07c';
  ctx.textAlign = 'center';
  ctx.font = 'bold 42px Georgia, serif';
  ctx.fillText('MAHARSHI', 256, 102);

  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText('106', 256, 198);
  addNoise(ctx, 512, 256, 0.06, 900);
  return finalizeTexture(canvas);
}

export function createSoftSmudgeTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 120);
  grad.addColorStop(0, 'rgba(38,30,22,0.52)');
  grad.addColorStop(0.55, 'rgba(42,34,25,0.22)');
  grad.addColorStop(1, 'rgba(42,34,25,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return finalizeTexture(canvas);
}

export function createKitchenFruitTileTexture(variant = 0) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#ddd7cc';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#8b8275';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 252);

  if (variant === 0) {
    // Orange/mango cluster
    ctx.fillStyle = '#d96b1f';
    ctx.beginPath(); ctx.arc(118, 142, 46, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8a825';
    ctx.beginPath(); ctx.arc(154, 134, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#3c7a32';
    ctx.beginPath(); ctx.ellipse(128, 86, 28, 12, -0.4, 0, Math.PI * 2); ctx.fill();
  } else if (variant === 1) {
    // Fruit basket
    ctx.fillStyle = '#7a4b24';
    ctx.beginPath();
    ctx.arc(128, 135, 62, 0, Math.PI);
    ctx.fill();
    ctx.fillStyle = '#c9322c';
    ctx.beginPath(); ctx.arc(105, 118, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#6da832';
    ctx.beginPath(); ctx.arc(142, 116, 24, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8b62c';
    ctx.beginPath(); ctx.arc(124, 102, 20, 0, Math.PI * 2); ctx.fill();
  } else {
    // Bread & greens / red chilies
    ctx.fillStyle = '#b57b38';
    ctx.beginPath(); ctx.ellipse(122, 140, 48, 34, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c42923';
    ctx.beginPath(); ctx.ellipse(152, 118, 14, 38, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#477a34';
    ctx.fillRect(102, 88, 34, 14);
  }
  addNoise(ctx, 256, 256, 0.04, 500);
  return finalizeTexture(canvas);
}

export function createAmarsalBoxTexture(label = 'AMARSAL') {
  const { canvas, ctx } = makeCanvas(256, 384);
  ctx.fillStyle = '#e5cf9c';
  ctx.fillRect(0, 0, 256, 384);
  ctx.strokeStyle = '#9e2622';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 236, 364);

  // Red/maroon top brand band
  ctx.fillStyle = '#a82222';
  ctx.fillRect(18, 20, 220, 56);
  ctx.fillStyle = '#fff5d6';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 128, 56);

  // Inner oval portrait motif
  ctx.fillStyle = '#f2e8d2';
  ctx.beginPath(); ctx.ellipse(128, 220, 74, 110, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2d4b78';
  ctx.beginPath(); ctx.ellipse(128, 265, 48, 56, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c98e68';
  ctx.beginPath(); ctx.arc(128, 178, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f1614';
  ctx.beginPath(); ctx.arc(128, 168, 26, Math.PI, 0); ctx.fill();

  addNoise(ctx, 256, 384, 0.06, 900);
  return finalizeTexture(canvas);
}

export function createWashroomTilesTexture(hex = '#8a9299', repeatX = 4, repeatY = 5) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = hex;
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(32,34,38,0.48)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 256) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  drawGrimeBlobs(ctx, [
    { x: 160, y: 200, r: 120, color: 'rgba(28,24,20,0.14)' },
    { x: 380, y: 390, r: 110, color: 'rgba(32,26,22,0.15)' }
  ]);
  addNoise(ctx, 512, 512, 0.05, 1600);
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export function createDampCeilingTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#c8c0b4';
  ctx.fillRect(0, 0, 512, 512);
  drawGrimeBlobs(ctx, [
    { x: 180, y: 160, r: 140, color: 'rgba(65,58,50,0.34)', sx: 1.4, sy: 0.9 },
    { x: 360, y: 310, r: 150, color: 'rgba(55,48,42,0.30)', sx: 1.2, sy: 1.2 },
    { x: 250, y: 420, r: 110, color: 'rgba(85,78,70,0.25)', sx: 1.6, sy: 0.7 }
  ]);
  addNoise(ctx, 512, 512, 0.08, 2500);
  return finalizeTexture(canvas);
}

export function createLilacWallTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#b4a6b3';
  ctx.fillRect(0, 0, 1024, 1024);

  // Dark headboard/bed smudge on lower-left + general age patina along bottom
  drawGrimeBlobs(ctx, [
    { x: 220, y: 740, r: 220, color: 'rgba(42,34,38,0.34)', sx: 1.4, sy: 0.75 },
    { x: 340, y: 820, r: 190, color: 'rgba(48,38,42,0.26)', sx: 1.5, sy: 0.55 },
    { x: 640, y: 860, r: 260, color: 'rgba(55,46,50,0.16)', sx: 1.8, sy: 0.45 }
  ]);
  addNoise(ctx, 1024, 1024, 0.05, 4500);
  return finalizeTexture(canvas);
}

export function createBrocadeCurtainTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);
  ctx.fillStyle = '#473626';
  ctx.fillRect(0, 0, 256, 512);

  // Top grey fabric header band (exact match to Photos 2-4)
  ctx.fillStyle = '#8b8a82';
  ctx.fillRect(0, 0, 256, 62);
  ctx.fillStyle = '#625648';
  ctx.fillRect(0, 58, 256, 8);

  // Gold-tan floral damask/brocade motifs
  ctx.strokeStyle = '#b8965c';
  ctx.fillStyle = '#a38049';
  ctx.lineWidth = 3;
  for (let y = 95; y < 490; y += 56) {
    for (let x = 28; x < 245; x += 52) {
      ctx.beginPath();
      ctx.ellipse(x + ((y / 56) % 2 ? 18 : 0), y, 14, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + ((y / 56) % 2 ? 18 : 0), y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  addNoise(ctx, 256, 512, 0.05, 1000);
  return finalizeTexture(canvas);
}

export function createTeakWardrobeTexture() {
  const { canvas, ctx } = makeCanvas(512, 1024);
  ctx.fillStyle = '#8a4c22';
  ctx.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * 512;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(35,16,6,0.16)' : 'rgba(220,155,88,0.10)';
    ctx.fillRect(x, 0, 1.5 + Math.random() * 4, 1024);
  }
  addNoise(ctx, 512, 1024, 0.035, 1800);
  return finalizeTexture(canvas);
}

export function createGuestLilacWallTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#afa2af';
  ctx.fillRect(0, 0, 1024, 1024);

  // Distinct circular brown smudge on center-left + right-side moisture smudges (Photo 2)
  drawGrimeBlobs(ctx, [
    { x: 380, y: 690, r: 95, color: 'rgba(72,38,24,0.42)', sx: 1.0, sy: 0.9 },
    { x: 820, y: 680, r: 160, color: 'rgba(56,42,40,0.28)', sx: 1.3, sy: 0.8 },
    { x: 520, y: 420, r: 240, color: 'rgba(65,56,64,0.14)', sx: 1.6, sy: 1.2 }
  ]);
  addNoise(ctx, 1024, 1024, 0.06, 4800);
  return finalizeTexture(canvas);
}

export function createTerracottaTilesTexture(repeatX = 4, repeatY = 2) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#6e2e24';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(28,14,10,0.55)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 256) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  // White hard-water / soap residue streaks
  drawGrimeBlobs(ctx, [
    { x: 140, y: 240, r: 120, color: 'rgba(225,220,210,0.28)', sx: 0.7, sy: 1.7 },
    { x: 370, y: 260, r: 110, color: 'rgba(218,214,205,0.24)', sx: 0.8, sy: 1.6 }
  ]);
  addNoise(ctx, 512, 512, 0.06, 1800);
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export function createCreamStreakedTilesTexture(repeatX = 5, repeatY = 4) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#cfc5b4';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = 'rgba(72,62,52,0.48)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 256) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }
  drawGrimeBlobs(ctx, [
    { x: 160, y: 310, r: 140, color: 'rgba(95,78,62,0.22)', sx: 1.3, sy: 1.1 },
    { x: 390, y: 280, r: 130, color: 'rgba(88,72,58,0.20)', sx: 1.1, sy: 1.4 }
  ]);
  addNoise(ctx, 512, 512, 0.05, 1600);
  return finalizeTexture(canvas, { repeatX, repeatY });
}

export function createGaneshaPlaqueTexture() {
  const { canvas, ctx } = makeCanvas(256, 320);
  // Sky-blue devotional backdrop + thin yellow/orange frame
  ctx.fillStyle = '#3da3e0';
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#f2c249';
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 242, 306);

  // Decorative top halo / arch
  ctx.fillStyle = '#e8682c';
  ctx.beginPath();
  ctx.arc(128, 108, 62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7d860';
  ctx.beginPath();
  ctx.arc(128, 108, 44, 0, Math.PI * 2);
  ctx.fill();

  // Stylized Ganesha crown, head, trunk & saffron dhoti
  ctx.fillStyle = '#d98a5c';
  ctx.beginPath();
  ctx.arc(128, 118, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(98, 118, 12, 20, 0.2, 0, Math.PI * 2);
  ctx.ellipse(158, 118, 12, 20, -0.2, 0, Math.PI * 2);
  ctx.fill();
  // Crown
  ctx.fillStyle = '#e8b62c';
  ctx.beginPath();
  ctx.moveTo(106, 94); ctx.lineTo(128, 56); ctx.lineTo(150, 94); ctx.closePath();
  ctx.fill();
  // Trunk & body
  ctx.fillStyle = '#d98a5c';
  ctx.fillRect(122, 126, 12, 34);
  ctx.fillStyle = '#d93c2c';
  ctx.fillRect(92, 152, 72, 92);
  ctx.fillStyle = '#f5c742';
  ctx.fillRect(98, 204, 60, 40);

  // Red footer banner
  ctx.fillStyle = '#9e1c20';
  ctx.fillRect(16, 276, 224, 28);
  return finalizeTexture(canvas);
}

export function createTealWireMeshTexture(repeatX = 6, repeatY = 8) {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = '#1f7087';
  ctx.lineWidth = 10;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }
  const tex = finalizeTexture(canvas, { repeatX, repeatY });
  return tex;
}

export function createCementSackTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#dad4c8';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#a82226';
  ctx.fillRect(24, 90, 208, 18);
  ctx.fillStyle = '#22201e';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Zuari Cement', 128, 146);
  addNoise(ctx, 256, 256, 0.08, 1400);
  return finalizeTexture(canvas);
}

export function createLicensePlateTexture(text = 'MH12ZC8076') {
  const { canvas, ctx } = makeCanvas(256, 64);
  ctx.fillStyle = '#f2efe8';
  ctx.fillRect(0, 0, 256, 64);
  ctx.strokeStyle = '#222';
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, 250, 58);
  ctx.fillStyle = '#151515';
  ctx.font = 'bold 28px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, 42);
  return finalizeTexture(canvas);
}


export function createStairStoneTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const next = seedTexture(381);
  ctx.fillStyle = '#a6a295';
  ctx.fillRect(0, 0, 256, 256);
  drawGrimeBlobs(ctx, [
    { x: 52, y: 58, r: 80, sx: 1.1, sy: 0.53, color: 'rgba(77,72,61,.20)' },
    { x: 166, y: 188, r: 86, sx: 1.14, sy: 0.60, color: 'rgba(65,66,58,.12)' }
  ]);
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 5 ? 'rgba(60,54,48,.20)' : 'rgba(231,223,204,.27)';
    const size = 0.45 + next() * 1.65;
    ctx.fillRect(next() * 256, next() * 256, size, size * 0.68);
  }
  ctx.strokeStyle = 'rgba(71,68,63,.17)';
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(0, 106);
  ctx.lineTo(47, 117);
  ctx.lineTo(90, 108);
  ctx.lineTo(130, 128);
  ctx.lineTo(191, 137);
  ctx.lineTo(256, 125);
  ctx.stroke();
  return finalizeTexture(canvas);
}

export function createStiltConcreteTexture() {
  const { canvas, ctx } = makeCanvas(768, 512);
  ctx.fillStyle = '#81796d';
  ctx.fillRect(0, 0, 768, 512);
  drawGrimeBlobs(ctx, [
    { x: 570, y: 342, r: 130, sx: 1.6, sy: 0.36, color: 'rgba(41,39,31,.46)' },
    { x: 358, y: 256, r: 206, sx: 1.1, sy: 0.55, color: 'rgba(51,45,37,.35)' },
    { x: 245, y: 118, r: 160, sx: 1.2, sy: 0.51, color: 'rgba(192,172,145,.23)' },
    { x: 616, y: 95, r: 63, sx: 0.50, sy: 1.40, color: 'rgba(37,33,27,.40)' },
    { x: 91, y: 358, r: 93, sx: 1.6, sy: 0.57, color: 'rgba(42,36,29,.38)' }
  ]);
  for (const x of [172, 385, 600]) {
    ctx.fillStyle = 'rgba(63,57,49,.51)';
    ctx.fillRect(x, 0, 1, 512);
    ctx.fillStyle = 'rgba(192,181,161,.24)';
    ctx.fillRect(x + 1, 0, 1, 512);
  }
  ctx.strokeStyle = 'rgba(61,51,44,.38)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(384, 140);
  ctx.lineTo(427, 151);
  ctx.lineTo(456, 145);
  ctx.lineTo(491, 154);
  ctx.lineTo(509, 175);
  ctx.lineTo(556, 171);
  ctx.stroke();
  addNoise(ctx, 768, 512, 0.12, 9700);
  return finalizeTexture(canvas);
}
