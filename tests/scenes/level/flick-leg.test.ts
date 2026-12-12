// THE RUNNER'S KNIVES ON THEIR LEG, ON THE SCENE'S LIST (kit/REQUESTS.md R161: "The scene lists a burst of the look
// `flick_leg`"; src/scenes/level/flick-leg.ts). What the item says is the effects' painter's
// (src/world/effects/strays.ts, StrayItem: id the fight's, x, y the hand's point on the leg's first tick, kept;
// x2, y2 the root; size the knife's half breadth; t the share of the leg spent); how long it is listed is his
// count (src/world/effects/index.ts, flickLegTicks), read here and never typed. The flick is the rules' own
// (src/sim/boss/runner.ts, runnerOwn), read by the scene by name with the boss roles' builder's yes of
// Dec 10, 2026, 11:41 PM MT: the first test holds the names against runnerOwn. The bed is that of
// tests/sim/boss/runner-flick-mouth.test.ts. NO STAND-IN: the ride names a painter of this test's own.
import { afterEach, describe, expect, it } from 'vitest';
import { TAU } from '../../../src/core/math';
import type { BossFight } from '../../../src/sim/contract/index';
import { RUNNER_KEY, runner, runnerOwn } from '../../../src/sim/boss/runner';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { FLICK_LEG_KIND, FLICK_LEG_LOOK, FlickLegs, RUNNER_FLICK, RUNNER_NAMES, RUNNER_TELL, flickTold } from '../../../src/scenes/level/flick-leg';
import type { FlickTold } from '../../../src/scenes/level/flick-leg';
import { SceneModel } from '../../../src/scenes/level/model';
import { flickLegTicks } from '../../../src/world/effects/index';
import { STRAY_KIND, STRAY_LOOKS } from '../../../src/world/effects/strays';
import { ANY, register, unregister } from '../../../src/world/index';
import { at, rideTo, roleFixture, tick } from '../../sim/boss/role-helpers';
import { copy } from './run';

/** The limit of a test of this file, in milliseconds: one fight ridden to its first flick. */
const TEST_MS = 60_000;
/** Ticks after the flick's tell that are still read: a stand-in of this test, no number of the game. */
const AFTER = 3;

let named = false;
afterEach(() => {
  if (named) unregister(FLICK_LEG_KIND, FLICK_LEG_LOOK, ANY);
  named = false;
});

interface Step { tick: number; inTell: boolean; until: number; root: { x: number; y: number } | null; told: FlickTold | null; body: { x: number; y: number }; item: DrawItem | undefined }

const isLeg = (it0: DrawItem): boolean => it0.kind === FLICK_LEG_KIND && it0.look === FLICK_LEG_LOOK;

/** A fight of the Runner ridden to the end of its first Knife Flick's tell and a few ticks more: every tick from the fight's first. */
function ride(painted = true): { steps: Step[]; fight: number; halfWide: number; before: FlickTold | null } {
  if (painted) { register(FLICK_LEG_KIND, FLICK_LEG_LOOK, ANY, () => {}); named = true; }
  const f = roleFixture(runner, 'Runner', false);
  f.answer = () => true;
  const before = flickTold(f.fight);
  const model = new SceneModel();
  const steps: Step[] = [];
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  let after = -1;
  for (let i = 0; i < limit && after !== 0; i++) {
    rideTo(f, at(f.body.pos, runnerOwn(f.fight).head + TAU / 2, f.kit.flick.withinL / 2));
    tick(f);
    const o = runnerOwn(f.fight);
    const inTell = o.attack === 'flick' && o.phase === 'tell';
    if (inTell) after = AFTER;
    else if (after > 0) after--;
    model.tick(f.state, []);
    const list = copy(model.list(f.state, 0));
    const k0 = o.knives[0];
    steps.push({
      tick: f.state.clock.tick, inTell, until: o.until, root: inTell && k0 ? { x: k0.x0, y: k0.y0 } : null, told: flickTold(f.fight),
      body: { x: f.body.pos.x, y: f.body.pos.y }, item: list.find(isLeg),
    });
  }
  return { steps, fight: f.fight.fight, halfWide: f.kit.flick.wideL / 2, before };
}

/** A fight as the keeper of the leg reads it: its number and the Runner's bag. */
function fightOf(n: number, bag: { [name: string]: unknown } | null): BossFight {
  return { fight: n, own: bag === null ? {} : { [RUNNER_KEY]: bag } } as unknown as BossFight;
}

describe('the leg of the Runner\'s knives', () => {
  it('THE NAMES: on every tick of the tell the scene reads the release and the root the rules hold (runnerOwn), and nothing on any other tick, before the role\'s first step or with no fight; the kind and the look are the painter\'s', () => {
    const { steps, before } = ride();
    const tell = steps.filter((s) => s.inTell);
    expect(tell.length).toBeGreaterThan(1);
    for (const s of tell) expect(s.told, `tick ${s.tick}`).toEqual({ release: s.until, x: s.root!.x, y: s.root!.y });
    for (const s of steps) if (!s.inTell) expect(s.told, `tick ${s.tick}`).toBeNull();
    expect(steps[steps.length - 1]!.inTell).toBe(false);
    expect(before).toBeNull();
    expect(flickTold(null)).toBeNull();
    expect([RUNNER_FLICK, RUNNER_TELL]).toEqual(['flick', 'tell']);
    expect(FLICK_LEG_KIND).toBe(STRAY_KIND);
    expect([...STRAY_LOOKS]).toContain(FLICK_LEG_LOOK);
  }, TEST_MS);
  it('the leg is listed on the last ticks of the tell, as many as the painter counts, and on no other tick', () => {
    const { steps } = ride();
    const leg = flickLegTicks();
    const release = steps.find((s) => s.inTell)!.until;
    const want: number[] = [];
    for (let t = release - leg; t < release; t++) want.push(t);
    expect(steps.filter((s) => s.item !== undefined).map((s) => s.tick)).toEqual(want);
  }, TEST_MS);
  it('the leg says the fight, the hand at the body\'s place on its first tick (kept), the root, the knife\'s half breadth, and a share that rises from nought and stays below one', () => {
    const { steps, fight, halfWide } = ride();
    const at0 = steps.filter((s) => s.item !== undefined);
    expect(at0.length).toBeGreaterThan(1);
    const first = at0[0]!;
    const leg = flickLegTicks();
    at0.forEach((s, n) => {
      const it0 = s.item!;
      expect([it0.id, it0.x, it0.y, it0.x2, it0.y2, it0.size], `tick ${s.tick}`).toEqual([fight, first.body.x, first.body.y, first.root!.x, first.root!.y, halfWide]);
      expect(it0.t, `tick ${s.tick}`).toBeCloseTo(n / leg, 9);
    });
    expect(at0[0]!.item!.t).toBe(0);
    expect(at0[at0.length - 1]!.item!.t).toBeLessThan(1);
    // RED CONTROL: the body moves through the leg, so a hand read anew each tick would not be the kept one.
    expect([at0[at0.length - 1]!.body.x, at0[at0.length - 1]!.body.y]).not.toEqual([first.body.x, first.body.y]);
  }, TEST_MS);
  it('NO STAND-IN: with no painter named for the look the same ride lists no leg on any tick', () => {
    const { steps } = ride(false);
    expect(steps.filter((s) => s.inTell).length).toBeGreaterThan(1);
    for (const s of steps) expect(s.item, `tick ${s.tick}`).toBeUndefined();
  }, TEST_MS);
  it('THE KEEPER OF THE LEG: none before the leg\'s first tick, none on the release, none once another attack takes the flick\'s place, and a new flick takes a new hand', () => {
    const leg = flickLegTicks();
    const keeper = new FlickLegs();
    // a tell of this test's own: twice the leg long
    const release = leg * 2 + 1;
    const bag = { [RUNNER_NAMES.attack]: RUNNER_FLICK, [RUNNER_NAMES.phase]: RUNNER_TELL, [RUNNER_NAMES.until]: release, [RUNNER_NAMES.knives]: [{ [RUNNER_NAMES.x]: 5, [RUNNER_NAMES.y]: 6 }] };
    const fight = fightOf(1, bag);
    const seen: (number | null)[] = [];
    for (let now = 1; now <= release; now++) {
      keeper.tick(fight, now, { x: now, y: 0 });
      seen.push(keeper.shown(now)?.x ?? null);
    }
    const first = release - leg;
    expect(seen).toEqual(seen.map((_, i) => (i + 1 >= first && i + 1 < release ? first : null)));
    expect(seen.filter((x) => x !== null)).toHaveLength(leg);
    // cut short: the flick's place is taken in the middle of the leg
    const cut = new FlickLegs();
    cut.tick(fight, first, { x: 1, y: 1 });
    expect(cut.shown(first)).not.toBeNull();
    cut.tick(fightOf(1, { ...bag, [RUNNER_NAMES.attack]: 'gore' }), first + 1, { x: 1, y: 1 });
    expect(cut.shown(first + 1)).toBeNull();
    cut.tick(fightOf(1, null), first + 1, { x: 1, y: 1 });
    expect(cut.shown(first + 1)).toBeNull();
    // a new flick, a new hand
    cut.tick(fightOf(1, { ...bag, [RUNNER_NAMES.until]: release + leg }), release, { x: 9, y: 9 });
    expect(cut.shown(release)).toMatchObject({ x: 9, y: 9, x2: 5, y2: 6, release: release + leg });
  });
});
