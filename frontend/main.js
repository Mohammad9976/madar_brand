import { ACESFilmicToneMapping, AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DirectionalLight, DoubleSide, EllipseCurve, ExtrudeGeometry, Float32BufferAttribute, Group, HalfFloatType, HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, PMREMGenerator, PerspectiveCamera, PlaneGeometry, Points, PointsMaterial, SRGBColorSpace, Scene, ShaderMaterial, Shape, ShapeGeometry, SphereGeometry, Sprite, SpriteMaterial, TubeGeometry, Vector2, Vector3, WebGLRenderTarget, WebGLRenderer } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const $ = s => [...document.querySelectorAll(s)], q = s => document.querySelector(s);
const root = document.documentElement; root.classList.add('js');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = v => v * v * (3 - 2 * v), lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));
let ACC = '#8417ff', bizName = '';
const rgb = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
const mixc = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const themeHooks = [];
const POSE_KEYS = 'x y z s rx ry rz lid o ph phx ly spread focus wp px py ps ld flat'.split(' ');

/* ---------- page ---------- */
const sections = $('.sec'), nav = q('.nav'), links = $('.nav nav a'), menu = q('.nav nav'), burger = q('.burger');
burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('open'));
const shut = () => { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); };
menu.onclick = shut; addEventListener('keydown', e => e.key === 'Escape' && shut()); addEventListener('pointerdown', e => nav.contains(e.target) || shut());
const words = q('.words'); words.innerHTML = words.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
const wordEls = $('.words span'), layerEls = $('.layers li'), stops = $('.stop'), track = q('.track'), path = q('.path'), d1 = q('.d1'), d2 = q('.d2');
const rail = q('.rail'), railBtns = [];
sections.forEach(s => { const b = document.createElement('button'); b.tabIndex = -1; b.onclick = () => scrollTo({ top: s.offsetTop, behavior: 'smooth' }); rail.append(b); railBtns.push(b); });

// where we are: section index, its inner progress p, and blend t towards the next one
const at = { i: 0, p: 0, t: 0 };
const narrow = matchMedia('(max-width:800px), (max-width:1100px) and (orientation:portrait)');
// صحنه با دستگاهِ بیننده می‌آید: گوشی → موبایل، تبلت پرتره → تبلت، بقیه → لپ‌تاپ
const formOf = () => innerWidth < 600 ? 'phone' : innerWidth < 1100 && innerHeight >= innerWidth ? 'pad' : 'desk';
let FORM = formOf();
const M$ = new Map(), top$ = e => M$.get(e)[0], h$ = e => M$.get(e)[1];
const secFirst = {}; sections.forEach(el => { if (el.dataset.k && !(el.dataset.k in secFirst)) secFirst[el.dataset.k] = el; });
const anchorId = (() => { let id = ''; return sections.map(s => s.id ? (id = s.id) : id); })();
let vh = innerHeight, trackRun = 0, queued = false, measuring = false;
let lastCur = -1, lastAnchor = null, lastSolid = null, lastLayer = -1, lastWords = -1, lastStops = -1;
function measure() {
  measuring = false;
  vh = innerHeight;
  sections.forEach(e => M$.set(e, [e.offsetTop, e.offsetHeight]));
  trackRun = Math.max(0, track.scrollWidth - innerWidth);
  onScroll();
  root.classList.add('anim');
}
function queueMeasure() { if (!measuring) { measuring = true; requestAnimationFrame(measure); } }
function queue() { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; onScroll(); }); } }
function onScroll() {
  if (!M$.size) return;
  let i = 0;
  while (i < sections.length - 1 && scrollY >= top$(sections[i + 1])) i++;
  const s = sections[i], run = Math.max(1, h$(s) - vh), y = scrollY - top$(s);
  at.i = i; at.p = clamp(y / run); at.t = 0;
  const next = sections[i + 1];
  if (next) { const from = Math.max(top$(s) + h$(s) - vh, top$(next) - vh); at.t = clamp((scrollY - from) / Math.max(1, top$(next) - from)); if (at.t > 0) at.p = 1; }
  const prog = k => { const e = secFirst[k]; return e ? clamp((scrollY - top$(e)) / Math.max(1, h$(e) - vh)) : 0; };
  const mEl = secFirst.manifesto, m = prog('manifesto'), wc = scrollY > top$(mEl) - vh * .3 ? Math.floor(m * 1.35 * wordEls.length) : -1;
  if (wc !== lastWords) { lastWords = wc; wordEls.forEach((w, k) => w.classList.toggle('on', k <= wc)); }
  const d = prog('dive'); d1.style.opacity = 1 - seg(d, .15, .4); d2.style.opacity = seg(d, .72, .88) * (1 - seg(d, .97, 1) * .4);
  const k = Math.min(4, Math.floor(prog('anatomy') * 5));
  if (k !== lastLayer) { lastLayer = k; layerEls.forEach((li, n) => li.classList.toggle('on', n === k)); }
  track.style.transform = `translateX(${prog('services') * trackRun}px)`;
  const pr = seg(prog('process'), 0, .8); path.style.setProperty('--g', pr);
  const sc = pr >= .77 ? 4 : pr >= .52 ? 3 : pr >= .27 ? 2 : pr >= .02 ? 1 : 0;
  if (sc !== lastStops) { lastStops = sc; stops.forEach((el, n) => el.classList.toggle('on', n < sc)); }
  const cur = at.t > .5 ? i + 1 : i;
  products.forEach(el => { const t = top$(el); if (Math.abs(t - scrollY) < vh * (narrow.matches ? 1.2 : 3)) el.style.setProperty('--sp', clamp((scrollY - t + vh) / (h$(el) + vh))); });
  const want = sections[cur].dataset.color || userColor;
  if (want !== ACC) setTheme(want);
  const solid = scrollY > 30;
  if (solid !== lastSolid) { lastSolid = solid; nav.classList.toggle('solid', solid); }
  if (cur !== lastCur) {
    lastCur = cur;
    sections.forEach((el, n) => el.classList.toggle('on', n === cur));
    railBtns.forEach((b, n) => b.classList.toggle('on', n === cur));
  }
  const anchor = anchorId[cur];
  if (anchor !== lastAnchor) { lastAnchor = anchor; links.forEach(l => l.classList.toggle('on', l.hash === '#' + anchor)); }
}
addEventListener('scroll', queue, { passive: true });
new ResizeObserver(queueMeasure).observe(q('main'));
narrow.addEventListener('change', queueMeasure);

/* products: each one gets its own scene and colour */
const products = $('.sec.product');
let userColor = '#8417ff';
$('[data-pick]').forEach(a => a.addEventListener('click', () => { q('select[name=service]').value = a.dataset.pick; }));

$('.count').forEach(el => el.textContent = el.textContent.replace(/\d/g, d => (+d).toLocaleString('fa-IR')));

/* cursor + magnetic buttons (only for a real mouse: on touch they only cost frames) */
const fine = matchMedia('(pointer:fine)');
const cursor = q('.cursor'); let moving = false, cx = -100, cy = -100, tx = -100, ty = -100;
if (fine.matches) addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; if (!moving && e.pointerType === 'mouse') { moving = true; requestAnimationFrame(follow); } cursor.classList.toggle('big', !!e.target.closest('a,button,input,summary,.ring3d,.ba,select,textarea')); }, { passive: true });
function follow() { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cursor.style.transform = `translate(${cx}px,${cy}px)`; moving = Math.abs(tx - cx) + Math.abs(ty - cy) > .3; if (moving) requestAnimationFrame(follow); }
if (fine.matches) $('.pill').forEach(b => { b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); b.style.translate = `${(e.clientX - r.left - r.width / 2) * .18}px ${(e.clientY - r.top - r.height / 2) * .3}px`; }); b.addEventListener('pointerleave', () => b.style.translate = ''); });

/* ---------- what the laptop screen shows ---------- */
const W = 1280, H = 800, F = (px, w = 900) => `${w} ${px}px Vazirmatn, Tahoma`;
function box(g, x, y, w, h, fill, r = 24) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
function text(g, s, x, y, px, col = '#fff', align = 'right', w = 900) { g.font = F(px, w); g.fillStyle = col; g.textAlign = align; g.direction = /[؀-ۿ]/.test(s) ? 'rtl' : 'ltr'; g.fillText(s, x, y); }
function grad(g, a, b) { const l = g.createLinearGradient(0, 0, W, H); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, W, H); }
const pts = [[470, 800], [690, 560], [760, 520], [860, 330], [900, 300], [955, 190], [1000, 290], [1045, 320], [1110, 450], [1180, 480], [1280, 610], [1280, 800]];
const rays = [[955, 190, 930, 420], [930, 420, 850, 560], [955, 190, 1030, 450], [900, 300, 800, 540], [1045, 320, 1060, 560]];
let peakC;
function peak(g) {
  if (!peakC) {
    peakC = make();
    const q = peakC.getContext('2d');
    const l = q.createLinearGradient(0, 190, 0, 760); l.addColorStop(0, '#b77bff'); l.addColorStop(.25, '#4a2090'); l.addColorStop(1, '#0c0618');
    q.fillStyle = l; q.beginPath(); pts.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.fill();
    q.strokeStyle = '#d9b8ff55'; q.lineWidth = 3;
    for (const [x, y, x2, y2] of rays) { q.beginPath(); q.moveTo(x, y); q.lineTo(x2, y2); q.stroke(); }
    for (let i = 0; i < 60; i++) { const x = 420 + i * 15, y = 700 + Math.sin(i * 7) * 45, r = q.createRadialGradient(x, y, 0, x, y, 110); r.addColorStop(0, '#a98cd018'); r.addColorStop(1, '#a98cd000'); q.fillStyle = r; q.fillRect(x - 110, y - 110, 220, 220); }
  }
  g.drawImage(peakC, 0, 0);
}
function chrome(g, ink = '#fff') { text(g, 'مدار', 80, 100, 50, ink, 'left'); g.fillStyle = ink; for (let i = 0; i < 3; i++) g.fillRect(1150, 65 + i * 16, 55, 5); }
function concept(g, bg, ink, accent, brand, title, sub, art) {
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  text(g, brand, 1210, 90, 42, ink); ['منو', 'درباره', 'تماس'].forEach((s, i) => text(g, s, 300 - i * 110, 85, 28, ink, 'right', 500));
  text(g, title, 1210, 320, 92, ink); text(g, sub, 1210, 400, 34, ink, 'right', 400);
  box(g, 930, 460, 280, 80, accent, 40); text(g, 'مشاهده بیشتر', 1070, 512, 30, bg, 'center');
  art(g);
}
const views = [
  g => { grad(g, '#04020a', mixc(ACC,'#05030a',.68)); peak(g); chrome(g); text(g, 'Dream Bigger', 80, 320, 82, '#fff', 'left'); text(g, 'Grow Further', 80, 420, 82, '#fff', 'left'); g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(120, 540, 38, 0, 7); g.stroke(); text(g, '→', 120, 556, 44, '#fff', 'center'); },
  g => { grad(g, '#10062a', '#05030c'); chrome(g); text(g, 'سایت اختصاصی شما', 1210, 290, 54); box(g, 800, 340, 400, 20, '#ffffff55'); box(g, 900, 385, 300, 20, '#ffffff33'); box(g, 960, 440, 240, 76, ACC, 38); box(g, 80, 170, 560, 370, ACC); box(g, 120, 210, 300, 200, '#c79bff', 110); [0, 1, 2].forEach(i => box(g, 80 + i * 385, 580, 355, 160, '#ffffff14')); },
  g => { grad(g, '#1a0730', '#06030c'); chrome(g); text(g, 'فروشگاه شما', 640, 105, 46, '#fff', 'center'); [ACC, '#d43cff', '#4d5bff'].forEach((c, i) => { const x = 80 + i * 385; box(g, x, 170, 355, 550, '#ffffff12'); box(g, x + 25, 195, 305, 330, c); g.strokeStyle = '#fff'; g.lineWidth = 14; g.beginPath(); g.arc(x + 177, 320, 50, Math.PI, 0); g.stroke(); box(g, x + 102, 320, 150, 140, '#fff'); box(g, x + 130, 560, 200, 22, '#ffffff66'); box(g, x + 70, 620, 215, 66, ACC, 33); text(g, 'خرید', x + 177, 665, 28, '#fff', 'center'); }); },
  g => { grad(g, '#0c0522', mixc(ACC,'#05030a',.76)); chrome(g); [['سلام! برای کارم سایت می‌خوام.', 1, 190], ['عالیه! از کسب‌وکارت بگو.', 0, 340], ['یه فروشگاه کوچیک دارم.', 1, 490], ['پس با هم نقشه‌ی راه می‌چینیم ✦', 0, 640]].forEach(([s, me, y]) => { box(g, me ? 470 : 90, y, 720, 110, me ? ACC : '#ffffff1c', 55); text(g, s, me ? 1140 : 760, y + 70, 36, '#fff', 'right', 600); }); },
  g => concept(g, '#f3e6d4', '#2c1a10', '#a8581f', 'کافه', 'بوی قهوه‌ی تازه', 'یک فنجان حال خوب', g => { g.fillStyle = '#a8581f'; g.beginPath(); g.arc(340, 450, 240, 0, 7); g.fill(); box(g, 230, 390, 210, 190, '#fff8ee', 40); g.strokeStyle = '#fff8ee'; g.lineWidth = 26; g.beginPath(); g.arc(445, 470, 50, -1.6, 1.6); g.stroke(); g.lineWidth = 12; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(275 + i * 60, 360); g.bezierCurveTo(245 + i * 60, 320, 305 + i * 60, 300, 275 + i * 60, 260); g.stroke(); } }),
  g => concept(g, '#eafaf8', '#093b46', '#0fa3a3', 'کلینیک', 'لبخندِ سالم‌تر', 'نوبت‌گیری آنلاین و ساده', g => { g.fillStyle = '#0fa3a3'; g.beginPath(); g.arc(340, 450, 240, 0, 7); g.fill(); box(g, 290, 320, 100, 260, '#fff'); box(g, 210, 400, 260, 100, '#fff'); [0, 1, 2].forEach(i => box(g, 700 + i * 175, 600, 155, 130, '#0fa3a322')); }),
  g => concept(g, '#141014', '#fff', '#ff5fa2', 'فروشگاه مد', 'کالکشن تازه', 'استایل خودت را بساز', g => { box(g, 90, 170, 250, 560, '#ff5fa2', 125); box(g, 370, 240, 250, 560, ACC, 125); g.fillStyle = '#fff'; g.beginPath(); g.arc(215, 300, 70, 0, 7); g.arc(495, 370, 70, 0, 7); g.fill(); }),
  g => { grad(g, '#05030c', mixc(ACC,'#05030a',.7)); chrome(g); g.strokeStyle = '#a64dff'; g.lineWidth = 12; g.beginPath(); g.moveTo(110, 660); g.bezierCurveTo(450, 640, 600, 240, 1150, 180); g.stroke(); [[110, 660, 'شناخت'], [455, 520, 'طراحی'], [745, 295, 'توسعه'], [1150, 180, 'انتشار']].forEach(([x, y, s]) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); text(g, s, x, y + 90, 42, '#fff', 'center'); }); },
  g => { grad(g, '#1c0848', '#05030c'); peak(g); chrome(g); text(g, 'بیا شروع کنیم', 90, 380, 90, '#fff', 'left'); box(g, 90, 450, 340, 92, ACC, 46); text(g, '← شروع پروژه', 260, 508, 34, '#fff', 'center'); },
];

const make = (w = W, h = H) => Object.assign(document.createElement('canvas'), { width: w, height: h });
const rgba = (c, a) => c + Math.round(a * 255).toString(16).padStart(2, '0');

// live preview of the visitor's business
views.push(g => {
  grad(g, mixc(ACC, '#000000', .8), mixc(ACC, '#000000', .45));
  const name = bizName || 'کسب‌وکار شما';
  text(g, name, 1210, 100, 46); ['خانه', 'محصولات', 'تماس'].forEach((s, i) => text(g, s, 320 - i * 120, 95, 28, '#ffffffbb', 'right', 500));
  g.fillStyle = ACC; g.beginPath(); g.arc(310, 420, 215, 0, 7); g.fill();
  g.fillStyle = '#ffffff22'; g.beginPath(); g.arc(380, 350, 110, 0, 7); g.fill();
  text(g, [...name][0], 310, 490, 210, '#fff', 'center');
  text(g, name, 1210, 350, name.length > 12 ? 62 : 84); text(g, 'به دنیای ما خوش آمدید', 1210, 430, 36, '#ffffffbb', 'right', 400);
  box(g, 920, 490, 290, 90, ACC, 45); text(g, 'همین حالا ببینید', 1065, 548, 32, '#fff', 'center');
  [0, 1, 2].forEach(i => box(g, 70 + i * 390, 670, 360, 100, '#ffffff14'));
});

// one screen per product: its uploaded image, or a designed card until there is one
products.forEach(el => {
  const color = el.dataset.color, name = el.dataset.name, n = +el.dataset.n;
  const img = el.dataset.img ? Object.assign(new Image(), { src: el.dataset.img }) : null;
  if (img) img.onload = () => engine?.redraw();
  views[10 + n] = g => {
    if (img?.complete && img.naturalWidth) { const s = Math.max(W / img.naturalWidth, H / img.naturalHeight); g.drawImage(img, (W - img.naturalWidth * s) / 2, (H - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s); return; }
    grad(g, mixc(color, '#000000', .82), mixc(color, '#000000', .35));
    text(g, name, 1210, 100, 40); ['خانه', 'درباره', 'تماس'].forEach((s, i) => text(g, s, 320 - i * 120, 95, 28, '#ffffffbb', 'right', 500));
    text(g, name, 1200, 320, name.length > 13 ? 70 : 88); box(g, 840, 370, 360, 18, '#ffffff66'); box(g, 940, 410, 260, 18, '#ffffff33'); box(g, 930, 470, 270, 84, color, 42);
    const k = n % 4;
    if (k === 0) [0, 1, 2].forEach(i => { box(g, 80 + i * 385, 600, 355, 160, '#ffffff14'); box(g, 100 + i * 385, 620, 120, 120, color); });
    if (k === 1) [180, 260, 210, 340].forEach((h, i) => box(g, 110 + i * 145, 720 - h, 110, h, i % 2 ? color : '#ffffff33'));
    if (k === 2) for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) box(g, 90 + c * 115, 200 + r * 115, 98, 98, (r * 5 + c) % 7 === 3 ? color : '#ffffff1c');
    if (k === 3) { g.fillStyle = color; g.beginPath(); g.arc(340, 420, 220, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(340, 355, 75, 0, 7); g.fill(); box(g, 210, 455, 260, 130, '#fff', 65); }
  };
});

// extra concept designs for the carousel
const extra = [
  g => concept(g, '#1b0f0a', '#ffe9d2', '#e8692c', 'رستوران', 'طعمِ خانگی', 'رزرو میز آنلاین', g => { g.strokeStyle = '#e8692c'; g.lineWidth = 34; g.beginPath(); g.arc(340, 450, 220, 0, 7); g.stroke(); g.fillStyle = '#ffe9d2'; g.beginPath(); g.arc(340, 450, 130, 0, 7); g.fill(); }),
  g => concept(g, '#e9eef3', '#14263a', '#2f6fed', 'املاک', 'خانه‌ی بعدی', 'جست‌وجوی ساده‌ی ملک', g => { g.fillStyle = '#2f6fed'; g.beginPath(); g.moveTo(90, 430); g.lineTo(340, 210); g.lineTo(590, 430); g.fill(); box(g, 150, 420, 380, 300, '#14263a'); box(g, 300, 540, 90, 180, '#e9eef3'); }),
  g => concept(g, '#0e1a14', '#e6fff0', '#2fd07f', 'آموزشگاه', 'یاد بگیر، رشد کن', 'ثبت‌نام دوره‌ها', g => { [200, 320, 440].forEach((h, i) => box(g, 110 + i * 170, 720 - h, 135, h, '#2fd07f', 30)); }),
];
// drawn at the size it is shown: same 16:10 space, scaled, so init does not push 1280×800 pixels
const shot = (fn, w = W, h = H) => { const c = make(w, h), g = c.getContext('2d'); g.scale(w / W, h / H); fn(g); return c; };

/* ---------- what a tablet in the hero shows: the same story, laid out for 768×1024 ---------- */
const TBW = 768, TBH = 1024;
const pgrad = (g, a, b) => { const l = g.createLinearGradient(0, 0, TBW, TBH); l.addColorStop(0, a); l.addColorStop(1, b); g.fillStyle = l; g.fillRect(0, 0, TBW, TBH); };
const pchrome = (g, ink = '#fff') => { text(g, 'مدار', 706, 96, 44, ink); ['تماس', 'درباره', 'خانه'].forEach((s, i) => text(g, s, 500 - i * 140, 92, 26, ink, 'right', 500)); };
const pbtn = (g, x, y, w, h, col, s, px = 32, ink = '#fff') => { box(g, x, y, w, h, col, h / 2); text(g, s, x + w / 2, y + h / 2 + px * .34, px, ink, 'center'); };
const pcards = (g, y, h = 60, col = '#ffffff16') => [0, 1, 2].forEach(i => box(g, 48 + i * 240, y, 216, h, col, 18));
const pviews = [];
pviews[0] = g => { pgrad(g, '#04020a', mixc(ACC, '#05030a', .7)); pchrome(g);
  g.fillStyle = ACC; g.beginPath(); g.arc(384, 300, 152, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 6; g.beginPath(); g.ellipse(384, 300, 214, 63, -.35, 0, 7); g.stroke();
  text(g, 'Dream Bigger', 706, 505, 60, '#fff', 'right'); text(g, 'Grow Further', 706, 585, 60, '#fff', 'right');
  pbtn(g, 456, 665, 250, 76, ACC, 'شروع پروژه'); pcards(g, 810); };
pviews[1] = g => { pgrad(g, '#10062a', '#05030c'); pchrome(g); text(g, 'سایت اختصاصی شما', 706, 230, 50);
  box(g, 470, 268, 236, 18, '#ffffff55'); box(g, 540, 304, 166, 18, '#ffffff33'); pbtn(g, 470, 348, 236, 72, ACC, 'مشاهده', 28);
  box(g, 60, 470, 648, 300, ACC, 26); box(g, 92, 502, 270, 180, '#c79bff', 90); pcards(g, 810, 160, '#ffffff14'); };
pviews[2] = g => { pgrad(g, '#1a0730', '#06030c'); pchrome(g); text(g, 'فروشگاه شما', 384, 180, 44, '#fff', 'center');
  [0, 1, 2, 3].forEach(i => { const x = 48 + (i % 2) * 372, y = 230 + ((i / 2) | 0) * 390;
    box(g, x, y, 348, 350, '#ffffff12', 24); box(g, x + 26, y + 26, 296, 186, [ACC, '#d43cff', '#4d5bff', '#ff9d4d'][i], 18);
    box(g, x + 110, y + 232, 130, 30, '#ffffff66', 15); pbtn(g, x + 74, y + 280, 200, 54, ACC, 'خرید', 26); }); };
pviews[3] = g => { pgrad(g, '#0c0522', mixc(ACC, '#05030a', .76)); pchrome(g);
  [['سلام! برای کارم سایت می‌خوام.', 1, 220], ['عالیه! از کسب‌وکارت بگو.', 0, 400], ['یه فروشگاه کوچیک دارم.', 1, 580], ['پس با هم نقشه‌ی راه می‌چینیم ✦', 0, 760]]
    .forEach(([s, me, y]) => { box(g, me ? 268 : 60, y, 440, 140, me ? ACC : '#ffffff1c', 48); text(g, s, me ? 660 : 460, y + 88, 32, '#fff', 'right', 600); }); };
const pconcept = (bg, ink, acc, brand, title, sub, art) => g => { g.fillStyle = bg; g.fillRect(0, 0, TBW, TBH); pchrome(g, ink);
  text(g, brand, 706, 200, 40, ink); text(g, title, 706, 300, 62, ink); text(g, sub, 706, 358, 28, ink, 'right', 400);
  art(g); pbtn(g, 406, 880, 300, 80, acc, 'مشاهده بیشتر', 30, bg); };
pviews[4] = pconcept('#f3e6d4', '#2c1a10', '#a8581f', 'کافه', 'بوی قهوه‌ی تازه', 'یک فنجان حال خوب', g => { g.fillStyle = '#a8581f'; g.beginPath(); g.arc(384, 610, 210, 0, 7); g.fill(); box(g, 272, 550, 210, 190, '#fff8ee', 40); });
pviews[7] = g => { pgrad(g, '#05030c', mixc(ACC, '#05030a', .7)); pchrome(g); text(g, 'نقشه‌ی راه', 706, 200, 46);
  g.strokeStyle = '#a64dff'; g.lineWidth = 9; g.beginPath(); g.moveTo(150, 330); g.bezierCurveTo(620, 430, 140, 630, 600, 790); g.stroke();
  [[150, 330, 'شناخت'], [520, 405, 'طراحی'], [240, 610, 'توسعه'], [600, 790, 'انتشار']].forEach(([x, y, s]) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 22, 0, 7); g.fill(); text(g, s, x, y + 74, 32, '#fff', 'center'); }); };
pviews[8] = g => { pgrad(g, '#1c0848', '#05030c'); pchrome(g); text(g, 'بیا شروع کنیم', 706, 420, 62);
  pbtn(g, 406, 470, 300, 84, ACC, '← شروع پروژه', 30); pcards(g, 620, 84, '#ffffff14'); pcards(g, 730, 84, '#ffffff0e'); };
pviews[9] = g => { pgrad(g, mixc(ACC, '#000000', .8), mixc(ACC, '#000000', .45)); const name = bizName || 'کسب‌وکار شما';
  text(g, name, 706, 110, 40); g.fillStyle = ACC; g.beginPath(); g.arc(384, 420, 180, 0, 7); g.fill();
  g.fillStyle = '#ffffff22'; g.beginPath(); g.arc(450, 350, 90, 0, 7); g.fill(); text(g, [...name][0], 384, 486, 170, '#fff', 'center');
  text(g, name, 706, 700, name.length > 12 ? 52 : 66); text(g, 'به دنیای ما خوش آمدید', 706, 758, 30, '#ffffffbb', 'right', 400);
  pbtn(g, 406, 806, 300, 78, ACC, 'همین حالا ببینید', 28); pcards(g, 928); };
products.forEach(el => {
  const color = el.dataset.color, name = el.dataset.name, img = el.dataset.img ? Object.assign(new Image(), { src: el.dataset.img }) : null;
  if (img) img.onload = () => engine?.redraw();
  pviews[10 + +el.dataset.n] = g => {
    if (img?.complete && img.naturalWidth) { const s = Math.max(TBW / img.naturalWidth, TBH / img.naturalHeight); g.drawImage(img, (TBW - img.naturalWidth * s) / 2, (TBH - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s); return; }
    pgrad(g, mixc(color, '#000000', .82), mixc(color, '#000000', .35)); pchrome(g); text(g, name, 706, 220, name.length > 13 ? 46 : 56);
    box(g, 430, 268, 276, 18, '#ffffff66'); box(g, 500, 304, 206, 18, '#ffffff33'); pbtn(g, 430, 348, 276, 74, color, 'مشاهده', 28);
    box(g, 60, 470, 648, 420, '#ffffff12', 26); box(g, 92, 502, 584, 300, color, 20); };
});

function buildCompare() {
  compareDone = true;
  const old = q('.ba .before').getContext('2d');
  old.fillStyle = '#d9d9d9'; old.fillRect(0, 0, W, H); box(old, 0, 0, W, 90, '#3b5998', 0); text(old, 'به وب‌سایت ما خوش آمدید', 640, 62, 40, '#fff', 'center', 400);
  box(old, 40, 130, 280, 620, '#c4c4c4', 0); ['صفحه اصلی', 'محصولات', 'درباره ما', 'تماس با ما'].forEach((s, i) => text(old, s, 290, 190 + i * 60, 30, '#1414cc', 'right', 400));
  box(old, 360, 130, 880, 330, '#bbb', 0); text(old, 'عکس', 800, 310, 40, '#777', 'center', 400);
  for (let i = 0; i < 7; i++) box(old, 360 + (i % 3) * 25, 500 + i * 36, 880 - (i % 3) * 25, 14, '#999', 0);
  drawAfter();
}
const drawAfter = () => views[9](q('.ba .after').getContext('2d'));
// بوم ۱۲۸۰×۸۰۰ مقایسه تنها وقتی دوباره کشیده می‌شود که بخشش نزدیک باشد
let compareNear = false, themeDirty = false;
new IntersectionObserver(([e]) => { compareNear = e.isIntersecting; if (compareNear && compareDone && themeDirty) { themeDirty = false; drawAfter(); } }, { rootMargin: '120% 0px' }).observe(q('.compare'));
themeHooks.push(() => { if (!compareDone) return; if (compareNear) drawAfter(); else themeDirty = true; });
const range = q('.ba input'); range.oninput = () => q('.ba').style.setProperty('--x', range.value + '%');

function buildCarousel() {
  const list = [['کافه', views[4]], ['کلینیک', views[5]], ['فروشگاه مد', views[6]], ['رستوران', extra[0]], ['املاک', extra[1]], ['آموزشگاه', extra[2]]];
  const drum = q('.ring3d>div'), host = q('.ring3d');
  list.forEach(([n, fn]) => { const f = document.createElement('figure'); f.innerHTML = `<figcaption>${n} · طرح مفهومی</figcaption>`; drum.append(f); });
  // one canvas encode per frame: six 608×380 jpegs would otherwise land as one long blocking chunk
  (function paint(i = 0) {
    if (i >= list.length) return;
    const img = new Image(); img.alt = 'طرح مفهومی ' + list[i][0]; img.src = shot(list[i][1], 608, 380).toDataURL('image/jpeg', .78);
    drum.children[i].prepend(img);
    requestAnimationFrame(() => paint(i + 1));
  })();
  let angle = 0, vel = 0, drag = null, seen = false;
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe(host);
  host.onpointerdown = e => { drag = e.clientX; host.setPointerCapture(e.pointerId); };
  host.onpointermove = e => { if (drag === null) return; vel = (e.clientX - drag) * .25; angle += vel; drag = e.clientX; };
  host.onpointerup = host.onpointercancel = () => drag = null;
  let radius = 0;
  new ResizeObserver(() => { radius = drum.clientWidth * 1.05; [...drum.children].forEach((f, i) => f.style.transform = `rotateY(${i * 60}deg) translateZ(${radius}px)`); }).observe(drum);
  (function spin() {
    if (seen) {
      if (drag === null) { vel *= .94; angle += vel + (calm ? 0 : .14); }
      
      drum.style.transform = `translateZ(${-radius}px) rotateY(${angle}deg)`;
    }
    requestAnimationFrame(spin);
  })();
}

/* ---------- boot ---------- */
// شمارنده‌ی لودر در اسکریپت درون‌خطی <head> است تا نمایش صفحه به باندل ۱۴۸ کیلوبایتی وابسته نماند
let engine = null, compareDone = false, scrollStop = 0;
addEventListener('scroll', () => { scrollStop = Date.now(); }, { passive: true });
// کار سنگین را به مکثِ اسکرول موکول می‌کند؛ انکد JPEG وسط کشیدنِ انگشت یعنی لخت
function whenNear(el, run) {
  if (!el) { run(); return; }
  new IntersectionObserver(([e], obs) => {
    if (!e.isIntersecting) return;
    obs.disconnect();
    (function wait() { Date.now() - scrollStop > 240 ? run() : setTimeout(wait, 120); })();
  }, { rootMargin: '160% 0px' }).observe(el);
}
const fontsReady = Promise.race([Promise.all([400, 900].map(w => document.fonts.load(F(40, w), 'مدار'))), new Promise(r => setTimeout(r, 1200))]).catch(() => {});
function boot3d() {
  if (engine) return;
  try { engine = start(); } catch (e) { console.warn('3D disabled', e); }
  queueMeasure();
}
fontsReady.then(() => {
  whenNear(q('.compare'), buildCompare);
  whenNear(q('.work'), buildCarousel);
  queueMeasure();
  // ساخت صحنه‌ی WebGL را به‌بعد از load می‌اندازیم تا فریم‌های پرده‌برداریِ لودر لخت نباشند
  addEventListener('load', () => setTimeout(boot3d, 220), { once: true });
  setTimeout(boot3d, 2400);
});

/* ---------- playground ---------- */
function setTheme(c) {
  ACC = c; root.style.setProperty('--p', c); root.style.setProperty('--p2', mixc(c, '#ffffff', .25));
  themeHooks.forEach(f => f()); engine?.theme();
}
$('.swatches button').forEach((b, i) => { if (!i) b.classList.add('on'); b.onclick = () => { $('.swatches button').forEach(o => o.classList.toggle('on', o === b)); userColor = b.dataset.c; setTheme(userColor); }; });
q('#bname').oninput = e => { bizName = e.target.value.trim(); engine?.redraw(); };

function start() {
  const canvas = q('#space');
  const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
  const scene = new Scene(), camera = new PerspectiveCamera(35, 1, .1, 120);
  camera.position.z = 12;
  const mobile = () => narrow.matches;
  const V = (x, y, z) => new Vector3(x, y, z);
  const pm = new PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture;

  scene.add(new HemisphereLight(0xb9a8ff, 0x0a0414, .35));
  const sun = (col, i, x, y, z) => { const l = new DirectionalLight(col, i); l.position.set(x, y, z); scene.add(l); return l; };
  sun(0xffffff, .9, -2, 4, 6); const rimA = sun(ACC, 4.5, 5, 3, -4), rimB = sun(ACC, 1.8, -6, 1, -2);

  /* nebula backdrop */
  const sky = { uT: { value: 0 }, uC: { value: new Color(ACC) }, uS: { value: 0 }, uA: { value: 1 } };
  const skyPass = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    uniforms: sky, depthWrite: false, depthTest: false,
    vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 u; uniform float uT, uS, uA; uniform vec3 uC;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+1.),f.x), f.y); }
      float fb(vec2 p){ float s=0., a=.5; for(int i=0;i<5;i++){ s+=a*n(p); p*=2.03; a*=.5; } return s; }
      void main(){
        vec2 p = u*vec2(uA,1.)*2.2 + vec2(0., uS*.35);
        float c = fb(p + fb(p*1.4 + uT*.025) * 1.6);
        vec3 col = vec3(.0016,.001,.0036) + uC * pow(max(c-.38,0.),1.7) * .42;
        col *= 1. - .45*length(u-.5);
        col += (h(u*913.) - .5) * .0016;
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  // the costly nebula is drawn small, every other frame, then stretched
  const skyRT = new WebGLRenderTarget(2, 2, { type: HalfFloatType, depthBuffer: false }), skyScene = new Scene();
  skyPass.frustumCulled = false; skyScene.add(skyPass);
  const back = new Mesh(skyPass.geometry, new ShaderMaterial({ uniforms: { map: { value: skyRT.texture } }, depthWrite: false, depthTest: false, vertexShader: skyPass.material.vertexShader,
    fragmentShader: 'varying vec2 u; uniform sampler2D map; void main(){ gl_FragColor = texture2D(map, u);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' }));
  back.renderOrder = -10; back.frustumCulled = false; scene.add(back);
  /* laptop */
  const rig = new Group(); scene.add(rig);
  const laptop = new Group(), body = new Group(); laptop.add(body); rig.add(laptop);
  const metal = new MeshStandardMaterial({ color: 0x55536a, metalness: .65, roughness: .34 });
  const dark = new MeshStandardMaterial({ color: 0x0b0a10, metalness: .3, roughness: .55 });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };
  // گوشه‌ی آیفون از ضخامت بدنه بلندتر است؛ RoundedBoxGeometry آن را مربعی می‌کند، پس بدنه از یک مسیر گرد بیرون کشیده می‌شود
  const roundShape = (w, h, r) => { const s = new Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const slab = (w, h, r, d) => { const g = new ExtrudeGeometry(roundShape(w, h, r), { depth: d, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -d / 2); return g; };
  add(body, new RoundedBoxGeometry(4.2, .15, 2.8, 4, .07), metal);
  add(body, new BoxGeometry(3.7, .01, 1.45), dark, 0, .078, -.38);
  const key = new RoundedBoxGeometry(.22, .035, .19, 2, .015), keyMat = new MeshStandardMaterial({ color: 0x1b1926, roughness: .5, emissive: 0x2a0a55, emissiveIntensity: .5 });
  const keys = new InstancedMesh(key, keyMat, 14 * 6), m4 = new Matrix4();
  for (let r = 0; r < 6; r++) for (let c = 0; c < 14; c++) keys.setMatrixAt(r * 14 + c, m4.makeTranslation(-1.69 + c * .26, .09, -.98 + r * .23));
  body.add(keys);
  add(body, new BoxGeometry(1.35, .008, .76), new MeshStandardMaterial({ color: 0x403e50, metalness: .5, roughness: .4 }), 0, .079, .85);
  const lid = new Group(); lid.position.set(0, .09, -1.36); body.add(lid);
  add(lid, new RoundedBoxGeometry(4.2, 2.75, .09, 4, .045), metal, 0, 1.375, 0);
  add(lid, new PlaneGeometry(4.1, 2.65), new MeshBasicMaterial({ color: 0x030207 }), 0, 1.375, .047);
  // روی موبایل لپ‌تاپ گوشه‌ی صفحه است؛ بوم ۱۲۸۰×۸۰۰ آن‌جا فقط پیکسل سوختنِ GPU است
  const SW = mobile() ? 832 : W, SH = mobile() ? 520 : H;
  const display = make(SW, SH), dg = display.getContext('2d'), next = make(SW, SH), ng = next.getContext('2d');
  dg.setTransform(SW / W, 0, 0, SH / H, 0, 0); ng.setTransform(SW / W, 0, 0, SH / H, 0, 0);
  const tex = new CanvasTexture(display); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8;
  add(lid, new PlaneGeometry(3.98, 2.49), new MeshBasicMaterial({ map: tex, toneMapped: false }), 0, 1.39, .049);
  body.position.set(0, -.8, .35);

  /* تبلت: همان صفحه‌ی برند با چیدمان عمودی، فقط وقتی بیننده روی تبلت است در هیرو می‌نشیند */
  const TSW = mobile() ? 640 : 896, TSH = Math.round(TSW * TBH / TBW);
  const tdisplay = make(TSW, TSH), tdg = tdisplay.getContext('2d'), tnext = make(TSW, TSH), tng = tnext.getContext('2d');
  tdg.setTransform(TSW / TBW, 0, 0, TSH / TBH, 0, 0); tng.setTransform(TSW / TBW, 0, 0, TSH / TBH, 0, 0);
  const ttex = new CanvasTexture(tdisplay); ttex.colorSpace = SRGBColorSpace; ttex.anisotropy = 8;
  const pad = new Group(); rig.add(pad);
  add(pad, new RoundedBoxGeometry(2.62, 3.44, .11, 5, .055), metal);
  add(pad, new PlaneGeometry(2.5, 3.3), new MeshBasicMaterial({ color: 0x030207 }), 0, 0, .057);
  add(pad, new PlaneGeometry(2.42, 3.2), new MeshBasicMaterial({ map: ttex, toneMapped: false }), 0, 0, .059);

  /* soft glow texture */
  const soft = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.35)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return new CanvasTexture(c); })();
  const glow = (col, op, sx, sy, parent = scene) => { const s = new Sprite(new SpriteMaterial({ map: soft, color: col, opacity: op, transparent: true, depthWrite: false, blending: AdditiveBlending })); s.scale.set(sx, sy, 1); parent.add(s); return s; };

  /* glowing orbit ring */
  const orbit = new Group(); laptop.add(orbit);
  const curve = new EllipseCurve(0, 0, 3.25, 1.15);
  const path3 = new CatmullRomCurve3(curve.getPoints(120).slice(0, -1).map(p => V(p.x, 0, p.y)), true);
  [[.012, 0xf0dcff, 1], [.036, 0xa74dff, .45], [.1, 0x8417ff, .11]].forEach(([r, c, o]) => orbit.add(new Mesh(new TubeGeometry(path3, 128, r, 6, true), new MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, blending: AdditiveBlending }))));
  const comets = [0, .5].map(() => glow(0xe6ccff, .9, .38, .38, orbit));


  /* planet */
  const planet = new Group(); scene.add(planet);
  const pu = { uC: { value: new Color(ACC) }, uT: sky.uT };
  planet.add(new Mesh(new SphereGeometry(1, 64, 48), new ShaderMaterial({
    uniforms: pu, transparent: true,
    vertexShader: 'varying vec3 n, p; void main(){ n = normalize(normalMatrix*normal); p = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 n, p; uniform vec3 uC; uniform float uT;
      float h(vec3 q){ return fract(sin(dot(q, vec3(127.1,311.7,74.7)))*43758.5453); }
      float no(vec3 q){ vec3 i=floor(q), f=fract(q); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y), mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+1.),f.x),f.y), f.z); }
      void main(){
        float a = uT*.04; vec3 r = vec3(p.x*cos(a)-p.z*sin(a), p.y, p.x*sin(a)+p.z*cos(a));
        float land = no(r*3.)*.55 + no(r*7.)*.28 + no(r*17.)*.17;
        float light = clamp(dot(n, normalize(vec3(-.55,.75,.35))),0.,1.);
        float rim = pow(1.-clamp(n.z,0.,1.), 3.);
        vec3 c = mix(uC*.025, uC*.85, pow(light,1.7) * (.35 + land*1.1));
        c += mix(uC, vec3(1.), .3) * rim * (.2 + light*1.8);
        gl_FragColor = vec4(c, smoothstep(-1.,-.25,p.y));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })));
  const halo = glow(ACC, .5, 3.4, 3.4, planet); halo.position.z = -1.1;
  /* rocky mountains */
  const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, h = y - j, u = f * f * (3 - 2 * f), v = h * h * (3 - 2 * h); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
  const ridge = (x, y) => { let s = 0, a = .55, f = 1; for (let o = 0; o < 4; o++) { s += a * (1 - Math.abs(noise(x * f, y * f) * 2 - 1)) ** 2; a *= .42; f *= 2.05; } return s; };
  const bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  const terrain = new PlaneGeometry(30, 7, narrow.matches ? 160 : 240, narrow.matches ? 50 : 76); terrain.rotateX(-Math.PI / 2);
  const tp = terrain.attributes.position, colors = [];
  for (let i = 0; i < tp.count; i++) {
    const x = tp.getX(i), z = tp.getZ(i);
    const env = .35 + 2.5 * bump(x, 2.2, 2.4) + 2.3 * bump(x, 7.4, 2) + .5 * bump(x, -7, 2.5);
    const y = env * bump(z, -.4, 2) * (.25 + ridge(x * .42 + 3 + noise(x, z) * .35, z * .55) * 1.05) + noise(x * 5, z * 5) * .035;
    tp.setY(i, y);
    const k = Math.min(1, y / 3); colors.push(.006 + k * .022, .004 + k * .012, .016 + k * .06);
  }
  terrain.setAttribute('color', new Float32BufferAttribute(colors, 3)); terrain.computeVertexNormals();
  const land = new Group(); scene.add(land);
  land.add(new Mesh(terrain, new MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .82, metalness: .1 })));
  const mist = Array.from({ length: 16 }, (_, i) => { const s = glow(i % 3 ? 0x6b2bd9 : 0x9a6bff, .1 + hash(i, 2) * .1, 3 + hash(i, 3) * 4, .8 + hash(i, 4), land); s.position.set(-9 + i * 1.25, .3 + hash(i, 5) * 1.1, -2.5 + hash(i, 6) * 3); return s; });


  /* stars + warp streaks */
  const sp = new Float32Array(1800 * 3);
  for (let i = 0; i < 1800; i++) sp.set([(Math.random() - .5) * 46, (Math.random() - .5) * 80, -7 - Math.random() * 16], i * 3);
  const sg = new BufferGeometry(); sg.setAttribute('position', new BufferAttribute(sp, 3));
  const stars = new Points(sg, new PointsMaterial({ size: .065, map: soft, color: 0xd9ccff, transparent: true, depthWrite: false })); scene.add(stars);
  const WN = 700, wp = new Float32Array(WN * 6), wd = Array.from({ length: WN }, () => { const a = Math.random() * 7, r = 1.2 + Math.random() * 11; return [Math.cos(a) * r, Math.sin(a) * r, Math.random() * 50]; });
  const wg = new BufferGeometry(); wg.setAttribute('position', new BufferAttribute(wp, 3));
  const warp = new LineSegments(wg, new LineBasicMaterial({ color: 0xcbb0ff, transparent: true, depthWrite: false, blending: AdditiveBlending })); warp.frustumCulled = false; scene.add(warp);

  /* exploded website layers */
  const sheet = fn => { const c = make(896, 560), g = c.getContext('2d'); g.scale(896 / W, 560 / H); fn(g); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
  const frame = (g, col) => { g.strokeStyle = col; g.lineWidth = 8; g.strokeRect(4, 4, W - 8, H - 8); };
  const layerDraw = [
    g => { g.fillStyle = '#141022'; g.fillRect(0, 0, W, H); [['#ffd84d', 130, 130, -.06, 'مخاطب؟'], ['#ff8fc7', 530, 300, .05, 'هدف؟'], ['#8fe3ff', 880, 120, .08, 'تفاوت؟'], ['#c9ff7a', 250, 480, .04, 'پیام؟']].forEach(([c, x, y, r, s]) => { g.save(); g.translate(x, y); g.rotate(r); box(g, 0, 0, 270, 220, c, 8); text(g, s, 135, 130, 52, '#151515', 'center'); g.restore(); }); frame(g, '#ffd84d'); },
    g => { g.fillStyle = '#0b1530'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7fb2ff'; g.lineWidth = 5; const r = (x, y, w, h) => g.strokeRect(x, y, w, h); r(60, 50, 1160, 90); r(60, 180, 560, 380); r(680, 210, 540, 60); r(680, 300, 540, 30); r(680, 350, 420, 30); r(980, 430, 240, 80); [0, 1, 2].forEach(i => r(60 + i * 395, 600, 370, 150)); g.beginPath(); g.moveTo(60, 180); g.lineTo(620, 560); g.moveTo(620, 180); g.lineTo(60, 560); g.stroke(); frame(g, '#7fb2ff'); },
    g => { views[1](g); frame(g, '#d9a8ff'); },
    g => { g.fillStyle = '#05080d'; g.fillRect(0, 0, W, H); ['<header class="nav">', '  <a class="logo">مدار</a>', '</header>', '<section class="hero">', '  <h1>ایده‌هات در مدار</h1>', '  <button>شروع پروژه</button>', '</section>', '.hero { display: grid; gap: 2rem; }', "scene.add(planet, orbit);", 'renderer.render(scene, camera);'].forEach((s, i) => { g.font = '600 38px monospace'; g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = ['#7ee787', '#d2a8ff', '#79c0ff'][i % 3]; g.fillText(s, 80, 100 + i * 68); }); frame(g, '#7ee787'); },
    g => { views[0](g); frame(g, '#ffffff'); },
  ];
  const layers = new Group(); scene.add(layers);
  const sheets = layerDraw.map(fn => { const m = new Mesh(new PlaneGeometry(4, 2.5), new MeshBasicMaterial({ map: sheet(fn), transparent: true, side: DoubleSide, depthWrite: false, color: 0xdddddd })); layers.add(m); return m; });

  /* گوشی: آیفونِ بیننده — بدنه‌ی گوشه‌گرد، شیشه‌ی مشکی، جزیره‌ی داینامیک و دکمه‌های کناری */
  const PW = mobile() ? 320 : 448, PH = Math.round(PW * 1240 / 600);
  const pc = make(PW, PH), pg = pc.getContext('2d'), pt = new CanvasTexture(pc); pt.colorSpace = SRGBColorSpace;
  const pimg = {}, imgOf = src => pimg[src] || (pimg[src] = Object.assign(new Image(), { src, onload: () => { if (shown >= 10) drawPhone(shown); } }));
  const rrect = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  function drawPhone(view = 0) {
    pg.setTransform(1, 0, 0, 1, 0, 0); pg.fillStyle = '#000'; pg.fillRect(0, 0, PW, PH);
    pg.setTransform(PW / 600, 0, 0, PH / 1240, 0, 0);
    pg.save(); rrect(pg, 0, 0, 600, 1240, 78); pg.clip();
    const p = products[+view - 10];
    if (p) { // روی صفحه‌ی گوشی، هر محصول تصویر یا کارت خودش را می‌گیرد
      const col = p.dataset.color, im = p.dataset.img ? imgOf(p.dataset.img) : null;
      if (im?.complete && im.naturalWidth) { const s = Math.max(600 / im.naturalWidth, 1240 / im.naturalHeight); pg.drawImage(im, (600 - im.naturalWidth * s) / 2, (1240 - im.naturalHeight * s) / 2, im.naturalWidth * s, im.naturalHeight * s); }
      else {
        const l = pg.createLinearGradient(0, 0, 0, 1240); l.addColorStop(0, mixc(col, '#000000', .7)); l.addColorStop(1, mixc(col, '#000000', .22)); pg.fillStyle = l; pg.fillRect(0, 0, 600, 1240);
        box(pg, 60, 210, 480, 600, '#ffffff1c', 40); box(pg, 92, 242, 416, 420, col, 24);
        text(pg, p.dataset.name, 540, 900, 54); box(pg, 240, 940, 300, 18, '#ffffff88'); box(pg, 60, 1010, 480, 110, col, 55); text(pg, 'مشاهده محصول', 300, 1080, 38, '#fff', 'center');
      }
    } else {
      const l = pg.createLinearGradient(0, 0, 600, 1240); l.addColorStop(0, '#07040f'); l.addColorStop(1, mixc(ACC, '#000000', .45)); pg.fillStyle = l; pg.fillRect(0, 0, 600, 1240);
      text(pg, 'مدار', 540, 170, 52); pg.fillStyle = ACC; pg.beginPath(); pg.arc(300, 450, 190, 0, 7); pg.fill();
      pg.strokeStyle = '#fff'; pg.lineWidth = 9; pg.beginPath(); pg.ellipse(300, 450, 250, 80, -.4, 0, 7); pg.stroke();
      text(pg, 'مسیر رشد', 540, 780, 76); text(pg, 'دیجیتال شما', 540, 880, 76); box(pg, 60, 940, 480, 110, ACC, 55); text(pg, 'شروع پروژه', 300, 1010, 40, '#fff', 'center');
      box(pg, 60, 1090, 230, 110, '#ffffff18'); box(pg, 310, 1090, 230, 110, '#ffffff18');
    }
    box(pg, 205, 26, 190, 46, '#000', 23); box(pg, 350, 41, 26, 16, '#1b1b24', 8); // جزیره‌ی داینامیک
    pg.restore(); pt.needsUpdate = true;
  }
  drawPhone();
  const phoneBody = parent => {
    add(parent, slab(1.5, 3, .3, .15), metal);
    add(parent, new ShapeGeometry(roundShape(1.45, 2.95, .26)), dark, 0, 0, .089);
    add(parent, new PlaneGeometry(1.36, 2.81), new MeshBasicMaterial({ map: pt, toneMapped: false }), 0, 0, .091);
    [[-.762, .84, .17], [-.762, .52, .3], [-.762, .12, .3], [.762, .5, .44]].forEach(([x, y, h]) => add(parent, new BoxGeometry(.026, h, .05), metal, x, y, 0));
  };
  const phone = new Group(); scene.add(phone); phoneBody(phone);
  const heroPhone = new Group(); rig.add(heroPhone); phoneBody(heroPhone);
  const setForm = () => { laptop.visible = FORM === 'desk'; pad.visible = FORM === 'pad'; heroPhone.visible = FORM === 'phone'; };
  setForm();

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), .55, .5, .82);
  // بلور ذاتاً تار است؛ نصف رزولوشن هزینه‌اش را تقریباً نصف می‌کند و نتیجه یکی است
  const bloomSize = bloom.setSize.bind(bloom);
  bloom.setSize = (w, h) => bloomSize(Math.max(2, w >> 1), Math.max(2, h >> 1));
  composer.addPass(bloom); composer.addPass(new OutputPass());

  let hw, hh, q$ = 1, lastW, lastH, frames = 0, slow = 0, count$ = 0, shown = -1;
  function resize(force) {
    // کیبوردِ موبایل ارتفاع صفحه را عوض می‌کند؛ وسط تایپ صحنه را از نو نچین
    if (document.activeElement?.matches?.('input,textarea,select')) return;
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    const f = formOf(); if (f !== FORM) { FORM = f; setForm(); shown = -1; } // چرخش تبلت یا تغییر اندازهٔ پنجره: دستگاه عوض می‌شود
    if (force !== true && w === lastW && h === lastH) return; lastW = w; lastH = h;
    const r = Math.min(devicePixelRatio, FORM === 'phone' ? 1.25 : FORM === 'pad' ? 1.6 : 1.35) * q$;
    renderer.setPixelRatio(r); renderer.setSize(w, h, false); composer.setPixelRatio(r); composer.setSize(w, h);
    skyRT.setSize(Math.ceil(w / 3), Math.ceil(h / 3));
    camera.aspect = w / h; camera.updateProjectionMatrix(); sky.uA.value = w / h; bloom.enabled = FORM !== 'phone' && q$ > .7;
    hh = Math.tan(MathUtils.degToRad(17.5)) * 12; hw = hh * camera.aspect;
  }
  addEventListener('resize', resize); resize();
  const mouse = { x: 0, y: 0 }, m2 = { x: 0, y: 0 };
  addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - .5; mouse.y = e.clientY / innerHeight - .5; }, { passive: true });

  /* ---- choreography: the pose of everything, per section and inner progress ---- */
  // x,y in half-screens; lid 0 closed, 1 open; o ring; ph phone; ly layers; wp warp; px,py,ps planet; ld mountains
  function pose(i, p) {
    const k = sections[i].dataset.k, M = mobile(), base = Math.min(1.02, hw / 6.6);
    // دستگاه عمودی با ارتفاع صفحه اندازه می‌شود، لپ‌تاپ با عرض آن
    const ms = FORM === 'desk' ? hw / 3.6 : hh / (FORM === 'pad' ? 3.9 : 3);
    const SCW = FORM === 'desk' ? 3.98 : FORM === 'pad' ? 2.42 : 1.36, SCH = FORM === 'desk' ? 2.49 : FORM === 'pad' ? 3.2 : 2.81;
    const P = { x: 0, y: 0, s: base, rx: .2, ry: 0, rz: 0, lid: 1, o: 1, ph: 0, phx: .3, ly: 0, spread: 0, focus: 0, wp: 0, px: .6, py: .25, ps: 3.6, ld: 0, view: 0 };
    const side = (x, ry, y = 0, s = 1) => { P.x = M ? 0 : x; P.y = M ? .42 : y; P.s = M ? ms * .8 * s : base * s; P.ry = ry; P.px = M ? 0 : x * 1.4; P.py = M ? .45 : .2; };
    if (M) P.ps = hw * .95;
    switch (k) {
      case 'hero': side(.47, -.42, .04); P.rz = .06; P.ld = 1; break;
      case 'product': {
        const n = +sections[i].dataset.n, d = n % 2 ? 1 : -1; // info on the right for even ones, laptop opposite
        side(d * .44, -d * .42, .02, 1.08); P.rz = -d * .05; P.ry = -d * lerp(.7, .15, p); P.s *= lerp(.94, 1.06, p); P.py = M ? .48 : .1; P.view = 10 + n; if (M) { P.y = .48; P.s = ms * .74; } break;
      }
      case 'manifesto': P.x = 0; P.y = M ? .68 : -.66; P.s = (M ? ms * .55 : base * .55); P.rx = lerp(.9, .4, p); P.ry = lerp(-2.4, 2.4, p) * .6; P.lid = .25 + p * .75; P.px = 0; P.py = .1; P.ps = M ? hw : 4.4; break;
      case 'dive': {
        const a = seg(p, 0, .72), fill = Math.max(2 * hw / SCW, 2 * hh / SCH) * (M ? .42 : 1.03), s0 = M ? ms * .8 : base * .9, s = lerp(s0, fill, a * a);
        P.s = s; P.x = 0; P.y = lerp(M ? .1 : -.12, FORM === 'desk' ? -(s * .68) / hh : 0, a); P.z = lerp(0, s * .96, a); P.rx = .2 * (1 - a); P.ry = 0; P.lid = lerp(1, .9, 1 - a) ; P.flat = a; P.o = 1 - seg(p, 0, .3); P.px = 0; P.py = .1; P.ps = M ? hw : 4.6; P.view = 1; break;
      }
      case 'anatomy': side(0, 0); P.y = -1.9; P.s = .01; P.o = 0; P.ly = 1; P.spread = seg(p, 0, .18); P.focus = clamp(p * 5 - .5, 0, 4); P.px = -.8; P.py = .7; P.ps = 1.6; break;
      case 'services': side(lerp(-.7, .7, p), lerp(.5, -.5, p), M ? .5 : .02, .5); P.y = M ? .62 : .5; P.x = M ? 0 : lerp(-.62, -.3, p); P.rx = .3; P.ry = p * Math.PI * 2; P.view = [1, 2, 3, 8][Math.min(3, Math.floor(p * 4))]; P.px = .7; P.py = -.7; P.ps = 2.5; break;
      case 'devices': side(-.34, .32, -.08); P.ph = 1; P.phx = M ? .48 : -.74; if (M) { P.x = -.16; P.s = ms * .62; } P.o = 1; P.view = 0; break;
      case 'compare': P.x = M ? 0 : -1.6; P.y = 1.2; P.s = .5; P.ry = 1.4; P.px = -.95; P.py = -.8; P.ps = 3; P.view = 9; break;
      case 'play': side(-.44, .3, -.04, 1.08); P.view = 9; P.o = .8; break;
      case 'speed': P.x = 0; P.y = M ? -.62 : -.72; P.s = M ? ms * .55 : base * .62; P.rx = .42; P.ry = Math.PI + p * Math.PI; P.lid = 1 - seg(p, .1, .5) * .9; P.wp = 1; P.px = 0; P.py = 2.2; break;
      case 'work': P.x = 0; P.y = 1.7; P.s = .5; P.ry = 6.28; P.px = 0; P.py = -1.35; P.ps = M ? hw * 1.4 : 5; P.view = 4; break;
      case 'process': P.x = M ? 0 : lerp(.75, -.75, p); P.y = M ? 1.6 : -.64; P.s = base * .36; P.rx = .35; P.ry = p * 6.28; P.px = -.75; P.py = .75; P.ps = 1.7; P.view = 7; break;
      case 'faq': side(-.9, .9, -.55, .6); P.y = -1.6; P.px = .95; P.py = .1; P.ps = 3; break;
      case 'contact': side(.47, -.42, -.02, .96); P.x = M ? 0 : .47; P.ld = 1; P.view = 8; break;
    }
    // بدنه‌ی عمودی بلندتر از لپ‌تاپ است؛ در بخش‌هایی که دستگاه نمایش داده می‌شود بالاتر می‌نشیند
    const SHOW = 'hero product services play devices contact manifesto';
    if (M && FORM !== 'desk' && SHOW.includes(k)) P.y -= FORM === 'phone' ? .34 : .5;
    // آیفون باریک‌تر از آن است که با مقیاس تبلت پر شود؛ کمی بزرگ‌تر و بالاتر می‌نشیند
    if (FORM === 'phone' && SHOW.includes(k)) { P.s *= 1.12; P.y += .06; }
    return P;
  }

  const sm = {}, tint = new Color(); // smoothed pose
  let wipe = 1, t = 0, last = performance.now(), born = 0;
  function screen(view, dt) {
    if (FORM === 'phone') { if (view !== shown) { shown = view; drawPhone(view); } return; } // گوشی صفحه‌ی بومی خودش را دارد
    const pad$ = FORM === 'pad', dst = pad$ ? tdg : dg, sctx = pad$ ? tng : ng, sbuf = pad$ ? tnext : next, cw = pad$ ? TBW : W, ch = pad$ ? TBH : H, tx = pad$ ? ttex : tex;
    if (view !== shown) { const first = shown < 0; shown = view; (pad$ ? pviews[view] || pviews[0] : views[view])(sctx); wipe = first ? 1 : 0; if (first) { dst.drawImage(sbuf, 0, 0, cw, ch); tx.needsUpdate = true; } }
    if (wipe < 1) { wipe = Math.min(1, wipe + dt * 2); dst.save(); dst.beginPath(); dst.arc(cw / 2, ch / 2, wipe * (pad$ ? TBH * .8 : 800), 0, 7); dst.clip(); dst.drawImage(sbuf, 0, 0, cw, ch); dst.restore(); tx.needsUpdate = true; }
  }
  const loop = now => {
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    if (root.classList.contains('loaded')) born += dt; if (!calm) t += dt;
    m2.x += (mouse.x - m2.x) * .05; m2.y += (mouse.y - m2.y) * .05;
    // weak device: lower resolution step by step until frames keep up
    if (born > 3 && dt < .05) { slow += dt; if (++count$ === 90) { if (slow / 90 > .022 && q$ > .65) { q$ -= .15; resize(true); } slow = count$ = 0; } }
    const A = pose(at.i, at.p); let T = A, arc = 0;
    if (at.t > 0 && at.i < sections.length - 1) {
      const B = pose(at.i + 1, 0), e = ease(at.t); arc = Math.sin(e * Math.PI); T = {};
      for (const k in B) T[k] = lerp(A[k] ?? 0, B[k], e);
      T.z = lerp(A.z ?? 0, B.z ?? 0, e); T.flat = lerp(A.flat ?? 0, B.flat ?? 0, e); T.view = e < .5 ? A.view : B.view;
    }
    const k = 1 - Math.exp(-dt * 7);
    for (const n of POSE_KEYS) sm[n] = sm[n] === undefined ? (T[n] ?? 0) : lerp(sm[n], T[n] ?? 0, k);
    screen(T.view, dt);
    const intro = calm ? 1 : 1 - (1 - clamp(born / 2.4)) ** 3, free = 1 - sm.flat;

    rig.position.set(sm.x * hw, sm.y * hh + Math.sin(t * 1.1) * .08 * free - (1 - intro) * 4, sm.z + arc * .8 * free);
    rig.scale.setScalar(Math.max(.001, sm.s));
    const spin = sections[at.i].dataset.k === 'product' && sections[at.i + 1]?.dataset.k === 'product' ? ease(at.t) * Math.PI * 2 : 0;
    rig.rotation.set(sm.rx + m2.y * .18 * free, spin + sm.ry + (m2.x * .3 + Math.sin(t * .5) * .06) * free + (1 - intro) * 2.8, sm.rz);
    const open = sm.lid * seg(born, .7, 2.2);
    lid.rotation.x = lerp(1.57, -.2 * free, open);
    body.visible = sm.y > -1.8;
    orbit.visible = sm.o > .02; orbit.children.forEach((c, n) => { if (c.isMesh) c.material.opacity = [1, .45, .11][n] * sm.o; else c.material.opacity = sm.o; });
    orbit.rotation.set(.3 + Math.sin(t * .4) * .08, -rig.rotation.y * .85 + Math.sin(t * .3) * .12, .13 + arc * .4);
    orbit.position.y = -.55;
    comets.forEach((c, n) => c.position.copy(path3.getPointAt((t * .09 + n * .5 + scrollY * .00025) % 1)));

    const M = mobile();
    layers.visible = sm.ly > .02;
    if (layers.visible) {
      layers.position.set(M ? 0 : -hw * .3, M ? .25 : -.1, 0);
      layers.scale.setScalar((M ? hw / 4.2 : Math.min(1, hw / 6.7)) * sm.ly);
      layers.rotation.set(.12 + m2.y * .15, .62 + m2.x * .3, 0);
      sheets.forEach((m, n) => {
        const d = Math.abs(n - sm.focus), on = clamp(1 - d);
        m.position.set((n - 2) * .42 * sm.spread, (n - 2) * -.08 * sm.spread + on * .35, (n - 2) * 1.05 * sm.spread + .001 * n);
        m.material.opacity = sm.ly * (n > sm.focus + .5 ? .2 : .42 + .58 * on); m.renderOrder = n;
      });
    }
    phone.visible = sm.ph > .02 && FORM !== 'phone'; // روی گوشی خودِ دستگاه هیرو موبایل است، دوتایی نشود
    phone.position.set(sm.phx * hw, (M ? .36 : -.12) * hh + Math.sin(t * 1.3 + 2) * .1 - (1 - sm.ph) * hh * 2.2, 1.4);
    phone.scale.setScalar(M ? hw / 4.4 : Math.min(1.1, hw / 6));
    phone.rotation.set(m2.y * .2, -.35 + m2.x * .4 + (1 - sm.ph) * 3, .08);

    const pz = -5 - sm.ps, far = (12 - pz) / 17; // always fully behind the laptop
    planet.position.set((sm.px * hw - m2.x * .5) * far, (sm.py * hh + m2.y * .3) * far, pz);
    planet.scale.setScalar(sm.ps * far); planet.rotation.z = scrollY * .00012;

    const near = clamp(sm.ld);
    land.position.set(-m2.x * .35, (M ? -.55 : -4.3) - (1 - near) * 6, -1.6);
    land.visible = near > .02; land.scale.setScalar(M ? .42 : 1);
    mist.forEach((s, n) => s.position.x = -9 + ((n * 1.25 + t * (.1 + (n % 3) * .05)) % 20));

    stars.position.set(m2.x * -.6, (scrollY * .0012) % 30 + m2.y * .4, 0);
    warp.visible = sm.wp > .02;
    if (warp.visible) {
      const len = .2 + sm.wp * 3.2;
      for (let n = 0; n < WN; n++) {
        const [x, y, z0] = wd[n], z = ((z0 + t * 26 + scrollY * .02) % 50) - 42, o = n * 6;
        wp[o] = x; wp[o + 1] = y; wp[o + 2] = z; wp[o + 3] = x; wp[o + 4] = y; wp[o + 5] = z - len;
      }
      wg.attributes.position.needsUpdate = true; warp.material.opacity = sm.wp * .8;
    }
    tint.set(ACC); sky.uC.value.lerp(tint, k * .6); pu.uC.value.copy(sky.uC.value);
    sky.uT.value = t; sky.uS.value = scrollY / innerHeight;
    if (!(frames++ & 1)) { renderer.setRenderTarget(skyRT); renderer.render(skyScene, camera); renderer.setRenderTarget(null); }
    if (bloom.enabled) composer.render(); else renderer.render(scene, camera);
  };
  renderer.setAnimationLoop(loop);
  // تبِ پشت‌زمینه هیچ فریمی نمی‌سازد؛ GPU و باتری آزاد می‌مانند
  document.addEventListener('visibilitychange', () => renderer.setAnimationLoop(document.hidden ? null : loop), { passive: true });

  return {
    redraw() { shown = -1; },
    theme() {
      [rimA, rimB].forEach(l => l.color.set(ACC)); halo.material.color.set(ACC);
      orbit.children.forEach((c, n) => c.isMesh && c.material.color.set(n === 0 ? mixc(ACC, '#ffffff', .85) : ACC));
      keyMat.emissive.set(mixc(ACC, '#000000', .7)); mist.forEach(s => s.material.color.set(ACC));
      drawPhone(shown < 0 ? 0 : shown); if (shown >= 0) shown = -2; // wipe the screen into the new colour
    },
  };
}
