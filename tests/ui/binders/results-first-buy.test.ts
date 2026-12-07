// The hint of the first defeat (the lead's row of Dec 6, 2026, 12:56 PM MT, found by the data builder on main
// 7e5612b0: "THE FIRST DEFEAT HINT IS HIDDEN ALWAYS"; his word of 1:02 PM MT: "the hint is carried into
// defeat_boss_ring too, under the plate of UPGRADES as in defeat_standard ... THE NAME IN THE LINE IS IN MIXED
// CASE"; his yes of 1:23 PM MT to the ring's three buttons laid as defeat_standard lays them, the list ending
// that much higher).
// THE PLAN: game-plan/GAME-PLAN-text.md l.326 (`run.defeat.first_buy_hint`, "First defeat only, on its own line
// beside UPGRADES and outside the plate of the button, LR318; the build names a rank or a starter the wallet
// really covers"), l.79 (the blank `{upgrade}` stands inside a sentence, in mixed case); game-plan/SCREENS-run.md
// l.1358 ("accompanied on a player's first defeat on Borderland Keep level 1 at or after the first boss time by
// `Your gold can buy MIGHT.` per `LR58`"); LEAD-RULINGS.md LR58, LR318 (LR489: under the plate, outside it,
// centred on the plate).
// THE FAULT: the binder hid the line on every defeat (its line of Dec 3: no shop in Phase 1), while UPGRADES is
// live; and the files of a defeat inside a ring hold no line at all, where a first defeat at or after the first
// boss time will often fall.
// Held here, on the binder as the page calls it:
//   on a first defeat on the first level of the first land, the wave clock at or after the level's first boss
//   time, with a wallet that covers a thing, the line shows and names the FIRST thing the fact lists (the fact
//   is the apps builder's, `firstBuy { firstDefeat, covers }`, in the order Upgrades lists them): a kind of
//   upgrade by its own name in mixed case, a starter by its shown name; its words stand in its box;
//   in every other case it is hidden: no fact, not the first defeat, another level, another land, a tick before
//   the first boss time, a wallet that covers nothing, a Victory;
//   on the sideways phone at a larger Text size the ring keeps its own buttons (the lead's yes of 2:14 PM MT):
//   each in its own place across and of its own size, all higher by the height of the line, which stands in one
//   line of words about the middle of the plate of UPGRADES, its foot where the buttons' foot stood; the
//   buttons rise by less than the form's laying asks, and a line of the gold stands whole in a window at rest;
//   in every other ring's file with its form at hand the line stands once, shown, of the form's style, size and lines, in
//   the form's box; the three buttons stand in the form's boxes at the form's sizes, their foot and the line's
//   where the ring's own buttons had theirs; the line stands under the plate of UPGRADES, of its width, outside
//   it, and meets nothing; nothing that stood over the buttons meets them, and every window that scrolls over
//   them still holds a row's worth of room and cuts no words through at rest (the damage's own window rests by
//   its own rule), with the build of the ride and with one of as many weapons as the
//   file has rows; with the line not shown, or no form at hand, the ring's file is
//   bound as it was;
//   a ride on the first level holds no loan, so no weapon is revealed on it and the moment of a weapon revealed
//   never meets the line (src/ui/flow.ts, runScreen; src/app/core.ts, revealLoan).
// No number of the game and no name of a thing is typed: the level, the boss time, the kinds and the starters
// are read from the data.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import { makeCore, WINDOW_NAMES } from '../../app/helpers';
import { buyableStarterNames, firstBuyFills, firstBuyHintKey, UPGRADE_BLANK } from '../../data/first-buy-fills';
import { bossTimesS, levels, nameInSentence, weapons } from '../../../src/data/index';
import settings from '../../../src/data/settings.json';
import text from '../../../src/data/text.json';
import { loanAt } from '../../../src/sim/cards/index';
import { levelId } from '../../../src/sim/contract/data';
import type { State } from '../../../src/sim/contract/index';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { each, kids } from '../../../src/ui/bind';
import { bind as bindResults } from '../../../src/ui/binders/results';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { needOf, over, panesOf, widestPiece, widths } from '../../../src/ui/own-words';
import { nameOf, words } from '../../../src/ui/words';
import { carried, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

const DEFEAT = 'defeat';
const VICTORY = 'victory';
/** The moments of a defeat (src/ui/flow.ts, runScreen): outside a ring, the form; inside one. */
const FORM = 'defeat_standard';
const RING = 'defeat_boss_ring';
const HINT = firstBuyHintKey();
const UPGRADES = 'run.result.upgrades';
const BUTTONS = ['run.result.retry', UPGRADES, 'run.result.main_menu'] as const;
const KIND_KEY = /^menu\.upgrades\.(up_([a-z_]+))$/;
const END = ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn'];
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const NEAR = 1e-6;
const HALVES = 2;
const ONE_LINE = 1;
/** A line of the gold in the results' list, by its key. */
const GOLD_LINE = 'run.result.gold_kept';
/** The ring's files that keep their own buttons (the lead's yes of Dec 6, 2026, 2:14 PM MT): the sideways phone at a larger Text size. */
const SIDEWAYS = 'sideways_phone';
const keepsItsOwn = (c: Carried): boolean => c.family === SIDEWAYS && c.size !== '';
/** Whether the thing of a window that says `key` stands whole in the window at rest. */
function wholeIn(pane: LayoutElement, key: string): boolean {
  const walk = (list: LayoutElement[], top: number): boolean => list.some((k) => {
    if (k.box === undefined || k.hidden === true) return false;
    const from = top + k.box[Y]!;
    return (k.text_key === key && from >= -NEAR && from + k.box[H]! <= pane.box![H]! + NEAR) || walk(kids(k), from);
  });
  return walk(kids(pane), Number(false));
}
/** A row of Damage by weapon, by the composed files' own name of it. */
const ROW = /^damage row [^,]*$/;
/** The composed files' own name of the window of the damage's rows. */
const ROWS_WINDOW = 'damage rows list';

type FirstBuy = { firstDefeat: boolean; covers: readonly string[] };
type Ui = RunUi & { firstBuy?: FirstBuy };

/** The kinds of upgrade by their ids, as the data's own keys name them, each with its text key. */
const KINDS: [string, string][] = Object.keys((text as unknown as { strings: Record<string, string> }).strings)
  .flatMap((key): [string, string][] => { const m = KIND_KEY.exec(key); return m !== null && Object.hasOwn(settings, m[1]!) ? [[m[2]!, key]] : []; });
/** The starters gold buys, by their ids. */
const STARTERS = Object.keys(weapons).filter((id) => buyableStarterNames().includes(nameOf(id)));
/** The first land and its first level, and the level after it, of the data. */
const FIRST = { land: levels[0]!.number, level: levels[0]!.levels[0]!.level };
const SECOND = { land: FIRST.land, level: levels[0]!.levels[1]!.level };
const OTHER_LAND = { land: levels[1]!.number, level: levels[1]!.levels[0]!.level };
/** The first boss time of a level, on the wave clock, in ticks. */
const bossAt = (level: number): number => ticksOf(bossTimesS(level)[0]!);

/** A ride ended by End the run, laid as a first defeat on the first level at the first boss time. */
function fallen(): { state: State; ui: Ui } {
  const core = makeCore(WINDOW_NAMES[0]!);
  core.act('menu.title.ride');
  core.step();
  for (const id of END) { core.act(id); core.step(); }
  const state = structuredClone(core.state()!);
  expect(state.run.end).not.toBeNull();
  state.meta.level = { ...FIRST };
  state.clock.wave = bossAt(FIRST.level);
  return { state, ui: { ...core.ui() } };
}

const byKey = (elements: LayoutElement[], key: string): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === key);
const shown = (elements: LayoutElement[]): LayoutElement[] => byKey(elements, HINT).filter((el) => el.hidden !== true);
const footOf = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
const meets = (a: number[], b: number[]): boolean => a[X]! < b[X]! + b[W]! - NEAR && b[X]! < a[X]! + a[W]! - NEAR && a[Y]! < b[Y]! + b[H]! - NEAR && b[Y]! < a[Y]! + a[H]! - NEAR;
const filesOf = (moment: string): Carried[] => carried(DEFEAT).filter((c) => c.moment === moment);
const formOf = (c: Carried): LayoutFile | null => carried(DEFEAT).find((f) => f.moment === FORM && f.family === c.family && f.size === c.size)?.file ?? null;
/** A file bound as the page binds it: with the form of its family and Text size at hand, or with none. */
function boundAs(screen: string, c: Carried, state: State, ui: Ui, withForm = true): LayoutElement[] {
  const elements = structuredClone(c.file.elements);
  const form = formOf(c);
  bindResults(elements, { screen, state, ui, file: { ...c.file, elements }, ...(withForm ? { sibling: (moment: string) => (moment === FORM ? form : null) } : {}) });
  return elements;
}
const told = (covers: readonly string[], firstDefeat = true): FirstBuy => ({ firstDefeat, covers });

describe('The hint of the first defeat', () => {
  beforeAll(async () => { await widths(); });

  it('the data holds kinds of upgrade and starters to buy, and their names in a sentence are the fills the data builder measured', () => {
    expect(KINDS.length).toBeGreaterThan(1);
    expect(STARTERS.length).toBeGreaterThan(1);
    const fills = firstBuyFills().map(nameInSentence).sort();
    expect([...KINDS.map(([, key]) => nameInSentence(words(key))), ...STARTERS.map(nameOf)].sort()).toEqual(fills);
  });

  it('on a first defeat on the first level at the first boss time the line names the first thing the wallet covers, and its words stand in its box', () => {
    const { state, ui } = fallen();
    const files = filesOf(FORM);
    expect(files.length).toBeGreaterThan(0);
    const names: [string, string][] = [...KINDS.map(([id, key]): [string, string] => [id, nameInSentence(words(key))]), ...STARTERS.map((id): [string, string] => [id, nameOf(id)])];
    for (const c of files) for (const [i, [id, name]] of names.entries()) {
      // The thing named is the first of the list, whatever follows it.
      const covers = [id, ...names.slice(i + 1).map(([other]) => other)];
      const elements = boundAs(DEFEAT, c, state, { ...ui, firstBuy: told(covers) });
      const lines = shown(elements);
      expect(lines.length, `${c.name}, ${id}`).toBe(1);
      const line = lines[0]!;
      expect(line.vars, `${c.name}, ${id}`).toEqual({ [UPGRADE_BLANK]: name });
      const need = needOf(line, c.file);
      expect(need, `${c.name}, ${id}`).not.toBeNull();
      expect(need!.height, `${c.name}, ${id}: the line's height`).toBeLessThanOrEqual(line.box![H]! + NEAR);
      expect(over(widestPiece(line, c.file)!, line.box![W]!), `${c.name}, ${id}: a word wider than the box`).toBe(false);
    }
  }, G2_READS_FILES_MS);

  it('in every other case the line is hidden', () => {
    const { state, ui } = fallen();
    const covers = [KINDS[0]![0]];
    const cases: [string, State, Ui][] = [
      ['no fact', state, ui],
      ['not the first defeat', state, { ...ui, firstBuy: told(covers, false) }],
      ['a wallet that covers nothing', state, { ...ui, firstBuy: told([]) }],
      ['a thing the data does not hold', state, { ...ui, firstBuy: told([HINT]) }],
      ['the level after the first', { ...state, meta: { ...state.meta, level: { ...SECOND } }, clock: { ...state.clock, wave: bossAt(SECOND.level) } }, { ...ui, firstBuy: told(covers) }],
      ['the first level of another land', { ...state, meta: { ...state.meta, level: { ...OTHER_LAND } } }, { ...ui, firstBuy: told(covers) }],
      ['a tick before the first boss time', { ...state, clock: { ...state.clock, wave: bossAt(FIRST.level) - Number(true) } }, { ...ui, firstBuy: told(covers) }],
    ];
    for (const c of [...filesOf(FORM), ...filesOf(RING)]) for (const [what, s, u] of cases) expect(shown(boundAs(DEFEAT, c, s, u)).length, `${c.name}: ${what}`).toBe(0);
    // A Victory holds no line and is given none.
    const won = { ...state, run: { ...state.run, end: { ...state.run.end!, route: 'clear' as const } } };
    for (const c of carried(VICTORY)) expect(byKey(boundAs(VICTORY, c, won, { ...ui, firstBuy: told(covers) }), HINT).length, c.name).toBe(0);
  }, G2_READS_FILES_MS);

  it('a tick after the first boss time shows it as the tick of it does', () => {
    const { state, ui } = fallen();
    const later = { ...state, clock: { ...state.clock, wave: bossAt(FIRST.level) + Number(true) } };
    for (const c of filesOf(FORM)) expect(shown(boundAs(DEFEAT, c, later, { ...ui, firstBuy: told([KINDS[0]![0]]) })).length, c.name).toBe(1);
  });

  it('inside a ring the line stands under UPGRADES as the form lays it, the three buttons as the form lays them, and nothing meets them', () => {
    const { state, ui } = fallen();
    const files = filesOf(RING);
    expect(files.length).toBeGreaterThan(0);
    const slot = state.build.weapons[0]!;
    for (const c of files) for (const [n, id] of [KINDS[0]![0], STARTERS[0]!].entries()) {
      // The build of the ride as it ended, and one of as many weapons as the file has rows (each its own damage, the test's own count).
      if (n > 0) {
        const ids = Object.keys(weapons).sort().slice(0, [...each(c.file.elements)].filter((el) => ROW.test(el.name) && kids(el).length > 0).length);
        expect(ids.length, c.name).toBeGreaterThan(1);
        state.stats.damageByWeapon = Object.fromEntries(ids.map((w, i) => [w, ids.length - i]));
        state.build.weapons = ids.map((w) => ({ ...structuredClone(slot), item: w }));
      }
      const form = formOf(c)!;
      expect(form, c.name).not.toBeNull();
      expect(byKey(c.file.elements, HINT).length, `${c.name}: the ring's file holds no line of its own`).toBe(0);
      const elements = boundAs(DEFEAT, c, state, { ...ui, firstBuy: told([id]) });
      const lines = byKey(elements, HINT);
      expect(lines.length, c.name).toBe(1);
      const line = lines[0]!;
      expect(line.hidden, c.name).not.toBe(true);
      const formLine = byKey(form.elements, HINT)[0]!;
      const one = (list: LayoutElement[], key: string): LayoutElement => { const all = byKey(list, key); expect(all.length, `${c.name}: ${key}`).toBe(1); return all[0]!; };
      const was = BUTTONS.map((key) => one(c.file.elements, key));
      const like = BUTTONS.map((key) => one(form.elements, key));
      const now = BUTTONS.map((key) => one(elements, key));
      const plate = now[BUTTONS.indexOf(UPGRADES)]!;
      const down = Math.max(...was.map(footOf)) - Math.max(footOf(formLine), ...like.map(footOf));
      if (keepsItsOwn(c)) {
        // The lead's yes of Dec 6, 2026, 2:14 PM MT: "the sideways phone at Text 125 and 150 in a ring keeps
        // its own buttons and the line stands under its own UPGRADES". The ring's own three, each in its own
        // place across, of its own size, all higher by one height: the height of the line, which stands in ONE
        // line of words, its foot where the buttons' foot stood, about the middle of the plate of UPGRADES.
        const up = was[0]!.box![Y]! - now[0]!.box![Y]!;
        expect(up, `${c.name}: the buttons rise`).toBeGreaterThan(NEAR);
        now.forEach((button, i) => {
          const own = was[i]!.box!;
          expect(button.box, `${c.name}: ${BUTTONS[i]!}`).toEqual([own[X]!, own[Y]! - up, own[W]!, own[H]!]);
          expect(button.size, `${c.name}: ${BUTTONS[i]!}`).toBe(was[i]!.size);
          expect(button.hidden, `${c.name}: ${BUTTONS[i]!}`).not.toBe(true);
        });
        expect([line.style, line.size, line.valign, line.align, line.scales], c.name).toEqual([formLine.style, formLine.size, formLine.valign, formLine.align, formLine.scales]);
        expect(line.lines, `${c.name}: the line's lines`).toBe(ONE_LINE);
        expect(Math.abs(line.box![H]! - up), `${c.name}: the buttons rise by the line's height`).toBeLessThan(NEAR);
        expect(Math.abs(footOf(line) - Math.max(...was.map(footOf))), `${c.name}: the line's foot`).toBeLessThan(NEAR);
        expect(Math.abs(line.box![X]! + line.box![W]! / HALVES - plate.box![X]! - plate.box![W]! / HALVES), `${c.name}: about the plate's middle`).toBeLessThan(NEAR);
        expect(line.box![X]!, c.name).toBeGreaterThanOrEqual(Math.min(...now.map((b) => b.box![X]!)) - NEAR);
        expect(line.box![X]! + line.box![W]!, c.name).toBeLessThanOrEqual(Math.max(...now.map((b) => b.box![X]! + b.box![W]!)) + NEAR);
        // It takes less of the page than the form's laying would: the buttons rise by less.
        expect(up, `${c.name}: less than the form's`).toBeLessThan(was[0]!.box![Y]! - like[0]!.box![Y]! - down);
        // The list over the buttons shows more than its heads at rest: a line of the gold stands whole in a window.
        const whole = panesOf(elements).some((pane) => pane.box !== undefined && [...each(kids(pane))].some((el) => el.text_key === GOLD_LINE) && wholeIn(pane, GOLD_LINE));
        expect(whole, `${c.name}: a line of the gold whole at rest`).toBe(true);
        // Every fill of the line stands in its one line (the data builder's fit is of the form's box, which this is not).
        for (const other of [...KINDS.map(([kind]) => kind), ...STARTERS]) {
          const named = byKey(boundAs(DEFEAT, c, state, { ...ui, firstBuy: told([other]) }), HINT)[0]!;
          expect(named.box, `${c.name}, ${other}`).toEqual(line.box);
          expect(needOf(named, c.file)!.height, `${c.name}, ${other}: one line`).toBeLessThanOrEqual(named.box![H]! + NEAR);
          expect(over(widestPiece(named, c.file)!, named.box![W]!), `${c.name}, ${other}`).toBe(false);
        }
      } else {
        // The group's foot stays where the ring's own buttons had theirs.
        const moved = (box: number[]): number[] => [box[X]!, box[Y]! + down, box[W]!, box[H]!];
        expect(line.box, `${c.name}: the line's box`).toEqual(moved(formLine.box!));
        expect([line.style, line.size, line.lines, line.valign, line.align, line.scales], c.name).toEqual([formLine.style, formLine.size, formLine.lines, formLine.valign, formLine.align, formLine.scales]);
        now.forEach((button, i) => {
          expect(button.box, `${c.name}: ${BUTTONS[i]!}`).toEqual(moved(like[i]!.box!));
          expect(button.size, `${c.name}: ${BUTTONS[i]!}`).toBe(like[i]!.size);
          expect(button.hidden, `${c.name}: ${BUTTONS[i]!}`).not.toBe(true);
        });
        // Of the plate's width.
        expect([line.box![X], line.box![W]], c.name).toEqual([plate.box![X], plate.box![W]]);
      }
      // Under the plate, outside it.
      expect(line.box![Y]!, c.name).toBeGreaterThanOrEqual(footOf(plate) - NEAR);
      // The words of the line stand in it.
      const need = needOf(line, c.file);
      expect(need!.height, `${c.name}: the line's height`).toBeLessThanOrEqual(line.box![H]! + NEAR);
      expect(over(widestPiece(line, c.file)!, line.box![W]!), c.name).toBe(false);
      // The line and the buttons meet one another nowhere, and stand inside whatever held the ring's buttons.
      const group = [...now, line];
      for (const a of group) for (const b of group) if (a !== b) expect(meets(a.box!, b.box!), `${c.name}: ${a.name} meets ${b.name}`).toBe(false);
      // What stood over the ring's buttons (its foot at or over their top) stands over the new ones.
      const top = Math.min(...now.map((b) => b.box![Y]!));
      const wasTop = Math.min(...was.map((b) => b.box![Y]!));
      expect(top, c.name).toBeLessThanOrEqual(wasTop + NEAR);
      const over0 = new Set(c.file.elements.filter((el) => el.box !== undefined && !BUTTONS.includes(el.text_key as never) && footOf(el) <= wasTop + NEAR).map((el) => el.name));
      expect(over0.size, c.name).toBeGreaterThan(0);
      for (const el of elements) {
        if (el.box === undefined || el.hidden === true || !over0.has(el.name)) continue;
        expect(footOf(el), `${c.name}: ${el.name} ends under the buttons' top`).toBeLessThanOrEqual(top + NEAR);
        // What the file kept inside a box stays inside it.
        for (const k of kids(el)) if (k.box !== undefined && k.hidden !== true && el.clip === undefined) expect(k.box[Y]! + k.box[H]!, `${c.name}: ${k.name} in ${el.name}`).toBeLessThanOrEqual(el.box[H]! + NEAR);
      }
      // No two things that stood apart over the buttons meet now.
      const apart = c.file.elements.filter((el) => el.box !== undefined && over0.has(el.name));
      for (const a of apart) for (const b of apart) {
        if (a === b || meets(a.box!, b.box!)) continue;
        const [na, nb] = [elements.find((el) => el.name === a.name), elements.find((el) => el.name === b.name)];
        if (na?.box === undefined || nb?.box === undefined || na.hidden === true || nb.hidden === true) continue;
        expect(meets(na.box, nb.box), `${c.name}: ${a.name} meets ${b.name}`).toBe(false);
      }
      // No window but the damage's own (whose rows rest by their own rule, layRing) cuts a thing through its words at rest.
      for (const pane of panesOf(elements)) {
        if (pane.box === undefined || pane.hidden === true || pane.name === ROWS_WINDOW) continue;
        const walk = (list: LayoutElement[], top: number): void => {
          for (const k of list) {
            if (k.box === undefined || k.hidden === true) continue;
            const [from, to] = [top + k.box[Y]!, top + k.box[Y]! + k.box[H]!];
            if (k.text_key !== undefined || k.text !== undefined || k.name_id !== undefined) expect(from < pane.box![H]! - NEAR && to > pane.box![H]! + NEAR, `${c.name}, ${n}: the foot of ${pane.name} cuts ${k.name}`).toBe(false);
            walk(kids(k), from);
          }
        };
        walk(kids(pane), Number(false));
      }
      // A window that scrolls still holds the room of its first row.
      for (const pane of panesOf(elements)) {
        if (pane.box === undefined || pane.hidden === true) continue;
        const rows = kids(pane).flatMap((k) => (kids(k).length > 0 ? kids(k).map((r) => ({ top: k.box![Y]! + (r.box?.[Y] ?? 0), high: r.box?.[H] ?? 0 })) : [{ top: k.box?.[Y] ?? 0, high: k.box?.[H] ?? 0 }])).filter((r) => r.high > 0).sort((a, b) => a.top - b.top);
        if (rows.length > 0) expect(pane.box[H]!, `${c.name}: ${pane.name} holds its first row`).toBeGreaterThanOrEqual(rows[0]!.top + rows[0]!.high - NEAR);
      }
    }
  }, G2_READS_FILES_MS);

  it('inside a ring, the damage\'s window the hint made shorter rests on whole rows, at its start and at its end, and a row that grew keeps its words together', () => {
    // The lead's yes of Dec 6, 2026, 2:41 PM MT ("by my rule of 8:50 AM (what scrolls rests on whole rows): the
    // window of the damage rests on whole rows where the hint made it shorter"); his row (2) of 8:51 AM MT: "NO
    // ROW CUT THROUGH ITS WORDS at rest ... what scrolls rests on whole rows at its start and its end".
    const { state, ui } = fallen();
    const slot = state.build.weapons[0]!;
    const paneOf = (elements: LayoutElement[]): LayoutElement | undefined => panesOf(elements).find((pane) => pane.name === ROWS_WINDOW && pane.box !== undefined && pane.hidden !== true);
    /** The rows of a window and everything drawn in it, each by its top and foot from the window's top. */
    const laidIn = (pane: LayoutElement): { rows: { name: string; top: number; foot: number; el: LayoutElement }[]; foot: number } => {
      const rows: { name: string; top: number; foot: number; el: LayoutElement }[] = [];
      let foot = Number(false);
      const walk = (list: LayoutElement[], top: number): void => {
        for (const k of list) {
          if (k.box === undefined || k.hidden === true) continue;
          const from = top + k.box[Y]!;
          foot = Math.max(foot, from + k.box[H]!);
          if (ROW.test(k.name) && kids(k).length > 0) rows.push({ name: k.name, top: from, foot: from + k.box[H]!, el: k });
          walk(kids(k), from);
        }
      };
      walk(kids(pane), Number(false));
      return { rows, foot };
    };
    /**
     * How the words of a row stand in it: the room between each two that stand under one another, and the air
     * over the first and under the last. A row that grew to bring the window's foot to a whole row keeps its
     * words together: the name and the figures under it are not drawn apart.
     */
    const wordsIn = (row: LayoutElement): { gaps: number[]; over: number; under: number } => {
      const said = kids(row).filter((k) => k.box !== undefined && k.hidden !== true && (k.text_key !== undefined || k.text !== undefined || k.name_id !== undefined)).sort((a, b) => a.box![Y]! - b.box![Y]!);
      const gaps: number[] = [];
      for (const [i, k] of said.entries()) { const next = said.slice(i + 1).find((o) => o.box![Y]! >= footOf(k) - NEAR); if (next !== undefined) gaps.push(next.box![Y]! - footOf(k)); }
      return { gaps, over: Math.min(...said.map((k) => k.box![Y]!)), under: row.box![H]! - Math.max(...said.map(footOf)) };
    };
    /** How far a row's words may stand from its middle: the files' own rows differ by half a unit each way, and a rest's odd half goes one way. */
    const OFF_MIDDLE = (Number(true) + HALVES) / HALVES;
    const faults: string[] = [];
    const held: string[] = [];
    for (const c of filesOf(RING)) {
      const most = [...each(c.file.elements)].filter((el) => ROW.test(el.name) && kids(el).length > 0).length;
      // Every build from one weapon to as many as the file has rows (each its own damage, the test's own count).
      for (let count = Number(true); count <= most; count++) {
        const ids = Object.keys(weapons).sort().slice(0, count);
        state.stats.damageByWeapon = Object.fromEntries(ids.map((w, i) => [w, ids.length - i]));
        state.build.weapons = ids.map((w) => ({ ...structuredClone(slot), item: w }));
        const plain = paneOf(boundAs(DEFEAT, c, state, ui));
        const pane = paneOf(boundAs(DEFEAT, c, state, { ...ui, firstBuy: told([KINDS[0]![0]]) }));
        // The hint made it shorter: the window is lower than the same build's with no line, or stands where none stood.
        if (pane === undefined || (plain !== undefined && plain.box![H]! <= pane.box![H]! + NEAR)) continue;
        const room = pane.box![H]!;
        const { rows, foot } = laidIn(pane);
        held.push(`${c.name} x${String(count)}`);
        for (const row of rows) if (row.top < room - NEAR && row.foot > room + NEAR) faults.push(`${c.name}, ${String(count)} weapons, AT ITS START: the foot of the window (${String(room)}) cuts ${row.name} (${String(row.top)} to ${String(row.foot)})`);
        // The words of every row stand as they stand in the list's last row, which no rest grows: as near one
        // another, and what a row grew by shared over and under them (OFF_MIDDLE).
        const last = rows.length > Number(true) ? wordsIn(rows[rows.length - Number(true)]!.el) : null;
        if (last !== null) for (const row of rows) {
          const now = wordsIn(row.el);
          if (now.gaps.length !== last.gaps.length || now.gaps.some((gap, i) => Math.abs(gap - last.gaps[i]!) > NEAR)) faults.push(`${c.name}, ${String(count)} weapons, DRAWN APART: the words of ${row.name} at ${String(row.top)} stand ${now.gaps.join(' ')} from one another, those of the last row ${last.gaps.join(' ')}`);
          if (Math.abs((now.over - last.over) - (now.under - last.under)) > OFF_MIDDLE + NEAR) faults.push(`${c.name}, ${String(count)} weapons, NOT IN THE MIDDLE: the words of ${row.name} at ${String(row.top)} have ${String(now.over)} over and ${String(now.under)} under them, those of the last row ${String(last.over)} and ${String(last.under)}`);
        }
        const over = foot - room;
        if (over > NEAR) for (const row of rows) if (row.top < over - NEAR && row.foot > over + NEAR) faults.push(`${c.name}, ${String(count)} weapons, AT ITS END: the top of the window (${String(over)}) cuts ${row.name} (${String(row.top)} to ${String(row.foot)})`);
      }
    }
    console.log(`results-first-buy: ${String(held.length)} window(s) of the damage made shorter by the hint; ${String(faults.length)} fault(s)`);
    expect(held.length).toBeGreaterThan(0);
    expect(faults, faults.join('\n')).toEqual([]);
  }, G2_READS_FILES_MS);

  it('inside a ring with the line not shown, or with no form at hand, the file is bound as it was', () => {
    const { state, ui } = fallen();
    for (const c of filesOf(RING)) {
      const plainly = JSON.stringify(boundAs(DEFEAT, c, state, ui));
      expect(JSON.stringify(boundAs(DEFEAT, c, state, { ...ui, firstBuy: told([KINDS[0]![0]], false) })), c.name).toBe(plainly);
      expect(JSON.stringify(boundAs(DEFEAT, c, state, { ...ui, firstBuy: told([]) })), c.name).toBe(plainly);
      expect(JSON.stringify(boundAs(DEFEAT, c, state, { ...ui, firstBuy: told([KINDS[0]![0]]) }, false)), c.name).toBe(JSON.stringify(boundAs(DEFEAT, c, state, ui, false)));
    }
  }, G2_READS_FILES_MS);

  it('a ride on the first level holds no loan: no weapon is revealed on it, and the moment of a weapon revealed never meets the line', () => {
    expect(loanAt(levelId(FIRST), [])).toBeNull();
  });
});
