// PPNC 3D: hanya huruf PPNC yang 3D. Kamera masuk sekali (intro), lalu diam tepat di
// posisi teks 2D lama sehingga layar sama persis dengan adegan awal video loop.
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import fontJson from './cinzel-ppnc.json';

const SETTLE = 8; // detik: teks mendarat
const cv = document.getElementById('p3');
const ren = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
ren.setClearColor(0, 0);
ren.outputColorSpace = THREE.SRGBColorSpace;
ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(ren).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.75;
const cam = new THREE.PerspectiveCamera(28, 4 / 3, 0.01, 200);

/* ---------- teks 3D ---------- */
const font = new FontLoader().parse(fontJson);
const SIZE = 1, DEPTH = 0.26;
const face = new THREE.MeshStandardMaterial({ color: 0xf4f4f8, metalness: 1, roughness: 0.16 });
const side = new THREE.MeshStandardMaterial({ color: 0x8d8d99, metalness: 1, roughness: 0.32 });
const letters = new THREE.Group();
{ // per huruf, jarak .12em seperti teks 2D
  let x = 0; const sp = 0.12 * SIZE;
  for (const ch of 'PPNC') {
    const g = new TextGeometry(ch, { font, size: SIZE, depth: DEPTH, curveSegments: 10,
      bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.022, bevelSegments: 4 });
    const m = new THREE.Mesh(g, [face, side]); m.position.x = x; letters.add(m);
    x += font.data.glyphs[ch].ha / font.data.resolution * SIZE + sp;
  }
  letters.userData.w = x - sp;
}
const box = new THREE.Box3().setFromObject(letters);
const tw = letters.userData.w, capMid = (box.max.y + box.min.y) / 2;
letters.position.set(0, 0, -(DEPTH + 0.035)); // asal = kiri-garis dasar, muka depan di z=0
const textG = new THREE.Group(); textG.add(letters); scene.add(textG);

/* ---------- cahaya: putih utama + pantulan merah (kiri) & hijau (kanan) seperti sorot latar ---------- */
scene.add(new THREE.AmbientLight(0xffffff, 0.15));
const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 5); scene.add(key);
const red = new THREE.PointLight(0xff3d5a, 4, 0, 1.2), green = new THREE.PointLight(0x2ee07a, 4, 0, 1.2);
scene.add(red, green);
const sweep = new THREE.PointLight(0xffffff, 0, 6, 1.5); scene.add(sweep); // kilau lewat di permukaan huruf

/* ---------- tata letak: ikut teks 2D (spacer) ---------- */
let L = { tc: new THREE.Vector3(), scale: 1, D: 10 };
let KF = null;
function layout() {
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.6);
  ren.setPixelRatio(window.P3_DPR || dpr); ren.setSize(r.width, r.height, false);
  cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
  const D = 10, visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), wpp = visH / r.height;
  const toW = (px, py) => new THREE.Vector3((px - r.left - r.width / 2) * wpp, -(py - r.top - r.height / 2) * wpp, 0);
  const se = document.querySelector('.spacer'), s0 = se.getBoundingClientRect(), fs = parseFloat(getComputedStyle(se).fontSize);
  L.D = D; L.scale = fs * wpp; // 1 unit = 1 em
  const A = fontJson.ascender / 1000, Dd = fontJson.descender / 1000; // garis dasar seperti di browser
  const base = toW(s0.left, s0.top + fs * (1 - (A - Dd)) / 2 + fs * A);
  textG.scale.setScalar(L.scale); textG.position.copy(base);
  L.tc = new THREE.Vector3(base.x + tw * L.scale / 2, base.y + capMid * L.scale, 0);
  const ce = document.querySelector('.crest').getBoundingClientRect();
  L.cc = toW(ce.left + ce.width / 2, ce.top + ce.height / 2); L.R = ce.width / 2 * wpp; L.wpp = wpp; L.cr = r;
  { const cr0 = document.querySelector('.crest'), sp = se.getBoundingClientRect(), cb = cr0.getBoundingClientRect();
    L.cq = cr0.offsetWidth / 34; L.tcl = [sp.left + sp.width / 2 - (cb.left + cb.width / 2), sp.top + sp.height * .52 - (cb.top + cb.height / 2)]; }
  const W = tw * L.scale;
  red.position.set(L.tc.x - W * .9, L.tc.y + W * .1, W * .5);
  green.position.set(L.tc.x + W * .9, L.tc.y + W * .1, W * .5);
  // keyframe kamera: [target x, target y (relatif tengah teks, x lebar teks), azimuth°, elevasi°, jarak (x D), roll°]
  // yang terakhir = bidikan akhir persis (kamera di depan tengah layar)
  KF = [[-.42, 0, -62, -14, .16, -8], [-.12, 0, -40, -9, .24, -4], [.22, 0, 14, 5, .45, 2], [-L.tc.x / W, -L.tc.y / W, 0, 0, 1, 0]];
}
addEventListener('resize', layout);
document.fonts.ready.then(layout); layout();

/* ---------- kamera: satu kurva mulus (Catmull-Rom) + perlambatan halus sampai diam ---------- */
const cr = (p0, p1, p2, p3, u) => .5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
function camAt(t) {
  const x = Math.min(Math.max(t / SETTLE, 0), 1);
  const s = (1 - Math.pow(1 - x, 2.6)) * (KF.length - 1); // cepat di awal, melambat lembut sampai berhenti
  const i = Math.min(Math.floor(s), KF.length - 2), u = s - i;
  const P = j => KF[Math.max(0, Math.min(KF.length - 1, j))];
  const k = KF[0].map((_, n) => cr(P(i - 1)[n], P(i)[n], P(i + 1)[n], P(i + 2)[n], u));
  const W = tw * L.scale;
  const tgt = new THREE.Vector3(L.tc.x + k[0] * W, L.tc.y + k[1] * W, 0);
  const dist = L.D * k[4], az = THREE.MathUtils.degToRad(k[2]), el = THREE.MathUtils.degToRad(k[3]);
  cam.position.set(tgt.x + dist * Math.sin(az) * Math.cos(el), tgt.y + dist * Math.sin(el), dist * Math.cos(az) * Math.cos(el));
  const ro = THREE.MathUtils.degToRad(k[5]); cam.up.set(Math.sin(ro), Math.cos(ro), 0);
  cam.lookAt(tgt);
}

/* ---------- gambar ---------- */
const t0 = performance.now();
window.P3 = { layout };
function render() {
  const t = window.CLK ? window.CLK() : (performance.now() - t0) / 1000;
  camAt(t);
  // kilau putih menyapu huruf tiap 7,5 dtk setelah mendarat (seperti kilau teks 2D lama)
  const ph = t > SETTLE ? ((t - SETTLE) % 7.5) / 7.5 : 1, a = Math.min(ph / .3, 1);
  sweep.intensity = ph < .3 ? Math.sin(a * Math.PI) * 6 : 0;
  sweep.position.set(L.tc.x + lerp(-.75, .75, a) * tw * L.scale, L.tc.y + .3, 1.2);
  ren.render(scene, cam);
  ringFollow(t); cometsFollow(t);
}
/* komet 2D: awalnya terbang bebas mengitari teks PPNC, menjelang huruf mendarat masuk ke lintasan cincin di belakangnya */
let OFFT = 0; // selisih jam animasi putar CSS terhadap jam intro (dibaca langsung dari animasinya)
const cws = [...document.querySelectorAll('.cw')], trl = document.querySelector('.trl');
const CM = [
  { col: '#ff3d5a', R: 17, per: 7.5, dir: 1, f: t => [24 * Math.sin(1.25 * t + .4) + 5 * Math.sin(2.9 * t), 7.5 * Math.sin(2.05 * t + 1) - 3 * Math.cos(1.7 * t)] },
  { col: '#2ee07a', R: 15.5, per: 10, dir: -1, f: t => [-24 * Math.sin(1.1 * t + 2.2) + 5 * Math.sin(3.3 * t + 1), 8 * Math.cos(1.85 * t + .3) + 3 * Math.sin(2.6 * t)] }];
const TN = 26, dots = CM.map(c => Array.from({ length: TN }, (_, i) => { const d = document.createElement('i'), s = (1.1 - i * .036);
  d.style.cssText = `width:${s}cqw;height:${s}cqw;margin:${-s / 2}cqw 0 0 ${-s / 2}cqw;background:${i < 2 ? '#fff' : c.col};box-shadow:0 0 ${1.6 - i * .045}cqw ${c.col}`; trl && trl.appendChild(d); return d; }));
const sm = x => { x = Math.min(Math.max(x, 0), 1); return x * x * x * (x * (x * 6 - 15) + 10); };
const MJ0 = 4.6; // mulai bergabung ke cincin
function cmPos(c, t) {
  const a = c.dir * 2 * Math.PI * (((t + OFFT) % c.per) / c.per), q = L.cq;
  const ring = [c.R * q * Math.sin(a), -c.R * q * Math.cos(a)], fr = c.f(t), w = sm((t - MJ0) / (SETTLE - MJ0));
  const free = [L.tcl[0] + fr[0] * q, L.tcl[1] + fr[1] * q];
  return { ring, p: [free[0] + (ring[0] - free[0]) * w, free[1] + (ring[1] - free[1]) * w] };
}
function cometsFollow(t) {
  if (!L.cq || !cws.length) return;
  const an = cws[0].firstElementChild.getAnimations()[0];
  if (an && an.currentTime != null) OFFT = an.currentTime / 1000 - t;
  const done = t >= SETTLE + 1.2;
  CM.forEach((c, k) => {
    if (t >= SETTLE) cws[k].style.transform = '';
    else { const m = cmPos(c, t); cws[k].style.transform = `translate(${m.p[0] - m.ring[0]}px,${m.p[1] - m.ring[1]}px)`; }
    const fade = 1 - sm((t - (SETTLE - 1.8)) / 3);
    dots[k].forEach((d, i) => {
      if (done) { d.style.opacity = 0; return; }
      const ti = t - (i + 1) * .022, m = cmPos(c, Math.max(ti, 0));
      d.style.transform = `translate(${m.p[0]}px,${m.p[1]}px)`; d.style.opacity = (Math.pow(1 - i / TN, 1.5) * .85 * fade).toFixed(3);
    });
  });
}
/* cincin + komet 2D ikut kamera: berpusat & berskala seperti tempatnya di dunia 3D, mendarat persis di posisi akhir */
const ringEl = document.querySelector('.ring');
const _v = new THREE.Vector3(), _r = new THREE.Vector3();
function ringFollow(t) {
  if (!ringEl || !L.cr) return;
  if (t >= SETTLE) { ringEl.style.transform = ''; return; }
  cam.updateMatrixWorld();
  const toPx = v => { v.project(cam); return [v.x * L.cr.width / 2, -v.y * L.cr.height / 2]; };
  const c = toPx(_v.copy(L.cc));
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(L.R).add(L.cc);
  const e = toPx(_r), c0 = [L.cc.x / L.wpp, -L.cc.y / L.wpp];
  const k = Math.min(Math.hypot(e[0] - c[0], e[1] - c[1]) / (L.R / L.wpp), 1.6);
  // awal close-up: komet mengitari tengah layar (tempat huruf disorot), lalu pelan-pelan menempel ke posisi aslinya
  const u = Math.min(Math.max((t - .6) / 3.2, 0), 1), w = u * u * (3 - 2 * u);
  const x = lerp(-c0[0], c[0] - c0[0], w), y = lerp(-c0[1], c[1] - c0[1], w);
  ringEl.style.transform = `translate(${x}px,${y}px) scale(${k})`;
}
const lerp = (a, b, t) => a + (b - a) * t;
window.P3.render = render;
(function loop() { render(); requestAnimationFrame(loop); })();
