// Tiruan kecil layanan Google Apps Script, hanya untuk menjalankan apps-script/Code.js di komputer (npm run dev).
// Data disimpan di dev/.data.json. Tidak dipakai di produksi.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function createGas(dataFile) {
  let db = { sheets: {}, order: [], props: {} };
  try { db = JSON.parse(fs.readFileSync(dataFile, 'utf8')); } catch (e) { /* baru */ }
  const save = () => fs.writeFileSync(dataFile, JSON.stringify(db));
  const cache = new Map();

  class Range {
    constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr, nc }); }
    getValues() {
      const out = [];
      for (let i = 0; i < this.nr; i++) {
        const row = this.sh.rows[this.r - 1 + i] || [];
        out.push(Array.from({ length: this.nc }, (_, j) => { const v = row[this.c - 1 + j]; return v === undefined || v === null ? '' : v; }));
      }
      return out;
    }
    getValue() { return this.getValues()[0][0]; }
    setValue(v) { return this.setValues([[v]]); }
    getDisplayValues() { return this.getValues().map(r => r.map(String)); }
    setValues(v) {
      if (v.length !== this.nr || v.some(r => r.length !== this.nc)) throw new Error('setValues: ukuran tidak cocok');
      v.forEach((row, i) => {
        const ri = this.r - 1 + i;
        while (this.sh.rows.length <= ri) this.sh.rows.push([]);
        row.forEach((x, j) => { this.sh.rows[ri][this.c - 1 + j] = x; });
      });
      return this;
    }
    clearContent() { return this.setValues(Array.from({ length: this.nr }, () => Array(this.nc).fill(''))); }
    setFontWeight() { return this; }
    setNumberFormat() { return this; }
  }
  class Sheet {
    constructor(name) { this.name = name; if (!db.sheets[name]) { db.sheets[name] = []; db.order.push(name); } }
    get rows() { return db.sheets[this.name]; }
    getName() { return this.name; }
    getRange(r, c, nr = 1, nc = 1) { return new Range(this, r, c, nr, nc); }
    getLastRow() { let n = 0; this.rows.forEach((r, i) => { if (r && r.some(v => v !== '' && v !== null && v !== undefined)) n = i + 1; }); return n; }
    getDataRange() { return new Range(this, 1, 1, Math.max(1, this.getLastRow()), Math.max(1, ...this.rows.map(r => (r || []).length))); }
    getMaxRows() { return Math.max(1000, this.rows.length); }
    setFrozenRows() { return this; }
    deleteRow(r) { this.rows.splice(r - 1, 1); }
  }
  const ss = {
    getId: () => 'dev-sheet',
    getSheetByName: n => (db.sheets[n] ? new Sheet(n) : null),
    insertSheet: n => new Sheet(n),
    getSheets: () => db.order.map(n => new Sheet(n)),
    deleteSheet: s => { delete db.sheets[s.name]; db.order = db.order.filter(x => x !== s.name); }
  };
  const fmt = (d, f) => {
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
    const g = t => p.find(x => x.type === t).value;
    return f.replace('yyyy', g('year')).replace('MM', g('month')).replace('dd', g('day')).replace('HH', g('hour')).replace('mm', g('minute')).replace('ss', g('second'));
  };
  // Google Drive tiruan: folder = direktori di dev/.drive
  const driveDir = path.join(path.dirname(dataFile), '.drive');
  const pending = {};
  class DFile {
    constructor(p) { this.p = p; }
    getId() { return Buffer.from(this.p).toString('base64url'); }
    getName() { return path.basename(this.p); }
    getSize() { return fs.statSync(this.p).size; }
    getMimeType() { return /\.(mp4|mov|m4v|webm)$/i.test(this.p) ? 'video/mp4' : 'application/octet-stream'; }
    getDateCreated() { return fs.statSync(this.p).mtime; }
    getDescription() { try { return fs.readFileSync(this.p + '.desc', 'utf8'); } catch (e) { return ''; } }
    getSharingAccess() { return 'ANYONE_WITH_LINK'; }
    setSharing() { return this; }
    setTrashed() { fs.rmSync(this.p, { force: true }); fs.rmSync(this.p + '.desc', { force: true }); return this; }
  }
  class DFolder {
    constructor(p) { this.p = p; fs.mkdirSync(p, { recursive: true }); }
    getId() { return Buffer.from(this.p).toString('base64url'); }
    getName() { return path.basename(this.p); }
    getUrl() { return 'file://' + this.p; }
    getFoldersByName(n) { const q = path.join(this.p, n); const ok = fs.existsSync(q); let used = false; return { hasNext: () => ok && !used, next: () => { used = true; return new DFolder(q); } }; }
    createFolder(n) { return new DFolder(path.join(this.p, n)); }
    getFiles() { const l = fs.readdirSync(this.p).filter(f => !f.endsWith('.desc')).map(f => path.join(this.p, f)).filter(f => fs.statSync(f).isFile()); let i = 0; return { hasNext: () => i < l.length, next: () => new DFile(l[i++]) }; }
  }
  const rootF = new DFolder(driveDir);
  const fromId = id => Buffer.from(id, 'base64url').toString();
  const port = Number(process.env.PORT || 8787);
  const DriveAppFake = {
    Access: { ANYONE_WITH_LINK: 'ANYONE_WITH_LINK' }, Permission: { VIEW: 'VIEW' },
    getFoldersByName: n => rootF.getFoldersByName(n), createFolder: n => rootF.createFolder(n),
    getFolderById: id => { const p = fromId(id); if (!fs.existsSync(p)) throw new Error('no folder'); return new DFolder(p); },
    getRootFolder: () => rootF
  };
  const pushes = [];
  const UrlFetchAppFake = { fetchAll: l => l.map(q => { pushes.push(JSON.parse(q.payload)); return { getResponseCode: () => 200, getContentText: () => 'dev' }; }), fetch: (url, o) => {
    const meta = JSON.parse(o.payload), id = crypto.randomUUID();
    pending[id] = { dir: fromId(meta.parents[0]), name: meta.name, desc: meta.description };
    return { getResponseCode: () => 200, getHeaders: () => ({ Location: `http://localhost:${port}/fake-upload/${id}` }) };
  } };
  const globals = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: k => (k in db.props ? db.props[k] : null),
      setProperty: (k, v) => { db.props[k] = String(v); },
      getKeys: () => Object.keys(db.props),
      deleteProperty: k => { delete db.props[k]; }
    }) },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: k => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256', MD5: 'md5' }, base64Encode: b => Buffer.from(b.map(x => x & 255)).toString('base64'), Charset: { UTF_8: 'utf8' },
      computeDigest: (a, s) => Array.from(crypto.createHash(a).update(s, 'utf8').digest()).map(b => (b > 127 ? b - 256 : b)),
      getUuid: () => crypto.randomUUID(), sleep() {}, formatDate: (d, tz, f) => fmt(d, f)
    },
    Session: { getScriptTimeZone: () => 'Asia/Jakarta' },
    DriveApp: DriveAppFake, UrlFetchApp: UrlFetchAppFake, ScriptApp: { getOAuthToken: () => 'dev' },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
    console
  };
  return { globals, save, pending, driveDir, pushes };
}

module.exports = { createGas, root: path.join(__dirname, '..') };
