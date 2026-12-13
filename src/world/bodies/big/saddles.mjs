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

/**
 * THE LOOSE COINS OF A PART, where its painter cut them out of its keys and left one coin and each key's places
 * (the Fox Plunder-Rider: the part's keys/index.json, `coins` at its top and on every key; O1497 of work/OWED.md).
 * `frame`: the one coin's key; `at`: for each key that hangs coins, where each coin's middle lies from the part's
 * ground point, `[out, down]` in L of the picture's own space, `out` above 0 toward the side the key faces and
 * `down` above 0 down the screen. A key that keeps its painted spray hangs none and may name none.
 * `ring`, where the part names one (ringOf below): the frames of the painted coins of the ring about its wreck.
 * `index`: the part's keys/index.json as read, or nothing where the part holds none; `sets`: the sets of its one
 * look; `frames`: the names of its frames. Reads no file: tests/world/bodies/big/fox-ring-list.test.ts asks it.
 */
export function coinsOf(name, index, sets, perPx, frames) {
  const c = index?.coins;
  if (c === undefined) return {};
  if (!Array.isArray(sets[c.set]) || !sets[c.set].includes(c.frame)) throw new Error(`saddles: ${name} holds no key ${c.frame} of a set ${c.set} for its coins`);
  const at = {};
  for (const [key, said] of Object.entries(index.keys)) {
    if (!Array.isArray(said.coins)) throw new Error(`saddles: ${name}: the key ${key} does not say its coins`);
    if (said.coins.length < 1) continue;
    if (c.keptPainted.includes(key)) throw new Error(`saddles: ${name}: the key ${key} keeps its painted spray and names coins to hang over it`);
    at[key] = said.coins.map(([x, y]) => [x * perPx, y * perPx]);
  }
  return { coins: { frame: c.frame, at, ...ringOf(name, c, sets, frames) } };
}

/**
 * THE PAINTED RING OF A PART'S COINS, where its painter cut the loose coins of a key as frames of their own and
 * named them (the Fox Plunder-Rider's death: O2607 of work/OWED.md; the lead's ruling of Dec 12, 2026, 11:29 PM MT,
 * "the coins of key 3 at their painted sizes, laid in an oval about the wreck"; the part's keys/index.json,
 * `coins.ring`, the list in its painter's order, and `coins.ringSet`, the set of part.json that holds it).
 * Carried key for key and in that order (./fox.ts, layRing, lays one of each). A part that names none has none.
 * It stops on a ring the body could not lay: no list of keys, a key named twice, a list that is not the named
 * set key for key, a key the part holds no frame or no edge of.
 * PICK (game-plan/boss-cards/LA1-borderland-keep.md l.165, "4, a short spray and a ring of coins, fading", names a
 * ring and no list of it; the lead's ruling above rules the look and no stop; ./fox.ts, layRing, stops on none of
 * these: it lays the ring of the one coin, a key twice, or a coin bare): the maker stops on each, for it runs once,
 * at the join, on the painter's own files, where a wrong list should stop loudly and not give a quietly different
 * ring; and the order is the look (a coin's place on the oval is its place in the list), so two orders in one part
 * are a fault. To undo any stop: its line off ringOf; for the order alone, the set compared as a set.
 */
function ringOf(name, c, sets, frames) {
  if (c.ring === undefined) return {};
  const ring = c.ring;
  if (!Array.isArray(ring) || ring.length < 1 || ring.some((key) => typeof key !== 'string')) throw new Error(`saddles: ${name}: the ring of its coins is no list of keys`);
  for (const key of ring) if (ring.indexOf(key) !== ring.lastIndexOf(key)) throw new Error(`saddles: ${name}: the ring of its coins names the key ${key} twice`);
  const set = sets[c.ringSet];
  if (!Array.isArray(set) || set.length !== ring.length || set.some((key, nth) => key !== ring[nth])) throw new Error(`saddles: ${name}: the ring of its coins is not its set ${c.ringSet}, key for key`);
  for (const key of ring) for (const frame of [key, `edge-${key}`]) if (!frames.includes(frame)) throw new Error(`saddles: ${name}: the part holds no frame ${frame} for the ring of its coins`);
  return { ring: [...ring] };
}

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
    const said = join(dir, 'keys', 'index.json');
    const index = existsSync(said) ? JSON.parse(readFileSync(said, 'utf8')) : undefined;
    parts[name] = { rider: layers.over, mount: layers.under, ride: layers.ridePlay.map((nth) => `${ride}-${nth}`), down, ...coinsOf(name, index, sets, perPx, part.frames.map((frame) => frame.name)) };
  }
  return {
    note: 'MADE BY src/world/bodies/big/saddles.mjs from assets-src/<part>/layers.json, part.json and keys/index.json. Never edit by hand. `down`: how far the rider layer is laid from the mount key\'s feet, in L of the picture\'s own space, above 0 down the screen. `coins`: the one coin\'s key and, for each key that hangs loose coins, each coin\'s middle from the part\'s ground point, [out, down] in L, out above 0 toward the side the key faces. `coins.ring`, where the part names one: the frames of the painted coins of the ring laid about its wreck, in the part\'s own order.',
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
