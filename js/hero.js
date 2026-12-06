// Hero (round 5): a full press-on set, ten almond tips laid flat on her cloth in a wreath (like the rose wreath on her
// card), seen from above, with the headline inside. Every few seconds a fresh coat of the next shade flows over the set,
// thumb to pinky, both hands at once; tapping brings the next coat at once. Pointer tilts the set so the gloss moves;
// scrolling turns the wreath a little. Nothing stands upright any more.
import * as THREE from 'three';
import { gelRoom, tipGeometry } from 'fan';

export async function start({ canvas, stage, shades, caption }) {
  const phone = matchMedia('(max-width: 640px)').matches;
  const lite = matchMedia('(max-width: 1024px)').matches; // phones/tablets: no shadow maps or clearcoat (Mali GPU resets = black page)
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.environment = gelRoom(renderer, true); // overhead lamp bar + softboxes: long gloss streaks on tips seen from above
  const camera = new THREE.PerspectiveCamera(22, 1, 0.1, 400);
  camera.up.set(0, 0, -1); // looking down at the cloth: -z is up the screen
  const key = new THREE.DirectionalLight(0xfff4ea, 1.6);
  key.castShadow = true;
  key.shadow.mapSize.set(phone ? 1024 : 2048, phone ? 1024 : 2048);
  key.shadow.radius = 6;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.02;
  const hemi = new THREE.HemisphereLight(0xfff8f0, 0xe0c8bc, 0.7);
  scene.add(key, key.target, hemi);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  // one real medium-almond press-on (about 14 x 24 mm): wide cuticle with a soft arch, straight sides, gentle almond point,
  // C-curve so it rests on its side walls. Length 1, centred on its middle, lying gel side up.
  const geo = tipGeometry({ L: 1, w: 0.29, flare: 0.03, taper: 0.58, point: 0.55, arc: 0.07, round0: 0.08, th: 0.032, cc: 0.85, arch: 0.04 });
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0.5);

  // a set is two hands, thumb to pinky (thumb biggest, pinky smallest), laid as the two branches of a wreath
  const SIZE = [1, 0.86, 0.9, 0.84, 0.72];
  const TW = 128, TH = 256;
  const wreath = new THREE.Group(); scene.add(wreath);
  const tips = [];
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (const side of [-1, 1]) for (let i = 0; i < 5; i++) {
    const cv = document.createElement('canvas'); cv.width = TW; cv.height = TH;
    const map = new THREE.CanvasTexture(cv); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
    const mat = new THREE.MeshPhysicalMaterial({ map, roughness: lite ? 0.08 : 0.3, specularIntensity: 0.5, clearcoat: lite ? 0 : 1, clearcoatRoughness: 0.035, envMapIntensity: 1.15 });
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true;
    wreath.add(mesh);
    tips.push({ side, i, mesh, map, g: cv.getContext('2d'), k: -1, jit: (rnd() - 0.5) * 0.1 }); // hand-placed: each a hair off
  }

  // a coat flows from the cuticle (canvas bottom) to the free edge with a domed, slightly thicker leading edge
  function paint(g, from, to, k) {
    g.fillStyle = from; g.fillRect(0, 0, TW, TH);
    if (k > 0) {
      const y = TH * (1.06 - k * 1.12), dome = TH * 0.07 * Math.sin(Math.PI * Math.min(k, 1));
      g.beginPath();
      g.moveTo(0, TH); g.lineTo(0, y + dome);
      g.quadraticCurveTo(TW / 2, y - dome, TW, y + dome);
      g.lineTo(TW, TH); g.closePath();
      g.fillStyle = to; g.fill();
      g.save(); g.clip();
      g.lineWidth = 7; g.strokeStyle = 'rgba(0,0,0,.10)';
      g.beginPath(); g.moveTo(0, y + dome + 2); g.quadraticCurveTo(TW / 2, y - dome + 2, TW, y + dome + 2); g.stroke();
      g.restore();
    }
    const gr = g.createLinearGradient(0, 0, TW, 0); // gel sits a touch deeper along the side walls
    gr.addColorStop(0, 'rgba(0,0,0,.14)'); gr.addColorStop(0.2, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.14)');
    g.fillStyle = gr; g.fillRect(0, 0, TW, TH);
  }
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const DELAY = 0.3, DUR = 1.5, FLOW = DELAY * 4 + DUR; // thumb first, pinky last
  let cur = Math.max(0, shades.findIndex(s => s.id === 'wine')), next = cur, flowT = FLOW, holdT = 0;
  const paintAll = (force) => {
    for (const t of tips) {
      const k = Math.max(0, Math.min(1, (flowT - t.i * DELAY) / DUR));
      if (!force && k === t.k) continue;
      t.k = k; paint(t.g, shades[cur].hex, shades[next].hex, ease(k)); t.map.needsUpdate = true;
    }
  };
  paintAll(true);
  const say = soft => { if (!caption) return; if (!soft) { caption.textContent = shades[next].name; return; } caption.style.opacity = 0; setTimeout(() => { caption.textContent = shades[next].name; caption.style.opacity = 1; }, 700); };
  say();
  const coat = () => { if (flowT < FLOW) return; next = (cur + 1) % shades.length; flowT = 0; holdT = 0; say(true); kick(); };

  // lay the set out to fit the stage: an ellipse round the words, tips along it pointing up like wreath leaves
  const S = 0.01; // world units per CSS pixel
  let night = false;
  const placeKey = () => { const d = camera.position.length() || 10; key.position.set((night ? 0.15 : -0.35) * d, d, (night ? 0.1 : 0.25) * d); };
  function layout() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const L = Math.max(54, Math.min(128, Math.min(w, h) * 0.19));
    const ry = h / 2 - L * 0.62, rx = Math.min(w / 2 - L * 0.62, ry * 1.55);
    const a0 = 0.5, a1 = Math.PI - 0.4;
    for (const t of tips) {
      const th = a0 + t.i * (a1 - a0) / 4;
      const px = t.side * rx * Math.sin(th), pz = ry * Math.cos(th);
      let dx = t.side * rx * Math.cos(th), dz = -ry * Math.sin(th); // along the ellipse, upwards
      let nx = px / (rx * rx), nz = pz / (ry * ry); // outward normal
      const dl = Math.hypot(dx, dz), nl = Math.hypot(nx, nz); dx /= dl; dz /= dl; nx /= nl; nz /= nl;
      const lean = 0.42 + t.jit; // leaves lean out from the stem
      const fx = dx * Math.cos(lean) + nx * Math.sin(lean), fz = dz * Math.cos(lean) + nz * Math.sin(lean);
      t.mesh.rotation.set(0, Math.atan2(-fx, -fz), 0);
      t.mesh.scale.setScalar(L * S * SIZE[t.i]);
      t.mesh.position.set(px * S, 0, pz * S);
    }
    const v = THREE.MathUtils.degToRad(camera.fov) / 2, tl = 0.1;
    const dist = (h * S / 2) / Math.tan(v);
    camera.position.set(0, dist * Math.cos(tl), dist * Math.sin(tl));
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    const R = Math.max(w, h) * S * 0.6;
    Object.assign(key.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: dist * 3 });
    key.shadow.camera.updateProjectionMatrix();
    placeKey();
    renderer.render(scene, camera);
  }
  new ResizeObserver(layout).observe(canvas);

  // pointer tilts the set on damped springs; scroll turns the wreath a little
  const aim = { x: 0, y: 0 }, tilt = { x: 0, y: 0, vx: 0, vy: 0 };
  const hero = stage.closest('section') || stage;
  hero.addEventListener('pointermove', e => {
    const r = stage.getBoundingClientRect();
    aim.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / (r.width / 2)));
    aim.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / (r.height / 2)));
  }, { passive: true });
  hero.addEventListener('pointerleave', () => { aim.x = aim.y = 0; });
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; });
  canvas.addEventListener('pointerup', e => { if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) < 8) coat(); down = null; });

  let live = false, raf = 0, last = performance.now(), started = false;
  const relight = () => {
    night = document.documentElement.classList.contains('lampon');
    floor.material.opacity = night ? 0.4 : 0.2;
    key.color.set(night ? 0xd9d2ff : 0xfff4ea); key.intensity = night ? 1.25 : 1.6;
    hemi.color.set(night ? 0x8a7aa6 : 0xfff8f0); hemi.groundColor.set(night ? 0x2a1d24 : 0xd9c9c0); hemi.intensity = night ? 0.55 : 0.7;
    renderer.toneMappingExposure = night ? 0.95 : 1.05;
    placeKey();
    if (!started) renderer.render(scene, camera);
  };
  addEventListener('ec:theme', relight);
  relight();

  function kick() { if (live && started && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  addEventListener('ec:ready', () => { started = true; holdT = 4.5; kick(); }); // first fresh coat soon after the loader lifts
  function loop(now) {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 20); last = now;
    const t = now / 1000;
    if (flowT < FLOW) {
      flowT = Math.min(FLOW, flowT + dt); paintAll();
      if (flowT === FLOW) { cur = next; paintAll(true); }
    } else if ((holdT += dt) > 6.5) coat();
    const r = hero.getBoundingClientRect();
    const sp = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height)));
    for (const k of ['x', 'y']) { const v = 'v' + k; tilt[v] += (30 * (aim[k] - tilt[k]) - 10 * tilt[v]) * dt; tilt[k] += tilt[v] * dt; }
    wreath.rotation.set(0.07 * tilt.y, 0.03 * Math.sin(t * 0.3) - 0.25 * sp, -0.07 * tilt.x);
    renderer.render(scene, camera);
    if (live) raf = requestAnimationFrame(loop);
  }
  new IntersectionObserver(([e]) => { live = e.isIntersecting; kick(); }, { rootMargin: '100px' }).observe(stage);
  canvas.addEventListener('webglcontextlost', e => { if (!lite) e.preventDefault(); stage.classList.add('nogl'); }); // phones: no restore loop, keep the still fallback
  canvas.addEventListener('webglcontextrestored', () => stage.classList.remove('nogl'));

  layout();
  if (renderer.compileAsync) await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera); // first frame before the loader lifts
}
