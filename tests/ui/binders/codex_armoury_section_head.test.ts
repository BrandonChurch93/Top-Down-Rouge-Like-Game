// THE ARMOURY: A SECTION'S CHIP STANDS THE LIST AT THE SECTION'S HEAD (the second piece of the jump; the screens
// app builder's yes of Dec 10, 2026, 3:07 PM MT: "the section's head at the list's top (the end where it is the
// last section)"). Beside floor reader 8's tests/ui/binders/codex_armoury_section_jump.test.ts (the first row
// whole after a press, by the app's own road) and tests/ui/control-brings-to.test.ts (the composer's place, on
// made-up files).
//
// THE PLAN'S LINES: research/round7/compose/look/codex_armoury/RULES.md l.22: "The chips jump the list and the
// lit chip follows the section in view (`codex_armoury Q3`)."; l.63, rule 25: "Four chips jump the one list; a
// `rules` section head stands before a section inside the list"; l.64, rule 26: "The first section carries no
// head on any of the four shapes: the lit chip over the list names it."
//
// WHAT WAS SEEN on the built page of the first piece (my record, piece 14): coming from above, a section's first
// row stood at the list's FOOT with its head over it, one row of the section in sight; the first section's chip
// pressed after another stood the list 7, 14 and 21 px off its top.
//
// WHAT IS HELD, in the four judged windows, by the binder as the road calls it, on every moment:
//   (1) each of the four chips' controls carries a place of the one list that scrolls and holds the tiles;
//   (2) the first section's chip: the place is the list's rest;
//   (3) the places never fall along the sections' order, and each lies within the list;
//   (4) the list stood at a chip's place: every tile of the section's first row stands whole;
//   (5) the list stood at a chip's place, its end not reached: no tile of a section before it is in sight, and
//       the section's first row stands nearer the list's top than its foot (its middle over the sight's middle);
//   (6) the list stood at a chip's place, its end not reached: the section's head word, where the section has
//       one, stands whole in the list's sight over the section's first row, and the place is the one at
//       which the head's box, as its file lays it, has its top where the top of the list's first row stands
//       at rest (by the file's own boxes; the drawn word is not asked to the pixel: the pass of the words on
//       their containers moves a head between its rows, src/ui/strip-words.ts, the find of this piece's record);
//   (7) what the binder names: for a section with a head, the element of the list that carries the chip's own
//       words (the head's word: the rules of a head stand beside it, lower than its top), no tile, before the
//       section's first tile and after every tile of the section before; for the first section, its tile.
// No word and no number of the game is typed: the chips are the binder's `SECTION_CHIPS`, the files the carried
// ones, the words the text file's by the chips' own keys.
import '../fit/limit-files';
import { describe, expect, it } from 'vitest';
import { each } from '../../../src/ui/bind';
import type { Binder } from '../../../src/ui/bind';
import { SECTION_CHIPS, bind, chosenIn, entries, foundWeapons, sectionOf, shownView, tilesOf } from '../../../src/ui/binders/codex_armoury';
import type { ArmouryView } from '../../../src/ui/binders/codex_armoury';
import type { Composed, Control, Scroll } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { words } from '../../../src/ui/words';
import { READS_FILES_MS } from '../fit/patience';
import { WINDOWS, boundBy, everyFile, familyOf, fileOf, inWindow, momentsOf } from './screens3_helpers';

const SCREEN = 'codex_armoury';
const CHIPS = Object.keys(SECTION_CHIPS);
/** How many faults a red line shows of all it found (the test's own). */
const SHOWN = 6;
/** The parts of a float a product may lose: a tool's tolerance. */
const EPS = 1e-6;
const shown = shownView();
/** The account that has met everything: each file's own entry is met in it. */
const whole: ArmouryView = { wallet: shown.wallet, revealed: foundWeapons(), made: entries().filter((id) => sectionOf(id) === 'evolved' || sectionOf(id) === 'fusion'), bought: [] };
/** The screen's binder as the road calls it: with a view, the file's own entry chosen. */
const road: Binder = (elements, context) => {
  const sample = chosenIn(elements);
  bind(elements, { ...context, view: sample === null ? whole : { ...whole, chosen: sample } });
};
type To = { list: string; reach: number } | undefined;
const placeOf = (c: Control | undefined): To => (c as { bringsTo?: { list: string; reach: number } } | undefined)?.bringsTo;
const standsWhole = (c: Control | undefined): boolean => c !== undefined && !c.unseen && c.stop === undefined && c.reach === undefined;

/** The Armoury composed in a window at a moment, with what a test asks of it; null where the window has no file of the moment. */
interface Stood { rest: Composed; list: Scroll; tiles: { name: string; section: string }[]; at(place: number): Composed }
function stood(window: string, moment: string): Stood | null {
  const rest = inWindow(road, SCREEN, moment, window);
  if (rest === null) return null;
  const file = everyFile(SCREEN).find((f) => f.moment === moment && f.size === '')!;
  const tiles = tilesOf(boundBy(road, SCREEN, file.file)).map((t) => ({ name: t.tile.name, section: String(sectionOf(t.id)) }));
  const list = rest.scrolls.find((sc) => sc.axis === undefined && rest.controls.some((c) => c.list === sc.name && tiles.some((t) => t.name === c.name)));
  if (list === undefined) return null;
  return { rest, list, tiles, at: (place) => inWindow(road, SCREEN, moment, window, null, { [list.name]: place })! };
}
/** The tiles of a section's first row in a composing: those of the section that stand at the height of its first. */
function firstRow(laid: Composed, tiles: Stood['tiles'], chip: string): Control[] {
  const mine = tiles.filter((t) => t.section === SECTION_CHIPS[chip]).map((t) => laid.controls.find((c) => c.name === t.name));
  const first = mine[0];
  return first === undefined ? [] : mine.filter((c): c is Control => c !== undefined && Math.abs(c.drawn.y - first.drawn.y) < EPS);
}
const each4 = (run: (window: string, moment: string, s: Stood) => void): number => {
  let seen = 0;
  for (const window of WINDOWS) for (const moment of momentsOf(SCREEN)) {
    const s = stood(window, moment);
    if (s === null) continue;
    seen += 1;
    run(window, moment, s);
  }
  return seen;
};

describe('the Armoury: a section\'s chip stands the list at the section\'s head (RULES.md of codex_armoury l.22, rules 25 and 26)', () => {
  it('(1) each chip\'s control carries a place of the one list that holds the tiles', () => {
    const lost: string[] = [];
    const seen = each4((window, moment, s) => {
      for (const chip of CHIPS) {
        const to = placeOf(s.rest.controls.find((c) => c.id === chip));
        if (to === undefined || to.list !== s.list.name) lost.push(`${window} ${moment}: ${chip} carries ${JSON.stringify(to)}`);
      }
    });
    expect(seen).toBeGreaterThan(0);
    expect(lost.length, `${lost.length} chips carry no place of the list: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(2) the first section\'s chip: the place is the list\'s rest', () => {
    const lost: string[] = [];
    const seen = each4((window, moment, s) => {
      const to = placeOf(s.rest.controls.find((c) => c.id === CHIPS[0]));
      if (to === undefined || to.reach !== 0) lost.push(`${window} ${moment}: ${JSON.stringify(to)}`);
    });
    expect(seen).toBeGreaterThan(0);
    expect(lost.length, `${lost.length}: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(3) the places never fall along the sections\' order, and each lies within the list', () => {
    const lost: string[] = [];
    const seen = each4((window, moment, s) => {
      const places = CHIPS.map((chip) => placeOf(s.rest.controls.find((c) => c.id === chip))?.reach ?? Number.NaN);
      const rising = places.every((p, i) => i === 0 || p >= places[i - 1]! - EPS);
      const within = places.every((p) => p >= 0 && p <= s.list.over + EPS);
      const apart = new Set(places.map((p) => Math.round(p))).size > 1;
      if (!rising || !within || !apart) lost.push(`${window} ${moment}: ${places.map((p) => Math.round(p)).join(', ')} of ${Math.round(s.list.over)}`);
    });
    expect(seen).toBeGreaterThan(0);
    expect(lost.length, `${lost.length}: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(4) the list stood at a chip\'s place: every tile of the section\'s first row stands whole', () => {
    const lost: string[] = [];
    let asked = 0;
    each4((window, moment, s) => {
      for (const chip of CHIPS) {
        const to = placeOf(s.rest.controls.find((c) => c.id === chip));
        if (to === undefined) { lost.push(`${window} ${moment}: ${chip} carries no place`); continue; }
        const row = firstRow(s.at(to.reach), s.tiles, chip);
        asked += 1;
        if (row.length === 0 || !row.every(standsWhole)) lost.push(`${window} ${moment}: ${chip} at ${Math.round(to.reach)} of ${Math.round(s.list.over)}: ${row.filter(standsWhole).length} of ${row.length} whole`);
      }
    });
    expect(asked).toBeGreaterThan(0);
    expect(lost.length, `${lost.length} of ${asked}: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(5) the list stood at a chip\'s place, its end not reached: no tile of a section before is in sight, and the section\'s first row stands nearer the list\'s top than its foot', () => {
    const lost: string[] = [];
    let asked = 0;
    each4((window, moment, s) => {
      for (const chip of CHIPS) {
        const to = placeOf(s.rest.controls.find((c) => c.id === chip));
        if (to === undefined) { lost.push(`${window} ${moment}: ${chip} carries no place`); continue; }
        if (to.reach >= s.list.over - EPS) continue;
        const laid = s.at(to.reach);
        const order = CHIPS.map((key) => SECTION_CHIPS[key]!);
        const before = s.tiles.filter((t) => order.indexOf(t.section as never) < order.indexOf(SECTION_CHIPS[chip]!)).map((t) => laid.controls.find((c) => c.name === t.name)).filter((c) => c !== undefined && !c.unseen);
        const row = firstRow(laid, s.tiles, chip);
        const upper = row.length > 0 && row[0]!.drawn.y + row[0]!.drawn.height / 2 <= s.list.rect.y + s.list.rect.height / 2 + EPS;
        asked += 1;
        if (before.length > 0 || !upper) lost.push(`${window} ${moment}: ${chip} at ${Math.round(to.reach)} of ${Math.round(s.list.over)}: ${before.length} tiles of a section before in sight, the first row ${upper ? 'nearer the top' : 'nearer the foot'}`);
      }
    });
    expect(asked).toBeGreaterThan(0);
    expect(lost.length, `${lost.length} of ${asked}: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(6) the list stood at a chip\'s place, its end not reached: the section\'s head word stands whole in the list\'s sight over the section\'s first row, and the place lays the head\'s box where the list\'s first row stands at rest', () => {
    const lost: string[] = [];
    let asked = 0;
    each4((window, moment, s) => {
      for (const chip of CHIPS.slice(1)) {
        const control = s.rest.controls.find((c) => c.id === chip);
        const to = placeOf(control);
        if (to === undefined) { lost.push(`${window} ${moment}: ${chip} carries no place`); continue; }
        if (to.reach >= s.list.over - EPS) continue;
        const laid = s.at(to.reach);
        const row = firstRow(laid, s.tiles, chip);
        // The head's word: the chip's own words drawn inside the list's window, not on the chip.
        const sight = s.list.rect;
        const heads = laid.items.filter((item) => item.kind === 'text' && item.text.toLowerCase() === words(chip).toLowerCase()
          && item.rect.y >= sight.y - EPS && item.rect.y + item.rect.height <= sight.y + sight.height + EPS
          && item.rect.x >= sight.x - EPS && item.rect.x + item.rect.width <= sight.x + sight.width + EPS
          && !(item.rect.y >= control!.drawn.y - EPS && item.rect.y + item.rect.height <= control!.drawn.y + control!.drawn.height + EPS));
        // The place by the file's own boxes: the head's top less the first row's, in the window's pixels.
        const filed = fileOf(SCREEN, moment, familyOf(window)).elements;
        const box = [...each(filed)].find((el) => el.name === s.list.name);
        const kids = box?.children ?? [];
        const head = kids.find((el) => el.text_key === chip);
        const rows = kids.filter((el) => s.tiles.some((t) => t.name === el.name));
        const [high, top, tops] = [box?.box?.[3], head?.box?.[1], rows.map((el) => el.box?.[1]).filter((y): y is number => y !== undefined)];
        const want = high === undefined || top === undefined || tops.length === 0 ? null : (top - Math.min(...tops)) * (sight.height / high);
        asked += 1;
        if (heads.length !== 1 || row.length === 0 || heads[0]!.rect.y + heads[0]!.rect.height > row[0]!.drawn.y + EPS || want === null || Math.abs(to.reach - want) > 1) lost.push(`${window} ${moment}: ${chip} at ${Math.round(to.reach)}: ${heads.length} head words whole in the list's sight; by the file's boxes the place is ${want === null ? 'not told' : Math.round(want)}`);
      }
    });
    expect(asked).toBeGreaterThan(0);
    expect(lost.length, `${lost.length} of ${asked}: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  it('(7) what the binder names: for a section with a head the element of the list that carries the chip\'s own words, no tile, before the section\'s first tile and after every tile of the section before; for the first section its first tile', () => {
    const lost: string[] = [];
    let read = 0;
    for (const f of everyFile(SCREEN)) {
      const laid = structuredClone(f.file.elements);
      road(laid, { screen: SCREEN, state: null, ui: freshRunUi(), file: f.file });
      const tiles = tilesOf(laid);
      const list = [...each(laid)].find((el) => (el.children ?? []).includes(tiles[0]!.tile));
      const kids: LayoutElement[] = list?.children ?? [];
      const chips = [...each(laid)].filter((el) => el.text_key !== undefined && CHIPS.includes(el.text_key) && (el as { brings?: string }).brings !== undefined);
      read += 1;
      for (const key of CHIPS) {
        const chip = chips.find((c) => c.text_key === key);
        const named = kids.findIndex((kid) => kid.name === (chip as { brings?: string } | undefined)?.brings);
        const mine = tiles.filter((t) => sectionOf(t.id) === SECTION_CHIPS[key]);
        const first = kids.indexOf(mine[0]?.tile as LayoutElement);
        const isTile = named >= 0 && tiles.some((t) => t.tile === kids[named]);
        const lastBefore = Math.max(-1, ...tiles.filter((t) => kids.indexOf(t.tile) < first).map((t) => kids.indexOf(t.tile)));
        const headed = first - lastBefore > 1;
        const ok = named >= 0 && first >= 0 && (headed ? !isTile && named > lastBefore && named < first && kids[named]!.text_key === key : named === first);
        if (!ok) lost.push(`${f.moment} ${f.family}${f.size}: ${key} names ${String((chip as { brings?: string } | undefined)?.brings)} (child ${named}; the section's first tile is child ${first}, the last tile before it child ${lastBefore})`);
      }
    }
    expect(read).toBeGreaterThan(0);
    expect(lost.length, `${lost.length}: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
  }, READS_FILES_MS);

  // ROW O4093: what the cases (1) to (6) pass by is counted. `stood` gives nothing in two ways: the window's family
  // carries no file of the moment (no member of the set the head names), and no list is found on a page that
  // composed (a member, which those cases let through with no fault).
  it('(8) in every window, on every moment its family carries, the list that holds the tiles is found; and each of the four windows is stood', () => {
    const lost: string[] = [];
    const stoodIn = new Set<string>();
    for (const window of WINDOWS) for (const moment of momentsOf(SCREEN)) {
      if (inWindow(road, SCREEN, moment, window) === null) continue;
      if (stood(window, moment) === null) lost.push(`${window} ${moment}`);
      else stoodIn.add(window);
    }
    expect(lost.length, `${lost.length} pages composed with no list found: ${lost.slice(0, SHOWN).join(' | ')}`).toBe(0);
    expect(WINDOWS.filter((window) => !stoodIn.has(window))).toEqual([]);
  }, READS_FILES_MS);
});
