// WHICH WEAPONS MAKE EACH PART OF THE SHARED PACK DRAWN (src/world/effects/held-by.json; asked by the sheets'
// builder, Dec 9, 2026, 10:43 PM MT: the lead ruled at 3:42 PM that the pictures a weapon shows only while a run
// holds it go into GROUPS of the shared pack, "all groups stay held at load as today until the load in mid-run is
// measured"; the packer reads the table, no frame's name, size or pixel moves).
// THE TABLE: a part of the shared pack a line. A LIST: the weapon and fusion ids of src/data whose holding is the
// only thing that draws the part (a weapon's evolved form is the same id). "always": drawn with no weapon held, or
// by anything else as well: a mutation's line, a status mark, a foe's shot or keg, a death, a pick-up's light.
// THE DANGER IS A NAME TOO FEW: a part's group not held when a line asks its frame is a picture missing in the
// game. A name too many costs memory alone. So where the form the scene will say is not known, the id is named.
// HOW IT IS HELD:
//  1. THE DRIVE: every line `installEffects` names, and the two weapons held out of the register, is handed a
//     frame book that writes down who asked, and is painted on seeded items of every shape, phase, form and word of
//     weapons.ts. No line asks a frame of a part it is not named for; every id named for a part asks it. THREE
//     BOOKS, because a painter falls back to another part's frame where its own is not held: one that answers
//     every name; one that holds the frames of every fx part of assets-src (a run of land 1); one that holds the
//     shared pack's fx parts alone (a land with none of land 1's).
//  2. THE READING: a drive finds what its items reach. So for every part with a list, the files of
//     src/world/effects (dev/ apart) that name the part, by its word or by the constant that holds it, are written
//     here; a new file that names one breaks this test, and its author reads the table.
//  3. No file of src/ outside src/world/effects names a frame of an fx part.
//  4. NO FALL-BACK BORROWS A WEAPON'S PICTURE: with any one "always" part taken out of the book, a line that is no
//     weapon's asks no part with a list.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldKind, WorldPainter, WorldSink } from '../../../src/contracts/world';
import weaponsOfTheData from '../../../src/data/weapons.json';
import heldBy from '../../../src/world/effects/held-by.json';
import { WAITS_ON_A_LOOK, installEffects, mutationLines, weaponLines } from '../../../src/world/effects/index';
import { KEG_FLASH } from '../../../src/world/effects/kegs';
import * as mutationWords from '../../../src/world/effects/mutations';
import type { FrameBook } from '../../../src/world/effects/steel';
import * as weaponWords from '../../../src/world/effects/weapons';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const ROOT = join(__dirname, '..', '..', '..');
const EFFECTS = join(ROOT, 'src', 'world', 'effects');
const SHARED = 'common';
const ALWAYS = 'always';
const TABLE = heldBy as Record<string, string | string[]>;
const IDS = [...Object.keys(weaponsOfTheData.weapons), ...Object.keys(weaponsOfTheData.fusions)];

/** The fx parts of the shared pack, by each part's own part.json. */
function sharedParts(): string[] {
  const out: string[] = [];
  for (const name of readdirSync(join(ROOT, 'assets-src'))) {
    if (!name.startsWith('fx-')) continue;
    let part: { part?: string; pack?: string };
    try { part = JSON.parse(readFileSync(join(ROOT, 'assets-src', name, 'part.json'), 'utf8')); } catch { continue; }
    if (part.pack === SHARED && part.part) out.push(part.part);
  }
  return out.sort();
}

// the drive's own count of items a line and its own seed: no number of the game
const ITEMS_A_LINE = 4000;
const SEED = 20261202;
/** The frames of the fx parts of assets-src, by each part's own part.json: every pack's, or the shared pack's alone. */
function framesHeld(sharedAlone: boolean): Set<string> {
  const out = new Set<string>();
  for (const name of readdirSync(join(ROOT, 'assets-src'))) {
    if (!name.startsWith('fx-')) continue;
    let part: { part?: string; pack?: string; frames?: (string | { name?: string })[] };
    try { part = JSON.parse(readFileSync(join(ROOT, 'assets-src', name, 'part.json'), 'utf8')); } catch { continue; }
    if (!part.part || (sharedAlone && part.pack !== SHARED)) continue;
    for (const f of part.frames ?? []) { const frame = typeof f === 'string' ? f : f.name; if (frame) out.add(`${part.part}/${frame}`); }
  }
  return out;
}
const BOOKS = ['every name', 'every fx part', 'the shared pack alone'] as const;
/** Whether a line of the drive is a weapon's: a shape whose look is an id of the data. */
const families = new Map(Object.entries(weaponsOfTheData.weapons).map(([id, w]) => [w.armoury['Evolved ID'], id]));
function owner(who: string): string | null {
  const [kind, look] = who.split(' ');
  if (kind !== 'shape' || !look) return null;
  return IDS.includes(look) ? look : families.get(look) ?? null;
}
/**
 * Who asked which part: a line's name -> its parts. `held`: the frames the book holds; null: it answers every name.
 * `only`: the lines driven (absent: all).
 */
function drive(held: Set<string> | null, only?: (who: string) => boolean): Map<string, Set<string>> {
  const asked = new Map<string, Set<string>>();
  let who = 'while the lines were named';
  const note = (frame: string): void => { let s = asked.get(who); if (!s) { s = new Set(); asked.set(who, s); } s.add(frame.split('/')[0]!); };
  const book: FrameBook = (name) => { note(name); return held && !held.has(name) ? null : { wL: 1, hL: 1, ax: 0.5, ay: 0.5 }; };
  const lines: { name: string; kind: string; look: string; form: string; painter: WorldPainter }[] = [];
  installEffects({ paint: (_pack: string, kind: WorldKind, look: string, form: string, painter: WorldPainter) => { lines.push({ name: `${kind} ${look} ${form}`, kind, look, form, painter }); }, frameInfo: book, ANY: '*' });
  // the weapons held out of the register until their looks are shown: they are named for their parts all the same
  for (const l of [...weaponLines(book), ...mutationLines(book)]) {
    if (!WAITS_ON_A_LOOK.includes(l.look)) continue;
    lines.push({ name: `shape ${l.look} *`, kind: 'shape', look: l.look, form: '*', painter: l.painter });
    for (const [form, painter] of Object.entries(l.forms ?? {})) lines.push({ name: `shape ${l.look} ${form}`, kind: 'shape', look: l.look, form, painter });
  }
  // every word weapons.ts tells a shape by: its exported lower-case words (the tell, the held form, the bolt, the mark, the ice, the fire, the shatter, and each that comes)
  const words = (Object.values(weaponWords) as unknown[]).filter((v): v is string => typeof v === 'string' && /^[a-z]+$/.test(v));
  // and every word mutations.ts tells a burst or a shape by (the six lines' ids: a death's burst says its line as its state)
  const lineWords = (Object.values(mutationWords) as unknown[]).filter((v): v is string => typeof v === 'string' && /^[a-z_]+$/.test(v));
  const shapes = ['circle', 'ring', 'capsule', 'sector', 'box', 'cone'];
  const phases = ['tell', 'live', 'spent', 'reach', ...words, ...lineWords];
  const forms = ['base', 'evolved', 'fusion', 'regular', 'elite', 'live', ''];
  let seed = SEED;
  const rnd = (): number => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const pick = <T>(a: readonly T[]): T => a[Math.floor(rnd() * a.length)]!;
  const or = <T>(v: T): T | undefined => (rnd() < 0.3 ? undefined : v);
  for (const l of lines) {
    who = l.name;
    if (only && !only(who)) continue;
    for (let i = 0; i < ITEMS_A_LINE; i++) {
      const from = Math.floor(rnd() * 200), life = 1 + Math.floor(rnd() * 300), now = from + Math.floor(rnd() * (life + 20));
      const item = {
        kind: l.kind, id: Math.floor(rnd() * 50), x: rnd() * 10 - 5, y: rnd() * 10 - 5, x2: rnd() * 10 - 5, y2: rnd() * 10 - 5, size: rnd() * 4, size2: rnd() * 4, angle: rnd() * 6, arc: rnd() * 6, facing: rnd() < 0.5 ? 1 : -1,
        look: l.look === '*' ? pick(IDS) : l.look, form: l.form === '*' ? pick(forms) : l.form, t: rnd() < 0.2 ? pick([0, 1]) : rnd(), value: Math.floor(rnd() * 6), flags: Math.floor(rnd() * 65536),
        shape: or(pick(shapes)), state: or(pick(phases)), what: or(pick(words)), stateSince: or(from), until: or(from + life - 1), endAt: rnd() < 0.2 ? from + life : undefined, height: or(rnd() * 3),
      } as unknown as WorldItem;
      const sink = { now, pointL: 0.015, pixelL: 0.0125, add: () => undefined, wash: () => undefined, picture: (frame: string) => note(frame), flashing: pick(['on', 'reduced', 'off', undefined]), blood: rnd() < 0.5, brightnessPct: 100 } as unknown as WorldSink;
      l.painter(item, sink);
    }
  }
  return asked;
}

/** The files of src/world/effects, dev/ apart, whose code names the part: by its word, or by a constant that holds the word. */
function filesNaming(part: string): string[] {
  const files = readdirSync(EFFECTS).filter((f) => f.endsWith('.ts'));
  // the code alone: comments say where a picture came from, not who draws it
  const code = new Map(files.map((f) => [f, readFileSync(join(EFFECTS, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')]));
  const holders = new Set<string>();
  const word = new RegExp(`['"\`]${part}(?:/[^'"\`]*)?['"\`]`);
  // a constant holds the word where what it is set to names the word, or a constant that holds it (LANCE_FRAMES of LANCE_PART): to the end
  for (let grew = true; grew;) {
    grew = false;
    for (const text of code.values()) {
      for (const m of text.matchAll(/(?:const|let)\s+([A-Z][A-Z0-9_]*)\s*(?::[^=;]+)?=\s*([^;]*);/g)) {
        if (holders.has(m[1]!)) continue;
        if (word.test(m[2]!) || [...holders].some((h) => new RegExp(`\\b${h}\\b`).test(m[2]!))) { holders.add(m[1]!); grew = true; }
      }
    }
  }
  const out: string[] = [];
  for (const [f, text] of code) {
    if (word.test(text) || [...holders].some((h) => new RegExp(`\\b${h}\\b`).test(text))) out.push(f);
  }
  return out.sort();
}

/**
 * THE READING, a part with a list a row: the files whose code names it, and by whom each is reached.
 *  - open.ts holds the first weapons' painters and every part's word; index.ts hands each its setting.
 *  - kegs.ts names the Fireball's blast for a foe's keg under the word KEG_FLASH.by 'fire', which is not the game's
 *    (held below): were it, fx-fireball would be "always".
 *  - mutations.ts named the Blight Curse's strike for the blight line's burst and stain where the book held no
 *    frame of fx-rot, and the Frost Horn's gust for the breath where it held none of fx-frost, until Dec 10, 2026
 *    (O2533): both are gone, and the clause NO FALL-BACK BORROWS A WEAPON'S PICTURE below holds it so.
 */
const NAMED_IN: Record<string, string[]> = {
  'fx-cathedral': ['cathedral.ts'],
  'fx-comet': ['comet.ts'],
  'fx-curse': ['open.ts'],
  'fx-eagle': ['falcons.ts'],
  'fx-eaglebolt': ['falcons.ts'],
  'fx-falcon': ['falcons.ts'],
  'fx-fireball': ['hatchets.ts', 'kegs.ts', 'open.ts', 'pyre.ts'],
  'fx-flail': ['comet.ts', 'starters.ts'],
  'fx-glaive': ['glaive.ts'],
  'fx-hatchet': ['hatchets.ts'],
  'fx-horn': ['maelstrom.ts', 'open.ts'],
  'fx-lance': ['index.ts', 'starters.ts'],
  'fx-longbow': ['hunt.ts', 'starters.ts'],
  'fx-maw': ['snares.ts'],
  'fx-mire': ['mire.ts'],
  'fx-snare': ['snares.ts'],
  'fx-stone': ['stones.ts'],
  'fx-sunder': ['starters.ts'],
};

describe('held-by.json: the weapons whose holding draws each fx part of the shared pack', () => {
  it('names every fx part of the shared pack and no other; a list is weapon and fusion ids of the data, in order, each once, never empty', () => {
    expect(Object.keys(TABLE).sort()).toEqual(sharedParts());
    for (const [part, by] of Object.entries(TABLE)) {
      if (by === ALWAYS) continue;
      expect(Array.isArray(by), part).toBe(true);
      const list = by as string[];
      expect(list.length, part).toBeGreaterThan(0);
      expect([...new Set(list)].sort(), part).toEqual(list);
      for (const id of list) expect(IDS, `${part}: ${id}`).toContain(id);
    }
  });

  it('THE DRIVE: no line asks a frame of a part it is not named for, and every id named for a part asks it', () => {
    const seen = new Map<string, Set<string>>();
    for (const which of BOOKS) {
      const asked = drive(which === 'every name' ? null : framesHeld(which === 'the shared pack alone'));
      // nothing is asked while the lines are named: a frame is asked when it is laid
      expect([...(asked.get('while the lines were named') ?? [])], which).toEqual([]);
      for (const [who, parts] of asked) {
        const weapon = owner(who);
        for (const part of parts) {
          const by = TABLE[part];
          // a part of a land's pack, or of a body's: not this table's
          if (by === undefined) continue;
          if (by === ALWAYS) continue;
          expect(weapon, `the book of ${which}: ${part} is asked by the line "${who}", which is no weapon's: the table must say "always"`).not.toBeNull();
          expect(by, `the book of ${which}: ${part} is asked by ${weapon}`).toContain(weapon);
          let s = seen.get(part); if (!s) { s = new Set(); seen.set(part, s); } s.add(weapon!);
        }
      }
    }
    for (const [part, by] of Object.entries(TABLE)) {
      if (by === ALWAYS) continue;
      expect([...(seen.get(part) ?? [])].sort(), `${part}: the ids the drive saw ask it`).toEqual(by);
    }
  });

  it('THE READING: the files whose code names a part with a list are those read for the table', () => {
    for (const [part, by] of Object.entries(TABLE)) {
      if (by === ALWAYS) continue;
      expect(NAMED_IN[part], `${part} has a list and no row of the reading`).toBeDefined();
      expect(filesNaming(part), part).toEqual(NAMED_IN[part]);
    }
    expect(Object.keys(NAMED_IN).sort()).toEqual(Object.entries(TABLE).filter(([, by]) => by !== ALWAYS).map(([part]) => part).sort());
  });

  it('a foe\'s keg is not flashed by the Fireball\'s blast: the word that would make fx-fireball "always" is not the game\'s', () => {
    expect(KEG_FLASH.by).not.toBe('fire');
  });

  it('NO FALL-BACK BORROWS A WEAPON\'S PICTURE: with any one "always" part taken out of the book, a line that is no weapon\'s still asks no part with a list', () => {
    // why: a part with a list may lie in a group that is not loaded; a mutation's line, a status or a death that fell back to it would lay nothing, or another weapon's picture with no weapon held
    const all = framesHeld(false);
    const borrowed: string[] = [];
    for (const [part, by] of Object.entries(TABLE)) {
      if (by !== ALWAYS) continue;
      const without = new Set([...all].filter((f) => !f.startsWith(`${part}/`)));
      for (const [who, parts] of drive(without, (line) => owner(line) === null)) {
        for (const p of parts) if (TABLE[p] !== undefined && TABLE[p] !== ALWAYS) borrowed.push(`without ${part}, the line "${who}" asks ${p}`);
      }
    }
    expect(borrowed).toEqual([]);
  });

  it('no file of src/ outside src/world/effects names a frame of an fx part', () => {
    const found: string[] = [];
    const walk = (dir: string): void => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) { if (p !== EFFECTS) walk(p); continue; }
        if (!e.name.endsWith('.ts')) continue;
        const text = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1');
        if (/['"`]fx-[a-z]+(?:\/[^'"`]*)?['"`]/.test(text)) found.push(p.slice(ROOT.length + 1));
      }
    };
    walk(join(ROOT, 'src'));
    expect(found).toEqual([]);
  });
});
