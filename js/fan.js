// The swatch fan: her shades as almond gel tips on frosted swatch sticks, on one brass pin, lying on her cream cloth.
// Picking a shade turns the whole fan until that stick points straight up, like flipping a salon swatch ring.
// Nothing ever moves up through the stack: each stick keeps its own height and only turns or slides along itself.
import * as THREE from 'three';

// Shared with the hero: a darker room with bright strip lights, so the gel reads glossy (high-contrast reflections).
export function gelRoom(renderer, hero) {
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
  if (hero === 'front') { strip(0.7, 5, -1.1, 2.4, 4.5, 0, 0, 14); strip(0.3, 4.5, 0.8, 2.4, 4.5, 0, 0, 8); strip(3, 0.4, 0, 4.6, 3.5, 0, -0.6, 6); }
  else if (hero) { strip(6, 0.32, 0, 5.4, -2.7, 0, Math.PI / 2, 6); strip(6, 0.14, 0, 5.4, -3.6, 0, Math.PI / 2, 4); } // two tall softboxes in front: long gloss streaks down the standing hero tip
  return pm.fromScene(env, 0.02).texture;
}

// One gel nail as a single closed, finely divided solid: each row is a loop over the top, round the edge, under and back,
// so the rim is smooth and catches light like real gel (no hard dark outline). Lies along -z: cuticle at z=0, free edge
// at z=-L. uv.y = 0 at the cuticle, 1 at the free edge.
//  w: half width at the cuticle; taper: share of the length that narrows into the almond; point: 0.5 oval .. 0.8 almond;
//  arc: cuticle edge (+ rounded like a real nail base, - concave like a press-on tip); round0: rounds the cuticle corners
//  (share of length); th: thickness; cc: C-curve; arch: how far the free edge bends down; base(x, z): surface it sits on.
export function tipGeometry({ L = 1.3, w = 0.29, flare = 0.05, taper = 0.5, point = 0.72, arc = -0.06, th = 0.034, cc = 0.55, arch = 0.07, base = null, round0 = 0 } = {}) {
  const NU = 28, NV = 72, ER = 4; // across the top, along the nail, steps round each edge
  const W = s => {
    const s1 = 1 - taper, wm = w * (1 + flare);
    if (s <= s1) return w * (1 + flare * Math.sin(Math.PI / 2 * s / s1)) * (round0 ? 0.55 + 0.45 * Math.sqrt(1 - (1 - Math.min(1, s / round0)) ** 2) : 1);
    const t = (s - s1) / taper;
    return wm * Math.pow(Math.max(0, 1 - t * t), point);
  };
  const pos = [], uv = [], idx = [];
  const at = (u, s) => {
    const x = u * W(s), z = -(s * L) + arc * (1 - u * u) * Math.pow(1 - s, 3);
    const t = th * (0.62 + 0.38 * (1 - u * u)) * (1 - 0.25 * s) * (0.3 + 0.7 * Math.min(1, s / 0.12)); // apex in the middle, thin at the cuticle
    const y0 = base ? base(x, z) : -cc * x * x - arch * s * s;
    return [x, y0, z, t];
  };
  let per = 0;
  for (let i = 0; i <= NV; i++) {
    const s = Math.sin(i / NV * Math.PI / 2); // rows bunch up at the free edge, where the outline turns
    const ring = [];
    for (let j = 0; j <= NU; j++) { const u = j / NU * 2 - 1, [x, y, z, t] = at(u, s); ring.push([x, y + t, z, (u + 1) / 2]); }
    const edge = (sg) => { // half round from top to bottom at u = sg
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
  // close the cuticle end with a flat cap
  const c0 = pos.length / 3;
  let cy = 0; for (let j = 0; j < per; j++) cy += pos[j * 3 + 1]; cy /= per;
  pos.push(0, cy, pos[2] + 0.002); uv.push(0.5, 0);
  for (let j = 0; j < per; j++) idx.push(c0, (j + 1) % per, j);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  return g;
}

// A frosted swatch stick: a slim slab with round ends and a hole for the pin, lying along -z from the pin.
function stickGeometry(len, wid, th) {
  const s = new THREE.Shape(), r = wid / 2;
  s.moveTo(-r, 0); s.lineTo(-r, -len); s.absarc(0, -len, r, Math.PI, 0, false); s.lineTo(r, 0); s.absarc(0, 0, r, 0, Math.PI, false);
  const hole = new THREE.Path(); hole.absarc(0, 0, 0.06, 0, Math.PI * 2, true); s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.008, bevelSegments: 2, curveSegments: 18 });
  g.rotateX(Math.PI / 2); // shape y -> -z, depth -> -y
  g.translate(0, th, 0);
  return g;
}

export async function start({ canvas, stage, shades, state, onPick }) {
  const phone = matchMedia('(max-width: 640px)').matches;
  const lite = matchMedia('(max-width: 1024px)').matches; // phones/tablets: no shadow maps or clearcoat (Mali GPU resets = black page)
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: lite ? 'default' : 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const maxTex = renderer.capabilities.maxTextureSize;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
  scene.environment = gelRoom(renderer, true);

  const key = new THREE.DirectionalLight(0xfff4ea, 1.6);
  key.position.set(-3, 6, 2.5);
  key.castShadow = true;
  key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048); // finer map + normal bias: no dotted shadow line along the light tips' edges
  key.shadow.radius = 5;
  key.shadow.bias = -0.0008;
  key.shadow.normalBias = 0.025;
  Object.assign(key.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 14 });
  const hemi = new THREE.HemisphereLight(0xfff8f0, 0xd9c9c0, 0.55);
  scene.add(key, hemi);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const STICK = 1.25, TIPL = 1.5;
  const tipGeo = tipGeometry({ L: TIPL, w: 0.245, taper: 0.6, point: 0.7, arc: 0.085, round0: 0.13, th: 0.04, cc: 0.95, arch: 0.07 }) // rounded cuticle arch, like a real nail base;
  tipGeo.translate(0, 0.024, -STICK + 0.16); // glued onto the end of the stick
  const stickGeo = stickGeometry(STICK, 0.14, 0.02);
  const stickMat = new THREE.MeshPhysicalMaterial({ color: 0xefe9e4, roughness: lite ? 0.15 : 0.3, clearcoat: lite ? 0 : 0.8, clearcoatRoughness: 0.12, transparent: true, opacity: 0.78 });

  // Each tip's look is a small canvas: shade, French line or glitter fade. Canvas top = free edge.
  const TW = Math.min(256, maxTex), TH = Math.min(512, maxTex);
  function paint(cv, hex, style) {
    const g = cv.getContext('2d');
    g.clearRect(0, 0, TW, TH);
    const french = style === 'french';
    const milky = hex.toLowerCase() === '#f1e9e2';
    g.fillStyle = french ? '#EFCFC5' : hex;
    g.fillRect(0, 0, TW, TH);
    if (french) {
      g.fillStyle = milky ? '#FBF8F4' : hex;
      g.beginPath();
      g.moveTo(0, 0); g.lineTo(TW, 0); g.lineTo(TW, TH * 0.4);
      g.quadraticCurveTo(TW / 2, TH * 0.2, 0, TH * 0.4); g.closePath(); g.fill();
    }
    if (style === 'glitter') {
      let seed = 7;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 2600; i++) {
        const y = Math.pow(rnd(), 1.8) * TH * 0.75; // denser towards the free edge
        const x = rnd() * TW, r = 0.6 + rnd() * 1.6;
        g.fillStyle = rnd() > 0.5 ? 'rgba(255,248,235,.95)' : 'rgba(226,196,150,.9)';
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
    }
    // a whisper of depth: the gel pools a touch darker along the side walls
    const gr = g.createLinearGradient(0, 0, TW, 0);
    gr.addColorStop(0, 'rgba(0,0,0,.16)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.16)');
    g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
  }

  const pin = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xd8b57c, metalness: 1, roughness: 0.32, envMapIntensity: 2.2 });
  const N = shades.length, STEP = 0.046;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, N * STEP + 0.08, 24), brass);
  shaft.position.y = (N * STEP + 0.08) / 2; shaft.castShadow = true;
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 32), brass);
  capTop.position.y = N * STEP + 0.09; capTop.castShadow = true;
  pin.add(shaft, capTop);

  const fan = new THREE.Group();
  fan.add(pin);
  scene.add(fan);
  const STEPA = THREE.MathUtils.degToRad(16.5); // between two sticks: neighbours overlap a little, like a real fan
  const tips = shades.map((sh, i) => {
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    paint(cv, sh.hex, state.style);
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
    const mat = new THREE.MeshPhysicalMaterial({ map, roughness: lite ? 0.1 : 0.38, specularIntensity: 0.5, clearcoat: lite ? 0 : 1, clearcoatRoughness: 0.04, envMapIntensity: 1 });
    const mesh = new THREE.Mesh(tipGeo, mat);
    const stick = new THREE.Mesh(stickGeo, stickMat);
    for (const m of [mesh, stick]) { m.castShadow = true; m.receiveShadow = true; }
    const slide = new THREE.Group(); // slides the chosen stick out along itself, at its own height
    slide.add(stick, mesh);
    const arm = new THREE.Group(); // pivots at the pin
    arm.add(slide);
    arm.position.y = 0.01 + i * STEP;
    fan.add(arm);
    return { id: sh.id, hex: sh.hex, cv, map, mat, mesh, stick, arm, slide, open: (i - (N - 1) / 2) * STEPA, ang: 0, angV: 0, out: 0, outV: 0, hov: 0, hovV: 0 };
  });

  // Layout: the pin sits low in the frame, the chosen stick points straight up the screen; the camera looks down like a photo on her cloth.
  let dirty = true;
  function layout() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const v = THREE.MathUtils.degToRad(camera.fov) / 2, hz = Math.atan(Math.tan(v) * camera.aspect);
    // fit the reach of one stick (~2.9 from the pin) vertically, and about three sticks either side horizontally
    const dist = Math.max(1.95 / Math.tan(v), 1.8 / Math.tan(hz));
    const dir = new THREE.Vector3(0, 0.86, 0.5).normalize();
    const look = new THREE.Vector3(0, 0.1, -1.35);
    camera.position.copy(look).addScaledVector(dir, dist);
    camera.lookAt(look);
    camera.updateProjectionMatrix();
    dirty = true;
  }
  new ResizeObserver(layout).observe(stage);

  // Motion: time-based damped springs (same on 60 and 120 Hz).
  let opened = false, chosen = Math.max(0, tips.findIndex(t => t.id === state.shade)), hover = -1;
  const turn = { a: 0, v: 0 }; // the whole fan's turn; its target brings the chosen stick to the centre
  let drag = null; // { a } while a finger or mouse flips the fan sideways
  const spring = (x, v, target, dt, k = 60, c = 13) => { const a = k * (target - x) - c * v; v += a * dt; x += v * dt; return [x, v]; };
  const target = () => (drag ? drag.a : opened ? tips[chosen].open : 0);
  function step(dt) {
    let moving = false;
    [turn.a, turn.v] = spring(turn.a, turn.v, target(), dt, drag ? 160 : 30, drag ? 26 : 10.5);
    fan.rotation.y = turn.a;
    if (Math.abs(turn.v) > 1e-3 || Math.abs(target() - turn.a) > 1e-4) moving = true;
    tips.forEach((t, i) => {
      const tgtA = opened ? t.open : (i - (N - 1) / 2) * 0.01;
      [t.ang, t.angV] = spring(t.ang, t.angV, tgtA, dt, 26, 9.5);
      [t.out, t.outV] = spring(t.out, t.outV, opened && i === chosen && !drag ? 1 : 0, dt, 70, 14);
      [t.hov, t.hovV] = spring(t.hov, t.hovV, hover === i ? 1 : 0, dt, 90, 16);
      t.arm.rotation.y = -t.ang;
      t.slide.position.z = -0.26 * t.out - 0.07 * t.hov; // slides out along its own line, never up through the others
      if (Math.abs(t.angV) + Math.abs(t.outV) + Math.abs(t.hovV) > 1e-3 || Math.abs(tgtA - t.ang) > 1e-4) moving = true;
    });
    return moving;
  }

  let live = false, raf = 0, last = performance.now();
  function loop(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    const moving = step(dt);
    if (moving || dirty) { renderer.render(scene, camera); dirty = false; }
    if ((moving || dirty || drag) && live) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && live) { last = performance.now(); raf = requestAnimationFrame(loop); } };
  new IntersectionObserver(([e]) => { live = e.isIntersecting; if (live) { dirty = true; kick(); } }, { rootMargin: '150px' }).observe(stage);

  // Picking: a tap chooses a stick; a sideways drag flips the fan and lets go on the nearest shade.
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const hit = e => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(tips.flatMap(t => [t.mesh, t.stick]), false)[0];
    return h ? tips.findIndex(t => t.mesh === h.object || t.stick === h.object) : -1;
  };
  const nearest = a => Math.max(0, Math.min(N - 1, Math.round(a / STEPA + (N - 1) / 2)));
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, a: turn.a, id: e.pointerId }; });
  canvas.addEventListener('pointermove', e => {
    if (down && down.id === e.pointerId) {
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (!drag && Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { drag = { a: down.a }; try { canvas.setPointerCapture(e.pointerId); } catch (_) {} }
      if (drag) {
        const lo = tips[0].open - STEPA * 0.4, hi = tips[N - 1].open + STEPA * 0.4;
        drag.a = Math.max(lo, Math.min(hi, down.a - dx / canvas.clientWidth * 2.4));
        kick();
        return;
      }
    }
    if (e.pointerType !== 'mouse') return;
    const i = hit(e);
    if (i !== hover) { hover = i; canvas.style.cursor = i >= 0 ? 'pointer' : 'grab'; kick(); }
  });
  const release = e => {
    if (drag) { const i = nearest(drag.a); drag = null; chosen = i; onPick(tips[i].id); kick(); }
    else if (down && e.type === 'pointerup' && Math.hypot(e.clientX - down.x, e.clientY - down.y) <= 8) { const i = hit(e); if (i >= 0) onPick(tips[i].id); }
    down = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', () => { if (!drag) { hover = -1; kick(); } });

  // The set builder drives the fan: shade turns the fan to that stick, style repaints, finish changes the clear coat.
  let lastStyle = state.style;
  addEventListener('ec:set', ({ detail }) => {
    chosen = Math.max(0, tips.findIndex(t => t.id === detail.shade));
    tips.forEach(t => {
      if (detail.style !== lastStyle) { paint(t.cv, t.hex, detail.style); t.map.needsUpdate = true; }
      const matte = detail.finish === 'matte';
      t.mat.clearcoat = matte ? 0 : 1;
      t.mat.roughness = matte ? 0.78 : 0.38;
      t.mat.clearcoatRoughness = matte ? 0.6 : 0.04;
    });
    lastStyle = detail.style;
    dirty = true; kick();
  });
  // Lamp on: the room goes dark and the cure lamp lights the fan from above, cool violet-white
  function relight() {
    const n = document.documentElement.classList.contains('lampon');
    floor.material.opacity = n ? 0.45 : 0.2;
    key.color.set(n ? 0xd9d2ff : 0xfff4ea); key.intensity = n ? 1.1 : 1.6;
    key.position.set(n ? 0 : -3, 6, n ? 0.5 : 2.5);
    hemi.color.set(n ? 0x6e5f86 : 0xfff8f0); hemi.groundColor.set(n ? 0x1c1317 : 0xd9c9c0); hemi.intensity = n ? 0.35 : 0.55;
    stickMat.emissive.set(n ? 0x3b3456 : 0x000000); stickMat.opacity = n ? 0.9 : 0.78; // frosted white under the violet lamp, not grey
    renderer.toneMappingExposure = n ? 0.85 : 1.05;
    dirty = true; kick();
  }
  addEventListener('ec:theme', relight);
  addEventListener('ec:ready', () => { setTimeout(() => { opened = true; kick(); }, 250); });

  canvas.addEventListener('webglcontextlost', e => { if (!lite) e.preventDefault(); stage.classList.add('nogl'); }); // phones: no restore loop, keep the still fallback
  canvas.addEventListener('webglcontextrestored', () => { stage.classList.remove('nogl'); dirty = true; kick(); });

  relight();
  layout();
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera); // first frame before the loader lifts
  // QA hook: which stick the fan has turned to, and whether it has settled
  stage.fanState = () => ({ centre: tips[nearest(turn.a)].id, chosen: tips[chosen].id, settled: Math.abs(turn.v) < 2e-3 && Math.abs(target() - turn.a) < 2e-3 });
}
