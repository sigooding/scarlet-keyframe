// Take pictures of the game from given spots. node look.cjs <out.jpg> <views.json> [w] [h] [level]; views: [{ label, eye, at, fov, t }]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [, , OUT, SPEC, W = 640, H = 360, LEVEL = 'high'] = process.argv, ROOT = path.join(__dirname, '../stage-one');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url.startsWith('/blank')) { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<!DOCTYPE html><body style="margin:0;background:#000"><canvas id="c"></canvas>'); } if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
server.listen(0, '127.0.0.1', async () => {
  const views = JSON.parse(fs.readFileSync(SPEC)), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
  try {
    const page = await b.newPage({ viewport: { width: +W, height: +H } }); page.on('console', (m) => console.log('page:', m.text().slice(0, 1500))); page.on('pageerror', (e) => console.log('error:', e.message.slice(0, 3000)));
    await page.goto(`http://127.0.0.1:${server.address().port}/blank`); const t0 = Date.now();
    const shots = await page.evaluate(async ({ views, W, H, LEVEL }) => {
      const { Renderer } = await import('/js/render.js'), { norm, sub } = await import('/js/math.js'), c = document.getElementById('c'), r = new Renderer(c); const w = await (await fetch('/data/world.json')).json(); let t = performance.now(); await r.load(w, '/data/', null, LEVEL); console.log('load', Math.round(performance.now() - t), 'ms'); r.size(W, H); const out = [];
      for (const v of views) { t = performance.now(); const n = r.draw({ eye: v.eye, fwd: norm(sub(v.at, v.eye)), fov: (v.fov || 50) * Math.PI / 180, time: v.t ?? 20, expo: v.expo ?? 3, plane: v.plane ?? 0, trains: w.trains.map((q) => q.pos), rain: v.rain ?? 1 }); const g = r.gl.g, e = g.getError(); const px = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); out.push(c.toDataURL('image/jpeg', .9)); console.log(v.label, Math.round(performance.now() - t), 'ms', Math.round(n), 'tris', e ? 'GLERR ' + e : ''); } return out;
    }, { views, W: +W, H: +H, LEVEL }); const dir = OUT.replace(/\.jpg$/, ''); fs.mkdirSync(dir, { recursive: true }); shots.forEach((s, i) => fs.writeFileSync(`${dir}/${String(i).padStart(2, '0')}.jpg`, Buffer.from(s.split(',')[1], 'base64'))); console.log('total', Date.now() - t0, 'ms');
  } catch (e) { console.log('FAILED', String(e).slice(0, 4000)); } finally { await b.close(); server.close(); }
});
