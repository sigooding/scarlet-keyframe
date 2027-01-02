// The page around the walk: the first screen, the controls, the places, the map, the film's moments and the settings.
import { Game } from './game.js';
import { Sound } from './sound.js';
import { PLACES } from './places.js';
import { add, clamp, mix, norm, sub, step as ease } from './math.js';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], body = document.body, canvas = $('#c');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = (ms) => new Promise((r) => setTimeout(r, ms));
const shelf = { read() { try { return JSON.parse(localStorage.getItem('last-train')) || {}; } catch { return {}; } }, write() { try { localStorage.setItem('last-train', JSON.stringify({ found: [...S.found], level: S.level, sens: S.sens, sound: S.sound, songs: S.songs })); } catch { /* a private window keeps nothing */ } } };
const was = shelf.read(), START = [-48, -17.5, Math.PI], NAMES = { jack: 'Jack', vera: 'Vera', mara: 'Mara' };
const S = { mode: 'load', who: null, found: new Set((was.found || []).filter((id) => PLACES.some((p) => p.id === id))), level: ['low', 'mid', 'high'].includes(was.level) ? was.level : 'auto', sens: clamp(+was.sens || 1, .3, 2.5), sound: was.sound !== false, songs: was.songs !== false, here: null, near: null, walked: 0 };
const sound = new Sound(); let game, glide = null, t0 = 0, back = null;

// ---- how rich the picture should be on this computer
function guess() {
  const g = document.createElement('canvas').getContext('webgl2'); if (!g) return null; const e = g.getExtension('WEBGL_debug_renderer_info'), n = (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '') || ''; g.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(n)) return 'low'; if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) return /apple/i.test(n) ? 'mid' : 'low'; return /rtx|gtx 1[06]|radeon (rx|pro)|apple|arc\b/i.test(n) ? 'high' : 'mid';
}
const DOTS = { low: .95e6, mid: 2.4e6, high: 8.3e6 }, pace = { time: 0, n: 0, scale: 1, top: 1, hold: 0, base: 17.2, tries: [], slow: 0, rate: 0 };
function fit() { const W = innerWidth, H = innerHeight; if (game.walk) game.walk.side = clamp(.46 * W / H / 1.2, .16, .46); const d = Math.min(devicePixelRatio || 1, 2), k = Math.min(1, Math.sqrt(DOTS[game.r.name] / (W * H * d * d))) * d * pace.scale; game.r.size(Math.max(2, Math.round(W * k)), Math.max(2, Math.round(H * k))); }
// if frames come late, draw fewer dots; if there is room again, draw more
function keepPace(dt) {
  pace.time += dt; pace.n++; if (pace.time < .8) return; const ms = pace.time / pace.n * 1000, p = pace; p.time = p.n = 0; p.rate = 1000 / ms; p.hold -= .8;
  if (ms > p.base * 1.16 && p.scale > .46) { p.tries.push([ms, p.scale]); if (p.tries.length > 2 && ms > p.tries.at(-3)[0] * .95) { p.base = ms * 1.02; p.scale = p.tries[0][1]; p.tries = []; } else { p.top = Math.max(.5, p.scale * .97); p.scale = Math.max(.45, p.scale * clamp(Math.sqrt(p.base / ms), .72, .94)); p.hold = 20; } }
  else if (ms < p.base * 1.05) { p.tries = []; if (p.hold <= 0 && p.scale < 1) { p.scale = Math.min(1, p.scale * 1.06); if (p.scale > p.top) p.hold = 12; } }
  if (S.level === 'auto' && ms > 34 && p.scale < .5 && !p.busy && game.r.name !== 'low') { if (++p.slow > 4) { p.slow = 0; quality(game.r.name === 'high' ? 'mid' : 'low'); } } else if (ms < 30) p.slow = 0;
}
async function quality(name) { if (game.r.name === name || pace.busy) return; pace.busy = true; try { await game.r.level(name); } catch (e) { console.warn(e); } pace.busy = false; Object.assign(pace, { scale: 1, top: 1, hold: 0, base: 17.2, tries: [], slow: 0, time: 0, n: 0 }); }

// ---- controls
const keys = new Set(), look = [0, 0], stick = { id: null, x: 0, y: 0, run: false }, eye = { id: null, x: 0, y: 0 }, pad = { was: [] };
const MOVE = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
const locked = () => document.pointerLockElement === canvas, touch = () => body.classList.contains('touch');
function grab() { if (touch() || locked() || S.mode !== 'walk') return; canvas.focus({ preventScroll: true }); try { const p = canvas.requestPointerLock?.({ unadjustedMovement: true }); p?.catch?.((e) => { if (e.name === 'NotSupportedError') { const q = canvas.requestPointerLock(); q?.catch?.(nolock); } else nolock(); }); } catch { nolock(); } }
let refused = 0; function nolock() { if (S.mode === 'walk') hint(++refused > 1 ? 'Hold the mouse button and drag to look around' : 'Click the street to look around with the mouse', 6); }
function release() { keys.clear(); stick.id = eye.id = null; stick.x = stick.y = 0; $('#stick').style.display = 'none'; if (locked()) document.exitPointerLock(); }
document.addEventListener('pointerlockchange', () => { if (locked()) { refused = 0; hint(''); } if (!locked() && S.mode === 'walk' && !glide) show('pause'); });
document.addEventListener('mousemove', (e) => { if (locked() && S.mode === 'walk') { look[0] += clamp(e.movementX, -250, 250) * .0021 * S.sens; look[1] += clamp(e.movementY, -250, 250) * .0019 * S.sens; } });
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.code, m = S.mode, inp = e.target.closest?.('input');
  if (m === 'walk') { if (MOVE[k] || k.startsWith('Shift')) { keys.add(k.startsWith('Shift') ? 'Shift' : k); e.preventDefault(); return; } if (e.repeat) return; if (k === 'KeyE' || k === 'Enter') { act(); e.preventDefault(); } else if (k === 'KeyM' || k === 'Tab') { show('map'); e.preventDefault(); } else if (k === 'KeyF') light(); else if (k === 'KeyP' || k === 'Escape') show('pause'); return; }
  if (e.repeat || inp) return; if (k === 'Escape' || (m === 'film' && k === 'KeyE') || (m === 'map' && k === 'KeyM') || (m === 'pause' && k === 'KeyP')) { if (['film', 'map', 'pause'].includes(m)) { e.preventDefault(); resume(); } } else if (m === 'pause' && k === 'KeyM') show('map');
});
addEventListener('keyup', (e) => keys.delete(e.code.startsWith('Shift') ? 'Shift' : e.code)); addEventListener('blur', () => keys.clear());
canvas.addEventListener('pointerdown', (e) => {
  if (S.mode !== 'walk') return; if (e.pointerType === 'mouse') { body.classList.remove('touch'); grab(); } else { body.classList.add('touch'); e.preventDefault(); }
  if (e.pointerType !== 'mouse' && e.clientX < innerWidth * .46 && stick.id === null) { Object.assign(stick, { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0 }); const s = $('#stick'); s.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; $('i', s).style.transform = ''; }
  else if (eye.id === null) Object.assign(eye, { id: e.pointerId, x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch { /* the finger has already gone */ }
});
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerId === stick.id) { let x = (e.clientX - stick.ox) / 54, y = (e.clientY - stick.oy) / 54; const l = Math.hypot(x, y); stick.run = l > 1.3; if (l > 1) { x /= l; y /= l; } stick.x = x; stick.y = -y; $('#stick i').style.transform = `translate(${x * 44}px,${y * 44}px)`; }
  else if (e.pointerId === eye.id && !locked()) { const k = e.pointerType === 'mouse' ? .0042 : .0062; look[0] += (e.clientX - eye.x) * k * S.sens; look[1] += (e.clientY - eye.y) * k * .8 * S.sens; eye.x = e.clientX; eye.y = e.clientY; }
});
for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, (e) => { if (e.pointerId === stick.id) { stick.id = null; stick.x = stick.y = 0; stick.run = false; $('#stick').style.display = 'none'; } if (e.pointerId === eye.id) eye.id = null; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
function gamepad(dt) {
  let g = null; try { g = [...(navigator.getGamepads?.() || [])].find((p) => p?.connected && p.axes.length > 3); } catch { return null; } if (!g) return null; const dead = (v) => Math.abs(v) < .14 ? 0 : (v - Math.sign(v) * .14) / .86, b = g.buttons.map((q) => q.pressed), hit = (i) => b[i] && !pad.was[i], o = { x: dead(g.axes[0]), y: -dead(g.axes[1]), run: b[10] || b[7] || b[5] };
  if (S.mode === 'walk') { const lx = dead(g.axes[2]), ly = dead(g.axes[3]); look[0] += lx * Math.abs(lx) * 3 * dt * S.sens; look[1] += ly * Math.abs(ly) * 1.9 * dt * S.sens; if (hit(0)) act(); if (hit(3)) light(); if (hit(8)) show('map'); if (hit(9)) show('pause'); } else if (['film', 'map', 'pause'].includes(S.mode) && (hit(1) || hit(9))) resume(); pad.was = b; return o;
}
function input(dt) { let x = stick.x, y = stick.y, run = stick.run || keys.has('Shift'); for (const k of keys) if (MOVE[k]) { x += MOVE[k][0]; y += MOVE[k][1]; } const g = gamepad(dt); if (g) { x += g.x; y += g.y; run ||= g.run; } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } const o = { x, y, run, lx: look[0], ly: look[1] }; look[0] = look[1] = 0; return o; }

// ---- words on the screen
let hintT = 0, placeT = 0, sayT = []; const hint = (html, secs = 7) => { const h = $('#hint'); clearTimeout(hintT); if (!html) return h.classList.remove('on'); h.innerHTML = html; h.classList.add('on'); hintT = setTimeout(() => h.classList.remove('on'), secs * 1000); };
function title(name, small) { const p = $('#place'); clearTimeout(placeT); $('b', p).textContent = name; $('span', p).textContent = small; p.classList.add('on'); placeT = setTimeout(() => p.classList.remove('on'), 5200); }
function speak(el, lines) { sayT.forEach(clearTimeout); sayT = []; el.textContent = ''; for (const [who, words, a, b] of lines) sayT.push(setTimeout(() => { el.textContent = `${who}: ${words}`; }, a * 1000), setTimeout(() => { el.textContent = ''; }, (b + 1.1) * 1000)); }
const TIPS = [[0, () => touch() ? 'Left thumb walks, right thumb looks' : '<span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd>walk</span><span><kbd>Mouse</kbd>look</span><span><kbd>Shift</kbd>run</span>'], [34, () => touch() ? 'The map shows all seventeen places' : '<span><kbd>M</kbd>map of all seventeen places</span>'], [90, () => { const what = S.who === 'jack' ? 'opens the lighter' : 'switches on a torch'; return touch() ? `Light ${what}` : `<span><kbd>F</kbd>${what}</span>`; }]];

// ---- what you can do where you stand
function light() { game.light = !game.light; const jack = S.who === 'jack'; if (sound.c) sound.shot(jack ? game.light ? 'lighter' : 'lid' : 'torch', .6); }
const machines = () => game.w.spots.filter((s) => s[0] === 'machine');
function around() {
  const w = game.walk, d = (x, z) => Math.hypot(x - w.x, z - w.z); let here = null, hd = 1; for (const p of PLACES) { const k = d(p.at[0], p.at[1]) / p.r; if (k < hd) { hd = k; here = p; } }
  if (here !== S.here) { S.here = here; if (here) { const fresh = !S.found.has(here.id); S.found.add(here.id); shelf.write(); title(here.name, fresh ? S.found.size === PLACES.length ? 'All seventeen places found' : `${S.found.size} of ${PLACES.length} places found` : here.who); } }
  const fx = Math.sin(w.yaw), fz = Math.cos(w.yaw), m = machines().find(([, x, , z]) => { const q = d(x, z); return q < 1.75 && ((x - w.x) * fx + (z - w.z) * fz) / q > .15; }), by = game.by; const near = by ? { do: 'talk', text: `Talk to ${NAMES[by.name]}` } : m ? { do: 'drink', text: 'Buy a drink' } : here ? { do: 'film', text: 'See it in the film' } : null;
  if (near?.text !== S.near?.text) { S.near = near; const b = $('#act'); b.hidden = !near; if (near) $('span', b).textContent = near.text; }
}
async function act() {
  const n = S.near; if (!n || S.mode !== 'walk') return; if (n.do === 'film') return film(S.here);
  if (n.do === 'drink') { if (S.buying > performance.now()) return; S.buying = performance.now() + 4600; sound.c && sound.shot('coin', .8); await wait(2300); sound.c && sound.shot('thanks', .9); speak($('#say'), [['Vending machine', 'Thank you very much.', 0, 1.6]]); return; }
  if (n.do === 'talk') { const by = game.by; if (S.buying > performance.now()) return; S.buying = performance.now() + 4000; speak($('#say'), (sound.c ? await sound.say(by.say) : lines?.say[by.say]) || []); }
}

// ---- the screens over the street
const SCREENS = ['film', 'map', 'pause']; function only(id) { for (const s of SCREENS) $('#' + s).hidden = s !== id; }
function show(id) { if (S.mode === 'load' || S.mode === 'title') return; S.mode = id; release(); only(id); $('#hud').hidden = true; if (id === 'map') drawMap(); if (id === 'pause') drawPause(); sound.hush(id === 'film' ? .22 : .4); sound.title(false); $(`#${id} [data-do=back]`).focus({ preventScroll: true }); }
function resume() { if (S.mode === 'film') { sound.hushSay(); speak($('#say'), []); $('#film .line').textContent = ''; } S.mode = 'walk'; only(null); $('#hud').hidden = false; sound.hush(1); last = 0; grab(); canvas.focus({ preventScroll: true }); }
let lines = null; fetch('audio/sounds.json').then((r) => r.json()).then((j) => { lines = j; }, () => 0);
async function film(p) { show('film'); const f = $('#film'), img = $('img', f); img.src = `img/${p.id}.webp`; img.alt = `${p.name} in the film`; $('h2', f).textContent = p.name; $('.what', f).textContent = p.what; speak($('.line', f), []); await wait(still ? 0 : 500); if (S.mode !== 'film') return; const L = (sound.c ? await sound.say(p.id) : null) || lines?.say[p.id] || []; if (S.mode === 'film') speakFilm($('.line', f), L); }
function speakFilm(el, L) { sayT.forEach(clearTimeout); sayT = []; L.forEach(([who, words, a]) => sayT.push(setTimeout(() => { el.textContent = `${who}: ${words}`; }, a * 1000))); }
const LEFT = new Set(['lane', 'bar', 'vera', 'police', 'hive', 'avenue', 'hotel', 'arches']);
function drawMap() {
  const w = game.walk, pc = (x, z) => `left:${((x + 106) / 212 * 100).toFixed(2)}%;top:${((z + 126) / 252 * 100).toFixed(2)}%`; const pins = $('#pins'), list = $('#places'); pins.textContent = ''; list.textContent = '';
  for (const p of PLACES) { const got = S.found.has(p.id), mk = (tag) => { const b = document.createElement('button'); b.type = 'button'; if (got) b.classList.add('got'); b.addEventListener('click', () => go(p)); b.setAttribute('aria-label', `Go to ${p.name}${got ? '' : ', not found yet'}`); for (const [e, on] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) b.addEventListener(e, () => tag.classList.toggle('at', !!on)); return b; };
    const pin = document.createElement('button'), b = mk(pin); pin.type = 'button'; pin.style.cssText = pc(p.at[0], p.at[1]); pin.className = (got ? 'got ' : '') + (LEFT.has(p.id) ? 'left' : ''); pin.tabIndex = -1; pin.setAttribute('aria-hidden', 'true'); pin.append(document.createElement('i'), Object.assign(document.createElement('span'), { textContent: p.name })); pin.addEventListener('click', () => go(p)); pins.append(pin); b.textContent = p.name; const li = document.createElement('li'); li.append(b); list.append(li); }
  $('#count').textContent = `${S.found.size} of ${PLACES.length} places found. Choose one to go straight there.`; $('#me').style.cssText = pc(w.x, w.z) + `;transform:rotate(${(Math.PI - w.view).toFixed(3)}rad)`;
}
async function go(p) { $('#black').classList.add('on'); await wait(360); game.put(p.at); S.here = null; S.near = null; $('#act').hidden = true; glide = null; resume(); draw(1 / 60); await wait(90); $('#black').classList.remove('on'); }
function drawPause() {
  $('#full').hidden = !document.documentElement.requestFullscreen; $('#full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen';
  const on = (b, v) => b.setAttribute('aria-pressed', String(!!v)); $$('#swap button').forEach((b) => on(b, b.dataset.swap === S.who)); $$('#pic button').forEach((b) => on(b, b.dataset.level === S.level)); on($('#snd'), S.sound); on($('#sng'), S.songs); $('#sens').value = S.sens; $('#rate').textContent = pace.rate ? `Now: ${{ low: 'light', mid: 'medium', high: 'full' }[game.r.name]}, ${canvas.width} by ${canvas.height} dots, ${Math.round(pace.rate)} pictures a second` : '';
}
addEventListener('click', async (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.who) return begin(d.who); if (d.do === 'back') return resume(); if (d.do === 'map' || d.do === 'pause') return show(d.do); if (d.do === 'light') return light(); if (d.do === 'again') return location.reload(); if (b.id === 'act') return act();
  if (d.swap) { S.who = d.swap; game.start(d.swap); drawPause(); return resume(); } if (d.level) { S.level = d.level; shelf.write(); drawPause(); await quality(d.level === 'auto' ? guess() || 'mid' : d.level); drawPause(); return; }
  if (b.id === 'full') { try { await (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen({ navigationUI: 'hide' })); resume(); } catch { b.textContent = 'Full screen isn’t allowed here'; } return; }
  if (b.id === 'snd') { S.sound = !S.sound; sound.volume(S.sound ? 1 : 0); } if (b.id === 'sng') { S.songs = sound.music = !S.songs; if (!S.songs) sound.title(false); } shelf.write(); drawPause();
});
$('#sens').addEventListener('input', (e) => { S.sens = +e.target.value; shelf.write(); });

// ---- begin: the camera comes down behind the person you chose
function begin(who) {
  if (S.mode !== 'title') return; S.who = who; sound.music = S.songs; sound.start(game.w.spots); sound.volume(S.sound ? 1 : 0); const from = titleView(); game.start(who, back || START); game.step({ x: 0, y: 0, lx: 0, ly: 0 }, 1 / 60); glide = back ? null : { t: 0, secs: still ? .01 : 4.2, from }; S.mode = 'walk'; S.walked = 0; $('#start').classList.add('gone'); $('#start').inert = true; $('#hud').hidden = false; body.classList.add('playing'); sound.ready?.then(() => sound.title(true)); setTimeout(() => sound.title(false), 42000); grab(); setTimeout(() => { $('#start').hidden = true; }, 1000);
}
function titleView() { const t = still ? 0 : t0, tall = innerHeight > innerWidth; return { eye: [-48.7 + .12 * Math.sin(t * .11), 1.46 + .05 * Math.sin(t * .17), -8.8 - 3.2 * (1 - Math.exp(-t * .02))], at: [tall ? -47.6 : -52.4, tall ? 1.2 : 2.5, -40], fov: (tall ? 62 : 50) * Math.PI / 180 }; }

// ---- every picture
let last = 0, tip = 0;
function draw(dt) {
  fit(); const sc = game.scene();
  if (S.mode === 'title') { const v = titleView(); sc.eye = v.eye; sc.fwd = norm(sub(v.at, v.eye)); sc.fov = v.fov; sc.people = []; sc.caps = null; sc.torch = null; }
  else if (glide) { glide.t += dt / glide.secs; const k = ease(0, 1, glide.t), v = glide.from, f0 = norm(sub(v.at, v.eye)); sc.eye = add(v.eye, sub(sc.eye, v.eye), k); sc.eye[0] += Math.sin(k * Math.PI) * -.35; sc.fwd = norm(add([0, 0, 0], add(f0, sub(sc.fwd, f0), k))); sc.fov = mix(v.fov, sc.fov, k); sc.people[0].fade = 1; if (glide.t >= 1) { glide = null; tip = touch() || locked() ? 0 : tip; } }
  game.r.draw(sc);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = last ? Math.min((now - last) / 1000, .25) : 1 / 60; last = now; if (document.hidden || game.r.gl.g.isContextLost()) return; const m = S.mode;
  if (m === 'title') { t0 += dt; game.idle(dt); draw(dt); if (t0 > 1.5) keepPace(dt); return; } if (m !== 'walk') { gamepad(dt); game.trains.step(dt); sound.tick(game, dt); return; }
  const i = input(dt); if (glide) { i.x = i.y = 0; i.lx = i.ly = 0; } const n = dt > .05 ? Math.min(5, Math.ceil(dt / .05)) : 1; let foot = -1; for (let k = 0; k < n; k++) { const f = game.step(k ? { ...i, lx: 0, ly: 0 } : i, dt / n); if (f >= 0) foot = f; } const w = game.walk; if (foot >= 0) sound.foot(S.who, w.speed > 2.4, w.speed, game.world.roof(w.x, w.z) > w.y + 2);
  S.walked += w.speed * dt; if (!glide) { if (tip < TIPS.length && S.walked >= TIPS[tip][0]) { hint(TIPS[tip][1](), 7); tip++; } around(); } sound.tick(game, dt); draw(dt); keepPace(dt);
}
document.addEventListener('visibilitychange', () => { sound.hold(document.hidden); last = 0; if (document.hidden && S.mode === 'walk') show('pause'); });
canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); oops('The picture stopped', 'The graphics card let go of the page. Your found places are kept.'); });
function oops(head, text) { release(); const o = $('#oops'); $('h2', o).textContent = head; $('p', o).textContent = text; o.hidden = false; $('button', o).focus(); }
async function load(data) {
  if (data?.at) back = data.at; if (data?.found) data.found.forEach((f) => S.found.add(f)); if (matchMedia('(pointer: coarse)').matches && !matchMedia('(any-pointer: fine)').matches) body.classList.add('touch');
  const level = S.level === 'auto' ? guess() : S.level; if (!level) return oops('This browser can’t draw the city', 'It needs WebGL 2. A current Chrome, Edge, Firefox or Safari on a computer with a graphics card will do.');
  try { game = new Game(canvas); window.__game = game; let got = 0, all = 0; const bar = $('#load i'), say = $('#load span'); const tick = (n) => { got += n; all ||= Object.values(game.w?.size || {}).reduce((a, b) => a + b, 0); if (all) { const k = Math.min(1, got / all); bar.style.width = `${k * 100}%`; say.textContent = k < 1 ? `${(got / 1e6).toFixed(1)} of ${(all / 1e6).toFixed(1)} MB` : 'Building the city'; } };
    await game.load(tick, level); game.r.name ||= level; game.start('jack', START); S.mode = 'title'; draw(0); await new Promise((r) => requestAnimationFrame(r)); body.classList.remove('loading'); $('#load').classList.add('done'); $$('[data-who]').forEach((b) => { b.disabled = false; }); requestAnimationFrame(frame); for (const n of ['vera', 'mara']) { await wait(120); game.who(n); }
  } catch (e) { console.error(e); oops('The city didn’t load', /nogl/.test(e.message) ? 'This browser can’t draw it. It needs WebGL 2.' : 'Something went wrong on the way. Check the connection and try again.'); }
}
const hot = window.claude?.hot; hot?.snapshot?.(() => ({ at: game?.walk && S.who ? [game.walk.x, game.walk.z, game.walk.view, game.walk.pitch] : null, found: [...S.found] })); hot?.ready ? hot.ready(load) : load(hot?.data ?? {});
window.__walk = { S, sound, pace, go, show, resume, begin, film };
