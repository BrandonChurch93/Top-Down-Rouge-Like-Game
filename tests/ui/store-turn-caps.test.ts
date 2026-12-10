// ROW O2603 OF THE KEEPER'S LIST: THE STORE ON THE SIDEWAYS PHONE AT THE LARGEST TEXT SIZE CARRIES NO LT AND RT
// CAPS. THE FINDING PROVED, AND ITS WHY, ON THE CARRIED FILES OF MAIN 57b00891 (src/ui/layouts/store).
//
// THE ROW (the lead, Dec 10, 2026, 2:55 AM MT, as the keeper has him): "the Store on the sideways phone at Text
// 150 carries no LT and RT caps (0 of 30 files of src/ui/layouts/store hold cap.trigger.wide); why UNKNOWN; a
// row for the owner of that layout, the finding to be proved first."
// THE PLAN: game-plan/GAME-PLAN-settings.md l.264 and l.265 (the two turns of the plinth, a controller's LT and
// RT), l.295 (Store, Outfitter, Loadout, Stable: "LT and RT step 45 deg"); game-plan/GAME-PLAN-text.md l.738
// and l.739 (the two words the legend names them by).
//
// WHAT IS MEASURED HERE, each read from the carried files, none typed:
//   1. the Store carries a controller's legend (a legend with the two bumper caps) for every family at every
//      Text size;
//   2. THE FINDING: of those files, the ones that hold no wide trigger cap are the sideways phone's at the
//      largest Text size, every one of them, and no other;
//   3. every other such file holds the two caps, of two unlike letters: in the legend beside the words of the
//      two turns on the iPad and the sideways phone, outside it on the computer and the upright phone;
//   4. THE WHY, in the file's own words: each file of clause 2 says in its `proposals` that its legend does not
//      name the two turns, and no other file of the Store says so;
//   5. WHAT FOLLOWS: in the files of clause 2 nothing tells a turn at all, no cap, no word of the two turns and
//      no turn arrow (the sideways phone draws no arrow beside a controller's legend at any Text size).
// A MEASURE AND NO RULING: whether a controller's player on that phone at that size is owed the two turns on the
// page is the lead's to say. A cure that names them there turns clauses 2, 4 and 5 about, and that is its
// owner's to do with the cure. The page itself is not opened here.
import './fit/limit-files';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';

const DIR = new URL('../../src/ui/layouts/store/', import.meta.url);
/** The kit's parts and the words, by their names. */
const BUMPER = 'cap.bumper';
const TRIGGER = 'cap.trigger.wide';
const ARROW = 'icon.turn_left';
const LEGEND = 'key legend';
const TURN_KEYS = ['menu.remap.turn_plinth_left', 'menu.remap.turn_plinth_right'];
/** The families whose legend names the turns (the files' own `proposals`: "iPad and sideways phone: the two turns are named in the key legend"). */
const IN_LEGEND = ['ipad', 'sideways_phone'];
const PHONE = 'sideways_phone';
/** The file's own sentence of the give-way. */
const SAYS = /the key legend does not name the two turns/;

interface Carried { name: string; file: LayoutFile & { shape: string; text_scale: number; proposals?: string[] }; all: { el: LayoutElement; inLegend: boolean }[] }

function every(file: LayoutFile): Carried['all'] {
  const out: Carried['all'] = [];
  const walk = (el: LayoutElement, inLegend: boolean): void => {
    const here = inLegend || el.name.startsWith(LEGEND);
    out.push({ el, inLegend: here });
    for (const child of el.children ?? []) walk(child, here);
  };
  for (const el of file.elements) walk(el, false);
  return out;
}

const CARRIED: Carried[] = readdirSync(DIR).filter((name) => name.endsWith('.json')).sort().map((name) => {
  const file = JSON.parse(readFileSync(new URL(name, DIR), 'utf8')) as Carried['file'];
  return { name, file, all: every(file) };
});
const partsOf = (c: Carried, part: string): Carried['all'] => c.all.filter(({ el }) => el.part === part);
/** A file with a controller's legend: its legend holds the two bumper caps. */
const controllers = CARRIED.filter((c) => partsOf(c, BUMPER).some(({ inLegend }) => inLegend));
const LARGEST = Math.max(...textScales());
const place = (c: Carried): string => `${c.file.shape} ${c.file.text_scale}`;
const bare = controllers.filter((c) => partsOf(c, TRIGGER).length === 0);

describe('row O2603: the two turns of the plinth on the Store\'s pages with a controller\'s legend', () => {
  it('1. the Store carries a controller\'s legend for every family at every Text size', () => {
    const places = new Set(controllers.map(place));
    for (const family of FAMILIES) for (const scale of textScales()) expect(places.has(`${family} ${scale}`), `${family} ${scale}`).toBe(true);
    expect(places.size).toBe(FAMILIES.length * textScales().length);
  });

  it('2. THE FINDING: the files that hold no wide trigger cap are the sideways phone\'s at the largest Text size, all of them, and no other', () => {
    expect(bare.length).toBeGreaterThan(0);
    expect([...new Set(bare.map(place))]).toEqual([`${PHONE} ${LARGEST}`]);
    expect(bare.map((c) => c.name)).toEqual(controllers.filter((c) => place(c) === `${PHONE} ${LARGEST}`).map((c) => c.name));
  });

  it('3. every other file holds the two caps of two unlike letters, in the legend beside the two turns\' words where the legend names them', () => {
    const rest = controllers.filter((c) => !bare.includes(c));
    expect(rest.length).toBeGreaterThan(0);
    for (const c of rest) {
      const caps = partsOf(c, TRIGGER);
      expect(caps.length, c.name).toBe(TURN_KEYS.length);
      expect(new Set(caps.map(({ el }) => el.text)).size, c.name).toBe(TURN_KEYS.length);
      const named = IN_LEGEND.includes(c.file.shape);
      for (const cap of caps) expect(cap.inLegend, `${c.name}: ${cap.el.name}`).toBe(named);
      for (const key of TURN_KEYS) expect(c.all.some(({ el, inLegend }) => inLegend && el.text_key === key), `${c.name}: ${key}`).toBe(named);
    }
  });

  it('4. THE WHY: each such file says in its own words that its legend does not name the two turns, and no other file of the Store says so', () => {
    const says = CARRIED.filter((c) => (c.file.proposals ?? []).some((line) => SAYS.test(line)));
    expect(says.map((c) => c.name)).toEqual(bare.map((c) => c.name));
    for (const c of says) expect((c.file.proposals ?? []).filter((line) => SAYS.test(line)).length, c.name).toBe(1);
  });

  it('5. WHAT FOLLOWS: there nothing tells a turn, no cap, no word of the two turns, no arrow; the sideways phone draws no arrow beside a controller\'s legend at any Text size', () => {
    const arrows = (c: Carried): number => c.all.filter(({ el }) => el.part === ARROW || el.icon === ARROW).length;
    for (const c of bare) {
      expect(c.all.some(({ el }) => el.text_key !== undefined && TURN_KEYS.includes(el.text_key)), c.name).toBe(false);
      expect(arrows(c), c.name).toBe(0);
    }
    const phones = controllers.filter((c) => c.file.shape === PHONE);
    expect(phones.length).toBeGreaterThan(bare.length);
    for (const c of phones) expect(arrows(c), c.name).toBe(0);
    // the arrows are a thing of these files: the other families draw them
    for (const c of controllers.filter((x) => x.file.shape !== PHONE)) expect(arrows(c), c.name).toBeGreaterThan(0);
  });
});
