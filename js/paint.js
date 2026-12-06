// The paint set (round 9): one hand of five almond press-on tips lying on her cream cloth, and you paint them.
// Swipe across the tips and the gel goes on in brush strokes; let go and she finishes the coat the way she works
// (centre stroke, then each side, thumb to pinky), the gel levels itself flat, then the LED lamp sweeps over and cures
// it glossy. Picking a shade, style or art in the panel paints the whole set the same way.
// The page's ONLY WebGL canvas, and it renders only while something moves (two canvases made Mali phones flash black).
import * as THREE from 'three';

// A darker room with bright strip lights, so the gel reads glossy (long reflections on tips seen from above).
function gelRoom(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0x3a3034, side: THREE.BackSide })));
  const strip = (w, h, x, y, z, ry, rx, c) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c, c, c * 1.02), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.set(rx, ry, 0); env.add(m);
  };
  strip(7, 0.7, 0, 5.5, 0, 0, Math.PI / 2, 9);      // overhead lamp bar
  strip(0.6, 5, -5.5, 2, 0, Math.PI / 2, 0, 5);     // window softbox left
  strip(0.4, 4, 5.5, 2, -1, -Math.PI / 2, 0, 2.5);  // fill right
  strip(5, 0.5, 0, 2, 5.5, 0, 0, 3);                // front bounce
  strip(6, 0.32, 0, 5.4, -2.7, 0, Math.PI / 2, 6); strip(6, 0.14, 0, 5.4, -3.6, 0, Math.PI / 2, 4);
  const tex = pm.fromScene(env, 0.02).texture;
  pm.dispose();
  return tex;
}

// One gel nail as a single closed, finely divided solid (rows loop over the top, round the edge and under), lying along
// -z: cuticle at z=0, free edge at z=-L. uv.y = 0 at the cuticle, 1 at the free edge; uv.x across the top.
function tipGeometry({ L = 1, w = 0.29, flare = 0.03, taper = 0.58, point = 0.55, arc = 0.07, th = 0.032, cc = 0.85, arch = 0.04, round0 = 0.08 } = {}) {
  const NU = 24, NV = 56, ER = 4;
  const W = s => {
    const s1 = 1 - taper, wm = w * (1 + flare);
    if (s <= s1) return w * (1 + flare * Math.sin(Math.PI / 2 * s / s1)) * (round0 ? 0.55 + 0.45 * Math.sqrt(1 - (1 - Math.min(1, s / round0)) ** 2) : 1);
    const t = (s - s1) / taper;
    return wm * Math.pow(Math.max(0, 1 - t * t), point);
  };
  const pos = [], uv = [], idx = [];
  const at = (u, s) => {
    const x = u * W(s), z = -(s * L) + arc * (1 - u * u) * Math.pow(1 - s, 3);
    const t = th * (0.62 + 0.38 * (1 - u * u)) * (1 - 0.25 * s) * (0.3 + 0.7 * Math.min(1, s / 0.12));
    return [x, -cc * x * x - arch * s * s, z, t];
  };
  let per = 0;
  for (let i = 0; i <= NV; i++) {
    const s = Math.sin(i / NV * Math.PI / 2);
    const ring = [];
    for (let j = 0; j <= NU; j++) { const u = j / NU * 2 - 1, [x, y, z, t] = at(u, s); ring.push([x, y + t, z, (u + 1) / 2]); }
    const edge = sg => {
      const [x, y, z, t] = at(sg, s), r = t / 2, out = Math.min(r * 0.9, W(s) * 0.5);
      for (let k = 1; k < ER; k++) { const a = Math.PI / 2 - (k / ER) * Math.PI; ring.push([x + sg * out * Math.cos(a), y + r + r * Math.sin(a), z, sg > 0 ? 1 : 0]); }
    };
    edge(1);
    for (let j = NU; j >= 0; j--) { const u = j / NU * 2 - 1, [x, y, z] = at(u, s); ring.push([x, y, z, (u + 1) / 2]); }
    edge(-1);
    per = ring.length;
    for (const [x, y, z, u] of ring) { pos.push(x, y, z); uv.push(u, s); }
  }
  for (let i = 0; i < NV; i++) for (let j = 0; j < per; j++) {
    const a = i * per + j, b = i * per + (j + 1) % per, c = a + per, d = b + per;
    idx.push(a, b, c, b, d, c);
  }
  const c0 = pos.length / 3;
  let cy = 0; for (let j = 0; j < per; j++) cy += pos[j * 3 + 1]; cy /= per;
  pos.push(0, cy, pos[2] + 0.002); uv.push(0.5, 0);
  for (let j = 0; j < per; j++) idx.push(c0, (j + 1) % per, j);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

function cubeRoom() {
  const face = draw => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#2e2629'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#fff'; draw(g); return c; };
  const px = face(g => g.fillRect(40, 6, 8, 52)), nx = face(g => g.fillRect(14, 4, 12, 56)), py = face(g => { g.fillRect(6, 26, 52, 10); g.fillRect(6, 44, 52, 4); }),
    ny = face(() => {}), pz = face(g => { g.fillRect(8, 20, 48, 5); g.fillRect(22, 30, 5, 30); }), nz = face(g => g.fillRect(4, 18, 56, 7));
  const t = new THREE.CubeTexture([px, nx, py, ny, pz, nz]); t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  return t;
}

const TW = 128, TH = 256; // each tip's canvases; canvas top = free edge
const BARE = '#EED8CE'; // an unpainted press-on tip: clear with a soft nude tint
const canvas2d = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return { c, g: c.getContext('2d') }; };

// The finished look of one nail: shade, French smile or glitter fade, plus the chosen art. i: 0 thumb .. 4 pinky.
function drawLook(g, { hex, style, art }, i) {
  g.globalCompositeOperation = 'source-over';
  const french = style === 'french';
  const milky = hex.toLowerCase() === '#f1e9e2';
  g.fillStyle = french ? '#EFCFC5' : hex; g.fillRect(0, 0, TW, TH);
  if (french) {
    g.fillStyle = milky ? '#FBF8F4' : hex;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(TW, 0); g.lineTo(TW, TH * 0.4);
    g.quadraticCurveTo(TW / 2, TH * 0.2, 0, TH * 0.4); g.closePath(); g.fill();
  }
  let seed = 7 + i * 13; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const glitter = (n, gold) => {
    for (let k = 0; k < n; k++) {
      const y = Math.pow(rnd(), 1.8) * TH * 0.75, x = rnd() * TW, r = 0.5 + rnd() * 1.3;
      g.fillStyle = gold && rnd() > 0.4 ? 'rgba(226,196,150,.95)' : 'rgba(255,248,235,.95)';
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  };
  if (style === 'glitter') glitter(1300, true);
  if (art === 'accent' && i === 3) glitter(2200, true); // the ring finger
  if (art === 'full' || (art === 'accent' && i === 3)) { // a small hand-painted daisy
    const cx = TW * (0.5 + (i % 2 ? -0.08 : 0.08)), cy = TH * 0.52, r = TW * 0.16;
    g.fillStyle = 'rgba(255,252,247,.96)';
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + i;
      g.beginPath(); g.ellipse(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62 * 1.6, r * 0.42, r * 0.7, a + Math.PI / 2, 0, 7); g.fill();
    }
    g.fillStyle = '#E8B04A'; g.beginPath(); g.arc(cx, cy, r * 0.28, 0, 7); g.fill();
  }
  const gr = g.createLinearGradient(0, 0, TW, 0); // the gel pools a touch darker along the side walls
  gr.addColorStop(0, 'rgba(0,0,0,.15)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.15)');
  g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
}

export async function start({ canvas, stage, shades, state, onPick, hint }) {
  const lite = matchMedia('(max-width: 1024px)').matches; // phones/tablets: plain gloss material, 1.5x
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: lite ? 'default' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, lite ? 2.5 : 1.75)); // phones: render sharper so the nail edges stay smooth (it only draws while something moves)
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const room = lite ? cubeRoom() : null;
  if (!lite) scene.environment = gelRoom(renderer);
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xfff4ea, 1.5);
  const hemi = new THREE.HemisphereLight(0xfff8f0, 0xe0c8bc, 0.7);
  const lamp = new THREE.PointLight(0xa596ff, 0, 3.2, 1.6); // the cure lamp's violet light; always in the scene so it never recompiles
  scene.add(key, key.target, hemi, lamp);

  // soft contact shadow under each tip (no shadow maps: cheap and steady on phone GPUs)
  const sh = document.createElement('canvas'); sh.width = 64; sh.height = 128;
  { const g = sh.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128);
    g.translate(32, 64); g.scale(1, 2); const r = g.createRadialGradient(0, 0, 2, 0, 0, 30);
    r.addColorStop(0, '#fff'); r.addColorStop(0.55, '#888'); r.addColorStop(1, '#000'); g.fillStyle = r; g.fillRect(-32, -32, 64, 64); }
  const shadowTex = new THREE.CanvasTexture(sh);
  const shadowMat = new THREE.MeshBasicMaterial({ color: 0x4a2830, alphaMap: shadowTex, transparent: true, opacity: 0.42, depthWrite: false });
  const shadowGeo = new THREE.PlaneGeometry(0.66, 1.2).rotateX(-Math.PI / 2);

  const L = 1;
  const geo = tipGeometry({ L, w: 0.25, flare: 0.08, taper: 0.62, point: 0.66, arc: 0.09, round0: 0.24, th: 0.026, cc: 0.9, arch: 0.05 }); // a real medium almond press-on: U-shaped cuticle end, full sides, soft almond point
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, L / 2); // resting on the cloth, centred on its middle

  // one hand laid out like a set on her cloth: thumb biggest, fanning out a little, middle finger highest
  const HAND = [
    { x: -1.42, z: 0.52, r: 0.46, s: 1.0 },
    { x: -0.7, z: -0.08, r: 0.14, s: 0.88 },
    { x: 0, z: -0.28, r: 0, s: 0.94 },
    { x: 0.68, z: -0.1, r: -0.13, s: 0.86 },
    { x: 1.3, z: 0.28, r: -0.32, s: 0.74 },
  ];
  const set = new THREE.Group(); scene.add(set);
  const wetRough = lite ? 0.32 : 0.3;
  const tips = HAND.map((h, i) => {
    const map = canvas2d(), prev = canvas2d(), target = canvas2d(), mask = canvas2d(), tmp = canvas2d(), bump = canvas2d(), noise = canvas2d();
    prev.g.fillStyle = BARE; prev.g.fillRect(0, 0, TW, TH);
    map.g.drawImage(prev.c, 0, 0);
    let seed = 3 + i * 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    noise.g.fillStyle = '#808080'; noise.g.fillRect(0, 0, TW, TH); // brush streaks along the nail, left in wet gel
    for (let k = 0; k < 60; k++) { const x = rnd() * TW, v = 108 + rnd() * 44 | 0; noise.g.fillStyle = `rgb(${v},${v},${v})`; noise.g.fillRect(x, 0, 1 + rnd() * 3, TH); }
    bump.g.fillStyle = '#808080'; bump.g.fillRect(0, 0, TW, TH);
    const tex = new THREE.CanvasTexture(map.c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const btex = new THREE.CanvasTexture(bump.c);
    const opts = { map: tex, bumpMap: btex, bumpScale: 0, roughness: 0.1, envMapIntensity: lite ? 1.35 : 1.1, emissive: 0x6a5ad8, emissiveIntensity: 0 };
    const mat = lite ? new THREE.MeshPhongMaterial({ map: tex, bumpMap: btex, bumpScale: 0, envMap: room, combine: THREE.AddOperation, reflectivity: 0.24, specular: 0x8a8a8a, shininess: 110, emissive: 0x6a5ad8, emissiveIntensity: 0 }) : new THREE.MeshPhysicalMaterial({ ...opts, roughness: 0.3, specularIntensity: 0.5, clearcoat: 1, clearcoatRoughness: 0.04 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(h.x, 0, h.z); mesh.rotation.y = h.r; mesh.scale.setScalar(h.s);
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.position.set(h.x + 0.05, 0.001, h.z + 0.06); shadow.rotation.y = h.r; shadow.scale.setScalar(h.s);
    set.add(shadow, mesh);
    return { i, h, map, prev, target, mask, tmp, bump, noise, tex, btex, mat, mesh, dirty: false, cured: 1 };
  });

  // finished look per finish: gloss or matte
  const curedLook = (m, matte) => {
    if (lite) { m.shininess = matte ? 5 : 110; m.reflectivity = matte ? 0.02 : 0.24; m.specular.setScalar(matte ? 0.08 : 0.54); return; }
    m.roughness = matte ? 0.78 : 0.3; m.clearcoat = matte ? 0.01 : 1; m.clearcoatRoughness = matte ? 0.6 : 0.04; // clearcoat never 0: no shader recompile
  };
  const WET = lite ? 0.55 : 1.0; // brush streaks in wet gel
  const wetLook = m => { if (lite) { m.shininess = 45; m.reflectivity = 0.12; m.specular.setScalar(0.4); return; } m.roughness = wetRough; if (!lite) { m.clearcoat = 0.35; m.clearcoatRoughness = 0.15; } };
  let look = { hex: (shades.find(s => s.id === state.shade) || shades[0]).hex, style: state.style, art: state.art, finish: state.finish };
  tips.forEach(t => curedLook(t.mat, look.finish === 'matte'));

  // ---------- the coat: strokes fill a mask that reveals the new look over the old one ----------
  function compose(t) {
    const { tmp, map, bump } = t;
    tmp.g.globalCompositeOperation = 'source-over'; tmp.g.clearRect(0, 0, TW, TH); tmp.g.drawImage(t.target.c, 0, 0);
    tmp.g.globalCompositeOperation = 'destination-in'; tmp.g.drawImage(t.mask.c, 0, 0);
    map.g.drawImage(t.prev.c, 0, 0); map.g.drawImage(tmp.c, 0, 0);
    tmp.g.globalCompositeOperation = 'source-over'; tmp.g.clearRect(0, 0, TW, TH); tmp.g.drawImage(t.noise.c, 0, 0);
    tmp.g.globalCompositeOperation = 'destination-in'; tmp.g.drawImage(t.mask.c, 0, 0);
    bump.g.fillStyle = '#808080'; bump.g.fillRect(0, 0, TW, TH); bump.g.drawImage(tmp.c, 0, 0);
    t.tex.needsUpdate = true; t.btex.needsUpdate = true; t.dirty = false;
  }
  const R = TW * 0.36; // brush radius in canvas pixels
  function dab(t, x, y, r = R) {
    const g = t.mask.g, gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.72, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    t.dirty = true;
  }

  // phases: idle -> paint (strokes) -> level (streaks flow flat) -> cure (lamp sweeps) -> idle
  const job = { phase: 'idle', strokes: [], autoAt: Infinity, t: 0, finishOnly: false };
  const say = s => { if (hint && hint.textContent !== s) hint.textContent = s; };
  const shadeName = () => (shades.find(s => s.hex === look.hex) || {}).name || '';
  function newCoat(next, auto) {
    look = next;
    for (const t of tips) { // whatever is on the nails now becomes the base for the new coat
      t.prev.g.drawImage(t.map.c, 0, 0);
      t.mask.g.clearRect(0, 0, TW, TH);
      drawLook(t.target.g, look, t.i);
      t.dirty = true; t.cured = 0; wetLook(t.mat);
      t.mat.bumpScale = WET;
    }
    job.phase = 'paint'; job.strokes = []; job.finishOnly = false;
    job.autoAt = auto ? 0 : Infinity;
    say(`Painting · ${shadeName()}`);
    kick();
  }
  // she paints each nail in three strokes: down the middle, then each side following the almond, thumb to pinky
  function scheduleStrokes(now, gap) {
    job.strokes = [];
    tips.forEach((t, i) => [0.5, 0.24, 0.76].forEach((x0, k) => {
      job.strokes.push({ t, x0: x0 * TW, start: now + i * gap + k * 0.2, dur: 0.24, p: 0 });
    }));
  }
  function runStrokes(now) {
    let left = false;
    for (const s of job.strokes) {
      if (s.p >= 1) continue;
      if (now < s.start) { left = true; continue; }
      const p = Math.min(1, (now - s.start) / s.dur);
      for (let q = s.p; q <= p; q += 0.04) {
        const x = s.x0, y = TH * (1.04 - q * 1.08);
        dab(s.t, x, y, R * (1 - 0.25 * q));
      }
      s.p = p;
      if (p < 1) left = true;
    }
    return left;
  }

  // ---------- picking: drag across the tips to paint ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hitAt = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(tips.map(t => t.mesh), false)[0];
    return h && h.uv ? { t: tips.find(t => t.mesh === h.object), x: h.uv.x * TW, y: (1 - h.uv.y) * TH } : null;
  };
  let finger = null, fromFinger = false;
  const brush = (h) => {
    if (finger && finger.last && finger.last.t === h.t) { // fill the gap since the last move on the same nail
      const dx = h.x - finger.last.x, dy = h.y - finger.last.y, n = Math.ceil(Math.hypot(dx, dy) / (R * 0.3));
      for (let k = 1; k <= n; k++) dab(h.t, finger.last.x + dx * k / n, finger.last.y + dy * k / n);
    } else dab(h.t, h.x, h.y);
    finger.last = h;
  };
  const touch = h => { // the finger reaches a nail: start painting (from beside the set too)
    finger.on = true; userSet = true;
    if (job.phase === 'idle') { // nothing waiting: the finger brings the next shade
      const i = shades.findIndex(s => s.hex === look.hex);
      fromFinger = true; onPick(shades[(i + 1) % shades.length].id); fromFinger = false;
    } else if (job.phase !== 'paint') { job.phase = 'paint'; tips.forEach(t => { t.cured = 0; wetLook(t.mat); t.mat.bumpScale = WET; }); say(`Painting · ${shadeName()}`); }
    job.autoAt = Infinity; job.strokes = [];
    brush(h); kick();
  };
  canvas.addEventListener('pointerdown', e => {
    finger = { last: null, id: e.pointerId, on: false, x0: e.clientX, y0: e.clientY, x: e.clientX };
    const h = hitAt(e); if (h) touch(h);
  });
  canvas.addEventListener('pointermove', e => {
    if (finger && finger.id === e.pointerId) finger.x = e.clientX;
    if (finger && finger.id === e.pointerId) { const h = hitAt(e); if (h) { if (!finger.on || job.phase !== 'paint') touch(h); else { brush(h); kick(); } } else finger.last = null; }
    if (fine && e.pointerType === 'mouse') { const r = canvas.getBoundingClientRect(); aim.x = (e.clientX - r.left) / r.width * 2 - 1; aim.y = (e.clientY - r.top) / r.height * 2 - 1; kick(); }
  });
  const lift = e => {
    // a tap, or a sideways swipe that never landed on a nail (fingers are bigger than the tips): paint the next shade for her
    if (finger && !finger.on && e && (e.type === 'pointerup' ? Math.hypot(e.clientX - finger.x0, e.clientY - finger.y0) < 12 || Math.abs(e.clientX - finger.x0) > 40 : Math.abs(finger.x - finger.x0) > 40)) {
      userSet = true; const i = shades.findIndex(s => s.hex === look.hex); onPick(shades[(i + 1) % shades.length].id);
    }
    if (finger && finger.on && job.phase === 'paint' && job.autoAt === Infinity) job.autoAt = performance.now() / 1000 + 0.6; finger = null; kick(); };
  canvas.addEventListener('pointerup', lift);
  canvas.addEventListener('pointercancel', lift);
  canvas.addEventListener('pointerleave', () => { aim.x = aim.y = 0; lift(); });

  // the panel drives the set: a new shade, style or art is painted on; a new finish is just cured again
  addEventListener('ec:set', ({ detail }) => {
    const hex = (shades.find(s => s.id === detail.shade) || shades[0]).hex;
    const next = { hex, style: detail.style, art: detail.art, finish: detail.finish };
    if (hex !== look.hex || next.style !== look.style || next.art !== look.art) newCoat(next, !fromFinger);
    else if (next.finish !== look.finish) { look = next; if (job.phase === 'idle') { job.phase = 'cure'; job.t = 0; job.finishOnly = true; tips.forEach(t => { t.cured = 0; }); say('Curing under the lamp'); kick(); } }
  });

  // a fresh coat of the next shade every few seconds, until the visitor picks or paints herself
  let userSet = false, autoPick = false, idleSince = performance.now();
  addEventListener('ec:set', () => { if (!fromFinger && !autoPick) userSet = true; });
  setInterval(() => {
    if (userSet || !live || job.phase !== 'idle' || performance.now() - idleSince < 5200) return;
    const i = shades.findIndex(s => s.hex === look.hex);
    autoPick = true; onPick(shades[(i + 1) % shades.length].id); autoPick = false;
  }, 400);

  // ---------- layout ----------
  const box = new THREE.Box3().setFromObject(set);
  const centre = box.getCenter(new THREE.Vector3()), size = box.getSize(new THREE.Vector3());
  const TILT = 0.36; // camera leans back from straight down, so the tips show their curve
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const v = THREE.MathUtils.degToRad(camera.fov) / 2, hz = Math.atan(Math.tan(v) * camera.aspect);
    const dist = Math.max((size.x * 0.53) / Math.tan(hz), (size.z * Math.cos(TILT) * 0.62 + 0.2) / Math.tan(v));
    camera.position.set(centre.x, dist * Math.cos(TILT), centre.z + dist * Math.sin(TILT));
    camera.lookAt(centre.x, 0, centre.z);
    camera.updateProjectionMatrix();
    placeKey();
    renderer.render(scene, camera);
  }
  let night = false;
  const placeKey = () => { key.position.set(night ? 0.3 : -2.2, 6, night ? 0.6 : 2.6); key.target.position.copy(centre); };
  function relight() {
    night = document.documentElement.classList.contains('lampon');
    shadowMat.opacity = night ? 0.6 : 0.42;
    key.color.set(night ? 0xd9d2ff : 0xfff4ea); key.intensity = night ? 1.2 : 1.5;
    hemi.color.set(night ? 0x8a7aa6 : 0xfff8f0); hemi.groundColor.set(night ? 0x2a1d24 : 0xd9c9c0); hemi.intensity = night ? 0.55 : 0.7;
    renderer.toneMappingExposure = night ? 0.95 : 1.05;
    placeKey(); kick(true);
  }
  addEventListener('ec:theme', relight);

  // ---------- one loop, running only while something moves ----------
  const aim = { x: 0, y: 0 }, tilt = { x: 0, y: 0, vx: 0, vy: 0 };
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  let live = false, raf = 0, last = 0, force = false;
  function kick(f) { if (f) force = true; if (live && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  const LEVEL = 0.9, CURE = 1.3;
  function loop(nowMs) {
    raf = 0;
    const now = nowMs / 1000, dt = Math.min((nowMs - last) / 1000, 1 / 20); last = nowMs;
    let busy = false;
    if (job.phase === 'paint') {
      busy = true;
      if (job.autoAt <= now && !job.strokes.length) scheduleStrokes(now, job.autoAt === 0 ? 0.3 : 0.14);
      const left = job.strokes.length ? runStrokes(now) : false;
      if (job.strokes.length && !left && !finger) { job.phase = 'level'; job.t = 0; say('Levelling'); }
    } else if (job.phase === 'level') {
      busy = true; job.t = Math.min(1, job.t + dt / LEVEL);
      tips.forEach(t => { t.mat.bumpScale = WET * (1 - ease(job.t)); });
      if (job.t === 1) { job.phase = 'cure'; job.t = 0; say('Curing under the lamp'); }
    } else if (job.phase === 'cure') {
      busy = true; job.t = Math.min(1, job.t + dt / CURE);
      const lx = box.min.x - 0.6 + (size.x + 1.2) * ease(job.t);
      lamp.position.set(lx, 0.9, centre.z); lamp.intensity = 2.6 * Math.sin(Math.PI * job.t);
      for (const t of tips) {
        const d = lx - t.h.x;
        t.mat.emissiveIntensity = 0.38 * Math.exp(-d * d * 4);
        if (d > 0 && t.cured < 1) { t.cured = 1; curedLook(t.mat, look.finish === 'matte'); }
      }
      if (job.t === 1) {
        lamp.intensity = 0;
        for (const t of tips) { t.mat.emissiveIntensity = 0; t.mat.bumpScale = 0; curedLook(t.mat, look.finish === 'matte'); if (!job.finishOnly) { t.prev.g.drawImage(t.target.c, 0, 0); t.mask.g.clearRect(0, 0, TW, TH); t.dirty = true; } }
        job.phase = 'idle'; idleSince = performance.now();
        say(fine ? 'Cured · drag across for the next shade' : 'Cured · swipe for the next shade');
      }
    }
    for (const t of tips) if (t.dirty) compose(t);
    let moving = false;
    for (const k of ['x', 'y']) { const v = 'v' + k; tilt[v] += (30 * (aim[k] * 0.08 - tilt[k]) - 10 * tilt[v]) * dt; tilt[k] += tilt[v] * dt; if (Math.abs(tilt[v]) > 1e-4 || Math.abs(aim[k] * 0.08 - tilt[k]) > 1e-4) moving = true; }
    set.rotation.set(tilt.y * 0.6, 0, -tilt.x * 0.6);
    renderer.render(scene, camera);
    force = false;
    if (live && (busy || moving)) raf = requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => { live = e.isIntersecting; kick(true); }, { rootMargin: '100px' }).observe(stage);
  new ResizeObserver(layout).observe(canvas);
  addEventListener('ec:ready', () => setTimeout(() => newCoat(look, true), 450)); // the first coat goes on as the loader lifts

  canvas.addEventListener('webglcontextlost', () => stage.classList.add('nogl')); // no restore loop: the still fallback stays
  relight();
  layout();
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera); // first frame before the loader lifts
  // QA hook
  stage.paintState = () => ({ phase: job.phase, hex: look.hex, style: look.style, art: look.art, finish: look.finish });
}
