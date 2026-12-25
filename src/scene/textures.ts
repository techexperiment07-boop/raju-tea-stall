import * as THREE from 'three';

function createCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor = true,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

// Deterministic pseudo-random helper so textures look authentic and consistent
function seededRandom(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface StallTextures {
  signboard: THREE.CanvasTexture;
  tarpaulin: THREE.CanvasTexture;
  tarpaulinBump: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  granite: THREE.CanvasTexture;
  graniteRough: THREE.CanvasTexture;
  interiorWallpaper: THREE.CanvasTexture;
  plywoodCeiling: THREE.CanvasTexture;
  woodPlank: THREE.CanvasTexture;
  woodBump: THREE.CanvasTexture;
  groundEarth: THREE.CanvasTexture;
  groundBump: THREE.CanvasTexture;
  corrugatedBlue: THREE.CanvasTexture;
  corrugatedBump: THREE.CanvasTexture;
  qrCard: THREE.CanvasTexture;
  bakeryPoster: THREE.CanvasTexture;
  sachetRed: THREE.CanvasTexture;
  sachetBlue: THREE.CanvasTexture;
  sachetYellow: THREE.CanvasTexture;
  cabinetBack: THREE.CanvasTexture;
  rajuShirt: THREE.CanvasTexture;
  gamchha: THREE.CanvasTexture;
  steamSprite: THREE.CanvasTexture;
  bottleCrateSide: THREE.CanvasTexture;
  chillerFront: THREE.CanvasTexture;
  oilDrum: THREE.CanvasTexture;
  dispose: () => void;
}

export function createStallTextures(): StallTextures {
  const created: THREE.CanvasTexture[] = [];
  const reg = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Main Signboard: Faithful recreation of "RAJU TEA SHOP · 9073720864"
  // Matches exact dark-navy sides, halftone blue dot backdrop, chilled cola glasses, and center blue panel
  const [sbC, sb] = createCanvas(2048, 460);
  // Deep navy-charcoal base
  sb.fillStyle = '#1c2432';
  sb.fillRect(0, 0, 2048, 460);

  // Subtle vertical weathered shading
  const sideGrad = sb.createLinearGradient(0, 0, 0, 460);
  sideGrad.addColorStop(0, 'rgba(30,45,68,0.65)');
  sideGrad.addColorStop(0.5, 'rgba(18,24,34,0.1)');
  sideGrad.addColorStop(1, 'rgba(12,14,18,0.65)');
  sb.fillStyle = sideGrad;
  sb.fillRect(0, 0, 2048, 460);

  // Halftone blue dot burst behind left and right cola glass panels
  const drawSidePanel = (cx: number, glassX: number) => {
    for (let r = 20; r < 270; r += 16) {
      const count = Math.floor(r * 0.36);
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const dx = cx + Math.cos(a) * r * 1.1;
        const dy = 230 + Math.sin(a) * r * 0.88;
        if (dx < 10 || dx > 2038 || dy < 10 || dy > 450) continue;
        if ((cx < 1024 && dx > 730) || (cx > 1024 && dx < 1318)) continue;
        const alpha = Math.max(0.06, 0.55 - r / 540);
        sb.fillStyle = `rgba(98, 162, 224, ${alpha.toFixed(3)})`;
        sb.beginPath();
        sb.arc(dx, dy, Math.max(1.5, 5.2 - r / 68), 0, Math.PI * 2);
        sb.fill();
      }
    }

    // Stylized chilled cola glass
    sb.save();
    sb.translate(glassX, 240);
    sb.beginPath();
    sb.moveTo(-78, -172);
    sb.lineTo(78, -172);
    sb.lineTo(54, 185);
    sb.lineTo(-54, 185);
    sb.closePath();
    const gGrad = sb.createLinearGradient(0, -170, 0, 180);
    gGrad.addColorStop(0, '#c89b6e');
    gGrad.addColorStop(0.2, '#4a2b1c');
    gGrad.addColorStop(0.7, '#1f120d');
    gGrad.addColorStop(1, '#5d3724');
    sb.fillStyle = gGrad;
    sb.fill();
    sb.lineWidth = 4;
    sb.strokeStyle = 'rgba(220,235,248,0.45)';
    sb.stroke();

    // Fizz bubbles highlight rim
    sb.fillStyle = 'rgba(235,220,198,0.22)';
    sb.fillRect(-66, -158, 132, 18);

    // Classic tricolor circular emblem (stylized vintage fizz mark)
    sb.beginPath();
    sb.arc(0, -18, 52, 0, Math.PI * 2);
    sb.fillStyle = '#f2f4f7';
    sb.fill();
    sb.save();
    sb.clip();
    sb.fillStyle = '#c83436';
    sb.beginPath();
    sb.arc(0, -40, 56, 0, Math.PI * 2);
    sb.fill();
    sb.fillStyle = '#24589c';
    sb.beginPath();
    sb.arc(0, 38, 60, 0, Math.PI * 2);
    sb.fill();
    sb.restore();
    sb.fillStyle = '#1e2c44';
    sb.font = '700 22px "Plus Jakarta Sans", sans-serif';
    sb.textAlign = 'center';
    sb.textBaseline = 'middle';
    sb.fillText('COLD', 0, -17);
    sb.restore();

    // Subtle graphic curved silhouette banner text
    sb.save();
    sb.translate(cx + (cx < 1024 ? 140 : 120), 260);
    sb.strokeStyle = 'rgba(130, 178, 222, 0.25)';
    sb.lineWidth = 2;
    sb.beginPath();
    sb.arc(0, 0, 125, -Math.PI * 0.7, Math.PI * 0.4);
    sb.stroke();
    sb.fillStyle = 'rgba(218, 232, 246, 0.85)';
    sb.font = '600 18px "Plus Jakarta Sans", sans-serif';
    sb.textAlign = 'center';
    sb.fillText('CHILLED DRINKS', 0, -4);
    sb.fillStyle = 'rgba(180, 206, 232, 0.6)';
    sb.font = '500 14px "IBM Plex Mono", monospace';
    sb.fillText('AVAILABLE HERE', 0, 20);
    sb.restore();
  };

  drawSidePanel(330, 195);
  drawSidePanel(1640, 1500);

  // Center cornflower-blue RAJU TEA SHOP panel
  const centerGrad = sb.createLinearGradient(740, 0, 1308, 460);
  centerGrad.addColorStop(0, '#3e6292');
  centerGrad.addColorStop(0.5, '#4c74ab');
  centerGrad.addColorStop(1, '#395a88');
  sb.fillStyle = centerGrad;
  sb.fillRect(745, 0, 558, 460);

  // Subtle vertical seam lines on flex banner
  sb.fillStyle = 'rgba(10, 16, 28, 0.35)';
  sb.fillRect(743, 0, 4, 460);
  sb.fillRect(1301, 0, 4, 460);

  // Main "RAJU / TEA SHOP" bold white lettering
  sb.fillStyle = '#f2f4f7';
  sb.shadowColor = 'rgba(10, 18, 34, 0.45)';
  sb.shadowBlur = 10;
  sb.textAlign = 'center';
  sb.textBaseline = 'middle';
  sb.font = '800 84px "Plus Jakarta Sans", sans-serif';
  sb.fillText('RAJU', 1024, 218);
  sb.font = '800 72px "Plus Jakarta Sans", sans-serif';
  sb.fillText('TEA SHOP', 1024, 304);
  sb.shadowBlur = 0;

  // Smaller mounted grey-blue top placard matching real photo overlay (cleanly showing phone & teacup)
  sb.fillStyle = 'rgba(72, 92, 120, 0.96)';
  sb.fillRect(884, 22, 280, 122);
  sb.strokeStyle = 'rgba(224, 234, 246, 0.42)';
  sb.lineWidth = 3;
  sb.strokeRect(884, 22, 280, 122);

  // Teacup glyph centered cleanly above phone number
  sb.strokeStyle = '#f4f6f8';
  sb.lineWidth = 3;
  sb.beginPath();
  sb.roundRect(1002, 52, 38, 28, [2, 2, 11, 11]);
  sb.stroke();
  sb.beginPath();
  sb.arc(1042, 65, 8, -Math.PI / 2, Math.PI / 2);
  sb.stroke();
  sb.beginPath();
  sb.moveTo(996, 86);
  sb.lineTo(1046, 86);
  sb.stroke();
  sb.lineWidth = 2;
  sb.beginPath();
  sb.moveTo(1013, 47);
  sb.quadraticCurveTo(1009, 39, 1015, 33);
  sb.moveTo(1027, 47);
  sb.quadraticCurveTo(1023, 39, 1029, 33);
  sb.stroke();

  // Exact phone number from real shop photograph!
  sb.fillStyle = '#f8f2e8';
  sb.font = '600 29px "IBM Plex Mono", monospace';
  sb.fillText('9073720864', 1024, 118);

  // Light weathering & dust patina along bottom edge
  const randSB = seededRandom(42);
  for (let i = 0; i < 650; i++) {
    const x = randSB() * 2048;
    const y = randSB() * 460;
    const r = 1 + randSB() * 8;
    sb.fillStyle = `rgba(38, 30, 22, ${(randSB() * 0.08).toFixed(3)})`;
    sb.beginPath();
    sb.arc(x, y, r, 0, Math.PI * 2);
    sb.fill();
  }
  // Rust streak on bottom center edge just like photo
  const rustGrad = sb.createLinearGradient(0, 405, 0, 460);
  rustGrad.addColorStop(0, 'rgba(130, 78, 38, 0.0)');
  rustGrad.addColorStop(1, 'rgba(122, 70, 32, 0.55)');
  sb.fillStyle = rustGrad;
  sb.fillRect(920, 405, 320, 55);

  const signboard = reg(finalizeTexture(sbC, true));

  // 2. Dark folded charcoal tarpaulin awning
  const [tpC, tp] = createCanvas(1024, 512);
  const [tpBC, tpB] = createCanvas(1024, 512);
  tp.fillStyle = '#383634';
  tp.fillRect(0, 0, 1024, 512);
  tpB.fillStyle = '#808080';
  tpB.fillRect(0, 0, 1024, 512);

  const randTp = seededRandom(77);
  for (let i = 0; i < 42; i++) {
    const x = randTp() * 1024;
    const y = randTp() * 512;
    const w = 140 + randTp() * 240;
    const ang = (randTp() - 0.5) * 0.55;
    tp.save();
    tp.translate(x, y);
    tp.rotate(ang);
    const fold = tp.createLinearGradient(0, -18, 0, 18);
    fold.addColorStop(0, 'rgba(0,0,0,0.45)');
    fold.addColorStop(0.5, 'rgba(115,112,108,0.22)');
    fold.addColorStop(1, 'rgba(0,0,0,0.35)');
    tp.fillStyle = fold;
    tp.fillRect(-w / 2, -18, w, 36);
    tp.restore();

    tpB.save();
    tpB.translate(x, y);
    tpB.rotate(ang);
    const foldB = tpB.createLinearGradient(0, -18, 0, 18);
    foldB.addColorStop(0, '#3a3a3a');
    foldB.addColorStop(0.5, '#d4d4d4');
    foldB.addColorStop(1, '#444444');
    tpB.fillStyle = foldB;
    tpB.fillRect(-w / 2, -18, w, 36);
    tpB.restore();
  }
  const tarpaulin = reg(finalizeTexture(tpC, true, 2, 1));
  const tarpaulinBump = reg(finalizeTexture(tpBC, false, 2, 1));

  // 3. Weathered concrete / ash-stained chulha plaster
  const [cnC, cn] = createCanvas(512, 512);
  const [cnBC, cnB] = createCanvas(512, 512);
  cn.fillStyle = '#aba396';
  cn.fillRect(0, 0, 512, 512);
  cnB.fillStyle = '#808080';
  cnB.fillRect(0, 0, 512, 512);
  const randCn = seededRandom(123);
  for (let i = 0; i < 4200; i++) {
    const x = randCn() * 512;
    const y = randCn() * 512;
    const r = 1 + randCn() * 9;
    const shade = Math.floor(95 + randCn() * 95);
    const alpha = 0.04 + randCn() * 0.14;
    cn.fillStyle = `rgba(${shade}, ${shade - 8}, ${shade - 16}, ${alpha.toFixed(3)})`;
    cn.beginPath();
    cn.arc(x, y, r, 0, Math.PI * 2);
    cn.fill();

    const bv = Math.floor(70 + randCn() * 120);
    cnB.fillStyle = `rgba(${bv},${bv},${bv},${(alpha * 1.4).toFixed(3)})`;
    cnB.beginPath();
    cnB.arc(x, y, r * 0.8, 0, Math.PI * 2);
    cnB.fill();
  }
  // Warm tea/soot streaks
  for (let i = 0; i < 24; i++) {
    const x = randCn() * 512;
    const g = cn.createLinearGradient(x, 0, x, 380);
    g.addColorStop(0, 'rgba(98, 72, 42, 0.24)');
    g.addColorStop(1, 'rgba(98, 72, 42, 0)');
    cn.fillStyle = g;
    cn.fillRect(x, 0, 6 + randCn() * 18, 380);
  }
  const concrete = reg(finalizeTexture(cnC, true, 1.5, 1.5));
  const concreteBump = reg(finalizeTexture(cnBC, false, 1.5, 1.5));

  // 4. Speckled green-black granite/terrazzo counter slab (exact match to photo!)
  const [grC, gr] = createCanvas(512, 512);
  const [grRC, grR] = createCanvas(512, 512);
  gr.fillStyle = '#33423b';
  gr.fillRect(0, 0, 512, 512);
  grR.fillStyle = '#505050';
  grR.fillRect(0, 0, 512, 512);
  const randGr = seededRandom(55);
  const chipColors = ['#18231e', '#263830', '#485b51', '#7d8f7e', '#b5c1b0', '#202b28', '#5c6b5c'];
  for (let i = 0; i < 3600; i++) {
    const x = randGr() * 512;
    const y = randGr() * 512;
    const sz = 1.5 + randGr() * 6.5;
    gr.fillStyle = chipColors[Math.floor(randGr() * chipColors.length)];
    gr.beginPath();
    gr.ellipse(x, y, sz, sz * (0.45 + randGr() * 0.6), randGr() * Math.PI, 0, Math.PI * 2);
    gr.fill();

    const rv = Math.floor(45 + randGr() * 90);
    grR.fillStyle = `rgb(${rv},${rv},${rv})`;
    grR.fillRect(x, y, sz, sz);
  }
  const granite = reg(finalizeTexture(grC, true, 1.6, 1.1));
  const graniteRough = reg(finalizeTexture(grRC, false, 1.6, 1.1));

  // 5. Cream & peach repeating floral/marble patterned interior wall (exact match to IMG_20261204_082456!)
  const [wpC, wp] = createCanvas(512, 512);
  wp.fillStyle = '#eadcd2';
  wp.fillRect(0, 0, 512, 512);
  const step = 64;
  for (let y = 0; y < 512; y += step) {
    for (let x = 0; x < 512; x += step) {
      const cx = x + ((y / step) % 2 === 0 ? 16 : 48);
      const cy = y + 32;
      // Soft swirling marble-leaf motif
      wp.fillStyle = 'rgba(196, 134, 108, 0.42)';
      wp.beginPath();
      wp.ellipse(cx, cy, 24, 14, -0.5, 0, Math.PI * 2);
      wp.fill();
      wp.fillStyle = 'rgba(148, 88, 66, 0.34)';
      wp.beginPath();
      wp.ellipse(cx - 8, cy + 10, 18, 9, 0.7, 0, Math.PI * 2);
      wp.fill();
      wp.fillStyle = 'rgba(246, 238, 228, 0.68)';
      wp.beginPath();
      wp.ellipse(cx + 8, cy - 8, 16, 10, -0.2, 0, Math.PI * 2);
      wp.fill();
    }
  }
  const interiorWallpaper = reg(finalizeTexture(wpC, true, 3.5, 2.2));

  // 6. Warm brown-ochre plywood drop ceiling
  const [plC, pl] = createCanvas(512, 512);
  const plGrad = pl.createLinearGradient(0, 0, 512, 512);
  plGrad.addColorStop(0, '#724f36');
  plGrad.addColorStop(0.5, '#8a6242');
  plGrad.addColorStop(1, '#5e3f28');
  pl.fillStyle = plGrad;
  pl.fillRect(0, 0, 512, 512);
  pl.strokeStyle = 'rgba(32, 18, 10, 0.32)';
  pl.lineWidth = 3;
  pl.strokeRect(4, 4, 248, 248);
  pl.strokeRect(260, 4, 248, 248);
  pl.strokeRect(4, 260, 248, 248);
  pl.strokeRect(260, 260, 248, 248);
  const plywoodCeiling = reg(finalizeTexture(plC, true, 2, 1.5));

  // 7. Weathered dark teakwood bench planks
  const [wdC, wd] = createCanvas(512, 512);
  const [wdBC, wdB] = createCanvas(512, 512);
  wd.fillStyle = '#5c4636';
  wd.fillRect(0, 0, 512, 512);
  wdB.fillStyle = '#808080';
  wdB.fillRect(0, 0, 512, 512);
  const randWd = seededRandom(88);
  for (let y = 0; y < 512; y += 2) {
    const delta = Math.floor((randWd() - 0.5) * 28);
    wd.fillStyle = `rgb(${96 + delta}, ${72 + Math.floor(delta * 0.8)}, ${54 + Math.floor(delta * 0.65)})`;
    wd.fillRect(0, y, 512, 2);
    const bv = Math.floor(128 + delta * 1.8);
    wdB.fillStyle = `rgb(${bv},${bv},${bv})`;
    wdB.fillRect(0, y, 512, 2);
  }
  // Plank seams
  wd.fillStyle = 'rgba(20, 14, 10, 0.68)';
  wd.fillRect(0, 168, 512, 4);
  wd.fillRect(0, 340, 512, 4);
  const woodPlank = reg(finalizeTexture(wdC, true, 1.5, 1));
  const woodBump = reg(finalizeTexture(wdBC, false, 1.5, 1));

  // 8. Kolkata street dry earth, dust, subtle coal ash & pebbles
  const [geC, ge] = createCanvas(1024, 1024);
  const [geBC, geB] = createCanvas(1024, 1024);
  ge.fillStyle = '#8a7f70';
  ge.fillRect(0, 0, 1024, 1024);
  geB.fillStyle = '#808080';
  geB.fillRect(0, 0, 1024, 1024);
  const randGe = seededRandom(314);
  for (let i = 0; i < 8500; i++) {
    const x = randGe() * 1024;
    const y = randGe() * 1024;
    const r = 1.5 + randGe() * 18;
    const base = 102 + Math.floor(randGe() * 68);
    ge.fillStyle = `rgba(${base + 8}, ${base}, ${base - 14}, ${(0.04 + randGe() * 0.14).toFixed(3)})`;
    ge.beginPath();
    ge.arc(x, y, r, 0, Math.PI * 2);
    ge.fill();
    const bv = 90 + Math.floor(randGe() * 80);
    geB.fillStyle = `rgba(${bv},${bv},${bv},0.16)`;
    geB.beginPath();
    geB.arc(x, y, r * 0.7, 0, Math.PI * 2);
    geB.fill();
  }
  const groundEarth = reg(finalizeTexture(geC, true, 6, 6));
  const groundBump = reg(finalizeTexture(geBC, false, 6, 6));

  // 9. Painted sky-blue tin shutters
  const [cbC, cb] = createCanvas(512, 256);
  const [cbBC, cbB] = createCanvas(512, 256);
  cb.fillStyle = '#9dbad1';
  cb.fillRect(0, 0, 512, 256);
  cbB.fillStyle = '#808080';
  cbB.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 24) {
    const cg = cb.createLinearGradient(x, 0, x + 24, 0);
    cg.addColorStop(0, 'rgba(30, 58, 86, 0.25)');
    cg.addColorStop(0.5, 'rgba(230, 240, 248, 0.22)');
    cg.addColorStop(1, 'rgba(30, 58, 86, 0.25)');
    cb.fillStyle = cg;
    cb.fillRect(x, 0, 24, 256);

    const bg = cbB.createLinearGradient(x, 0, x + 24, 0);
    bg.addColorStop(0, '#505050');
    bg.addColorStop(0.5, '#d8d8d8');
    bg.addColorStop(1, '#505050');
    cbB.fillStyle = bg;
    cbB.fillRect(x, 0, 24, 256);
  }
  // Subtle dirt edges
  cb.fillStyle = 'rgba(72, 56, 40, 0.16)';
  cb.fillRect(0, 232, 512, 24);
  const corrugatedBlue = reg(finalizeTexture(cbC, true));
  const corrugatedBump = reg(finalizeTexture(cbBC, false));

  // 10. UPI QR Payment Card (clean PhonePe-inspired standee)
  const [qrC, qr] = createCanvas(256, 360);
  qr.fillStyle = '#ffffff';
  qr.fillRect(0, 0, 256, 360);
  qr.fillStyle = '#5f259f';
  qr.fillRect(0, 0, 256, 56);
  qr.fillStyle = '#ffffff';
  qr.font = '700 22px "Plus Jakarta Sans", sans-serif';
  qr.textAlign = 'center';
  qr.fillText('UPI PAY', 128, 36);
  // Crisp fake QR pattern grid (non-functional decorative)
  const randQr = seededRandom(2026);
  qr.fillStyle = '#1d1b20';
  for (let r = 0; r < 17; r++) {
    for (let c = 0; c < 17; c++) {
      const corner = (r < 5 && c < 5) || (r < 5 && c > 11) || (r > 11 && c < 5);
      if (corner) {
        const edge = r === 0 || r === 4 || r === 12 || r === 16 || c === 0 || c === 4 || c === 12 || c === 16;
        const inner = (r === 2 && c === 2) || (r === 2 && c === 14) || (r === 14 && c === 2);
        if (edge || inner) qr.fillRect(42 + c * 10, 88 + r * 10, 9, 9);
      } else if (randQr() > 0.48) {
        qr.fillRect(42 + c * 10, 88 + r * 10, 9, 9);
      }
    }
  }
  qr.fillStyle = '#3a3440';
  qr.font = '600 14px "IBM Plex Mono", monospace';
  qr.fillText('RAJU TEA SHOP', 128, 292);
  qr.fillStyle = '#6c6472';
  qr.font = '500 12px "Plus Jakarta Sans", sans-serif';
  qr.fillText('SCAN AT COUNTER', 128, 318);
  const qrCard = reg(finalizeTexture(qrC, true));

  // 11. Pink laminated neighborhood poster (inspired by the real partition board)
  const [bpC, bp] = createCanvas(384, 576);
  const bpG = bp.createLinearGradient(0, 0, 0, 576);
  bpG.addColorStop(0, '#f3b7c8');
  bpG.addColorStop(0.5, '#e68aa6');
  bpG.addColorStop(1, '#c75c7f');
  bp.fillStyle = bpG;
  bp.fillRect(0, 0, 384, 576);
  bp.strokeStyle = 'rgba(255,244,248,0.65)';
  bp.lineWidth = 6;
  bp.strokeRect(14, 14, 356, 548);
  bp.fillStyle = '#fff5f8';
  bp.font = 'italic 600 44px "Fraunces", serif';
  bp.textAlign = 'center';
  bp.fillText('Fresh Bakes', 192, 92);
  bp.font = '600 18px "Plus Jakarta Sans", sans-serif';
  bp.fillText('Local Bakery Poster', 192, 128);
  // Decorative tiered cake silhouette
  bp.fillStyle = '#fff2ea';
  bp.fillRect(108, 310, 168, 86);
  bp.fillRect(132, 240, 120, 72);
  bp.fillRect(154, 186, 76, 56);
  bp.fillStyle = '#d95d82';
  bp.fillRect(108, 326, 168, 12);
  bp.fillRect(132, 254, 120, 10);
  bp.fillStyle = '#9e3156';
  bp.fillRect(14, 496, 356, 66);
  bp.fillStyle = '#fff5f8';
  bp.font = '600 18px "IBM Plex Mono", monospace';
  bp.fillText('THAKUR PUKUR, KOLKATA', 192, 536);
  const bakeryPoster = reg(finalizeTexture(bpC, true));

  // 12. Hanging foil snack sachet strips
  const makeSachet = (primary: string, accent: string, stripe: string) => {
    const [scC, sc] = createCanvas(128, 512);
    sc.fillStyle = primary;
    sc.fillRect(0, 0, 128, 512);
    for (let i = 0; i < 6; i++) {
      const y = i * 85;
      sc.fillStyle = 'rgba(0,0,0,0.28)';
      sc.fillRect(0, y, 128, 5);
      sc.fillStyle = accent;
      sc.fillRect(14, y + 16, 100, 34);
      sc.fillStyle = stripe;
      sc.fillRect(24, y + 58, 80, 12);
      sc.fillStyle = 'rgba(255,255,255,0.22)';
      sc.fillRect(10, y + 10, 16, 64);
    }
    return reg(finalizeTexture(scC, true));
  };
  const sachetRed = makeSachet('#b62d26', '#f2d06b', '#f8f2e8');
  const sachetBlue = makeSachet('#2655a8', '#e6ebf5', '#f2b830');
  const sachetYellow = makeSachet('#d8a020', '#2a4a24', '#fff5d6');

  // 13. Glass cabinet interior snack packet rows
  const [cabC, cab] = createCanvas(512, 384);
  cab.fillStyle = '#332018';
  cab.fillRect(0, 0, 512, 384);
  const shelfCols = ['#d9d2c5', '#b9442c', '#305478', '#c8a656', '#7a6852', '#e0d6be', '#42464c'];
  const randCab = seededRandom(99);
  for (let row = 0; row < 4; row++) {
    const sy = 16 + row * 92;
    cab.fillStyle = '#1f120d';
    cab.fillRect(8, sy, 496, 78);
    for (let x = 14; x < 480; x += 28) {
      const pw = 20 + Math.floor(randCab() * 10);
      const ph = 42 + Math.floor(randCab() * 24);
      cab.fillStyle = shelfCols[Math.floor(randCab() * shelfCols.length)];
      cab.fillRect(x, sy + 76 - ph, pw, ph);
      cab.fillStyle = 'rgba(255,255,255,0.25)';
      cab.fillRect(x + 2, sy + 76 - ph + 6, pw - 4, 8);
    }
    // Orange wooden shelf edge matching the real glass display case
    cab.fillStyle = '#c85c24';
    cab.fillRect(0, sy + 78, 512, 12);
  }
  const cabinetBack = reg(finalizeTexture(cabC, true));

  // 14. Raju's red athletic t-shirt with white vertical piping & subtle geometric emblem
  const [rsC, rs] = createCanvas(512, 512);
  rs.fillStyle = '#d62e26';
  rs.fillRect(0, 0, 512, 512);
  // Subtle fabric micro-weave
  rs.fillStyle = 'rgba(120, 12, 10, 0.14)';
  for (let y = 0; y < 512; y += 6) {
    rs.fillRect(0, y, 512, 2);
  }
  // Curved white athletic piping seams on front chest (matches IMG_20261204_084339!)
  rs.strokeStyle = 'rgba(248, 244, 240, 0.88)';
  rs.lineWidth = 5;
  rs.beginPath();
  rs.moveTo(118, 0);
  rs.quadraticCurveTo(168, 220, 134, 512);
  rs.moveTo(394, 0);
  rs.quadraticCurveTo(344, 220, 378, 512);
  rs.stroke();
  // Small crisp white geometric shoulder mark (original non-trademark athletic style)
  rs.fillStyle = 'rgba(250, 248, 245, 0.9)';
  rs.beginPath();
  rs.arc(204, 152, 12, 0, Math.PI * 2);
  rs.stroke();
  rs.fillRect(298, 146, 22, 5);
  rs.fillRect(302, 156, 18, 5);
  const rajuShirt = reg(finalizeTexture(rsC, true));

  // 15. Red-and-white checkered Bengali gamchha (for helper in back kitchen!)
  const [gmC, gm] = createCanvas(256, 256);
  gm.fillStyle = '#f2ede6';
  gm.fillRect(0, 0, 256, 256);
  gm.fillStyle = '#c43430';
  for (let i = 0; i < 256; i += 32) {
    gm.fillRect(i, 0, 12, 256);
    gm.fillRect(0, i, 256, 12);
  }
  gm.fillStyle = 'rgba(130, 20, 20, 0.45)';
  for (let i = 0; i < 256; i += 32) {
    for (let j = 0; j < 256; j += 32) {
      gm.fillRect(i, j, 12, 12);
    }
  }
  const gamchha = reg(finalizeTexture(gmC, true, 2, 2));

  // 16. Soft radial steam puff sprite
  const [stC, st] = createCanvas(256, 256);
  const stG = st.createRadialGradient(128, 128, 12, 128, 128, 120);
  stG.addColorStop(0, 'rgba(252, 248, 242, 0.72)');
  stG.addColorStop(0.45, 'rgba(244, 236, 226, 0.34)');
  stG.addColorStop(1, 'rgba(244, 236, 226, 0)');
  st.fillStyle = stG;
  st.fillRect(0, 0, 256, 256);
  const steamSprite = reg(finalizeTexture(stC, true));

  // 17. Blue bottle crate side stencil
  const [bcC, bc] = createCanvas(256, 128);
  bc.fillStyle = '#1e3564';
  bc.fillRect(0, 0, 256, 128);
  bc.strokeStyle = '#152548';
  bc.lineWidth = 10;
  bc.strokeRect(5, 5, 246, 118);
  bc.fillStyle = '#e8eef6';
  bc.font = '700 28px "Plus Jakarta Sans", sans-serif';
  bc.textAlign = 'center';
  bc.fillText('COLD SODA', 128, 72);
  const bottleCrateSide = reg(finalizeTexture(bcC, true));

  // 18. Blue vertical beverage chiller front panel
  const [chC, ch] = createCanvas(256, 512);
  const chG = ch.createLinearGradient(0, 0, 0, 512);
  chG.addColorStop(0, '#1e4678');
  chG.addColorStop(1, '#122b4d');
  ch.fillStyle = chG;
  ch.fillRect(0, 0, 256, 512);
  ch.fillStyle = '#e8c474';
  ch.font = '700 32px "Plus Jakarta Sans", sans-serif';
  ch.textAlign = 'center';
  ch.fillText('CHILLED', 128, 130);
  ch.fillText('DRINKS', 128, 174);
  ch.fillStyle = 'rgba(255,255,255,0.16)';
  ch.fillRect(28, 228, 200, 240);
  const chillerFront = reg(finalizeTexture(chC, true));

  // 19. Yellow cooking oil drum
  const [odC, od] = createCanvas(256, 256);
  od.fillStyle = '#dfb02e';
  od.fillRect(0, 0, 256, 256);
  od.fillStyle = '#a82b24';
  od.fillRect(0, 96, 256, 54);
  od.fillStyle = '#fff5d8';
  od.font = '700 26px "Plus Jakarta Sans", sans-serif';
  od.textAlign = 'center';
  od.fillText('OIL NO. 1', 128, 132);
  const oilDrum = reg(finalizeTexture(odC, true));

  return {
    signboard,
    tarpaulin,
    tarpaulinBump,
    concrete,
    concreteBump,
    granite,
    graniteRough,
    interiorWallpaper,
    plywoodCeiling,
    woodPlank,
    woodBump,
    groundEarth,
    groundBump,
    corrugatedBlue,
    corrugatedBump,
    qrCard,
    bakeryPoster,
    sachetRed,
    sachetBlue,
    sachetYellow,
    cabinetBack,
    rajuShirt,
    gamchha,
    steamSprite,
    bottleCrateSide,
    chillerFront,
    oilDrum,
    dispose: () => {
      created.forEach((tex) => tex.dispose());
    },
  };
}
