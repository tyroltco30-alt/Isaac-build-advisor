// Serve the already-built app using only Node.js built-in modules.
// No npm install, network service, API or application backend is needed.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, 'dist');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};
if (!fs.existsSync(path.join(root, 'index.html'))) {
  console.error('Missing dist build. Run npm install and npm run build first.');
  process.exit(1);
}
const server = http.createServer((req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400); res.end('Invalid path'); return; }
  const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
  const relative = path.relative(root, file);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  fs.readFile(file, (error, body) => {
    if (error) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'application/octet-stream'});
    res.end(body);
  });
});
server.on('error', error => { console.error(error.message); process.exitCode = 1; });
server.listen(4185, '127.0.0.1', () => console.log('Open http://127.0.0.1:4185/ — keep this terminal open. Press Ctrl+C to stop.'));

