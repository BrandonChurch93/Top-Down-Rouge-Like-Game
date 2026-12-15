// THE BOSS'S BLOCK IS DRAWN INSIDE THE TOP HUD STRIP THE RULES READ.
// The rules and the camera hold ONE number per window per kind of bar as the top HUD strip (src/ui/hud-top.ts
// `stripBottomPx`, `hudTopShare`: the lowest foot of the carried boxes of the top row and of the boss's block;
// the contract's view.hudTop). game-plan/SCREENS-run.md l.993: the boss's bar must never cover the arena floor or
// a danger mark; game-plan/BALANCE-feel.md l.405: a marker pinned along the top border stands 0.30 L under the
// bottom of the top HUD strip. So what the composer DRAWS of the block may not end under that strip: a rule of
// the composer that lays a plate taller and moves the bar down (src/ui/strip-words.ts `namePlates`) draws the bar
// over field the camera keeps clear and under a marker.
// FOUND Dec 7, 2026, 9:50 AM MT by G3 on its own a2163f59 (table 28, R2: the plate of one line as high as its
// letters ask): the block drawn 31 px (computer), 40 px (iPad) and 48 px (the phones) under the strip.
// THE LEAD'S RULING of Dec 7, 2026, 9:56 AM MT: "nothing drawn of the block of a boss may reach under the strip
// that the rules and the camera hold"; "(a) A TEST THAT HOLDS THE RULE, red first on a2163f59: for every boss name
// of the game and every kind of bar (plain, Dread, Lord, Runner, Twins), in the four windows, at Text 100 and at
// Text 150, the foot of the drawn block (plate, bar and what hangs under it) is not under stripBottomPx; where the
// main of today already breaks it, the test names those cases as expected to fail, with the figure".
// THE CASES MAIN BREAKS are the names the composer sets on two lines on a plate one line higher (the lead's ruling
// of Dec 6, 2026, 5:41 PM MT): their clause stood marked as failing (`it.fails`) over the main d84a114e, with ONE
// case left after the names were set smaller on one line: a Dread runner's name under a Runner's bar on the upright
// phone, 58.5 px under the strip. THE LEAD'S RULING of Dec 7, 2026, 4:18 PM MT on that case: "(a) [...] at 33 px,
// for that one name under a Runners bar: one plate, one line, nothing else of the block moves, no number of the
// layout or the strip moves; the clear room to the inner rims is given up for this one case and no other; a working
// pick, shown to Brandon as his to refuse". The mark is off, the clause is plain, and a clause of its own holds
// that no other name of the game loses its clear room.
// WHICH NAME STANDS UNDER WHICH KIND OF BAR (the lead's order of Dec 7, 2026, 10:39 AM MT: "the test says which
// names the game shows under which kind of bar"): every fight of every level of the data is asked its kind
// (src/ui/hud-top.ts `barKindOf`, the rule the game reads) and its shown name (src/ui/binders/boss_warning.ts
// `fightName`); a kind of bar is fed the names of its own fights and no other, and the table prints them.
// No word and no number of the game is typed: the windows are the config's, the Text sizes the window rule's, the
// kinds and the strip hud-top's own, the names the data's.
import { describe, expect, it, beforeAll } from 'vitest';
import showcase from '../../config/showcase.json';
import { levels } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import { fightName } from '../../src/ui/binders/boss_warning';
import type { Item } from '../../src/ui/compose';
import { BAR_KINDS, barKindOf, bossBarFile, stripBottomPx, type BarKind } from '../../src/ui/hud-top';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import clears from '../../src/ui/name-plates.json';
import edges from '../../src/ui/part-edges.json';
import tailPlates from '../../src/ui/tail-plates.json';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { bottom, composed, holds, ready, right, WHOLE_PX, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const STRIP_MS = 480_000;
const HALF = 2;
const PCT = 100; // per cent: a unit
const TENTHS = 10;
const px = (n: number): number => Math.round(n * TENTHS) / TENTHS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The name's plate, and the beginning of the parts of the bar it stands on (src/ui/tail-plates.json `names`). */
const NAME_BARS = (tailPlates as unknown as { names: Record<string, string> }).names;
const BAR_HEADS = Object.values(NAME_BARS);
const PART = Object.keys(NAME_BARS)[0]!;
/** By part: its picture's size and its two ends inside its inner rims (src/ui/part-edges.json). */
const EDGES = (edges as unknown as { parts: Record<string, { size: [number, number]; flat_ends?: [number, number] }> }).parts;
/** By plate, then window: the room the carry keeps clear between a name's end and the plate's inner rim, at each end, in the file's units (src/ui/name-plates.json, written in tenths). */
const CLEAR = (clears as unknown as { clear: Record<string, Record<string, number>> }).clear;
/** What two rooms may differ by and be one: a tenth of a unit, the table's own step. */
const CLEAR_SUM = 1 / TENTHS;
/** The lead's ruling of Dec 7, 2026, 4:18 PM MT: "the clear room to the inner rims is given up for this one case and no other". */
const CASES_WITHOUT_CLEAR = 1;

/** The foot of the boss's block as the composer draws it: the lowest foot of what stands in the bar's columns in the upper half of the window. */
function drawnFoot(items: Item[], heightPx: number): number {
  const bar = items.filter((it) => it.kind !== 'text' && BAR_HEADS.some((head) => it.piece?.part.startsWith(head) === true)).sort((a, b) => b.rect.width - a.rect.width)[0];
  if (bar === undefined) throw new Error('no bar is drawn');
  return Math.max(...items.filter((it) => it.rect.x >= bar.rect.x - WHOLE_PX && right(it.rect) <= right(bar.rect) + WHOLE_PX && it.rect.y < heightPx / HALF).map((it) => bottom(it.rect)));
}
/** The one word on the name's plate of a carried file, null where the file lays none. */
function nameOn(file: LayoutFile): LayoutElement | null {
  const at = file.elements.findIndex((el) => el.part !== undefined && NAME_BARS[el.part] !== undefined && el.box !== undefined && el.hidden !== true);
  const plate = file.elements[at]?.box;
  if (plate === undefined) return null;
  const said = file.elements.slice(at + 1).filter((el) => el.box !== undefined && el.hidden !== true && el.size !== undefined && el.text_key !== undefined
    && el.box[0]! + el.box[2]! / HALF >= plate[0]! && el.box[0]! + el.box[2]! / HALF <= plate[0]! + plate[2]! && el.box[1]! + el.box[3]! / HALF >= plate[1]! && el.box[1]! + el.box[3]! / HALF <= plate[1]! + plate[3]!);
  return said.length === 1 ? said[0]! : null;
}

/** How many lines the composer draws the name on its plate on: none where no word stands on the plate. */
function linesOn(items: Item[]): number {
  const plate = items.find((it) => it.kind !== 'text' && it.piece !== undefined && NAME_BARS[it.piece.part] !== undefined);
  const word = plate === undefined ? undefined : items.find((it): it is Word => it.kind === 'text' && holds(plate.rect, it.rect));
  return word === undefined ? 0 : word.told?.length ?? 1;
}

/** The room a name of ONE line keeps clear at each end, in the file's units: from its box's end to the plate's inner rim (src/ui/part-edges.json `flat_ends`, at the plate's height); of more lines, or with no plate, without bound. */
function clearOn(items: Item[]): number {
  const plate = items.find((it) => it.kind !== 'text' && it.piece !== undefined && NAME_BARS[it.piece.part] !== undefined);
  const word = plate === undefined ? undefined : items.find((it): it is Word => it.kind === 'text' && holds(plate.rect, it.rect));
  const part = plate !== undefined && plate.kind !== 'text' ? plate.piece?.part : undefined;
  const edge = part === undefined ? undefined : EDGES[part];
  if (plate === undefined || word === undefined || edge?.flat_ends === undefined || (word.told?.length ?? 1) !== 1) return Number.POSITIVE_INFINITY;
  return (plate.rect.width - (edge.flat_ends[0] + edge.flat_ends[1]) * (plate.rect.height / edge.size[1]) - word.rect.width) / HALF / (word.unit ?? 1);
}

/** A name laid: `name` null is the file's own; `under`, in px, how far the drawn block's foot stands under the strip (over it: less than nothing). */
interface Row { window: string; shape: string; pct: number; kind: string; name: string | null; under: number; lines: number; clear: number }
const rows: Row[] = [];
/** By kind of bar: the shown names of the fights the game sets under it, each with its card's name (what a key that writes words of its own before the name is fed). */
const shownBy = new Map<BarKind, Map<string, string>>();

beforeAll(async () => {
  await ready();
  const data = buildData();
  for (const kind of BAR_KINDS) shownBy.set(kind, new Map());
  for (const land of levels) {
    for (const row of land.levels) {
      for (const fight of data.level(levelId({ land: land.number, level: row.level })).fights) shownBy.get(barKindOf(fight))!.set(fightName(fight, land.number), fight.card);
    }
  }
  for (const window of WINDOWS) {
    const lay = layoutWindow(windowOf(window));
    for (const scale of textScales()) {
      const pct = scale * PCT;
      for (const kind of BAR_KINDS) {
        const file = bossBarFile(lay, pct, kind);
        const strip = stripBottomPx(file, lay, ['row', 'boss']);
        const sample = composed(file);
        rows.push({ window, shape: file.shape, pct, kind, name: null, under: drawnFoot(sample, lay.heightPx) - strip, lines: linesOn(sample), clear: clearOn(sample) });
        const word = nameOn(file);
        const slot = Object.keys(word?.vars ?? {});
        if (word === null || slot.length !== 1) continue;
        // A key that sets words of its own before the name is fed the cards' names; a key that is the name alone, the shown names.
        const own = words(word.text_key!, { [slot[0]!]: '' }) !== '';
        for (const name of [...shownBy.get(kind)!].map(([shown, card]) => (own ? card : shown))) {
          const copy = { ...file, elements: file.elements.map((el) => (el === word ? { ...el, vars: { [slot[0]!]: name } } : el)) } as LayoutFile;
          const items = composed(copy);
          rows.push({ window, shape: file.shape, pct, kind, name: words(word.text_key!, { [slot[0]!]: name }), under: drawnFoot(items, lay.heightPx) - strip, lines: linesOn(items), clear: clearOn(items) });
        }
      }
    }
  }
}, STRIP_MS);

describe('the boss\'s block is drawn inside the top HUD strip the rules read', () => {
  it('with its file\'s own name the block ends no lower than the strip, in every window, at every Text size, under every kind of bar', () => {
    const own = rows.filter((r) => r.name === null);
    expect(own.length).toBe(WINDOWS.length * textScales().length * BAR_KINDS.length);
    expect(own.filter((r) => r.under > WHOLE_PX).map((r) => `${r.window} Text ${r.pct} ${r.kind}: ${px(r.under)} px under the strip`)).toEqual([]);
  }, STRIP_MS);

  it('under every name the game writes on ONE line the block ends no lower than the strip, in every window, at every Text size, under the kind of bar the game shows it under', () => {
    const one = rows.filter((r) => r.name !== null && r.lines === 1);
    expect(one.length).toBeGreaterThan(0);
    const low = one.filter((r) => r.under > WHOLE_PX);
    expect([`${low.length} of ${one.length}`, ...low.slice(0, HALF * HALF * HALF).map((r) => `${r.window} Text ${r.pct} ${r.kind}, ${r.name}: ${px(r.under)} px under the strip`)]).toEqual([`0 of ${one.length}`]);
  }, STRIP_MS);

  // CURED by the lead's ruling of Dec 7, 2026, 4:18 PM MT (it stood marked as failing over the main d84a114e: one name, under a Runner's bar on the upright phone).
  it('under every name the game writes on TWO lines the block ends no lower than the strip', () => {
    const two = rows.filter((r) => r.name !== null && r.lines > 1);
    const low = two.filter((r) => r.under > WHOLE_PX);
    for (const window of WINDOWS) {
      const of = low.filter((r) => r.window === window);
      const names = [...new Set(of.map((r) => r.name!))];
      console.log(`bar-in-strip: ON TWO LINES, ${window}: ${new Set(two.filter((r) => r.window === window).map((r) => r.name)).size} names, ${names.length} of them under the strip under some bar${names.length === 0 ? '' : `: ${names.map((name) => { const mine = of.filter((r) => r.name === name); const far = mine.reduce((a, b) => (b.under > a.under ? b : a)); return `${name} ${px(far.under)} px (${[...new Set(mine.map((r) => r.kind))].join(', ')})`; }).join('; ')}`}`);
    }
    expect(low.length).toBe(0);
  }, STRIP_MS);

  // THE LEAD'S RULING of Dec 7, 2026, 4:18 PM MT: "(a) [...] for that one name under a Runners bar: one plate, one line, nothing else of the block moves, no number of the layout or the strip moves; the clear room to the inner rims is given up for this one case and no other".
  it('of the names the game writes, each under its own kind of bar, ONE stands without the carry\'s clear room to its plate\'s inner rims, in one window under one kind of bar, at every Text size, and its block ends no lower than the strip', () => {
    const named = rows.filter((r) => r.name !== null);
    const lost = named.filter((r) => r.clear < CLEAR[PART]![r.shape]! - CLEAR_SUM);
    console.log(`bar-in-strip: WITHOUT THE CLEAR ROOM: ${lost.length} laid: ${[...new Set(lost.map((r) => `${r.name} under the ${r.kind} bar, ${r.window}, ${px(r.clear)} units clear for ${CLEAR[PART]![r.shape]!}`))].join('; ')}`);
    expect([new Set(lost.map((r) => r.name)).size, new Set(lost.map((r) => `${r.window} ${r.kind}`)).size, lost.length]).toEqual([CASES_WITHOUT_CLEAR, CASES_WITHOUT_CLEAR, CASES_WITHOUT_CLEAR * textScales().length]);
    expect(lost.filter((r) => r.lines !== 1 || r.under > WHOLE_PX || r.clear < -CLEAR_SUM).map((r) => `${r.window} Text ${r.pct} ${r.kind}, ${r.name}: ${r.lines} lines, ${px(r.under)} px under the strip, ${px(r.clear)} units clear`)).toEqual([]);
  }, STRIP_MS);

  it('THE TABLE FROM THE DATA: by window, how many of the names the game writes on the bar put the block under the strip, and the farthest', () => {
    const named = rows.filter((r) => r.name !== null);
    // Which names the game shows under which kind of bar, and that each kind laid its own.
    for (const kind of BAR_KINDS) {
      const of = [...shownBy.get(kind)!.keys()].sort();
      console.log(`bar-in-strip: THE NAMES UNDER THE ${kind} BAR, ${of.length}: ${of.join('; ')}`);
      expect([kind, [...new Set(named.filter((r) => r.kind === kind).map((r) => r.name!))].sort()]).toEqual([kind, of]);
    }
    expect(named.length, 'a row for every window, Text size and name of every kind').toBe(WINDOWS.length * textScales().length * BAR_KINDS.reduce((sum, kind) => sum + shownBy.get(kind)!.size, 0));
    expect(named.filter((r) => r.lines < 1).map((r) => `${r.window} Text ${r.pct} ${r.kind}, ${r.name}`), 'every name laid stands on its plate as a word of one line or more').toEqual([]);
    for (const window of WINDOWS) {
      const of = named.filter((r) => r.window === window);
      const low = of.filter((r) => r.under > WHOLE_PX);
      const far = low.reduce<Row | null>((a, b) => (a === null || b.under > a.under ? b : a), null);
      console.log(`bar-in-strip: ${window}: ${of.length} laid, ${new Set(of.map((r) => r.name)).size} names; under the strip ${low.length} laid, ${new Set(low.map((r) => r.name)).size} names${far === null ? '' : `; the farthest ${px(far.under)} px, ${far.name} under the ${far.kind} bar at Text ${far.pct}; by Text size ${textScales().map((s) => `${s * PCT}: ${new Set(low.filter((r) => r.pct === s * PCT).map((r) => r.name)).size}`).join(', ')}`}`);
    }
    // By window and kind of bar, at each Text size: the file's own name, then the least and the most of every name (under the strip: more than nothing; over it: less).
    for (const window of WINDOWS) {
      console.log(`bar-in-strip: THE FOOT AGAINST THE STRIP, ${window}, px under it (own name; every name least to most): ${BAR_KINDS.map((kind) => `${kind} ${textScales().map((s) => {
        const of = rows.filter((r) => r.window === window && r.kind === kind && r.pct === s * PCT);
        const all = of.filter((r) => r.name !== null).map((r) => r.under);
        return `Text ${s * PCT}: ${px(of.find((r) => r.name === null)!.under)}; ${all.length === 0 ? 'no name' : `${px(Math.min(...all))} to ${px(Math.max(...all))}`}`;
      }).join(' | ')}`).join('; ')}`);
    }
    expect(named.length).toBeGreaterThan(0);
  }, STRIP_MS);
});
