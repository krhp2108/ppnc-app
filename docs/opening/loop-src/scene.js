// PPNC 3D intro untuk layar loop. Satu putaran 30 dtk (CLK dari halaman).
import * as THREE from 'three';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Line2 } from 'three/examples/jsm/lines/Line2.js';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineGeometry } from 'three/examples/jsm/lines/LineGeometry.js';
import fontJson from './cinzel-ppnc.json';

const CYCLE = 30, SETTLE = 7.5;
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
{ // bangun per huruf supaya spasinya bisa diatur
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
// asal = kiri-garis dasar, muka depan di z=0: persis menimpa teks 2D lama
letters.position.set(0, 0, -(DEPTH + 0.035));
const textG = new THREE.Group(); textG.add(letters); scene.add(textG);

/* ---------- cahaya ---------- */
scene.add(new THREE.AmbientLight(0xffffff, 0.15));
const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(-2, 3, 5); scene.add(key);
const sweep = new THREE.PointLight(0xffffff, 0, 6, 1.5); scene.add(sweep); // kilau lewat tiap 10 dtk

/* ---------- komet ---------- */
function glowTex(rgb) {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.18, `rgba(${rgb},.9)`); g.addColorStop(.5, `rgba(${rgb},.25)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const N = 220;
function mkComet(hex, rgb, dir, rk, ph) {
  const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(rgb), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  const light = new THREE.PointLight(hex, 0, 4, 1.2);
  const lg = new LineGeometry(); lg.setPositions(new Float32Array(N * 3)); lg.setColors(new Float32Array(N * 3));
  const mk = (w, o) => { const m = new LineMaterial({ linewidth: w, vertexColors: true, transparent: true, opacity: o, depthWrite: false, worldUnits: false }); m.blending = THREE.AdditiveBlending; m.toneMapped = false; return new Line2(lg, m); };
  const core = mk(2.2, 1), halo = mk(9, .22);
  scene.add(head, light, core, halo);
  return { head, light, core, halo, lg, col: new THREE.Color(hex), dir, rk, w: ph, pos: new Float32Array(N * 3), cols: new Float32Array(N * 3) };
}
// arah & kecepatan sama dengan cincin CSS lama: merah searah jarum jam 7,5 dtk, hijau berlawanan 10 dtk, mulai di atas
const comets = [mkComet(0xff3d5a, '255,61,90', -1, 1, 2 * Math.PI / 7.5), mkComet(0x2ee07a, '46,224,122', 1, .876, 2 * Math.PI / 10)];

/* ---------- tata letak: ikut elemen HTML (spacer & crest) ---------- */
let L = { tc: new THREE.Vector3(), scale: 1, rc: new THREE.Vector3(), R: 1, D: 10 };
const tmp = new THREE.Vector3();
function layout() {
  const r = cv.getBoundingClientRect(); if (!r.width) return;
  const dpr = Math.min(devicePixelRatio || 1, 1.6);
  ren.setPixelRatio(dpr); ren.setSize(r.width, r.height, false);
  cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
  for (const c of comets) for (const l of [c.core, c.halo]) l.material.resolution.set(r.width * dpr, r.height * dpr);
  const D = 10, visH = 2 * D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), wpp = visH / r.height;
  const toW = (px, py) => new THREE.Vector3((px - r.left - r.width / 2) * wpp, -(py - r.top - r.height / 2) * wpp, 0);
  const se = document.querySelector('.spacer'), s0 = se.getBoundingClientRect(), fs = parseFloat(getComputedStyle(se).fontSize);
  const s = { left: s0.left, top: s0.top, width: s0.width - 0.12 * fs, height: s0.height };
  const cr = document.querySelector('.crest').getBoundingClientRect();
  L.D = D; L.scale = fs * wpp; // 1 unit = 1 em
  const A = fontJson.ascender / 1000, Dd = fontJson.descender / 1000; // garis dasar seperti di browser
  const base = toW(s.left, s.top + fs * (1 - (A - Dd)) / 2 + fs * A);
  textG.scale.setScalar(L.scale); textG.position.copy(base);
  L.tc = new THREE.Vector3(base.x + tw * L.scale / 2, base.y + capMid * L.scale, 0);
  L.rc = toW(cr.left + cr.width / 2, cr.top + cr.height / 2); L.rc.z = 0;
  L.R = cr.width / 2 * wpp;
}
addEventListener('resize', layout);
document.fonts.ready.then(layout); layout();

/* ---------- waktu & kamera ---------- */
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
const lerp = (a, b, t) => a + (b - a) * t;
// keyframe kamera: [waktu, x-target (relatif lebar teks), azimuth°, elevasi°, jarak (x D), roll°]
const KF = [[0, -.42, -62, -14, .16, -8], [2.6, -.1, -38, -8, .24, -4], [5, .25, 18, 6, .45, 3], [SETTLE, 0, 0, 0, 1, 0]];
function camAt(t) {
  let i = 0; while (i < KF.length - 2 && t > KF[i + 1][0]) i++;
  const a = KF[i], b = KF[i + 1], u = ease((t - a[0]) / (b[0] - a[0]));
  const k = a.map((v, j) => lerp(v, b[j], u));
  const fin = ease((t - 5) / (SETTLE - 5)); // menuju bidikan akhir persis
  const tw2 = tw * L.scale;
  const tgt = new THREE.Vector3(L.tc.x + k[1] * tw2, L.tc.y, 0).lerp(new THREE.Vector3(0, 0, 0), fin);
  const dist = L.D * k[4], az = THREE.MathUtils.degToRad(k[2]), el = THREE.MathUtils.degToRad(k[3]);
  cam.position.set(tgt.x + dist * Math.sin(az) * Math.cos(el), tgt.y + dist * Math.sin(el), dist * Math.cos(az) * Math.cos(el));
  cam.up.set(Math.sin(THREE.MathUtils.degToRad(k[5])), Math.cos(THREE.MathUtils.degToRad(k[5])), 0);
  cam.lookAt(tgt);
}

/* ---------- posisi komet ---------- */
function ringPt(c, ang, out) { const R = L.R * c.rk; return out.set(L.rc.x + Math.cos(ang) * R, L.rc.y + Math.sin(ang) * R, L.rc.z); }
function cometPt(c, t, out) {
  // sudut pada cincin (searah / berlawanan), makin pelan setelah mendarat
  const ang = Math.PI / 2 + c.dir * c.w * t + (t < SETTLE ? c.dir * 1.6 * (t - SETTLE) : 0);
  if (t >= SETTLE) return ringPt(c, ang, out);
  // sebelum mendarat: orbit 3D miring mengelilingi teks, lalu rata ke bidang cincin
  const f = ease((t - 4) / (SETTLE - 4));
  const tilt = lerp(c.dir * 1.15, 0, f), R = lerp(L.R * 1.25, L.R * c.rk, f);
  const cx = lerp(L.tc.x, L.rc.x, f), cy = lerp(L.tc.y, L.rc.y, f);
  const x = Math.cos(ang) * R, y0 = Math.sin(ang) * R;
  return out.set(cx + x, cy + y0 * Math.cos(tilt), lerp(y0 * Math.sin(tilt) + .3, L.rc.z, f));
}

/* ---------- gambar ---------- */
let t0 = performance.now();
window.P3 = { layout };
function render() {
  const t = window.CLK ? window.CLK() : ((performance.now() - t0) / 1000) % CYCLE;
  camAt(t);
  const vis = t < .2 ? 0 : 1;
  textG.visible = !!vis;
  // kilau putih lewat di permukaan teks setiap 10 dtk (detik 3, 13, 23 → mulai dari kiri)
  const ph = ((t + 7) % 10) / 10; sweep.intensity = t > SETTLE ? Math.sin(Math.min(ph / .25, 1) * Math.PI) * 6 : 0;
  sweep.position.set(L.tc.x + lerp(-.7, .7, Math.min(ph / .25, 1)) * tw * L.scale, L.tc.y + .3, 1.2);
  for (const c of comets) {
    const head = cometPt(c, t, tmp); c.head.position.copy(head); c.light.position.copy(head);
    const s = L.R * .32; c.head.scale.set(s, s, 1);
    c.light.intensity = t < .3 ? 0 : t < SETTLE ? 9 : 5;
    // setelah mendarat, cincin CSS lama mengambil alih: komet 3D memudar dalam .5 dtk
    const fadeOut = 1 - ease((t - SETTLE) / .5);
    for (const m of [c.head.material, c.core.material, c.halo.material]) m.opacity = fadeOut * (m === c.halo.material ? .22 : 1);
    const span = lerp(.9, 1.6, ease((t - 4.5) / (SETTLE - 4.5)));
    const p = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      const u = i / (N - 1); // 0 kepala → 1 ujung ekor
      const dt = u * span / 2.4; // ekor = posisi beberapa saat lalu
      cometPt(c, t - dt, p);
      c.pos[i * 3] = p.x; c.pos[i * 3 + 1] = p.y; c.pos[i * 3 + 2] = p.z;
      const k = .1 + .9 * Math.pow(1 - u, 1.6);
      c.cols[i * 3] = c.col.r * k; c.cols[i * 3 + 1] = c.col.g * k; c.cols[i * 3 + 2] = c.col.b * k;
    }
    c.lg.setPositions(c.pos); c.lg.setColors(c.cols);
    c.core.computeLineDistances(); c.halo.computeLineDistances();
    c.head.visible = c.core.visible = c.halo.visible = t > .3 && fadeOut > 0;
  }
  ren.render(scene, cam);
}
window.P3.render = render;
(function loop() { render(); requestAnimationFrame(loop); })();
