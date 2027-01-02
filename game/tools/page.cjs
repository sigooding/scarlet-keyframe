// Open the real page and go through it as a player would, taking pictures. node page.cjs <out folder> <desk|small|phone|phonewide> [steps]
// steps: comma separated, from: load start pick film map go pause light talk drink
const http = require('http'), fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const [, , OUT, KIND = 'desk', STEPS = 'load,start,pick,film,map,go,pause'] = process.argv, ROOT = path.join(__dirname, '../stage-one'); fs.mkdirSync(OUT, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const VIEW = { desk: [1280, 720, 0], small: [1024, 600, 0], phone: [390, 844, 1], phonewide: [844, 390, 1] }[KIND];
const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]), p = path.join(ROOT, u === '/' ? 'index.html' : u); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); }
  const size = fs.statSync(p).size, m = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), a = m ? +m[1] : 0, b = m && m[2] ? +m[2] : size - 1; r.writeHead(m ? 206 : 200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1, ...(m ? { 'Content-Range': `bytes ${a}-${b}/${size}` } : {}) }); fs.createReadStream(p, { start: a, end: b }).pipe(r);
});
server.listen(0, '127.0.0.1', async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-proxy-server', '--autoplay-policy=user-gesture-required'] }), t0 = Date.now(), log = (...a) => console.log(((Date.now() - t0) / 1000).toFixed(1).padStart(5), ...a);
  try {
    const page = await b.newPage({ viewport: { width: VIEW[0], height: VIEW[1] }, hasTouch: !!VIEW[2], isMobile: !!VIEW[2], deviceScaleFactor: 1, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' }); page.setDefaultTimeout(20000);
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) log('page:', m.text().slice(0, 700)); }); page.on('pageerror', (e) => log('ERROR', (e.stack || e.message).slice(0, 1500))); page.on('requestfailed', (r) => { if (!/ERR_ABORTED/.test(r.failure()?.errorText)) log('failed', r.url(), r.failure()?.errorText); }); page.on('response', (r) => { if (r.status() >= 400) log(r.status(), r.url()); });
    let n = 0; const shot = async (name) => { await page.screenshot({ path: `${OUT}/${String(n++).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 88 }); log('picture', name); }, state = () => page.evaluate(() => { const w = window.__game?.walk, s = window.__walk; return { mode: s.S.mode, at: w && [w.x, w.y, w.z].map((v) => +v.toFixed(2)), speed: w && +w.speed.toFixed(2), here: s.S.here?.id, near: s.S.near?.text, found: s.S.found.size, dots: [document.querySelector('#c').width, document.querySelector('#c').height], level: window.__game.r.name, sound: s.sound.c?.state, loops: [...s.sound.live.keys()] }; });
    const press = async (sel) => VIEW[2] ? page.tap(sel) : page.click(sel);
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    for (const s of STEPS.split(',')) {
      if (s === 'load') await shot('loading');
      if (s === 'start') { await page.waitForFunction(() => !document.querySelector('[data-who=jack]').disabled || !document.querySelector('#oops').hidden); await page.waitForTimeout(1500); await shot('start'); }
      if (s.startsWith('pick')) { await press(`[data-who=${s.split(':')[1] || 'jack'}]`); await page.waitForFunction(() => document.querySelector('#start').hidden); await page.waitForTimeout(process.env.CALM ? 1800 : 6000); await shot('walk'); log(JSON.stringify(await state())); }
      if (s === 'walk') { await page.evaluate(() => { window.__t = performance.now(); }); await page.keyboard.down('KeyW'); await page.waitForTimeout(5000); await shot('walking'); await page.keyboard.up('KeyW'); log(JSON.stringify(await state())); }
      if (s === 'film') { VIEW[2] ? await page.tap('#act') : await page.keyboard.press('KeyE'); await page.waitForTimeout(2600); await shot('film'); log(JSON.stringify(await state())); await press('#film [data-do=back]'); await page.waitForTimeout(400); }
      if (s === 'map') { VIEW[2] ? await page.tap('#touch [data-do=map]') : await page.keyboard.press('KeyM'); await page.waitForTimeout(700); await shot('map'); }
      if (s.startsWith('go')) { const i = s.split(':')[1] || 'kaneko'; if (await page.$eval('#map', (m) => m.hidden)) { await page.evaluate(() => window.__walk.show('map')); await page.waitForTimeout(300); } await page.evaluate((i) => { const P = [...document.querySelectorAll('#places button')]; P.find((b) => b.getAttribute('aria-label').toLowerCase().includes(i))?.click(); }, i); await page.waitForTimeout(3500); await shot('there'); log(JSON.stringify(await state())); }
      if (s === 'street') { await page.evaluate(() => { if (window.__walk.S.mode !== 'walk') window.__walk.resume(); }); await page.waitForTimeout(300); }
      if (s === 'pause') { VIEW[2] ? await page.tap('#touch [data-do=pause]') : await page.keyboard.press('KeyP'); await page.waitForTimeout(500); await shot('pause'); await press('#pause [data-do=back]'); await page.waitForTimeout(300); }
      if (s === 'light') { VIEW[2] ? await page.tap('#touch [data-do=light]') : await page.keyboard.press('KeyF'); await page.waitForTimeout(2500); await shot('light'); }
    }
  } catch (e) { log('FAILED', String(e.stack || e).slice(0, 2500)); } finally { await b.close(); server.close(); }
});
