// THE SLOTS GO SEE-THROUGH OVER A BOSS'S BODY (the lead's mail of Dec 5, 2026, 12:27 PM MT, a fault of a ride:
// "THE BOSS IS WHOLLY HIDDEN BEHIND THE WEAPON SLOTS through the tell, strike and recovery of Knife Flick"; his
// ruling of 12:51 PM MT, a working pick that goes to Brandon: "the share 0.4 as ONE named number in your binder;
// eased over a few steps of the page, no ease and the same share under Reduce motion; only the parts whose box
// the body's box meets (the weapons row and the relics row each alone); the boss own marker, the boss block, the
// clock and Pause keep full strength; never under a panel; bodies as you list them (form boss or giant, hpClass
// Lord, state.boss.enemyId)". The body's box is the scene's own (src/scenes/level/model.ts `bodyBox`: as high as
// its class is drawn, as wide as high, its feet at the body's place).
//
// A giant is stood on a quiet field with his feet where the HUD's own rectangles on the ground say a row lies
// (src/sim/contract/state.ts `hudOverGround`); the plan's rows give his radius. Every expectation is asked of
// those rectangles, of the plan's table and of the binder's own two names. Nothing of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { planTable } from '../../src/data/index';
import { addEnemy, hudOverGround } from '../../src/sim/contract/index';
import type { Enemy, EnemyForm, HudRect, State } from '../../src/sim/contract/index';
import { drawnHeightL } from '../../src/scenes/level/bodies';
import type { Core } from '../../src/app/core';
import { bound } from '../../src/ui/bound';
import { LIVE_SCREENS } from '../../src/ui/flow';
import * as top from '../../src/ui/hud-top';
import { HUD_OVER_PARTS } from '../../src/ui/hud-top';
import type { LayoutElement } from '../../src/ui/layouts';
// The thinning has a file of its own (it reads src/ui/flow.ts, which reads src/ui/hud-top.ts): named here at the
// cure, where the red read it as a name of hud-top that was not there.
import { thinUnder } from '../../src/ui/slots-thin';
import { layoutFile, makeCore, quietField, SEED, toHand, WINDOW_NAMES } from './helpers';

// The names the cure gives, read so that this file is the same before the cure and after it: before it they are
// not there, and each case below is red by what the page then does (nothing).
type Strengths = Readonly<Record<string, number>>;
const SHARE = (top as { UNDER_BODY_SHARE?: number }).UNDER_BODY_SHARE;
const EASE = (top as { UNDER_BODY_EASE_STEPS?: number }).UNDER_BODY_EASE_STEPS;
const partsUnderBody = (top as { partsUnderBody?: (state: State) => string[] }).partsUnderBody ?? ((): string[] => []);
const strengthsOf = (core: Core): Strengths => (core as { slotsUnder?: () => Strengths }).slotsUnder?.() ?? {};
/** The strength of a part: full where the app names none. */
const FULL = 1; // the whole of a share: a unit
const strength = (core: Core, part: string): number => strengthsOf(core)[part] ?? FULL;

/** The four windows (config/showcase.json names a note beside them). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const PARTS = Object.keys(HUD_OVER_PARTS);
const HALF = 2; // the middle of a box: half its side
/** A health no weapon of a few steps ends: the body stands through the case (not a value of the game). */
const STANDS = Number.MAX_SAFE_INTEGER;

/** A class's body radius, the plan's own row (game-plan/BALANCE-feel.md l.233 on). */
function radiusOf(cls: string): number {
  const table = planTable('BALANCE-feel').tables.find((t) => t.header[0] === 'Enemy class' && t.header.includes('Body radius (L)'))!;
  const row = table.rows.find((r) => r[0] === cls)!;
  return Number(row[table.header.indexOf('Body radius (L)')]);
}

/** A ride on a quiet field: no foe but the ones a case stands on it. */
function ride(window: string): { core: Core; state: State } {
  const core = makeCore(window, SEED, quietField);
  core.act('menu.title.ride');
  core.step();
  return { core, state: core.state()! };
}

interface Made { form: EnemyForm; hpClass: string; radius: number }
const GIANT: Made = { form: 'giant', hpClass: 'Giant', radius: radiusOf('Giant') };

/** A body stood with its feet at a place of the ground. */
function stand(state: State, feet: { x: number; y: number }, made: Made = GIANT): Enemy {
  return addEnemy(state, {
    body: '', role: '', hpClass: made.hpClass, form: made.form, owner: 'enemies',
    pos: { ...feet }, prev: { ...feet }, vel: { x: 0, y: 0 }, radius: made.radius, hurtRadius: made.radius,
    hp: STANDS, maxHp: STANDS, spawnTick: state.clock.tick, onScreenTick: state.clock.tick, targetable: false, contact: false, contactClass: 'Graze',
    slowMult: FULL, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {},
  });
}

/** The parts of the HUD on the ground now, by their names. */
function rows(state: State): Record<string, HudRect> {
  return Object.fromEntries(hudOverGround(state).map((r) => [r.part, r] as const));
}
/** The feet of a body of the height `high` whose box meets the row `r` alone from the side told: over it, or under it. */
const feetIn = (r: HudRect): { x: number; y: number } => ({ x: r.x + r.w / HALF, y: r.y + r.h / HALF });
const feetUnder = (r: HudRect, high: number): { x: number; y: number } => ({ x: r.x + r.w / HALF, y: r.y + r.h / HALF + high });
/** The rule as the lead wrote it: the parts whose rectangle the body's box meets. */
function met(state: State, feet: { x: number; y: number }, high: number): string[] {
  const [left, up, right, down] = [feet.x - high / HALF, feet.y - high, feet.x + high / HALF, feet.y];
  return hudOverGround(state).filter((r) => left < r.x + r.w && right > r.x && up < r.y + r.h && down > r.y).map((r) => r.part).sort();
}

describe('the binder names the share and the ease once', () => {
  it('a share of the slots\' strength under a body, less than the whole; an ease of more than one step', () => {
    expect(SHARE).toBeDefined();
    expect(SHARE!).toBeGreaterThan(0);
    expect(SHARE!).toBeLessThan(FULL);
    expect(EASE).toBeDefined();
    expect(Number.isInteger(EASE!)).toBe(true);
    expect(EASE!).toBeGreaterThan(FULL);
  });
});

describe('the parts of the HUD a big body stands under', () => {
  for (const window of WINDOWS) {
    it(`${window}: the row the giant's box meets, each alone; both where it meets both; none for a body away, a regular, an elite or one gone`, () => {
      const { state } = ride(window);
      const high = drawnHeightL(GIANT.radius);
      const at = rows(state);
      expect(Object.keys(at).sort(), 'the window\'s rows of slots').toEqual([...PARTS].sort());
      expect(partsUnderBody(state), 'no body on the field').toEqual([]);
      const upper = PARTS.reduce((a, b) => (at[a]!.y <= at[b]!.y ? a : b));
      const lower = PARTS.reduce((a, b) => (at[a]!.y > at[b]!.y ? a : b));
      // The feet in the upper row: the box rises from them and never reaches down to the lower row.
      const over = stand(state, feetIn(at[upper]!));
      expect(met(state, over.pos, high)).toEqual([upper]);
      expect(partsUnderBody(state).sort()).toEqual([upper]);
      over.gone = true;
      expect(partsUnderBody(state), 'the body is gone').toEqual([]);
      state.enemies.splice(state.enemies.indexOf(over), FULL);
      // The feet under the lower row, the box's top in its middle: the lower row alone where the box is not so high as to reach the upper.
      const under = stand(state, feetUnder(at[lower]!, high));
      expect(met(state, under.pos, high)).toEqual([lower]);
      expect(partsUnderBody(state).sort()).toEqual([lower]);
      // The feet at the lower row's foot: whatever rows the box reaches, as the rule says.
      under.pos = { x: at[lower]!.x + at[lower]!.w / HALF, y: at[lower]!.y + at[lower]!.h };
      expect(met(state, under.pos, high).length).toBeGreaterThan(0);
      expect(partsUnderBody(state).sort()).toEqual(met(state, under.pos, high));
      // Away from every row: beside the view's middle.
      under.pos = { x: state.view.x, y: state.view.y + state.view.h / HALF };
      expect(met(state, under.pos, high)).toEqual([]);
      expect(partsUnderBody(state)).toEqual([]);
      state.enemies.splice(state.enemies.indexOf(under), FULL);
      // The bodies that are not the ruling's: a regular and an elite under the same row thin nothing.
      for (const form of ['regular', 'elite', 'namedElite'] as const) {
        const small = stand(state, feetIn(at[upper]!), { form, hpClass: 'Heavy', radius: GIANT.radius });
        expect(partsUnderBody(state), `a body of the form ${form}`).toEqual([]);
        state.enemies.splice(state.enemies.indexOf(small), FULL);
      }
    });

    it(`${window}: a boss, a Lord and the fight's own body thin the row as the giant does`, () => {
      const { state } = ride(window);
      const at = rows(state);
      const upper = PARTS.reduce((a, b) => (at[a]!.y <= at[b]!.y ? a : b));
      for (const made of [{ form: 'boss', hpClass: 'Boss', radius: radiusOf('Boss') }, { form: 'regular', hpClass: 'Lord', radius: radiusOf('Boss') }] as Made[]) {
        const body = stand(state, feetIn(at[upper]!), made);
        expect(partsUnderBody(state), `form ${made.form}, class ${made.hpClass}`).toEqual(met(state, body.pos, drawnHeightL(made.radius)));
        expect(partsUnderBody(state)).toContain(upper);
        state.enemies.splice(state.enemies.indexOf(body), FULL);
      }
      // The body the fight names (a Runner's own), whatever its form.
      const runner = stand(state, feetIn(at[upper]!), { form: 'regular', hpClass: 'Heavy', radius: GIANT.radius });
      expect(partsUnderBody(state)).toEqual([]);
      state.boss = { fight: 0, last: false, card: '', enemyId: runner.id, stage: 'fight', warningUntil: state.run.gateTick, ring: null, open: false, openUntil: state.run.gateTick, own: {} };
      expect(partsUnderBody(state)).toContain(upper);
    });
  }
});

describe('the strength of the slots as the app eases it, a step of the page a step', () => {
  for (const window of WINDOWS) {
    it(`${window}: full with no body; down to the share over the ease's steps under the giant, the other row full; back up when he is gone`, () => {
      const { core, state } = ride(window);
      const at = rows(state);
      const upper = PARTS.reduce((a, b) => (at[a]!.y <= at[b]!.y ? a : b));
      const lower = PARTS.find((p) => p !== upper)!;
      for (const part of PARTS) expect(strength(core, part)).toBe(FULL);
      const giant = stand(state, feetIn(at[upper]!));
      // The body keeps its place under the row as the view stands at each step.
      const keep = (): void => { giant.pos = feetIn(rows(core.state()!)[upper]!); giant.prev = { ...giant.pos }; };
      let last = FULL;
      for (let step = 1; step <= EASE!; step += 1) {
        keep();
        core.step();
        keep();
        const now = strength(core, upper);
        expect(now, `step ${step}`).toBeCloseTo(FULL - (step / EASE!) * (FULL - SHARE!));
        expect(now).toBeLessThan(last);
        expect(strength(core, lower), `the other row at step ${step}`).toBe(FULL);
        last = now;
      }
      expect(strength(core, upper)).toBeCloseTo(SHARE!);
      // It stays at the share while he stands there.
      keep(); core.step(); keep();
      expect(strength(core, upper)).toBeCloseTo(SHARE!);
      // Gone: back to full over the same steps, never a jump.
      giant.gone = true;
      for (let step = 1; step <= EASE!; step += 1) {
        core.step();
        expect(strength(core, upper), `step ${step} after`).toBeCloseTo(SHARE! + (step / EASE!) * (FULL - SHARE!));
      }
      expect(strength(core, upper)).toBeCloseTo(FULL);
      core.step();
      expect(strength(core, upper)).toBeCloseTo(FULL);
    });
  }

  it('Reduce motion: no ease, the same share at the first step, and full at the first step after', () => {
    const { core, state } = ride(WINDOWS[0]!);
    core.setReduceMotion('on');
    expect(core.options().reduceMotion).toBe(true);
    const at = rows(state);
    const upper = PARTS.reduce((a, b) => (at[a]!.y <= at[b]!.y ? a : b));
    const giant = stand(state, feetIn(at[upper]!));
    core.step();
    expect(strength(core, upper)).toBeCloseTo(SHARE!);
    giant.gone = true;
    core.step();
    expect(strength(core, upper)).toBe(FULL);
  });

  it('a new ride begins with every row full', () => {
    const { core, state } = ride(WINDOWS[0]!);
    const at = rows(state);
    const upper = PARTS.reduce((a, b) => (at[a]!.y <= at[b]!.y ? a : b));
    stand(state, feetIn(at[upper]!));
    core.step();
    expect(strength(core, upper)).toBeLessThan(FULL);
    const again = makeCore(WINDOWS[0]!, SEED, quietField);
    again.act('menu.title.ride');
    for (const part of PARTS) expect(strength(again, part)).toBe(FULL);
  });
});

describe('the HUD as laid with a row under a body', () => {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const ui = core.ui();
  const named = (el: LayoutElement, part: string): boolean => (HUD_OVER_PARTS as Record<string, RegExp>)[part]!.test(el.name);

  for (const window of WINDOWS) for (const screen of LIVE_SCREENS.filter((id) => id === 'hud' || id === 'boss_bar')) {
    it(`${window}, ${screen}: the pieces of the row under the body stand at the share of their own strength; every other piece as it was`, () => {
      const family = makeCore(window).layout().family;
      const moment = screen === 'hud' ? 'hud_wave' : 'bar_runner_running';
      // The HUD as its binder lays it on a ride; the boss's bar as its file draws it (no fight stands on this ride).
      const file = layoutFile(screen, moment, family);
      const laid = screen === 'hud' ? bound(screen, file, state, ui, true).elements : file.elements;
      for (const part of PARTS) {
        const strengths = Object.fromEntries(PARTS.map((p) => [p, p === part ? SHARE! : FULL]));
        const thin = thinUnder(laid, strengths, screen);
        expect(thin.length).toBe(laid.length);
        let pieces = 0;
        thin.forEach((el, i) => {
          const was = laid[i]!;
          if (named(was, part)) { pieces += 1; expect(el.opacity, el.name).toBeCloseTo((was.opacity ?? FULL) * SHARE!); expect({ ...el, opacity: was.opacity }).toEqual(was); }
          else expect(el, was.name).toBe(was);
        });
        expect(pieces, `the pieces of ${part} in ${screen}/${moment}`).toBeGreaterThan(0);
      }
      // Every row full: the very list, so that nothing is composed again for it.
      expect(thinUnder(laid, Object.fromEntries(PARTS.map((p) => [p, FULL])), screen)).toBe(laid);
      expect(thinUnder(laid, {}, screen)).toBe(laid);
    });
  }

  it('never under a panel: on a screen that is not the live field\'s the list is the very one', () => {
    const family = core.layout().family;
    const laid = bound('hud', layoutFile('hud', 'hud_wave', family), state, ui, true).elements;
    const strengths = Object.fromEntries(PARTS.map((p) => [p, SHARE ?? FULL]));
    for (const screen of ['level_up', 'pause', 'defeat']) {
      expect(LIVE_SCREENS).not.toContain(screen);
      expect(thinUnder(laid, strengths, screen)).toBe(laid);
    }
    // And on the live field it is not (the case would pass on a binder that thins nothing).
    expect(thinUnder(laid, strengths, 'hud')).not.toBe(laid);
  });
});
