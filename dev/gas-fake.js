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
    const p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
    const g = t => p.find(x => x.type === t).value;
    return f.replace('HH', g('hour')).replace('mm', g('minute')).replace('ss', g('second'));
  };
  const globals = {
    SpreadsheetApp: { getActiveSpreadsheet: () => ss },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: k => (k in db.props ? db.props[k] : null),
      setProperty: (k, v) => { db.props[k] = String(v); },
      deleteProperty: k => { delete db.props[k]; }
    }) },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k) ?? null, put: (k, v) => cache.set(k, v), remove: k => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, releaseLock() {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (a, s) => Array.from(crypto.createHash('sha256').update(s, 'utf8').digest()).map(b => (b > 127 ? b - 256 : b)),
      getUuid: () => crypto.randomUUID(), sleep() {}, formatDate: (d, tz, f) => fmt(d, f)
    },
    Session: { getScriptTimeZone: () => 'Asia/Jakarta' },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
    console
  };
  return { globals, save };
}

module.exports = { createGas, root: path.join(__dirname, '..') };
