// Merge the map's 10,000 loose pieces into about 290, so it runs smoothly, then check the file.
// npm install gltf-validator @gltf-transform/core @gltf-transform/extensions @gltf-transform/functions
// node merge-glb.mjs <in.glb> <out.glb>
import fs from 'node:fs';
import validator from 'gltf-validator';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, flatten, join, prune, palette } from '@gltf-transform/functions';

const [, , IN, OUT] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(IN);
let lines = 0, solid = 0;
for (const m of doc.getRoot().listMeshes()) for (const p of m.listPrimitives()) {
  if (p.getMode() !== 4) { lines++; p.dispose(); } else solid++; // thin wires break the merge: redraw them in the game
}
await doc.transform(prune(), dedup(), palette({ min: 2 }), dedup(), flatten(), join({ keepNamed: false }), prune(), dedup());
await io.write(OUT, doc);
const r = await validator.validateBytes(new Uint8Array(fs.readFileSync(OUT)), { maxIssues: 0 });
console.log(`${solid} solid pieces -> ${r.info.drawCallCount}; ${lines} thin wires left out; ${r.info.totalTriangleCount} triangles; ${(fs.statSync(OUT).size / 1e6).toFixed(1)} MB; ${r.issues.numErrors} errors, ${r.issues.numWarnings} warnings`);
