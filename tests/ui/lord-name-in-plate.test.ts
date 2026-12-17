// EVERY LORD'S NAME STANDS INSIDE ITS PLATE (row O1373 of the keeper's list: land 2's lord, The Horned Warden; the
// lords' builder's look of LORD 37, as the row carries it: "ONE FAULT SEEN, the app's: the name" ... "is wider
// than its plate on both windows, its first and last letters over the plate's ends;"; the screens and app
// builder's order of Dec 10, 2026, 2:42 AM MT: "I believe cured by the one-line rule of the boss's name; prove or
// disprove on the four windows, the three text sizes, every lord's name of the data").
//
// WHAT IS READ: every carried layout file that lays the name's plate (src/ui/tail-plates.json `names`) with a key
// that is the name alone, composed in its family's own window with the name of the lord of every land of the
// data (src/data `levels`, each land's `lord`), at every Text size the carry holds. Of each name as drawn: the
// first and the last ink of its lines against the plate's inner rims (tests/ui/name-ink.ts), the size it is
// drawn at against its file's and the family's floor of text. tests/app/lord-name-live.test.ts reads the same of
// each lord's own fight ridden on the real loop.
// tests/ui/boss-name-wide.test.ts holds the rule of the plate for every name the game writes (the lead's
// rulings of Dec 6, 2026, 5:41 PM MT and Dec 7, 10:39 AM MT); this holds the row's own words of the lords, by
// name. No name, size, part or key is typed here.
import { readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { levels } from '../../src/data/index';
import rules from '../../src/data/ui/rules.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { sizeAt } from '../../src/ui/text-size';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { clearOf, nameDrawn, nameOf, NAME_BARS, type NameDrawn } from './name-ink';
import { composed, ready } from './warning-walk';

/** The limit of each test here, its own: every carried file of the name's plate is read and composed with every lord's name. */
const LORDS_MS = 240_000;
/** What two drawn places may differ by, in px: a sum's rounding, far under a pixel (tests/ui/boss-name-wide.test.ts). */
const SUM_PX = 0.01;
const LAYOUTS = new URL('../../src/ui/layouts/', import.meta.url);
const FLOORS = rules.shapes as unknown as Record<string, { text_min: number }>;
/** Every lord's name of the data: the lord of each land that has one. */
const LORDS = levels.flatMap((land) => (land.lord?.name === undefined ? [] : [land.lord.name]));

interface Laid extends NameDrawn { file: string; shape: string; scale: number; lord: string; fullPx: number; floorPx: number }
const laid: Laid[] = [];
let files = 0;
/** The carried files that name the plate's part and are passed over at the leave below: no plate in sight, or not one word on it. */
const left: string[] = [];

beforeAll(async () => {
  await ready();
  for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort()) {
    const dir = new URL(`${screen}/`, LAYOUTS);
    for (const name of readdirSync(dir).filter((n) => n.endsWith('.json')).sort()) {
      const text = readFileSync(new URL(name, dir), 'utf8');
      if (!Object.keys(NAME_BARS).some((part) => text.includes(`"${part}"`))) continue;
      const file = JSON.parse(text) as LayoutFile;
      const found = nameOf(file);
      if (found === null) { left.push(`${screen}/${name}`); continue; }
      const slot = Object.keys(found.word.vars ?? {});
      // The key is the name alone: a key that sets words of its own beside the name is a stronger form's, no lord's.
      if (slot.length !== 1 || words(found.word.text_key!, { [slot[0]!]: '' }) !== '') continue;
      files += 1;
      for (const lord of LORDS) {
        const copy = { ...file, elements: file.elements.map((el) => (el === found.word ? { ...el, vars: { [slot[0]!]: lord } } : el)) } as LayoutFile;
        const drawn = nameDrawn(composed(copy), found.word);
        if (drawn === null) throw new Error(`${screen}/${name}: no name is drawn on the plate with "${lord}".`);
        laid.push({ ...drawn, file: `${screen}/${name}`, shape: file.shape, scale: file.text_scale ?? textScales()[0]!, lord, fullPx: sizeAt(found.word, file) * drawn.unit, floorPx: FLOORS[file.shape]!.text_min * drawn.unit });
      }
    }
  }
}, LORDS_MS);

describe('every lord\'s name stands inside its plate, in every carried file that lays the plate with a key that is the name alone', () => {
  it('the data names more than one lord, and each is laid in files of every shape at every Text size, as the data writes it', () => {
    expect(new Set(LORDS).size).toBeGreaterThan(1);
    expect(files).toBeGreaterThan(0);
    expect(left, 'a carried file names the part of the name\'s plate and lays no plate in sight with one word on it: it is passed over and no line here asks it').toEqual([]);
    expect(laid.filter((l) => l.name !== l.lord).map((l) => `${l.file}: "${l.name}" for "${l.lord}"`)).toEqual([]);
    for (const lord of new Set(LORDS)) for (const shape of Object.keys(FLOORS).sort()) for (const scale of textScales()) {
      expect([lord, shape, scale, laid.some((l) => l.shape === shape && l.scale === scale && l.lord === lord)]).toEqual([lord, shape, scale, true]);
    }
  }, LORDS_MS);

  it('no letter of a lord\'s name stands past the inner rims of its plate, and no name is squeezed', () => {
    const worst = laid.reduce((a, b) => (clearOf(b) < clearOf(a) ? b : a));
    console.log(`lord-name-in-plate: ${laid.length} names laid (${LORDS.length} lords in ${files} files); the least room to an inner rim: ${clearOf(worst).toFixed(1)} px, ${worst.lord} in ${worst.file}; on more than one line: ${laid.filter((l) => l.lines > 1).length}; set under their file's size: ${[...new Set(laid.filter((l) => l.drawnPx < l.fullPx - SUM_PX).map((l) => `${l.lord} ${l.shape} ${l.drawnPx} of ${l.fullPx} px`))].join('; ') || 'none'}`);
    const off = laid.filter((l) => clearOf(l) < -SUM_PX || l.fit < 1)
      .map((l) => `${l.file} ${l.lord}: ink ${l.inkLeft.toFixed(1)} to ${l.inkRight.toFixed(1)}, rims ${l.rimLeft.toFixed(1)} and ${l.rimRight.toFixed(1)}, drawn at ${l.fit.toFixed(3)} of its size`);
    expect(off).toEqual([]);
  }, LORDS_MS);

  it('no lord\'s name is set under the floor of text of its window, or over its file\'s size', () => {
    const off = laid.filter((l) => l.drawnPx < l.floorPx - SUM_PX || l.drawnPx > l.fullPx + SUM_PX).map((l) => `${l.file} ${l.lord}: ${l.drawnPx} px, its file's ${l.fullPx}, the floor ${l.floorPx}`);
    expect(off).toEqual([]);
  }, LORDS_MS);
});
