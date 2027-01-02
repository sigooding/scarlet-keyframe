// Play the game by script and take pictures. node play.cjs <out.jpg> <scenes.json> [w] [h] [level]
// scenes: [{ label, who, at: [x, z], yaw, moves: [[seconds, { x, y, run, turn, tilt }]...], light, cam: { eye, at, fov } }]
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [, , OUT, SPEC, W = 640, H = 360, LEVEL = 'high'] = process.argv, ROOT = path.join(__dirname, '../stage-one');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (q.url.startsWith('/blank')) { r.writeHead(200, { 'Content-Type': 'text/html' }); return r.end('<!DOCTYPE html><body style="margin:0;background:#000"><canvas id="c"></canvas>'); } if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
server.listen(0, '127.0.0.1', async () => {
  const scenes = JSON.parse(fs.readFileSync(SPEC)), b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
  try {
    const page = await b.newPage({ viewport: { width: +W, height: +H } }); page.on('console', (m) => console.log('page:', m.text().slice(0, 1500))); page.on('pageerror', (e) => console.log('error:', e.message.slice(0, 3000)));
    await page.goto(`http://127.0.0.1:${server.address().port}/blank`); const t0 = Date.now();
    const shots = await page.evaluate(async ({ scenes, W, H, LEVEL }) => {
      const { Game } = await import('/js/game.js'), { norm, sub } = await import('/js/math.js'), c = document.getElementById('c'), G = new Game(c, '/data/'); let t = performance.now(); await G.load(null, LEVEL); console.log('load', Math.round(performance.now() - t), 'ms'); G.r.size(W, H); const out = [];
      for (const s of scenes) {
        t = performance.now(); G.light = false; if (s.who) { G.walk = null; G.start(s.who, s.at, s.yaw || 0); } G.light = !!s.light; if (s.time !== undefined) G.time = s.time; if (s.train) { const q = G.trains.t[s.train[0]]; q.on = true; q.s = s.train[1]; q.v = s.train[2] ?? 14; q.been = true; } let n = 0;
        for (const [secs, m] of s.moves || [[.5, {}]]) for (let k = 0; k < secs * 60; k++) { G.step({ x: m.x || 0, y: m.y || 0, run: !!m.run, lx: (m.turn || 0) / 60, ly: (m.tilt || 0) / 60 }, 1 / 60); n++; }
        const sim = (performance.now() - t) / Math.max(n, 1); t = performance.now(); const sc = G.scene(); if (s.cam) { const w = G.walk, rel = (p) => s.cam.rel ? [w.x + p[0] * Math.cos(w.yaw) + p[2] * Math.sin(w.yaw), w.y + p[1], w.z - p[0] * Math.sin(w.yaw) + p[2] * Math.cos(w.yaw)] : p; sc.eye = rel(s.cam.eye); sc.fwd = norm(sub(rel(s.cam.at), sc.eye)); sc.fov = (s.cam.fov || 40) * Math.PI / 180; sc.people[0].fade = 1; } if (s.expo) sc.expo = s.expo; if (s.rain !== undefined) sc.rain = s.rain;
        const tris = G.r.draw(sc), g = G.r.gl.g, e = g.getError(), px = new Uint8Array(4); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); out.push(c.toDataURL('image/jpeg', .92)); const w = G.walk; console.log(s.label, `step ${sim.toFixed(2)} ms, draw ${Math.round(performance.now() - t)} ms, ${Math.round(tris)} tris, at ${w.x.toFixed(1)} ${w.y.toFixed(2)} ${w.z.toFixed(1)} speed ${w.speed.toFixed(2)}`, e ? 'GLERR ' + e : '');
      } return out;
    }, { scenes, W: +W, H: +H, LEVEL }); const dir = OUT.replace(/\.jpg$/, ''); fs.mkdirSync(dir, { recursive: true }); shots.forEach((s, i) => fs.writeFileSync(`${dir}/${String(i).padStart(2, '0')}.jpg`, Buffer.from(s.split(',')[1], 'base64'))); console.log('total', Date.now() - t0, 'ms');
  } catch (e) { console.log('FAILED', String(e).slice(0, 4000)); } finally { await b.close(); server.close(); }
});
