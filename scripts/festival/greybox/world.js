// Unified 3D Tokyo World Map — mounts ALL 22 standalone grey-box 3D sets directly into
// ONE Three.js scene (via world-three-shim.js).
//
// Coordinates: metres, x = east, y = up, z = south (north = -z).
// ALL 25 sets preserve their true compass north (zero rotation).
//
// EXACT 1:1 STITCHED LINKS (solid):
//   - lane <-> bar    : Okada's bar sits flush at the north end of Scene 1's Kanda backstreet
//                       (lane door x=-0.9, z=-46 -> bar door x=+1.0, z=0 => offset -1.90, 0, -46.15);
//                       the black sedan pulls into the SOUTH mouth on Station Ave facing north.
//   - hotel <-> run   : Old Hotel D_STREET at exact (-5.20, +0.42, -13.00) matching run.js.
//   - run <-> hive    : Continuous N-S Viaduct Road (viaduct west edge flush at x = 62.0);
//                       a smooth 36 m cosine-eased steel-girder grade ramp (z = 42..78) bridges
//                       run.js's y = 4.65..6.25 deck up to hive.js's y = 8.60..10.20 deck.
//   - kaneko c hive   : Full-detail kaneko.js seated inside The Hive's 1F SE corner at exact
//                       (+3.60, 0, 0) local to hive.js (world +50.80, 0, +110.00).
//   - s5 <-> s6       : Kanda Police Station 1F front counter (s5.js, y = 0.14 m) sits directly
//                       beneath 2F interview room (s6.js, y = 3.20 m); north entrance doors align
//                       at x = -48.0, z = 74.0 under the red precinct globe lamp (s93).
//
// COMPRESSED DISTRICT ANCHORS (dashed links — true compass north preserved):
//   - vera            : 3F (y = 5.80 m) inside her 4-storey Showa concrete block squeezed between
//                       two taller newer blocks directly south of the E-W Chuo viaduct (s3/29-30).
//   - office          : 2F (y = 3.70 m) pressed against the E-W Chuo elevated branch (z = -62..-71),
//                       so office's rail height (3.70 + 0.95 = 4.65 m) matches the unified viaduct!
//                       Turned a quarter turn (rotY) since 22 Dec 2026, to match the film's street picture
//                       (412): the window is the street front, facing EAST over the shop's shutter, the
//                       street door and the stairwell are at the front's right-hand (north) end, and the
//                       railway runs along that side. office.js's own "north" (the window) is east here.
//                       Known difference: 412 has a dark third floor; here scene 98's roof is on the
//                       second, so that the trains pass at the roof's eye level.
//   - kurose          : 40F penthouse (compressed y = 26.0 m) atop the newer glass Kurose Development
//                       HQ highrise north of the Chuo viaduct (30.0, 26.0, -88.0), overlooking Kanda
//                       and The Hive due south (s51, s83).
//   - s5 / s6         : Kanda Police Station (1F reception + 2F interview), relocated far SW on
//                       Kanda South Ave (z = 74..91), two full blocks & a commercial screen away
//                       from s1 lane so Mara runs north into Okada's Bar instead of seeing a precinct.
//   - toto            : 5F NW corner (y = 14.00 m) atop Toto Shimbun Tower on Kanda Ave.
//
// Jobs (window.GB.setShot):
//   'plan'   — 0 = full world master plan (north up); 1 = Kanda/Hotel/Office/Vera/Kurose north zoom;
//              2 = Hotel/Run/Toto/Police/Hive south zoom.
//   'over'   — 0 = SW hero night cutaway; 1 = SE Hive->Hotel->Kurose night cutaway;
//              2 = NE elevated night cutaway; 3 = SW overcast day full-shells city view.
//   'places' — 0..24 = one tight 3D showcase shot for each of the 25 mounted places.
//   'links'  — 0..8 = seam & sightline close-ups (lane<->bar, hotel<->run, run<->hive ramp,
//              kaneko c hive, police 1F-3F stack, s1 lane sightline, vera 3F, kurose 40F, Jack's building from the street as in 412).

import * as THREE from 'three-real';

const Q = new URLSearchParams(location.search);
const W = +(Q.get('w') || 1280), H = +(Q.get('h') || 720);

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060b10);
scene.fog = new THREE.FogExp2(0x060b10, 0.0032);

const cam = new THREE.PerspectiveCamera(42, W / H, 0.15, 900);
const ortho = new THREE.OrthographicCamera(-90, 90, 105, -105, 0.5, 400);

const lensFov = (mm) => 2 * Math.atan(24 / (2 * mm)) * 180 / Math.PI;

let seed = 909142;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

// ---------------------------------------------------------------- place registry (world coords, metres)
const PLACES = [
  {
    id: 'run', name: "Vera's Run Route", short: 'Run Route', scenes: 's73–s75',
    pos: [0, 0, 0], color: '#ff5ea8', link: 'anchor', viewPage: 'run-view.html',
    bounds: [-12, -22, 71, 49], labelPos: [30, 12, 0],
    focus: { pos: [26, 24, 24], target: [54, 2, 12] },
    placeCam: { pos: [28, 19, -12], target: [56, 2.0, 20], fov: 48 },
    note: 'Origin anchor (~91 m L-route): Station Ave, red crossing, Viaduct Rd',
  },
  {
    id: 'hotel', name: 'Old Hotel by Station', short: 'Hotel', scenes: 's66, s72–73, s75',
    pos: [-5.20, 0.42, -13.00], color: '#f5be58', link: 'exact', viewPage: 'hotel-view.html',
    bounds: [-10, -17.5, 7, -8.6], labelPos: [-1, 16.5, -13],
    focus: { pos: [-16, 15, 5], target: [-1, 1.5, -12.8] },
    placeCam: { pos: [-14, 14, 4], target: [-1, 1.2, -12.5], fov: 40 },
    note: 'Exact 1:1 stitch to run.js at (-5.20, +0.42, -13.00)',
  },
  {
    id: 'hive', name: 'The Hive & Carpark', short: 'The Hive', scenes: 's15–16, s67–71, s85–92',
    pos: [47.20, 0.00, 110.00], color: '#ff524c', link: 'exact', viewPage: 'hive-view.html',
    bounds: [33.5, 61, 72, 111], labelPos: [46, 22, 100],
    focus: { pos: [14, 28, 134], target: [48, 4, 96] },
    placeCam: { pos: [18, 26, 132], target: [48, 4.5, 96], fov: 44 },
    note: 'Unified 1F/2F/3F/4F + s70 carpark + viaduct flush at x = 62',
  },
  {
    id: 'kaneko', name: "Kaneko's Noodle Bar", short: "Kaneko's", scenes: 's16–20, s55–69, s84, s86',
    pos: [50.80, 0.00, 110.00], color: '#ff9842', link: 'exact', viewPage: 'kaneko-view.html',
    bounds: [48.6, 106.4, 55.7, 110.0], labelPos: [52.2, 5.2, 108.2],
    focus: { pos: [47.5, 6.2, 116.5], target: [52.0, 1.1, 108.2] },
    placeCam: { pos: [48.2, 5.4, 115.6], target: [52.0, 1.1, 108.2], fov: 38 },
    note: 'Inside The Hive 1F SE corner — full kaneko.js (+3.60, 0, 0)',
  },
  {
    id: 'kaneko-new', name: "Kaneko's New Bar", short: "Kaneko's New", scenes: 's100',
    pos: [67.00, 0.14, -49.00], color: '#ff7840', link: 'district', viewPage: 'kaneko-new-view.html',
    bounds: [63.8, -52.2, 70.4, -46.2], labelPos: [67.0, 5.4, -49.0],
    focus: { pos: [77.8, 4.4, -40.8], target: [68.2, 1.6, -49.2] },
    placeCam: { pos: [76.8, 3.6, -42.2], target: [68.0, 1.5, -49.2], fov: 44 },
    note: 's100 brick railway arch under N-S Yamanote (bay z=-54, E-facing)',
  },
  {
    id: 'lane', name: 'Kanda Backstreet', short: 's1 Lane', scenes: 's1, s12, s14a',
    pos: [-48.00, 0.00, -4.00], color: '#ffd866', link: 'exact', viewPage: 'index.html',
    bounds: [-58.3, -50.2, -37.7, 1.0], labelPos: [-48, 12.5, -24],
    focus: { pos: [-38, 18, 12], target: [-48, 2.0, -24] },
    placeCam: { pos: [-47.3, 2.3, -6.2], target: [-48.2, 1.8, -38], fov: 48 },
    note: 's1 backstreet: sedan stops S mouth; Okada Bar at N end',
  },
  {
    id: 'bar', name: "Okada's Small Bar", short: "Okada's Bar", scenes: 's2, s8, s27a, s64, s81',
    pos: [-49.90, 0.00, -50.15], color: '#ffae52', link: 'exact', viewPage: 'bar.html',
    bounds: [-51.9, -60.8, -47.9, -50.0], labelPos: [-49.9, 9.0, -55],
    focus: { pos: [-43.5, 11.2, -38.5], target: [-49.2, 1.3, -53.2] },
    placeCam: { pos: [-44.2, 10.2, -39.5], target: [-49.4, 1.3, -53.6], fov: 42 },
    note: '1:1 stitch at N end of s1 lane + 2.2 m E side passage',
  },
  {
    id: 'vera', name: "Vera's Apartment (3F)", short: "Vera's Home", scenes: 's3–4, s36, s52–53, s65, s76, s78–79',
    pos: [-10.80, 5.80, -52.80], color: '#f0b86e', link: 'district', viewPage: 'vera-view.html',
    bounds: [-14.4, -56.2, -7.2, -48.8], labelPos: [-10.8, 13.0, -52.8],
    focus: { pos: [-17.5, 13.2, -43.5], target: [-10.8, 6.9, -52.2] },
    placeCam: { pos: [-16.6, 12.2, -44.6], target: [-10.6, 6.8, -52.2], fov: 40 },
    note: '3F (y=5.80 m) 4-storey Showa block south of Chuo viaduct',
  },
  {
    id: 'office', name: "Jack's Office (2F)", short: "Jack's Office", scenes: 's10–11, s18, s21',
    pos: [18.00, 3.70, -57.50], rotY: -Math.PI / 2, color: '#58d6b8', link: 'district', viewPage: 'office.html',
    bounds: [15.7, -63.2, 21.7, -55.3], labelPos: [18.0, 12.0, -58.5],
    focus: { pos: [28.5, 12.5, -48.5], target: [18.2, 4.7, -58.3] },
    placeCam: { pos: [26.6, 11.6, -49.6], target: [18.2, 4.7, -58.5], fov: 40 },
    note: '2F (y=3.70 m), window over the street (E), stairwell against the Chuo viaduct (N)',
  },
  {
    id: 'kurose', name: 'Kurose Penthouse (40F)', short: 'Kurose HQ', scenes: 's51, s83',
    pos: [30.00, 26.00, -88.00], color: '#e6c68a', link: 'district', viewPage: 'kurose-view.html',
    bounds: [24.0, -93.0, 36.0, -83.0], labelPos: [30.0, 33.5, -88.0],
    focus: { pos: [18.5, 36.5, -74.5], target: [30.0, 27.2, -88.0] },
    placeCam: { pos: [19.8, 35.2, -76.2], target: [30.0, 27.2, -88.0], fov: 40 },
    note: '40F penthouse (compressed y=26 m) atop newer glass tower N of Chuo',
  },
  {
    id: 's5', name: 'Police Reception (1F)', short: 's5 Reception', scenes: 's5, s93–94',
    pos: [-45.80, 0.14, 77.20], color: '#52d8b4', link: 'exact', viewPage: 's5-view.html',
    bounds: [-50.5, 74.0, -41.5, 80.5], labelPos: [-46.0, 5.4, 76.5],
    focus: { pos: [-54.5, 7.6, 70.0], target: [-46.0, 1.4, 77.2] },
    placeCam: { pos: [-53.2, 6.2, 71.2], target: [-45.8, 1.4, 77.2], fov: 42 },
    note: '1F front counter directly under s6 (2F); N doors + red lamp (far SW)',
  },
  {
    id: 's6', name: 'Police Interview (2F)', short: 's6 Police', scenes: 's6',
    pos: [-48.00, 3.20, 82.00], color: '#6cb8ff', link: 'district', viewPage: 's6.html',
    bounds: [-56, 74, -40, 91], labelPos: [-48.0, 11.5, 83.8],
    focus: { pos: [-56.5, 12.0, 93.5], target: [-48.0, 4.3, 82.0] },
    placeCam: { pos: [-54.8, 10.2, 91.2], target: [-48.0, 4.3, 81.8], fov: 38 },
    note: '2F (y=3.20 m) Kanda Police Station on Precinct Ave, above s5',
  },
  {
    id: 'toto', name: 'Toto Shimbun (5F)', short: 'Toto Shimbun', scenes: 's53a, s82, s82a',
    pos: [-6.00, 14.00, 58.00], color: '#6ee2f0', link: 'district', viewPage: 'toto-view.html',
    bounds: [-10.8, 50.4, 1.1, 66.4], labelPos: [-4.8, 21.5, 58.0],
    focus: { pos: [-22, 29, 76], target: [-5, 15.2, 57.5] },
    placeCam: { pos: [-20, 27.5, 74.5], target: [-5, 15.2, 57.5], fov: 40 },
    note: '5F NW corner (y=14.0 m) newsroom tower overlooking Kanda Ave',
  },
  {
    id: 'ishida', name: "Ishida's Office (3F)", short: 'Ishida 3F', scenes: 's7, s80, s96',
    pos: [-48.00, 5.80, 82.00], color: '#74e8a8', link: 'exact', viewPage: 'ishida-view.html',
    bounds: [-53.9, 76.5, -42.1, 87.5], labelPos: [-48.0, 12.2, 82.0],
    focus: { pos: [-59.0, 14.8, 93.0], target: [-48.0, 6.9, 82.0] },
    placeCam: { pos: [-58.0, 14.0, 92.2], target: [-48.0, 6.8, 82.0], fov: 40 },
    note: '3F Detectives Room (y=5.80 m) directly atop s6 (2F) & s5 (1F)',
  },
  {
    id: 'bridge-car', name: "Ishida's Car", short: 'Bridge Car', scenes: 's61',
    pos: [74.20, 0.14, -68.00], color: '#46c89a', link: 'district', viewPage: 'bridge-car-view.html',
    bounds: [72.8, -70.6, 75.6, -65.4], labelPos: [74.2, 4.2, -68.0],
    focus: { pos: [79.5, 3.6, -74.5], target: [74.2, 1.0, -68.0] },
    placeCam: { pos: [79.2, 3.2, -74.0], target: [74.2, 1.0, -68.0], fov: 38 },
    note: 'RHD bottle-green saloon parked at E viaduct service-road kerb',
  },
  {
    id: 'yakitori', name: 'Yakitori Stall', short: 'Yakitori', scenes: 's23',
    pos: [67.00, 0.14, -79.00], color: '#ff5c3c', link: 'district', viewPage: 'yakitori-view.html',
    bounds: [63.4, -83.6, 70.8, -74.4], labelPos: [67.0, 8.8, -79.0],
    focus: { pos: [75.8, 3.8, -73.0], target: [67.2, 1.6, -79.0] },
    placeCam: { pos: [75.2, 3.4, -73.6], target: [67.2, 1.5, -79.0], fov: 40 },
    note: 'Jack & Ishida meal under N-S Yamanote (bay z=-84, E-facing)',
  },
  {
    id: 'mara', name: "Mara's Apartment (2F)", short: "Mara's Home", scenes: 's14',
    pos: [-19.20, 3.00, -37.50], color: '#f2c879', link: 'district', viewPage: 'mara-view.html',
    bounds: [-21.1, -39.6, -17.3, -35.4], labelPos: [-19.2, 7.6, -37.5],
    focus: { pos: [-24.0, 7.4, -32.2], target: [-19.2, 4.0, -37.5] },
    placeCam: { pos: [-23.8, 7.2, -32.5], target: [-19.2, 4.0, -37.5], fov: 40 },
    note: '2F tatami studio (y=3.0 m) w/ wall of drawings & mini-fridge',
  },
  {
    id: 'ueno', name: 'Kato Lockers #114', short: 'Ueno Lockers', scenes: 's63, s63a',
    pos: [67.00, 0.14, -99.00], color: '#78b89a', link: 'district', viewPage: 'ueno-view.html',
    bounds: [64.8, -102.8, 69.2, -95.2], labelPos: [67.0, 8.8, -99.0],
    focus: { pos: [74.5, 5.2, -92.5], target: [67.0, 1.4, -99.0] },
    placeCam: { pos: [73.8, 4.8, -93.0], target: [67.0, 1.3, -99.0], fov: 40 },
    note: 'Brick barrel-vault locker tunnel (bay z=-104, Ueno anchor)',
  },
  {
    id: 'rooftop', name: "Jack's Rooftop", short: 'Jack Roof', scenes: 's98',
    pos: [18.00, 6.65, -57.50], color: '#a8e4d4', link: 'exact', viewPage: 'rooftop-view.html',
    bounds: [14.4, -60.4, 21.6, -54.6], labelPos: [18.0, 10.6, -57.5],
    focus: { pos: [10.8, 11.4, -50.8], target: [18.0, 7.6, -57.5] },
    placeCam: { pos: [11.2, 11.0, -51.4], target: [18.0, 7.6, -57.5], fov: 40 },
    note: 'Directly atop office.js (y=6.65 m) overlooking E-W Chuo tracks',
  },
  {
    id: 'service', name: "Mara's Service Room", short: 'Service Room', scenes: 's97a',
    pos: [29.00, 0.14, 96.00], color: '#e8a87c', link: 'district', viewPage: 'service-view.html',
    bounds: [26.5, 93.6, 31.5, 98.4], labelPos: [29.0, 5.4, 96.0],
    focus: { pos: [22.8, 5.4, 102.0], target: [29.0, 1.0, 96.0] },
    placeCam: { pos: [23.2, 5.0, 101.6], target: [29.0, 1.0, 96.0], fov: 40 },
    note: "Kaneko's tatami back room & rain lane W of The Hive",
  },
  {
    id: 'noodle-arch', name: 'All-Night Noodle Arch', short: 'Noodle Arch', scenes: 's22',
    pos: [67.00, 0.14, -89.00], color: '#86d4be', link: 'district', viewPage: 'noodle-arch-view.html',
    bounds: [64.4, -92.6, 69.6, -85.4], labelPos: [67.0, 8.8, -89.0],
    focus: { pos: [74.5, 5.2, -82.8], target: [67.0, 1.4, -89.0] },
    placeCam: { pos: [73.8, 4.8, -83.4], target: [67.0, 1.3, -89.0], fov: 40 },
    note: 'Green-tile brick arch counter (bay z=-94, under tracks)',
  },
  {
    id: 'breakfast', name: 'Breakfast Counter', short: 'Breakfast', scenes: 's25a',
    pos: [47.20, 0.14, -36.00], color: '#e8c484', link: 'district', viewPage: 'breakfast-view.html',
    bounds: [45.4, -38.8, 49.0, -33.2], labelPos: [47.2, 5.2, -36.0],
    focus: { pos: [41.5, 5.2, -30.5], target: [47.2, 1.2, -36.0] },
    placeCam: { pos: [42.0, 4.8, -31.0], target: [47.2, 1.2, -36.0], fov: 40 },
    note: 'Tiny retro Showa kissaten counter beside Kanda Station',
  },
  {
    id: 'pachinko', name: 'Pachinko & AC Alley', short: 'Pachinko', scenes: 's63a',
    pos: [67.00, 0.14, -109.00], color: '#ff5eb4', link: 'exact', viewPage: 'pachinko-view.html',
    bounds: [54.4, -111.5, 71.2, -106.5], labelPos: [62.8, 8.8, -109.0],
    focus: { pos: [52.0, 12.8, -99.5], target: [62.5, 1.3, -109.0] },
    placeCam: { pos: [53.0, 12.2, -100.2], target: [62.5, 1.2, -109.0], fov: 40 },
    note: 'E-W brick vault (22 machines) + W AC alley N of ueno.js',
  },
  {
    id: 'hive-walk', name: "Walk to Kaneko's", short: 'Hive Walk', scenes: 'm18',
    pos: [15.50, 0.14, 95.00], color: '#4ee6a8', link: 'district', viewPage: 'hive-walk-view.html',
    bounds: [12.5, 82.8, 18.5, 109.2], labelPos: [7.5, 7.6, 91.5],
    focus: { pos: [28.5, 16.5, 114.5], target: [15.5, 1.4, 95.0] },
    placeCam: { pos: [27.5, 15.2, 113.2], target: [15.5, 1.3, 95.0], fov: 42 },
    note: '4-stage cutscene: stairwell -> Chuo -> underpass -> arcade',
  },
  {
    id: 'kurose-street', name: 'Black Glass Avenue', short: 'Black Glass', scenes: 's77a',
    pos: [-29.00, 0.00, -89.00], color: '#58c0ff', link: 'district', viewPage: 'kurose-street-view.html',
    bounds: [-33.9, -100.5, -24.1, -77.5], labelPos: [-29.0, 8.2, -89.0],
    focus: { pos: [-21.5, 9.2, -73.0], target: [-29.0, 1.2, -89.0] },
    placeCam: { pos: [-22.2, 8.4, -74.0], target: [-29.0, 1.2, -89.0], fov: 40 },
    note: 'Pre-dawn Kanda Ave: Kurose black sedan pacing Jack',
  },
];
const PLACE_BY_ID = Object.fromEntries(PLACES.map((p) => [p.id, p]));

// ---------------------------------------------------------------- material & geometry helpers
const mats = {};
const mat = (hex, opts = {}) => {
  const k = hex + JSON.stringify(opts);
  return mats[k] || (mats[k] = new THREE.MeshLambertMaterial({ color: hex, ...opts }));
};
const glow = (hex, opts = {}) => new THREE.MeshBasicMaterial({ color: hex, ...opts });
const toMat = (m) => (Array.isArray(m) ? m.map((e) => (typeof e === 'number' ? mat(e) : e)) : typeof m === 'number' ? mat(m) : m);

function makeTex(w, h, draw, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (rx !== 1 || ry !== 1) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(rx, ry);
  }
  return t;
}
function box(w, h, d, x, y, z, m, { cast = false, recv = true, parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toMat(m));
  o.position.set(x, y, z);
  o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.castShadow = cast; o.receiveShadow = recv;
  parent.add(o);
  return o;
}
function slab(x0, x1, y0, y1, z0, z1, m, opts = {}) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, m, opts);
}
function plane(w, h, m, x, y, z, rx = 0, ry = 0, parent = scene) {
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), toMat(m));
  o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, 0);
  o.receiveShadow = true; parent.add(o);
  return o;
}
function cyl(rt, rb, h, x, y, z, m, { seg = 8, cast = false, parent = scene, rx = 0, ry = 0, rz = 0 } = {}) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), toMat(m));
  o.position.set(x, y, z); o.rotation.order = 'YXZ'; o.rotation.set(rx, ry, rz);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o);
  return o;
}
function addWire(a, b, sag = 0.55, parent = scene, hex = 0x161c22) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().lerp(vb, 0.5); mid.y -= sag;
  const pts = new THREE.QuadraticBezierCurve3(va, mid, vb).getPoints(10);
  parent.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: hex, transparent: true, opacity: 0.72 })));
}
const puddleMats = {};
function makePuddleMat(r, g, b, op = 0.24) {
  const k = `${r},${g},${b},${op}`;
  if (puddleMats[k]) return puddleMats[k];
  const t = makeTex(128, 128, (ctx) => {
    const gr = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, `rgba(${r},${g},${b},${op})`);
    gr.addColorStop(0.5, `rgba(${r},${g},${b},${op * 0.4})`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 128, 128);
  });
  return (puddleMats[k] = new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }));
}
function drawStrokes(g, strokes, cx, cy, sz, col, lw = 4) {
  g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.lineJoin = 'round';
  for (const pts of strokes) {
    g.beginPath();
    pts.forEach((p, i) => {
      const x = cx + (p[0] - 0.5) * sz, y = cy + (p[1] - 0.5) * sz;
      if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
    });
    g.stroke();
  }
}

// ---------------------------------------------------------------- procedural city textures
const asphaltMat = new THREE.MeshLambertMaterial({
  map: makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#182026'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) {
      const v = 18 + Math.floor(rnd() * 20);
      g.fillStyle = `rgb(${v},${v + 5},${v + 10})`;
      g.fillRect(Math.floor(rnd() * w), Math.floor(rnd() * h), 2, 2);
    }
    for (let i = 0; i < 14; i++) {
      const px = rnd() * w, py = rnd() * h, pr = 14 + rnd() * 34;
      const gr = g.createRadialGradient(px, py, 2, px, py, pr);
      gr.addColorStop(0, 'rgba(66,94,116,0.20)'); gr.addColorStop(1, 'rgba(66,94,116,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
    }
  }, 18, 22),
});
const walkMat = mat(0x28323a);
const kerbMat = mat(0x3e4b54);

const facadeMats = [];
function makeFacadeMat(baseHex, litHex, cols, rows, litProb, coolHex = null, emissiveStr = 0.72) {
  const cDif = document.createElement('canvas'); cDif.width = 256; cDif.height = 256;
  const cEmi = document.createElement('canvas'); cEmi.width = 256; cEmi.height = 256;
  const gd = cDif.getContext('2d'), ge = cEmi.getContext('2d');
  gd.fillStyle = baseHex; gd.fillRect(0, 0, 256, 256);
  ge.fillStyle = '#000000'; ge.fillRect(0, 0, 256, 256);
  gd.fillStyle = 'rgba(0,0,0,0.28)';
  const cw = 256 / cols, rh = 256 / rows;
  for (let r = 0; r < rows; r++) gd.fillRect(0, r * rh, 256, 3);
  for (let c = 0; c < cols; c++) gd.fillRect(c * cw, 0, 3, 256);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const lit = rnd() < litProb;
      const col = lit ? (coolHex && rnd() < 0.38 ? coolHex : litHex) : '#18222c';
      const x = c * cw + cw * 0.16, y = r * rh + rh * 0.24, w = cw * 0.68, h = rh * 0.52;
      gd.fillStyle = col; gd.fillRect(x, y, w, h);
      if (lit) { ge.fillStyle = col; ge.fillRect(x, y, w, h); }
    }
  }
  const map = new THREE.CanvasTexture(cDif); map.colorSpace = THREE.SRGBColorSpace;
  const emissiveMap = new THREE.CanvasTexture(cEmi); emissiveMap.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshLambertMaterial({ map, emissive: 0xffffff, emissiveMap, emissiveIntensity: emissiveStr });
  m.userData.baseEmissive = emissiveStr;
  facadeMats.push(m);
  return m;
}
const hotelCrownMat = makeFacadeMat('#3f3d3a', '#f0b868', 6, 4, 0.45, null, 0.85);
const totoPodiumMat = makeFacadeMat('#253646', '#7ecad8', 6, 4, 0.55, '#cce6ec', 0.82);
const policeFacMat = makeFacadeMat('#3e4850', '#b4d8e8', 5, 1, 0.38, '#7ab8dc', 0.70);
const shawaFacMat = makeFacadeMat('#383c3a', '#dfb06a', 3, 1, 0.40, null, 0.78);
const fillerDarkMat = makeFacadeMat('#1e2a34', '#66a0be', 6, 4, 0.28, '#e0ac62', 0.68);
const fillerWarmMat = makeFacadeMat('#272e34', '#e0ac62', 5, 3, 0.30, '#6298b4', 0.65);
const fillerGlassMat = makeFacadeMat('#15222e', '#7cc2dc', 8, 5, 0.34, '#e6c278', 0.72);
const fillerTileMat = makeFacadeMat('#302f2e', '#e2b26a', 5, 4, 0.26, '#84b4c4', 0.64);

const roofTarMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#1f2830'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 240; i++) {
      const v = 24 + Math.floor(rnd() * 14); g.fillStyle = `rgb(${v},${v + 4},${v + 7})`;
      g.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 6, 4 + rnd() * 6);
    }
    g.strokeStyle = 'rgba(10,14,18,0.45)'; g.lineWidth = 2;
    for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  }, 2, 2),
});
const shutterMat = new THREE.MeshLambertMaterial({
  map: makeTex(64, 64, (g, w, h) => {
    g.fillStyle = '#384248'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 6) { g.fillStyle = '#242c30'; g.fillRect(0, y, w, 2); }
  }, 2, 1),
});
const makeAwningMat = (c1, c2) => new THREE.MeshLambertMaterial({
  map: makeTex(64, 32, (g, w, h) => {
    for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16) % 2 ? c2 : c1; g.fillRect(x, 0, 16, h); }
  }, 2, 1),
});
const awningBlue = makeAwningMat('#1e3d62', '#8ea8c2');
const awningRed = makeAwningMat('#682222', '#c89e8c');
const awningTeal = makeAwningMat('#1f4e52', '#9ab8b8');
const awningDark = makeAwningMat('#252b30', '#444e54');

const brickArchMat = new THREE.MeshLambertMaterial({
  map: makeTex(256, 128, (g, w, h) => {
    g.fillStyle = '#3c2a24'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 10) for (let x = (y % 20 ? 0 : -12); x < w; x += 24) {
      g.fillStyle = ((x + y) % 3 === 0) ? '#4b342c' : '#32221c';
      g.fillRect(x + 1, y + 1, 22, 8);
    }
    // Recessed dark arch bay
    g.fillStyle = '#181c20'; g.beginPath(); g.arc(128, 72, 46, Math.PI, 0); g.lineTo(174, 128); g.lineTo(82, 128); g.closePath(); g.fill();
    g.strokeStyle = '#5c4238'; g.lineWidth = 4; g.beginPath(); g.arc(128, 72, 48, Math.PI, 0); g.stroke();
    // Glowing warm shuttered izakaya window inside arch
    g.fillStyle = '#5c4224'; g.fillRect(98, 78, 60, 44);
    g.fillStyle = '#f0b860'; g.fillRect(104, 84, 22, 18); g.fillRect(130, 84, 22, 18);
  }, 1, 1),
});
const policeFloorMat = new THREE.MeshLambertMaterial({
  map: makeTex(256, 256, (g, w, h) => {
    g.fillStyle = '#252f36'; g.fillRect(0, 0, w, h);
    // Painted 2F precinct corridor & adjacent office bay lines so s6 sits inside a real cutaway floor!
    g.fillStyle = '#2e3a42'; g.fillRect(28, 28, 200, 38); // north corridor
    g.fillStyle = '#2b363e'; g.fillRect(20, 74, 62, 152); // west detective bay
    g.fillStyle = '#2b363e'; g.fillRect(174, 74, 62, 152); // east records bay
    g.fillStyle = '#2b363e'; g.fillRect(92, 186, 72, 44); // south holding bay
    g.strokeStyle = '#5a7284'; g.lineWidth = 3;
    g.strokeRect(12, 12, 232, 232);
    g.strokeRect(20, 74, 62, 152); g.strokeRect(174, 74, 62, 152); g.strokeRect(92, 186, 72, 44);
    // Tiny schematic desks inside east/west bays
    g.fillStyle = '#3c4c56';
    for (const y of [92, 134, 176]) { g.fillRect(32, y, 36, 18); g.fillRect(186, y, 36, 18); }
  }),
});
function makeBladeMat(bg, fg, border, lines) {
  return new THREE.MeshBasicMaterial({
    map: makeTex(64, 192, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = border; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
      g.fillStyle = fg; g.font = 'bold 20px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const step = (h - 24) / lines.length;
      lines.forEach((t, i) => g.fillText(t, w / 2, 18 + step * (i + 0.5)));
    }),
  });
}
const bladeMats = [
  makeBladeMat('#240d10', '#ffe6c8', '#ff5244', ['R', 'A', 'M', 'E', 'N']),
  makeBladeMat('#0d1e2b', '#c6f2ff', '#42c4f0', ['C', 'O', 'F', 'F', 'E', 'E']),
  makeBladeMat('#261808', '#ffdc96', '#ffaa38', ['B', 'A', 'R', '2', 'F']),
  makeBladeMat('#102418', '#c8ffda', '#48d67c', ['2', '4', 'H']),
  makeBladeMat('#1b1228', '#f0d4ff', '#b26eff', ['H', 'O', 'T', 'E', 'L']),
  makeBladeMat('#281010', '#fff0e0', '#e83c38', ['B', 'O', 'O', 'K', 'S']),
];
const policeBladeMat = makeBladeMat('#102238', '#eaf4ff', '#58b0ff', ['P', 'O', 'L', 'I', 'C', 'E']);
const barSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(192, 64, (g, w, h) => {
    g.fillStyle = '#241408'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffb85c'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#ffe2a6'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('OKADA BAR', w / 2, h / 2 + 1);
  }),
});
function makeBillboardMat(bg, accent, title, sub) {
  return new THREE.MeshBasicMaterial({
    map: makeTex(256, 96, (g, w, h) => {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = accent; g.lineWidth = 5; g.strokeRect(4, 4, w - 8, h - 8);
      g.fillStyle = accent; g.fillRect(10, 10, 12, h - 20);
      g.fillStyle = '#f2f6f8'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(title, w / 2 + 6, 38);
      g.fillStyle = accent; g.font = 'bold 14px sans-serif'; g.fillText(sub, w / 2 + 6, 68);
    }),
  });
}
const billboardMats = [
  makeBillboardMat('#0e1c28', '#52d6f4', 'KANDA', 'ELECTRONICS'),
  makeBillboardMat('#141c2c', '#9ec2f0', 'MARUNOUCHI', 'TRUST · 1958'),
  makeBillboardMat('#1c1808', '#ffbe4a', 'SHOWA', 'OPTICS · 1964'),
  makeBillboardMat('#0c2018', '#5ae090', 'ASAHI', 'COFFEE ROAST'),
];

const girderMat = new THREE.MeshLambertMaterial({
  map: makeTex(256, 64, (g, w, h) => {
    g.fillStyle = '#2d373d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1c2327'; g.fillRect(0, 0, w, 7); g.fillRect(0, h - 7, w, 7);
    g.fillStyle = '#3f4b52';
    for (let x = 0; x < w; x += 24) g.fillRect(x, 7, 3, h - 14);
  }, 16, 1),
});
const trainMatYamanote = new THREE.MeshBasicMaterial({
  map: makeTex(512, 96, (g, w, h) => {
    g.fillStyle = '#8b969c'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#6db33f'; g.fillRect(0, 56, w, 12); // Yamanote green stripe
    g.fillStyle = '#ffe29c';
    for (let x = 14; x < w - 14; x += 42) g.fillRect(x, 22, 30, 26);
  }),
});
const trainMatChuo = new THREE.MeshBasicMaterial({
  map: makeTex(512, 96, (g, w, h) => {
    g.fillStyle = '#9aa2a8'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e86820'; g.fillRect(0, 56, w, 12); // Chuo rapid orange stripe
    g.fillStyle = '#ffe6aa';
    for (let x = 14; x < w - 14; x += 42) g.fillRect(x, 22, 30, 26);
  }),
});
const policeSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(256, 64, (g, w, h) => {
    g.fillStyle = '#13273d'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#66b2ff'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#eef6ff'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KANDA POLICE', w / 2, h / 2 + 1);
  }),
});
const stationSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(256, 64, (g, w, h) => {
    g.fillStyle = '#eef2ee'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#5ba832'; g.fillRect(0, 44, w, 10);
    g.fillStyle = '#e86820'; g.fillRect(0, 54, w, 6);
    g.fillStyle = '#142018'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KANDA STA.', w / 2, 23);
  }),
});
const totoSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(384, 88, (g, w, h) => {
    g.fillStyle = '#10202e'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#6ee2f0'; g.lineWidth = 4; g.strokeRect(3, 3, w - 6, h - 6);
    // Procedural 東都新聞 strokes + ASCII subtitle
    drawStrokes(g, [[[0.2,0.22],[0.8,0.22]],[[0.26,0.38],[0.74,0.38],[0.74,0.66],[0.26,0.66],[0.26,0.38]],[[0.26,0.52],[0.74,0.52]],[[0.5,0.08],[0.5,0.92]],[[0.5,0.66],[0.2,0.88]],[[0.5,0.66],[0.8,0.88]]], 58, 34, 40, '#e8f6fa', 3.5);
    drawStrokes(g, [[[0.18,0.24],[0.52,0.24]],[[0.35,0.12],[0.35,0.40]],[[0.12,0.40],[0.58,0.40]],[[0.24,0.54],[0.52,0.54],[0.52,0.86],[0.24,0.86],[0.24,0.54]],[[0.66,0.18],[0.86,0.18],[0.72,0.42],[0.86,0.64],[0.68,0.68]],[[0.66,0.18],[0.66,0.90]]], 114, 34, 40, '#e8f6fa', 3.5);
    drawStrokes(g, [[[0.28,0.12],[0.28,0.26]],[[0.14,0.26],[0.46,0.26]],[[0.14,0.48],[0.46,0.48]],[[0.30,0.48],[0.30,0.88]],[[0.16,0.64],[0.44,0.64]],[[0.58,0.22],[0.86,0.18]],[[0.58,0.22],[0.58,0.88]],[[0.58,0.48],[0.88,0.48]],[[0.76,0.48],[0.76,0.88]]], 170, 34, 40, '#e8f6fa', 3.5);
    drawStrokes(g, [[[0.16,0.14],[0.16,0.88]],[[0.16,0.14],[0.44,0.14],[0.44,0.40],[0.16,0.40]],[[0.84,0.14],[0.84,0.88]],[[0.56,0.14],[0.84,0.14]],[[0.56,0.14],[0.56,0.40],[0.84,0.40]],[[0.34,0.54],[0.66,0.54],[0.66,0.84],[0.34,0.84],[0.34,0.54]],[[0.34,0.68],[0.66,0.68]]], 226, 34, 40, '#e8f6fa', 3.5);
    g.fillStyle = '#9be8f2'; g.font = 'bold 20px sans-serif'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('TOTO', 268, 28);
    g.font = 'bold 14px sans-serif'; g.fillText('SHIMBUN', 268, 50);
    g.fillStyle = '#6c8a96'; g.font = '11px sans-serif'; g.textAlign = 'center';
    g.fillText('EDITORIAL DEPT. 5F', 140, 72);
  }),
});
const kuroseGlassMat = new THREE.MeshLambertMaterial({
  map: makeTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#304456'); gr.addColorStop(1, '#1a2834');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // Sleek modern curtain-wall glass bands + crisp anodized mullions
    let s = 91;
    const r = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let y = 0; y < h; y += 24) {
      g.fillStyle = '#141e26'; g.fillRect(0, y, w, 5); // spandrel band
      const litBand = r() > 0.62;
      for (let x = 0; x < w; x += 32) {
        if (litBand && r() > 0.25) {
          g.fillStyle = r() > 0.7 ? 'rgba(232,206,158,0.52)' : 'rgba(168,208,228,0.46)';
          g.fillRect(x + 2, y + 6, 28, 16);
        } else {
          g.fillStyle = 'rgba(110,146,172,0.16)';
          g.fillRect(x + 2, y + 6, 28, 16);
        }
        g.fillStyle = '#4c6070'; g.fillRect(x, y, 2, 24);
      }
    }
  }, 1, 2),
});
const kuroseSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(384, 72, (g, w, h) => {
    g.fillStyle = '#0e141a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#e6c68a'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#f4efe4'; g.font = 'bold 28px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('KUROSE', w / 2, 27);
    g.fillStyle = '#e6c68a'; g.font = 'bold 12px sans-serif';
    g.fillText('DEVELOPMENT HQ  ·  40F', w / 2, 53);
  }),
});
const helipadMat = new THREE.MeshLambertMaterial({
  map: makeTex(128, 128, (g, w, h) => {
    g.fillStyle = '#242e36'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d4b46c'; g.lineWidth = 5;
    g.beginPath(); g.arc(w / 2, h / 2, 42, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#d4b46c'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('H', w / 2, h / 2 + 2);
  }),
});
const hotelSignMat = new THREE.MeshBasicMaterial({
  map: makeTex(256, 56, (g, w, h) => {
    g.fillStyle = '#1c1814'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d8a258'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#f6d394'; g.font = 'bold 24px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('STATION HOTEL', w / 2, h / 2 + 1);
  }),
});

// ---------------------------------------------------------------- unified world groups
const infraGrp = new THREE.Group(); scene.add(infraGrp);     // ground, roads, sidewalks
const viaductGrp = new THREE.Group(); scene.add(viaductGrp); // unified N-S & E-W viaduct + grade ramp
const podiumGrp = new THREE.Group(); scene.add(podiumGrp);   // permanent structural podiums under elevated sets
const shellsGrp = new THREE.Group(); scene.add(shellsGrp);   // toggleable upper crowns / roofs / caps
const cityGrp = new THREE.Group(); scene.add(cityGrp);       // toggleable low-profile surrounding Tokyo blocks
const routesGrp = new THREE.Group(); scene.add(routesGrp);   // story routes + dashed district links
const rainGrp = new THREE.Group(); scene.add(rainGrp);       // unified district rain
const mountsGrp = new THREE.Group(); scene.add(mountsGrp);   // the 9 mounted real sets!

// 1. Unified wet asphalt ground plane & connecting sidewalks/roads
{
  slab(-135, 140, -0.55, -0.025, -135, 165, asphaltMat, { parent: infraGrp });

  const addWalk = (x0, x1, z0, z1) => {
    slab(x0, x1, -0.02, 0.14, z0, z1, walkMat, { parent: infraGrp });
    slab(x0, x1, -0.02, 0.148, z1 - 0.18, z1, kerbMat, { parent: infraGrp });
    slab(x0, x1, -0.02, 0.148, z0, z0 + 0.18, kerbMat, { parent: infraGrp });
    slab(x0, x0 + 0.18, -0.02, 0.148, z0, z1, kerbMat, { parent: infraGrp });
    slab(x1 - 0.18, x1, -0.02, 0.148, z0, z1, kerbMat, { parent: infraGrp });
  };
  // West of Kanda Ave (x = -110..-34)
  addWalk(-110, -50.6, -61.5, -5.5);  // west of lane/bar (leaves lane x=-50.25..-45.75 flush!)
  addWalk(-45.4, -34.0, -61.5, -5.5); // east of lane/bar
  addWalk(-110, -34.0, 5.5, 58.0);    // SW commercial block (screens s1 lane from Police!)
  addWalk(-110, -34.0, 68.0, 128.0);  // far SW block (Kanda Police Station at -56..-40, 74..91)
  addWalk(-110, -34.0, -110.0, -72.0);// NW north of Chuo viaduct

  // Centre blocks (x = -24..50, avoiding overlap with run.js's existing -11.8..50 x -34..48 sidewalks)
  addWalk(-24.0, -12.0, -34.0, -5.5); // west of hotel
  addWalk(-24.0, 50.0, -61.5, -39.0); // Jack's office + Kanda Station plaza block (north of -39..-34 alley)
  addWalk(-24.0, 55.6, 50.0, 113.0);  // Toto Shimbun + approach to Hive (leaves service road x=55.6..62 clear)
  addWalk(-24.0, -12.0, 5.5, 50.0);   // west of run.js south blocks
  addWalk(-24.0, 56.0, 122.0, 150.0); // south of Hive south street
  addWalk(-24.0, 50.0, -118.0, -72.0);// north-centre north of Chuo viaduct

  // East of viaduct (x = 76..125)
  addWalk(76.0, 125.0, -61.5, -5.5);
  addWalk(76.0, 125.0, 5.5, 128.0);
  addWalk(76.0, 125.0, -118.0, -72.0);

  // Dashed road centerlines (outside run.js's -18..48 core)
  const lm = mat(0x4b5a64);
  for (let x = -110; x < -20; x += 4.2) slab(x, x + 2.1, -0.01, 0.008, -0.09, 0.09, lm, { parent: infraGrp });
  for (let z = -105; z < 145; z += 4.2) {
    if (z > -8 && z < 8) continue;
    slab(-29.09, -28.91, -0.01, 0.008, z, z + 2.1, lm, { parent: infraGrp }); // Kanda Ave
  }
  for (let x = -22; x < 58; x += 4.2) slab(x, x + 2.1, -0.01, 0.008, 117.4, 117.6, lm, { parent: infraGrp }); // Hive south st
  for (let x = -110; x < -34; x += 4.2) slab(x, x + 2.1, -0.01, 0.008, 62.9, 63.1, lm, { parent: infraGrp }); // Precinct Ave (z=63)
  // Zebra crossings at Station Ave x Kanda Ave (-29, 0)
  const zm = mat(0x88969e);
  for (let i = -3; i <= 3; i++) {
    slab(-34.2, -31.8, -0.008, 0.01, i * 1.15 - 0.3, i * 1.15 + 0.3, zm, { parent: infraGrp });
    slab(-26.2, -23.8, -0.008, 0.01, i * 1.15 - 0.3, i * 1.15 + 0.3, zm, { parent: infraGrp });
    slab(-29 + i * 1.15 - 0.3, -29 + i * 1.15 + 0.3, -0.008, 0.01, -7.8, -5.6, zm, { parent: infraGrp });
    slab(-29 + i * 1.15 - 0.3, -29 + i * 1.15 + 0.3, -0.008, 0.01, 5.6, 7.8, zm, { parent: infraGrp });
  }
  // Subtle sidewalk recess trim on Hive front so kaneko/hive street apron stays clean (z=110..113)
  slab(29.0, 56.0, 0.04, 0.145, 110.0, 113.0, mat(0x242e35), { parent: infraGrp });

  // Soft radial puddle reflections across Station Ave, Kanda Ave & Hotel (replaces run.js hard-edged sheen!)
  const addPuddle = (x, z, w, d, r, g, b, op = 0.22) => plane(w, d, makePuddleMat(r, g, b, op), x, 0.012, z, -Math.PI / 2, 0, infraGrp);
  addPuddle(-1.5, -3.4, 14, 4.6, 232, 162, 74, 0.22);   // warm Old Hotel lobby glow
  addPuddle(14.0, -3.0, 16, 4.4, 218, 148, 66, 0.18);   // Station Ave north
  addPuddle(34.0, -3.0, 18, 4.4, 218, 148, 66, 0.16);
  addPuddle(14.0, 3.0, 16, 4.4, 62, 182, 198, 0.16);    // Station Ave south cyan
  addPuddle(34.0, 3.0, 18, 4.4, 62, 182, 198, 0.16);
  addPuddle(-29.0, 0.0, 12, 12, 110, 160, 186, 0.16);   // Kanda Ave x Station Ave wet intersection
  addPuddle(-29.0, 78.5, 9, 14, 82, 152, 224, 0.18);    // Police Station blue sheen (Kanda Ave)
  addPuddle(-48.0, 64.5, 16, 5.5, 82, 152, 224, 0.18);  // Police Station north steps / Precinct Ave sheen
  addPuddle(-29.0, 58.0, 10, 18, 104, 204, 220, 0.18);  // Toto Shimbun cyan sheen
  addPuddle(-48.0, -9.5, 4.2, 13.0, 255, 238, 192, 0.26); // s1 black sedan headlight splash shining NORTH up lane!
  addPuddle(-48.0, -47.5, 4.6, 5.8, 255, 178, 86, 0.24);  // Okada's Bar warm amber mouth glow
  addPuddle(-46.8, -55.0, 2.4, 8.5, 220, 138, 72, 0.18);  // Okada's Bar east side passage glow

  // Stop bars at Station Ave x Kanda Ave (-29, 0) & s1 lane south mouth (-48, 0)
  slab(-34.8, -34.4, -0.008, 0.012, 0.4, 5.1, zm, { parent: infraGrp });
  slab(-23.6, -23.2, -0.008, 0.012, -5.1, -0.4, zm, { parent: infraGrp });
  slab(-33.6, -29.4, -0.008, 0.012, -8.5, -8.1, zm, { parent: infraGrp });
  slab(-28.6, -24.4, -0.008, 0.012, 8.1, 8.5, zm, { parent: infraGrp });
  // Additional zebra crossing at s1 lane south mouth & Kanda Ave x Hive South St
  for (let i = -2; i <= 2; i++) {
    slab(-48 + i * 0.9 - 0.24, -48 + i * 0.9 + 0.24, -0.008, 0.012, 2.2, 4.6, zm, { parent: infraGrp });
  }
  for (let i = -3; i <= 3; i++) {
    slab(-33.8, -31.8, -0.008, 0.012, 117.5 + i * 0.95 - 0.25, 117.5 + i * 0.95 + 0.25, zm, { parent: infraGrp });
    slab(-29 + i * 1.15 - 0.28, -29 + i * 1.15 + 0.28, -0.008, 0.012, 111.5, 113.5, zm, { parent: infraGrp });
  }

  // White steel pedestrian corner guardrails along Kanda Ave x Station Ave
  const grMat = mat(0x98a6ae);
  const addRail = (x0, z0, x1, z1) => {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), ry = Math.atan2(dx, dz);
    box(0.06, 0.07, L, (x0 + x1) / 2, 0.92, (z0 + z1) / 2, grMat, { ry, parent: infraGrp });
    box(0.05, 0.05, L, (x0 + x1) / 2, 0.54, (z0 + z1) / 2, grMat, { ry, parent: infraGrp });
    const n = Math.max(2, Math.round(L / 1.8));
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      cyl(0.035, 0.035, 0.88, x0 + dx * u, 0.56, z0 + dz * u, grMat, { seg: 6, parent: infraGrp });
    }
  };
  addRail(-44.8, -5.8, -35.2, -5.8); addRail(-34.3, -18.0, -34.3, -8.8);
  addRail(-44.8, 5.8, -35.2, 5.8);   addRail(-34.3, 8.8, -34.3, 19.0);
  addRail(-23.7, -18.0, -23.7, -8.8); addRail(-22.8, -5.8, -13.0, -5.8);
  addRail(-23.7, 8.8, -23.7, 19.0);   addRail(-22.8, 5.8, -13.0, 5.8);
  addRail(-58.0, -5.8, -51.2, -5.8);  addRail(-58.0, 5.8, -51.2, 5.8);

  // Japanese streetlamps (cobra-head poles + soft radial pool)
  const addLamp = (x, z, ry, hex = 0xffcf82, rgb = [255, 198, 114]) => {
    cyl(0.065, 0.10, 6.2, x, 3.24, z, 0x3b464e, { seg: 6, parent: infraGrp });
    const ax = x + Math.sin(ry) * 0.95, az = z + Math.cos(ry) * 0.95;
    box(0.08, 0.08, 1.9, ax, 6.25, az, 0x46525a, { ry, parent: infraGrp });
    const lx = x + Math.sin(ry) * 1.75, lz = z + Math.cos(ry) * 1.75;
    box(0.28, 0.10, 0.56, lx, 6.18, lz, glow(hex), { ry, parent: infraGrp });
    addPuddle(lx, lz, 7.5, 7.5, rgb[0], rgb[1], rgb[2], 0.14);
  };
  for (const z of [-46, -24, 16, 38, 60, 82, 104]) {
    const isPol = z === 60 || z === 82;
    addLamp(-34.6, z, Math.PI / 2, isPol ? 0xc8e4ff : 0xffcf82, isPol ? [150, 206, 255] : [255, 198, 114]);
    addLamp(-23.4, z, -Math.PI / 2, 0xffd288, [255, 204, 120]);
  }
  for (const x of [-96, -74, -56, -40, -16]) {
    addLamp(x, -5.9, 0, 0xffcf82, [255, 198, 114]);
    addLamp(x, 5.9, Math.PI, 0xc4e2f8, [148, 200, 240]);
  }
  for (const x of [-12, 8, 28, 48]) addLamp(x, 112.6, 0, 0xffcf82, [255, 198, 114]);
  // Kanda Ave x Station Ave traffic signal gantries
  const addSignal = (x, z, ry, green = true) => {
    cyl(0.08, 0.11, 5.6, x, 2.94, z, 0x4c5860, { seg: 6, parent: infraGrp });
    const bx = x + Math.sin(ry) * 1.6, bz = z + Math.cos(ry) * 1.6;
    box(0.10, 0.10, 3.2, bx, 5.35, bz, 0x56646c, { ry, parent: infraGrp });
    box(0.28, 0.36, 1.15, x + Math.sin(ry) * 2.4, 5.35, z + Math.cos(ry) * 2.4, 0x20262a, { ry, parent: infraGrp });
    box(0.32, 0.22, 0.22, x + Math.sin(ry) * 2.4, 5.35, z + Math.cos(ry) * 2.4 + (green ? -0.32 : 0.32) * Math.cos(ry), glow(green ? 0x42ff96 : 0xff3b30), { ry, parent: infraGrp });
  };
  addSignal(-34.6, 6.2, Math.PI / 2, true);
  addSignal(-23.4, -6.2, -Math.PI / 2, true);
  addSignal(-34.6, -6.2, 0, false);
  addSignal(-23.4, 6.2, Math.PI, false);
  // Iconic chiming green pedestrian crossing signal at s1 lane south mouth (-48, 0)!
  for (const sx of [-50.4, -45.6]) {
    cyl(0.06, 0.06, 3.2, sx, 1.74, 5.9, 0x525e66, { seg: 6, parent: infraGrp });
    box(0.34, 0.62, 0.26, sx, 2.95, 5.9, 0x242a2e, { parent: infraGrp });
    box(0.24, 0.24, 0.06, sx, 3.08, 5.75, glow(0x4effa2), { parent: infraGrp });
    box(0.24, 0.24, 0.06, sx, 2.80, 5.75, glow(0x2c1414), { parent: infraGrp });
  }

  // Concrete Japanese utility poles + pole transformers + overhead power wires!
  const addPole = (x, z) => {
    cyl(0.11, 0.17, 9.2, x, 4.74, z, 0x485258, { seg: 7, parent: infraGrp });
    box(1.6, 0.10, 0.10, x, 8.75, z, 0x384046, { parent: infraGrp });
    box(1.4, 0.10, 0.10, x, 8.05, z, 0x384046, { parent: infraGrp });
    cyl(0.22, 0.22, 0.68, x + 0.26, 7.25, z, 0x5c666c, { seg: 8, parent: infraGrp }); // transformer drum
  };
  const polePts = [
    [-51.0, -7.2], [-51.0, -24.0], [-51.0, -42.0], [-51.0, -56.0],
    [-45.0, -16.0], [-45.0, -34.0], [-45.0, -52.0],
  ];
  polePts.forEach(([x, z]) => addPole(x, z));
  for (let i = 0; i < 3; i++) {
    addWire([polePts[i][0], 8.75, polePts[i][1]], [polePts[i + 1][0], 8.75, polePts[i + 1][1]], 0.65, infraGrp);
    addWire([polePts[i][0] - 0.5, 8.05, polePts[i][1]], [polePts[i + 1][0] - 0.5, 8.05, polePts[i + 1][1]], 0.72, infraGrp);
  }
  addWire([-51.0, 8.05, -7.2], [-45.0, 8.05, -16.0], 0.55, infraGrp);
  addWire([-45.0, 8.05, -16.0], [-51.0, 8.05, -24.0], 0.55, infraGrp);
  addWire([-51.0, 8.75, -24.0], [-45.0, 8.75, -34.0], 0.62, infraGrp);
  addWire([-45.0, 8.05, -34.0], [-51.0, 8.05, -42.0], 0.55, infraGrp);
  addWire([-51.0, 8.75, -42.0], [-45.0, 8.75, -52.0], 0.58, infraGrp);

  // Glowing sidewalk vending machines along Kanda Ave & side streets
  const addVending = (x, z, ry, bodyHex = 0xd0d8dc, glowHex = 0xfff0c8) => {
    const g = new THREE.Group(); g.position.set(x, 0.14, z); g.rotation.y = ry; infraGrp.add(g);
    box(1.05, 1.82, 0.68, 0, 0.91, 0, bodyHex, { parent: g });
    plane(0.86, 1.02, glow(glowHex), 0, 1.24, 0.35, 0, 0, g);
    box(0.82, 0.24, 0.06, 0, 0.42, 0.33, 0x20262a, { parent: g });
  };
  addVending(-35.4, -20.5, Math.PI / 2, 0xd43830, 0xffe8c2);
  addVending(-35.4, 21.0, Math.PI / 2, 0xdce4e8, 0xd4f4ff);
  addVending(-22.6, 14.0, -Math.PI / 2, 0x2868b0, 0xdcf6ff);
  addVending(-22.6, 46.5, -Math.PI / 2, 0xdce4e8, 0xfff0c8);
  addVending(-13.2, 62.5, -Math.PI / 2, 0xd8d8d0, 0xd8f4ff);
  addVending(-1.5, 111.8, 0, 0xd43830, 0xffe8c2);
  addVending(22.0, 111.8, 0, 0xdce4e8, 0xd8f6ff);

  // Detailed Japanese vehicles (+z = front): sedan, police panda cruiser, Tokyo taxi, kei van
  const addCar = (x, z, ry, kind = 'sedan', lightsOn = true) => {
    const g = new THREE.Group(); g.position.set(x, 0.0, z); g.rotation.y = ry; infraGrp.add(g);
    const isVan = kind === 'van', isPolice = kind === 'police', isTaxi = kind === 'taxi';
    const bodyCol = isPolice ? 0x161a1e : isTaxi ? 0x1e5c3a : isVan ? 0xc8d0d4 : 0x15191e;
    const roofCol = isPolice ? 0xeef2f5 : isTaxi ? 0xf2c230 : isVan ? 0xd2d8dc : 0x111519;
    const len = isVan ? 4.2 : 4.65, cabL = isVan ? 3.2 : 2.15, cabH = isVan ? 0.88 : 0.48;
    box(1.80, 0.56, len, 0, 0.56, 0, bodyCol, { parent: g });
    if (isPolice) box(1.82, 0.28, 2.35, 0, 0.72, -0.05, 0xeef2f5, { parent: g }); // white panda doors
    box(1.60, cabH, cabL, 0, 0.84 + cabH / 2, isVan ? -0.25 : -0.18, roofCol, { parent: g });
    plane(1.44, 0.46, mat(0x162430), 0, 1.06, isVan ? 1.36 : 0.94, -0.45, 0, g);
    plane(1.44, 0.42, mat(0x162430), 0, 1.06, isVan ? -1.86 : -1.30, 0.45, Math.PI, g);
    for (const [wx, wz] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) {
      cyl(0.31, 0.31, 0.20, wx, 0.31, wz, 0x111315, { rz: Math.PI / 2, seg: 8, parent: g });
      cyl(0.15, 0.15, 0.22, wx, 0.31, wz, 0x768086, { rz: Math.PI / 2, seg: 6, parent: g });
    }
    if (isPolice) {
      box(0.95, 0.14, 0.22, 0, 1.40, -0.1, glow(0xff2c28), { parent: g }); // red keisatsu lightbar
      box(0.24, 0.15, 0.23, 0, 1.40, -0.1, 0xd8e0e4, { parent: g });
    }
    if (isTaxi) box(0.34, 0.14, 0.20, 0, 1.40, -0.1, glow(0xffe066), { parent: g }); // Tokyo taxi lantern
    if (lightsOn) {
      for (const s of [-0.62, 0.62]) {
        box(0.34, 0.14, 0.06, s, 0.62, len / 2 + 0.02, glow(0xfff2cc), { parent: g });
        box(0.38, 0.13, 0.06, s, 0.64, -len / 2 - 0.02, glow(0xff2e28), { parent: g });
      }
    }
    return g;
  };
  // ICONIC s1 BLACK SEDAN pulled into the SOUTH mouth of Sakai's lane, nose pointing NORTH (-z) with high beams!
  addCar(-48.0, -2.0, Math.PI, 'sedan', true);
  // Subtle translucent low headlight beams from the s1 black sedan into the lane mouth
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8, transparent: true, opacity: 0.09, depthWrite: false, side: THREE.DoubleSide });
  for (const sx of [-48.62, -47.38]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.05, 8.5, 10, 1, true), beamMat);
    cone.rotation.x = Math.PI / 2; cone.position.set(sx, 0.62, -8.55); infraGrp.add(cone);
  }
  // Relocated Kanda Police panda patrol car (Kanda Ave) + Kurose's s93/s94 waiting black sedan at precinct kerb!
  addCar(-32.2, 78.5, 0, 'police', true);
  addCar(-48.0, 66.2, Math.PI / 2, 'sedan', true);
  addCar(-26.4, -22.0, Math.PI, 'taxi', true);
  addCar(-31.8, 62.0, 0, 'taxi', true);
  addCar(-18.0, 2.8, Math.PI / 2, 'taxi', true);
  addCar(18.0, -2.8, -Math.PI / 2, 'sedan', true);
  addCar(-12.0, 119.5, Math.PI / 2, 'van', true);
}

// 2. Unified Elevated Railway Viaduct (Yamanote N-S + grade ramp + Hive span + Chuo E-W branch + Kanda Station)
const trains = [];
function buildTrain(matSide, cars = 4, axis = 'z', reverse = false) {
  const g = new THREE.Group();
  for (let i = 0; i < cars; i++) {
    const off = (i - (cars - 1) / 2) * 14.4;
    if (axis === 'z') {
      const m = [matSide, matSide, mat(0x4c5458), mat(0x282e32), mat(0x646e74), mat(0x646e74)];
      box(2.75, 2.95, 13.8, 0, 1.55, off, m, { parent: g });
    } else {
      const m = [mat(0x646e74), mat(0x646e74), mat(0x4c5458), mat(0x282e32), matSide, matSide];
      box(13.8, 2.95, 2.75, off, 1.55, 0, m, { parent: g });
    }
  }
  // Head & tail marker lights
  const end = ((cars - 1) / 2) * 14.4 + 6.94;
  for (const s of [-0.7, 0.7]) {
    if (axis === 'z') {
      box(0.32, 0.22, 0.08, s, 0.9, reverse ? -end : end, glow(0xffeeb0), { parent: g });
      box(0.32, 0.22, 0.08, s, 0.9, reverse ? end : -end, glow(0xff3030), { parent: g });
    } else {
      box(0.08, 0.22, 0.32, reverse ? -end : end, 0.9, s, glow(0xffeeb0), { parent: g });
      box(0.08, 0.22, 0.32, reverse ? end : -end, 0.9, s, glow(0xff3030), { parent: g });
    }
  }
  return g;
}

{
  // (a) N-S Yamanote run span: x = 62..71, y = 4.65..6.25, z = -120..+42
  slab(62.0, 71.0, 4.65, 6.25, -120, 42, 0x252d32, { cast: true, parent: viaductGrp });
  plane(162, 1.6, girderMat, 61.96, 5.45, -39, 0, -Math.PI / 2, viaductGrp);
  plane(162, 1.6, girderMat, 71.04, 5.45, -39, 0, Math.PI / 2, viaductGrp);
  for (const rx of [63.8, 65.0, 67.8, 69.0]) slab(rx - 0.05, rx + 0.05, 6.25, 6.35, -120, 42, 0x6a747a, { parent: viaductGrp });
  for (const rx of [62.1, 70.9]) slab(rx - 0.05, rx + 0.05, 7.05, 7.13, -120, 42, 0x48545c, { parent: viaductGrp });
  for (let z = -114; z <= -38; z += 10) {
    box(0.9, 4.65, 0.9, 63.4, 2.32, z, 0x384248, { parent: viaductGrp });
    box(0.9, 4.65, 0.9, 69.6, 2.32, z, 0x384248, { parent: viaductGrp });
    slab(62.4, 70.6, 4.2, 4.65, z - 0.5, z + 0.5, 0x30393e, { parent: viaductGrp });
    // Classic Kanda brick arch gado-shita shop bays tucked under N-S viaduct north of Kanda Station
    if ((z <= -76 || (z >= -58 && z <= -48)) && ![-54, -84, -94, -104, -114].includes(z)) {
      const bm = [brickArchMat, brickArchMat, mat(0x28201c), mat(0x28201c), mat(0x342620), mat(0x342620)];
      slab(62.8, 70.2, 0.14, 4.2, z + 0.6, z + 9.4, bm, { parent: viaductGrp });
      cyl(0.16, 0.16, 0.36, 62.55, 2.4, z + 5.0, glow(0xe84830), { seg: 8, parent: viaductGrp }); // glowing red izakaya lantern!
    }
  }
  // Overhead steel catenary portal masts along N-S Yamanote (-116..+40)
  for (let z = -116; z <= 40; z += 16) {
    for (const cx of [62.2, 70.8]) box(0.22, 4.4, 0.22, cx, 8.45, z, 0x2c363c, { parent: viaductGrp });
    box(9.0, 0.28, 0.18, 66.5, 10.45, z, 0x2c363c, { parent: viaductGrp });
    if (z + 16 <= 40) {
      addWire([64.4, 10.2, z], [64.4, 10.2, z + 16], 0.18, viaductGrp, 0x20282e);
      addWire([68.4, 10.2, z], [68.4, 10.2, z + 16], 0.18, viaductGrp, 0x20282e);
    }
  }

  // (b) Smooth 36 m Cosine-Eased Rising Grade Ramp: z = 42..78, y = 4.65 -> 8.60 (+3.95 m, zero kink!)
  const rampZ0 = 42.0, rampZ1 = 78.0, rampY0 = 4.65, rampY1 = 8.60, rampSegs = 9;
  const rampY = (z) => {
    const u = Math.max(0, Math.min(1, (z - rampZ0) / (rampZ1 - rampZ0)));
    return rampY0 + (rampY1 - rampY0) * (0.5 - 0.5 * Math.cos(u * Math.PI));
  };
  const segDz = (rampZ1 - rampZ0) / rampSegs;
  for (let i = 0; i < rampSegs; i++) {
    const za = rampZ0 + i * segDz, zb = za + segDz, ya = rampY(za), yb = rampY(zb);
    const ym = (ya + yb) / 2, zm = (za + zb) / 2, dy = yb - ya, len = Math.hypot(segDz, dy) + 0.08;
    const pitch = -Math.atan2(dy, segDz);
    const x1 = 71.0 + ((i + 0.5) / rampSegs) * 1.0; // smoothly flares 9 m -> 10 m to match hive.js!
    const w = x1 - 62.0, xc = 62.0 + w / 2;
    box(w, 1.60, len, xc, ym + 0.80, zm, 0x273035, { rx: pitch, cast: true, parent: viaductGrp });
    box(0.10, 1.62, len, 61.96, ym + 0.80, zm, 0x3b474e, { rx: pitch, parent: viaductGrp });
    box(0.10, 1.62, len, x1 + 0.04, ym + 0.80, zm, 0x3b474e, { rx: pitch, parent: viaductGrp });
    for (const rx of [63.9, 65.1, 68.1, 69.3]) box(0.10, 0.10, len, rx, ym + 1.66, zm, 0x6a747a, { rx: pitch, parent: viaductGrp });
    for (const rx of [62.12, x1 - 0.12]) box(0.10, 0.10, len, rx, ym + 2.40, zm, 0x48545c, { rx: pitch, parent: viaductGrp });
  }
  for (const pz of [50, 58, 66, 74]) {
    const py = rampY(pz);
    box(1.05, py, 1.05, 63.4, py / 2, pz, 0x384248, { parent: viaductGrp });
    box(1.05, py, 1.05, 69.9, py / 2, pz, 0x384248, { parent: viaductGrp });
    slab(62.4, 71.0, py - 0.48, py, pz - 0.52, pz + 0.52, 0x2e373c, { parent: viaductGrp });
    if (pz === 58 || pz === 74) {
      for (const cx of [62.2, 71.2]) box(0.22, 4.4, 0.22, cx, py + 3.8, pz, 0x2c363c, { parent: viaductGrp });
      box(9.4, 0.28, 0.18, 66.7, py + 5.8, pz, 0x2c363c, { parent: viaductGrp });
    }
  }

  // (c) N-S Hive Span: x = 62..72, y = 8.60..10.20, z = 78..148 (matches hive.js pillars & catwalk!)
  slab(62.0, 72.0, 8.60, 10.20, 78, 148, 0x262f34, { cast: true, parent: viaductGrp });
  plane(70, 1.6, girderMat, 61.96, 9.40, 113, 0, -Math.PI / 2, viaductGrp);
  plane(70, 1.6, girderMat, 72.04, 9.40, 113, 0, Math.PI / 2, viaductGrp);
  for (const rx of [64.0, 65.2, 68.4, 69.6]) slab(rx - 0.05, rx + 0.05, 10.20, 10.30, 78, 148, 0x6a747a, { parent: viaductGrp });
  for (const rx of [62.1, 71.9]) slab(rx - 0.05, rx + 0.05, 11.0, 11.08, 78, 148, 0x48545c, { parent: viaductGrp });
  for (const z of [126, 138]) {
    box(1.1, 8.6, 1.1, 64.0, 4.3, z, 0x384248, { parent: viaductGrp });
    box(1.1, 8.6, 1.1, 70.0, 4.3, z, 0x384248, { parent: viaductGrp });
  }

  // (d) E-W Chuo Branch Line: z = -71..-62, y = 4.65..6.25, x = -120..+62 (pressed right behind Jack's 2F office!)
  slab(-120, 62.0, 4.65, 6.25, -71.0, -62.0, 0x252d32, { cast: true, parent: viaductGrp });
  plane(182, 1.6, girderMat, -29, 5.45, -61.96, 0, 0, viaductGrp);
  plane(182, 1.6, girderMat, -29, 5.45, -71.04, 0, Math.PI, viaductGrp);
  for (const rz of [-69.0, -67.8, -65.0, -63.8]) slab(-120, 62.0, 6.25, 6.35, rz - 0.05, rz + 0.05, 0x6a747a, { parent: viaductGrp });
  for (const rz of [-70.9, -62.1]) slab(-120, 62.0, 7.05, 7.13, rz - 0.05, rz + 0.05, 0x48545c, { parent: viaductGrp });
  for (let x = -112; x <= 56; x += 12) {
    if (x > -36 && x < -22) continue; // clear Kanda Ave road span!
    box(0.9, 4.65, 0.9, x, 2.32, -69.6, 0x384248, { parent: viaductGrp });
    box(0.9, 4.65, 0.9, x, 2.32, -63.4, 0x384248, { parent: viaductGrp });
    slab(x - 0.5, x + 0.5, 4.2, 4.65, -70.6, -62.4, 0x30393e, { parent: viaductGrp });
    // Brick gado-shita arch shops under Chuo branch (clear of Kanda Ave & Jack's office sightline)
    if ((x >= -100 && x <= -52) || (x >= -16 && x <= 4) || (x >= 28 && x <= 40)) {
      const bm = [mat(0x342620), mat(0x342620), mat(0x28201c), mat(0x28201c), brickArchMat, brickArchMat];
      slab(x + 0.6, x + 11.4, 0.14, 4.2, -70.2, -62.8, bm, { parent: viaductGrp });
      cyl(0.16, 0.16, 0.36, x + 6.0, 2.4, -62.5, glow(0xe84830), { seg: 8, parent: viaductGrp });
    }
  }
  // Overhead steel catenary portal masts along E-W Chuo branch
  for (let x = -112; x <= 52; x += 16) {
    for (const cz of [-70.8, -62.2]) box(0.22, 4.4, 0.22, x, 8.45, cz, 0x2c363c, { parent: viaductGrp });
    box(0.18, 0.28, 9.0, x, 10.45, -66.5, 0x2c363c, { parent: viaductGrp });
    if (x + 16 <= 52) addWire([x, 10.2, -64.4], [x + 16, 10.2, -64.4], 0.18, viaductGrp, 0x20282e);
  }
  // Curved junction fillet connecting E-W Chuo into N-S Yamanote (x = 46..62, z = -62..-46)
  for (let i = 0; i < 6; i++) {
    const a = (i / 5) * (Math.PI / 2), r = 14.0;
    const cx = 48 + Math.sin(a) * r, cz = -48 - Math.cos(a) * r;
    box(4.6, 1.55, 5.2, cx, 5.42, cz, 0x262f34, { ry: -a, parent: viaductGrp });
  }

  // (e) Kanda Station Platform Canopy (anchors "Old hotel by the station"!)
  slab(56.5, 62.0, 6.25, 6.95, -52, -20, 0x424c52, { parent: viaductGrp }); // west platform
  slab(71.0, 75.5, 6.25, 6.95, -52, -20, 0x424c52, { parent: viaductGrp }); // east platform
  slab(61.55, 61.95, 6.95, 7.00, -52, -20, glow(0xe8c838), { parent: viaductGrp }); // yellow tactile safety strip W
  slab(71.05, 71.45, 6.95, 7.00, -52, -20, glow(0xe8c838), { parent: viaductGrp }); // yellow tactile safety strip E
  slab(56.0, 76.0, 9.75, 10.10, -52, -20, 0x2b363d, { parent: viaductGrp }); // canopy roof
  slab(56.2, 75.8, 9.65, 9.75, -51.5, -20.5, glow(0xd8e8e6), { parent: viaductGrp }); // bright concourse glow
  for (let z = -50; z <= -22; z += 7) {
    box(0.4, 3.5, 0.4, 59.0, 8.0, z, 0x566268, { parent: viaductGrp });
    box(0.4, 3.5, 0.4, 73.2, 8.0, z, 0x566268, { parent: viaductGrp });
    if (z === -43 || z === -29) {
      box(0.6, 0.5, 2.2, 58.2, 7.25, z, 0x5a6870, { parent: viaductGrp }); // platform bench
      plane(2.4, 0.6, stationSignMat, 60.2, 9.1, z, 0, -Math.PI / 2, viaductGrp); // hanging sign
    }
  }
  // West concourse entrance pavilion + glowing ticket-gate vestibule + stair enclosure + KANDA STA. sign
  slab(51.0, 56.5, 0.14, 5.2, -46, -26, 0x2c363c, { parent: viaductGrp });
  slab(53.0, 56.5, 5.2, 8.8, -42, -30, 0x323e46, { parent: viaductGrp }); // enclosed platform escalator core
  plane(10.5, 2.8, glow(0xdcf2ee), 50.95, 1.85, -36, 0, -Math.PI / 2, viaductGrp); // glowing glass ticket hall
  for (let z = -40; z <= -32; z += 2) box(0.12, 2.8, 0.10, 50.92, 1.85, z, 0x222c32, { parent: viaductGrp });
  box(1.6, 0.24, 12.2, 50.2, 3.35, -36, 0x34424a, { parent: viaductGrp }); // projecting entrance awning
  plane(6.8, 1.7, stationSignMat, 50.90, 4.35, -36, 0, -Math.PI / 2, viaductGrp);
  plane(6.8, 1.7, stationSignMat, 55.94, 9.2, -36, 0, -Math.PI / 2, viaductGrp);

  // (f) Animated commuter trains (Yamanote N-S + Hive upper + Chuo E-W past Jack's window!)
  const tY = buildTrain(trainMatYamanote, 4, 'z', false);
  tY.position.set(64.4, 6.32, 6.0); viaductGrp.add(tY);
  trains.push({ mesh: tY, axis: 'z', min: -92, max: 16, speed: 7.5, y: 6.32, base: 6.0 });

  const tH = buildTrain(trainMatYamanote, 4, 'z', true);
  tH.position.set(64.6, 10.28, 102.0); viaductGrp.add(tH);
  trains.push({ mesh: tH, axis: 'z', min: 92, max: 122, speed: -5.5, y: 10.28, base: 102.0 });

  const tC = buildTrain(trainMatChuo, 4, 'x', false);
  tC.position.set(16.0, 6.32, -64.4); viaductGrp.add(tC);
  trains.push({ mesh: tC, axis: 'x', min: -88, max: 30, speed: 8.5, y: 6.32, base: 16.0 });
}

// 3. Structural podiums (always under elevated sets) & toggleable upper crowns/shells
const policeFloor2Front = new THREE.Group(); scene.add(policeFloor2Front);
const policeFloor2Rear = new THREE.Group(); scene.add(policeFloor2Rear);
{
  // Old Hotel upper crown (y = 3.85..15.2) — hides when cutaway/shells off!
  const hm = [hotelCrownMat, hotelCrownMat, mat(0x282b2e), mat(0x282b2e), hotelCrownMat, hotelCrownMat];
  slab(-9.6, 7.0, 3.85, 15.2, -17.0, -8.9, hm, { cast: true, parent: shellsGrp });
  slab(-8.0, 5.4, 15.2, 16.4, -15.6, -10.5, 0x32363a, { parent: shellsGrp });
  plane(6.4, 1.4, hotelSignMat, -1.3, 14.3, -8.84, 0, 0, shellsGrp);

  // Jack's building, ground floor (412-pressed-against-the-railway.jpg): the shop's shutter under a blue awning
  // on the street front (east), the street door at its right (north) end, the railway along that side. The
  // stairwell and the street door themselves are part of office.js.
  const sm = [shawaFacMat, shawaFacMat, mat(0x2a2e2c), mat(0x2a2e2c), shawaFacMat, shawaFacMat];
  const jm = mat(0x5d605a);
  slab(15.75, 20.60, 0.14, 3.62, -59.50, -55.45, jm, { cast: true, parent: podiumGrp });
  box(3.5, 2.6, 0.10, 20.66, 1.45, -57.45, shutterMat, { ry: Math.PI / 2, parent: podiumGrp });              // the shutter
  plane(5.6, 0.95, mat(0x2b4256, { side: THREE.DoubleSide }), 21.02, 3.05, -58.35, -0.72, Math.PI / 2, podiumGrp); // the blue awning, over the shutter and the door
  for (const [y, z] of [[3.0, -55.05], [1.6, -55.05]]) box(0.75, 0.6, 0.4, 19.7, y, z, 0x7c8482, { parent: podiumGrp }); // air conditioners, street side
  cyl(0.05, 0.05, 6.0, 20.72, 3.2, -59.62, 0x787c76, { seg: 6, parent: podiumGrp });                       // a drainpipe
  // the street: a utility pole at the near corner with a warm lamp, and the white guard rail along the railway's fence
  cyl(0.13, 0.16, 9.2, 21.7, 4.6, -54.6, 0x33302c, { seg: 8, parent: podiumGrp });
  box(1.2, 0.07, 0.07, 22.2, 5.3, -54.6, 0x4a4d4a, { parent: podiumGrp });
  box(0.55, 0.12, 0.2, 22.8, 5.25, -54.6, glow(0xffb45a), { parent: podiumGrp });
  for (const y of [0.55, 0.95]) box(12.5, 0.08, 0.08, 28.2, y, -61.2, 0xc9cbc6, { parent: podiumGrp });
  for (let x = 22; x <= 34.5; x += 2.5) box(0.12, 1.0, 0.12, x, 0.64, -61.2, 0xc9cbc6, { parent: podiumGrp });
  box(12.5, 2.0, 0.03, 28.2, 1.14, -61.9, new THREE.MeshLambertMaterial({ color: 0x5c6668, transparent: true, opacity: 0.35 }), { parent: podiumGrp });
  // Mara's Apartment 1F residential podium (y=0.14..2.94, supports mara.js 2F at y=3.00)
  slab(-21.05, -17.35, 0.14, 2.94, -39.55, -35.45, sm, { cast: true, parent: podiumGrp });
  // East viaduct service-road kerb, guardrail, wet lane markings & 2 sodium lamps beside bridge-car (74.2, -68)
  slab(71.15, 72.35, 0.14, 0.30, -73.8, -61.8, 0x48545c, { parent: podiumGrp }); // concrete kerb apron
  box(0.08, 0.22, 11.4, 72.25, 0.68, -67.8, 0x9aa4a8, { parent: podiumGrp }); // W-beam steel guardrail
  for (let gz = -72.8; gz <= -62.8; gz += 2.0) box(0.08, 0.56, 0.08, 72.25, 0.56, gz, 0x626c72, { parent: podiumGrp });
  box(0.14, 0.015, 11.8, 73.05, 0.155, -67.8, 0xc8c2a8, { parent: podiumGrp }); // white kerb edge line
  for (const lz of [-72.2, -63.4]) {
    box(0.28, 0.16, 0.56, 72.10, 4.35, lz, 0x2c3438, { parent: podiumGrp });
    box(0.22, 0.06, 0.44, 72.12, 4.24, lz, glow(0xff9c2e), { parent: podiumGrp }); // amber sodium under-deck fixture
  }

  // Kanda Police Station 1F podium (relocated far SW z = 74..91, hollowed x=-50.58..-41.42 for s5.js Reception!)
  const PDZ = 52.0;
  const pmSolid = [policeFacMat, policeFacMat, roofTarMat, mat(0x2d353b), policeFacMat, policeFacMat];
  slab(-56.0, -50.58, 0.14, 3.00, 22.0 + PDZ, 28.58 + PDZ, pmSolid, { cast: true, parent: podiumGrp }); // 1F west wing
  slab(-41.42, -40.0, 0.14, 3.00, 22.0 + PDZ, 28.58 + PDZ, pmSolid, { cast: true, parent: podiumGrp }); // 1F east wing
  slab(-56.0, -40.0, 0.14, 2.98, 28.58 + PDZ, 39.0 + PDZ, pmSolid, { cast: true, parent: podiumGrp });  // 1F rear base
  // 2F floor deck split: rear half holds s6 (z=79.3..91.0), front half caps over s5 (z=74.0..79.3)
  const pmFloor = [policeFacMat, policeFacMat, policeFloorMat, mat(0x2d353b), policeFacMat, policeFacMat];
  slab(-56.0, -40.0, 2.98, 3.16, 27.3 + PDZ, 39.0 + PDZ, pmFloor, { parent: policeFloor2Rear });
  slab(-56.0, -40.0, 3.16, 3.72, 38.72 + PDZ, 39.0 + PDZ, 0x38444e, { parent: policeFloor2Rear });
  slab(-56.0, -55.72, 3.16, 3.72, 27.3 + PDZ, 39.0 + PDZ, 0x38444e, { parent: policeFloor2Rear });
  slab(-40.28, -40.0, 3.16, 3.72, 27.3 + PDZ, 39.0 + PDZ, 0x38444e, { parent: policeFloor2Rear });
  slab(-56.0, -40.0, 3.02, 3.16, 22.0 + PDZ, 27.3 + PDZ, pmFloor, { parent: policeFloor2Front });
  slab(-56.0, -40.0, 3.16, 3.72, 22.0 + PDZ, 22.28 + PDZ, 0x38444e, { parent: policeFloor2Front });
  slab(-56.0, -55.72, 3.16, 3.72, 22.0 + PDZ, 27.3 + PDZ, 0x38444e, { parent: policeFloor2Front });
  slab(-40.28, -40.0, 3.16, 3.72, 22.0 + PDZ, 27.3 + PDZ, 0x38444e, { parent: policeFloor2Front });
  plane(5.2, 1.3, policeSignMat, -48.0, 3.85, 21.94 + PDZ, 0, Math.PI, policeFloor2Front);
  // Open north entrance foyer steps facing Precinct Ave (z=58..68), canopy, plaque & RED police globe lamp (s93)!
  for (let i = 0; i < 4; i++) slab(-50.4, -45.6, 0.14, 0.34 - i * 0.045, 20.5 + PDZ - i * 0.32, 22.0 + PDZ - i * 0.32, 0x4c5862, { parent: podiumGrp });
  for (const px of [-54.2, -51.4, -44.6, -41.8]) box(0.55, 2.86, 0.35, px, 1.57, 21.9 + PDZ, 0x46525c, { parent: podiumGrp });
  box(5.6, 0.34, 1.75, -48.0, 2.98, 21.1 + PDZ, 0x323e46, { parent: podiumGrp }); // recessed entrance canopy
  cyl(0.18, 0.18, 0.30, -48.0, 3.16, 20.22 + PDZ, glow(0xff2a24), { seg: 10, parent: podiumGrp }); // RED globe lamp (s93)!
  box(2.4, 0.08, 0.32, -48.0, 2.78, 21.35 + PDZ, glow(0xdcf6ee), { parent: podiumGrp }); // foyer fluorescent
  box(0.22, 0.96, 0.08, -46.3, 1.72, 21.90 + PDZ, 0x2c1e14, { parent: podiumGrp }); // vertical wooden precinct plaque
  plane(5.2, 1.3, policeSignMat, -48.0, 2.15, 39.06 + PDZ, 0, 0, podiumGrp);       // faces south
  box(0.28, 2.6, 0.62, -39.75, 2.8, 23.2 + PDZ, policeBladeMat, { parent: podiumGrp }); // vertical POLICE blade facing Kanda Ave!
  // 2F wings hugging around s6's interior (-49.7..-46.3, 79.5..85.0) with 0.04 m inset (zero z-fighting!)
  slab(-55.96, -50.2, 3.20, 5.72, 22.04 + PDZ, 38.96 + PDZ, pmSolid, { parent: shellsGrp });
  slab(-45.8, -40.04, 3.20, 5.72, 22.04 + PDZ, 38.96 + PDZ, pmSolid, { parent: shellsGrp });
  slab(-50.2, -45.8, 3.20, 5.72, 35.0 + PDZ, 38.96 + PDZ, pmSolid, { parent: shellsGrp });
  slab(-56.0, -40.0, 5.75, 9.2, 22.0 + PDZ, 39.0 + PDZ, pmSolid, { parent: shellsGrp }); // 3F roof cap

  // Kurose Development HQ — sleek newer glass curtain-wall highrise (x=24..36, z=-93..-83, y=0.14..25.84, compressed 40F!)
  const km = [kuroseGlassMat, kuroseGlassMat, mat(0x202a32), mat(0x161e24), kuroseGlassMat, kuroseGlassMat];
  slab(22.6, 37.4, 0.14, 0.36, -94.4, -81.6, 0x3a444c, { parent: podiumGrp });   // polished granite plaza apron
  slab(23.8, 36.2, 0.36, 4.80, -93.2, -82.8, 0x18222a, { cast: true, parent: podiumGrp }); // 2-storey recessed dark-stone lobby
  box(9.6, 3.8, 0.14, 30.0, 2.35, -82.72, glow(0xd8e8f0), { parent: podiumGrp }); // illuminated south lobby atrium
  box(10.8, 0.28, 2.4, 30.0, 4.45, -81.55, 0x26323c, { parent: podiumGrp });      // cantilevered glass-steel entry canopy
  slab(24.0, 36.0, 4.80, 25.84, -93.0, -83.0, km, { cast: true, parent: podiumGrp }); // main glass curtain-wall shaft
  // Crisp anodized vertical silver architectural corner & lower centre fins (stop below KUROSE sign!)
  for (const [fx, fz] of [[23.95, -93.05], [36.05, -93.05], [23.95, -82.95], [36.05, -82.95]]) {
    box(0.32, 25.6, 0.32, fx, 13.0, fz, 0x6c8090, { parent: podiumGrp });
  }
  for (const [fx, fz] of [[30.0, -82.95], [30.0, -93.05]]) {
    box(0.28, 18.0, 0.28, fx, 13.8, fz, 0x6c8090, { parent: podiumGrp });
  }
  slab(23.7, 36.3, 25.58, 25.86, -93.3, -82.7, 0x2a343c, { parent: podiumGrp }); // 40F penthouse floor ledge
  plane(9.4, 1.75, kuroseSignMat, 30.0, 24.15, -82.76, 0, 0, podiumGrp);         // faces south toward Kanda & The Hive!
  plane(7.8, 1.45, kuroseSignMat, 23.82, 24.15, -88.0, 0, -Math.PI / 2, podiumGrp); // faces west
  // Toggleable 40F penthouse crown parapet, helipad & twin red aviation beacons
  slab(23.8, 36.2, 29.52, 30.25, -93.2, -82.8, [mat(0x28343e), mat(0x28343e), helipadMat, mat(0x1e262e), mat(0x28343e), mat(0x28343e)], { parent: shellsGrp });
  for (const [bx, bz] of [[24.3, -92.7], [35.7, -92.7], [24.3, -83.3], [35.7, -83.3]]) {
    box(0.28, 0.42, 0.28, bx, 30.46, bz, glow(0xff3028), { parent: shellsGrp });
  }

  // Vera's 4-storey Showa concrete apartment block (1F-2F podium y=0.14..5.74, vera.js 3F at y=5.80, 4F cap in shellsGrp)
  const vm = [fillerDarkMat, fillerDarkMat, roofTarMat, mat(0x283034), fillerDarkMat, fillerDarkMat];
  slab(-13.14, -8.46, 0.14, 5.74, -55.44, -48.76, vm, { cast: true, parent: podiumGrp }); // 1F-2F body
  // 1F & 2F east open-air walkways + corrugated rain awnings (matching s3/29!)
  for (const wy of [0.18, 2.94]) {
    slab(-8.46, -7.35, wy, wy + 0.14, -55.3, -48.9, 0x444e52, { parent: podiumGrp });
    box(0.05, 0.05, 6.4, -7.40, wy + 1.05, -52.1, 0x2c3236, { parent: podiumGrp });
    plane(6.4, 0.85, mat(0x30383c), -7.90, wy + 2.38, -52.1, -0.35, Math.PI / 2, podiumGrp);
  }
  // Black external steel dog-leg staircase along west flank (x = -14.4..-13.14, s3/29!)
  for (const sy of [1.4, 2.9, 4.3, 5.7, 7.1, 8.5]) slab(-14.4, -13.14, sy, sy + 0.12, -52.8, -50.6, 0x20262a, { parent: podiumGrp });
  for (let i = 0; i < 16; i++) box(0.68, 0.07, 0.30, -13.68, 0.4 + i * 0.34, -49.2 - (i % 8) * 0.42, 0x22282c, { parent: podiumGrp });
  for (const [sx, sz] of [[-14.35, -50.6], [-14.35, -52.8], [-14.35, -49.0]]) box(0.08, 10.6, 0.08, sx, 5.44, sz, 0x1c2226, { parent: podiumGrp });
  // Thick silver PVC drainpipe & 3 parked bicycles at 1F south curb
  cyl(0.07, 0.07, 10.8, -8.52, 5.54, -48.66, 0x9ca6aa, { seg: 8, parent: podiumGrp });
  for (const bx of [-12.2, -10.8, -9.6]) {
    cyl(0.28, 0.28, 0.05, bx, 0.42, -48.45, 0x22282c, { rx: Math.PI / 2, seg: 8, parent: podiumGrp });
    cyl(0.28, 0.28, 0.05, bx + 0.72, 0.42, -48.45, 0x22282c, { rx: Math.PI / 2, seg: 8, parent: podiumGrp });
    box(0.75, 0.04, 0.04, bx + 0.36, 0.68, -48.45, 0x5c6870, { parent: podiumGrp });
  }
  slab(-13.14, -8.46, 8.32, 11.2, -55.44, -48.76, vm, { parent: shellsGrp }); // toggleable 4F cap

  // Toto Shimbun 4-storey podium (y = 0..13.96) + vertical fins + lobby canopy + toggleable 6F roof cap & broadcast mast
  const tm = [totoPodiumMat, totoPodiumMat, mat(0x202c36), mat(0x202c36), totoPodiumMat, totoPodiumMat];
  slab(-10.8, 1.1, 0.14, 13.96, 50.4, 66.4, tm, { cast: true, parent: podiumGrp });
  for (let z = 52.0; z <= 64.8; z += 3.2) box(0.24, 13.8, 0.28, -10.88, 7.05, z, 0x324656, { parent: podiumGrp });
  box(4.8, 3.2, 0.18, -4.8, 1.75, 50.34, glow(0x749aa8), { parent: podiumGrp }); // lobby glow N
  box(0.18, 3.2, 5.8, -10.86, 1.75, 58.4, glow(0x749aa8), { parent: podiumGrp }); // lobby glow W (Kanda Ave)
  box(1.8, 0.28, 6.8, -11.75, 3.45, 58.4, 0x1e2e3c, { parent: podiumGrp });       // projecting W entrance canopy
  plane(8.8, 2.0, totoSignMat, -10.94, 12.6, 58.4, 0, -Math.PI / 2, podiumGrp);   // faces west Kanda Ave!
  plane(8.8, 2.0, totoSignMat, -4.8, 12.6, 66.46, 0, 0, podiumGrp);               // faces south
  slab(-10.8, 1.1, 17.02, 19.2, 50.4, 66.4, tm, { parent: shellsGrp });           // roof cap
  slab(-9.2, -0.5, 19.2, 20.6, 52.0, 64.8, 0x2a3640, { parent: shellsGrp });
  cyl(0.06, 0.14, 7.5, -4.8, 24.3, 58.4, 0x627078, { seg: 6, parent: shellsGrp }); // rooftop news radio mast
  box(0.32, 0.32, 0.32, -4.8, 28.1, 58.4, glow(0xff3030), { parent: shellsGrp });  // red aviation beacon
  plane(8.4, 1.9, totoSignMat, -4.8, 19.9, 64.88, 0, 0, shellsGrp);

  // Okada's Bar grounding (keeps authentic 2.2 m EAST side passage open: bar east = -48.05, east block starts -45.7!)
  slab(-58.2, -52.0, 0.14, 2.55, -60.5, -50.2, [shawaFacMat, shawaFacMat, roofTarMat, mat(0x222a30), shawaFacMat, shawaFacMat], { parent: podiumGrp });
  slab(-45.7, -37.8, 0.14, 2.55, -60.5, -50.2, [shawaFacMat, shawaFacMat, roofTarMat, mat(0x222a30), shawaFacMat, shawaFacMat], { parent: podiumGrp });
  plane(1.95, 0.56, barSignMat, -48.95, 2.58, -49.82, 0, 0, podiumGrp); // glowing OKADA BAR sign facing south down s1 lane!
  // Toggleable 2F Showa apartment crown over Okada's Bar & taller flanking shells
  slab(-51.9, -47.9, 2.60, 6.4, -60.7, -50.0, [shawaFacMat, shawaFacMat, roofTarMat, mat(0x222a30), shawaFacMat, shawaFacMat], { parent: shellsGrp });
  slab(-58.2, -52.0, 2.55, 7.6, -60.5, -50.2, [shawaFacMat, shawaFacMat, roofTarMat, mat(0x222a30), shawaFacMat, shawaFacMat], { parent: shellsGrp });
  slab(-45.7, -37.8, 2.55, 7.2, -60.5, -50.2, [shawaFacMat, shawaFacMat, roofTarMat, mat(0x222a30), shawaFacMat, shawaFacMat], { parent: shellsGrp });

  // Vertical neon blade signs & AC roof dressing along s1 Kanda backstreet & Kanda Ave (without editing lane.js!)
  box(0.18, 1.55, 0.44, -50.45, 4.4, -15.5, bladeMats[0], { parent: podiumGrp });
  box(0.18, 1.45, 0.42, -45.55, 4.2, -26.0, bladeMats[1], { parent: podiumGrp });
  box(0.18, 1.35, 0.40, -50.45, 3.8, -37.5, bladeMats[2], { parent: podiumGrp });
  box(0.18, 1.45, 0.42, -45.55, 4.0, -44.0, bladeMats[5], { parent: podiumGrp });
}

// 4. Surrounding Tokyo city context blocks (varied facades, rooftop HVAC/tanks/parapets/billboards & 1F shopfronts!)
{
  const fPool = [fillerDarkMat, fillerWarmMat, fillerGlassMat, fillerTileMat];
  const aPool = [awningBlue, awningRed, awningTeal, awningDark];
  let bIdx = 0;
  const addB = (x0, x1, z0, z1, h, style = 'auto', opts = {}) => {
    const idx = bIdx++;
    const w = x1 - x0, d = z1 - z0, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, topY = 0.14 + h;
    const m = style === 'glass' ? fillerGlassMat : style === 'warm' ? fillerWarmMat : style === 'tile' ? fillerTileMat : style === 'dark' ? fillerDarkMat : fPool[idx % fPool.length];
    slab(x0, x1, 0.14, topY, z0, z1, [m, m, roofTarMat, mat(0x1a2228), m, m], { parent: cityGrp });
    // Raised concrete parapet coping around all 4 roof edges
    const pc = 0x2c363e, ph = 0.42, pt = 0.28;
    slab(x0 - 0.04, x1 + 0.04, topY, topY + ph, z0 - 0.04, z0 + pt, pc, { parent: cityGrp });
    slab(x0 - 0.04, x1 + 0.04, topY, topY + ph, z1 - pt, z1 + 0.04, pc, { parent: cityGrp });
    slab(x0 - 0.04, x0 + pt, topY, topY + ph, z0, z1, pc, { parent: cityGrp });
    slab(x1 - pt, x1 + 0.04, topY, topY + ph, z0, z1, pc, { parent: cityGrp });
    // Rooftop mechanical penthouse, HVAC units, water tank & aerials
    if (w >= 8 && d >= 8) {
      const pw = Math.min(6.0, w * 0.32), pd = Math.min(6.0, d * 0.32), ph2 = h >= 14 ? 2.1 : 1.3;
      box(pw, ph2, pd, cx - w * 0.12, topY + ph2 / 2, cz - d * 0.10, 0x2e3942, { parent: cityGrp });
      for (let k = 0; k < 2; k++) {
        box(1.5, 0.85, 1.1, cx + w * 0.18, topY + 0.42, cz + (k - 0.5) * 2.2, 0x424e56, { parent: cityGrp });
      }
      if (idx % 2 === 0) {
        cyl(0.85, 0.85, 1.9, cx - w * 0.22, topY + 1.35, cz + d * 0.20, 0x5c6a72, { seg: 10, parent: cityGrp });
        box(1.2, 0.45, 1.2, cx - w * 0.22, topY + 0.22, cz + d * 0.20, 0x2a343b, { parent: cityGrp });
      }
      if (h >= 16) {
        const ah = 4.5 + (idx % 3) * 1.4;
        cyl(0.05, 0.11, ah, cx + w * 0.26, topY + ah / 2, cz - d * 0.26, 0x627078, { seg: 6, parent: cityGrp });
        box(0.28, 0.28, 0.28, cx + w * 0.26, topY + ah + 0.1, cz - d * 0.26, glow(0xff3430), { parent: cityGrp });
      }
    }
    // Optional rooftop glowing billboard facing south (+z) or west (-x)
    if (opts.billS) {
      const bm = billboardMats[idx % billboardMats.length];
      const bw = Math.min(10, w * 0.62);
      box(bw, 3.2, 0.24, cx, topY + 2.2, z1 - 0.6, 0x1e2830, { parent: cityGrp });
      plane(bw - 0.2, 3.0, bm, cx, topY + 2.2, z1 - 0.46, 0, 0, cityGrp);
    }
    if (opts.billW) {
      const bm = billboardMats[(idx + 1) % billboardMats.length];
      const bw = Math.min(10, d * 0.62);
      box(0.24, 3.2, bw, x0 + 0.6, topY + 2.2, cz, 0x1e2830, { parent: cityGrp });
      plane(bw - 0.2, 3.0, bm, x0 + 0.46, topY + 2.2, cz, 0, -Math.PI / 2, cityGrp);
    }
    // Optional ground-floor shopfront shutters, striped awning & vertical neon blade sign
    if (opts.shopE) {
      for (let z = z0 + 3.0; z <= z1 - 3.0; z += 5.5) {
        box(0.14, 2.5, 3.8, x1 + 0.04, 1.4, z, shutterMat, { parent: cityGrp });
        plane(4.0, 1.0, aPool[(idx + Math.round(z)) % aPool.length], x1 + 0.48, 2.9, z, -0.52, Math.PI / 2, cityGrp);
      }
      box(0.24, 2.2, 0.58, x1 + 0.25, Math.min(h - 1.5, 5.2), cz, bladeMats[idx % bladeMats.length], { parent: cityGrp });
    }
    if (opts.shopW) {
      for (let z = z0 + 3.0; z <= z1 - 3.0; z += 5.5) {
        box(0.14, 2.5, 3.8, x0 - 0.04, 1.4, z, shutterMat, { parent: cityGrp });
        plane(4.0, 1.0, aPool[(idx + Math.round(z)) % aPool.length], x0 - 0.48, 2.9, z, -0.52, -Math.PI / 2, cityGrp);
      }
      box(0.24, 2.2, 0.58, x0 - 0.25, Math.min(h - 1.5, 5.2), cz, bladeMats[(idx + 2) % bladeMats.length], { parent: cityGrp });
    }
    if (opts.shopS) {
      for (let x = x0 + 3.0; x <= x1 - 3.0; x += 5.5) {
        box(3.8, 2.5, 0.14, x, 1.4, z1 + 0.04, shutterMat, { parent: cityGrp });
        plane(4.0, 1.0, aPool[(idx + Math.round(x)) % aPool.length], x, 2.9, z1 + 0.48, -0.52, 0, cityGrp);
      }
      box(0.58, 2.2, 0.24, cx, Math.min(h - 1.5, 5.2), z1 + 0.25, bladeMats[(idx + 3) % bladeMats.length], { parent: cityGrp });
    }
  };
  // Far west skyline (stepped back from Kanda backstreet & Police Station)
  addB(-104, -76, -54, -30, 14, 'glass', { billS: true });
  addB(-104, -76, -24, -10, 11, 'warm', { shopS: true });
  addB(-104, -78, 12, 34, 15, 'tile');
  addB(-104, -78, 40, 56, 12, 'dark');
  addB(-100, -76, 74, 108, 13, 'warm');
  // Ordinary Showa commercial/office blocks directly across Station Ave from s1 lane (blocks sightline to Police!)
  addB(-60.0, -36.5, 10.0, 31.0, 11.5, 'dark', { shopE: true });
  addB(-60.0, -36.5, 36.0, 54.0, 10.0, 'warm', { shopE: true, shopS: true });
  // Lower infill behind the relocated Kanda Police Station (z = 74..91 is Police)
  addB(-58.0, -36.5, 95.5, 114.0, 8.5, 'tile', { shopE: true });
  // North of Chuo viaduct (modern glass business district; Kurose HQ occupies x=24..36, z=-93..-83)
  addB(-92, -62, -102, -76, 20, 'glass');
  addB(-54, -34, -102, -76, 16, 'warm', { billS: true });
  addB(-18, 10, -102, -76, 20, 'glass', { billS: true });
  addB(40, 49, -102, -80, 17, 'glass');
  addB(78, 106, -102, -76, 22, 'glass');
  // Mid-north flanking newer apartment blocks squeezing Vera's 4F block (s3/29!) + Jack's office infill
  addB(-22.5, -15.8, -56.5, -48.5, 13.5, 'tile', { shopW: true });
  addB(-5.2, 4.5, -56.5, -48.5, 13.0, 'tile', { shopS: true });
  addB(6.5, 13.0, -56.5, -48.5, 6.8, 'warm', { shopS: true });
  addB(34, 44, -56, -42, 7.0, 'warm', { shopS: true });   // clear of the street in front of Jack's building (412)
  // West of hotel (along Kanda Ave)
  addB(-22, -12, -26, -10, 8.5, 'warm', { shopW: true, shopS: true });
  // Mid-block between run.js, Toto & Hive (kept low so Station Ave & Hotel stay open!)
  addB(-22, -14, 10, 40, 7.5, 'tile', { shopW: true });
  addB(-22, 6, 82, 106, 8.5, 'dark', { shopW: true, shopS: true });
  addB(10, 28, 54, 78, 8.0, 'warm', { shopW: true });
  // East of viaduct (stepped down on SE viewing edge so Hive & ramp are unobstructed)
  addB(80, 108, -54, -14, 18, 'glass', { billW: true });
  addB(82, 112, 12, 46, 14, 'dark', { billW: true });
  addB(84, 112, 68, 112, 10, 'tile');
}

// 5. Story routes & dashed district links
function addRibbon(pts, hex, radius = 0.24) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.12);
  const geo = new THREE.TubeGeometry(curve, Math.max(16, pts.length * 10), radius, 6, false);
  routesGrp.add(new THREE.Mesh(geo, glow(hex)));
}
function addDashedArc(a, b, hex, lift = 10) {
  const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
  const mid = va.clone().lerp(vb, 0.5); mid.y = Math.max(va.y, vb.y) + lift;
  const pts = new THREE.QuadraticBezierCurve3(va, mid, vb).getPoints(28);
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const line = new THREE.Line(geo, new THREE.LineDashedMaterial({ color: hex, dashSize: 2.0, gapSize: 1.4, transparent: true, opacity: 0.78 }));
  line.computeLineDistances();
  routesGrp.add(line);
}
function buildRoutes() {
  // Exact 1:1 continuous story routes (NOTE: run.js ROUTE_PTS is [x, z, y]!)
  const runV = loaded.run?.gb?._viewer;
  if (runV?.ROUTE_PTS) addRibbon(runV.ROUTE_PTS.map(([x, z, y]) => [x, (y || 0) + 0.55, z]), 0xff5ea8, 0.32);
  const hiveV = loaded.hive?.gb?._viewer;
  if (hiveV?.ESCAPE_PTS) addRibbon(hiveV.ESCAPE_PTS.map(([x, y, z]) => [x + 47.2, y + 0.35, z + 110.0]), 0xff4048, 0.20);
  if (hiveV?.MARA_PTS) addRibbon(hiveV.MARA_PTS.map(([x, y, z]) => [x + 47.2, y + 0.28, z + 110.0]), 0x38e2ff, 0.18);
  // Sakai / Mara Kanda lane walk
  addRibbon([[-48.0, 0.5, 2.0], [-48.0, 0.5, -14.5], [-48.2, 0.5, -30.0], [-48.9, 0.5, -50.2]], 0xffd866, 0.26);
  // Honest compressed-distance dashed district arcs (note: NO lane->Police arc — Mara flees N to Okada's Bar!)
  addDashedArc([-48, 4, -50], [16, 5, -57], 0x62d6ba, 12);      // bar -> Jack's office
  addDashedArc([-10.8, 8, -49], [-46, 4, 74], 0xf0b86e, 18);    // Vera's Home -> Police (s4->s5, far SW!)
  addDashedArc([-10.8, 8, -49], [-1, 4, -13], 0xf0b86e, 9);     // Vera's Home -> Hotel (s76!)
  addDashedArc([18, 5, -55], [0, 4, -15], 0x62d6ba, 10);        // Jack's office -> Hotel
  addDashedArc([4, 2, -8], [-6, 15, 52], 0x6ee2f0, 12);         // Hotel -> Toto Shimbun
  addDashedArc([-2, 16, 52], [28, 28, -84], 0xe6c68a, 18);      // Toto Shimbun -> Kurose 40F (s82->s83!)
  addDashedArc([32, 28, -84], [47, 6, 98], 0xe6c68a, 22);       // Kurose 40F -> The Hive (s51 model / s83 follow!)
  addDashedArc([0, 15, 62], [46, 4, 98], 0x6ee2f0, 12);         // Toto Shimbun -> The Hive
  addDashedArc([52.5, 3, 108.2], [68.5, 3, -49.0], 0xff9240, 26); // Old Kaneko's -> New Kaneko's (s98/s100!)
  // New story routes: s63a Pachinko escape -> Okada's Bar (s64), m18 walk -> Kaneko's, s77a Black Glass Ave
  addDashedArc([72.0, 2.0, -99.0], [67.0, 2.0, -109.0], 0xff5eb4, 4);  // Kato Lockers -> Pachinko (s63a)
  addDashedArc([54.5, 2.5, -109.0], [-48.9, 3.0, -50.1], 0xff5eb4, 24);// Pachinko AC alley -> Okada's Bar (s64!)
  addDashedArc([18.0, 4.5, -57.5], [15.5, 3.0, 82.8], 0x4ee6a8, 22);   // Jack's Office -> m18 Cutscene Walk
  addDashedArc([15.5, 2.5, 109.2], [50.8, 2.5, 110.0], 0x4ee6a8, 10);  // m18 Cutscene Walk -> Kaneko's (m18/06!)
  addDashedArc([26.0, 26.0, -88.0], [-29.0, 3.0, -89.0], 0x58c0ff, 14);// Kurose 40F HQ -> Black Glass Ave (s77a!)
}

// 6. Unified rain streaks
{
  const pts = [];
  for (let i = 0; i < 950; i++) {
    const rx = -80 + rnd() * 170, ry = 1 + rnd() * 42, rz = -98 + rnd() * 228;
    pts.push(rx, ry, rz, rx - 0.14, ry - 1.4, rz + 0.08);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  rainGrp.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xa6c8d8, transparent: true, opacity: 0.22 })));
}

// ---------------------------------------------------------------- unified lighting + fixed 28-slot PointLight pool
const hemi = new THREE.HemisphereLight(0x6e94b2, 0x1c242c, 1.15); scene.add(hemi);
const key = new THREE.DirectionalLight(0xaad0e8, 0.72);
key.position.set(-48, 120, 62);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -120; key.shadow.camera.right = 120;
key.shadow.camera.top = 140; key.shadow.camera.bottom = -140;
key.shadow.camera.near = 20; key.shadow.camera.far = 280;
key.shadow.bias = -0.0005;
scene.add(key);
const fill = new THREE.DirectionalLight(0x7ba4bc, 0.44);
fill.position.set(80, 60, -70);
scene.add(fill);

const POOL_SIZE = 36;
const lightPool = Array.from({ length: POOL_SIZE }, () => {
  const l = new THREE.PointLight(0xffffff, 0, 12, 2);
  l.position.set(0, -100, 0);
  scene.add(l);
  return l;
});
const capturedLights = []; // { setId, src, baseColor, baseInt, baseDist, baseDecay }

function syncLightPool(focusId = 'run') {
  const isPlan = state.light === 'plan';
  const isDay = state.light === 'overcast';
  const mult = isPlan ? 0.18 : isDay ? 0.42 : 1.0;
  const visibleSets = new Set(PLACES.filter((p) => loaded[p.id]?.mount.visible).map((p) => p.id));

  const tmp = new THREE.Vector3();
  const active = capturedLights.filter((c) => visibleSets.has(c.setId) && c.src.intensity > 0.05);
  const focused = active.filter((c) => c.setId === focusId || (focusId === 'hive' && c.setId === 'kaneko') || (focusId === 'lane' && c.setId === 'bar') || ((focusId === 's5' || focusId === 's6') && (c.setId === 's5' || c.setId === 's6')))
    .sort((a, b) => b.src.intensity - a.src.intensity).slice(0, 16);
  const used = new Set(focused);
  // Ensure every other visible set gets its brightest landmark light first
  const rest = [];
  for (const p of PLACES) {
    if (p.id === focusId || !visibleSets.has(p.id)) continue;
    const best = active.filter((c) => c.setId === p.id && !used.has(c)).sort((a, b) => b.src.intensity - a.src.intensity)[0];
    if (best) { rest.push(best); used.add(best); }
  }
  const extra = active.filter((c) => !used.has(c)).sort((a, b) => b.src.intensity - a.src.intensity);
  const picked = [...focused, ...rest, ...extra].slice(0, POOL_SIZE);

  for (let i = 0; i < POOL_SIZE; i++) {
    const slot = lightPool[i], src = picked[i];
    if (!src) { slot.intensity = 0; continue; }
    src.src.getWorldPosition(tmp);
    slot.position.copy(tmp);
    slot.color.copy(src.src.color);
    const boost = ((src.setId === 'kaneko' && (focusId === 'kaneko' || state.hiveFloor === 1)) || src.setId === 'kaneko-new') ? 1.85
      : (src.setId === 'hotel' || src.setId === 'bar' || src.setId === 'office' || src.setId === 's5' || src.setId === 'vera' || src.setId === 'kurose') ? 1.40 : 1.0;
    slot.intensity = src.src.intensity * mult * boost;
    slot.distance = Math.max(src.src.distance || 14, (src.setId === 'kaneko' || src.setId === 'kaneko-new') ? 13 : 8);
    slot.decay = src.src.decay ?? 2;
  }
}

// ---------------------------------------------------------------- load & mount all 9 real sets
window.__WORLD_LOAD = { active: null, captured: {} };
const loaded = {};
let lastChildGB = null;
let worldBootDone = false;
let worldGB = { ready: false };

// Race-proof trap: keeps window.GB.ready === false until ALL 9 sets are mounted!
Object.defineProperty(window, 'GB', {
  configurable: true,
  get() {
    if (worldBootDone) return worldGB;
    if (!lastChildGB) return worldGB;
    return new Proxy(lastChildGB, {
      get(t, k) {
        if (k === 'ready') return false;
        const v = Reflect.get(t, k);
        return typeof v === 'function' ? v.bind(t) : v;
      },
      set(t, k, val) { return Reflect.set(t, k, val); },
    });
  },
  set(v) { lastChildGB = v; },
});

function meshLocalBox(mesh, rootInv) {
  if (!mesh.geometry) return null;
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const bb = mesh.geometry.boundingBox.clone();
  const m = new THREE.Matrix4().multiplyMatrices(rootInv, mesh.matrixWorld);
  bb.applyMatrix4(m);
  return bb;
}

function shouldPrune(id, bb, sz, c, obj, srcScene) {
  // Strip huge redundant ground planes across all sets
  if (sz.y < 0.5 && (sz.x > 85 || sz.z > 85) && c.y < 0.05) return 'ground';

  if (id === 'lane') {
    if (sz.y < 0.2 && sz.x > 45 && c.y < 0.1) return 'ew-road';
    if (Math.abs(c.x) > 10.6 || c.z > 8.1) return 'ew-flank-blocks';
    if (c.z < -46.2 && sz.x > 12) return 'proxy-bar';
    if (c.z < -45.5 && Math.abs(c.x + 0.9) < 1.2 && sz.z < 0.4) return 'proxy-bar-door';
    if (obj.isSprite) return 'label-sprite';
  }
  if (id === 'bar') {
    if (sz.y < 0.2 && sz.x > 20 && sz.z > 20) return 'bar-ground';
    if (c.z > 5.0) return 'across-lane-wall';
    if (c.x < -3.0 && sz.x > 3.5) return 'west-neighbour';
    if (obj.isLineSegments && (sz.y > 1.2 || sz.x > 2.5)) return 'set-rain';
  }
  if (id === 'office') {
    if (obj.userData.standIn) return 'stand-in';        // office.js's own railway and storey above
    if (obj.isLineSegments && (sz.y > 1.2 || sz.x > 2.5)) return 'set-rain';
  }
  if (id === 'hotel') {
    if (bb.max.y < -0.10 && (sz.x > 18 || sz.z > 10 || c.z > 5.1 || c.x < -5.2 || c.x > 12.8)) return 'hotel-ext-ground';
    if (c.z > 5.2 && bb.min.y < 0.1) return 'hotel-kerb';
  }
  if (id === 'toto') {
    if (c.x < -5.5 || c.z < -8.2) return 'toto-skyline';
  }
  if (id === 'run') {
    if (c.x >= -11.2 && c.x <= 8.8 && c.z >= -22.8 && c.z <= -8.2 && bb.max.y > 0.22) return 'proxy-hotel';
    if (c.z > 48.1 && c.x < 50.5 && bb.max.y > 0.22) return 'proxy-hive-garages';
    if (c.z > 54.0 && sz.y < 0.3 && bb.max.x < 50.5) return 'proxy-hive-walk';
    if (c.z > 58.0 && sz.y < 0.1 && c.x > 49 && c.x < 61) return 'proxy-road-marks';
    if (sz.z > 100 && bb.min.x >= 60.5) return 'run-long-viaduct';
    if (c.z > 41.5 && bb.min.x >= 60.5 && bb.max.y > 4.8) return 'run-ramp-viaduct';
    if (c.z > 48.5 && bb.min.x >= 60.5 && c.x <= 72.0) return 'run-south-viaduct';
    if (sz.y < 0.05 && c.y > 0.002 && c.y < 0.025 && obj.material?.transparent && !obj.material?.map) return 'run-flat-sheen';
    // Hide run.js's own viaduct train (world.js drives the unified Yamanote train!)
    if (bb.min.x >= 62.2 && bb.max.x <= 70.8 && bb.min.y >= 6.0 && sz.y > 2.2 && sz.z > 8) return 'run-train';
  }
  if (id === 'hive') {
    if (obj === srcScene?.userData?.kanekoShutter) return 'hive-kaneko-shutter';
    if (sz.x > 70 && sz.z > 70 && sz.y < 0.5) return 'hive-ground';
    if (sz.z > 65 && bb.min.x >= 13.5 && bb.max.y > 8.0) return 'hive-long-viaduct';
    if (c.z < -31.0 && bb.min.x >= 14.4) return 'hive-ramp-viaduct';
    if (c.z < -48.5 && bb.min.x >= 13.5 && bb.max.y > 8.0) return 'hive-north-viaduct';
    // Hide hive.js's own train (world.js drives the unified upper train!)
    if (bb.min.x >= 14.8 && bb.max.x <= 24.5 && bb.min.y >= 9.8 && sz.y > 2.2 && sz.z > 8) return 'hive-train';
    // Hide hive.js's simplified Kaneko 1F interior so real kaneko.js shines inside! (2.75 prunes split alarm pipe)
    if (c.x >= 1.48 && c.x <= 8.38 && c.z >= -3.55 && c.z <= 0.12 && bb.min.y >= -0.02 && bb.max.y <= 2.75) {
      if (!(Math.abs(c.x - 1.40) < 0.12 || Math.abs(c.x - 8.45) < 0.12 || sz.x > 6.5 && sz.z > 10)) return 'hive-kaneko-proxy';
    }
    if (obj.isLineSegments) return 'hive-rain';
  }
  if (id === 'kaneko') {
    if (c.z < -3.65 || c.z > 0.25 || c.x < -2.35 || c.x > 5.0) return 'kaneko-outside';
    if (sz.x > 12 || sz.z > 12) return 'kaneko-ground';
  }
  if (id === 'kaneko-new') {
    if (c.x > 3.65 || c.z < -3.4 || c.z > 3.0 || sz.x > 10 || sz.z > 10) return 'kaneko-new-ext';
  }
  return null;
}

async function mountPlace(place) {
  const { id, pos } = place;
  lastChildGB = null;
  window.__WORLD_LOAD.active = id;
  await import(`./${id}.js`);
  const t0 = performance.now();
  while (!lastChildGB || !lastChildGB.ready) {
    if (performance.now() - t0 > 15000) throw new Error(`Timeout waiting for ${id}.js`);
    await new Promise((r) => setTimeout(r, 10));
  }
  const gb = lastChildGB;
  const slot = window.__WORLD_LOAD.captured[id];
  window.__WORLD_LOAD.active = null;
  // Remove any detached dummy canvases appended to body
  document.querySelectorAll('canvas[data-world-dummy="1"]').forEach((c) => c.remove());

  const srcScene = slot.scenes[0];
  // Set each scene into its cleanest default night/active pose first
  const visDiff = { roofOnly: new Set(), tallOnly: new Set() };
  try {
    if (id === 'lane') { gb.setShot('cu'); gb.frame(60); }
    else if (id === 'bar' || id === 'office') {
      gb.setShot('stills'); gb.frame(0);
      const visFull = new Map(); srcScene.traverse((o) => visFull.set(o, o.visible));
      gb.setShot('over'); gb.frame(0);
      srcScene.traverse((o) => { if (visFull.get(o) && !o.visible) visDiff.roofOnly.add(o); });
      gb.setShot('stills'); gb.frame(0);
    } else if (id === 's5') {
      const v = gb._viewer;
      v.setLight('night');
      v.applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: false, showEast: true, showExt: false });
      if (v.BLOCKS?.[1]) v.placeBlock(v.BLOCKS[1]); // Vera reporting + Young Officer
    } else if (id === 'vera') {
      const v = gb._viewer;
      v.setLight('dusk');
      v.applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: false, showEast: true, showExt: false });
      if (v.BLOCKS?.[1]) v.placeBlock(v.BLOCKS[1]); // s4 cold tea & phone + TV weather
    } else if (id === 'kurose') {
      const v = gb._viewer;
      v.setLight('night');
      v.applyVis({ showRoof: false, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
      if (v.BLOCKS?.[3]) v.placeBlock(v.BLOCKS[3]); // s83 pours tea
    } else if (id === 's6') {
      gb.setShot('stills'); gb.frame(0);
      const visFull = new Map(); srcScene.traverse((o) => visFull.set(o, o.visible));
      gb.setShot('over'); gb.frame(0);
      srcScene.traverse((o) => { if (visFull.get(o) && !o.visible) visDiff.roofOnly.add(o); });
      // Keep over-0 pose (Vera & Ishida seated with cup & form)
      gb.setShot('over'); gb.frame(0);
    } else if (id === 'kaneko') {
      const v = gb._viewer;
      v.setLight('midnight');
      v.applyVis({ showRoof: false, showBeam: false, showFrontOuter: false, showStoreSouth: true, showPass: false, showShutter: false });
      v.setState({ shutter: 0, curtain: 'gap', backOpen: false, futonFolded: false, sketches: 'vera', steam: true, props: [] });
      if (v.BLOCKS?.[2]) v.placeBlock(v.BLOCKS[2]); // s56-s57 Vera on stool 3, Mara peeking!
    } else if (id === 'kaneko-new') {
      const v = gb._viewer;
      v.setLight('night');
      v.applyVis({ showRoof: true, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
      if (v.BLOCKS?.[3]) v.placeBlock(v.BLOCKS[3]); // s100/161 Three in Steam!
    } else if (['ishida', 'bridge-car', 'yakitori', 'mara', 'ueno', 'rooftop', 'service', 'noodle-arch', 'breakfast', 'pachinko', 'hive-walk', 'kurose-street'].includes(id)) {
      const v = gb._viewer;
      v.applyVis({ showRoof: id === 'bridge-car', showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false, showDeck: false });
      const bi = id === 'ishida' || id === 'rooftop' || id === 'pachinko' || id === 'hive-walk' ? 3 : id === 'yakitori' || id === 'kurose-street' ? 2 : 1;
      if (v.BLOCKS?.[bi]) v.placeBlock(v.BLOCKS[bi]);
    } else if (id === 'hotel') {
      const v = gb._viewer;
      v.setLight('service');
      v.applyVis({ showRoof: false, showSouth: true, showNorth: true, showWest: true, showEast: true, showCanopy: true, showExt: false, showNeighbors: false });
      v.setDoors({ street: 0.45, lounge: 0.45, staff: 0 });
      v.setClock(10, 0);
      if (v.BLOCKS?.[1]) v.placeBlock(v.BLOCKS[1]); // s66-wait
    } else if (id === 'toto') {
      const v = gb._viewer;
      v.setLight('night');
      v.applyVis({ showRoof: false, showSouth: true, showNorth: true, showWest: true, showEast: true, showExt: false });
      v.setDoors({ office: 0.75, entry: 0.5, east: 0 });
      if (v.BLOCKS?.[3]) v.placeBlock(v.BLOCKS[3]); // s82-tape
    } else if (id === 'run') {
      const v = gb._viewer;
      v.setLight('run');
      v.applyVis({ showWest: true, showSouth: true, showNorth: true, showFar: false, showCat: true, showRain: false });
      v.setSignal('red');
      if (v.BLOCKS?.[3]) v.placeBlock(v.BLOCKS[3]); // confrontation / crossing
    } else if (id === 'hive') {
      const v = gb._viewer;
      v.setLight('alarm');
      v.applyVis({ floor: 0, showSouth: true, showCrown: true, showViaduct: true, showFar: false });
      v.setSceneMode('s70', 0); // iconic carpark sedan + flashes!
    }
  } catch (e) {
    console.warn(`Init warn for ${id}:`, e);
  }

  // Update world matrices in local scene space, prune overlaps, and capture/disable local lights
  srcScene.updateMatrixWorld(true);
  const rootInv = new THREE.Matrix4().copy(srcScene.matrixWorld).invert();
  const pruned = new Set();
  const stats = { kept: 0, pruned: 0, lights: 0, reasons: {} };

  srcScene.traverse((obj) => {
    if (obj.isLight) {
      stats.lights++;
      obj.castShadow = false;
      if (obj.isPointLight) {
        capturedLights.push({ setId: id, src: obj });
      }
      obj.visible = false; // unified world lighting + fixed 28-slot pool handles all lighting!
      return;
    }
    if (obj.isMesh || obj.isLineSegments || obj.isSprite) {
      obj.castShadow = false; // unified shadows from world structures keep SwiftShader & GPU blazing fast
      // Clear per-set clipping planes (e.g. lane.js)
      const matsArr = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of matsArr) if (m.clippingPlanes?.length) m.clippingPlanes = [];

      const bb = obj.isMesh ? meshLocalBox(obj, rootInv) : new THREE.Box3().setFromObject(obj);
      if (bb && !bb.isEmpty()) {
        const sz = new THREE.Vector3(), c = new THREE.Vector3();
        bb.getSize(sz); bb.getCenter(c);
        const reason = shouldPrune(id, bb, sz, c, obj, srcScene);
        if (reason) {
          pruned.add(obj);
          obj.visible = false;
          stats.pruned++;
          stats.reasons[reason] = (stats.reasons[reason] || 0) + 1;
          return;
        }
      }
      // Harmonize lane.js's bright neutral grey-box facades & asphalt with the cooler rainy Tokyo palette
      if (id === 'lane' && obj.isMesh) {
        for (const m of matsArr) {
          if (m.isMeshLambertMaterial && !m.map && !m.userData._laneTinted) {
            const { r, g, b } = m.color;
            if (r > 0.14 && Math.abs(r - g) < 0.06 && Math.abs(g - b) < 0.06) {
              const k = r < 0.24 ? 0.58 : 0.44;
              m.color.setRGB(r * k, g * (k + 0.05), b * (k + 0.11));
              m.userData._laneTinted = true;
            }
          }
        }
      }
      if (obj.isMesh) stats.kept++;
    }
  });

  // Reparent into unified mount group at exact world offset
  const mount = new THREE.Group();
  mount.name = `mount_${id}`;
  mount.position.set(...pos);
  mount.rotation.y = place.rotY || 0;
  while (srcScene.children.length) mount.add(srcScene.children[0]);
  mountsGrp.add(mount);

  loaded[id] = { place, gb, mount, pruned, visDiff, stats };
}

// ---------------------------------------------------------------- unified state controls
const state = {
  light: 'night',     // 'night' | 'overcast' | 'plan'
  cutaway: true,      // true = roofs off (dollhouse diorama showing glowing interiors!)
  shells: false,      // true = full upper crowns/roof caps on hotel/office/s6/toto/hive
  city: true,         // surrounding low-profile Tokyo blocks
  routes: true,       // story routes & dashed district links
  rain: true,         // unified rain streaks
  trainsOn: true,     // animated commuter trains
  hiveFloor: 0,       // 0=All, 1=1F, 2=2F, 3=3F, 4=Roof
  policeFloor: 0,     // 0=Split (s5 1F + s6 2F both visible), 1=1F s5 only, 2=2F s6 capped
  hiveMode: 's70',    // 's70' | 's71' | 'escape'
  focusId: 'run',     // active set for local PointLight pool priority
};

function enforcePruned() {
  for (const item of Object.values(loaded)) {
    for (const obj of item.pruned) obj.visible = false;
    // Keep all native lights disabled so only the unified 28-slot pool renders
  }
  for (const c of capturedLights) c.src.visible = false;
}

function applyCutaway() {
  const cut = state.cutaway;
  shellsGrp.visible = state.shells && !cut;
  for (const id of ['bar', 'office', 's6']) {
    const it = loaded[id]; if (!it) continue;
    for (const o of it.visDiff.roofOnly) o.visible = !cut;
  }
  // Kanda Police Station 1F (s5) / 2F (s6) / 3F (ishida) floor cutaway
  const pf = !cut ? 3 : state.policeFloor;
  policeFloor2Front.visible = (pf >= 2) || !cut;
  policeFloor2Rear.visible = (pf !== 1) || !cut;
  if (loaded.s5) {
    loaded.s5.gb._viewer.applyVis({ showRoof: !cut || pf >= 2, showNorth: true, showSouth: true, showWest: !cut, showEast: true, showExt: false });
    loaded.s5.mount.visible = loaded.s5.userVisible !== false;
  }
  if (loaded.s6) {
    loaded.s6.mount.visible = (pf !== 1 || !cut) && loaded.s6.userVisible !== false;
  }
  if (loaded.ishida) {
    loaded.ishida.gb._viewer.applyVis({ showRoof: !cut, showNorth: !cut || !state.cutPoliceNorth, showSouth: !cut, showWest: !cut || state.focusId !== 'ishida', showEast: true, showExt: false });
    loaded.ishida.mount.visible = (pf === 3 || !cut) && loaded.ishida.userVisible !== false;
  }
  if (loaded.rooftop) {
    loaded.rooftop.mount.visible = (!cut || state.focusId !== 'office') && loaded.rooftop.userVisible !== false;
  }
  for (const nid of ['bridge-car', 'yakitori', 'mara', 'ueno', 'service', 'noodle-arch', 'breakfast', 'pachinko', 'hive-walk', 'kurose-street']) {
    if (!loaded[nid]) continue;
    loaded[nid].gb._viewer.applyVis({
      showRoof: nid === 'bridge-car' ? (!cut || state.focusId !== 'bridge-car') : !cut,
      showNorth: true, showSouth: !cut || (nid !== 'mara' && nid !== 'service' && nid !== 'breakfast' && nid !== 'pachinko'),
      showWest: !cut || (nid !== 'mara' && nid !== 'service' && nid !== 'breakfast'),
      showEast: true, showExt: false, showDeck: false,
    });
    if (nid === 'bridge-car') loaded[nid].gb._viewer.setState({ line180: false });
  }
  if (loaded.vera) {
    loaded.vera.gb._viewer.applyVis({ showRoof: !cut, showNorth: true, showSouth: !cut || state.shells || state.focusId !== 'vera', showWest: !cut || state.focusId !== 'vera', showEast: true, showExt: false });
  }
  if (loaded.kurose) {
    loaded.kurose.gb._viewer.applyVis({ showRoof: !cut, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false });
  }
  if (loaded.hotel) {
    loaded.hotel.gb._viewer.applyVis({ showRoof: !cut, showSouth: true, showNorth: true, showWest: true, showEast: true, showCanopy: true, showExt: false, showNeighbors: false });
  }
  if (loaded.toto) {
    loaded.toto.gb._viewer.applyVis({ showRoof: !cut, showSouth: true, showNorth: true, showWest: true, showEast: true, showExt: false });
  }
  if (loaded.kaneko) {
    const openStore = cut && (state.focusId === 'kaneko' || state.hiveFloor === 1);
    loaded.kaneko.gb._viewer.applyVis({ showRoof: false, showBeam: false, showFrontOuter: false, showStoreSouth: !openStore, showPass: false, showShutter: false });
  }
  if (loaded['kaneko-new']) {
    loaded['kaneko-new'].gb._viewer.applyVis({
      showRoof: !cut, showNorth: true, showSouth: true, showWest: true, showEast: true, showExt: false,
    });
  }
  if (loaded.run) {
    // In cutaway mode, hide run.js's south office blocks so Station Ave & Hotel glow cleanly from the south!
    loaded.run.gb._viewer.applyVis({ showWest: true, showSouth: !cut || state.shells, showNorth: true, showFar: false, showCat: true, showRain: false });
  }
  if (loaded.hive) {
    const f = state.hiveFloor;
    loaded.hive.gb._viewer.applyVis({
      floor: f,
      showSouth: !cut && f === 0,
      showCrown: state.shells && !cut && (f === 0 || f === 4),
      showViaduct: true,
      showFar: false,
    });
    if (loaded.hive.gb._viewer.scene?.userData?.kanekoShutter) loaded.hive.gb._viewer.scene.userData.kanekoShutter.visible = false;
    if (loaded.kaneko) loaded.kaneko.mount.visible = (f === 0 || f === 1) && (loaded.hive.userVisible !== false) && (loaded.kaneko.userVisible !== false);
  }
  // In plan/cutaway, keep lane visible by nudging building alpha/clipping? Keep lane's authentic geometry intact.
  enforcePruned();
  syncLightPool(state.focusId);
}

function setLight(mode) {
  state.light = mode;
  const isPlan = mode === 'plan', isDay = mode === 'overcast';
  scene.background.setHex(isPlan ? 0x16202a : isDay ? 0x647682 : 0x081018);
  scene.fog.color.setHex(isPlan ? 0x16202a : isDay ? 0x647682 : 0x081018);
  scene.fog.density = isPlan ? 0.0 : isDay ? 0.0018 : 0.0020;
  hemi.color.setHex(isPlan ? 0xeaf4fc : isDay ? 0xd8e6ee : 0x84acc8);
  hemi.groundColor.setHex(isPlan ? 0x5c6a74 : isDay ? 0x505a60 : 0x2a3844);
  hemi.intensity = isPlan ? 2.25 : isDay ? 1.68 : 1.90;
  key.color.setHex(isPlan ? 0xffffff : isDay ? 0xf2f7fa : 0xc8e4f6);
  key.intensity = isPlan ? 1.35 : isDay ? 1.22 : 1.20;
  fill.intensity = isPlan ? 0.85 : isDay ? 0.60 : 0.74;
  for (const fm of facadeMats) fm.emissiveIntensity = isPlan ? 0.15 : isDay ? 0.18 : fm.userData.baseEmissive;
  rainGrp.visible = state.rain && !isPlan;

  try {
    if (loaded.toto) loaded.toto.gb._viewer.setLight(isDay ? 'overcast' : isPlan ? 'plan' : 'night');
    if (loaded.hotel) loaded.hotel.gb._viewer.setLight(isPlan ? 'plan' : 'service');
    if (loaded.run) loaded.run.gb._viewer.setLight(isPlan ? 'plan' : 'run');
    if (loaded.hive) loaded.hive.gb._viewer.setLight(isPlan ? 'plan' : 'alarm');
    if (loaded.kaneko) loaded.kaneko.gb._viewer.setLight(isDay ? 'day' : isPlan ? 'plan' : 'midnight');
    if (loaded['kaneko-new']) loaded['kaneko-new'].gb._viewer.setLight(isPlan ? 'plan' : isDay ? 'dawn' : 'night');
    if (loaded.s5) loaded.s5.gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded.vera) loaded.vera.gb._viewer.setLight(isPlan ? 'plan' : isDay ? 'dawn' : 'dusk');
    if (loaded.kurose) loaded.kurose.gb._viewer.setLight(isPlan ? 'plan' : isDay ? 'day' : 'night');
    if (loaded.ishida) loaded.ishida.gb._viewer.setLight(isPlan ? 'plan' : isDay ? 'day' : 'night');
    if (loaded['bridge-car']) loaded['bridge-car'].gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded.yakitori) loaded.yakitori.gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded.mara) loaded.mara.gb._viewer.setLight(isPlan ? 'plan' : 'day');
    if (loaded.ueno) loaded.ueno.gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded.rooftop) loaded.rooftop.gb._viewer.setLight(isPlan ? 'plan' : 'day');
    if (loaded.service) loaded.service.gb._viewer.setLight(isPlan ? 'plan' : 'dusk');
    if (loaded['noodle-arch']) loaded['noodle-arch'].gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded.breakfast) loaded.breakfast.gb._viewer.setLight(isPlan ? 'plan' : 'morning');
    if (loaded.pachinko) loaded.pachinko.gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded['hive-walk']) loaded['hive-walk'].gb._viewer.setLight(isPlan ? 'plan' : 'night');
    if (loaded['kurose-street']) loaded['kurose-street'].gb._viewer.setLight(isPlan ? 'plan' : 'predawn');
    // Re-disable native hemi/dir/point lights that setLight may have turned back on
    for (const it of Object.values(loaded)) {
      it.mount.traverse((o) => { if (o.isLight) o.visible = false; });
    }
  } catch (e) { console.warn('setLight warn:', e); }
  applyCutaway();
}

function setHiveFloor(f) { state.hiveFloor = f; applyCutaway(); }
function setPoliceFloor(f) { state.policeFloor = f; applyCutaway(); }
function setHiveMode(m) {
  state.hiveMode = m;
  if (!loaded.hive) return;
  const v = loaded.hive.gb._viewer;
  if (m === 'escape') v.setSceneMode('escape', 0.725);
  else v.setSceneMode(m, 0);
  enforcePruned();
  syncLightPool(state.focusId);
}
function setPlaceVisible(id, vis) {
  const it = loaded[id]; if (!it) return;
  it.userVisible = vis;
  it.mount.visible = vis;
  syncLightPool(state.focusId);
}
function setFocus(id) {
  state.focusId = id;
  if (id !== 'ishida') state.cutPoliceNorth = false;
  syncLightPool(id);
}
function setTrainTime(tSec) {
  for (const tr of trains) {
    const span = tr.max - tr.min;
    const raw = (tr.base - tr.min) + tr.speed * tSec;
    const wrapped = ((raw % span) + span) % span + tr.min;
    tr.mesh.position[tr.axis] = wrapped;
    tr.mesh.position.y = tr.y;
  }
}

// ---------------------------------------------------------------- cameras for render.cjs sheets
const PLANS = [
  { id: 'master', title: 'FULL TOKYO WORLD MAP — ALL 25 INTEGRATED 3D SETS', crop: [-66, 82, -118, 120] },
  { id: 'north', title: 'NORTH DISTRICT — KANDA, PACHINKO, BLACK GLASS, OFFICE, ROOFTOP & KUROSE 40F', crop: [-64, 76, -116, 12] },
  { id: 'south', title: 'SOUTH CORRIDOR — RUN ROUTE, TOTO, POLICE (1F/2F/3F), HIVE WALK & THE HIVE', crop: [-64, 78, 10, 118] },
];
const OVERS = [
  { id: 'sw-night', title: 'SW Hero Cutaway (Night)', pos: [-102, 118, 162], target: [4, 6, 12], light: 'night', cut: true, shells: false, routes: true, hiveFloor: 1 },
  { id: 'se-night', title: 'SE Viaduct Spine: Hive -> Run -> Kurose 40F (Night)', pos: [118, 88, 152], target: [16, 6, 18], light: 'night', cut: true, shells: false, routes: true, hiveFloor: 0 },
  { id: 'ne-night', title: 'NE Elevated Cutaway: Kurose 40F & Chuo/Yamanote (Night)', pos: [108, 96, -118], target: [-2, 6, 6], light: 'night', cut: true, shells: false, routes: true, hiveFloor: 0 },
  { id: 'sw-day', title: 'SW Full City Shells (Overcast Day)', pos: [-104, 114, 166], target: [4, 7, 12], light: 'overcast', cut: false, shells: true, routes: false, hiveFloor: 0 },
];
const LINKS = [
  { id: 'lane-bar', title: "SEAM 1 (1:1): Kanda Lane -> Okada's Bar (N end)", pos: [-43.5, 11.5, -36.5], target: [-49.2, 1.5, -52.5], focus: 'bar', cut: true, hiveFloor: 0, pf: 0 },
  { id: 'hotel-run', title: "SEAM 2 (1:1): Old Hotel -> Station Ave (run.js)", pos: [-11.5, 13.5, 7.5], target: [0.5, 1.4, -10.5], focus: 'hotel', cut: true, hiveFloor: 0, pf: 0 },
  { id: 'run-hive', title: "SEAM 3 (36 m RAMP): Viaduct Rd -> Hive (4.65->8.6 m)", pos: [28.0, 22.0, 32.0], target: [62.0, 5.2, 64.0], focus: 'hive', cut: true, hiveFloor: 0, pf: 0 },
  { id: 'kaneko-hive', title: "SEAM 4 (1:1): Kaneko's Inside Hive 1F SE Corner", pos: [46.5, 7.2, 116.8], target: [52.0, 1.1, 108.4], focus: 'kaneko', cut: true, hiveFloor: 1, pf: 0 },
  { id: 'police-1f-2f', title: "SEAM 5 (1:1): Police Stack 1F (s5) / 2F (s6) / 3F (Ishida)", pos: [-63.5, 11.4, 65.0], target: [-47.5, 4.4, 80.5], focus: 'ishida', cut: true, hiveFloor: 0, pf: 3 },
  { id: 'lane-sightline', title: "SEAM 6 (SIGHTLINE): s1 Lane -> S (Shops, No Police!)", pos: [-48.0, 2.4, -14.0], target: [-48.0, 3.2, 22.0], focus: 'lane', cut: false, hiveFloor: 0, pf: 0 },
  { id: 'vera-chuo', title: "SEAM 7 (DISTRICT): Vera's 4F Block (3F) + Chuo Viaduct", pos: [-12.0, 10.5, -36.0], target: [-10.8, 6.2, -55.0], focus: 'vera', cut: false, hiveFloor: 0, pf: 0 },
  { id: 'kurose-tower', title: "SEAM 8 (HIGHRISE): Kurose HQ 40F & Chuo Viaduct", pos: [12.0, 23.0, -54.0], target: [30.0, 18.0, -88.0], focus: 'kurose', cut: true, hiveFloor: 0, pf: 0 },
  { id: 'jack-street', title: "SEAM 9 (412): Jack's Building from the Street", pos: [31.4, 1.5, -57.1], target: [18.5, 4.6, -59.4], fov: 46, focus: 'office', cut: false, hiveFloor: 0, pf: 0 },
];

function aimPersp(p, t, fov = 42) {
  cam.fov = fov; cam.aspect = W / H; cam.updateProjectionMatrix();
  cam.position.set(...p); cam.up.set(0, 1, 0); cam.lookAt(...t);
}
function aimPlan(crop) {
  const [x0, x1, z0, z1] = crop;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const cw = x1 - x0, ch = z1 - z0, asp = W / H;
  let hw = cw / 2, hh = ch / 2;
  if (cw / ch > asp) hh = hw / asp; else hw = hh * asp;
  ortho.left = -hw; ortho.right = hw; ortho.top = hh; ortho.bottom = -hh;
  ortho.updateProjectionMatrix();
  ortho.position.set(cx, 180, cz); ortho.up.set(0, 0, -1); ortho.lookAt(cx, 0, cz);
}
function proj(p, c) {
  const v = new THREE.Vector3(...p).project(c);
  return [(v.x + 1) * W / 2, (1 - v.y) * H / 2];
}

let curShot = 'over', lastMeta = {};
function renderFrame(f = 0) {
  setTrainTime(0);
  if (curShot === 'plan') {
    const pl = PLANS[f % PLANS.length];
    state.cutaway = true; state.shells = false; state.routes = true; state.rain = false; state.hiveFloor = 1; state.policeFloor = 0; state.city = true;
    routesGrp.visible = true; cityGrp.visible = true;
    state.focusId = 'kaneko';
    setLight('plan');
    aimPlan(pl.crop);
    renderer.render(scene, ortho);
    const a = proj([0, 0, 0], ortho), b = proj([10, 0, 0], ortho);
    lastMeta = {
      w: W, h: H, kind: 'plan', id: pl.id, title: pl.title, crop: pl.crop,
      pxPerM: Math.hypot(b[0] - a[0], b[1] - a[1]) / 10,
      places: PLACES.map((p) => ({
        id: p.id, name: p.name, short: p.short, scenes: p.scenes, color: p.color, link: p.link, y: p.pos[1],
        note: p.note,
        center: proj([p.labelPos[0], 0, p.labelPos[2]], ortho),
        rect: [proj([p.bounds[0], 0, p.bounds[1]], ortho), proj([p.bounds[2], 0, p.bounds[3]], ortho)],
      })),
      anchors: {
        kandaSta: proj([56, 0, -36], ortho),
        ramp: proj([66.5, 0, 60], ortho),
        sedan: proj([-48, 0, -2.0], ortho),
        chuo: proj([-8, 0, -66.5], ortho),
        yamanote: proj([66.5, 0, -10], ortho),
        stationAve: proj([-2, 0, 0], ortho),
        kandaAve: proj([-29, 0, 12], ortho),
        precinctAve: proj([-50, 0, 63], ortho),
        crossing: proj([55, 0, 0], ortho),
      },
    };
  } else if (curShot === 'over') {
    const ov = OVERS[f % OVERS.length];
    state.cutaway = ov.cut; state.shells = ov.shells; state.routes = ov.routes; state.rain = ov.light === 'night'; state.hiveFloor = ov.hiveFloor || 0; state.policeFloor = 0; state.city = true;
    routesGrp.visible = ov.routes; cityGrp.visible = true;
    state.cutPoliceNorth = false;
    setFocus('hotel');
    setLight(ov.light);
    aimPersp(ov.pos, ov.target, 42);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, kind: 'over', id: ov.id, title: ov.title };
  } else if (curShot === 'places') {
    const p = PLACES[f % PLACES.length];
    state.cutaway = true; state.shells = false; state.routes = (p.id === 'run' || p.id === 'hive'); state.rain = true; state.city = true;
    state.hiveFloor = (p.id === 'kaneko' || p.id === 'hive') ? 1 : 0;
    state.policeFloor = p.id === 's5' ? 1 : p.id === 'ishida' ? 3 : 0;
    state.cutPoliceNorth = false;
    routesGrp.visible = state.routes; cityGrp.visible = true;
    state.focusId = p.id;
    applyCutaway();
    setLight(['kurose', 'rooftop', 'mara', 'breakfast'].includes(p.id) ? 'overcast' : 'night');
    aimPersp(p.placeCam.pos, p.placeCam.target, p.placeCam.fov);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, kind: 'place', id: p.id, name: p.name, scenes: p.scenes, y: p.pos[1], link: p.link, note: p.note };
  } else if (curShot === 'links') {
    const lk = LINKS[f % LINKS.length];
    state.cutaway = lk.cut; state.shells = !lk.cut; state.routes = (lk.id === 'run-hive'); state.rain = true; state.city = true;
    state.hiveFloor = lk.hiveFloor; state.policeFloor = lk.pf || 0;
    state.cutPoliceNorth = (lk.id === 'police-1f-2f');
    routesGrp.visible = state.routes; cityGrp.visible = true;
    state.focusId = lk.focus;
    setLight(lk.id === 'vera-chuo' || lk.id === 'kurose-tower' ? 'overcast' : 'night');
    aimPersp(lk.pos, lk.target, lk.fov || 42);
    renderer.render(scene, cam);
    lastMeta = { w: W, h: H, kind: 'link', id: lk.id, title: lk.title };
  }
  return renderer.domElement.toDataURL('image/png');
}

// Collect each set's internal cameras transformed into world space for world-view.html!
function getSetCameras(id) {
  const it = loaded[id]; if (!it) return [];
  const [ox, oy, oz] = it.place.pos;
  const v = it.gb?._viewer;
  if (v?.CAMS) {
    return v.CAMS.map((c) => ({
      id: c.id, name: c.name,
      pos: [c.pos[0] + ox, c.pos[1] + oy, c.pos[2] + oz],
      target: [c.target[0] + ox, c.target[1] + oy, c.target[2] + oz],
      fov: c.mm ? lensFov(c.mm) : (c.fov || 42),
    }));
  }
  if (id === 'bar') return [
    { id: 'B1', name: 'Bar Cutaway', pos: [ox + 5.5, oy + 6.5, oz + 5.2], target: [ox, oy + 1.1, oz - 4.0], fov: 40 },
    { id: 'B2', name: 'Door Looking In', pos: [ox + 0.9, oy + 1.45, oz + 0.6], target: [ox - 0.1, oy + 1.15, oz - 6.5], fov: 46 },
    { id: 'B3', name: 'East Side Passage', pos: [ox + 3.0, oy + 1.8, oz + 3.5], target: [ox + 3.0, oy + 1.4, oz - 9.0], fov: 44 },
  ];
  if (id === 'office') return [                         // the office is turned: its window (its own north) faces east
    { id: 'O1', name: 'Office Cutaway', pos: [ox + 8.6, oy + 7.9, oz + 7.9], target: [ox + 0.2, oy + 1.0, oz - 1.0], fov: 40 },
    { id: 'O2', name: 'Desk & Street Window', pos: [ox - 1.9, oy + 1.35, oz], target: [ox + 5.0, oy + 1.25, oz], fov: 46 },
    { id: 'O3', name: 'From the Street (412)', pos: [ox + 13.4, 1.5, oz + 0.4], target: [ox + 0.5, 4.6, oz - 1.9], fov: 46 },
  ];
  if (id === 's6') return [
    { id: 'S1', name: 'Interview Room', pos: [ox - 4.2, oy + 4.8, oz + 5.5], target: [ox, oy + 1.0, oz - 0.2], fov: 38 },
    { id: 'S2', name: 'Table Master (V1)', pos: [ox, oy + 1.22, oz + 2.1], target: [ox, oy + 1.05, oz - 2.2], fov: 48 },
  ];
  if (id === 'lane') return [
    { id: 'L1', name: 'Down Lane (S->N)', pos: [ox + 0.5, oy + 1.7, oz - 4.0], target: [ox - 0.2, oy + 1.6, oz - 35.0], fov: 44 },
    { id: 'L2', name: 'Sakai Mark', pos: [ox + 1.8, oy + 2.2, oz - 7.5], target: [ox - 0.8, oy + 1.2, oz - 11.5], fov: 40 },
    { id: 'L3', name: 's1 Sedan (S Mouth)', pos: [ox - 1.2, oy + 1.5, oz + 7.5], target: [ox, oy + 1.2, oz - 20.0], fov: 42 },
  ];
  return [];
}

// ---------------------------------------------------------------- boot all 9 sets sequentially
async function boot() {
  const onProgress = window.__WORLD_ON_PROGRESS;
  for (let i = 0; i < PLACES.length; i++) {
    if (onProgress) onProgress(i, PLACES.length, PLACES[i].name);
    await mountPlace(PLACES[i]);
  }
  // Inject 4 pooled landmark PointLights (lane sedan beams, vending glow, Okada's door, police red foyer)
  const addLandmarkLight = (setId, hex, intensity, dist, [x, y, z]) => {
    const l = new THREE.PointLight(hex, intensity, dist, 1.8);
    l.position.set(x, y, z); l.visible = false; infraGrp.add(l);
    capturedLights.push({ setId, src: l });
  };
  addLandmarkLight('lane', 0xffeec0, 3.2, 16, [-48.0, 1.6, -5.5]);
  addLandmarkLight('lane', 0xd8f4ff, 1.8, 10, [-36.2, 1.6, -20.5]);
  addLandmarkLight('bar', 0xffaa4c, 2.8, 12, [-48.9, 2.2, -48.6]);
  addLandmarkLight('s5', 0xff362a, 2.8, 10, [-48.0, 3.0, 72.0]);
  addLandmarkLight('kurose', 0xe8d8b4, 4.0, 18, [30.0, 29.0, -87.0]);

  buildRoutes();
  setLight('night');
  setTrainTime(0);

  const summary = {};
  for (const p of PLACES) summary[p.id] = loaded[p.id].stats;

  worldGB = {
    ready: true,
    setShot: (s) => { curShot = s; },
    frame: renderFrame,
    meta: () => lastMeta,
    info: () => ({
      w: W, h: H,
      places: PLACES.map((p) => p.id),
      counts: { plans: PLANS.length, overs: OVERS.length, places: PLACES.length, links: LINKS.length },
      totalLightsCaptured: capturedLights.length,
      poolSize: POOL_SIZE,
      stats: summary,
    }),
    _viewer: {
      THREE, scene, renderer, cam, ortho, PLACES, PLACE_BY_ID, OVERS, LINKS, loaded, state,
      setLight, applyCutaway, setHiveFloor, setPoliceFloor, setHiveMode, setPlaceVisible, setFocus, setTrainTime,
      getSetCameras, lensFov, syncLightPool,
      groups: { infraGrp, viaductGrp, podiumGrp, shellsGrp, cityGrp, routesGrp, rainGrp, mountsGrp },
    },
  };
  worldBootDone = true;
  Object.defineProperty(window, 'GB', { configurable: true, writable: true, value: worldGB });
  if (onProgress) onProgress(PLACES.length, PLACES.length, 'Ready');
  window.dispatchEvent(new CustomEvent('world-ready', { detail: worldGB }));
}

boot().catch((err) => {
  console.error('World boot failed:', err);
  window.__WORLD_ERR = String(err);
});
