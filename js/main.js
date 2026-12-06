// Earthchild Nails: one rAF loop for scroll work, the cloth shader, the loader and the set builder.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const WA = '27789846960';
const isPhone = matchMedia('(max-width: 640px)').matches;

/* ---------- data: shades seen in her posted work (Facebook photos, viewed 3 Dec 2026) ---------- */
export const SHADES = [
  { id: 'milky', name: 'Milky white', hex: '#F1E9E2' },
  { id: 'ballet', name: 'Ballet pink', hex: '#EBC3C1' },
  { id: 'nude', name: 'Mauve nude', hex: '#C9A09B' },
  { id: 'pink', name: 'Hot pink', hex: '#E0306E' },
  { id: 'coral', name: 'Coral', hex: '#F07A55' },
  { id: 'red', name: 'Classic red', hex: '#C3121F' },
  { id: 'wine', name: 'Deep wine', hex: '#6E1630' },
  { id: 'charcoal', name: 'Charcoal', hex: '#3A3638' },
];
// Her photos: her own posts on her public Instagram (@earthchildnails, read 6 Dec 2026), each shot on her cream cloth
// beside her rose card. 640 px copies; ask her for the originals. An empty file name falls back to a labelled placeholder.
const PHOTOS = [
  { file: 'work-1.jpg', cap: 'French tips with a glitter fade' },
  { file: 'work-2.jpg', cap: 'Hot pink gloss' },
  { file: 'work-3.jpg', cap: 'Pink to white fade' },
  { file: 'work-4.jpg', cap: 'Coral with a daisy accent' },
  { file: 'work-5.jpg', cap: 'Bright red' },
  { file: 'work-6.jpg', cap: 'Charcoal with floral art' },
  { file: 'work-7.jpg', cap: 'Almond nude, white French' },
  { file: 'work-8.jpg', cap: 'Classic red' },
  { file: 'work-9.jpg', cap: 'Mauve, silver glitter and white' },
  { file: 'work-10.jpg', cap: 'Soft pink French' },
  { file: 'work-11.jpg', cap: 'Pink with white flowers' },
  { file: 'work-12.jpg', cap: 'Teal with glitter accents' },
];

/* ---------- loader: three coats against the real load ---------- */
const loader = $('.loader');
const num = $('.l-num'), stepTxt = $('.l-step');
const c1 = $('.coat.c1'), c2 = $('.coat.c2');
const tasks = new Map();
const track = (name, p) => { tasks.set(name, false); p.then(() => tasks.set(name, true), () => tasks.set(name, true)); return p; };
let shown = 0;
const t0 = performance.now();
// coat path: gel flowing from the cuticle to the free edge with a soft levelling meniscus at its front edge
function coatPath(level, t, wob) {
  const y = 186 - level * 120;
  let d = `M100 190 L100 ${y}`;
  for (let x = 100; x <= 162; x += 4) {
    const w = wob * (Math.sin(x * 0.21 + t * 2.1) * 0.6 + Math.sin(x * 0.43 - t * 1.3) * 0.4);
    const dome = -5 * (1 - ((x - 130) / 31) ** 2); // the brush leaves the gel higher in the middle
    d += ` L${x} ${(y + w + dome).toFixed(1)}`;
  }
  return d + ' L162 190 Z';
}
const gloss = $('.l-gloss');
function loaderFrame(now) {
  if (!loader || loader.classList.contains('gone')) return;
  const total = tasks.size || 1;
  const done = [...tasks.values()].filter(Boolean).length;
  const elapsed = now - t0;
  const target = Math.min(done / total, elapsed / 1600) * 100; // at least ~1.6 s so the coats read
  shown += (Math.max(target, shown) - shown) * 0.08;
  if (done === total && elapsed > 1600 && target >= 100 && shown > 99.4) shown = 100;
  const p = shown / 100, t = now / 1000;
  num.textContent = Math.floor(shown) + '%';
  const base = Math.min(p / 0.4, 1), col = Math.max(0, Math.min((p - 0.4) / 0.45, 1)), top = Math.max(0, (p - 0.85) / 0.15);
  c1.setAttribute('d', coatPath(base, t, 1.6 * (1 - base) + 0.3));
  c2.setAttribute('d', coatPath(col, t + 1, 1.6 * (1 - col) + 0.3));
  gloss.style.opacity = (0.35 + 0.25 * col + 0.4 * top).toFixed(2);
  stepTxt.textContent = p < 0.4 ? 'Rubber base' : p < 0.85 ? 'Colour coat' : 'Top coat';
  if (shown >= 100) return cure();
  requestAnimationFrame(loaderFrame);
}
function cure() {
  loader.classList.add('on', 'cured');
  stepTxt.textContent = 'Cured';
  setTimeout(() => {
    loader.classList.add('gone');
    root.classList.remove('booting');
    root.classList.add('ready');
    window.dispatchEvent(new Event('ec:ready'));
    $$('.hero .rise').forEach(e => e.classList.add('in'));
    setTimeout(() => loader.remove(), 1400);
  }, 900);
}
setTimeout(() => { if (loader && !loader.classList.contains('gone')) { tasks.forEach((v, k) => tasks.set(k, true)); } }, 60000);

track('fonts', document.fonts.ready);
track('window', new Promise(r => (document.readyState === 'complete' ? r() : addEventListener('load', r, { once: true }))));

/* ---------- theme: Daylight / Lamp on ---------- */
const lampBtn = $('.lamp');
function placePill() {
  lampBtn.setAttribute('aria-pressed', root.classList.contains('lampon'));
  $('meta[name="theme-color"]').content = root.classList.contains('lampon') ? '#1C1317' : '#FBF6EF';
}
lampBtn.addEventListener('click', () => {
  const night = !root.classList.contains('lampon');
  root.classList.toggle('lampon', night);
  try { localStorage.setItem('ec-theme', night ? 'night' : 'day'); } catch (e) {}
  cloth.beam(night);
  placePill();
  window.dispatchEvent(new Event('ec:theme'));
});
placePill();

/* ---------- menu (lays over the page) ---------- */
const menuBtn = $('.menu-btn'), sheet = $('#sheet');
function setMenu(open) {
  root.classList.toggle('navopen', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  sheet.inert = !open;
}
menuBtn.addEventListener('click', () => setMenu(!root.classList.contains('navopen')));
addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('navopen')) { setMenu(false); menuBtn.focus(); } });

/* ---------- glide for in-page links ---------- */
let glide = null;
function glideTo(el) {
  const barH = $('.bar').offsetHeight;
  const from = scrollY, to = Math.max(0, el.getBoundingClientRect().top + scrollY - barH - 8);
  const dur = 850, start = performance.now();
  const ease = t => 1 - Math.pow(1 - t, 4);
  cancelAnimationFrame(glide);
  const step = now => {
    const t = Math.min((now - start) / dur, 1);
    scrollTo({ top: from + (to - from) * ease(t), behavior: 'instant' });
    if (t < 1) glide = requestAnimationFrame(step);
    else el.focus({ preventScroll: true });
  };
  glide = requestAnimationFrame(step);
}
['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => cancelAnimationFrame(glide), { passive: true }));
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href');
  const el = id === '#top' ? document.body : $(id);
  if (!el) return;
  e.preventDefault();
  setMenu(false);
  if (!el.hasAttribute('tabindex') && el !== document.body) el.setAttribute('tabindex', '-1');
  glideTo(el);
}));

/* ---------- buttons: gel highlight follows the mouse, a bead levels on tap ---------- */
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  const b = e.target.closest?.('.btn');
  if (b) { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%'); }
}, { passive: true });
addEventListener('pointerdown', e => {
  const b = e.target.closest?.('.btn, .seg button, .sw');
  if (!b) return;
  const r = b.getBoundingClientRect(), d = document.createElement('i');
  d.className = 'bead';
  d.style.left = e.clientX - r.left + 'px'; d.style.top = e.clientY - r.top + 'px';
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden';
  b.append(d);
  setTimeout(() => d.remove(), 750);
});

/* ---------- set builder ---------- */
const state = { shade: 'red', style: 'solid', finish: 'gloss', art: 'none' };
const shadeBox = $('.shades');
SHADES.forEach(s => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'sw'; b.setAttribute('role', 'radio'); b.dataset.v = s.id;
  b.innerHTML = `<i style="background:${s.hex}"></i><span>${s.name}</span>`;
  b.addEventListener('click', () => setState({ shade: s.id }));
  let pt = 'mouse'; b.addEventListener('pointerdown', e => { pt = e.pointerType; });
  b.addEventListener('click', () => { if (pt !== 'mouse') setTimeout(() => b.blur(), 0); }); // a tap leaves no focus ring, so only the chosen shade is outlined
  shadeBox.append(b);
});
$$('.seg').forEach(g => g.addEventListener('click', e => {
  const b = e.target.closest('button'); if (b) setState({ [g.dataset.key]: b.dataset.v });
}));
// arrow keys move within a radio group
$$('[role="radiogroup"]').forEach(g => g.addEventListener('keydown', e => {
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  const items = $$('[role="radio"]', g), i = items.indexOf(document.activeElement);
  if (i < 0) return;
  e.preventDefault();
  const n = items[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length];
  n.focus(); n.click();
}));
const words = {
  style: { solid: 'solid', french: 'French', glitter: 'glitter fade' },
  finish: { gloss: 'gloss', matte: 'matte' },
  art: { none: '', accent: 'with an accent nail', full: 'with full nail art' },
};
function setState(patch) {
  Object.assign(state, patch);
  $$('.sw').forEach(b => { const on = b.dataset.v === state.shade; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; });
  $$('.seg').forEach(g => $$('button', g).forEach(b => { const on = b.dataset.v === state[g.dataset.key]; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }));
  const shade = SHADES.find(s => s.id === state.shade);
  const parts = [shade.name, words.style[state.style], words.finish[state.finish]].join(', ');
  const text = `${parts}, on rubber base${words.art[state.art] ? ' ' + words.art[state.art] : ''}`;
  $('.sum-text').textContent = text;
  const msg = `Hi Earthchild Nails, I'd like to book this set: ${text}. When do you have a gap?`;
  $$('.paint-fallback i').forEach(i => (i.style.background = shade.hex));
  root.style.setProperty('--shade', shade.hex);
  $('.send').href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  window.dispatchEvent(new CustomEvent('ec:set', { detail: { ...state } }));
}
setState({});

/* ---------- her work: her own photos, swiped sideways; a slim gel bar shows where you are ---------- */
const reel = $('.reel');
PHOTOS.forEach((p, i) => {
  const li = document.createElement('li');
  const r = ((i * 37) % 5 - 2) * 0.45;
  li.innerHTML = p.file
    ? `<div class="frame" style="--r:${r}deg"><img src="${p.file.startsWith('data:') ? p.file : 'photos/' + p.file}" alt="${p.cap}, nails by Earthchild Nails" width="640" height="481" decoding="async"></div><p class="fcap">${p.cap}</p>`
    : `<div class="frame" style="--r:${r}deg"><span class="ruffle"></span><span class="tips">${p.tips.map(c => `<i style="background:${c}"></i>`).join('')}</span><span class="tag">Her photo goes here</span></div><p class="fcap">${p.cap}</p>`;
  reel.append(li);
});
const rbar = $('.reel-bar'), rthumb = $('.reel-bar i'), rcount = $('.reel-count');
const pad2 = n => String(n).padStart(2, '0');
function syncReel() {
  const max = reel.scrollWidth - reel.clientWidth, f = Math.min(1, reel.clientWidth / reel.scrollWidth), p = max > 0 ? reel.scrollLeft / max : 0;
  rthumb.style.width = f * 100 + '%';
  rthumb.style.transform = `translateX(${p * (1 / f - 1) * 100}%)`;
  const items = $$('li', reel), edge = reel.scrollLeft + reel.clientWidth + 4;
  const seen = Math.max(1, items.filter(li => li.offsetLeft + li.offsetWidth * 0.6 <= edge).length);
  rcount.textContent = `${pad2(seen)} / ${pad2(items.length)}`;
  rbar.setAttribute('aria-valuenow', Math.round(p * 100));
}
reel.addEventListener('scroll', syncReel, { passive: true });
addEventListener('resize', syncReel);
// eased motion: one loop glides scrollLeft towards a rgoal, so the arrows, the bar and the keys all move the same calm way (snap is off while it runs)
const photoStarts = () => { const it = $$('li', reel), max = reel.scrollWidth - reel.clientWidth; return it.map(li => Math.min(max, li.offsetLeft - it[0].offsetLeft)); };
let rgoal = 0, rpos = 0, rgl = 0, rsettle = false;
const nearestPhoto = x => photoStarts().reduce((b, s) => Math.abs(s - x) < Math.abs(b - x) ? s : b, 0);
function reelGlide(to, snapAfter) {
  rgoal = to; rsettle = !!snapAfter;
  if (rgl) return;
  rpos = reel.scrollLeft; reel.style.scrollSnapType = 'none';
  let t0 = performance.now();
  const tick = t => {
    rpos += (rgoal - rpos) * (1 - Math.exp(-Math.min(0.1, (t - t0) / 1000) * 9)); t0 = t; // time-based ease, same feel at any frame rate
    if (Math.abs(rgoal - rpos) < 0.6) { reel.scrollLeft = rgoal; rgl = 0; if (rsettle) reel.style.scrollSnapType = ''; return; }
    reel.scrollLeft = rpos; rgl = requestAnimationFrame(tick);
  };
  rgl = requestAnimationFrame(tick);
}
const stopReel = () => { if (rgl) { cancelAnimationFrame(rgl); rgl = 0; reel.style.scrollSnapType = ''; } };
['touchstart', 'wheel'].forEach(t => reel.addEventListener(t, stopReel, { passive: true }));
const arrows = $$('.reel-btn');
function reelStep(dir) { // exactly one photo per press, from where the reel really is (or is heading)
  const sl = rgl ? rgoal : reel.scrollLeft, st = photoStarts();
  const t = dir > 0 ? st.find(s => s > sl + 12) : [...st].reverse().find(s => s < sl - 12);
  if (t !== undefined) reelGlide(t, true);
}
arrows.forEach(b => b.addEventListener('click', () => reelStep(+b.dataset.dir)));
$('.reel-wrap').addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); reelStep(e.key === 'ArrowRight' ? 1 : -1); } });
const syncArrows = () => { const max = reel.scrollWidth - reel.clientWidth; arrows[0].setAttribute('aria-disabled', reel.scrollLeft < 3); arrows[1].setAttribute('aria-disabled', reel.scrollLeft > max - 3); };
reel.addEventListener('scroll', syncArrows, { passive: true });
addEventListener('resize', syncArrows);
// the bar is also a handle: the reel follows the pointer on an ease, and settles gently on the nearestPhoto photo when let go
rbar.addEventListener('pointerdown', e => {
  const to = ev => { const r = rbar.getBoundingClientRect(); return Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * reel.scrollWidth - reel.clientWidth / 2; };
  reelGlide(to(e), false);
  try { rbar.setPointerCapture(e.pointerId); } catch (_) {}
  rbar.classList.add('drag');
  rbar.onpointermove = ev => reelGlide(to(ev), false);
  rbar.onpointerup = rbar.onpointercancel = () => { rbar.onpointermove = null; rbar.classList.remove('drag'); reelGlide(nearestPhoto(Math.max(0, Math.min(rgoal, reel.scrollWidth - reel.clientWidth))), true); };
});
syncArrows();
syncReel();
track('photos', Promise.all($$('img', reel).map(im => im.decode().catch(() => {}))));

/* ---------- hours: open now, today marked (SA time) ---------- */
function hours() {
  const f = new Intl.DateTimeFormat('en-ZA', { weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Johannesburg' });
  const parts = Object.fromEntries(f.formatToParts(new Date()).map(p => [p.type, p.value]));
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday.slice(0, 3));
  const mins = +parts.hour * 60 + +parts.minute;
  $$('.week li').forEach(li => li.classList.toggle('today', +li.dataset.d === day));
  const open = day >= 1 && day <= 5 && mins >= 480 && mins < 1110;
  const now = $('.now');
  now.textContent = open ? 'Open now, until 18:30' : day >= 1 && day <= 5 && mins < 480 ? 'Closed, opens 08:00 today' : 'Closed now, WhatsApp to book';
  now.style.setProperty('--dot', open ? '#4F9A5C' : '#B0868F');
}
hours(); setInterval(hours, 60000);

/* ---------- map: tap to load ---------- */
$('.map-load').addEventListener('click', e => {
  const f = document.createElement('iframe');
  f.title = 'Map: Earthchild Nails, 1 Rossini Boulevard, Vanderbijlpark';
  f.src = 'https://www.google.com/maps?q=-26.7225252,27.8369792&z=16&output=embed';
  f.loading = 'lazy';
  e.currentTarget.replaceWith(f);
});

/* ---------- cloth: the cream ruffle she shoots every set on, as a half-res shader ---------- */
const cloth = (() => {
  const cv = $('.cloth');
  // phones/tablets: no cloth shader at all (3 GPU contexts made the Huawei flash black and leave it white at night); CSS page colour instead
  if (matchMedia('(max-width: 1024px)').matches) { cv.remove(); return { beam() {}, draw() {} }; }
  const gl = cv.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'low-power' });
  const api = { beam() {}, draw() {} };
  if (!gl) return api;
  const vs = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 v; uniform vec2 res, m; uniform float t, sc, beam, from, to, ms, gu;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
float H(vec2 p){
  vec2 w=vec2(fbm(p*.7+vec2(t*.11+gu,0.)),fbm(p*.7+vec2(5.2,t*.09+gu*.6)));
  vec2 q=p+1.4*w;
  // broad ruffles: folds run mostly across, gently curved, like gathered cotton
  return fbm(vec2(q.x*.45,q.y*1.5))*1.1+.25*fbm(q*2.2);
}
vec2 MP;
// the cloth lifts softly around the pointer: folds are pushed outward and a gentle swell rises
float S(vec2 p){vec2 d=p-MP;float f=exp(-dot(d,d)*2.4)*ms;return H(p-d*f*.5)+f*.22;}
void main(){
  vec2 uv=v; float asp=res.x/res.y;
  vec2 p=vec2(uv.x*asp,uv.y)*2.2+vec2(0.,sc);
  MP=vec2(m.x*asp,m.y)*2.2+vec2(0.,sc);
  float e=.012;
  float h=S(p), hx=S(p+vec2(e,0.)), hy=S(p+vec2(0.,e));
  vec3 n=normalize(vec3((h-hx)/e*.16,(h-hy)/e*.16,1.));
  float top=1.-uv.y;
  float k=clamp((beam*1.6-top)/.6,0.,1.);
  float night=mix(from,to,k);
  // day: window light from the top-left, warm in the light, a touch cool in the folds
  vec3 L=normalize(vec3(-.5,.6,.65));
  float d=clamp(dot(n,L),0.,1.);
  vec3 cream=vec3(.984,.965,.937);
  vec3 dayc=mix(cream*vec3(.86,.845,.86),cream*vec3(1.012,1.,.985),smoothstep(.35,.95,d));
  dayc+=vec3(.012,.006,0.)*(1.-uv.y);
  // night: the LED lamp from above, violet-white rims on the folds over deep plum
  vec3 Ln=normalize(vec3(0.,.8,.6));
  float dn=clamp(dot(n,Ln),0.,1.);
  vec3 plum=vec3(.110,.075,.090);
  float pool=smoothstep(1.2,0.,length(vec2((uv.x-.5)*asp*.7,uv.y-1.05)));
  vec3 nightc=plum*(.75+.45*dn)+vec3(.30,.27,.45)*pow(dn,6.)*(.10+.25*pool)+vec3(.05,.035,.06)*pool;
  vec3 col=mix(dayc,nightc,night);
  col+=(h12(gl_FragCoord.xy+fract(t))-.5)*.018;
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return api;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const u = { res: U('res'), t: U('t'), sc: U('sc'), beam: U('beam'), from: U('from'), to: U('to'), m: U('m'), ms: U('ms'), gu: U('gu') };
  // pointer (mouse, pen or finger, also while a finger scrolls) eases after it; strength fades when it rests
  const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, s: 0, ts: 0, at: 0 };
  const aimAt = (x, y) => { ptr.tx = x / innerWidth; ptr.ty = 1 - y / innerHeight; ptr.ts = 1; ptr.at = performance.now(); };
  addEventListener('pointermove', e => aimAt(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => { const t = e.touches[0]; if (t) aimAt(t.clientX, t.clientY); }, { passive: true });
  let gust = 0, gv = 0, lastSy = scrollY;
  let from = root.classList.contains('lampon') ? 1 : 0, to = from, beamT = 1, beamStart = 0;
  const phoneC = matchMedia('(max-width: 1024px)').matches;
  const scale = phoneC ? 0.35 : 0.5; // phones: lighter cloth so the GPU never drops it
  function size() {
    const w = Math.round(innerWidth * Math.min(devicePixelRatio, 2) * scale);
    const h = Math.round(cv.clientHeight * Math.min(devicePixelRatio, 2) * scale);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
  }
  new ResizeObserver(size).observe(cv); size();
  let last = 0;
  api.beam = night => { from = night ? 0 : 1; to = night ? 1 : 0; beamStart = performance.now(); beamT = 0; };
  api.draw = (now, sy) => {
    if (document.hidden) return;
    gv += (Math.min(Math.abs(sy - lastSy), 120) - gv) * 0.12; lastSy = sy; // smoothed scroll speed
    const moving = beamT < 1;
    if (!moving && now - last < (phoneC ? 50 : 33)) return; // ~30 fps is plenty for a slow cloth
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    gust += gv * 0.0009;
    if (now - ptr.at > 1400) ptr.ts = 0;
    const k = Math.min(1, dt * 4);
    ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k; ptr.s += (ptr.ts - ptr.s) * Math.min(1, dt * 1.6);
    gl.uniform2f(u.m, ptr.x, ptr.y); gl.uniform1f(u.ms, ptr.s); gl.uniform1f(u.gu, gust);
    beamT = Math.min((now - beamStart) / 950, 1);
    gl.uniform2f(u.res, cv.width, cv.height);
    gl.uniform1f(u.t, (now / 1000) % 600);
    gl.uniform1f(u.sc, sy * -0.00035);
    gl.uniform1f(u.beam, beamT);
    gl.uniform1f(u.from, from); gl.uniform1f(u.to, to);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  // a dropped context must never show black: hide the cloth, the page colour shows instead
  cv.addEventListener('webglcontextlost', () => { cv.style.visibility = 'hidden'; api.draw = () => {}; });
  return api;
})();

/* ---------- one frame loop: read everything, then write ---------- */
const prog = $('.progress i');
const links = $$('.links a');
const spy = ['#set', '#prices', '#work', '#visit'].map(id => $(id));
let vh = innerHeight;
addEventListener('resize', () => { vh = innerHeight; });
let lastSy = -1, clothT = 0;
const clothImg = $('.cloth-img'); // phones: her cloth as a still picture (rendered from the desktop shader) that drifts slowly as you scroll; no GPU shader
function frame(now) {
  // reads
  const sy = scrollY, max = document.documentElement.scrollHeight - vh;
  const spyTops = spy.map(s => s.getBoundingClientRect().top);
  // writes
  const p = max > 0 ? Math.min(sy / max, 1) : 0;
  prog.style.transform = `scaleX(${p})`;
  let cur = -1;
  spyTops.forEach((t, i) => { if (t < vh * 0.45) cur = i; });
  links.forEach((a, i) => (i === cur ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  if (sy !== lastSy) { lastSy = sy; drawStrings(); clothImg.style.transform = `translate3d(0,${(-p * 0.36 * vh).toFixed(1)}px,0) scale(${(1.04 + 0.04 * Math.sin(p * 6)).toFixed(4)})`; }
  if (now - clothT > 40) { clothT = now; clothImg.style.setProperty('--mix', (0.5 + 0.5 * Math.sin(now / 2600 + p * 14)).toFixed(3)); } // the folds shift as you scroll and slowly on their own
  cloth.draw(now, sy);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- the paint string: a ribbon of gel in her chosen shade that draws itself down the page as you scroll ----------
   One small SVG per section (page-tied, scrolls with the page; no fixed layer). It runs down a side margin and only swings
   across in the gap between sections, so it never sits behind text. A bead of gel rides at its front. */
const NS = 'http://www.w3.org/2000/svg';
const strings = ['.hero', '.prices', '.work', '.bench'].map(q => $(q)).filter(Boolean).map((sec, i) => {
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'string'); svg.setAttribute('aria-hidden', 'true');
  const mk = (tag, c) => { const p = document.createElementNS(NS, tag); p.setAttribute('class', c); svg.append(p); return p; };
  const guide = mk('path', 's-guide'), shadow = mk('path', 's-shadow'), body = mk('path', 's-body');
  const streaks = [0, 1, 2, 3, 4].map(j => mk('path', 's-streak ' + (j % 2 ? 'lt' : 'dk')));
  const gloss = mk('path', 's-gloss'), bead = mk('circle', 's-bead');
  sec.prepend(svg);
  return { sec, svg, guide, shadow, body, streaks, gloss, bead, i, n: 0, p: -1 };
});
// the stroke is built from points along its centre line: a width that swells and thins like a loaded brush, slightly
// ragged edges, and bristle streaks running along it; scrolling reveals it point by point with a gel bead at the front
const STREAK = [-0.62, -0.3, 0.05, 0.36, 0.66];
function layStrings() {
  // one line through the page: it starts beside the shade picker in the hero, runs down a side margin of each section,
  // swings across into the next one, and lifts off at the end of the bench section. All sizes come from page positions,
  // so the pieces join exactly and the brush width and streaks carry straight through each join.
  const phone = innerWidth <= 640, W0 = phone ? 7.5 : 13, g = phone ? 46 : 64;
  const absTop = el => { let t = 0; for (; el; el = el.offsetParent) t += el.offsetTop; return t; }; // layout position, ignores the rise-in transforms
  const tops = strings.map(s => absTop(s.sec));
  const shadeTop = absTop($('.opt'));
  strings.forEach((s, idx) => {
    const w = s.sec.offsetWidth, h = s.sec.offsetHeight, top = tops[idx], last = idx === strings.length - 1;
    const pad = parseFloat(getComputedStyle(s.sec).paddingLeft) || 20, m = Math.max(10, Math.min(pad * 0.42, 60));
    const L = s.i % 2 ? w - m : m, R = s.i % 2 ? m : w - m, dir = s.i % 2 ? -1 : 1, wob = phone ? 3 : 7;
    const y0 = idx === 0 ? Math.max(0, shadeTop - top) : g;
    const yEnd = last ? h - 40 : h - g, yNext = last ? 0 : tops[idx + 1] - top + g;
    let d = `M${L} ${y0}`;
    const n = Math.max(2, Math.round((yEnd - y0) / 260)), seg = (yEnd - y0) / n;
    for (let k = 1; k <= n; k++) { const y = y0 + seg * k, x = L + dir * wob * (k % 2 ? 1 : -0.6); d += ` S${L + dir * wob * (k % 2 ? -1 : 1)} ${y - seg / 2} ${x} ${y}`; }
    if (!last) { const gap = yNext - yEnd; d += ` C${L} ${yEnd + gap * 0.9} ${R} ${yEnd + gap * 0.1} ${R} ${yNext}`; }
    s.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    s.guide.setAttribute('d', d);
    const len = s.guide.getTotalLength(), step = 5, pts = [];
    for (let l = 0; l <= len; l += step) pts.push(s.guide.getPointAtLength(l));
    let seed = 9 + s.i * 31; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const f = v => v.toFixed(1);
    s.Lp = []; s.Rp = []; s.St = STREAK.map(() => []); s.Gl = []; s.W = []; s.Ym = [];
    let ym = -Infinity;
    pts.forEach((p, k) => {
      const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)];
      let tx = b.x - a.x, ty = b.y - a.y; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl;
      const nx = -ty, ny = tx, l = k * step, Y = top + p.y; // Y: page position, shared by every piece
      let wd = W0 * (0.84 + 0.12 * Math.sin(Y / 97) + 0.06 * Math.sin(Y / 23));
      if (idx === 0) wd *= Math.min(1, 0.25 + l / 60);           // the brush touches down
      if (last) wd *= Math.min(1, 0.15 + (len - l) / 110);       // and lifts off at the end
      const half = wd / 2, jl = (rnd() - 0.5) * (phone ? 0.5 : 0.9), jr = (rnd() - 0.5) * (phone ? 0.5 : 0.9);
      s.W.push(wd); ym = Math.max(ym, p.y); s.Ym.push(ym);
      s.Lp.push(`${f(p.x + nx * (half + jl))} ${f(p.y + ny * (half + jl))}`);
      s.Rp.push(`${f(p.x - nx * (half + jr))} ${f(p.y - ny * (half + jr))}`);
      STREAK.forEach((o, j) => { const oo = o + 0.05 * Math.sin(Y / (31 + j * 7) + j); s.St[j].push(`${f(p.x + nx * half * oo)} ${f(p.y + ny * half * oo)}`); });
      s.Gl.push(`${f(p.x + nx * half * -0.4 - 0.4)} ${f(p.y + ny * half * -0.4 - 0.4)}`);
    });
    s.pts = pts; s.n = pts.length; s.k = -1;
  });
}
function s_reset() { strings.forEach(s => { s.k = -1; }); }
function drawStrings() {
  for (const s of strings) {
    if (!s.n) continue;
    const lim = vh * 0.8 - s.sec.getBoundingClientRect().top; // the drawing front, in this piece's own units
    let lo = 0, hi = s.n - 1;
    if (s.Ym[0] > lim) hi = 0; else { while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (s.Ym[mid] <= lim) lo = mid; else hi = mid - 1; } hi = lo; }
    const k = hi;
    if (k === s.k) continue;
    s.k = k;
    if (k < 1) { [s.body, s.shadow, s.gloss, ...s.streaks].forEach(e => e.setAttribute('d', '')); s.bead.style.opacity = 0; continue; }
    const shape = 'M' + s.Lp.slice(0, k + 1).join(' L') + ' L' + s.Rp.slice(0, k + 1).reverse().join(' L') + 'Z';
    s.body.setAttribute('d', shape); s.shadow.setAttribute('d', shape);
    const line = a => (a.length > 1 ? 'M' + a.join(' L') : '');
    s.streaks.forEach((e, j) => e.setAttribute('d', line(s.St[j].slice(Math.min(k, 3 + j * 2), Math.max(0, k - 2) + 1))));
    s.gloss.setAttribute('d', line(s.Gl.slice(0, Math.max(1, k - 1) + 1)));
    const at = s.pts[k], end = k >= s.n - 1;
    s.bead.setAttribute('cx', at.x.toFixed(1)); s.bead.setAttribute('cy', at.y.toFixed(1)); s.bead.setAttribute('r', (s.W[k] * (end ? 0.5 : 0.62)).toFixed(1));
    s.bead.style.opacity = end ? 0 : 1; // past the join, the next piece carries the bead
  }
}
layStrings();
new ResizeObserver(() => { layStrings(); s_reset(); drawStrings(); }).observe(document.body);

/* ---------- rise-in ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px 20% 0px' });
$$('.rise').filter(el => !el.closest('.hero')).forEach(el => io.observe(el));

/* ---------- the paint set (three.js): the hero and the toy in one canvas; the loader waits for its first frame ---------- */
const noGL = /[?&]nogl/.test(location.search); // test switch: ?nogl = no 3D at all
track('paint', (noGL ? Promise.reject(new Error('nogl test')) : import('paint'))
  .then(m => m.start({ canvas: $('.paint'), stage: $('#set'), shades: SHADES, state, hint: $('.hint-t'), onPick: id => setState({ shade: id }) }))
  .catch(err => { $('#set').classList.add('nogl'); console.warn('paint fallback', err && err.message); }));
requestAnimationFrame(loaderFrame);
