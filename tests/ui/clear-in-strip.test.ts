// `LEVEL CLEAR` UNDER THE BAR OF A LEVEL'S LAST FIGHT, AGAINST THE TOP HUD STRIP THE RULES READ (the keeper's row O1992).
// When the last fight of a level is over the game lays boss_bar/bar_level_clear (src/ui/flow.ts): the name's plate
// on the emptied bar and the plan's `Level clear` (game-plan/GAME-PLAN-text.md l.199) on a pill under it. The
// rules and the camera hold the strip of the kind of bar told last, the last fight's (src/ui/hud-top.ts
// `barKindAhead`: "its number stands through the level's clear: nothing is told at the finish").
// src/ui/hud-top.ts says of it (at `barKindOf`): "under a boss that is no lord its row may end below the strip the
// camera was fitted to; game-plan/SCREENS-run.md l.993 [...] is not kept to its letter at the finish, and that is
// on Brandon's list, not the build's to mend".
// WHAT WAS NOT MEASURED (work/reports/screens_helper_3.md, Dec 7, 2026): "whether the Level-clear pill under a
// name of two lines stands under the strip (no kind of bar of hud-top is that moment; a row for later)". The
// composer lays a name of two lines on a plate one line higher and moves what stands under it down
// (src/ui/strip-words.ts `namePlates`), so such a name could set the pill lower than the carried file has it.
// This file measures it, for the name of every level's last fight, in the four windows at the three Text sizes.
// WHAT IT FOUND (Dec 10, 2026, main 817cc4b7): under a lord the clear stands in his strip; under every other boss
// it hung under the strip, px under the strip of the last fight's kind, the same at the three Text sizes: the
// plain bar 59.5 (computer), 97 (iPad), 34.5 (upright phone), 87 (sideways phone); a stronger form's band 12.5,
// 38, 33 for the three names on two lines and none for the rest, 27; the Twins' 1.5 and 1 on the computer and the
// iPad, none on the phones.
// THE LEAD'S RULING (O1992, Dec 10, 2026, 12:29 PM MT): "under a boss that is no lord, Level clear stands inside
// the strip in the place of the name line; no strip grows and no camera moves; a lords stays as its file says, in
// the caption row under the bar. Why: two letters of the plan met there. SCREENS-run.md l.993 names the arena
// floor among what is never covered; GAME-PLAN-text.md l.199 says where the words are used, a caption under the
// boss bar, and is a proposal of the text plan. The never holds." (Before it, the lead's ruling of Dec 7, 2026,
// 9:56 AM MT: "nothing drawn of the block of a boss may reach under the strip that the rules and the camera hold".)
// WHAT IS HELD: the clear as the boss bar's binder lays it (src/ui/binders/boss_bar.ts `clearOf`): under a lord
// the file's own, in his strip; under every other boss `Level clear` alone on the name's plate, on one line, no
// name and no pill, the block's foot no lower than the strip of the last fight's kind.
// No word and no number of the game is typed: the windows are the config's, the Text sizes the window rule's, the
// kinds and the strip hud-top's own, the names and the levels the data's.
import { describe, expect, it, beforeAll } from 'vitest';
import showcase from '../../config/showcase.json';
import { levels } from '../../src/data/index';
import { buildData, levelId } from '../../src/sim/contract/index';
import * as bossBar from '../../src/ui/binders/boss_bar';
import { fightName } from '../../src/ui/binders/boss_warning';
import type { Item } from '../../src/ui/compose';
import { barKindOf, barMomentFile, bossBarFile, stripBottomPx, type BarKind } from '../../src/ui/hud-top';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import tailPlates from '../../src/ui/tail-plates.json';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, windowOf } from '../app/helpers';
import { bottom, composed, holds, ready, right, WHOLE_PX, type Word } from './warning-walk';

/** The limit of each test here, its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT): carried files are read and composed. */
const CLEAR_MS = 480_000;
const HALF = 2;
const PCT = 100; // per cent: a unit
const TENTHS = 10;
const px = (n: number): number => Math.round(n * TENTHS) / TENTHS;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The moment the game lays when a level's last fight is over (src/ui/flow.ts `LEVEL_CLEAR`). */
const MOMENT = 'bar_level_clear';
/** The name's plate, and the beginning of the parts of the bar it stands on (src/ui/tail-plates.json `names`). */
const NAME_BARS = (tailPlates as unknown as { names: Record<string, string> }).names;
const BAR_HEADS = Object.values(NAME_BARS);
/** The kinds of bar this file asks by name (src/ui/hud-top.ts `BarKind`): a lord's, whose strip the clear's caption stands in, and the plain bar's. */
const LORD: BarKind = 'captioned';
/** The clear's words (game-plan/GAME-PLAN-text.md l.199), by their key. */
const CLEAR_KEY = 'run.boss.stage_clear';
/** The binder's word for the clear of a fight (src/ui/binders/boss_bar.ts `clearOf`), read loosely so that this file is red by its expects and not by its types. */
type ClearOf = (elements: LayoutElement[], lord: boolean) => void;
const clearOf = (bossBar as unknown as { clearOf?: ClearOf }).clearOf;
const plain = (said: string): string => said.replace(/\s+/g, ' ').trim();

/** The foot of the boss's block as the composer draws it: the lowest foot of what stands in the bar's columns in the upper half of the window (tests/ui/bar-in-strip.test.ts, the same reading). */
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
/** The word the composer draws on the name's plate, undefined where it draws none. */
function wordOn(items: Item[]): Word | undefined {
  const plate = items.find((it) => it.kind !== 'text' && it.piece !== undefined && NAME_BARS[it.piece.part] !== undefined);
  return plate === undefined ? undefined : items.find((it): it is Word => it.kind === 'text' && holds(plate.rect, it.rect));
}
/** How many lines the composer draws the plate's word on. */
const linesOn = (items: Item[]): number => wordOn(items)?.told?.length ?? 1;
/** Every word drawn in the boss's block: in the bar's columns, in the upper half of the window (the reading of `drawnFoot`). */
function saidIn(items: Item[], heightPx: number): string[] {
  const bar = items.filter((it) => it.kind !== 'text' && BAR_HEADS.some((head) => it.piece?.part.startsWith(head) === true)).sort((a, b) => b.rect.width - a.rect.width)[0];
  if (bar === undefined) throw new Error('no bar is drawn');
  return items.filter((it): it is Word => it.kind === 'text' && it.rect.x >= bar.rect.x - WHOLE_PX && right(it.rect) <= right(bar.rect) + WHOLE_PX && it.rect.y < heightPx / HALF).map((it) => plain(it.text));
}

/** A clear laid: `name` null is the file's own; `foot`, in px, the drawn block's foot; `under`, in px, how far it stands under the strip of the last fight's kind (over it: less than nothing). */
interface Row { window: string; shape: string; pct: number; kind: BarKind; name: string | null; foot: number; under: number; lines: number; plate: string | null; said: string[] }
const rows: Row[] = [];
/** The shown name of every level's last fight, each with its card's name and the kind of bar the rules were told for it. */
const lastOf = new Map<string, { card: string; kind: BarKind }>();
let levelsRead = 0;

beforeAll(async () => {
  await ready();
  const data = buildData();
  for (const land of levels) {
    for (const row of land.levels) {
      levelsRead += 1;
      for (const fight of data.level(levelId({ land: land.number, level: row.level })).fights) {
        if (fight.last) lastOf.set(fightName(fight, land.number), { card: fight.card, kind: barKindOf(fight) });
      }
    }
  }
  const kinds = [...new Set([...lastOf.values()].map((l) => l.kind))];
  for (const window of WINDOWS) {
    const lay = layoutWindow(windowOf(window));
    for (const scale of textScales()) {
      const pct = scale * PCT;
      const file = barMomentFile(lay, pct, MOMENT);
      const strip = new Map(kinds.map((kind) => [kind, stripBottomPx(bossBarFile(lay, pct, kind), lay, ['row', 'boss'])]));
      const sample = composed(file);
      for (const kind of kinds) rows.push({ window, shape: file.shape, pct, kind, name: null, foot: drawnFoot(sample, lay.heightPx), under: drawnFoot(sample, lay.heightPx) - strip.get(kind)!, lines: linesOn(sample), plate: wordOn(sample)?.text ?? null, said: saidIn(sample, lay.heightPx) });
      const word = nameOn(file);
      const slot = Object.keys(word?.vars ?? {});
      if (word === null || slot.length !== 1) throw new Error(`${window} Text ${pct}: the clear's file lays no one name on a plate`);
      // A key that sets words of its own before the name is fed the cards' names; a key that is the name alone, the shown names.
      const own = words(word.text_key!, { [slot[0]!]: '' }) !== '';
      for (const [shown, last] of lastOf) {
        const fed = own ? last.card : shown;
        // The carried file with the fight's name, then the clear as the binder lays it for that fight.
        const elements = structuredClone(file.elements.map((el) => (el === word ? { ...el, vars: { [slot[0]!]: fed } } : el)));
        clearOf?.(elements, last.kind === LORD);
        const items = composed({ ...file, elements } as LayoutFile);
        rows.push({ window, shape: file.shape, pct, kind: last.kind, name: shown, foot: drawnFoot(items, lay.heightPx), under: drawnFoot(items, lay.heightPx) - strip.get(last.kind)!, lines: linesOn(items), plate: wordOn(items)?.text ?? null, said: saidIn(items, lay.heightPx) });
      }
    }
  }
}, CLEAR_MS);

describe('`Level clear` under the bar of a level\'s last fight, against the top HUD strip the rules read', () => {
  it('every level of the data has one last fight, and the clear is laid under each one\'s shown name in every window at every Text size', () => {
    expect(lastOf.size).toBeGreaterThan(0);
    expect(lastOf.size).toBeLessThanOrEqual(levelsRead);
    expect(rows.filter((r) => r.name !== null).length).toBe(lastOf.size * WINDOWS.length * textScales().length);
    console.log(`clear-in-strip: ${levelsRead} levels, ${lastOf.size} names of a last fight, by kind of bar: ${[...new Set([...lastOf.values()].map((l) => l.kind))].map((kind) => `${kind} ${[...lastOf.values()].filter((l) => l.kind === kind).length}`).join(', ')}`);
  }, CLEAR_MS);

  it('THE TABLE: by window, the clear\'s foot against the strip of the last fight\'s kind of bar, with the file\'s own name and with every name of a last fight, and the names on two lines', () => {
    for (const window of WINDOWS) {
      const of = rows.filter((r) => r.window === window);
      const named = of.filter((r) => r.name !== null);
      const two = [...new Set(named.filter((r) => r.lines > 1).map((r) => r.name!))];
      for (const kind of new Set(of.map((r) => r.kind))) {
        console.log(`clear-in-strip: ${window} ${kind}, px under the strip (own name; every name least to most): ${textScales().map((s) => {
          const at = of.filter((r) => r.kind === kind && r.pct === s * PCT);
          const all = at.filter((r) => r.name !== null).map((r) => r.under);
          return `Text ${s * PCT}: ${px(at.find((r) => r.name === null)!.under)}; ${all.length === 0 ? 'no name' : `${px(Math.min(...all))} to ${px(Math.max(...all))}`}`;
        }).join(' | ')}`);
      }
      console.log(`clear-in-strip: ${window}: ON TWO LINES ${two.length} names${two.length === 0 ? '' : `: ${two.map((name) => { const mine = named.filter((r) => r.name === name && r.lines > 1); const far = mine.reduce((a, b) => (b.under > a.under ? b : a)); return `${name} (${mine.map((r) => r.pct).join(', ')}; the farthest ${px(far.under)} px under the ${far.kind} strip at Text ${far.pct})`; }).join('; ')}`}`);
    }
    expect(rows.length).toBeGreaterThan(0);
  }, CLEAR_MS);

  it('under a lord the clear\'s block ends no lower than his strip, under every lord\'s name, in every window at every Text size', () => {
    const lords = rows.filter((r) => r.kind === LORD);
    expect(new Set(lords.filter((r) => r.name !== null).map((r) => r.name)).size).toBeGreaterThan(0);
    const low = lords.filter((r) => r.under > WHOLE_PX);
    expect([low.length, ...low.slice(0, HALF * HALF * HALF).map((r) => `${r.window} Text ${r.pct}, ${r.name ?? 'the file\'s own name'}: ${px(r.under)} px under the strip`)]).toEqual([0]);
  }, CLEAR_MS);

  it('a lord\'s clear is the file\'s own: the binder\'s word moves no element of it, his name stands on the plate and `Level clear` under the bar', () => {
    expect(typeof clearOf, 'the boss bar\'s binder names its word for the clear (src/ui/binders/boss_bar.ts `clearOf`)').toBe('function');
    let seen = 0;
    for (const window of WINDOWS) {
      const lay = layoutWindow(windowOf(window));
      for (const scale of textScales()) {
        const file = barMomentFile(lay, scale * PCT, MOMENT);
        const elements = structuredClone(file.elements);
        clearOf?.(elements, true);
        expect(elements, `${window} Text ${scale * PCT}`).toEqual(file.elements);
        seen += 1;
      }
    }
    expect(seen).toBe(WINDOWS.length * textScales().length);
    const lords = rows.filter((r) => r.kind === LORD && r.name !== null);
    const lost = lords.filter((r) => r.plate === null || plain(r.plate) !== plain(r.name!) || r.said.filter((said) => said === plain(words(CLEAR_KEY))).length !== 1);
    expect([lost.length, ...lost.slice(0, HALF * HALF * HALF).map((r) => `${r.window} Text ${r.pct}, ${r.name}: on the plate "${r.plate}", in the block ${JSON.stringify(r.said)}`)]).toEqual([0]);
  }, CLEAR_MS);

  // THE LEAD'S RULING of Dec 10, 2026, 12:29 PM MT (O1992; over this file). Until it this clause stood as an
  // expected fail with the figures over this file; the mark went out with the cure.
  it('under a boss that is no lord the clear\'s block ends no lower than the strip the rules and the camera hold, under every such last fight, in every window at every Text size', () => {
    const others = rows.filter((r) => r.name !== null && r.kind !== LORD);
    expect(new Set(others.map((r) => r.name)).size).toBeGreaterThan(0);
    const low = others.filter((r) => r.under > WHOLE_PX);
    for (const window of WINDOWS) {
      const of = others.filter((r) => r.window === window);
      const worst = of.reduce<Row | null>((a, b) => (a === null || b.under > a.under ? b : a), null);
      console.log(`clear-in-strip: NO LORD, ${window}: ${of.filter((r) => r.under > WHOLE_PX).length} of ${of.length} laid end under their strip; the nearest to its strip's foot ${worst === null ? 'none' : `${px(worst.under)} px (under it: more than nothing), ${worst.name} in the ${worst.kind} strip at Text ${worst.pct}`}`);
    }
    expect([low.length, ...low.slice(0, HALF * HALF * HALF).map((r) => `${r.window} Text ${r.pct} ${r.kind}, ${r.name}: ${px(r.under)} px under the strip`)]).toEqual([0]);
  }, CLEAR_MS);

  it('under a boss that is no lord `Level clear` stands alone on the name\'s plate, on one line: no name of the fight and no second `Level clear` is drawn in the block', () => {
    const clear = plain(words(CLEAR_KEY));
    expect(clear).not.toBe('');
    const others = rows.filter((r) => r.name !== null && r.kind !== LORD);
    const lost = others.filter((r) => r.plate === null || plain(r.plate) !== clear || r.lines !== 1 || r.said.filter((said) => said === clear).length !== 1 || r.said.includes(plain(r.name!)));
    expect([lost.length, ...lost.slice(0, HALF * HALF * HALF).map((r) => `${r.window} Text ${r.pct} ${r.kind}, ${r.name}: on the plate "${r.plate}" on ${r.lines} lines, in the block ${JSON.stringify(r.said)}`)]).toEqual([0]);
  }, CLEAR_MS);
});
