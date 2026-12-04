// The bar's view rule and the input from a view, handed out of src/app/core.ts as pure functions of
// src/ui/hud-top.ts (the riders' ask of Dec 4, 2026, 2:14 AM MT, by the lead's order of 2:08 AM MT: "a ride in
// Node holds the view the app tells, by ONE rule in one place: the app's step() and bots/playRun call the same
// function"). The rule itself is held end to end by tests/ui/hud-top.test.ts; here the functions alone, and that
// the app's ride tells what they tell and holds no copy of the rule.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { buildData, firstRideStart, levelId, ticksOf, viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { LevelId, State } from '../../src/sim/contract/index';
import { barKindAhead, barKindOf, barMemoAtStart, barOwedNow, hudTopShare, viewInputOf, windowView } from '../../src/ui/hud-top';
import type { BarMemo } from '../../src/ui/hud-top';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

const PCT = 100; // per cent: a unit
/** The time limit of each test here, in ms: the least of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BASE = textScales()[0]! * PCT;
const data = buildData();
/** The first level of the data whose fights hold a lord's (the made table of the levels, in its own order): the one level where the bar ahead changes its kind. */
const level = ((): LevelId => {
  for (const land of data.tables.levels) for (const row of land.levels) {
    const id = levelId({ land: land.number, level: row.level });
    if (data.level(id).fights.some((f) => f.row.lord === true)) return id;
  }
  throw new Error('No level of the data holds a lord\'s fight.');
})();
const fights = data.level(level).fights;
/** The first ride's level: no fight of it is a lord's. */
const plainLevel = firstRideStart(data).level;
const ease = ticksOf(data.number('boss_camera_ease_s'));
/** What the rule reads of a state, and no more. */
const at = (tick: number, onHand: number | null, done: number[]): State =>
  ({ clock: { tick }, boss: onHand === null ? null : { fight: onHand }, fightsDone: done, meta: { start: { level } } }) as unknown as State;
const allDone = fights.map((_, i) => i);
/** The kind of the level's first bar, by the rule itself; that it is no lord's is tried below. */
const FIRST = barKindOf(fights[0]!);
const beforeLast = allDone.slice(0, fights.length - 1);

describe('the bar\'s view rule, handed out', () => {
  it('begins a run with the kind of the level\'s first bar told and nothing owed', () => {
    expect(barMemoAtStart(fights)).toEqual({ told: barKindAhead(fights, null, []), owedSince: null });
    expect(barMemoAtStart([])).toEqual({ told: 'bar', owedSince: null });
  }, RIDES_LOOP_MS);

  it('tells nothing while the bar ahead is the kind told, and nothing with a fight on hand', () => {
    // A lord's level: more than one fight, the first of another kind (FIRST), the last the lord's and captioned.
    expect(fights.length).toBeGreaterThan(1);
    expect(FIRST).not.toBe('captioned');
    expect(beforeLast.every((i) => barKindOf(fights[i]!) === FIRST)).toBe(true);
    expect(fights[fights.length - 1]!.row.lord).toBe(true);
    expect(barKindOf(fights[fights.length - 1]!)).toBe('captioned');
    const memo = barMemoAtStart(fights);
    expect(barOwedNow(memo, at(0, null, []), data)).toBeNull();
    expect(memo).toEqual({ told: FIRST, owedSince: null });
    // The last fight on hand while the first bar's number is told: owed, and not sent in a fight; the wait begins anew after it.
    const waiting: BarMemo = { told: FIRST, owedSince: 0 };
    expect(barOwedNow(waiting, at(ease * 2, fights.length - 1, beforeLast), data)).toBeNull();
    expect(waiting).toEqual({ told: FIRST, owedSince: null });
  }, RIDES_LOOP_MS);

  it('tells the kind ahead once, when the camera\'s way back is over, and writes its memo', () => {
    const memo = barMemoAtStart(fights);
    const from = ease; // any tick: the wait is counted from the first step that owes
    expect(barOwedNow(memo, at(from, null, beforeLast), data)).toBeNull();
    expect(memo).toEqual({ told: FIRST, owedSince: from });
    for (let tick = from + 1; tick <= from + ease; tick++) expect(barOwedNow(memo, at(tick, null, beforeLast), data)).toBeNull();
    expect(memo).toEqual({ told: FIRST, owedSince: from });
    expect(barOwedNow(memo, at(from + ease + 1, null, beforeLast), data)).toBe('captioned');
    expect(memo).toEqual({ told: 'captioned', owedSince: null });
    // And no more: through the last fight and the level's clear.
    expect(barOwedNow(memo, at(from + ease + 2, null, beforeLast), data)).toBeNull();
    expect(barOwedNow(memo, at(from + ease + 3, fights.length - 1, beforeLast), data)).toBeNull();
    expect(barOwedNow(memo, at(from + ease + 4, null, allDone), data)).toBeNull();
    expect(memo).toEqual({ told: 'captioned', owedSince: null });
  }, RIDES_LOOP_MS);

  it('tells nothing on a level whose last fight is no lord\'s, at its last fight and at its clear (BUILD-43, 3: no strip input at the finish)', () => {
    const plain = data.level(plainLevel).fights;
    expect(plain.some((f) => f.row.lord === true)).toBe(false);
    expect(plain[plain.length - 1]!.last).toBe(true);
    const on = (tick: number, onHand: number | null, done: number[]): State => ({ ...at(tick, onHand, done), meta: { start: { level: plainLevel } } }) as unknown as State;
    const memo = barMemoAtStart(plain);
    expect(memo).toEqual({ told: 'bar', owedSince: null });
    const every = plain.map((_, i) => i);
    const steps: [number | null, number[]][] = [[null, []], [0, []], [null, every.slice(0, plain.length - 1)], [plain.length - 1, every.slice(0, plain.length - 1)], [null, every]];
    let tick = 0;
    for (const [onHand, done] of steps) for (let i = 0; i <= ease + 1; i++) expect(barOwedNow(memo, on(tick++, onHand, done), data)).toBeNull();
    expect(memo).toEqual({ told: 'bar', owedSince: null });
  }, RIDES_LOOP_MS);

  it('makes the input of a view in whole thousandths of L, a view with no strip as 0', () => {
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const view = viewOf(win.width / win.height, data, hudTopShare(layoutWindow(win), BASE, 'captioned'));
      const body = viewInputOf(view);
      expect(body).toEqual({ type: 'view', w: Math.round(view.w * VIEW_UNITS_PER_L), h: Math.round(view.h * VIEW_UNITS_PER_L), hudTop: Math.round(view.hudTop! * VIEW_UNITS_PER_L) });
      for (const n of [body.w, body.h, body.hudTop]) expect(Number.isInteger(n)).toBe(true);
      const bare = viewOf(win.width / win.height, data);
      expect(bare.hudTop).toBeUndefined();
      expect(viewInputOf(bare)).toEqual({ type: 'view', w: body.w, h: body.h, hudTop: 0 });
    }
  }, RIDES_LOOP_MS);

  for (const name of WINDOWS) {
    for (const [what, id, tells, kindTold] of [['a lord\'s level', level, 1, 'captioned'], ['a level whose last fight is no lord\'s', plainLevel, 0, 'bar']] as const) {
      it(`${name}: ${what}: the app's ride sends a view at the step the rule tells one (${tells} of them), with the body the function makes, and at no other step`, () => {
        const core = makeCore(name, SEED, quietField);
        const win = windowOf(name);
        const lay = layoutWindow(win);
        const own = core.data.level(id).fights;
        // The level is begun as the screens begin one: its start carries the strip of its first bar.
        const first = barMemoAtStart(own).told;
        core.startRun({ ...firstRideStart(core.data), level: id, view: viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, first)) }, SEED, core.capRow());
        core.step();
        const mirror = barMemoAtStart(own);
        const views = () => core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : []));
        let told = 0;
        // Through the level's fights and a second of the clear after them.
        const more = core.data.stepHz;
        for (let after = 0; after < more; ) {
          const state = core.state()!;
          if (state.run.end !== null) break;
          if (state.fightsDone.length === own.length) after++;
          const kind = barOwedNow(mirror, state, core.data);
          const before = views().length;
          if (!core.step()) break;
          if (kind === null) { expect(views().length).toBe(before); continue; }
          told++;
          expect(views().length).toBe(before + 1);
          const { tick: _tick, ...body } = views().at(-1)!;
          expect(body).toEqual(viewInputOf(windowView(win, lay, core.data, BASE, kind)));
          expect(body.hudTop).toBe(viewInputOf(viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, kind))).hudTop);
        }
        expect(core.state()!.fightsDone.length).toBe(own.length);
        expect(told).toBe(tells);
        expect(mirror.told).toBe(kindTold);
      }, RIDES_LOOP_MS);
    }
  }

  it('is in one place: the app holds no copy of it', () => {
    const source = readFileSync('src/app/core.ts', 'utf8');
    expect(source).toContain('barOwedNow(');
    expect(source).toContain('viewInputOf(');
    expect(source).toContain('barMemoAtStart(');
    // The rule's own number and the input's unit are named by the functions alone.
    expect(source).not.toContain('boss_camera_ease_s');
    expect(source).not.toContain('VIEW_UNITS_PER_L');
  }, RIDES_LOOP_MS);
});
