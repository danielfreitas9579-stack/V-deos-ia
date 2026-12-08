// Renderização em paralelo: divide os quadros entre vários navegadores e junta no final.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const root = __dirname, FPS = 30, OUT = process.argv[2], NW = +(process.argv[3] || 3);
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'font/woff2' }); r.end(d); } }); }).listen(8881);
const tmp = path.join(root, 'out', 'segs'); fs.mkdirSync(tmp, { recursive: true });
async function worker(k, a, b) {
  const br = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8881/index.html'); await p.waitForFunction('window.READY');
  const seg = path.join(tmp, `seg${k}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', seg], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let i = a; i < b; i++) {
    const data = await p.evaluate(t => { renderFrame(t); return document.getElementById('cv').toDataURL('image/jpeg', 0.93); }, i / FPS);
    if (!ff.stdin.write(Buffer.from(data.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    if ((i - a) % 300 === 0) console.log('worker', k, 'frame', i - a, '/', b - a);
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r)); await br.close(); return seg;
}
(async () => {
  const b0 = await chromium.launch(); const p0 = await b0.newPage(); await p0.goto('http://localhost:8881/timing.js').catch(() => {}); await b0.close();
  const total = JSON.parse(fs.readFileSync(path.join(root, 'timing.js'), 'utf8').split('=').slice(1).join('=').trim().replace(/;$/, '')).total;
  const N = Math.ceil(total * FPS), per = Math.ceil(N / NW);
  const segs = await Promise.all(Array.from({ length: NW }, (_, k) => worker(k, k * per, Math.min(N, (k + 1) * per))));
  fs.writeFileSync(path.join(tmp, 'list.txt'), segs.map(s => `file '${s}'`).join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-i', path.join(root, 'audio/mix.wav'),
    '-filter_complex', `[1:a]apad,atrim=0:${(N / FPS).toFixed(3)},loudnorm=I=-14:TP=-1.5:LRA=11[a]`, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-t', (N / FPS).toFixed(3), OUT]);
  srv.close(); console.log('done', OUT);
})();
