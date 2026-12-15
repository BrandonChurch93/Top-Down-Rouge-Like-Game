// WHAT A RESTART KEPT IS DRAWN AS A PASSING NOTICE, AT EVERY TEXT SIZE; WHERE NOTHING WAS KEPT, NOTHING IS DRAWN
// (rows O2201 and O2310 of the keeper's list: "AFTER A RESTART NO NOTICE OF THE GOLD KEPT SHOWS"; "WHERE NOTHING WAS
// KEPT, NO NOTICE OF THE GOLD KEPT SHOWS AFTER A RESTART").
// THE PLAN: game-plan/SCREENS-run.md l.1100 ("On restart, `Kept {amount} gold from the last run.`
// (`run.pause.restart_kept`) is a passing notice (rule PN) at the place of the Found banner, as the restarted
// level opens at `0:00`"); l.89, rule PN ("drawn on the notice plate in its skin `plate.notice` ... It stays
// `found_weapon_banner_s` and fades ... It never takes focus and never stops the clock");
// game-plan/GAME-PLAN-exact-rules.md l.114 (Restart: "show retained amount briefly"). THE RULING (the lead, Dec 9,
// 2026, 8:56 AM MT): "NO notice where nothing was kept".
//
// WHY THIS FILE: tests/app/kept-notice.test.ts holds the notice in the carried file as the binder binds it, in
// the computer's window at the first Text size (and the fit of its words in every carried file). Here the PAGE
// AS IT IS DRAWN is read, composed as the page composes its screen, on the four windows at the three Text sizes:
//  (1) as the restarted level opens, at its first tick, the page draws the plan's sentence once, with the gold
//      the Restart banked (the rules' own event), the figure the Restart confirm drew a press before;
//  (2) the sentence stands on the notice plate (the part the carried file of the Found banner gives its plate),
//      the plate whole inside the window and the words inside the plate;
//  (3) it takes no focus: the page holds the controls it holds when the notice is gone, no more;
//  (4) it stops no clock and passes of itself: it is drawn through the stay and the fade of the data, a tick of
//      the world a step, and not after;
//  (5) where the ride held no gold the Restart draws no such sentence with any figure and no notice plate, at
//      the level's first tick and on every step of the time a notice would stand.
// NOT HELD HERE: a boss warning that takes the place (rule PN); the painter's own drawing; the fade's strength.
// No number of the game is typed: the stay and the fade are the data's two settings, the gold of the ride the
// data's own figure of a chest's gold, the sentences the data's, read by the page's own reader of words.
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { settingNumber, settingNumbers } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/ticks';
import type { Modules, SimEvent } from '../../src/sim/index';
import { count, named } from '../../src/ui/bind';
import { FADES, MOMENT, STAYS } from '../../src/ui/binders/found_banner';
import { pctOf } from '../../src/ui/chest-extras';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { textScales } from '../../src/ui/window-rule';
import { HAIR, RIDES_REAL_LOOP_MS, WINDOWS, foot, partOf } from './hand-head';
import type { Rect } from './hand-head';
import { composed, layoutFile, makeCore, quietField } from './helpers';

const KEPT_WORDS = 'run.pause.restart_kept';
const CONFIRM_WORDS = 'run.pause.restart_desc';
/** The screen whose file and place the notice takes, and the name of its plate in that file. */
const SCREEN = 'found_banner';
const BANNER = 'found weapon banner';
const NOTHING = [].length;
/** The ticks a passing notice stands: rule PN's stay and the fade after it. */
const stands = (): number => ticksOf(settingNumber(STAYS)) + ticksOf(settingNumber(FADES));

/** The registry with no foe on the field, whose field credits the gold of a chest once, on the ride's first collecting (as tests/app/kept-notice.test.ts lays it). */
const withGold = (): Modules => {
  const quiet = quietField();
  const [, gold] = settingNumbers('chest_gold');
  return {
    ...quiet,
    field: {
      ...quiet.field,
      collect: (state, ctx) => {
        if (state.gold.collected === NOTHING) ctx.modules.field.addGold(state, ctx, gold!, 'coin');
        quiet.field.collect(state, ctx);
      },
    },
  };
};
const right = (r: Rect): number => r.x + r.width;
const inside = (inner: Rect, outer: Rect): boolean => inner.x >= outer.x - HAIR && inner.y >= outer.y - HAIR && right(inner) <= right(outer) + HAIR && foot(inner) <= foot(outer) + HAIR;
const told = (r: Rect): string => [r.x, r.y, r.width, r.height].join(',');
/** The words the page draws. */
const texts = (page: Composed): string[] => page.items.flatMap((it) => (it.kind === 'text' ? [it.text] : []));
/** The sentence of a key with a figure of gold, as the data words it. */
const sentence = (key: string, gold: number): string => words(key, { amount: count(gold) });
/** Whether a drawn line is the kept sentence with ANY figure: what stands before and after the figure in the data's words. */
const MARK = '\u0000';
const [HEAD, TAIL] = words(KEPT_WORDS, { amount: MARK }).split(MARK) as [string, string];
const keptLine = (text: string): boolean => text.startsWith(HEAD) && text.endsWith(TAIL);
/** The part the carried file of the Found banner gives its plate, in a window's family at a Text size. */
const platePart = (core: Core, scale: number): string => {
  const part = named(layoutFile(SCREEN, MOMENT, core.layout().family, scale).elements, BANNER)?.part;
  expect(part, 'the carried file names the part of its plate').toBeDefined();
  return part!;
};

/** A ride of a window at a Text size, with gold or with none, restarted by Pause's Restart and its confirm: the core at the new ride's first tick, what the Restart banked, what the confirm drew. */
function restarted(window: string, scale: number, gold: boolean): { core: Core; bank: number; confirm: string[] } {
  const core = makeCore(window, undefined, gold ? withGold : quietField);
  core.setTextSize(pctOf(scale));
  expect(core.store.textSizePct(), 'the Text size the core holds is the one handed in').toBe(pctOf(scale)); // row O4172: the premise of every line below
  core.act('menu.title.ride');
  core.step();
  if (gold) expect(core.state()!.gold.collected, 'the ride holds gold').toBeGreaterThan(NOTHING);
  else expect(core.state()!.gold.collected, 'the ride holds no gold').toBe(NOTHING);
  for (const id of ['pause', 'run.pause.restart']) { core.act(id); core.step(); }
  expect(core.screen().id).toBe('restart_confirm');
  const confirm = texts(composed(core));
  const seen: SimEvent[] = [];
  core.onStep = (_state, events) => { seen.push(...events); };
  core.act('run.pause.restart_btn');
  core.step();
  core.onStep = null;
  const ends = seen.flatMap((e) => (e.type === 'runEnded' && e.route === 'restart' ? [e.bankedGold] : []));
  expect(ends.length, 'one end by Restart').toBe(['restart'].length);
  expect(core.state()!.run.end, 'a new ride stands').toBeNull();
  expect(core.state()!.clock.tick, 'at its first tick').toBe(NOTHING);
  return { core, bank: ends[NOTHING]!, confirm };
}

describe('what a Restart kept is drawn as a passing notice, at every Text size (O2201)', () => {
  for (const window of WINDOWS) {
    it(`${window}: as the restarted level opens the page draws the kept sentence once, with the gold banked, on the notice plate, inside the window; it takes no focus, stops no clock and passes`, () => {
      for (const scale of textScales()) {
        const at = `${window} at ${pctOf(scale)}%`;
        const { core, bank, confirm } = restarted(window, scale, true);
        expect(bank, `${at}: the Restart kept gold`).toBeGreaterThan(NOTHING);
        // (1) The sentence, once, with the figure banked: the figure the confirm drew.
        expect(confirm, `${at}: the confirm drew the gold the Restart banks`).toContain(sentence(CONFIRM_WORDS, bank));
        const page = composed(core);
        expect(texts(page).filter(keptLine), `${at}: the kept sentence, drawn once at the level's first tick`).toEqual([sentence(KEPT_WORDS, bank)]);
        // (2) On the notice plate, the plate inside the window and the words inside the plate.
        const lay = core.layout();
        const part = platePart(core, scale);
        const plates = page.items.filter((it) => partOf(it) === part);
        expect(plates.length, `${at}: one notice plate (${part})`).toBe([part].length);
        const plate = plates[NOTHING]!.rect;
        expect(inside(plate, { x: NOTHING, y: NOTHING, width: lay.widthPx, height: lay.heightPx }), `${at}: the plate (${told(plate)}) inside the window (${lay.widthPx} by ${lay.heightPx})`).toBe(true);
        const line = page.items.find((it) => it.kind === 'text' && keptLine(it.text))!;
        expect(inside(line.rect, plate), `${at}: the words (${told(line.rect)}) inside the plate (${told(plate)})`).toBe(true);
        expect(page.items.indexOf(line), `${at}: the words are laid over the plate`).toBeGreaterThan(page.items.indexOf(plates[NOTHING]!));
        // (4) It stops no clock and passes of itself: drawn through the stay and the fade, a tick a step.
        const controls = page.controls.map((c) => c.id);
        let stood = NOTHING;
        while (texts(composed(core)).some(keptLine) && stood <= stands()) {
          expect(core.state()!.clock.tick, `${at}: the clock runs under the notice`).toBe(stood);
          expect(composed(core).controls.map((c) => c.id), `${at}: the controls under the notice`).toEqual(controls);
          core.step();
          stood += [core].length;
        }
        expect(stood, `${at}: the steps the notice was drawn: the stay and the fade`).toBe(stands());
        const after = composed(core);
        expect(after.items.filter((it) => partOf(it) === part).length, `${at}: no notice plate after it`).toBe(NOTHING);
        // (3) No focus: the page with the notice holds the controls of the page without it.
        expect(controls, `${at}: the controls of the page under the notice are those of the page after it`).toEqual(after.controls.map((c) => c.id));
        // And it is not brought back.
        for (let n = NOTHING; n < stands(); n += [core].length) { core.step(); expect(texts(composed(core)).some(keptLine), `${at}: brought back`).toBe(false); }
      }
    }, RIDES_REAL_LOOP_MS);
  }
});

describe('where the Restart kept nothing, nothing is drawn (O2310)', () => {
  for (const window of WINDOWS) {
    it(`${window}: a ride that held no gold restarts under no kept sentence and no notice plate, through the time a notice would stand`, () => {
      for (const scale of textScales()) {
        const at = `${window} at ${pctOf(scale)}%, no gold`;
        const { core, bank, confirm } = restarted(window, scale, false);
        expect(bank, `${at}: the Restart kept nothing`).toBe(NOTHING);
        expect(confirm, `${at}: and the confirm drew that`).toContain(sentence(CONFIRM_WORDS, NOTHING));
        const part = platePart(core, scale);
        for (let n = NOTHING; n <= stands(); n += [core].length) {
          const page = composed(core);
          expect(texts(page).filter(keptLine), `${at}, tick ${core.state()!.clock.tick}: a kept sentence`).toEqual([]);
          expect(page.items.filter((it) => partOf(it) === part).length, `${at}, tick ${core.state()!.clock.tick}: a notice plate`).toBe(NOTHING);
          expect(core.screen().id, `${at}: the notice's screen`).not.toBe(SCREEN);
          core.step();
        }
      }
    }, RIDES_REAL_LOOP_MS);
  }
});
