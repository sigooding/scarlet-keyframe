// Save the whole 3D map as one GLB file, for Unreal. node export-glb.cjs <greybox folder> world.html <out.glb> (npm install in the greybox folder first)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = process.argv[2], PAGE = process.argv[3], OUTFILE = process.argv[4];
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  if (req.method === 'POST' && u === '/__save') {
    const w = fs.createWriteStream(OUTFILE); req.pipe(w); w.on('finish', () => { res.writeHead(200); res.end('ok'); }); return;
  }
  const p = path.join(ROOT, u);
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', (e) => console.log('pageerror:', e.message));
    const warns = {}; page.on('console', (m) => { if (m.type() === 'warning' || m.type() === 'error') { const k = m.text().slice(0, 110); warns[k] = (warns[k] || 0) + 1; } });
    await page.goto(`http://127.0.0.1:${port}/${PAGE}`);
    await page.waitForFunction(() => window.GB && window.GB.ready, null, { timeout: 120000 });
    const r = await page.evaluate(async () => {
      const { GLTFExporter } = await import('/node_modules/three/examples/jsm/exporters/GLTFExporter.js');
      const v = GB._viewer, T = v.THREE, scene = v.scene;
      // whole city, closed up: what a player would walk through
      v.state.cutaway = false; v.state.shells = true; v.state.routes = false; v.state.rain = false; v.state.city = true; v.state.hiveFloor = 0; v.state.policeFloor = 0;
      v.groups.routesGrp.visible = false; v.groups.cityGrp.visible = true;
      v.setLight('night'); v.groups.rainGrp.visible = false; v.groups.routesGrp.visible = false;
      scene.updateMatrixWorld(true);
      const root = new T.Group(); root.name = 'tokyo';
      const grpNames = Object.entries(v.groups);
      const nameOf = new Map(grpNames.map(([n, g]) => [g, n]));
      for (const [id, it] of Object.entries(v.loaded)) it.mount.name = 'place_' + id;
      for (const [n, g] of grpNames) if (!g.name) g.name = n;
      const t0 = performance.now();
      const buf = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true });
      const ms = performance.now() - t0;
      const resp = await fetch('/__save', { method: 'POST', body: buf });
      const box = new T.Box3().setFromObject(v.groups.cityGrp);
      const bx = (b) => [b.min.toArray().map((n) => +n.toFixed(1)), b.max.toArray().map((n) => +n.toFixed(1))];
      const places = {};
      for (const p of v.PLACES) places[p.id] = { bounds: p.bounds, pos: p.pos };
      return { ok: resp.ok, bytes: buf.byteLength, ms: Math.round(ms), city: bx(box), whole: bx(new T.Box3().setFromObject(scene)), places };
    });
    console.log(JSON.stringify(r)); console.log('warnings', JSON.stringify(warns, null, 1).slice(0, 2500));
  } finally { await browser.close(); server.close(); }
});
