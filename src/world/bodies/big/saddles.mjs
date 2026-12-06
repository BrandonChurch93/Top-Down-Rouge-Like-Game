#!/usr/bin/env node
// Where the rider's layer rides over each key of the mount's run, for a body painted in two layers that share one
// canvas and one anchor (the Fox Plunder-Rider: game-plan/boss-cards/LA1-borderland-keep.md l.159, "Painted
// apart: the fox (rides on its own layer and twists round)"; the lead's ruling of Dec 5, 2026, 4:27 AM MT: "let
// the rider's layer ride a smooth saddle path of a pixel or two"). Read from the part's own layers.json (its
// painter's, measured by its cut-keys.py: `seat`, the point every rider key shares; `saddle`, where the seat rides
// over each key of the mount) and its part.json (the drawn length in px and in L), so that the painter types no
// place and no size.
//   node src/world/bodies/big/saddles.mjs           writes src/world/bodies/big/saddles.json
//   node src/world/bodies/big/saddles.mjs --check   exit 1 when the kept file differs from the parts
// tests/world/bodies/big/fox.test.ts runs the same reading.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
const OUT = 'src/world/bodies/big/saddles.json';
/** The parts painted as a rider over a mount. */
export const PARTS = ['body-la1-fox-plunder-rider'];

export function read(root = ROOT) {
  const parts = {};
  for (const name of PARTS) {
    const dir = join(root, 'assets-src', name);
    if (!existsSync(join(dir, 'layers.json')) || !existsSync(join(dir, 'part.json'))) continue;
    const layers = JSON.parse(readFileSync(join(dir, 'layers.json'), 'utf8'));
    const part = JSON.parse(readFileSync(join(dir, 'part.json'), 'utf8'));
    if (part.looks.length !== 1) throw new Error(`saddles: ${name} holds ${part.looks.length} looks; one is read`);
    const sets = part.looks[0].sets, perPx = part.size.L / part.size.px;
    const mount = sets[layers.under];
    if (!Array.isArray(mount) || mount.length < 1) throw new Error(`saddles: ${name} holds no key of its mount's clip ${layers.under}`);
    const ride = `${layers.over}-ride`;
    if (!Array.isArray(sets[ride])) throw new Error(`saddles: ${name} holds no riding clip ${ride}`);
    const down = {};
    for (const key of mount) {
      const at = layers.saddle[key];
      if (!Array.isArray(at)) throw new Error(`saddles: ${name} names no saddle for the mount's key ${key}`);
      // the mount's trunk lies on one column in every key (the part's layers.json, `how`): the rider moves down and up alone
      if (at[0] !== layers.seat[0]) throw new Error(`saddles: ${name}: the saddle of ${key} lies off the seat's column`);
      down[key] = (at[1] - layers.seat[1]) * perPx;
    }
    for (const nth of layers.ridePlay) if (!sets[ride].includes(`${ride}-${nth}`)) throw new Error(`saddles: ${name} plays a riding key ${nth} it does not hold`);
    parts[name] = { rider: layers.over, mount: layers.under, ride: layers.ridePlay.map((nth) => `${ride}-${nth}`), down };
  }
  return {
    note: 'MADE BY src/world/bodies/big/saddles.mjs from assets-src/<part>/layers.json and part.json. Never edit by hand. `down`: how far the rider layer is laid from the mount key\'s feet, in L of the picture\'s own space, above 0 down the screen.',
    parts,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const made = JSON.stringify(read(), null, 1) + '\n';
  if (process.argv.includes('--check')) {
    const kept = readFileSync(join(ROOT, OUT), 'utf8');
    if (kept !== made) { console.error(`saddles --check: ${OUT} is not what the parts hold now; run node src/world/bodies/big/saddles.mjs`); process.exit(1); }
    console.log(`saddles --check: ${OUT} is the parts' (${Object.keys(read().parts).length} parts)`);
  } else { writeFileSync(join(ROOT, OUT), made); console.log(`saddles: ${OUT} written (${Object.keys(read().parts).length} parts)`); }
}
