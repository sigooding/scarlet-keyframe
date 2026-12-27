// The raid on the inn, shot by shot (39:11-40:47): 36 cameras in the one building of inn-set.js. Data only; inn.js draws it
// (shot "board" 0-35) and inn-sheets.py puts them on sheets of nine. 22 Dec 2026, the user: "maybe only 3 cars?", "2 go in
// first. because he says he only saw 2 in the bathroom scene" (nw_b876, 41:23: "Two that I saw. Masks.").
//
// Three black cars, three men. L, the leader (the man from the Kanda rain), and G1 go in by the front: the two Jack sees.
// G2 stays behind the headlights, looks over Jack's car, then comes round the west side of the inn to the back step, where he
// fires at Jack's back. Metres and axes as in inn-set.js; ry is the way a person faces (0 = south, PI/2 = east, PI = north).
const E = Math.PI / 2, WST = -Math.PI / 2, S = 0, N = Math.PI, F2 = 2.87;
const wreck = { keys: true, roomDoor: true, coat: false, screens: true, bathWindow: true, asleep: true };
const dark = { ...wreck, lit: false };
const DARKROOM = [[5.6, 2.2, 0.05, -2.4, 1.25, 6.3]];                                     // the unlit kitchen, seen from the yard

export const RAID_SHOTS = [
  // sheet A: they arrive
  { id: 'nw_b789', name: 'Three black sedans turn in', pos: [-6.2, 1.3, -17.2], target: [3.4, 1.35, -10.6], mm: 24, ext: true, cars: [[0.6, -11.3, 0.05], [4.9, -14.2, -0.55], [10.6, -18.2, -1.25]], who: [], set: { asleep: true, lit: true } },
  { id: 'b1', name: "Jack's eyes open", pos: [0.15, F2 + 0.62, -3.5], target: [0.02, F2 + 0.22, -2.3], mm: 38, who: [['JACK', -1.35, F2 + 0.22, -2.35, WST, { lie: 0 }]], set: { asleep: true } },
  { id: 'b2', name: 'Three cars, two men, from his window', pos: [-1.62, F2 + 1.6, -4.12], target: [0.5, 0.35, -10.2], mm: 24, who: [['L', 0.1, 0, -9.1, S, { pose: 'walk' }], ['G1', 1.55, 0, -9.6, S, { pose: 'walk' }]], set: { asleep: true } },
  { id: 'b3', name: 'They split up', pos: [-4.9, 1.5, -13.6], target: [-3.3, 1.35, -4.8], mm: 24, ext: true, who: [['L', -0.35, 0, -5.7, S, { pose: 'walk' }], ['G1', 0.55, 0, -6.4, S, { pose: 'walk' }], ['G2', -6.3, 0, -7.6, -0.35, { pose: 'walk', gun: 'low' }]], set: { asleep: true } },
  { id: 'b4', name: 'He takes the receipts', pos: [-2.62, F2 + 1.3, -2.45], target: [0.6, F2 + 0.8, -3.3], mm: 24, who: [['JACK', -0.72, F2, -3.3, WST, { pose: 'crouch', arm: -0.9 }]], set: { asleep: true, coat: false } },
  { id: 'b5', name: 'Two masked men walk in', pos: [-3.9, 1.55, -1.6], target: [-0.6, 1.2, -4.3], mm: 24, who: [['L', -0.55, 0.17, -4.1, -0.5, { pose: 'walk', gun: 'low' }], ['G1', 0.35, 0.17, -4.35, -0.4, { pose: 'walk', gun: 'low' }], ['MR NODA', -1.72, 0.17, -1.95, N, { pose: 'sit' }]], set: { asleep: true } },
  { id: 'nw_b802', name: "We're closed -", pos: [-0.72, 1.62, -4.42], target: [-1.6, 1.25, -1.95], mm: 34, who: [['MR NODA', -1.78, 0.17, -1.95, N, { lean: 0.1, armL: -1.1 }], ['L', -0.68, 0.17, -3.42, -0.4, {}]], set: { asleep: true } },
  { id: 'b7', name: 'A burst into the ceiling', pos: [-4.4, 0.8, -3.15], target: [-0.5, 1.7, -3.75], mm: 22, who: [['L', -0.75, 0.17, -3.85, WST, { gun: 'up' }], ['G1', 0.35, 0.17, -3.35, WST, { gun: 'low' }], ['MR NODA', -1.75, 0.17, -1.95, N, { pose: 'crouch', arm: -2.4 }]], flash: [-0.95, 2.5, -3.85], set: { asleep: true } },
  { id: 'b8', name: 'The key case shatters', pos: [-1.25, 1.5, -3.2], target: [-2.05, 1.55, -4.6], mm: 32, who: [], set: { asleep: true, keys: true }, burst: [-1.75, 1.6, -4.35] },
  // sheet B: upstairs and out
  { id: 'b9', name: 'Boots on the stairs', pos: [0.3, 0.5, -3.32], target: [2.7, 1.75, -3.25], mm: 26, who: [['L', 1.95, 0.74, -3.25, E, { pose: 'walk', lean: 0.18, gun: 'low' }]], set: { asleep: true, keys: true } },
  { id: 'b10', name: 'Jack goes the other way, to the bath', pos: [4.2, F2 + 1.5, -0.92], target: [-2.8, F2 + 1.05, -0.92], mm: 26, who: [['JACK', 0.7, F2, -0.92, WST, { pose: 'walk', lean: 0.24 }]], set: { ...wreck, screens: false, bathWindow: false } },
  { id: 'b11', name: 'The screens burst apart', pos: [-2.55, F2 + 1.2, -0.95], target: [4.6, F2 + 1.1, -0.92], mm: 26, who: [['JACK', -0.35, F2, -1.26, WST, { pose: 'walk', lean: 0.4 }], ['L', 4.4, F2, -0.72, WST, { gun: 'aim' }]], flash: [3.8, F2 + 1.32, -0.72], set: { ...wreck, bathWindow: false }, burst: [1.2, F2 + 1.3, -0.42] },
  { id: 'b12', name: 'Through the bathroom door', pos: [-4.35, F2 + 1.5, 2.3], target: [-3.0, F2 + 1.05, -0.95], mm: 26, who: [['JACK', -3.2, F2, -0.72, -0.3, { pose: 'walk', lean: 0.3 }]], set: { ...wreck, bathWindow: false } },
  { id: 'b13', name: "Once. Twice. It won't move", pos: [-4.9, F2 + 1.35, -0.55], target: [-3.35, F2 + 1.2, 2.5], mm: 26, who: [['JACK', -3.45, F2 + 0.28, 1.95, 0.25, { lean: 0.22, arm: -2.0 }]], set: { ...wreck, bathWindow: false } },
  { id: 'b14', name: 'The third time, the window gives', pos: [-2.3, F2 + 1.3, 5.6], target: [-3.55, F2 + 1.6, 2.6], mm: 34, ext: true, who: [['JACK', -3.6, F2 + 0.4, 2.0, 0.2, { lean: 0.45, arm: -1.6 }]], set: wreck, burst: [-3.4, F2 + 1.6, 3.2] },
  { id: 'b15', name: 'Down the wet tin to the gutter', pos: [-0.3, 3.75, 9.7], target: [-3.3, 2.95, 6.0], mm: 25, ext: true, who: [['JACK', -3.3, 2.56, 6.9, 0, { lie: 0.2, arm: -0.9 }]], set: wreck },
  { id: 'b16', name: 'Mrs. Noda, crouched in the kitchen', pos: [-1.8, 1.4, 1.9], target: [-3.0, 0.8, 6.5], mm: 24, who: [['MRS NODA', -2.05, 0.17, 4.3, S, { pose: 'crouch' }], ['JACK', -3.5, 0.17, 6.2, N, { lean: 0.15 }]], set: wreck },
  { id: 'nw_b817', name: 'Stay. Whatever you hear', pos: [-2.33, 1.2, 6.2], target: [-2.78, 1.02, 4.9], mm: 26, who: [['JACK', -2.66, 0.17, 4.92, S, { pose: 'crouch', arm: -0.8 }], ['MRS NODA', -2.84, 0.17, 5.9, N, { pose: 'kneel' }]], set: { ...wreck, pantry: true, spilt: true } },
  // sheet C: the lobby in the dark, the old couple
  { id: 'nw_b819', name: "I'll get him", pos: [-2.42, 0.72, 6.4], target: [-2.72, 1.5, 4.9], mm: 28, who: [['JACK', -2.7, 0.17, 4.95, S, { arm: -1.0 }]], set: { ...wreck, pantry: true, spilt: true } },
  { id: 'b20', name: 'One gunman, Mr. Noda behind the counter', pos: [-4.1, 1.5, -1.55], target: [-0.7, 0.95, -3.2], mm: 26, who: [['G1', -0.75, 0.17, -4.25, 2.7, { gun: 'low' }], ['JACK', -0.7, 0.17, -2.95, -0.9, { lean: 0.2 }], ['MR NODA', -1.85, 0.17, -1.85, WST, { pose: 'crouch', arm: -2.4 }]], set: wreck },
  { id: 'b21', name: 'Jack kills the lights', pos: [-0.3, 1.5, -2.3], target: [0.06, 1.32, -0.6], mm: 34, who: [['JACK', -0.03, 0.17, -0.62, N, { armL: -1.5, lean: 0.06 }]], set: wreck },
  { id: 'b22', name: 'He fires blind into the dark', pos: [-0.45, 1.35, -1.35], target: [0.05, 1.25, -4.3], mm: 26, who: [['G1', -0.05, 0.17, -3.55, -0.15, { gun: 'aim' }]], flash: [-0.15, 1.5, -2.95], set: dark },
  { id: 'nw_b830', name: 'Thank you very much', pos: [-1.95, 1.35, -3.45], target: [0.7, 1.15, -4.25], mm: 32, who: [['G1', -0.35, 0.17, -3.35, 2.2, { gun: 'low' }]], set: dark },
  { id: 'b24', name: 'In that half-second, Jack has him', pos: [-2.0, 1.3, -4.05], target: [0.05, 1.2, -3.35], mm: 32, who: [['G1', -0.25, 0.17, -3.4, -1.2, { gun: 'up', lean: -0.15 }], ['JACK', 0.08, 0.17, -3.28, -1.2, { arm: -1.4 }]], set: dark },
  { id: 'b25', name: 'The pink payphone starts to ring', pos: [-1.85, 1.5, -3.45], target: [-2.4, 1.45, -4.6], mm: 36, who: [], set: { ...dark, ringing: true } },
  { id: 'b26', name: 'The old couple, together in the dark', pos: [-2.85, 1.15, 4.75], target: [-2.6, 0.65, 6.3], mm: 30, who: [['MR NODA', -2.8, 0.17, 6.1, 2.6, { pose: 'kneel' }], ['MRS NODA', -2.44, 0.17, 6.12, -2.6, { pose: 'kneel' }]], set: { ...dark, pantry: true, ringing: true } },
  { id: 'nw_b837', name: "I'm sorry", pos: [-2.45, 0.85, 6.42], target: [-2.6, 1.4, 5.0], mm: 36, who: [['JACK', -2.62, 0.17, 5.05, S, { arm: -0.9, lean: 0.12 }]], set: { ...dark, pantry: true, ringing: true } },
  // sheet D: the yard, the truck, the gate
  { id: 'b28', name: 'Gunfire chases him through the mud', pos: [0.1, 0.75, 14.6], target: [-2.9, 1.35, 7.6], mm: 24, ext: true, who: [['JACK', -1.35, 0, 10.7, 0.75, { pose: 'walk', lean: 0.35 }], ['G2', -5.3, 0, 8.9, 1.15, { gun: 'aim' }]], flash: [-4.75, 1.45, 9.15], set: { ...dark, ringing: true } },
  { id: 'b29', name: 'Behind the truck', pos: [-1.7, 0.95, 15.0], target: [2.2, 0.75, 13.0], mm: 28, ext: true, who: [['JACK', 1.45, 0, 13.35, 0.3, { pose: 'slump' }]], set: { ...dark, ringing: true } },
  { id: 'b30', name: 'The keys are in it', film: 'lipsync-jack-come-on-come-on.mp4', pos: [5.6, 1.75, 13.0], target: [3.2, 1.2, 11.9], mm: 34, ext: true, who: [], set: { ...dark, ringing: true } },
  { id: 'b31', name: 'A round through the windscreen', pos: [2.75, 1.5, 12.35], target: [9.2, 0.95, 9.9], mm: 24, ext: true, who: [], set: { ...dark, ringing: true }, burst: [4.05, 1.52, 11.7] },
  { id: 'b33', name: 'It catches. Roars', pos: [8.4, 0.62, 14.1], target: [3.0, 0.95, 11.8], mm: 28, ext: true, lights: true, who: [], set: { ...dark, ringing: true } },
  { id: 'b34', name: 'Through the farm gate', pos: [15.2, 0.95, 12.2], target: [9.6, 1.1, 9.3], mm: 26, ext: true, lights: true, truck: [10.0, 9.5], who: [], set: { ...dark, ringing: true, gate: true } },
  { id: 'b35', name: "They don't chase him", pos: [3.6, 1.65, 9.6], target: [16, 0.8, 9.4], mm: 26, ext: true, truck: [21.5, 9.3], who: [['L', 8.0, 0, 9.5, E, {}], ['G1', 7.3, 0, 8.0, E, {}], ['G2', 7.6, 0, 11.0, E, { gun: 'low' }]], set: { ...dark, ringing: true, gate: true } },
  { id: 'nw_b854', name: "He's gone", pos: [9.6, 1.68, 10.6], target: [8.0, 1.62, 9.5], mm: 50, ext: true, truck: [23.7, 0], who: [['L', 8.0, 0, 9.5, 0.95, { arm: -2.2 }], ['G2', 6.4, 0, 9.4, 0.9, { gun: 'low' }]], set: { ...dark, ringing: true, gate: true } },
  { id: 'b37', name: 'The payphone is still ringing', pos: [-4.95, 1.5, -3.6], target: [1.8, 1.15, -3.4], mm: 22, who: [], set: { ...dark, ringing: true } },
  // the plan of 26 Dec 2026 (takes/plans-and-sketches/inn-raid/plan.md): the shots whose camera changed, and the new one (board 36-43)
  { id: 'b5 (plan 6)', name: 'Two walk in, from the far end', pos: [-4.95, 1.55, -3.75], target: [1.8, 1.2, -3.35], mm: 22, who: [['L', -0.75, 0.17, -3.55, WST, { pose: 'walk', gun: 'low' }], ['G1', 0.25, 0.17, -4.1, WST, { pose: 'walk', gun: 'low' }], ['MR NODA', -1.75, 0.17, -1.95, N, { pose: 'sit' }]], set: { asleep: true } },
  { id: 'nw_b802 (plan 7)', name: "We're closed: Mr. Noda alone", pos: [-1.35, 1.4, -4.05], target: [-1.78, 1.28, -1.95], mm: 40, who: [['MR NODA', -1.75, 0.17, -1.95, N, { lean: 0.12, armL: -1.1 }]], set: { asleep: true } },
  { id: 'b7 (plan 8)', name: 'The ceiling; the leader at the edge', pos: [-3.3, 1.0, -3.95], target: [-1.25, 1.66, -2.35], mm: 24, who: [['MR NODA', -1.75, 0.17, -1.95, N, { pose: 'crouch' }], ['L', -2.3, 0.17, -3.95, S, { gun: 'up' }]], set: { asleep: true }, burst: [-1.55, 2.2, -2.7] },
  { id: 'new, after b15 (plan 17)', name: 'Under the eave; the leader above', pos: [-1.5, 2.0, 13.4], target: [-3.2, 2.75, 5.0], mm: 32, ext: true, who: [['JACK', -2.3, 0.17, 6.85, S, {}], ['L', -3.55, F2 + 0.55, 2.55, S, { lean: 0.4 }]], set: wreck },
  { id: 'nw_b817 (plan 19)', name: 'Stay. Whatever you hear: Jack alone', pos: [-2.6, 0.92, 6.32], target: [-2.64, 0.98, 4.9], mm: 26, who: [['JACK', -2.64, 0.17, 4.98, S, { pose: 'crouch', arm: -0.8 }]], set: { ...wreck, pantry: true } },
  { id: 'nw_b818 (plan 20)', name: 'My husband: Mrs. Noda on the pantry floor', pos: [-2.62, 1.02, 4.72], target: [-2.62, 0.78, 6.1], mm: 32, who: [['MRS NODA', -2.62, 0.17, 6.02, N, { pose: 'kneel' }]], set: { ...wreck, pantry: true } },
  { id: 'b20 (plan 22)', name: 'One gunman at the doors', pos: [-4.1, 1.5, -1.75], target: [-0.7, 1.0, -3.3], mm: 26, who: [['G1', 0.05, 0.17, -4.1, N, { gun: 'low' }], ['JACK', -0.7, 0.17, -3.05, -1.2, { lean: 0.12 }], ['MR NODA', -1.75, 0.17, -1.95, N, { pose: 'sit' }]], set: wreck },
  { id: 'b22 (plan 24)', name: 'Jack low at the corridor mouth, the flashes', pos: [-0.55, 1.05, -3.0], target: [-0.35, 0.95, -1.2], mm: 35, who: [['JACK', -0.35, 0.17, -1.35, N, { pose: 'crouch' }]], flash: [-0.9, 1.6, -3.4], set: dark },
  // the yard take, planned 27 Dec 2026 (takes/plans-and-sketches/inn-raid/take-6a-prompt.txt and take-6b-prompt.txt): its five cameras (board 44-48; shot "boardempty" renders
  // the same places with nobody there, the layout for their pictures)
  { id: 'b28 (yard take 1)', name: 'Out of the dark door, at us; the third man at the corner', pos: [0.15, 0.62, 15.9], target: [-2.35, 1.75, 8.0], mm: 24, ext: true, cars: [], who: [['JACK', -1.35, 0, 11.3, 0.5, { pose: 'walk', lean: 0.32 }], ['G2', -5.35, 0, 8.7, 1.0, { pose: 'walk', gun: 'low' }]], set: dark, black: DARKROOM },
  { id: 'b29 (yard take 2)', name: 'Down behind the truck; holes come through its side', pos: [0.2, 0.55, 16.3], target: [3.1, 0.95, 12.9], mm: 26, ext: true, cars: [], who: [['JACK', 2.88, -0.3, 13.08, 0.37, { pose: 'sit', arm: -0.9, armL: -0.9 }]], set: dark, black: DARKROOM },
  { id: 'b34 (yard take 3)', name: 'The gate, from the track, the moment before', pos: [14.0, 0.72, 11.7], target: [9.0, 1.3, 9.45], mm: 26, ext: true, cars: [], lights: true, truck: [5.9, 10.1, Math.PI / 2 + 0.22], who: [], set: dark, black: DARKROOM },
  { id: 'b35 (yard take 4)', name: 'Three still men; the tail lights between them', pos: [3.2, 1.5, 9.2], target: [14, 1.05, 9.75], mm: 28, ext: true, cars: [], truck: [23.0, 9.5], who: [['G2', 7.5, 0, 7.75, E, { gun: 'low' }], ['L', 7.6, 0, 10.55, E, { gun: 'low' }], ['G1', 7.0, 0, 11.35, E, { armL: -1.0 }]], set: { ...dark, gate: true }, black: DARKROOM },
  { id: 'nw_b854 (yard take 5)', name: 'The leader on the phone, the dark inn behind', pos: [9.0, 1.67, 11.2], target: [7.62, 1.69, 10.58], mm: 62, ext: true, cars: [], truck: [23.7, 0], who: [['L', 7.6, 0, 10.6, 1.05, { arm: -2.35 }], ['G1', 4.3, 0, 9.95, 1.1, { arm: -1.0 }]], set: { ...dark, gate: true }, black: [...DARKROOM, [0.04, 0.15, 0.07, 7.7, 1.67, 10.46], [0.09, 0.34, 0.09, 7.72, 1.44, 10.43]] },
];

// The last four takes, planned 27 Dec 2026 (takes/plans-and-sketches/inn-raid/take-1, -3, -4, -5): one camera per shot, in take order, board 49-71.
// `boardempty` renders them with nobody there and without the rain: the layouts for picture sheets 2 and 3.
const at = (id, o) => ({ ...RAID_SHOTS.find((s) => s.id === id), ...o });
const T = (take, n, o) => ({ ...o, id: `take ${take} shot ${n}` });
const hurt = { ...wreck, asleep: true };
RAID_SHOTS.push(
  // take 1, they arrive (49-51). The third man stops at Jack's car: he has a minute to fill before he comes round the shed (40:31)
  T(1, 1, { name: 'Three black cars turn in', before: { cars: [] }, pos: [-10.4, 0.8, -18.6], target: [1.2, 2.0, -8.6], mm: 24, ext: true, cars: [[0.4, -11.2, 0.05], [4.8, -14.0, -0.55], [10.6, -18.0, -1.25]], who: [], set: { asleep: true, lit: true } }),
  T(1, 2, at('b2', { name: 'From his window: three cars, two men' })),
  T(1, 3, at('b3', { name: "Two go in, the third stops at Jack's car", who: [['L', -0.35, 0, -5.9, S, { pose: 'walk', gun: 'low' }], ['G1', 0.6, 0, -6.6, S, { pose: 'walk', gun: 'low' }], ['G2', -6.15, 0, -9.0, WST, { lean: 0.12, gun: 'low' }]] })),
  // take 3, upstairs and out (52-58)
  T(3, 1, at('b10', {})), T(3, 2, at('b11', { before: { set: { screens: false } }, who: [['JACK', -0.35, F2, -1.2, WST, { pose: 'walk', lean: 0.4 }]], flash: null })), T(3, 3, at('b12', {})), T(3, 4, at('b13', {})), T(3, 5, at('b14', { before: { set: { bathWindow: false } } })),
  T(3, 6, { name: 'Down the wet tin to the gutter', pos: [0.1, 3.2, 12.6], target: [-2.9, 2.6, 5.0], mm: 28, ext: true, cars: [], who: [['JACK', -3.3, 2.5, 6.6, 0, { lie: 0.2, arm: -0.9 }]], set: { ...hurt, backDoor: false } }),
  T(3, 7, { name: 'Under the eave; the leader above (the same view, closer)', pos: [-0.6, 2.9, 11.9], target: [-3.0, 2.55, 5.0], mm: 38, ext: true, cars: [], who: [['JACK', -2.45, 0.1, 6.82, S, {}], ['L', -3.55, F2 + 0.55, 2.62, S, { lean: 0.35 }]], set: { ...hurt, backDoor: false } }),
  // take 4, the kitchen and the pantry (59-64); shots 5 and 6 play after take 5. 27 Dec 2026: the pantry is in the corner to the right of the back door
  T(4, 1, { name: 'A shape behind the glass; Jack slips in', pos: [-1.75, 1.45, 1.75], target: [-3.42, 1.0, 6.5], mm: 24, who: [['MRS NODA', -1.95, 0.17, 4.75, WST, { pose: 'crouch' }], ['JACK', -3.55, 0.17, 6.1, N, { lean: 0.15 }]], set: { ...hurt, backDoor: false } }),
  T(4, 2, { name: 'Stay. Whatever you hear: Jack alone', pos: [-4.84, 0.92, 6.3], target: [-4.88, 0.98, 4.9], mm: 26, who: [['JACK', -4.86, 0.17, 5.0, S, { pose: 'crouch', arm: -0.8 }]], set: { ...hurt, pantry: true, backDoor: false } }),
  T(4, 3, { name: 'My husband: Mrs. Noda on the pantry floor', pos: [-4.72, 1.05, 4.55], target: [-4.78, 0.8, 6.1], mm: 30, who: [['MRS NODA', -4.88, 0.17, 6.02, N, { pose: 'kneel' }]], set: { ...hurt, pantry: true, backDoor: false } }),
  T(4, 4, { name: "I'll get him", pos: [-4.8, 0.72, 6.35], target: [-4.88, 1.32, 4.9], mm: 26, who: [['JACK', -4.86, 0.17, 5.02, S, { arm: -1.0 }]], set: { ...hurt, pantry: true, backDoor: false } }),
  T(4, 5, { name: 'The old couple, together in the dark', pos: [-4.72, 1.05, 4.55], target: [-4.78, 0.8, 6.1], mm: 30, who: [['MR NODA', -5.04, 0.17, 6.05, N, { pose: 'kneel' }], ['MRS NODA', -4.72, 0.17, 6.05, N, { pose: 'kneel' }]], set: { ...dark, pantry: true, backDoor: false, ringing: true } }),
  T(4, 6, { name: "I'm sorry", pos: [-4.8, 0.85, 6.35], target: [-4.88, 1.32, 4.9], mm: 30, who: [['JACK', -4.86, 0.17, 5.0, S, { arm: -0.9, lean: 0.12 }]], set: { ...dark, pantry: true, backDoor: false, ringing: true } }),
  // take 5, the lobby goes dark (65-71)
  T(5, 1, { name: 'One gunman; Jack at the corner', pos: [-4.95, 1.5, -3.75], target: [1.8, 1.2, -3.25], mm: 24, who: [['G1', -0.35, 0.17, -4.05, N, { gun: 'low' }], ['JACK', -0.62, 0.17, -1.5, -0.6, { lean: 0.1 }], ['MR NODA', -1.75, 0.17, -1.95, N, { pose: 'crouch', arm: -2.4 }]], set: hurt }),
  T(5, 2, at('b21', {})), T(5, 3, at('b22 (plan 24)', {})),
  T(5, 4, { name: 'The drinks machine wakes up', pos: [-1.0, 1.4, -2.05], target: [0.45, 1.25, -4.4], mm: 26, who: [['G1', -0.4, 0.17, -3.45, 2.2, { gun: 'low' }]], set: dark }),
  T(5, 5, { name: 'Jack out of the dark behind him', pos: [0.72, 1.5, -3.92], target: [-0.35, 1.42, -2.3], mm: 30, who: [['G1', 0.12, 0.17, -3.05, 2.6, { lean: -0.08 }], ['JACK', 0.16, 0.17, -2.62, 2.7, { arm: -1.3 }]], set: dark }),
  T(5, 6, at('b25', { name: 'The pink payphone starts to ring' })),
  T(5, 7, { name: 'Still ringing', pos: [-4.95, 1.5, -3.75], target: [1.8, 1.2, -3.25], mm: 24, who: [], set: { ...dark, ringing: true } }),
);
