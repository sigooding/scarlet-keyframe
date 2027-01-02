// Write out every shader of the game, at every picture setting. node dump.mjs <folder>
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const S = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../stage-one/'), D = process.argv[2], { shaders } = await import(S + 'js/shaders.js'), { LEVELS } = await import(S + 'js/render.js'), w = JSON.parse(fs.readFileSync(S + 'data/world.json')); fs.mkdirSync(D, { recursive: true });
for (const q of ['high', 'mid', 'low']) for (const [k, [v, f]] of Object.entries(shaders(w, LEVELS[q]))) { fs.writeFileSync(`${D}/${q}-${k}.vs`, v); fs.writeFileSync(`${D}/${q}-${k}.fs`, f); }
console.log(fs.readdirSync(D).filter((f) => f.endsWith('.fs')).map((f) => f.slice(0, -3)).join(' '));
