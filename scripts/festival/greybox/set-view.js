// Shared interactive OrbitControls HUD wrapper for standalone grey-box viewers.
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export const SUITE_LINKS = [
  ['world-view.html', 'Tokyo World Map (25 Sets)'],
  ['boso-view.html', 'Boso Coast Map (s28-s50)'],
  ['inn-view.html', 'Roadside Inn (s30-s49)'],
  ['ishida-view.html', "Ishida's Detectives' Room (s7, s80, s96)"],
  ['bridge-car-view.html', "Ishida's Car — Expressway (s61)"],
  ['yakitori-view.html', 'Yakitori Stall — Jack & Ishida (s23)'],
  ['kaneko-new-view.html', "Kaneko's New Noodle Bar (s100)"],
  ['vera-view.html', "Vera's Apartment 3F (s3-s79)"],
  ['mara-view.html', "Mara's Apartment (s14)"],
  ['ueno-view.html', 'Kato Rental Lockers, Ueno (s63)'],
  ['pachinko-view.html', 'Pachinko Parlour & AC Alley (s63a)'],
  ['hive-walk-view.html', "Jack's Walk to Kaneko's (m18)"],
  ['kurose-street-view.html', 'Black Glass Avenue — Kurose (s77a)'],
  ['rooftop-view.html', "Jack's Building Rooftop (s98)"],
  ['service-view.html', "Mara's Service Room & Lane (s97a)"],
  ['noodle-arch-view.html', 'All-Night Noodle Counter (s22)'],
  ['breakfast-view.html', 'Tiny Breakfast Counter (s25a)'],
  ['s5-view.html', 'Police Reception 1F (s5)'],
  ['kurose-view.html', 'Kurose 40F Penthouse (s51, s83)'],
  ['hive-view.html', 'The Hive & Carpark'],
  ['kaneko-view.html', "Kaneko's Old Counter"],
  ['hotel-view.html', 'Old Hotel by Station'],
  ['toto-view.html', 'Toto Shimbun 5F'],
  ['run-view.html', "Vera's Run Route"],
];

export async function mountViewer(modulePath, currentFile) {
  await import(modulePath);
  const V = window.GB._viewer;
  const { renderer, scene, cam, CAMS, BLOCKS } = V;

  const style = document.createElement('style');
  style.textContent = `
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:100%;height:100%;overflow:hidden;background:#081016;font:12px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#e6dfd3}
    canvas{display:block;width:100vw;height:100vh}
    #ui{position:fixed;top:12px;left:12px;width:280px;max-height:calc(100vh - 24px);display:flex;flex-direction:column;background:rgba(10,17,23,.90);border:1px solid rgba(242,190,104,.28);border-radius:10px;backdrop-filter:blur(8px);overflow:hidden;box-shadow:0 12px 34px rgba(0,0,0,.55);z-index:20}
    #head{padding:9px 12px;background:rgba(242,190,104,.09);border-bottom:1px solid rgba(242,190,104,.22);cursor:pointer;display:flex;justify-content:space-between;align-items:center}
    #head h1{font-size:12.5px;letter-spacing:.35px;color:#f5c76e;text-transform:uppercase}
    #head small{display:block;font-size:9.8px;color:#9eb0bd;margin-top:1px}
    #tbtn{background:none;border:1px solid rgba(242,190,104,.35);color:#f5c76e;border-radius:4px;width:20px;height:20px;cursor:pointer}
    #body{padding:9px;overflow-y:auto;display:flex;flex-direction:column;gap:8px}
    #ui.collapsed #body{display:none}
    .sec{font-size:9.6px;font-weight:700;letter-spacing:.65px;color:#90a6b5;text-transform:uppercase;margin-bottom:3px}
    .grid{display:grid;gap:4px}
    .g2{grid-template-columns:1fr 1fr}.g3{grid-template-columns:repeat(3,1fr)}.g4{grid-template-columns:repeat(4,1fr)}.g5{grid-template-columns:repeat(5,1fr)}
    .chip{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);color:#e2dcd0;padding:4px 3px;border-radius:5px;font-size:10px;cursor:pointer;text-align:center}
    .chip:hover{background:rgba(242,190,104,.16);border-color:rgba(242,190,104,.45)}
    .chip.active{background:#f2be68;color:#14120e;border-color:#f2be68;font-weight:700}
    .checks{display:grid;grid-template-columns:1fr 1fr;gap:3px 8px}
    label.chk{display:flex;align-items:center;gap:5px;font-size:10.5px;color:#d6d0c4;cursor:pointer}
    label.chk input{accent-color:#f2be68}
    select#jump{width:100%;background:#13202a;color:#9ad8f4;border:1px solid rgba(120,196,232,.36);border-radius:5px;padding:5px 6px;font-size:10.5px;cursor:pointer}
    #hud{position:fixed;right:14px;bottom:12px;background:rgba(10,16,22,.84);border:1px solid rgba(242,190,104,.24);border-radius:6px;padding:5px 10px;font-size:10.8px;color:#d9d2c5;pointer-events:none}
    #hud b{color:#f5c76e}
    .links{display:grid;grid-template-columns:1fr 1fr;gap:4px}
    a.lnk{display:block;text-align:center;padding:4px 5px;border-radius:5px;font-size:10px;text-decoration:none;color:#9ad8f4;border:1px solid rgba(120,196,232,.32);background:rgba(80,150,190,.09)}
    a.lnk:hover{background:rgba(120,196,232,.22)}
    #compass{position:fixed;right:14px;top:14px;width:44px;height:44px;border-radius:50%;background:rgba(10,16,22,.84);border:1.5px solid rgba(242,190,104,.55);display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:20}
    #compass svg{width:34px;height:34px}
  `;
  document.head.appendChild(style);

  const ui = document.createElement('div'); ui.id = 'ui';
  const ovHtml = (V.ovs || []).map((o, i) => `<button class="chip${i === 0 ? ' active' : ''}" data-ov="${i}">${o.label}</button>`).join('');
  const ltHtml = (V.lights || []).map(([k, l], i) => `<button class="chip${i === 0 ? ' active' : ''}" data-lt="${k}">${l}</button>`).join('');
  const tgHtml = (V.toggles || []).map(([k, l]) => `<label class="chk"><input type="checkbox" data-tg="${k}" ${V.state[k] ? 'checked' : ''}> ${l}</label>`).join('');
  const optHtml = SUITE_LINKS.map(([h, l]) => `<option value="${h}"${h === currentFile ? ' selected' : ''}>${l}</option>`).join('');
  ui.innerHTML = `
    <div id="head"><div><h1>${V.title || 'Grey-Box Set'}</h1><small>${V.sub || 'True N'}</small></div><button id="tbtn">-</button></div>
    <div id="body">
      <div><div class="sec">Overviews</div><div class="grid g${Math.min(4, Math.max(2, (V.ovs || []).length))}">${ovHtml}</div></div>
      <div><div class="sec">Lighting</div><div class="grid g${Math.min(4, Math.max(2, (V.lights || []).length))}">${ltHtml}</div></div>
      <div><div class="sec">Cameras (${CAMS.length})</div><div class="grid g${CAMS.length >= 9 ? 5 : CAMS.length >= 6 ? 4 : 3}" id="cams"></div></div>
      <div><div class="sec">Blocking (${BLOCKS.length})</div><div class="grid g2" id="blocks"></div></div>
      ${tgHtml ? `<div><div class="sec">Props & Overlays</div><div class="checks">${tgHtml}</div></div>` : ''}
      <div><div class="sec">Switch Set (${SUITE_LINKS.length})</div><select id="jump">${optHtml}</select></div>
      <div class="links"><a class="lnk" href="world-view.html">Tokyo World ↗</a><button class="chip" id="btn-save">Save PNG</button></div>
    </div>`;
  document.body.appendChild(ui);
  const hud = document.createElement('div'); hud.id = 'hud'; document.body.appendChild(hud);
  const comp = document.createElement('div'); comp.id = 'compass'; comp.title = 'True North (-z)';
  comp.innerHTML = '<svg id="comp-svg" viewBox="-18 -18 36 36"><polygon points="0,-14 -4,2 0,-1 4,2" fill="#eb4e4e"/><polygon points="0,14 -3,2 0,4 3,2" fill="#7c909c"/><text x="0" y="-14" text-anchor="middle" dy="10" fill="#f5c76e" font-size="8" font-weight="700" font-family="sans-serif">N</text></svg>';
  document.body.appendChild(comp);
  const compSvg = comp.querySelector('#comp-svg');

  const resize = () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    cam.aspect = window.innerWidth / window.innerHeight;
    cam.updateProjectionMatrix();
  };
  window.addEventListener('resize', resize); resize();

  const ctl = new OrbitControls(cam, renderer.domElement);
  ctl.enableDamping = true; ctl.dampingFactor = 0.08;

  const syncToggles = () => ui.querySelectorAll('[data-tg]').forEach((x) => { x.checked = !!V.state[x.dataset.tg]; });
  const clearAct = () => ui.querySelectorAll('#cams .chip, [data-ov]').forEach((b) => b.classList.remove('active'));

  let curBlkIdx = 0;
  let activeCam = null;
  const goOv = (i) => {
    const o = V.ovs[i]; if (!o) return;
    activeCam = null;
    if (o.blk != null && BLOCKS[o.blk]) { curBlkIdx = o.blk; V.placeBlock(BLOCKS[o.blk]); ui.querySelectorAll('#blocks .chip').forEach((x, j) => x.classList.toggle('active', j === o.blk)); }
    V.onCam?.(null);
    if (o.lt) V.setLight(o.lt);
    if (o.vis) V.applyVis(o.vis);
    syncToggles();
    ui.querySelectorAll('[data-lt]').forEach((x) => x.classList.toggle('active', x.dataset.lt === V.state.light));
    cam.fov = V.lensFov(o.mm || 28, cam.aspect); cam.updateProjectionMatrix();
    cam.position.set(...o.pos); ctl.target.set(...o.target); ctl.update();
    clearAct(); ui.querySelector(`[data-ov="${i}"]`)?.classList.add('active');
    hud.innerHTML = `<b>${o.label}</b> (Drag orbit · Scroll zoom · 1-9 cams · [/] block · R reset)`;
  };
  const goCam = (i) => {
    const c = CAMS[i]; if (!c) return;
    activeCam = c;
    if (BLOCKS[c.blk]) { curBlkIdx = c.blk; V.placeBlock(BLOCKS[c.blk]); ui.querySelectorAll('#blocks .chip').forEach((x, j) => x.classList.toggle('active', j === c.blk)); }
    V.onCam?.(c);
    V.applyVis({ showRoof: true, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: c.ext !== undefined ? !!c.ext : true, showDeck: true });
    syncToggles();
    cam.fov = V.lensFov(c.mm || 28, cam.aspect); cam.updateProjectionMatrix();
    cam.position.set(...c.pos); ctl.target.set(...c.target); ctl.update();
    clearAct(); ui.querySelectorAll('#cams .chip')[i]?.classList.add('active');
    hud.innerHTML = `<b>${c.id}</b> — ${c.name} (${c.mm} mm)`;
  };
  const goBlk = (i) => {
    const bl = BLOCKS[(i + BLOCKS.length) % BLOCKS.length]; if (!bl) return;
    curBlkIdx = (i + BLOCKS.length) % BLOCKS.length;
    V.placeBlock(bl); V.onCam?.(activeCam); syncToggles();
    ui.querySelectorAll('#blocks .chip').forEach((x, j) => x.classList.toggle('active', j === curBlkIdx));
  };
  ui.querySelectorAll('[data-ov]').forEach((b) => b.onclick = () => goOv(+b.dataset.ov));
  ui.querySelectorAll('[data-lt]').forEach((b) => b.onclick = () => {
    V.setLight(b.dataset.lt); ui.querySelectorAll('[data-lt]').forEach((x) => x.classList.toggle('active', x === b));
  });
  ui.querySelectorAll('[data-tg]').forEach((x) => x.onchange = () => { V.setState({ [x.dataset.tg]: x.checked }); });
  ui.querySelector('#jump').onchange = (e) => { if (e.target.value && e.target.value !== currentFile) location.href = e.target.value; };
  ui.querySelector('#head').onclick = () => { ui.classList.toggle('collapsed'); ui.querySelector('#tbtn').textContent = ui.classList.contains('collapsed') ? '+' : '-'; };
  ui.querySelector('#btn-save').onclick = () => {
    renderer.render(scene, cam);
    const a = document.createElement('a');
    a.href = renderer.domElement.toDataURL('image/png');
    a.download = `${(currentFile || 'greybox').replace('-view.html', '')}-${activeCam ? activeCam.id : 'view'}.png`;
    a.click();
  };

  const camsEl = ui.querySelector('#cams');
  CAMS.forEach((c, i) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = c.id; b.title = `${c.name} (${c.mm}mm)`;
    b.onclick = () => goCam(i);
    camsEl.appendChild(b);
  });
  const blkEl = ui.querySelector('#blocks');
  BLOCKS.forEach((bl, i) => {
    const b = document.createElement('button'); b.className = 'chip'; b.textContent = bl.name;
    b.onclick = () => goBlk(i);
    blkEl.appendChild(b);
  });
  window.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '9') { const idx = +e.key - 1; if (idx < CAMS.length) goCam(idx); }
    else if (e.key === '0' && CAMS.length >= 10) goCam(9);
    else if (e.key === '[') goBlk(curBlkIdx - 1);
    else if (e.key === ']') goBlk(curBlkIdx + 1);
    else if (e.key === 'r' || e.key === 'R') goOv(0);
  });

  const dirVec = new V.THREE.Vector3();
  if (V.ovs?.length) goOv(0);
  (function loop() {
    requestAnimationFrame(loop); ctl.update(); renderer.render(scene, cam);
    cam.getWorldDirection(dirVec);
    const yawDeg = Math.atan2(dirVec.x, -dirVec.z) * 180 / Math.PI;
    compSvg.style.transform = `rotate(${(-yawDeg).toFixed(1)}deg)`;
  })();
}
