/* PPNC · mode DEMO (buka index.html?demo).
   Server tiruan di dalam browser dengan data dummy. Tidak menyentuh Google Sheet asli:
   data disimpan di sessionStorage tab ini dan hilang saat tab ditutup. */
(function () {
  window.PPNC_DEMO = true;
  window.PPNC_API = 'https://demo.ppnc.invalid/api';
  const DBK = 'ppnc-demo-db', ASK = 'ppnc-demo-as';
  try { localStorage.setItem('ppnc-demo-token', JSON.stringify('demo')); } catch (e) { }

  const p2 = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
  const dayN = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };

  function build() {
    let seed = 20261214;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rnd() * a.length)];
    const DEPAN = ['Budi', 'Siti', 'Andi', 'Dewi', 'Rizky', 'Putri', 'Agus', 'Rina', 'Fajar', 'Nur', 'Hendra', 'Lestari', 'Yusuf', 'Maya', 'Bayu', 'Indah', 'Doni', 'Ayu', 'Eko', 'Wulan', 'Joko', 'Sri', 'Taufik', 'Mega', 'Arif', 'Ratna', 'Gilang', 'Fitri', 'Hadi', 'Nadia', 'Irfan', 'Sari', 'Rudi', 'Yanti', 'Dimas', 'Citra', 'Bambang', 'Lina', 'Wahyu', 'Tika'];
    const BLKG = ['Santoso', 'Wijaya', 'Saputra', 'Lestari', 'Pratama', 'Hidayat', 'Kusuma', 'Siregar', 'Nasution', 'Halim', 'Gunawan', 'Setiawan', 'Rahman', 'Purnomo', 'Simanjuntak', 'Tanjung', 'Wibowo', 'Utami', 'Hutapea', 'Sinaga', 'Permana', 'Susanto', 'Lubis', 'Firmansyah'];
    const LV = ['SPV', 'SPV', 'SPV', 'SPV', 'SPV', 'WT', 'WT', 'WT', 'GT', 'GET', 'MT', 'PT', 'TAMU'];
    const PT = ['Andreas Halim', 'Yohana Wijaya', 'Rudy Tanjung', 'Maria Kusuma', 'Steven Gunawan', 'Lili Hartono'];
    const KOTA = ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Makassar', 'Semarang', 'Denpasar', 'Palembang', 'Yogyakarta', 'Balikpapan', 'Pekanbaru', 'Manado'];
    const used = {}, pes = [];
    const newId = () => { let id; do { id = pick(['D', 'X', 'R', '9']) + String(1000000 + Math.floor(rnd() * 8999999)); } while (used[id]); used[id] = 1; return id; };
    const crew = [
      ['D2587237', 'Kenny Robert', 'WT', 'Director', true], [0, 'Yohana Wijaya', 'MT', 'Prodco', true],
      [0, 'Siti Rahman', 'GET', 'Registrasi TAB', true], [0, 'Andi Pratama', 'SPV', 'Registration', false], [0, 'Dewi Lestari', 'SPV', 'Registration', false], [0, 'Fajar Siregar', 'SPV', 'Registration', false],
      [0, 'Maya Kusuma', 'WT', 'Help Desk', false], [0, 'Rizky Hidayat', 'SPV', 'Help Desk', false],
      [0, 'Bayu Nasution', 'WT', 'Security', true], [0, 'Eko Wibowo', 'SPV', 'Security', false], [0, 'Hendra Lubis', 'SPV', 'Security', false],
      [0, 'Putri Halim', 'GET', 'Usher', true], [0, 'Indah Utami', 'SPV', 'Usher', false], [0, 'Wulan Permana', 'SPV', 'Usher', false], [0, 'Nadia Sinaga', 'SPV', 'Usher', false],
      [0, 'Dimas Setiawan', 'SPV', 'Multimedia', false], [0, 'Gilang Saputra', 'SPV', 'Multimedia', false],
      [0, 'Citra Purnomo', 'WT', 'Creative', false], [0, 'Irfan Firmansyah', 'SPV', 'Creative', false]
    ].map(c => ({ hid: c[0] || newId(), nama: c[1], level: c[2], tim: c[3], pic: c[4], hp: '08' + Math.floor(1e9 + rnd() * 8e9), pin: true }));
    crew.forEach(c => { used[c.hid] = 1; pes.push({ hid: c.hid, nama: c.nama, level: c.level, pt: pick(PT), kota: pick(KOTA), hadir: false, waktu: 0, oleh: '' }); });
    // pasangan suami-istri dengan satu ID Herbalife
    const cid = newId(); pes.push({ hid: cid, nama: 'Budi Santoso', level: 'MT', pt: 'Andreas Halim', kota: 'Surabaya', hadir: false, waktu: 0, oleh: '' }, { hid: cid, nama: 'Ratna Santoso', level: 'MT', pt: 'Andreas Halim', kota: 'Surabaya', hadir: false, waktu: 0, oleh: '' });
    for (let i = 0; i < 300; i++) pes.push({ hid: newId(), nama: pick(DEPAN) + ' ' + pick(BLKG), level: pick(LV), pt: pick(PT), kota: pick(KOTA), hadir: false, waktu: 0, oleh: '' });
    // check-in hari ini: sebagian besar 07:15–08:40, sebagian telat
    const petugas = crew.filter(c => c.tim === 'Registration').map(c => c.nama), base = new Date(); base.setHours(7, 15, 0, 0);
    const lim = Math.min(Date.now(), base.getTime() + 115 * 60000);
    if (lim > base.getTime()) pes.forEach((p, i) => {
      if (crew.some(c => c.hid === p.hid) ? rnd() < .95 : rnd() < .62) { p.hadir = true; p.waktu = base.getTime() + Math.floor(Math.pow(rnd(), 1.7) * (lim - base.getTime())); p.oleh = pick(petugas); }
    });
    const RD = [
      ['07:30', '08:30', 'Open Registrasi', 'Tim Registration', 'Meja registrasi di lobby'], ['08:30', '09:00', 'Opening & Doa', 'MC', ''],
      ['09:00', '10:30', 'Sesi 1 · Membangun Nutrition Club', 'Andreas Halim', ''], ['10:30', '10:45', 'Coffee break', 'Tim Usher', 'Arahkan peserta ke foyer'],
      ['10:45', '12:00', 'Sesi 2 · Kepemimpinan', 'Yohana Wijaya', ''], ['12:00', '13:00', 'Ishoma', 'Semua crew', ''],
      ['13:00', '15:00', 'Sesi 3 · Rekognisi', 'MC', 'Siapkan musik & lighting rekognisi'], ['15:00', '16:00', 'Sharing President Team', 'Rudy Tanjung', ''],
      ['16:00', '17:00', 'Penutup hari ini', 'MC', '']
    ];
    const rundown = [];
    [0, 1, 2].forEach(n => RD.forEach((r, i) => {
      const last = n === 2 && i === RD.length - 1;
      rundown.push({ id: 'r' + n + i, tanggal: dayN(n), mulai: r[0], selesai: r[1], acara: last ? 'Closing & Video Highlight' : (n && i === 0 ? 'Registrasi ulang' : r[2]), pic: last ? 'Tim Creative' : r[3], note: r[4] });
    }));
    [['11:15', '11:45', 'Briefing + Prepare', 'Semua crew', ''], ['11:45', '12:30', 'Registrasi Peserta NCWS', '', ''], ['12:30', '12:45', 'Open MC + YMCA', 'MC', ''], ['12:45', '13:15', 'Nutrisi + Testimoni', 'Rudy Tanjung', ''], ['13:45', '15:15', 'Promosi + Closing', 'Andreas Halim', '']]
      .forEach((r, i) => rundown.push({ id: 'n' + i, tanggal: dayN(-1), mulai: r[0], selesai: r[1], acara: r[2], pic: r[3], note: r[4] }));
    return { mode: 'PPNC', tglNCWS: dayN(-1), tglPPNC: dayN(0), rev: 1, pes, crew, rundown, as: 'D2587237' };
  }

  let db;
  try { db = JSON.parse(sessionStorage.getItem(DBK)); } catch (e) { }
  if (!db || !db.pes || !db.mode) { db = build(); try { sessionStorage.setItem(DBK, JSON.stringify(db)); } catch (e) { } }
  const save = () => { db.rev++; try { sessionStorage.setItem(DBK, JSON.stringify(db)); } catch (e) { } };
  try { const as = sessionStorage.getItem(ASK); if (as) { db.as = as; db.asN = sessionStorage.getItem(ASK + 'n') || ''; } } catch (e) { }

  const K = v => String(v == null ? '' : v).trim().toUpperCase();
  const ADMIN = ['Prodco', 'Director'], LEVELS = ['PT', 'MT', 'GET', 'WT', 'SPV', 'TAMU'];
  const REG = { 'Registration': ['SPV', 'WT'], 'Registrasi TAB': ['GET', 'MT', 'PT'], 'Help Desk': ['TAMU'] };
  const lvOf = v => { const l = K(v); return /^PT$|PRES/.test(l) ? 'PT' : /^MT$|MILL/.test(l) ? 'MT' : /^GE?T$|^G\.?E\.?T|GLOBAL/.test(l) ? 'GET' : /^WT$|WORLD/.test(l) ? 'WT' : /^SPV$|SUPERV/.test(l) ? 'SPV' : 'TAMU'; };
  const crewF = (hid, nama) => { const l = db.crew.filter(x => x.hid === K(hid)); if (nama) { const c = l.find(x => N(x.nama) === N(nama)); if (c) return c; } return l.length === 1 ? l[0] : null; };
  const meOf = (hid, nama) => { const c = crewF(hid, nama) || db.crew.find(x => x.hid === K(hid)); if (!c) return null; const admin = ADMIN.includes(c.tim); return { hid: c.hid, nama: c.nama, cnama: c.nama, tim: c.tim, pic: c.pic, hp: c.hp, admin, check: admin || !!REG[c.tim], lv: admin ? LEVELS.slice() : (REG[c.tim] || []), undo: ['Director', 'Help Desk'].includes(c.tim), peserta: admin || c.tim === 'Help Desk' }; };
  const data = () => ({ rev: db.rev, peserta: db.pes, crew: db.crew.map(c => ({ hid: c.hid, nama: c.nama, tim: c.tim, pic: c.pic, hp: c.hp, hasPin: c.pin })), rundown: db.rundown, cfg: { mulai: '', checkinHari: '', checkinManual: db.ckManual || '', telatJam: db.telatJam || '', mode: db.mode, tglNCWS: db.tglNCWS, tglPPNC: db.tglPPNC, libur: db.libur || { on: false, msg: '' }, rem: notif().sys.rem.on, rekap: db.rekap || null }, ...kabarMe() });
  const rekapSave = () => { const lv = {}; let n = 0, t = 0; db.pes.forEach(p => { const x = lv[p.level] = lv[p.level] || [0, 0]; x[1]++; if (p.hadir) { x[0]++; n++; t = Math.max(t, p.waktu); } }); if (n >= 20) db.rekap = { t, lv }; }; // sama dengan ppncRekapSave_
  // sama dengan ppncNotif_ dan ppncKabarFor_ di Code.js
  const SYS = { rem: '{acara} selesai pukul {jam} ({menit} menit lagi). Berikutnya: {berikutnya}.', rd: '{acara} · {perubahan}', vid: 'Video highlight terbaru sudah bisa ditonton di aplikasi.' };
  const notif = () => { if (!db.notif) db.notif = { sys: Object.fromEntries(Object.entries(SYS).map(([k, m]) => [k, { on: true, m }])), jad: [{ id: 'n1', t: 'Briefing crew', m: 'Halo {nama}, besok briefing crew pukul 06.30 di lobby.', to: '*', k: 'h1', tgl: '', jam: '19:00', on: true, s: '' }] }; return db.notif; };
  const kabarMe = () => { const me = meOf(db.as, db.asN); if (!db.kabar) db.kabar = [{ i: 'k1', t: Date.now() - 72e4, j: 'Rundown diubah', m: 'Sesi 2 · Kepemimpinan · waktu: 10:30–12:00 → 10:45–12:00', to: '*' }, { i: 'k2', t: Date.now() - 36e5, j: 'Video baru', m: SYS.vid, to: '*' }]; return { kabar: me ? db.kabar.filter(k => k.to === '*' || (k.to === 'PIC' ? me.pic && !me.admin : k.to === me.tim)) : [], notif: me && me.admin ? notif() : null }; };
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const N = v => String(v == null ? '' : v).trim().replace(/\s+/g, ' ').toLowerCase();
  const findP = (hid, nama, k) => { // sama dengan ppncPesFind_ di Code.js
    const list = db.pes.filter(p => p.hid === K(hid)), n = N(nama), i = Math.max(0, (Number(String(k || '').split('#')[1]) || 1) - 1);
    if (!n) return list[i] || list[0] || null;
    if (list[i] && N(list[i].nama) === n) return list[i];
    return list.find(p => N(p.nama) === n) || null;
  };
  const crewP = c => findP(c.hid, c.nama) || findP(c.hid);

  const A = {
    login(b) { const l = db.crew.filter(x => x.hid === K(b.hid)); need(l.length, 'ID ini belum terdaftar sebagai crew. Hubungi Director atau Prodco.'); const c = crewF(b.hid, b.nama); if (!c) return { pick: l.map(x => x.nama) }; db.as = c.hid; db.asN = c.nama; sessionStorage.setItem(ASK, db.as); sessionStorage.setItem(ASK + 'n', c.nama); return { token: 'demo' }; },
    setPin(b) { return A.login(b); },
    logout() { return { ok: true }; },
    pinGanti(b) { need(/^\d{4,6}$/.test(b.pin || ''), 'PIN baru harus 4–6 angka.'); return { ok: true }; },
    liburSet(b, me) { need(me.admin, 'Hanya Director atau Prodco'); db.libur = { on: !!b.on, msg: String(b.msg || '') }; save(); return { data: data() }; },
    notifOn(b, me) { need(me.admin, 'Hanya Director atau Prodco'); const x = notif().sys[b.id] || notif().jad.find(j => j.id === b.id); need(x, 'Notifikasi tidak ditemukan.'); x.on = !!b.on; save(); return { data: data() }; },
    notifDel(b, me) { need(me.admin, 'Hanya Director atau Prodco'); notif().jad = notif().jad.filter(j => j.id !== b.id); save(); return { data: data() }; },
    notifSave(b, me) {
      need(me.admin, 'Hanya Director atau Prodco'); const x = b.item || {}; need(x.m, 'Isi pesannya dulu.');
      if (x.sys) { notif().sys[x.sys] = { on: x.on !== false, m: x.m }; save(); return { data: data() }; }
      need(x.t, 'Isi judulnya dulu.');
      if (x.k === 'now') { const n = db.crew.filter(c => x.to === '*' || (x.to === 'PIC' ? c.pic && !ADMIN.includes(c.tim) : c.tim === x.to)).length; kabarMe(); db.kabar.unshift({ i: 'k' + Date.now(), t: Date.now(), j: x.t, m: x.m, to: x.to }); save(); return { n, data: data() }; }
      const o = { id: x.id || 'n' + Date.now().toString(36), t: x.t, m: x.m, to: x.to, k: x.k, tgl: x.k === 'once' ? x.tgl : '', jam: x.jam, on: true, s: '' }, i = notif().jad.findIndex(j => j.id === o.id);
      if (i < 0) notif().jad.push(o); else notif().jad[i] = o; save(); return { data: data() };
    },
    videoDone() { return { ok: true }; },
    boot() { return { me: meOf(db.as, db.asN), data: data(), push: null }; },
    sync(b) { return Number(b.rev) === db.rev ? { same: true, rev: db.rev, me: meOf(db.as, db.asN) } : { me: meOf(db.as, db.asN), data: data() }; },
    checkin(b, me) { need(me.check, 'Hanya tim Registration, Registrasi TAB, Help Desk, Director atau Prodco'); const p = findP(b.hid, b.nama, b.k); need(p, 'Peserta tidak ditemukan. Muat ulang aplikasi lalu coba lagi.'); need(me.lv.includes(lvOf(p.level)), ({ 'Registrasi TAB': 'Registrasi TAB hanya mengabsen PT, MT, dan GET.', 'Help Desk': 'Help Desk hanya mengabsen Tamu.' })[me.tim] || 'Registration hanya mengabsen SPV dan WT. PT, MT, GET diabsen Registrasi TAB; Tamu oleh Help Desk.'); if (!p.hadir) { p.hadir = true; p.waktu = Date.now(); p.oleh = me.nama; save(); } return { ok: true, hid: p.hid, nama: p.nama, waktu: p.waktu, oleh: p.oleh }; },
    undo(b, me) { need(me.undo, 'Pembatalan hadir hanya oleh Director atau Help Desk.'); const p = findP(b.hid, b.nama, b.k); need(p, 'Peserta tidak ditemukan. Muat ulang aplikasi lalu coba lagi.'); Object.assign(p, { hadir: false, waktu: 0, oleh: '' }); save(); return { data: data() }; },
    pesertaSave(b, me) {
      need(me.peserta, 'Hanya tim Help Desk, Director atau Prodco');
      const x = b.peserta || {}, hid = K(x.hid), old = K(b.oldHid), nama = String(x.nama || '').trim(), level = K(x.level);
      need(/^[A-Z0-9]{3,20}$/.test(hid), 'ID Herbalife tidak valid.'); need(nama, 'Isi nama.'); need(LEVELS.includes(level), 'Pilih level.'); need(String(x.pt || '').trim(), 'Isi Upline Presidents Team.');
      const prev = old ? findP(old, b.oldNama, b.oldK) : null;
      need(!old || prev, 'Peserta tidak ditemukan.');
      need(!db.pes.some(p => p !== prev && p.hid === hid && N(p.nama) === N(nama)), nama + ' dengan ID ' + hid + ' sudah terdaftar di PPNC.');
      const cr = prev ? db.crew.find(c => c.hid === old && crewP(c) === prev) : null;
      need(!(cr && hid !== old), 'Peserta ini crew: ubah ID-nya lewat menu Crew.');
      if (cr) cr.nama = nama;
      const o = { hid, nama, level, pt: String(x.pt || '').trim(), kota: prev ? prev.kota : '' };
      if (prev) Object.assign(prev, o); else db.pes.push(Object.assign(o, { hadir: false, waktu: 0, oleh: '' }));
      save(); return { data: data() };
    },
    crewSave(b, me) {
      need(me.admin, 'Hanya Director atau Prodco');
      const x = b.crew || {}, hid = K(x.hid), old = K(b.oldHid);
      need(/^[A-Z0-9]{3,20}$/.test(hid), 'ID Herbalife tidak valid.'); need(String(x.nama || '').trim(), 'Isi nama.'); need(LEVELS.includes(K(x.level)), 'Pilih level.');
      const prevC = old ? crewF(old, b.oldNama) : null;
      need(!db.crew.some(c => c !== prevC && c.hid === hid && N(c.nama) === N(x.nama)), x.nama + ' dengan ID ' + hid + ' sudah terdaftar sebagai crew.');
      const same = db.pes.filter(q => q.hid === hid);
      const p = findP(hid, x.nama) || (prevC && hid === old ? crewP(prevC) : null) || (same.length === 1 ? same[0] : null); if (p) { p.nama = x.nama.trim(); p.level = K(x.level); } else db.pes.push({ hid, nama: x.nama.trim(), level: K(x.level), pt: '', kota: '', hadir: false, waktu: 0, oleh: '' });
      const row = { hid, nama: x.nama.trim(), tim: x.tim, pic: ADMIN.includes(x.tim) || !!x.pic, hp: String(x.hp || ''), pin: !x.resetPin && !!old };
      const i = db.crew.indexOf(prevC); if (i >= 0) db.crew[i] = row; else db.crew.push(row);
      save(); return { data: data() };
    },
    crewDel(b, me) { need(me.admin, 'Hanya Director atau Prodco'); const c = crewF(b.hid, b.nama); need(c && c.nama !== me.cnama, 'Tidak bisa menghapus dirimu sendiri.'); db.crew = db.crew.filter(x => x !== c); save(); return { data: data() }; },
    importPeserta(b, me) {
      need(me.admin, 'Hanya Director atau Prodco');
      const rows = (b.rows || []).map(r => ({ hid: K(r.hid), nama: String(r.nama || '').trim(), level: K(r.level), pt: String(r.pt || '').trim(), kota: String(r.kota || '').trim() })).filter(r => r.hid && r.nama);
      need(rows.length, 'Tidak ada baris yang bisa diimpor.');
      if (b.replace) { rekapSave(); const keep = new Set(db.crew.map(crewP).filter(Boolean)); db.pes = db.pes.filter(p => keep.has(p)); }
      const cnt = {}; rows.forEach(r => { cnt[r.hid] = (cnt[r.hid] || 0) + 1; });
      rows.forEach(r => {
        let p = db.pes.find(q => q.hid === r.hid && N(q.nama) === N(r.nama));
        if (!p && cnt[r.hid] === 1) { const ex = db.pes.filter(q => q.hid === r.hid); if (ex.length === 1) p = ex[0]; }
        if (p) Object.assign(p, { nama: r.nama, level: r.level || p.level, pt: r.pt || p.pt, kota: r.kota || p.kota }); else db.pes.push(Object.assign({ hadir: false, waktu: 0, oleh: '' }, r));
      });
      save(); return { n: rows.length, data: data() };
    },
    resetCheckin(b, me) { need(me.admin, 'Hanya Director atau Prodco'); rekapSave(); db.pes.forEach(p => Object.assign(p, { hadir: false, waktu: 0, oleh: '' })); save(); return { data: data() }; },
    resetPeserta(b, me) { need(me.admin, 'Hanya Director atau Prodco'); rekapSave(); const keep = new Set(db.crew.map(crewP).filter(Boolean)); db.pes = db.pes.filter(p => keep.has(p)).map(p => Object.assign(p, { hadir: false, waktu: 0, oleh: '' })); save(); return { data: data() }; },
    cfgSet() { return { data: data() }; },
    regExt(b, me) { need(me.admin, 'Hanya Director atau Prodco'); const d = new Date(), p = n => String(n).padStart(2, '0'), day = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); if (b.reset) db.telatJam = ''; else { const cur = (db.telatJam || '').slice(0, 10) === day ? db.telatJam.slice(11, 16) : '09:00', h = s => +s.slice(0, 2) * 60 + +s.slice(3, 5), m = Math.min(Math.max(h(cur), d.getHours() * 60 + d.getMinutes()) + 15, 1439); db.telatJam = day + ' ' + p(Math.floor(m / 60)) + ':' + p(m % 60); } save(); return { data: data() }; },
    ckManual(b, me) { need(me.admin, 'Hanya Director atau Prodco yang bisa membuka atau menutup sesi check-in.'); const d = new Date(); db.ckManual = b.open ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') : ''; save(); return { data: data() }; },
    modeSet(b, me) { need(me.admin, 'Hanya Director atau Prodco'); need(['NCWS', 'PPNC'].includes(b.mode), 'Mode tidak valid.'); db.mode = b.mode; save(); return { data: data() }; },
    hariSet(b, me) {
      need(me.admin, 'Hanya Director atau Prodco'); need(b.ncws && b.ppnc, 'Isi kedua tanggal.');
      const add = (t, n) => { const d = new Date(t + 'T00:00'); d.setDate(d.getDate() + n); return ymd(d); }, hari = (n, p) => [n, p, add(p, 1), add(p, 2)];
      const lama = hari(db.tglNCWS, db.tglPPNC), baru = hari(b.ncws, b.ppnc);
      need(!baru.slice(1).includes(b.ncws), 'Tanggal NCWS tidak boleh sama dengan hari PPNC.');
      db.rundown.forEach(r => { const i = lama.indexOf(r.tanggal); if (i >= 0) r.tanggal = baru[i]; });
      db.tglNCWS = b.ncws; db.tglPPNC = b.ppnc; save(); return { data: data() };
    },
    rdSave(b, me) {
      need(me.admin, 'Hanya Director atau Prodco');
      const x = b.item || {}, o = { id: x.id || ('r' + Date.now().toString(36)), tanggal: x.tanggal, mulai: x.mulai, selesai: x.selesai || '', acara: String(x.acara || '').trim(), pic: String(x.pic || '').trim(), note: String(x.note || '').trim() };
      need(/^\d{4}-\d{2}-\d{2}$/.test(o.tanggal || ''), 'Pilih hari acara.'); need(o.mulai && o.acara, 'Isi jam mulai dan nama acara.');
      const i = db.rundown.findIndex(r => r.id === o.id); if (i >= 0) db.rundown[i] = o; else db.rundown.push(o);
      save(); return { data: data() };
    },
    rdDel(b, me) { need(me.admin, 'Hanya Director atau Prodco'); db.rundown = db.rundown.filter(r => r.id !== b.id); save(); return { data: data() }; },
    videoList(b, me) {
      if (!db.videos) { db.videos = [{ id: 'f1', name: 'Highlight PPNC 14.mp4', size: 285e6, t: Date.now() - 36e5, by: 'Citra Purnomo' }]; save(); }
      return { hasil: db.videos.slice().sort((a, b) => b.t - a.t).slice(0, 1).map(v => Object.assign({ url: '#demo-download', preview: '#demo-download', poster: '' }, v)), canUpload: me.admin || me.tim === 'Creative' };
    },
    videoDel(b, me) { need(me.admin || me.tim === 'Creative', 'Hapus video hanya untuk tim Creative, Director atau Prodco.'); db.videos = (db.videos || []).filter(v => v.id !== b.id); save(); return { ok: true }; },
    driveInfo(b, me) { need(me.admin, 'Hanya Director atau Prodco'); return { quota: db.quota || (db.quota = { limit: 16106127360, usage: 15890000000, drive: 2100000000, trash: 1800000000 }) }; },
    driveEmptyTrash(b, me) { need(me.admin, 'Hanya Director atau Prodco'); const q = A.driveInfo(b, me).quota; q.usage -= q.trash; q.drive -= q.trash; q.trash = 0; save(); return { quota: q }; },
    videoUploadUrl(b, me) { need(me.admin || me.tim === 'Creative', 'Upload video hanya untuk tim Creative, Director atau Prodco.'); need(String(b.title || '').trim(), 'Isi judul videonya dulu.'); (db.videos = db.videos || []).push({ id: 'v' + Date.now().toString(36), name: b.title.trim() + '.mp4', size: b.size, t: Date.now(), by: me.nama }); save(); return { url: 'demo:', name: b.title }; }
  };

  const realFetch = window.fetch.bind(window);
  window.fetch = async (url, opt) => {
    if (url !== window.PPNC_API) return realFetch(url, opt);
    await new Promise(r => setTimeout(r, 180));
    let out;
    try {
      const b = JSON.parse((opt && opt.body) || '{}'), fn = A[b.action];
      if (!fn) throw new Error('Aksi tidak dikenal');
      const open = ['login', 'setPin', 'logout'].includes(b.action), me = meOf(db.as);
      if (!open && !me) out = { error: 'SESI'};
      else out = fn(b, me) || {};
    } catch (e) { out = { error: e.message }; }
    return new Response(JSON.stringify(out), { headers: { 'Content-Type': 'application/json' } });
  };

  // pita DEMO + pilih sudut pandang tim
  addEventListener('DOMContentLoaded', () => {
    const bar = document.createElement('div');
    bar.setAttribute('style', 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:25;display:flex;align-items:center;gap:8px;padding:6px 6px 6px 12px;border-radius:99px;background:#1b1b1b;color:#fff;font:600 12px system-ui;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:calc(100% - 24px)');
    const roles = [['Director', 'Director'], ['Prodco', 'Prodco'], ['Registration', 'Registration (SPV, WT)'], ['Registrasi TAB', 'Registrasi TAB (PT, MT, GET)'], ['Help Desk', 'Help Desk (Tamu)'], ['Usher', 'Usher (tanpa akses check-in)'], ['Creative', 'Creative']];
    bar.innerHTML = '<span style="color:#ff6b7a;font-weight:800;letter-spacing:.08em">DEMO</span><select aria-label="Lihat sebagai" style="min-height:30px;width:auto;padding:0 8px;border-radius:99px;border:0;font:600 12px system-ui;background:#fff;color:#141414">' +
      roles.map(r => { const c = db.crew.find(x => x.tim === r[0]); return c ? `<option value="${c.hid}"${c.hid === db.as ? ' selected' : ''}>Lihat sebagai ${r[1]}</option>` : ''; }).join('') + '</select>' +
      '<button type="button" style="min-height:30px;padding:0 10px;border-radius:99px;border:0;background:#333;color:#fff;font:600 12px system-ui">Reset</button>';
    bar.querySelector('select').addEventListener('change', e => { sessionStorage.setItem(ASK, e.target.value); localStorage.setItem('ppnc-demo-token', JSON.stringify('demo')); location.reload(); });
    bar.querySelector('button').addEventListener('click', () => { sessionStorage.removeItem(DBK); sessionStorage.removeItem(ASK); location.reload(); });
    setTimeout(() => document.body.appendChild(bar), 2300);
    document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href="#demo-download"]'); if (a) { e.preventDefault(); alert('Mode demo: di aplikasi asli tombol ini memutar atau mendownload video dari Google Drive.'); } }, true);
  });
})();
