// node render.cjs <shot> <outDir> <frames: "0-95" or "0,20,40"> [page: index.html]
// Serves this folder on localhost, opens index.html in headless Chromium (SwiftShader WebGL),
// renders the requested frames of one camera setup and writes PNGs. The page may carry a query
// (e.g. "bar.html?w=1920&h=1080"). If the page has GB.meta(), each frame's meta goes beside it as JSON
// (bar.js: the labels' and cameras' pixel positions, for the plan sheet).
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = __dirname;
const [shot = 'cu', outDir = 'out', spec = '0-95', html = 'index.html'] = process.argv.slice(2);
const frames = spec.includes('-') && !spec.includes(',')
  ? (() => { const [a, b] = spec.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })()
  : spec.split(',').map(Number);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});
server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port;
  // The repo pins its own Playwright; in a cloud session the browser that matches the pre-installed one is here.
  const exe = [process.env.CHROMIUM_PATH, '/opt/pw-browsers/chromium'].find((p) => p && fs.existsSync(p));
  // CHROMIUM_ARGS adds browser flags (e.g. the bundled Linux Chromium's own list in a cloud session).
  const extraArgs = (process.env.CHROMIUM_ARGS || '').split(/\s+/).filter(Boolean);
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server', ...extraArgs], ...(exe ? { executablePath: exe } : {}) });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('console', (m) => console.log('page:', m.text()));
    page.on('pageerror', (e) => console.log('pageerror:', e.message));
    await page.goto(`http://127.0.0.1:${port}/${html}`);
    await page.waitForFunction(() => window.GB && window.GB.ready, null, { timeout: 60000 });
    console.log(JSON.stringify(await page.evaluate(() => GB.info())));
    await page.evaluate((s) => GB.setShot(s), shot);
    fs.mkdirSync(outDir, { recursive: true });
    const t0 = Date.now();
    for (const f of frames) {
      const url = await page.evaluate((n) => GB.frame(n), f);
      fs.writeFileSync(path.join(outDir, `f${String(f).padStart(4, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
      const meta = await page.evaluate(() => (typeof GB.meta === 'function' ? GB.meta() : null));
      if (meta) fs.writeFileSync(path.join(outDir, `f${String(f).padStart(4, '0')}.json`), JSON.stringify(meta));
    }
    console.log(`${frames.length} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } finally { await browser.close(); server.close(); }
});
