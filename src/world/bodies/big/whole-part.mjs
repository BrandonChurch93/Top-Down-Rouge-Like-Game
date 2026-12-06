// A part's manifest WHOLE, as its painter's own tools and tests read it: part.json and, after it, further.json.
//
// WHY TWO FILES (the lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS PACKED"): the game's
// packer reads part.json alone (pipeline/art/pack.mjs: "The pack reads only the files a part.json names"), packs
// every frame it names, and the game's check fails where the pack on disk lacks one. The frames of a FURTHER
// PICTURE of a body (a boss's stronger form) that no scene draws yet would stand in the level's picture memory
// for nothing (the ruling's ground as the lead's mail of 8:52 PM MT leaves it: the picture memory at the peak of
// LA1.10, and the rule itself). So such frames and their sets stand in assets-src/<part>/further.json, in part.json's own words
// (`frames`: name, file, from, and anchor and canvas where a frame has its own; `sets`: the clip's keys), written
// by the part's make-part.py beside part.json. They move into part.json in the round in which the scene shows
// them and the sheets' builder packs them.
//
// Every reader of mine that counts keys, measures tops or lays a painter reads a part through wholePart, so the
// code knows the further picture and lays it where a book holds it (index.ts, FURTHER). It reads no clock and
// no random number.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
/** The file of a part's frames the packer does not read. */
export const FURTHER_FILE = 'further.json';

/**
 * A part's further.json, or null where the part holds none.
 * @param {string} name the part's folder under assets-src/
 * @param {string} [root]
 * @returns {{ frames: { name: string, file: string }[], sets: Record<string, string[]> } | null}
 */
export function furtherOfPart(name, root = ROOT) {
  const file = join(root, 'assets-src', name, FURTHER_FILE);
  return existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
}

/**
 * part.json with the frames and the sets of further.json after its own. The part's own `anchor` is the same
 * array as read (tops.mjs, entryOf, asks whether a frame's ground point is the part's by that).
 * @param {string} name the part's folder under assets-src/
 * @param {string} [root]
 */
export function wholePart(name, root = ROOT) {
  const part = JSON.parse(readFileSync(join(root, 'assets-src', name, 'part.json'), 'utf8'));
  const more = furtherOfPart(name, root);
  if (more === null) return part;
  if (part.looks.length !== 1) throw new Error(`whole-part: ${name} holds ${part.looks.length} looks; a part with a ${FURTHER_FILE} holds one`);
  const names = new Set(part.frames.map((f) => f.name));
  for (const f of more.frames) if (names.has(f.name)) throw new Error(`whole-part: ${name}: the frame ${f.name} stands in part.json and in ${FURTHER_FILE}`);
  const sets = part.looks[0].sets;
  for (const clip of Object.keys(more.sets)) if (sets[clip]) throw new Error(`whole-part: ${name}: the clip ${clip} stands in part.json and in ${FURTHER_FILE}`);
  return { ...part, frames: [...part.frames, ...more.frames], looks: [{ ...part.looks[0], sets: { ...sets, ...more.sets } }] };
}
