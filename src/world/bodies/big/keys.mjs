#!/usr/bin/env node
// How many painted keys each clip of each big body holds: read from the body's part.json in assets-src/ (the
// sets of its look), so that the painter counts no key by a typed number and asks for no frame the pack lacks.
//   node src/world/bodies/big/keys.mjs           writes src/world/bodies/big/keys.json
//   node src/world/bodies/big/keys.mjs --check   exit 1 when the kept file differs from the parts
// tests/world/bodies/big/keys.test.ts runs the same reading.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { wholePart } from './whole-part.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const OUT = 'src/world/bodies/big/keys.json';
/** The parts of the big bodies, in the order they are painted (work/SAMPLE-MAP.md, P9). */
export const PARTS = [
  'body-la1-giant-boar-raider', 'body-la1-siege-breaker-ogre', 'body-la1-ironclad-captain', 'body-la1-giant-gargoyle-hound', 'body-la1-giant-battering-rammer',
  'body-la2-giant-briar-thrall', 'body-la2-giant-dire-wolf', 'body-la2-giant-barkskin-treant',
  'body-la1-houndmaster',
  'body-la3-giant-bog-drowned', 'body-la3-giant-marsh-leech', 'body-la3-giant-mire-troll',
  'body-la4-giant-sand-skitterer', 'body-la4-giant-jackal-raider', 'body-la4-giant-sandstone-golem',
  'body-la5-giant-frost-draugr', 'body-la5-giant-snow-stalker', 'body-la5-giant-glacial-ram',
  'body-la1-brigand-quarrelmaster', 'body-la1-powder-badger', 'body-la1-skull-banner-warchief', 'body-la1-warchief-standard',
  'body-la1-fox-plunder-rider',
  'body-la7-giant-redcap-cutthroat', 'body-la7-giant-gloam-hound', 'body-la7-giant-blackthorn-knight',
  'body-la8-giant-marble-acolyte', 'body-la8-giant-brazen-eye-wheel', 'body-la8-giant-dawn-lancer',
  'body-la6-giant-ash-thrall', 'body-la6-giant-hellhound', 'body-la6-giant-iron-juggernaut',
];

export function read(root = ROOT) {
  const parts = {};
  for (const name of PARTS) {
    const file = join(root, 'assets-src', name, 'part.json');
    if (!existsSync(file)) continue;
    const part = wholePart(name, root);   // with the frames of a further picture, which stand beside part.json (whole-part.mjs)
    if (part.looks.length !== 1) throw new Error(`keys: ${name} holds ${part.looks.length} looks; one is read`);
    const look = part.looks[0];
    const names = new Set(part.frames.map((f) => f.name));
    const clips = {};
    for (const [clip, keys] of Object.entries(look.sets)) {
      keys.forEach((key, i) => {
        if (key !== `${clip}-${i + 1}`) throw new Error(`keys: ${name}: key ${i + 1} of ${clip} is named ${key}`);
        // A PART WHOSE DARK EDGE IS BAKED INTO ITS KEYS (part.json's word `"edge": "baked"`, assets-src/body-common/bake.py)
        // holds ONE frame a key and no `edge-` frame: the key's frame is baked/<key>.png, made of the two files that stand beside it.
        if (part.edge === 'baked') {
          if (!names.has(key)) throw new Error(`keys: ${name} holds no frame ${key}`);
          if (names.has(`edge-${key}`)) throw new Error(`keys: ${name} says its edge is baked and holds a frame edge-${key}`);
          for (const file of [`keys/${key}.png`, `edge/${key}.png`, `baked/${key}.png`]) if (!existsSync(join(root, 'assets-src', name, file))) throw new Error(`keys: ${name} says its edge is baked and holds no file ${file}`);
        } else for (const frame of [key, `edge-${key}`]) if (!names.has(frame)) throw new Error(`keys: ${name} holds no frame ${frame}`);
        // the key's white shape is no frame of the part (shape.ts: made at the draw from the key's own frame); its file stands beside the key
        if (!existsSync(join(root, 'assets-src', name, 'flash', `${key}.png`))) throw new Error(`keys: ${name} holds no file flash/${key}.png`);
      });
      clips[clip] = keys.length;
    }
    parts[name] = { pack: part.pack, look: look.look, form: look.form, clips };
  }
  return { note: 'MADE BY src/world/bodies/big/keys.mjs from assets-src/<part>/part.json. Never edit by hand.', parts };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const made = JSON.stringify(read(), null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const kept = readFileSync(join(ROOT, OUT), 'utf8');
    if (kept !== made) { console.error(`keys --check: ${OUT} is not what the parts hold now; run node src/world/bodies/big/keys.mjs`); process.exit(1); }
    console.log(`keys --check: ${OUT} is the parts' (${Object.keys(read().parts).length} parts)`);
  } else { writeFileSync(join(ROOT, OUT), made); console.log(`keys: ${OUT} written (${Object.keys(read().parts).length} parts)`); }
}
