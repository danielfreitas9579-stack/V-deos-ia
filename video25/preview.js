const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = __dirname;
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0].split('#')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'font/woff2' }); r.end(d); } }); }).listen(8884);
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => console.log('LOG', m.text()));
  await p.goto('http://localhost:8884/index.html'); await p.waitForFunction('window.READY');
  const info = await p.evaluate('getInfo()'); console.log('total', info.total);
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  const times = process.argv[3] ? process.argv[3].split(',').map(Number) : info.scenes.map(([t0, d]) => t0 + d * 0.6);
  for (let i = 0; i < times.length; i++) {
    const data = await p.evaluate(t => { renderFrame(t); return document.getElementById('cv').toDataURL('image/jpeg', 0.8); }, times[i]);
    fs.writeFileSync(`${out}/f${String(i).padStart(2, '0')}.jpg`, Buffer.from(data.split(',')[1], 'base64'));
  }
  await b.close(); srv.close();
})();
