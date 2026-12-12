// THE OUTRIDER'S PENNANT, ITS GOLD RIBBON TO THE SAND-KHAN'S STANDARD AND THE RIBBON'S SNAP, ON THE SCENE'S LIST
// (the keeper's row O3222, LOT JP; game-plan/boss-cards/LA4-scorched-wastes.md l.157: "a small bronze pennant
// linked to the Khan's sun-disc standard by a thin, harmless gold tether-ribbon that sags between them";
// l.151, the call's recovery: "golden tether ribbons settle taut to the Outriders"; l.161: "gold ribbon
// shatters"; game-plan/BALANCE-feel.md l.363, row PR15-2: "tether spans actual standard-to-pennant endpoints").
//
// THE HAND, agreed with the knight's painter on Dec 11, 2026 (his words of 6:58 PM MT, the scene's yes): two
// items of the kind burst, each under an Outrider's id.
//   - the look `outrider_ribbon`, one for each id of the fork's `riders` whose body lives: `x`, `y` its ground
//     point as its own item has it between two ticks, `size` its radius, `x2`, `y2` the standard's foot (the
//     Warlord's bag's `banner` while `planted`, else the Khan's own ground point), `t` how taut: 0 at the call's
//     strike, the share of the call's recovery run while the bag says that recovery, 1 from there on while the
//     fork's `shut` is false, 0 once it is true;
//   - the look `outrider_snap`, one where an id of `riders` fell: `x`, `y` where it fell, `size`, `x2`, `y2` as
//     above, `t` the share spent of the fallen body's own listing, for as long as the scene lists that body.
// Under every danger mark and every body: a harmless thing covers no danger (l.160). Only where a painter of
// the look answers; the scene has no stand-in of it.
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. The two Outriders of the Khan's call ride in as any Jackal Raider:
// no pennant, no ribbon to the standard, nothing that parts when one falls; which body to cut down to break
// the flank cannot be read.
//
// No number of the game is typed: each is read from the state or measured off the scene's own list.
import { afterEach, describe, expect, it } from 'vitest';
import { laneBox, laneTold } from '../../../src/sim/boss/lane';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { OUTRIDER_FORK_KEY } from '../../../src/sim/boss/warlord-la4';
import { addHazard } from '../../../src/sim/contract/index';
import type { Enemy, SimEvent, State } from '../../../src/sim/contract/index';
import { stampedeLaneWidthL } from '../../../src/sim/director/index';
import type { WorldPainter } from '../../../src/contracts/world';
import { demoScene } from '../../../src/scenes/level/dev/demo-state';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { ANY, register, unregister } from '../../../src/world/index';
import { PHASE_1_WINDOWS, aspectOf, copy } from './run';

/** The limit of a test of this file, in milliseconds: it reads no pack and rides no loop (the lead's rule of Dec 4, 2026, 1:22 AM MT). */
const TEST_MS = 60_000;
/** The knight's painter's words (src/world/effects/outrider.ts on his line): the kind and the two looks. */
const KIND = 'burst';
const RIBBON = 'outrider_ribbon';
const SNAP = 'outrider_snap';
/** How near two lengths or shares are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;
/** The pictures looked at between two ticks: the first, the middle, the last. */
const ALPHAS = [0, 1 / 2, 1];
/** The ticks of the test's own recovery: a length of the test, no number of the game. */
const RECOVERY = ['a', 'b', 'c', 'd', 'e', 'f'].length;

const named: [string, string][] = [];
const nothing: WorldPainter = () => undefined;
function namePainter(kind: string, look: string): void {
  register(kind as Parameters<typeof register>[0], look, ANY, nothing);
  named.push([kind, look]);
}
afterEach(() => {
  for (const [kind, look] of named) unregister(kind as Parameters<typeof unregister>[0], look, ANY);
  named.length = 0;
});

const looksOf = (model: SceneModel, state: State, alpha: number, look: string): DrawItem[] => copy(model.list(state, alpha).filter((o) => o.kind === KIND && o.look === look));
const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

type Bag = { attack: string; phase: string; from: number; until: number; banner: { x: number; y: number }; planted: boolean };
type Fork = { riders: number[]; shut: boolean };

/**
 * The demo's fight with two of its living regulars made the Khan's Outriders: each a short way from the view's
 * middle, on its two sides, having moved a step, as the Khan has; the Warlord's bag and the fork's laid by hand
 * as the rules write them (src/sim/boss/warlord.ts, WarlordOwn; warlord-la4.ts, ForkOwn). The model is ticked.
 */
function bed(painters = true): { state: State; model: SceneModel; khan: Enemy; riders: Enemy[]; bag: Bag; fork: Fork } {
  if (painters) {
    namePainter(KIND, RIBBON);
    namePainter(KIND, SNAP);
  }
  const state = demoScene(aspectOf(PHASE_1_WINDOWS[0])).state;
  const fight = state.boss!;
  const khan = state.enemies.find((e) => e.id === fight.enemyId)!;
  const riders = state.enemies.filter((e) => e.form === 'regular' && !e.gone && e.hp > 0).slice(0, [RIBBON, SNAP].length);
  const v = state.view;
  const step = v.h / (RECOVERY * RECOVERY);
  riders.forEach((e, i) => {
    const side = i === 0 ? -1 : 1;
    e.pos = { x: v.x + (side * v.w) / RECOVERY, y: v.y + v.h / RECOVERY };
    e.prev = { x: e.pos.x - side * step, y: e.pos.y - step };
  });
  khan.pos = { x: v.x, y: v.y - v.h / RECOVERY };
  khan.prev = { x: khan.pos.x + step, y: khan.pos.y };
  const now = state.clock.tick;
  const bag: Bag = { attack: 'roar', phase: 'tell', from: now, until: now + RECOVERY, banner: { x: v.x + step, y: v.y - step }, planted: true };
  const fork: Fork = { riders: riders.map((e) => e.id), shut: false };
  fight.own = { [WARLORD_KEY]: bag, [OUTRIDER_FORK_KEY]: fork } as unknown as typeof fight.own;
  const model = new SceneModel();
  model.tick(state, []);
  return { state, model, khan, riders, bag, fork };
}

/** One tick of the rules: nothing moves but the clock (each body's `prev` and `pos` stay as laid). */
function tick(state: State, model: SceneModel, events: SimEvent[] = []): void {
  state.clock.tick++;
  model.tick(state, events);
}

describe('the Outrider\'s pennant and its gold ribbon to the standard (LA4 l.157; row O3222)', () => {
  it('the bed: two living Outriders and the Khan, each having moved a step', () => {
    const { khan, riders } = bed();
    expect(riders.length).toBe([RIBBON, SNAP].length);
    for (const e of [khan, ...riders]) expect(Math.hypot(e.pos.x - e.prev.x, e.pos.y - e.prev.y)).toBeGreaterThan(0);
  }, TEST_MS);

  it('CONTROL: with no painter of the two looks nothing is listed: the scene has no stand-in of them', () => {
    const { state, model } = bed(false);
    for (const alpha of ALPHAS) expect([...looksOf(model, state, alpha, RIBBON), ...looksOf(model, state, alpha, SNAP)]).toEqual([]);
  }, TEST_MS);

  it('the standard planted: one ribbon for each living Outrider, under its id, from its ground point between two ticks, its radius, to the banner\'s foot; no snap', () => {
    const { state, model, riders, bag } = bed();
    for (const alpha of ALPHAS) {
      const got = looksOf(model, state, alpha, RIBBON);
      expect(got.map((g) => g.id).sort(), `alpha ${alpha}`).toEqual(riders.map((e) => e.id).sort());
      for (const e of riders) {
        const g = got.find((o) => o.id === e.id)!;
        expect(Math.hypot(g.x - lerp(e.prev.x, e.pos.x, alpha), g.y - lerp(e.prev.y, e.pos.y, alpha)), `alpha ${alpha}: its ground point`).toBeLessThan(NEAR);
        expect(g.size, 'its radius').toBe(e.radius);
        expect(Math.hypot(g.x2 - bag.banner.x, g.y2 - bag.banner.y), `alpha ${alpha}: the banner's foot`).toBeLessThan(NEAR);
        expect(g.flags & FLAG.reduceMotion, 'no reduce-motion bit while the option is off').toBe(0);
      }
      expect(looksOf(model, state, alpha, SNAP), 'no snap while both live').toEqual([]);
    }
    model.setReduceMotion(true);
    for (const g of looksOf(model, state, 1, RIBBON)) expect(g.flags & FLAG.reduceMotion, 'the reduce-motion bit while the option is on').toBe(FLAG.reduceMotion);
  }, TEST_MS);

  it('the standard held up: the ribbon runs to the Khan\'s own ground point between two ticks; no Khan in the state, no ribbon', () => {
    const { state, model, khan, riders, bag } = bed();
    bag.planted = false;
    for (const alpha of ALPHAS) {
      const got = looksOf(model, state, alpha, RIBBON);
      expect(got.length, `alpha ${alpha}`).toBe(riders.length);
      for (const g of got) expect(Math.hypot(g.x2 - lerp(khan.prev.x, khan.pos.x, alpha), g.y2 - lerp(khan.prev.y, khan.pos.y, alpha)), `alpha ${alpha}: his ground point`).toBeLessThan(NEAR);
    }
    state.enemies = state.enemies.filter((e) => e.id !== khan.id);
    expect(looksOf(model, state, 1, RIBBON), 'no foot, no ribbon').toEqual([]);
  }, TEST_MS);

  it('how taut: 0 at the call\'s strike; rising over the call\'s recovery from 0 to 1; 1 after it while the fork is open; 0 once it is shut', () => {
    const { state, model, bag, fork } = bed();
    const taut = (alpha: number): number[] => looksOf(model, state, alpha, RIBBON).map((g) => g.t);
    const all = (alpha: number, want: number, where: string): void => {
      const got = taut(alpha);
      expect(got.length, where).toBeGreaterThan(0);
      for (const t of got) expect(Math.abs(t - want), `${where}, alpha ${alpha}`).toBeLessThan(NEAR);
    };
    // Another attack, the fork open: taut.
    for (const alpha of ALPHAS) all(alpha, 1, 'the Roar\'s tell, the fork open');
    // The call's strike: slack.
    bag.attack = 'call';
    bag.phase = 'strike';
    for (const alpha of ALPHAS) all(alpha, 0, 'the call\'s strike');
    // The call's recovery, from this tick: at the last picture of each tick the share of it run.
    tick(state, model);
    bag.phase = 'recovery';
    bag.from = state.clock.tick;
    bag.until = bag.from + RECOVERY;
    all(1, 0, 'the recovery\'s first tick');
    let before = 0;
    for (let k = 1; k <= RECOVERY; k++) {
      tick(state, model);
      const mid = taut(1 / 2);
      for (const t of mid) {
        expect(t, `recovery tick ${k}: between two ticks, between the two`).toBeGreaterThan(before);
        expect(t, `recovery tick ${k}: between two ticks, between the two`).toBeLessThan(k / RECOVERY);
      }
      all(1, k / RECOVERY, `recovery tick ${k}`);
      before = k / RECOVERY;
    }
    // After it, whatever the bag says next, while the fork is open: taut. Shut: slack.
    bag.phase = 'rest';
    tick(state, model);
    for (const alpha of ALPHAS) all(alpha, 1, 'after the recovery, the fork open');
    fork.shut = true;
    for (const alpha of ALPHAS) all(alpha, 0, 'the fork shut');
    // A bag whose recovery has no length gives no share: taut, never a sum that is no number.
    fork.shut = false;
    bag.phase = 'recovery';
    bag.until = bag.from;
    for (const alpha of ALPHAS) all(alpha, 1, 'a recovery of no length');
  }, TEST_MS);

  it('under every danger mark and every body: each ribbon is listed before the lane\'s mark, the bodies and the rider', () => {
    const { state, model, khan } = bed();
    const keyOf = (o: DrawItem): string => `${o.kind} ${o.look} ${o.id}`;
    const before = new Set(model.list(state, 1).map(keyOf));
    const v = state.view;
    const lane = { x0: khan.pos.x, y0: khan.pos.y, x1: v.x, y1: v.y + v.h / RECOVERY, r: stampedeLaneWidthL() / [RIBBON, SNAP].length };
    const when = state.clock.tick + RECOVERY;
    addHazard(state, { ownerId: khan.id, owner: 'boss', class: 'Graze', phase: 'tell', liveAt: when, endAt: when, once: false, raw: 0, attack: 'A lane', own: {}, shape: laneTold(lane), mark: { kind: 'lane', shape: laneBox(lane), from: state.clock.tick } });
    tick(state, model);
    const list = copy(model.list(state, 1));
    const last = Math.max(...list.map((o, i) => (o.kind === KIND && o.look === RIBBON ? i : -1)));
    expect(last, 'a ribbon is listed').toBeGreaterThanOrEqual(0);
    const marks = list.map((o, i) => ({ o, i })).filter(({ o }) => !before.has(keyOf(o)));
    expect(marks.length, 'the lane\'s mark is listed').toBeGreaterThan(0);
    for (const { o, i } of marks) expect(i, `over the ribbons: ${keyOf(o)}`).toBeGreaterThan(last);
    const bodies = list.map((o, i) => ({ o, i })).filter(({ o }) => o.kind === 'enemy' || o.kind === 'rider');
    expect(bodies.length, 'the bodies are listed').toBeGreaterThan(1);
    for (const { o, i } of bodies) expect(i, `over the ribbons: ${keyOf(o)}`).toBeGreaterThan(last);
  }, TEST_MS);

  it('an Outrider falls: its ribbon is gone and a snap is listed under its id where it fell, to the standard\'s foot, for as long as its body is listed, its share spent rising; the other\'s ribbon stays', () => {
    namePainter('enemy', ANY);
    const { state, model, riders, bag } = bed();
    const [one, other] = riders as [Enemy, Enemy];
    tick(state, model);
    const fell = { ...one.pos };
    const killed: SimEvent = { type: 'enemyKilled', tick: state.clock.tick + 1, id: one.id, body: one.body, form: one.form, weapon: state.meta.start.loadout.starter, credit: true, pos: fell };
    state.enemies = state.enemies.filter((e) => e.id !== one.id);
    tick(state, model, [killed]);
    const deadListed = (alpha: number): boolean => model.list(state, alpha).some((o) => o.kind === 'enemy' && o.id === one.id && o.deadAt !== undefined);
    expect(deadListed(0), 'the fallen body is listed').toBe(true);
    // At every picture the fallen body is listed at, and at no other.
    const shares: number[] = [];
    while (deadListed(0)) {
      const seen: number[] = [];
      for (const alpha of ALPHAS) {
        expect(looksOf(model, state, alpha, RIBBON).map((g) => g.id), 'the other\'s ribbon alone').toEqual([other.id]);
        const got = looksOf(model, state, alpha, SNAP);
        if (!deadListed(alpha)) {
          expect(got, `alpha ${alpha}: no snap where the body is listed no more`).toEqual([]);
          continue;
        }
        expect(got.map((g) => g.id), `alpha ${alpha}: one snap, the fallen one's`).toEqual([one.id]);
        const g = got[0]!;
        expect(Math.hypot(g.x - fell.x, g.y - fell.y), 'where it fell').toBeLessThan(NEAR);
        expect(g.size, 'its radius').toBe(one.radius);
        expect(Math.hypot(g.x2 - bag.banner.x, g.y2 - bag.banner.y), 'the banner\'s foot').toBeLessThan(NEAR);
        expect(g.t, 'a share').toBeGreaterThanOrEqual(0);
        expect(g.t, 'a share').toBeLessThan(1);
        seen.push(g.t);
      }
      // Between two ticks the share goes on.
      for (let n = 1; n < seen.length; n++) expect(seen[n]!, 'rising between two ticks').toBeGreaterThan(seen[n - 1]!);
      shares.push(seen[0]!);
      tick(state, model);
    }
    // The share spent at a tick's first picture: nothing at the fall, then one part of the body's listing a tick.
    expect(shares.length, 'the ticks the fallen body was listed').toBeGreaterThan(1);
    shares.forEach((t, k) => { expect(Math.abs(t - k / shares.length), `tick ${k} of ${shares.length}`).toBeLessThan(NEAR); });
    for (const alpha of ALPHAS) {
      expect(looksOf(model, state, alpha, SNAP), 'no snap once the body is listed no more').toEqual([]);
      expect(looksOf(model, state, alpha, RIBBON).map((g) => g.id), 'the other\'s ribbon stays').toEqual([other.id]);
    }
  }, TEST_MS);

  it('a fight of another role, or none: nothing is listed', () => {
    const { state, model } = bed();
    const fight = state.boss!;
    fight.own = {};
    expect([...looksOf(model, state, 1, RIBBON), ...looksOf(model, state, 1, SNAP)]).toEqual([]);
    state.boss = null;
    expect([...looksOf(model, state, 1, RIBBON), ...looksOf(model, state, 1, SNAP)]).toEqual([]);
  }, TEST_MS);
});
