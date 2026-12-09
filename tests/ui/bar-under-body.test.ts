// WHAT OF THE TOP OF THE HUD GOES SEE-THROUGH OVER A BODY, AS THE APP DRAWS IT.
//
// THE CURE BEFORE THE PIECE (the screens and app builder's yes of Dec 9, 2026, 4:01 PM MT, to the weapons
// helper's find): the lead's ruling of Dec 6, 2026, 12:57 AM MT ("a piece of the top strip goes see-through to
// UNDER_BODY_SHARE while the drawn body of an ELITE IN HIS TELL lies under it ... eased over 6 steps, at once
// under Reduce motion, live play only, never under a panel") has its rule in src/ui/slots-thin.ts (the pieces,
// the ones he stands under, what is thinned; tests/ui/strip-thin.test.ts) and was never drawn: the app's one
// memory of strengths (src/app/slots-under.ts) kept the two rows of slots alone, and no file of src/app asked
// which pieces of the strip an elite stands under.
//
// Held here through the app's own door (`Core.slotsUnder`, noted a step of the page a step), on a quiet field
// in each of the four windows:
//   W1. THE STRIP'S PIECE OVER AN ELITE IN HIS TELL GOES DOWN TO THE SHARE over the ease's steps, every piece
//       his box does not meet and both rows of slots whole, and comes back up when his tell is over;
//   W2. UNDER REDUCE MOTION at the first step, and whole at the first step after;
//   W3. THE HUD AS LAID is thinned by those strengths: the pieces of that piece at the share of their own
//       strength, every other piece the very one; never under a panel.
// Every expectation is asked of the HUD's own files, of the plan's table and of the binders' own names. No
// number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { addEnemy } from '../../src/sim/contract/index';
import type { Enemy, EnemyAct, EnemyForm, HudRect, State } from '../../src/sim/contract/index';
import { drawnHeightL } from '../../src/scenes/level/bodies';
import type { Core } from '../../src/app/core';
import { bound } from '../../src/ui/bound';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { HUD_OVER_PARTS, UNDER_BODY_EASE_STEPS, UNDER_BODY_SHARE } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
import { STRIP_PIECES, stripShares, thinUnder } from '../../src/ui/slots-thin';
import type { WindowLayout } from '../../src/ui/window-rule';
import { layoutFile, makeCore, quietField, SEED, WINDOW_NAMES } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

/**
 * This file's own time limit, in ms, for each of its tests: each rides the real loop a few steps in a window
 * (tests/ui/fit/patience.ts: `RIDES_LOOP_MS` for a test that rides the loop). A number of the tests' own
 * patience, none of the game's.
 */
const BAR_UNDER_MS = RIDES_LOOP_MS;
vi.setConfig({ testTimeout: BAR_UNDER_MS, hookTimeout: BAR_UNDER_MS });

/** The four windows (config/showcase.json names a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
/** The HUD's own layout: the screen and its moment of plain play. */
const HUD = ['hud', 'hud_wave'] as const;
const ROWS = Object.keys(HUD_OVER_PARTS);
const STRIP = Object.keys(STRIP_PIECES);
const FULL = 1; // the whole of a share: a unit
const HALF = 2; // the middle of a box: half its side
/** A health no weapon of a few steps ends: the body stands through the case (not a value of the game). */
const STANDS = Number.MAX_SAFE_INTEGER;
const SHARE = UNDER_BODY_SHARE;
const EASE = UNDER_BODY_EASE_STEPS;

type Strengths = Readonly<Record<string, number>>;
/** The strength of a part as the app keeps it: the whole where the app names none. */
const strength = (core: Core, part: string): number => (core.slotsUnder() as Strengths)[part] ?? FULL;
/** The strength of a part `step` steps of the ease down from the whole, and as many up from the share. */
const downAt = (step: number): number => FULL - (step / EASE) * (FULL - SHARE);
const upAt = (step: number): number => SHARE + (step / EASE) * (FULL - SHARE);

/** A class's body radius, the plan's own row (game-plan/BALANCE-feel.md l.233 on). */
function radiusOf(cls: string): number {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Body radius (L)'))!;
  const row = table.rows.find((r) => r[0] === cls)!;
  return Number(row[table.header.indexOf('Body radius (L)')]);
}

/** A ride on a quiet field: no foe but the ones a case stands on it. */
function ride(window: string): { core: Core; state: State; lay: WindowLayout } {
  const core = makeCore(window, SEED, quietField);
  core.act('menu.title.ride');
  core.step();
  return { core, state: core.state()!, lay: core.layout() };
}

interface Made { form: EnemyForm; hpClass: string; radius: number }
const ELITE: Made = { form: 'namedElite', hpClass: 'Elite', radius: radiusOf('Elite') };

/** A body stood with its feet at a place of the ground. */
function stand(state: State, feet: { x: number; y: number }, made: Made): Enemy {
  return addEnemy(state, {
    body: '', role: '', hpClass: made.hpClass, form: made.form, owner: 'enemies',
    pos: { ...feet }, prev: { ...feet }, vel: { x: 0, y: 0 }, radius: made.radius, hurtRadius: made.radius,
    hp: STANDS, maxHp: STANDS, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Graze',
    slowMult: FULL, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}
/** What a body's card does now (src/sim/contract/types.ts, EnemyAct), in the state told. */
const acts = (state: State, what: EnemyAct['state']): EnemyAct => ({ state: what, since: state.clock.tick, until: state.clock.tick + FULL, card: '', dir: { x: FULL, y: 0 } });

/** A share of the window on the ground the view shows now. */
function onGround(state: State, r: HudRect): HudRect {
  const v = state.view;
  return { part: r.part, x: v.x - v.w / HALF + r.x * v.w, y: v.y - v.h / HALF + r.y * v.h, w: r.w * v.w, h: r.h * v.h };
}
/** The rule by this file's own hand: the pieces whose rectangle on the ground the box of a body of the height `high` meets, its feet at `feet`. */
function met(state: State, pieces: readonly HudRect[], feet: { x: number; y: number }, high: number): string[] {
  const [left, up, right, down] = [feet.x - high / HALF, feet.y - high, feet.x + high / HALF, feet.y];
  return pieces.map((r) => onGround(state, r)).filter((r) => left < r.x + r.w && right > r.x && up < r.y + r.h && down > r.y).map((r) => r.part).sort();
}
/** The feet of a body of the height `high` whose head is in the middle of the piece `r` on the ground now. */
function feetUnder(state: State, r: HudRect, high: number): { x: number; y: number } {
  const on = onGround(state, r);
  return { x: on.x + on.w / HALF, y: on.y + on.h / HALF + high };
}

describe('the strip\'s pieces over an elite in his tell, as the app keeps their strength', () => {
  for (const window of WINDOWS) {
    it(`W1, ${window}: each piece his box meets goes down to the share over the ease's steps, every other piece and both rows of slots whole; back up when his tell is over`, () => {
      const high = drawnHeightL(ELITE.radius);
      let pieces = 0;
      for (const name of STRIP) {
        const { core, state, lay } = ride(window);
        const strip = stripShares(layoutFile(HUD[0], HUD[1], lay.family), lay);
        expect(strip.map((r) => r.part).sort()).toEqual([...STRIP].sort());
        const piece = strip.find((r) => r.part === name)!;
        for (const part of [...ROWS, ...STRIP]) expect(strength(core, part), `${part} with no body`).toBe(FULL);
        const elite = stand(state, feetUnder(state, piece, high), ELITE);
        elite.act = acts(state, 'tell');
        // He keeps his place under the piece as the view stands at each step.
        const keep = (): void => { elite.pos = feetUnder(core.state()!, piece, high); elite.prev = { ...elite.pos }; };
        for (let step = 1; step <= EASE; step += 1) {
          keep(); core.step(); keep();
          const want = met(core.state()!, strip, elite.pos, high);
          expect(want, `${name}: the rule`).toContain(name);
          for (const part of STRIP) expect(strength(core, part), `${name}: ${part} at step ${step}`).toBeCloseTo(want.includes(part) ? downAt(step) : FULL);
          for (const row of ROWS) expect(strength(core, row), `${name}: the row ${row} at step ${step}`).toBe(FULL);
        }
        expect(strength(core, name)).toBeCloseTo(SHARE);
        keep(); core.step(); keep();
        expect(strength(core, name), `${name}: it stays at the share while he winds`).toBeCloseTo(SHARE);
        // The tell is over: back to the whole over the same steps, never a jump.
        elite.act = acts(state, 'strike');
        for (let step = 1; step <= EASE; step += 1) {
          keep(); core.step(); keep();
          expect(strength(core, name), `${name}: step ${step} after the tell`).toBeCloseTo(upAt(step));
        }
        expect(strength(core, name)).toBeCloseTo(FULL);
        pieces += 1;
      }
      expect(pieces).toBe(STRIP.length);
      expect(pieces).toBeGreaterThan(0);
    });
  }

  it('W2. Reduce motion: no ease, the share at the first step, and whole at the first step after', () => {
    const high = drawnHeightL(ELITE.radius);
    const { core, state, lay } = ride(WINDOWS[0]!);
    core.setReduceMotion('on');
    expect(core.options().reduceMotion).toBe(true);
    const strip = stripShares(layoutFile(HUD[0], HUD[1], lay.family), lay);
    const piece = strip[0]!;
    const elite = stand(state, feetUnder(state, piece, high), ELITE);
    elite.act = acts(state, 'tell');
    core.step();
    expect(strength(core, piece.part)).toBeCloseTo(SHARE);
    elite.act = acts(state, 'recover');
    core.step();
    expect(strength(core, piece.part)).toBe(FULL);
  });

  for (const window of WINDOWS) {
    it(`W3, ${window}: the HUD as laid is thinned by the app's strengths: the pieces of the piece he stands under at the share of their own strength, every other piece the very one; never under a panel`, () => {
      const high = drawnHeightL(ELITE.radius);
      const { core, state, lay } = ride(window);
      core.setReduceMotion('on');
      const file = layoutFile(HUD[0], HUD[1], lay.family);
      const strip = stripShares(file, lay);
      const piece = strip[0]!;
      const elite = stand(state, feetUnder(state, piece, high), ELITE);
      elite.act = acts(state, 'tell');
      core.step();
      elite.pos = feetUnder(core.state()!, piece, high);
      const under = met(core.state()!, strip, elite.pos, high);
      expect(under).toContain(piece.part);
      const laid = bound(HUD[0], file, core.state(), core.ui(), true).elements;
      const thin = thinUnder(laid, core.slotsUnder(), HUD[0]);
      expect(thin.length).toBe(laid.length);
      let thinned = 0;
      thin.forEach((el: LayoutElement, i) => {
        const was = laid[i]!;
        const of = STRIP.find((name) => (STRIP_PIECES as Record<string, RegExp>)[name]!.test(was.name) && was.pin !== undefined);
        if (of !== undefined && under.includes(of)) { thinned += 1; expect(el.opacity, was.name).toBeCloseTo((was.opacity ?? FULL) * SHARE); }
        else expect(el, was.name).toBe(was);
      });
      expect(thinned).toBeGreaterThan(0);
      // Never under a panel: on a screen that is not the live field's the list is the very one.
      const panel = LIVE_SCREENS.join(' ');
      expect(LIVE_SCREENS).not.toContain(panel);
      expect(thinUnder(laid, core.slotsUnder(), panel)).toBe(laid);
    });
  }
});
