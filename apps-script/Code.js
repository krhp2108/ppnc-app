/**
 * PPNC Indonesia · server Apps Script
 * Dipasang di project Apps Script milik Google Sheet "PPNC Indonesia" (Extensions > Apps Script).
 * Di-deploy sebagai Web App: Execute as "Me", Who has access "Anyone".
 * File ini dikirim otomatis lewat GitHub Actions (clasp), jangan diedit langsung di editor Apps Script.
 */

const PPNC_ADMIN_TEAMS = ['Prodco', 'Director'];
const PPNC_TEAMS = ['Prodco', 'Director', 'Security', 'Usher', 'Registration', 'Registrasi TAB', 'Multimedia', 'Help Desk', 'Creative'];
const PPNC_PIC_TEAMS = ['Security', 'Usher', 'Registration', 'Registrasi TAB'];
/* Registration (general) mengabsen SPV, WT; Registrasi TAB mengabsen GET, MT, PT; Help Desk mengabsen Tamu; Prodco & Director semua. */
const PPNC_REG_LV = { 'Registration': ['SPV', 'WT'], 'Registrasi TAB': ['GET', 'MT', 'PT'], 'Help Desk': ['TAMU'] };
const PPNC_UNDO_TEAMS = ['Director', 'Help Desk'];
const PPNC_LEVELS = ['PT', 'MT', 'GET', 'WT', 'SPV', 'TAMU'];
function ppncLvOf_(v) {
  const l = String(v == null ? '' : v).toUpperCase().trim();
  if (/^PT$|PRES/.test(l)) return 'PT'; if (/^MT$|MILL/.test(l)) return 'MT'; if (/^GE?T$|^G\.?E\.?T|GLOBAL/.test(l)) return 'GET';
  if (/^WT$|WORLD/.test(l)) return 'WT'; if (/^SPV$|SUPERV/.test(l)) return 'SPV'; return 'TAMU';
}
const PPNC_SESSION_DAYS = 30;
const PPNC_DIRECTOR = { hid: 'D2587237', nama: 'Kenny Robert', level: 'WT' };

const PPNC_TABLES = {
  peserta: { name: 'Peserta', keys: ['hid', 'nama', 'level', 'pt', 'kota', 'hadir', 'waktu', 'jam', 'oleh'], heads: ['ID Herbalife', 'Nama', 'Level', 'President Team', 'Kota', 'Hadir', 'Waktu (ms)', 'Jam Hadir', 'Petugas'], text: [1, 2, 3, 4, 5, 8, 9] },
  crew: { name: 'Crew', keys: ['hid', 'nama', 'tim', 'pic', 'hp', 'pinHash', 'salt'], heads: ['ID Herbalife', 'Nama', 'Tim', 'PIC', 'No HP', 'PIN Hash', 'Salt'], text: [1, 2, 3, 5, 6, 7] },
  rundown: { name: 'Rundown', keys: ['id', 'mulai', 'selesai', 'acara', 'pic', 'note', 'tanggal'], heads: ['ID', 'Mulai', 'Selesai', 'Acara', 'Pengisi / PIC', 'Catatan', 'Tanggal'], text: [1, 2, 3, 4, 5, 6, 7] },
  config: { name: 'Config', keys: ['key', 'value'], heads: ['Kunci', 'Nilai'], text: [1, 2] }
};

/* ---------- spreadsheet & tables ---------- */
let ppncSsMemo_ = null;
function ppncSS_() {
  if (ppncSsMemo_) return ppncSsMemo_;
  ppncSsMemo_ = SpreadsheetApp.getActiveSpreadsheet();
  if (!ppncSsMemo_) throw new Error('Script ini harus dipasang di Google Sheet PPNC (Extensions > Apps Script).');
  return ppncSsMemo_;
}
function ppncSheet_(t) {
  const def = PPNC_TABLES[t], ss = ppncSS_();
  let sh = ss.getSheetByName(def.name);
  if (!sh) {
    sh = ss.insertSheet(def.name);
    sh.getRange(1, 1, 1, def.heads.length).setValues([def.heads]).setFontWeight('bold');
    sh.setFrozenRows(1);
    def.text.forEach(c => sh.getRange(1, c, sh.getMaxRows(), 1).setNumberFormat('@'));
  }
  return sh;
}
function ppncRead_(t) {
  const def = PPNC_TABLES[t], sh = ppncSheet_(t), n = sh.getLastRow();
  if (n < 2) return { sh: sh, rows: [] };
  const vals = sh.getRange(2, 1, n - 1, def.keys.length).getValues();
  const rows = [];
  vals.forEach((r, i) => {
    if (r.every(v => v === '' || v === null)) return;
    const o = { _row: i + 2 };
    def.keys.forEach((k, j) => { o[k] = k === 'tanggal' && r[j] instanceof Date ? Utilities.formatDate(r[j], Session.getScriptTimeZone(), 'yyyy-MM-dd') : ppncCell_(r[j]); });
    rows.push(o);
  });
  return { sh: sh, rows: rows };
}
function ppncCell_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'HH:mm');
  return v;
}
function ppncRowVals_(t, o) { return PPNC_TABLES[t].keys.map(k => (o[k] === undefined || o[k] === null) ? '' : o[k]); }
function ppncWriteRow_(t, sh, row, o) { sh.getRange(row, 1, 1, PPNC_TABLES[t].keys.length).setValues([ppncRowVals_(t, o)]); }
function ppncAppend_(t, sh, o) { ppncWriteRow_(t, sh, Math.max(2, sh.getLastRow() + 1), o); }
function ppncWriteAll_(t, list) {
  const sh = ppncSheet_(t), w = PPNC_TABLES[t].keys.length, n = sh.getLastRow();
  if (n > 1) sh.getRange(2, 1, n - 1, w).clearContent();
  if (list.length) sh.getRange(2, 1, list.length, w).setValues(list.map(o => ppncRowVals_(t, o)));
}
const ppncKey_ = v => String(v == null ? '' : v).trim().toUpperCase();
const ppncBool_ = v => v === true || String(v).toUpperCase() === 'TRUE';
const ppncNm_ = v => String(v == null ? '' : v).trim().replace(/\s+/g, ' ').toLowerCase();
// Satu ID Herbalife bisa dipakai suami-istri: peserta dikenali dari ID + nama.
// k = "ID" untuk orang pertama, "ID#2" untuk orang kedua, dst. (urutan baris), dipakai kalau nama tidak dikirim.
function ppncPesFind_(rows, hid, nama, k) {
  hid = ppncKey_(hid);
  const list = rows.filter(r => ppncKey_(r.hid) === hid), n = ppncNm_(nama);
  const i = Math.max(0, (Number(String(k || '').split('#')[1]) || 1) - 1);
  if (!n) return list[i] || list[0] || null;
  if (list[i] && ppncNm_(list[i].nama) === n) return list[i];
  return list.find(r => ppncNm_(r.nama) === n) || null;
}
// baris peserta milik crew: yang namanya sama, atau satu-satunya baris dengan ID itu
function ppncCrewPes_(rows, c) {
  const p = ppncPesFind_(rows, c.hid, c.nama);
  if (p) return p;
  const list = rows.filter(r => ppncKey_(r.hid) === ppncKey_(c.hid));
  return list.length === 1 ? list[0] : (list[0] || null);
}

/* ---------- revision (devices poll it) ---------- */
function ppncRev_() { return Number(PropertiesService.getScriptProperties().getProperty('rev') || 1); }
function ppncBump_() { const r = ppncRev_() + 1; PropertiesService.getScriptProperties().setProperty('rev', String(r)); return r; }

/* ---------- sessions & auth ---------- */
function ppncHash_(pin, salt) {
  const b = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'ppnc|' + salt + '|' + pin, Utilities.Charset.UTF_8);
  return b.map(x => ((x + 256) % 256).toString(16).padStart(2, '0')).join('');
}
/* crew dikenali dari ID + nama; tanpa nama hanya cocok kalau ID itu milik satu crew saja */
function ppncCrewFind_(rows, hid, nama) {
  const list = rows.filter(r => ppncKey_(r.hid) === ppncKey_(hid));
  if (nama) { const n = ppncNm_(nama), c = list.find(r => ppncNm_(r.nama) === n); if (c) return c; }
  return list.length === 1 ? list[0] : null;
}
function ppncCrewMe_(hid, nama) {
  const rows = ppncRead_('crew').rows, c = ppncCrewFind_(rows, hid, nama) || (nama ? null : rows.find(r => ppncKey_(r.hid) === ppncKey_(hid)));
  if (!c) return null;
  const p = ppncCrewPes_(ppncRead_('peserta').rows, c);
  return { hid: ppncKey_(c.hid), nama: (p && p.nama) || c.nama || c.hid, cnama: String(c.nama || ''), tim: c.tim, pic: ppncBool_(c.pic), hp: String(c.hp || '') };
}
let ppncMe_ = null; // crew yang sedang memanggil server; menentukan isi lonceng dan pengaturan yang dikirim ke HP-nya
function ppncAuth_(token) {
  const p = PropertiesService.getScriptProperties(), raw = token && p.getProperty('t_' + token);
  if (!raw) throw new Error('SESI');
  const s = JSON.parse(raw);
  if (s.e < Date.now()) { p.deleteProperty('t_' + token); throw new Error('SESI'); }
  const me = ppncCrewMe_(s.h, s.n);
  if (!me) { p.deleteProperty('t_' + token); throw new Error('SESI'); }
  if (s.e - Date.now() < (PPNC_SESSION_DAYS - 1) * 864e5) { s.e = Date.now() + PPNC_SESSION_DAYS * 864e5; p.setProperty('t_' + token, JSON.stringify(s)); }
  me.admin = PPNC_ADMIN_TEAMS.indexOf(me.tim) >= 0;
  me.check = me.admin || !!PPNC_REG_LV[me.tim];
  me.lv = me.admin ? PPNC_LEVELS.slice() : (PPNC_REG_LV[me.tim] || []);
  me.undo = PPNC_UNDO_TEAMS.indexOf(me.tim) >= 0;
  me.peserta = me.admin || me.tim === 'Help Desk';
  ppncMe_ = me;
  return me;
}
function ppncNewSession_(hid, nama) {
  const token = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  PropertiesService.getScriptProperties().setProperty('t_' + token, JSON.stringify({ h: ppncKey_(hid), n: String(nama || ''), e: Date.now() + PPNC_SESSION_DAYS * 864e5 }));
  return token;
}
function ppncLimit_(hid) {
  const c = CacheService.getScriptCache(), k = 'fail_' + ppncKey_(hid), n = Number(c.get(k) || 0);
  if (n >= 5) throw new Error('Terlalu banyak percobaan. Coba lagi 10 menit lagi.');
  return () => c.put(k, String(n + 1), 600);
}
const ppncNeedAdmin_ = me => { if (!me.admin) throw new Error('Hanya Director atau Prodco'); };
const ppncNeedCheck_ = me => { if (!me.check) throw new Error('Hanya tim Registration, Registrasi TAB, Help Desk, Director atau Prodco'); };
/** Check-in dibuka saat registrasi / open gate hari itu dimulai (dari Rundown); tanpa itu, saat acara pertama selain briefing crew. Tanpa rundown hari itu: tertutup.
 *  Config checkinHari (yyyy-MM-dd): check-in hanya di tanggal itu, sesudahnya ditutup. Config checkinManual = tanggal hari ini: dibuka Director/Prodco (ckManual).
 *  Config telatJam ('yyyy-MM-dd HH:mm'): registrasi diperpanjang, telat dihitung setelah jam itu (regExt). */
function ppncCkOpen_() {
  const tz = Session.getScriptTimeZone(), now = new Date(), ymd = Utilities.formatDate(now, tz, 'yyyy-MM-dd'), hh = Utilities.formatDate(now, tz, 'HH:mm');
  const cfg = ppncCfg_(), hari = cfg.checkinHari || '';
  if (cfg.checkinManual === ymd) return { open: true };
  if (ppncMode_(cfg) === 'NCWS') return { open: false, msg: 'Mode NCWS tidak memakai check-in.' };
  if (hari && ymd > hari) return { open: false, msg: 'Sesi check-in sudah ditutup. Hanya Director yang bisa membukanya lagi.' };
  const rows = ppncRead_('rundown').rows.filter(r => /^\d{1,2}:\d{2}/.test(String(r.mulai)));
  const at = day => { const it = rows.filter(r => !r.tanggal || String(r.tanggal) === day).sort((a, b) => ppncHm_(a.mulai) - ppncHm_(b.mulai)); if (!it.length) return null; const g = it.find(r => /regist|open gate/i.test(String(r.acara))) || it.find(r => !/briefing|prepar/i.test(String(r.acara))) || it[0]; return String(g.mulai).slice(0, 5); };
  if (hari && ymd < hari) return { open: false, msg: 'Check-in belum dibuka. Dibuka ' + hari.split('-').reverse().join('/') + (at(hari) ? ' pukul ' + at(hari) : '') + ' sesuai Rundown.' };
  const t = at(ymd);
  if (t !== null && ppncHm_(hh) >= ppncHm_(t)) {
    const end = ppncCkEnd_(cfg, ymd);
    if (end && ppncHm_(hh) >= ppncHm_(end)) return { open: false, msg: 'Sesi check-in ditutup pukul ' + end + ' sesuai Rundown. Hanya Director atau Prodco yang bisa memperpanjangnya.' };
    return { open: true };
  }
  if (t !== null) return { open: false, msg: 'Check-in belum dibuka. Dibuka hari ini pukul ' + t + ' sesuai Rundown.' };
  const next = rows.map(r => String(r.tanggal)).filter(d => d > ymd).sort()[0];
  return { open: false, msg: next ? 'Check-in belum dibuka. Dibuka ' + next.split('-').reverse().join('/') + ' pukul ' + at(next) + ' sesuai Rundown.' : 'Check-in belum dibuka. Belum ada Rundown untuk hari ini.' };
}
/** Jam tutup check-in hari itu: batas registrasi yang sudah diperpanjang (telatJam), atau selesainya acara registrasi / open gate di Rundown. Tanpa acara itu: tidak ditutup otomatis. */
function ppncCkEnd_(cfg, ymd) {
  const tj = String(cfg.telatJam || '');
  if (tj.slice(0, 10) === ymd) return tj.slice(11, 16);
  const gate = ppncRead_('rundown').rows.some(r => ppncHm_(r.mulai) !== null && (!r.tanggal || String(r.tanggal) === ymd) && /regist|open gate/i.test(String(r.acara)));
  return gate ? ppncTelatBase_(ymd) : '';
}
const ppncNeedLv_ = (me, p) => { if (me.lv.indexOf(ppncLvOf_(p.level)) < 0) throw new Error(({ 'Registrasi TAB': 'Registrasi TAB hanya mengabsen PT, MT, dan GET.', 'Help Desk': 'Help Desk hanya mengabsen Tamu.' })[me.tim] || 'Registration hanya mengabsen SPV dan WT. PT, MT, GET diabsen Registrasi TAB; Tamu oleh Help Desk.'); };
const ppncNeedPeserta_ = me => { if (!me.peserta) throw new Error('Hanya tim Help Desk, Director atau Prodco'); };
function ppncLock_(fn) {
  const l = LockService.getScriptLock(); l.waitLock(20000);
  try { return fn(); } finally { l.releaseLock(); }
}

/** Sheet baru (tab Crew masih kosong): daftarkan Director otomatis, sama seperti setup(). */
function ppncEnsureDirector_() {
  if (ppncRead_('crew').rows.length) return;
  ppncLock_(() => {
    const ct = ppncRead_('crew');
    if (ct.rows.length) return;
    ppncAppend_('crew', ct.sh, { hid: PPNC_DIRECTOR.hid, nama: PPNC_DIRECTOR.nama, tim: 'Director', pic: true, hp: '', pinHash: '', salt: '' });
    const pt = ppncRead_('peserta');
    if (!pt.rows.some(r => ppncKey_(r.hid) === PPNC_DIRECTOR.hid)) ppncAppend_('peserta', pt.sh, { hid: PPNC_DIRECTOR.hid, nama: PPNC_DIRECTOR.nama, level: PPNC_DIRECTOR.level, pt: '', kota: '', hadir: false, waktu: '', jam: '', oleh: '' });
    ['rundown', 'config'].forEach(ppncSheet_);
    ppncBump_();
  });
}

/* ---------- data out ---------- */
function ppncCfg_() {
  const cfg = {};
  ppncRead_('config').rows.forEach(r => { cfg[r.key] = String(r.value); });
  return cfg;
}
function ppncCfgSet_(key, value) {
  const t = ppncRead_('config'), r = t.rows.find(x => x.key === key);
  if (r) ppncWriteRow_('config', t.sh, r._row, { key: key, value: value }); else ppncAppend_('config', t.sh, { key: key, value: value });
}
/* Rekap kehadiran per level PPNC terakhir (Config rekap): disimpan sebelum check-in direset atau data peserta diganti,
   supaya Beranda tetap menampilkannya sampai PPNC berikutnya. Kurang dari 20 yang hadir dianggap uji coba, tidak menimpa rekap. */
const PPNC_REKAP_MIN = 20;
function ppncRekapSave_(rows) {
  const lv = {}; let n = 0, t = 0;
  rows.forEach(r => {
    const k = String(r.level || '').trim().toUpperCase() || 'TAMU', x = lv[k] = lv[k] || [0, 0]; x[1]++;
    if (ppncBool_(r.hadir)) { x[0]++; n++; t = Math.max(t, Number(r.waktu) || 0); }
  });
  if (n >= PPNC_REKAP_MIN) ppncCfgSet_('rekap', JSON.stringify({ t: t, lv: lv }));
}
function ppncRekap_(cfg) { try { return JSON.parse(cfg.rekap || 'null'); } catch (e) { return null; } }
/* Hari acara: rundown dipakai ulang di tiap acara, jadi tiap hari punya nama tetap dan tanggalnya diatur Director/Prodco (hariSet).
   Kolom Tanggal di tab Rundown tetap tanggal asli: pengingat, check-in, dan tanda telat bergantung padanya.
   Config mode = NCWS / PPNC: rundown mana yang tampil di semua HP crew. */
function ppncAddDay_(ymd, n) { const d = new Date(ymd + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function ppncHari_(cfg) {
  const p = cfg.tglPPNC || '2026-12-14';
  return [{ n: 'NCWS', mode: 'NCWS', tgl: cfg.tglNCWS || '2026-12-13' }].concat([0, 1, 2].map(i => ({ n: 'PPNC Day ' + (i + 1), mode: 'PPNC', tgl: ppncAddDay_(p, i) })));
}
const ppncMode_ = cfg => cfg.mode === 'NCWS' ? 'NCWS' : 'PPNC';
/** Baris rundown milik mode yang sedang aktif; tanggal di luar hari acara tetap ikut supaya tidak hilang diam-diam. */
function ppncInMode_(cfg, tanggal) { const h = ppncHari_(cfg).find(x => x.tgl === String(tanggal)); return !h || h.mode === ppncMode_(cfg); }
/** Jam batas telat dari Rundown (sama dengan startOf() di web): selesainya registrasi / open gate; tanpa itu acara pertama selain briefing crew. */
function ppncTelatBase_(day) {
  const it = ppncRead_('rundown').rows.filter(r => ppncHm_(r.mulai) !== null && (!r.tanggal || String(r.tanggal) === day)).sort((a, b) => ppncHm_(a.mulai) - ppncHm_(b.mulai));
  if (!it.length) return '';
  const i = it.findIndex(r => /regist|open gate/i.test(String(r.acara)));
  if (i < 0) return String((it.find(r => !/briefing|prepar/i.test(String(r.acara))) || it[0]).mulai).slice(0, 5);
  return String(it[i].selesai || (it[i + 1] && it[i + 1].mulai) || it[i].mulai).slice(0, 5);
}
function ppncData_() {
  const cfg = ppncCfg_();
  return {
    rev: ppncRev_(),
    peserta: ppncRead_('peserta').rows.map(r => ({ hid: ppncKey_(r.hid), nama: String(r.nama), level: String(r.level), pt: String(r.pt), kota: String(r.kota), hadir: ppncBool_(r.hadir), waktu: Number(r.waktu) || 0, oleh: String(r.oleh) })),
    crew: ppncRead_('crew').rows.map(r => ({ hid: ppncKey_(r.hid), nama: String(r.nama), tim: String(r.tim), pic: ppncBool_(r.pic), hp: String(r.hp), hasPin: !!r.pinHash })),
    rundown: ppncRead_('rundown').rows.map(r => ({ id: String(r.id), mulai: String(r.mulai), selesai: String(r.selesai), acara: String(r.acara), pic: String(r.pic), note: String(r.note), tanggal: String(r.tanggal || '') })),
    cfg: { mulai: cfg.mulai || '', checkinHari: cfg.checkinHari || '', checkinManual: cfg.checkinManual || '', telatJam: cfg.telatJam || '', mode: ppncMode_(cfg), tglNCWS: ppncHari_(cfg)[0].tgl, tglPPNC: ppncHari_(cfg)[1].tgl, libur: ppncLibur_(cfg), rem: ppncNotif_(cfg).sys.rem.on, rekap: ppncRekap_(cfg) },
    kabar: ppncKabarFor_(cfg, ppncMe_),
    notif: ppncMe_ && ppncMe_.admin ? ppncNotif_(cfg) : null
  };
}

/* ---------- actions ---------- */
const PPNC_ACTIONS = {
  ping() { return { ok: true, app: 'PPNC Indonesia' }; },

  login(b) {
    const hid = ppncKey_(b.hid), pin = String(b.pin || '');
    const fail = ppncLimit_(hid);
    ppncEnsureDirector_();
    const rows = ppncRead_('crew').rows, list = rows.filter(r => ppncKey_(r.hid) === hid);
    if (!list.length) { fail(); Utilities.sleep(600); throw new Error('ID ini belum terdaftar sebagai crew. Hubungi Director atau Prodco.'); }
    const c = ppncCrewFind_(rows, hid, b.nama);
    if (!c) return { pick: list.map(r => String(r.nama)) }; // ID dipakai dua crew: pilih nama dulu
    if (!c.pinHash) return { needPin: true, nama: String(c.nama) };
    if (ppncHash_(pin, c.salt) !== c.pinHash) { fail(); Utilities.sleep(600); throw new Error('PIN salah.'); }
    return { token: ppncNewSession_(hid, c.nama) };
  },

  setPin(b) {
    const hid = ppncKey_(b.hid), pin = String(b.pin || '');
    if (!/^\d{4,6}$/.test(pin)) throw new Error('PIN harus 4–6 angka.');
    return ppncLock_(() => {
      const t = ppncRead_('crew'), c = ppncCrewFind_(t.rows, hid, b.nama);
      if (!c) throw new Error('ID ini belum terdaftar sebagai crew.');
      if (c.pinHash) throw new Error('PIN sudah dibuat. Masuk dengan PIN-mu, atau minta Director/Prodco mereset.');
      c.salt = Utilities.getUuid(); c.pinHash = ppncHash_(pin, c.salt);
      ppncWriteRow_('crew', t.sh, c._row, c);
      return { token: ppncNewSession_(hid, c.nama) };
    });
  },

  /** Crew mengganti PIN-nya sendiri dari Pengaturan; PIN lama wajib benar. */
  pinGanti(b) {
    const me = ppncAuth_(b.token), pin = String(b.pin || ''), fail = ppncLimit_(me.hid);
    if (!/^\d{4,6}$/.test(pin)) throw new Error('PIN baru harus 4–6 angka.');
    return ppncLock_(() => {
      const t = ppncRead_('crew'), c = ppncCrewFind_(t.rows, me.hid, me.cnama);
      if (!c) throw new Error('Crew tidak ditemukan, muat ulang aplikasi.');
      if (ppncHash_(String(b.old || ''), c.salt) !== c.pinHash) { fail(); Utilities.sleep(600); throw new Error('PIN sekarang salah.'); }
      c.salt = Utilities.getUuid(); c.pinHash = ppncHash_(pin, c.salt);
      ppncWriteRow_('crew', t.sh, c._row, c);
      return { ok: true };
    });
  },

  logout(b) { if (b.token) PropertiesService.getScriptProperties().deleteProperty('t_' + b.token); return { ok: true }; },

  boot(b) { const me = ppncAuth_(b.token); return { me: me, data: ppncData_(), push: ppncPushCfg_() }; },

  sync(b) {
    const me = ppncAuth_(b.token);
    try { ppncRdSig_(false); } catch (e) { /* cek perubahan langsung di Sheet tidak boleh menggagalkan sync */ }
    const rev = ppncRev_();
    if (Number(b.rev) === rev) return { same: true, rev: rev, me: me };
    return { me: me, data: ppncData_() };
  },

  checkin(b) {
    const me = ppncAuth_(b.token); ppncNeedCheck_(me);
    const ck = ppncCkOpen_(); if (!ck.open) throw new Error(ck.msg);
    return ppncLock_(() => {
      const t = ppncRead_('peserta'), p = ppncPesFind_(t.rows, b.hid, b.nama, b.k);
      if (!p) throw new Error('Peserta tidak ditemukan. Muat ulang aplikasi lalu coba lagi.');
      ppncNeedLv_(me, p);
      if (!ppncBool_(p.hadir)) {
        const now = new Date();
        p.hadir = true; p.waktu = now.getTime(); p.jam = Utilities.formatDate(now, Session.getScriptTimeZone(), 'HH:mm:ss'); p.oleh = me.nama;
        ppncWriteRow_('peserta', t.sh, p._row, p); ppncBump_();
      }
      return { ok: true, hid: ppncKey_(p.hid), nama: String(p.nama), waktu: Number(p.waktu) || 0, oleh: String(p.oleh || '') };
    });
  },

  undo(b) {
    const me = ppncAuth_(b.token); if (!me.undo) throw new Error('Pembatalan hadir hanya oleh Director atau Help Desk.');
    return ppncLock_(() => {
      const t = ppncRead_('peserta'), p = ppncPesFind_(t.rows, b.hid, b.nama, b.k);
      if (!p) throw new Error('Peserta tidak ditemukan. Muat ulang aplikasi lalu coba lagi.');
      p.hadir = false; p.waktu = ''; p.jam = ''; p.oleh = '';
      ppncWriteRow_('peserta', t.sh, p._row, p); ppncBump_();
      return { data: ppncData_() };
    });
  },

  pesertaSave(b) {
    const me = ppncAuth_(b.token); ppncNeedPeserta_(me);
    const x = b.peserta || {}, hid = ppncKey_(x.hid), old = ppncKey_(b.oldHid || ''), nama = String(x.nama || '').trim(), level = String(x.level || '').toUpperCase();
    if (!/^[A-Z0-9]{3,20}$/.test(hid)) throw new Error('ID Herbalife tidak valid.');
    if (!nama) throw new Error('Isi nama.');
    if (PPNC_LEVELS.indexOf(level) < 0) throw new Error('Pilih level.');
    if (!String(x.pt || '').trim()) throw new Error('Isi Upline Presidents Team.');
    return ppncLock_(() => {
      const t = ppncRead_('peserta'), prev = old ? ppncPesFind_(t.rows, old, b.oldNama, b.oldK) : null;
      if (old && !prev) throw new Error('Peserta tidak ditemukan, muat ulang aplikasi.');
      // ID boleh sama (suami-istri), tapi ID + nama yang sama berarti orang yang sama
      if (t.rows.some(r => r !== prev && ppncKey_(r.hid) === hid && ppncNm_(r.nama) === ppncNm_(nama))) throw new Error(nama + ' dengan ID ' + hid + ' sudah terdaftar di PPNC.');
      const ct = ppncRead_('crew'), cr = prev ? ct.rows.find(c => ppncKey_(c.hid) === old && ppncCrewPes_(t.rows, c) === prev) : null;
      if (cr && hid !== old) throw new Error('Peserta ini crew: ubah ID-nya lewat menu Crew.');
      const o = { hid: hid, nama: nama, level: level, pt: String(x.pt || '').trim(), kota: prev ? prev.kota : '' };
      if (cr && cr.nama !== nama) { cr.nama = nama; ppncWriteRow_('crew', ct.sh, cr._row, cr); }
      if (prev) ppncWriteRow_('peserta', t.sh, prev._row, Object.assign(prev, o));
      else ppncAppend_('peserta', t.sh, Object.assign(o, { hadir: false, waktu: '', jam: '', oleh: '' }));
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  crewSave(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const x = b.crew || {}, hid = ppncKey_(x.hid), old = ppncKey_(b.oldHid || ''), nama = String(x.nama || '').trim(), level = String(x.level || '').toUpperCase();
    if (!/^[A-Z0-9]{3,20}$/.test(hid)) throw new Error('ID Herbalife tidak valid.');
    if (!nama) throw new Error('Isi nama.');
    if (PPNC_LEVELS.indexOf(level) < 0) throw new Error('Pilih level.');
    if (PPNC_TEAMS.indexOf(x.tim) < 0) throw new Error('Tim tidak valid.');
    const pic = PPNC_ADMIN_TEAMS.indexOf(x.tim) >= 0 ? true : (PPNC_PIC_TEAMS.indexOf(x.tim) >= 0 ? !!x.pic : false);
    return ppncLock_(() => {
      const ct = ppncRead_('crew');
      const prev = old ? ppncCrewFind_(ct.rows, old, b.oldNama) : null;
      if (old && !prev) throw new Error('Crew tidak ditemukan, muat ulang aplikasi.');
      // satu ID boleh dua crew (suami-istri), tapi ID + nama yang sama = orang yang sama
      if (ct.rows.some(r => r !== prev && ppncKey_(r.hid) === hid && ppncNm_(r.nama) === ppncNm_(nama))) throw new Error(nama + ' dengan ID ' + hid + ' sudah terdaftar sebagai crew.');
      if (prev && old === me.hid && ppncNm_(prev.nama) === ppncNm_(me.cnama) && PPNC_ADMIN_TEAMS.indexOf(x.tim) < 0) throw new Error('Kamu tidak bisa menurunkan aksesmu sendiri.');
      // peserta: crew selalu ada di data peserta
      const pt = ppncRead_('peserta');
      let p = ppncPesFind_(pt.rows, hid, nama);
      if (!p && prev && hid === old) p = ppncCrewPes_(pt.rows, prev);
      if (!p && !ct.rows.some(r => r !== prev && ppncKey_(r.hid) === hid)) { const same = pt.rows.filter(r => ppncKey_(r.hid) === hid); if (same.length === 1) p = same[0]; }
      if (p) { if (p.nama !== nama || String(p.level).toUpperCase() !== level) { p.nama = nama; p.level = level; ppncWriteRow_('peserta', pt.sh, p._row, p); } }
      else ppncAppend_('peserta', pt.sh, { hid: hid, nama: nama, level: level, pt: '', kota: '', hadir: false, waktu: '', jam: '', oleh: '' });
      const keepPin = prev && hid === old && !x.resetPin;
      const row = { hid: hid, nama: nama, tim: x.tim, pic: pic, hp: String(x.hp || '').trim(), pinHash: keepPin ? prev.pinHash : '', salt: keepPin ? prev.salt : '' };
      if (prev && hid === old) ppncWriteRow_('crew', ct.sh, prev._row, row);
      else { if (prev) ct.sh.deleteRow(prev._row); ppncAppend_('crew', ct.sh, row); }
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  crewDel(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const hid = ppncKey_(b.hid);
    if (hid === me.hid && (!b.nama || ppncNm_(b.nama) === ppncNm_(me.cnama))) throw new Error('Tidak bisa menghapus dirimu sendiri.');
    return ppncLock_(() => {
      const t = ppncRead_('crew'), c = ppncCrewFind_(t.rows, hid, b.nama);
      if (c) { t.sh.deleteRow(c._row); ppncBump_(); }
      return { data: ppncData_() };
    });
  },

  importPeserta(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const rows = (Array.isArray(b.rows) ? b.rows : []).map(r => ({ hid: ppncKey_(r.hid), nama: String(r.nama || '').trim(), level: String(r.level || '').trim().toUpperCase(), pt: String(r.pt || '').trim(), kota: String(r.kota || '').trim() })).filter(r => r.hid && r.nama);
    if (!rows.length) throw new Error('Tidak ada baris yang bisa diimpor.');
    return ppncLock_(() => {
      // satu orang = ID + nama, jadi suami-istri dengan ID yang sama tersimpan dua-duanya
      const cur = ppncRead_('peserta').rows, byId = {}, kOf = r => ppncKey_(r.hid) + '|' + ppncNm_(r.nama);
      if (!b.replace) cur.forEach(r => { byId[kOf(r)] = r; });
      else { ppncRekapSave_(cur); // crew tetap ada di data peserta saat data lama dihapus
        ppncRead_('crew').rows.forEach(c => { const p = ppncCrewPes_(cur, c); if (p) byId[kOf(p)] = Object.assign({}, p, { hadir: false, waktu: '', jam: '', oleh: '' }); });
      }
      const cnt = {}; rows.forEach(r => { cnt[r.hid] = (cnt[r.hid] || 0) + 1; });
      rows.forEach(r => {
        const kk = kOf(r); let o = byId[kk];
        if (!o && cnt[r.hid] === 1) { // ejaan nama berubah: tetap orang yang sama kalau ID-nya cuma dipakai satu orang
          const ex = Object.keys(byId).filter(x => x.split('|')[0] === r.hid);
          if (ex.length === 1) { o = byId[ex[0]]; delete byId[ex[0]]; }
        }
        byId[kk] = o ? Object.assign({}, o, { nama: r.nama, level: r.level || o.level, pt: r.pt || o.pt, kota: r.kota || o.kota }) : Object.assign({ hadir: false, waktu: '', jam: '', oleh: '' }, r);
      });
      ppncWriteAll_('peserta', Object.keys(byId).map(k => byId[k]));
      ppncBump_();
      return { n: rows.length, data: ppncData_() };
    });
  },

  resetPeserta(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    return ppncLock_(() => { // crew tetap ada di data peserta
      const cur = ppncRead_('peserta').rows, keep = new Set(); ppncRekapSave_(cur);
      ppncRead_('crew').rows.forEach(c => { const p = ppncCrewPes_(cur, c); if (p) keep.add(p); });
      ppncWriteAll_('peserta', cur.filter(r => keep.has(r)).map(r => Object.assign(r, { hadir: false, waktu: '', jam: '', oleh: '' })));
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  resetCheckin(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    return ppncLock_(() => {
      const cur = ppncRead_('peserta').rows; ppncRekapSave_(cur);
      ppncWriteAll_('peserta', cur.map(r => Object.assign(r, { hadir: false, waktu: '', jam: '', oleh: '' })));
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  cfgSet(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const mulai = String(b.mulai || '');
    if (mulai && !/^\d{2}:\d{2}$/.test(mulai)) throw new Error('Jam tidak valid.');
    return ppncLock_(() => {
      ppncCfgSet_('mulai', mulai);
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  /** Director/Prodco mengganti mode acara: menentukan rundown yang tampil di semua HP crew. */
  modeSet(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    if (['NCWS', 'PPNC'].indexOf(b.mode) < 0) throw new Error('Mode tidak valid.');
    return ppncLock_(() => {
      ppncCfgSet_('mode', b.mode);
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  /** Director/Prodco mengatur tanggal NCWS dan PPNC Day 1 (Day 2 dan 3 mengikuti). Semua acara rundown ikut pindah, check-in pindah ke Day 1. */
  hariSet(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const ncws = String(b.ncws || ''), ppnc = String(b.ppnc || ''), ok = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(new Date(v + 'T00:00:00Z'));
    if (!ok(ncws) || !ok(ppnc)) throw new Error('Isi kedua tanggal.');
    const baru = ppncHari_({ tglNCWS: ncws, tglPPNC: ppnc });
    if (baru.slice(1).some(h => h.tgl === ncws)) throw new Error('Tanggal NCWS tidak boleh sama dengan hari PPNC.');
    return ppncLock_(() => {
      const map = {}; ppncHari_(ppncCfg_()).forEach((h, i) => { map[h.tgl] = baru[i].tgl; });
      const t = ppncRead_('rundown'), n = t.sh.getLastRow();
      if (n > 1) {
        const col = Array.from({ length: n - 1 }, () => ['']);
        t.rows.forEach(r => { const d = String(r.tanggal || ''); col[r._row - 2][0] = map[d] || d; });
        t.sh.getRange(2, 7, n - 1, 1).setNumberFormat('@').setValues(col);
      }
      ppncCfgSet_('tglNCWS', ncws); ppncCfgSet_('tglPPNC', ppnc); ppncCfgSet_('checkinHari', ppnc);
      ppncBump_(); ppncRdSig_(true);
      return { data: ppncData_() };
    });
  },

  /** Director/Prodco membuka (open: true) sesi check-in untuk hari ini saja, atau menutupnya lagi. */
  ckManual(b) {
    const me = ppncAuth_(b.token);
    if (!me.admin) throw new Error('Hanya Director atau Prodco yang bisa membuka atau menutup sesi check-in.');
    return ppncLock_(() => {
      ppncCfgSet_('checkinManual', b.open ? Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd') : '');
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  /** Director/Prodco memperpanjang registrasi hari ini 15 menit (dari batas sekarang atau dari jam sekarang, mana yang lebih akhir), atau reset ke Rundown. */
  regExt(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const tz = Session.getScriptTimeZone(), now = new Date(), ymd = Utilities.formatDate(now, tz, 'yyyy-MM-dd'), hh = Utilities.formatDate(now, tz, 'HH:mm');
    return ppncLock_(() => {
      if (b.reset) ppncCfgSet_('telatJam', '');
      else {
        const tj = String(ppncCfg_().telatJam || ''), cur = tj.slice(0, 10) === ymd ? tj.slice(11, 16) : ppncTelatBase_(ymd);
        const m = Math.min(Math.max(ppncHm_(cur) || 0, ppncHm_(hh)) + 15, 23 * 60 + 59), p = n => String(n).padStart(2, '0');
        ppncCfgSet_('telatJam', ymd + ' ' + p(Math.floor(m / 60)) + ':' + p(m % 60));
      }
      ppncBump_();
      return { data: ppncData_() };
    });
  },

  rdSave(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const x = b.item || {}, hm = /^\d{2}:\d{2}$/;
    const o = { id: String(x.id || ('r' + Date.now().toString(36))), mulai: String(x.mulai || ''), selesai: String(x.selesai || ''), acara: String(x.acara || '').trim(), pic: String(x.pic || '').trim(), note: String(x.note || '').trim(), tanggal: String(x.tanggal || '') };
    if (!/^\d{4}-\d{2}-\d{2}$/.test(o.tanggal)) throw new Error('Pilih hari acara.');
    if (!hm.test(o.mulai) || !o.acara) throw new Error('Isi jam mulai dan nama acara.');
    if (o.selesai && (!hm.test(o.selesai) || o.selesai <= o.mulai)) throw new Error('Jam selesai harus setelah jam mulai.');
    const res = ppncLock_(() => {
      const t = ppncRead_('rundown'), r = t.rows.find(y => String(y.id) === o.id), old = r ? Object.assign({}, r) : null;
      // kolom Tanggal ditambahkan belakangan: pastikan judul ada dan isinya teks (bukan tanggal otomatis Sheets)
      if (!t.sh.getRange(1, 7).getValue()) t.sh.getRange(1, 7).setValue('Tanggal').setFontWeight('bold');
      t.sh.getRange(1, 7, t.sh.getMaxRows(), 1).setNumberFormat('@');
      if (r) ppncWriteRow_('rundown', t.sh, r._row, o); else ppncAppend_('rundown', t.sh, o);
      const moved = old ? ppncRdShift_(t.rows, old, o) : [];
      moved.forEach(m => ppncWriteRow_('rundown', t.sh, m._row, m));
      ppncBump_(); ppncRdSig_(true);
      return { data: ppncData_(), old: old, moved: moved.length };
    });
    ppncRdNotify_(me, res.old ? 'edit' : 'add', o, res.old, res.moved);
    return { data: res.data, moved: res.moved };
  },

  rdDel(b) {
    const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
    const res = ppncLock_(() => {
      const t = ppncRead_('rundown'), r = t.rows.find(y => String(y.id) === String(b.id));
      if (r) { t.sh.deleteRow(r._row); ppncBump_(); }
      return { data: ppncData_(), old: r || null };
    });
    if (res.old) ppncRdNotify_(me, 'del', res.old, null);
    return { data: res.data };
  }
};


/* ---------- video final: tim Creative upload dari HP ke Google Drive "PPNC Video/Hasil", semua crew menonton dan download ---------- */
const PPNC_VIDEO_ROOT = 'PPNC Video';
const PPNC_ORIGINS = ['https://krhp2108.github.io', 'http://localhost:8787'];
function ppncFolder_(name, parent) {
  const it = parent ? parent.getFoldersByName(name) : DriveApp.getFoldersByName(name);
  return it.hasNext() ? it.next() : (parent ? parent.createFolder(name) : DriveApp.createFolder(name));
}
function ppncVideoFolders_() {
  const p = PropertiesService.getScriptProperties(), ids = JSON.parse(p.getProperty('video_folders') || 'null');
  if (ids) { try { return { root: DriveApp.getFolderById(ids.root), mentah: DriveApp.getFolderById(ids.mentah), hasil: DriveApp.getFolderById(ids.hasil) }; } catch (e) { /* dibuat ulang */ } }
  const root = ppncFolder_(PPNC_VIDEO_ROOT), mentah = ppncFolder_('Mentah', root), hasil = ppncFolder_('Hasil', root);
  p.setProperty('video_folders', JSON.stringify({ root: root.getId(), mentah: mentah.getId(), hasil: hasil.getId() }));
  return { root: root, mentah: mentah, hasil: hasil };
}
const ppncCanUpload_ = me => me.admin || me.tim === 'Creative';
function ppncFiles_(folder, max) {
  const out = [], it = folder.getFiles();
  while (it.hasNext() && out.length < 500) {
    const f = it.next(), mt = f.getMimeType();
    if (!/^video\//.test(mt)) continue;
    out.push({ f: f, id: f.getId(), name: f.getName(), size: f.getSize(), t: f.getDateCreated().getTime(), by: String(f.getDescription() || '').replace(/^Diunggah oleh /, '') });
  }
  out.sort((a, b) => b.t - a.t);
  return out.slice(0, max || 500);
}
PPNC_ACTIONS.videoList = function (b) {
  const me = ppncAuth_(b.token), d = ppncVideoFolders_();
  // url = file asli langsung, tanpa halaman peringatan ukuran dari Drive
  // hanya video terbaru yang tampil; video lama tetap tersimpan di folder Hasil
  const hasil = ppncFiles_(d.hasil, 1).map(x => {
    try { if (x.f.getSharingAccess() !== DriveApp.Access.ANYONE_WITH_LINK) x.f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* abaikan */ }
    return { id: x.id, name: x.name, size: x.size, t: x.t, by: x.by.replace(/\s*\(.*$/, ''), url: 'https://drive.usercontent.google.com/download?id=' + x.id + '&export=download&confirm=t', poster: 'https://drive.google.com/thumbnail?id=' + x.id + '&sz=w1440', preview: 'https://drive.google.com/file/d/' + x.id + '/preview' };
  });
  if (me.admin) { try { ppncPurgeTrash_(d); } catch (e) { /* tidak menghalangi daftar video */ } }
  return { hasil: hasil, canUpload: ppncCanUpload_(me) };
};
PPNC_ACTIONS.videoDel = function (b) {
  const me = ppncAuth_(b.token); if (!ppncCanUpload_(me)) throw new Error('Hapus video hanya untuk tim Creative, Director atau Prodco.');
  // hanya file di folder Hasil yang bisa dihapus lewat aplikasi
  const x = ppncFiles_(ppncVideoFolders_().hasil).find(v => v.id === String(b.id));
  if (!x) throw new Error('Video tidak ditemukan.');
  x.f.setTrashed(true);
  return { ok: true };
};
/* ---------- penyimpanan Google: file PPNC di Sampah dihapus permanen otomatis; Sampah lain hanya lewat tombol admin ---------- */
function ppncPpncFolderIds_(d) {
  const ids = [d.root.getId(), d.mentah.getId(), d.hasil.getId()], r = d.root.getFoldersByName('Referensi');
  if (r.hasNext()) ids.push(r.next().getId());
  return ids;
}
function ppncPurgeTrash_(d) {
  const c = CacheService.getScriptCache();
  if (c.get('purge')) return 0;
  c.put('purge', '1', 1800);
  const q = 'trashed = true and (' + ppncPpncFolderIds_(d).map(id => "'" + id + "' in parents").join(' or ') + ')';
  let n = 0, page;
  do {
    const r = Drive.Files.list({ q: q, fields: 'nextPageToken, files(id)', pageSize: 100, pageToken: page });
    (r.files || []).forEach(f => { try { Drive.Files.remove(f.id); n++; } catch (e) { /* lewati */ } });
    page = r.nextPageToken;
  } while (page && n < 500);
  return n;
}
function ppncQuota_() {
  const q = Drive.About.get({ fields: 'storageQuota' }).storageQuota || {}, num = v => Number(v || 0);
  return { limit: num(q.limit), usage: num(q.usage), drive: num(q.usageInDrive), trash: num(q.usageInDriveTrash) };
}
PPNC_ACTIONS.driveInfo = function (b) {
  const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
  try { CacheService.getScriptCache().remove('purge'); ppncPurgeTrash_(ppncVideoFolders_()); } catch (e) { /* tetap tampilkan kuota */ }
  // permintaan pemilik 10 Des 2026: kosongkan seluruh Sampah Drive SEKALI tanpa menekan tombol
  const sp = PropertiesService.getScriptProperties();
  if (!sp.getProperty('trash_emptied_once')) { try { Drive.Files.emptyTrash(); sp.setProperty('trash_emptied_once', new Date().toISOString()); } catch (e) { /* coba lagi lain kali */ } }
  return { quota: ppncQuota_() };
};
PPNC_ACTIONS.driveEmptyTrash = function (b) {
  const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
  Drive.Files.emptyTrash();
  return { quota: ppncQuota_() };
};
PPNC_ACTIONS.videoUploadUrl = function (b) {
  const me = ppncAuth_(b.token);
  if (!ppncCanUpload_(me)) throw new Error('Upload video hanya untuk tim Creative, Director atau Prodco.');
  const size = Number(b.size), mime = String(b.mime || 'video/mp4'), origin = String(b.origin || '');
  if (!(size > 0)) throw new Error('Ukuran file tidak valid.');
  if (size > 5 * 1024 * 1024 * 1024) throw new Error('File terlalu besar (maks 5 GB).');
  if (!/^video\//.test(mime)) throw new Error('Hanya file video yang bisa diunggah.');
  if (PPNC_ORIGINS.indexOf(origin) < 0) throw new Error('Asal aplikasi tidak dikenal.');
  const title = String(b.title || '').replace(/[\\/:*?"<>|\x00-\x1f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!title) throw new Error('Isi judul videonya dulu.');
  const ext = (/\.(mp4|mov|m4v|webm)$/i.exec(String(b.name || '')) || ['.mp4'])[0].toLowerCase();
  const meta = { name: title + ext, parents: [ppncVideoFolders_().hasil.getId()], description: 'Diunggah oleh ' + me.nama + ' (' + me.hid + ')' };
  const r = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true', {
    method: 'post', contentType: 'application/json; charset=UTF-8', payload: JSON.stringify(meta), muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': String(size), Origin: origin }
  });
  const loc = r.getHeaders().Location || r.getHeaders().location;
  if (r.getResponseCode() !== 200 || !loc) throw new Error('Google Drive menolak sesi upload (' + r.getResponseCode() + ').');
  return { url: loc, name: meta.name };
};

/** Jalankan SEKALI dari editor setelah fitur video dipasang (pilih setupVideo > Run) untuk memberi izin Google Drive. */
function setupVideo() {
  const d = ppncVideoFolders_();
  DriveApp.getRootFolder();
  return 'OK: folder ' + d.root.getName() + ' (' + d.root.getUrl() + ') dengan subfolder Mentah dan Hasil.';
}

/* ---------- push ke HP lewat OneSignal (pola Antler Faith) ----------
   Isi di Project Settings > Script Properties:
   ONESIGNAL_APP_ID = App ID dari dashboard OneSignal
   ONESIGNAL_KEY    = REST API Key dari dashboard OneSignal
   Kosong = push mati; pengingat tetap tampil sebagai banner di dalam aplikasi.
   Lalu jalankan setupPush sekali dari editor untuk memasang trigger pengingat rundown. */
const PPNC_PUSH_URL = 'https://krhp2108.github.io/ppnc-app/';
const PPNC_REMIND_MIN = 15;
function ppncPid_(hid) { return 'ppnc_' + ppncKey_(hid).toLowerCase().replace(/[^a-z0-9]/g, ''); }
function ppncPushCfg_() {
  const app = PropertiesService.getScriptProperties().getProperty('ONESIGNAL_APP_ID');
  return app ? { appId: app } : null;
}
function ppncPush_(hids, msg, title) {
  const p = PropertiesService.getScriptProperties(), app = p.getProperty('ONESIGNAL_APP_ID'), k = p.getProperty('ONESIGNAL_KEY');
  if (!app || !k) return null;
  const list = hids === '*' ? ppncRead_('crew').rows.map(r => r.hid) : hids;
  return ppncPushSend_([{ hids: list, msg: msg }], title);
}
/** Kirim beberapa pesan sekaligus: satu permintaan per isi pesan (pesan dengan {nama} berbeda di tiap HP). */
function ppncPushSend_(groups, title) {
  const p = PropertiesService.getScriptProperties(), app = p.getProperty('ONESIGNAL_APP_ID'), k = p.getProperty('ONESIGNAL_KEY');
  if (!app || !k) return null;
  const reqs = groups.map(g => ({ msg: g.msg, ids: g.hids.map(ppncPid_).filter((v, i, a) => v !== 'ppnc_' && a.indexOf(v) === i) })).filter(g => g.ids.length).map(g => ({
    url: 'https://api.onesignal.com/notifications?c=push', method: 'post', contentType: 'application/json', headers: { Authorization: 'Key ' + k }, muteHttpExceptions: true,
    payload: JSON.stringify({ app_id: app, target_channel: 'push', include_aliases: { external_id: g.ids }, headings: { en: title || 'PPNC Indonesia' }, contents: { en: g.msg }, web_url: PPNC_PUSH_URL })
  }));
  if (!reqs.length) return null;
  try { return UrlFetchApp.fetchAll(reqs).map(r => r.getResponseCode() + ' ' + r.getContentText()).join(' | '); } catch (e) { return 'ERROR ' + e; }
}

/* ---------- notifikasi crew, lonceng, dan mode libur ----------
   Config libur = {on, msg}: pengingat rundown dan notifikasi terjadwal berhenti, pesannya tampil di Beranda.
   Config notif = {sys: {rem, rd, vid: {on, m}}, jad: [{id, t, m, to, k: 'once'|'h1', tgl, jam, on, s}]}; s = jadwal yang sudah terkirim.
   Config kabar = 30 kabar terakhir untuk lonceng: {i, t, j: judul, m: pesan, to: '*' | 'PIC' | nama tim, x: hid yang dikecualikan}. */
const PPNC_SYS = {
  rem: '{acara} selesai pukul {jam} ({menit} menit lagi). Berikutnya: {berikutnya}.',
  rd: '{acara} · {perubahan}',
  vid: 'Video highlight terbaru sudah bisa ditonton di aplikasi.'
};
function ppncJson0_(v, d) { try { return JSON.parse(v) || d; } catch (e) { return d; } }
function ppncLibur_(cfg) { const l = ppncJson0_(cfg.libur, {}); return { on: !!l.on, msg: String(l.msg || '') }; }
function ppncNotif_(cfg) {
  const n = ppncJson0_(cfg.notif, {}), s = n.sys || {}, sys = {};
  Object.keys(PPNC_SYS).forEach(k => { const x = s[k] || {}; sys[k] = { on: x.on !== false, m: String(x.m || PPNC_SYS[k]) }; });
  return { sys: sys, jad: Array.isArray(n.jad) ? n.jad : [] };
}
function ppncKabarFor_(cfg, me) {
  if (!me) return [];
  return ppncJson0_(cfg.kabar, []).filter(k => k.x !== me.hid && (k.to === '*' || (k.to === 'PIC' ? me.pic && !me.admin : k.to === me.tim))).map(k => ({ i: k.i, t: k.t, j: k.j, m: k.m }));
}
/** Isi {kata} di pesan. Kalimat dengan {berikutnya} dibuang kalau tidak ada acara berikutnya. */
function ppncIsi_(m, o) {
  let s = String(m);
  if ('berikutnya' in o && !o.berikutnya) s = s.replace(/[^.!?]*\{berikutnya\}[^.!?]*[.!?]?/g, '');
  return s.replace(/\{(\w+)\}/g, (a, k) => (k in o ? String(o[k]) : a)).trim();
}
const ppncTimTxt_ = c => PPNC_ADMIN_TEAMS.indexOf(c.tim) >= 0 ? String(c.tim) : (ppncBool_(c.pic) ? 'PIC ' : 'Team ') + ({ 'Registration': 'Registrasi', 'Help Desk': 'Helpdesk' }[c.tim] || c.tim);
const ppncPanggil_ = n => { const w = String(n || '').trim().split(/\s+/)[0]; return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); };
/** Kirim ke HP crew dan catat di lonceng aplikasi. {nama} dan {tim} diisi per orang. Jangan dipanggil di dalam ppncLock_. */
function ppncKirim_(title, m, to, x) {
  const rows = ppncRead_('crew').rows.filter(c => ppncKey_(c.hid) !== x && (to === '*' || (to === 'PIC' ? ppncBool_(c.pic) && PPNC_ADMIN_TEAMS.indexOf(c.tim) < 0 : c.tim === to)));
  const g = {};
  rows.forEach(c => { const s = ppncIsi_(m, { nama: ppncPanggil_(c.nama), tim: ppncTimTxt_(c) }); (g[s] = g[s] || []).push(c.hid); });
  ppncLock_(() => {
    const l = ppncJson0_(ppncCfg_().kabar, []);
    l.unshift({ i: Utilities.getUuid().slice(0, 8), t: Date.now(), j: String(title).slice(0, 60), m: String(m).slice(0, 300), to: to, x: x || '' });
    ppncCfgSet_('kabar', JSON.stringify(l.slice(0, 30)));
    ppncBump_();
  });
  const res = ppncPushSend_(Object.keys(g).map(k => ({ hids: g[k], msg: k })), title);
  console.log(res);
  return rows.length;
}
/** Acara berikutnya di rundown (mode yang aktif) untuk mengisi {acara} dan {jam} di pesan buatan admin. */
function ppncNextAcara_(cfg) {
  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm');
  const x = ppncRead_('rundown').rows.filter(r => r.tanggal && ppncHm_(r.mulai) !== null && ppncInMode_(cfg, r.tanggal)).map(r => ({ r: r, at: r.tanggal + ' ' + ppncHmTxt_(ppncHm_(r.mulai)) })).filter(y => y.at >= now).sort((a, b) => a.at < b.at ? -1 : 1)[0];
  return x ? { acara: String(x.r.acara), jam: String(x.r.mulai) + (x.r.selesai ? '–' + x.r.selesai : '') } : { acara: 'acara berikutnya', jam: 'jam di Rundown' };
}
/** Waktu kirim satu notifikasi terjadwal ('yyyy-MM-dd HH:mm'). h1 = sehari sebelum hari pertama mode yang aktif. */
function ppncJadAt_(cfg, j) {
  return (j.k === 'h1' ? ppncAddDay_(ppncHari_(cfg).find(h => h.mode === ppncMode_(cfg)).tgl, -1) : String(j.tgl)) + ' ' + j.jam;
}
/** Notifikasi terjadwal yang waktunya sudah tiba (dicek tiap 5 menit; yang lewat lebih dari 1 jam tidak dikirim lagi). */
function ppncJobJadwal_() {
  const tz = Session.getScriptTimeZone(), f = d => Utilities.formatDate(d, tz, 'yyyy-MM-dd HH:mm'), now = f(new Date()), min = f(new Date(Date.now() - 36e5));
  const due = j => j.on && [j].map(y => ppncJadAt_(cfg, y)).every(at => at <= now && at >= min && j.s !== at);
  let cfg = ppncCfg_();
  if (!ppncNotif_(cfg).jad.some(due)) return;
  const go = ppncLock_(() => { // tandai dulu, baru kirim: lebih baik terlewat daripada terkirim dua kali
    cfg = ppncCfg_(); const n = ppncNotif_(cfg), l = n.jad.filter(due);
    l.forEach(j => { j.s = ppncJadAt_(cfg, j); });
    if (l.length) ppncCfgSet_('notif', JSON.stringify(n));
    return l;
  });
  go.forEach(j => ppncKirim_(j.t, ppncIsi_(j.m, ppncNextAcara_(cfg)), j.to));
}
/** Director/Prodco menyalakan atau mematikan mode libur. */
PPNC_ACTIONS.liburSet = function (b) {
  const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
  return ppncLock_(() => {
    ppncCfgSet_('libur', JSON.stringify({ on: !!b.on, msg: String(b.msg || '').trim().slice(0, 120) }));
    ppncBump_();
    return { data: ppncData_() };
  });
};
/** Director/Prodco: ubah pesan otomatis (item.sys), kirim sekarang (k 'now'), atau simpan notifikasi terjadwal. */
PPNC_ACTIONS.notifSave = function (b) {
  const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
  const x = b.item || {}, m = String(x.m || '').trim().slice(0, 200), t = String(x.t || '').trim().slice(0, 40);
  if (!m) throw new Error('Isi pesannya dulu.');
  const simpan = fn => ppncLock_(() => { const n = ppncNotif_(ppncCfg_()); fn(n); ppncCfgSet_('notif', JSON.stringify(n)); ppncBump_(); return { data: ppncData_() }; });
  if (x.sys) {
    if (!(x.sys in PPNC_SYS)) throw new Error('Notifikasi tidak ditemukan.');
    return simpan(n => { n.sys[x.sys] = { on: x.on !== false, m: m }; });
  }
  if (!t) throw new Error('Isi judulnya dulu.');
  if (x.to !== '*' && x.to !== 'PIC' && PPNC_TEAMS.indexOf(x.to) < 0) throw new Error('Pilih penerima.');
  if (x.k === 'now') {
    const n = ppncKirim_(t, ppncIsi_(m, ppncNextAcara_(ppncCfg_())), x.to);
    if (!n) throw new Error('Belum ada crew di penerima itu.');
    return { n: n, data: ppncData_() };
  }
  if (x.k !== 'once' && x.k !== 'h1') throw new Error('Pilih kapan dikirim.');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(x.jam || ''))) throw new Error('Isi jam kirim.');
  if (x.k === 'once') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(x.tgl || ''))) throw new Error('Isi tanggal kirim.');
    if (x.on !== false && x.tgl + ' ' + x.jam <= Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH:mm')) throw new Error('Waktu kirimnya sudah lewat.');
  }
  return simpan(n => {
    const i = n.jad.findIndex(j => j.id === x.id);
    if (x.id && i < 0) throw new Error('Notifikasi tidak ditemukan, muat ulang aplikasi.');
    if (i < 0 && n.jad.length >= 30) throw new Error('Maksimal 30 notifikasi terjadwal. Hapus yang lama dulu.');
    const o = { id: i < 0 ? 'n' + Date.now().toString(36) : x.id, t: t, m: m, to: x.to, k: x.k, tgl: x.k === 'once' ? x.tgl : '', jam: x.jam, on: x.on !== false, s: i < 0 ? '' : n.jad[i].s || '' };
    if (i < 0) n.jad.push(o); else n.jad[i] = o;
  });
};
PPNC_ACTIONS.notifOn = function (b) {
  const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
  return ppncLock_(() => {
    const n = ppncNotif_(ppncCfg_()), x = n.sys[b.id] || n.jad.find(j => j.id === b.id);
    if (!x) throw new Error('Notifikasi tidak ditemukan, muat ulang aplikasi.');
    x.on = !!b.on; ppncCfgSet_('notif', JSON.stringify(n)); ppncBump_();
    return { data: ppncData_() };
  });
};
PPNC_ACTIONS.notifDel = function (b) {
  const me = ppncAuth_(b.token); ppncNeedAdmin_(me);
  return ppncLock_(() => {
    const n = ppncNotif_(ppncCfg_()); n.jad = n.jad.filter(j => j.id !== b.id);
    ppncCfgSet_('notif', JSON.stringify(n)); ppncBump_();
    return { data: ppncData_() };
  });
};
/** Dipanggil HP pengunggah setelah upload selesai: kabari semua crew sekali per video. */
PPNC_ACTIONS.videoDone = function (b) {
  const me = ppncAuth_(b.token); if (!ppncCanUpload_(me)) throw new Error('Hanya tim Creative, Director atau Prodco.');
  const v = ppncFiles_(ppncVideoFolders_().hasil, 1)[0], p = PropertiesService.getScriptProperties(), s = ppncNotif_(ppncCfg_()).sys.vid;
  if (!v || Date.now() - v.t > 36e5 || p.getProperty('vidNotif') === v.id) return { ok: true };
  p.setProperty('vidNotif', v.id);
  if (s.on) ppncKirim_('Video baru', s.m, '*');
  return { ok: true };
};
/* push ke semua crew saat Prodco/Director menambah, mengubah, atau menghapus rundown (tidak ke HP pengubahnya sendiri) */
function ppncRdWhen_(x) {
  const h = ppncHari_(ppncCfg_()).find(y => y.tgl === String(x.tanggal));
  if (h) return h.n + ', ' + String(x.mulai || '') + (x.selesai ? '–' + x.selesai : '');
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(x.tanggal || '')), H = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], B = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  return (d ? H[d.getDay()] + ' ' + (+m[3]) + ' ' + B[+m[2] - 1] + ', ' : '') + String(x.mulai || '') + (x.selesai ? '–' + x.selesai : '');
}
/** Jam selesai acara diubah: acara berikutnya di hari yang sama yang tadinya menyambung (mulai = selesai lama)
 *  atau sekarang bertabrakan ikut digeser, durasinya tetap. Berantai sampai ketemu jeda yang cukup.
 *  Acara yang berjalan bersamaan (mulai sebelum selesai lama, mis. Open Gate) tidak disentuh. */
function ppncRdShift_(rows, old, o) {
  const oe = ppncHm_(old.selesai), ne = ppncHm_(o.selesai);
  if (oe === null || ne === null || oe === ne || String(old.tanggal) !== o.tanggal) return [];
  const f = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  const next = rows.filter(y => String(y.id) !== o.id && String(y.tanggal) === o.tanggal && ppncHm_(y.mulai) !== null && ppncHm_(y.mulai) >= oe)
    .sort((a, b) => ppncHm_(a.mulai) - ppncHm_(b.mulai));
  const out = []; let po = oe, pn = ne;
  for (const y of next) {
    const st = ppncHm_(y.mulai), en = ppncHm_(y.selesai);
    if (st !== po && st >= pn) break;
    const d = pn - st, z = Object.assign({}, y, { mulai: f(st + d), selesai: en === null ? '' : f(Math.min(en + d, 23 * 60 + 59)) });
    ['id', 'mulai', 'selesai', 'acara', 'pic', 'note', 'tanggal'].forEach(k => { z[k] = String(z[k] == null ? '' : z[k]); });
    out.push(z);
    if (en === null) break;
    po = en; pn = en + d;
  }
  return out;
}
/** Tanda tangan isi tab Rundown: kalau tab diubah langsung di Sheet (bukan lewat aplikasi), rev dinaikkan supaya HP crew ikut terbarui. Dicek paling sering tiap 20 detik. */
function ppncRdSig_(force) {
  const c = CacheService.getScriptCache();
  if (!force && c.get('rdSigChk')) return;
  c.put('rdSigChk', '1', 20);
  const sh = ppncSS_().getSheetByName('Rundown'); if (!sh) return;
  const v = JSON.stringify(sh.getDataRange().getDisplayValues());
  const h = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, v, Utilities.Charset.UTF_8));
  const P = PropertiesService.getScriptProperties();
  if (P.getProperty('rdSig') !== h) { P.setProperty('rdSig', h); if (!force) ppncBump_(); }
}
function ppncRdNotify_(me, kind, o, old, moved) {
  try {
    const crew = ppncRead_('crew').rows, mine = crew.filter(c => ppncKey_(c.hid) === me.hid).length === 1;
    const s = ppncNotif_(ppncCfg_()).sys.rd; if (!s.on) return;
    let title, msg;
    if (kind === 'add') { title = 'Rundown baru'; msg = ppncRdWhen_(o); }
    else if (kind === 'del') { title = 'Rundown dihapus'; msg = ppncRdWhen_(o) + ' dibatalkan'; }
    else {
      const ch = [];
      if (String(old.acara) !== o.acara) ch.push('nama: ' + old.acara + ' → ' + o.acara);
      if (String(old.tanggal) !== o.tanggal || String(old.mulai) !== o.mulai || String(old.selesai) !== o.selesai) ch.push('waktu: ' + ppncRdWhen_(old) + ' → ' + (String(old.tanggal) === o.tanggal ? o.mulai + (o.selesai ? '–' + o.selesai : '') : ppncRdWhen_(o)));
      if (String(old.pic) !== o.pic) ch.push('PIC: ' + (o.pic || '-'));
      if (String(old.note) !== o.note) ch.push('catatan diperbarui');
      if (!ch.length) return;
      title = 'Rundown diubah'; msg = ch.join('; ') + (moved ? '; ' + moved + ' acara berikutnya ikut bergeser' : '');
    }
    ppncKirim_(title, ppncIsi_(s.m, { acara: o.acara, jam: o.mulai + (o.selesai ? '–' + o.selesai : ''), perubahan: msg }), '*', mine ? me.hid : '');
  } catch (e) { /* push gagal tidak menggagalkan simpan */ }
}
const ppncHm_ = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? +m[1] * 60 + +m[2] : null; };
/** Sesi rundown yang sedang berjalan dan selesai dalam PPNC_REMIND_MIN menit. Tanpa jam selesai = sampai sesi berikutnya mulai. */
function ppncDue_(items, nowMin) {
  const it = items.filter(x => ppncHm_(x.mulai) !== null).sort((a, b) => ppncHm_(a.mulai) - ppncHm_(b.mulai));
  const out = [];
  it.forEach((x, i) => {
    const next = it[i + 1] || null, end = ppncHm_(x.selesai) !== null ? ppncHm_(x.selesai) : (next ? ppncHm_(next.mulai) : null);
    if (end === null) return;
    const left = end - nowMin;
    if (nowMin >= ppncHm_(x.mulai) && left > 0 && left <= PPNC_REMIND_MIN) out.push({ x: x, end: end, left: left, next: next });
  });
  return out;
}
const ppncHmTxt_ = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
/** Dijalankan trigger tiap 5 menit (pasang lewat setupPush): pengingat rundown sekali per sesi, dan notifikasi terjadwal. Mode libur: tidak mengirim apa pun. */
function ppncJobRundown() {
  const p = PropertiesService.getScriptProperties(), cfg = ppncCfg_();
  if (ppncLibur_(cfg).on) return;
  try { ppncJobJadwal_(); } catch (e) { console.log('jadwal: ' + e); }
  const rem = ppncNotif_(cfg).sys.rem; if (!rem.on) return;
  const tz = Session.getScriptTimeZone(), now = new Date(), day = Utilities.formatDate(now, tz, 'yyyyMMdd'), ymd = Utilities.formatDate(now, tz, 'yyyy-MM-dd');
  const hh = Utilities.formatDate(now, tz, 'HH:mm').split(':'), nowMin = +hh[0] * 60 + +hh[1];
  p.getKeys().forEach(k => { if (/^rem_/.test(k) && k.indexOf('rem_' + day + '_') !== 0) p.deleteProperty(k); });
  ppncDue_(ppncRead_('rundown').rows.filter(r => !r.tanggal || (String(r.tanggal) === ymd && ppncInMode_(cfg, ymd))).map(r => ({ id: String(r.id), mulai: String(r.mulai), selesai: String(r.selesai), acara: String(r.acara) })), nowMin).forEach(d => {
    const k = 'rem_' + day + '_' + d.x.id + '_' + d.end;
    if (p.getProperty(k)) return;
    p.setProperty(k, '1');
    ppncKirim_('Rundown · ' + d.left + ' menit lagi', ppncIsi_(rem.m, { acara: d.x.acara, jam: ppncHmTxt_(d.end), menit: d.left, berikutnya: d.next ? d.next.acara + ' ' + d.next.mulai : '' }), '*');
  });
}
/** Jalankan SEKALI dari editor (pilih setupPush > Run) setelah ONESIGNAL_APP_ID dan ONESIGNAL_KEY diisi. Aman diulang. */
function setupPush() {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'ppncJobRundown').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('ppncJobRundown').timeBased().everyMinutes(5).create();
  return 'OK: pengingat rundown aktif tiap 5 menit' + (ppncPushCfg_() ? '.' : ', tapi ONESIGNAL_APP_ID / ONESIGNAL_KEY belum diisi, jadi push belum terkirim.');
}
/** Tes dari editor: pilih testPush > Run, lalu lihat Execution log. Mengirim push ke Director. */
function testPush() {
  if (!ppncPushCfg_()) return console.log('Script Properties ONESIGNAL_APP_ID / ONESIGNAL_KEY belum diisi');
  console.log('Kirim ke external_id ' + ppncPid_(PPNC_DIRECTOR.hid));
  console.log(ppncPush_([PPNC_DIRECTOR.hid], 'Tes push PPNC ' + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'HH:mm')));
}

/* ---------- web app entry points ---------- */
function ppncHandle_(body) {
  try {
    const fn = PPNC_ACTIONS[body && body.action];
    if (!fn) throw new Error('Aksi tidak dikenal');
    return fn(body || {});
  } catch (e) {
    return { error: String(e && e.message || e) };
  }
}
function ppncJson_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doPost(e) {
  let body = {};
  try { body = JSON.parse(e && e.postData && e.postData.contents || '{}'); } catch (err) { return ppncJson_({ error: 'Permintaan tidak valid' }); }
  return ppncJson_(ppncHandle_(body));
}
function doGet() { return ppncJson_({ ok: true, app: 'PPNC Indonesia' }); }

/** Jalankan SEKALI dari editor Apps Script (pilih setup > Run) untuk membuat tab dan akun Director. Aman diulang. */
function setup() {
  Object.keys(PPNC_TABLES).forEach(ppncSheet_);
  const def = ppncSS_().getSheetByName('Sheet1') || ppncSS_().getSheetByName('Sheet 1');
  if (def && def.getLastRow() === 0 && ppncSS_().getSheets().length > 1) ppncSS_().deleteSheet(def);
  const ct = ppncRead_('crew');
  if (!ct.rows.some(r => ppncKey_(r.hid) === PPNC_DIRECTOR.hid)) ppncAppend_('crew', ct.sh, { hid: PPNC_DIRECTOR.hid, nama: PPNC_DIRECTOR.nama, tim: 'Director', pic: true, hp: '', pinHash: '', salt: '' });
  const pt = ppncRead_('peserta');
  if (!pt.rows.some(r => ppncKey_(r.hid) === PPNC_DIRECTOR.hid)) ppncAppend_('peserta', pt.sh, { hid: PPNC_DIRECTOR.hid, nama: PPNC_DIRECTOR.nama, level: PPNC_DIRECTOR.level, pt: '', kota: '', hadir: false, waktu: '', jam: '', oleh: '' });
  ppncBump_();
  return 'OK: tab Peserta, Crew, Rundown, Config siap. Director ' + PPNC_DIRECTOR.hid + ' terdaftar.';
}
