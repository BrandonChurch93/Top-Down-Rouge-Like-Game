// The bar's view rule and the input from a view, handed out of src/app/core.ts as pure functions of
// src/ui/hud-top.ts (the riders' ask of Dec 4, 2026, 2:14 AM MT, by the lead's order of 2:08 AM MT: "a ride in
// Node holds the view the app tells, by ONE rule in one place: the app's step() and bots/playRun call the same
// function"). The rule itself is held end to end by tests/ui/hud-top.test.ts; here the functions alone, and that
// the app's ride tells what they tell and holds no copy of the rule.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { buildData, firstRideStart, ticksOf, viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { State } from '../../src/sim/contract/index';
import { barKindAhead, barKindOf, barMemoAtStart, barOwedNow, hudTopShare, viewInputOf } from '../../src/ui/hud-top';
import type { BarMemo } from '../../src/ui/hud-top';
import { layoutWindow, textScales } from '../../src/ui/window-rule';
import { makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

const PCT = 100; // per cent: a unit
/** The time limit of each test here, in ms: the least of a test that rides the real loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const BASE = textScales()[0]! * PCT;
const data = buildData();
const level = firstRideStart(data).level;
const fights = data.level(level).fights;
const ease = ticksOf(data.number('boss_camera_ease_s'));
/** What the rule reads of a state, and no more. */
const at = (tick: number, onHand: number | null, done: number[]): State =>
  ({ clock: { tick }, boss: onHand === null ? null : { fight: onHand }, fightsDone: done, meta: { start: { level } } }) as unknown as State;
const allDone = fights.map((_, i) => i);
const beforeLast = allDone.slice(0, fights.length - 1);

describe('the bar\'s view rule, handed out', () => {
  it('begins a run with the kind of the level\'s first bar told and nothing owed', () => {
    expect(barMemoAtStart(fights)).toEqual({ told: barKindAhead(fights, null, []), owedSince: null });
    expect(barMemoAtStart([])).toEqual({ told: 'bar', owedSince: null });
  }, RIDES_LOOP_MS);

  it('tells nothing while the bar ahead is the kind told, and nothing with a fight on hand', () => {
    // The first ride's level: more than one fight, the first plain, the last captioned.
    expect(fights.length).toBeGreaterThan(1);
    expect(barKindOf(fights[0]!)).toBe('bar');
    expect(barKindOf(fights[fights.length - 1]!)).toBe('captioned');
    const memo = barMemoAtStart(fights);
    expect(barOwedNow(memo, at(0, null, []), data)).toBeNull();
    expect(memo).toEqual({ told: 'bar', owedSince: null });
    // The last fight on hand while the plain bar's number is told: owed, and not sent in a fight; the wait begins anew after it.
    const waiting: BarMemo = { told: 'bar', owedSince: 0 };
    expect(barOwedNow(waiting, at(ease * 2, fights.length - 1, beforeLast), data)).toBeNull();
    expect(waiting).toEqual({ told: 'bar', owedSince: null });
  }, RIDES_LOOP_MS);

  it('tells the kind ahead once, when the camera\'s way back is over, and writes its memo', () => {
    const memo = barMemoAtStart(fights);
    const from = ease; // any tick: the wait is counted from the first step that owes
    expect(barOwedNow(memo, at(from, null, beforeLast), data)).toBeNull();
    expect(memo).toEqual({ told: 'bar', owedSince: from });
    for (let tick = from + 1; tick <= from + ease; tick++) expect(barOwedNow(memo, at(tick, null, beforeLast), data)).toBeNull();
    expect(memo).toEqual({ told: 'bar', owedSince: from });
    expect(barOwedNow(memo, at(from + ease + 1, null, beforeLast), data)).toBe('captioned');
    expect(memo).toEqual({ told: 'captioned', owedSince: null });
    // And no more: through the last fight and the level's clear.
    expect(barOwedNow(memo, at(from + ease + 2, null, beforeLast), data)).toBeNull();
    expect(barOwedNow(memo, at(from + ease + 3, fights.length - 1, beforeLast), data)).toBeNull();
    expect(barOwedNow(memo, at(from + ease + 4, null, allDone), data)).toBeNull();
    expect(memo).toEqual({ told: 'captioned', owedSince: null });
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
    it(`${name}: the app's ride sends a view at the step the rule tells one, with the body the function makes, and at no other step`, () => {
      const core = makeCore(name, SEED, quietField);
      core.act('menu.title.ride');
      core.step();
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const mirror = barMemoAtStart(core.data.level(core.state()!.meta.start.level).fights);
      const views = () => core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : []));
      let told = 0;
      // Through the level's fights and a second of the clear after them.
      const more = core.data.stepHz;
      for (let after = 0; after < more; ) {
        const state = core.state()!;
        if (state.run.end !== null) break;
        if (state.fightsDone.length === fights.length) after++;
        const kind = barOwedNow(mirror, state, core.data);
        const before = views().length;
        if (!core.step()) break;
        if (kind === null) { expect(views().length).toBe(before); continue; }
        told++;
        expect(views().length).toBe(before + 1);
        const { tick: _tick, ...body } = views().at(-1)!;
        expect(body).toEqual(viewInputOf(viewOf(win.width / win.height, core.data, hudTopShare(lay, BASE, kind))));
      }
      expect(told).toBe(1);
      expect(mirror.told).toBe('captioned');
    }, RIDES_LOOP_MS);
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
