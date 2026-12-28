// Server lokal: menjalankan apps-script/Code.js dengan tiruan Google Sheet, dan menyajikan folder web/.
// Pakai: npm run dev  lalu buka http://localhost:8787
const http = require('http');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createGas, root } = require('./gas-fake');

const PORT = Number(process.env.PORT || 8787);
const gas = createGas(path.join(__dirname, '.data.json'));
const ctx = vm.createContext({ ...gas.globals });
vm.runInContext(fs.readFileSync(path.join(root, 'apps-script', 'Code.js'), 'utf8'), ctx, { filename: 'Code.js' });
vm.runInContext('setup()', ctx);
gas.save();

const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  if (req.method === 'POST' && req.url.startsWith('/api')) {
    let body = '';
    req.on('data', c => { body += c; });
    req.on('end', () => {
      ctx.__e = { postData: { contents: body } };
      const out = vm.runInContext('doPost(__e)', ctx);
      gas.save();
      res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' });
      res.end(out.s);
    });
    return;
  }
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'PUT, POST', 'Access-Control-Allow-Headers': '*' }); res.end(); return; }
  if (req.method === 'PUT' && req.url.startsWith('/fake-upload/')) {
    const up = gas.pending[req.url.split('/').pop()];
    if (!up) { res.writeHead(404); res.end(); return; }
    const dest = path.join(up.dir, up.name), out = fs.createWriteStream(dest);
    req.pipe(out);
    out.on('finish', () => { fs.writeFileSync(dest + '.desc', up.desc); res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Content-Type': 'application/json' }); res.end(JSON.stringify({ id: 'dev', name: up.name })); });
    return;
  }
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (p === '/config.js') { res.writeHead(200, { 'Content-Type': 'text/javascript' }); res.end(`window.PPNC_API='http://localhost:${PORT}/api';`); return; }
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, 'web', path.normalize(p));
  if (!f.startsWith(path.join(root, 'web')) || !fs.existsSync(f)) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
}).listen(PORT, () => console.log(`PPNC dev: http://localhost:${PORT}`));
