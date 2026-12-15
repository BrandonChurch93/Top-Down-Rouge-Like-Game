// THE MOTH'S DUST CLOUD IN THE PICTURE (the keeper's row O338; the effects' painter's ask of Dec 12, 2026,
// 11:56 PM MT, row O3531, set right Dec 13, 12:38 AM MT; the card, game-plan/boss-cards/LA7-gloaming-glade.md
// l.137, "a soft grey dust cloud hangs where the ring was for `deathshead.cloud_life_s`", l.138, "Then it
// fans the cloud away with its wings", l.140, "the cloud never moves, never slows the knight, and never
// hides a mark"; the todo of tests/sim/boss/skylord-la7.test.ts, "any mark inside the cloud is drawn on top
// of the haze (l.140): the picture's"). Before this the scene listed nothing of a cloud.
//
// WHAT IS HELD
//  - For each cloud the rules keep (src/sim/boss/skylord-la7.ts, DustOwn.clouds) ONE item of the kind `ring`
//    and the look `dustCloud`, where a painter is named for that look by a line of its own: its `id` held
//    for the cloud's whole time; `x`, `y` its middle and `size` its radius, never moved; the word `hangs`
//    in `state`; `stateSince` the tick it burst; `t` the share of `deathshead.cloud_life_s` gone, 1 at the
//    most; `until` the tick it drifts away at, and NO `until` while the Moth is lost at it (it hangs until
//    the fan); the bit of Reduce motion while the option is on, and not while it is off.
//  - It lies under the first danger mark, missile, body and the knight of the list (l.140).
//  - A cloud whose time ran is gone in the list of the tick the rules take it out, with no item after.
//  - The cloud the Moth fans away: from the tick the rules take it out, ONE item of the same `id`, place
//    and size with the word `fanned` in `state`, `stateSince` that tick (the tick the rules say the moment
//    of the cue `moth_wings_fan`), `angle` the way from the Moth's middle to the cloud's on that tick,
//    `size2` the contract's word that a way is told, `t` the share gone of that cue's length in the data's
//    sound list; listed for that length and then dropped.
//  - No painter of the look named: no item. A fight that keeps no such state: no item, and no throw.
//
// PLAINLY: a FIXTURE of the role with the Glade's signature (the recipe of tests/sim/boss/skylord-la7.test.ts,
// landFixture), the role moved a tick at a time by the rules' own hand and the scene told each tick; the
// knight is put where the test needs him (the fixture's stub moves nobody). NOT the whole loop: no ride of
// the level is made here. The painter of the look is THIS TEST'S OWN, named for the test and taken back
// after it: no painter of the game draws the cloud yet (O3531). The three words `dustCloud`, `hangs` and
// `fanned` are typed here as the row gives them. No number of the game is typed: every length is read
// from the data, every place from the state.
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { soundCues } from '../../../src/data/index';
import { skylord, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordKit } from '../../../src/sim/boss/skylord';
import { dustOwn, lostInTheDust } from '../../../src/sim/boss/skylord-la7';
import type { Cloud } from '../../../src/sim/boss/skylord-la7';
import { FLAG, WAY_TOLD } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { rideTo, tick, untilPhase } from '../../sim/boss/role-helpers';
import type { RoleFixture } from '../../sim/boss/role-helpers';
import { landFixture, saidAt } from '../../sim/boss/signs-b-helpers';
import { copy, recorder } from './run';

/** This file's own time limit for a test, in milliseconds. No number of the game. */
const FILE_MS = 120_000;
vi.setConfig({ testTimeout: FILE_MS });

/** The row's words (the effects' painter's ask, row O3531): the kind, the look and the two states. */
const KIND = 'ring';
const LOOK = 'dustCloud';
const HANGS = 'hangs';
const FANNED = 'fanned';
/** The cue of the fan in the data's sound list (src/sim/boss/skylord-la7.ts, FAN). */
const FAN_CUE = 'B317';
/** The land of the Glade. */
const LAND = 7;
/** Where between two ticks a picture is asked. No measure of the game. */
const ALPHAS = [0, 0.5, 1];

type F = RoleFixture<SkylordKit>;
const moth = (): F => landFixture((frame) => skylord(frame, [lostInTheDust()]), LAND, 'Skylord');
const plain = (): F => landFixture(skylord, LAND, 'Skylord');
const lifeTicks = (f: F): number => f.ctx.ticks(f.data.number('deathshead.cloud_life_s'));
const fanTicks = (f: F): number => f.ctx.ticks(Number(soundCues[FAN_CUE].length_s));

/** This test's own painter of the look: it lays nothing and counts what it is handed. */
let handed = 0;
const painter: WorldPainter = (_item: WorldItem) => {
  handed += 1;
};
let named = false;
function name(): void {
  register(KIND, LOOK, ANY, painter);
  named = true;
}
afterEach(() => {
  if (named) unregister(KIND, LOOK, ANY);
  named = false;
});

/** The clouds' items of a list. */
const cloudsIn = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === KIND && o.look === LOOK);

/** One tick of the rules, told to the scene. */
function step(f: F, model: SceneModel): void {
  tick(f);
  model.tick(f.state, []);
}

/** The role's own Dust Ball bursts: the cloud it leaves, on the tick it burst (the scene told every tick). */
function burst(f: F, model: SceneModel): Cloud {
  const limit = f.ctx.ticks(f.data.number('level_length_s'));
  for (let i = 0; i < limit && dustOwn(f.fight).clouds.length === 0; i++) step(f, model);
  const clouds = dustOwn(f.fight).clouds;
  if (clouds.length === 0) throw new Error('no Dust Ball burst');
  return { ...clouds[clouds.length - 1]! };
}

/** A place outside the cloud: beyond its edge by its own radius, toward the ring's middle. */
function outOf(f: F, c: Cloud): { x: number; y: number } {
  const ring = f.fight.ring!;
  const way = Math.atan2(ring.y - c.y, ring.x - c.x);
  return { x: c.x + Math.cos(way) * (c.r + c.r), y: c.y + Math.sin(way) * (c.r + c.r) };
}

/** A cloud's item lies under the first danger mark, missile, body and the knight of the list. Gives how many of the four kinds the list held. */
function expectUnder(list: readonly DrawItem[], it: DrawItem, what: string): number {
  const at = list.indexOf(it);
  let held = 0;
  for (const kind of ['hazard', 'shot', 'enemy', 'rider'] as const) {
    const first = list.findIndex((o) => o.kind === kind);
    if (first < 0) continue;
    held += 1;
    expect(at, `${what}: the cloud under the first ${kind}`).toBeLessThan(first);
  }
  return held;
}

describe('the Moth\'s dust cloud is an item of the picture, a ring of the look dustCloud (the keeper\'s row O338)', () => {
  it('a cloud that hangs: one item for its whole time with its place, its size, its first tick and the share of its life gone; under every mark, body and the knight; gone on the tick its time has run, with no item after', () => {
    name();
    const f = moth();
    const model = new SceneModel();
    model.tick(f.state, []);
    expect(cloudsIn(copy(model.list(f.state, 0))).length, 'no cloud yet, no item').toBe(0);
    const cloud = burst(f, model);
    const born = f.state.clock.tick;
    const life = lifeTicks(f);
    expect(cloud.until - life, 'the cloud\'s first tick is the tick it burst').toBe(born);
    // The knight stays out of the cloud: the Moth is never lost at it, and it drifts away by its time.
    rideTo(f, outOf(f, cloud));
    let id: number | null = null;
    let pictures = 0;
    let under = 0;
    let withMark = 0;
    let lastT = -1;
    while (dustOwn(f.fight).clouds.some((c) => c.id === cloud.id)) {
      const now = f.state.clock.tick;
      expect(dustOwn(f.fight).lost, `tick ${now}: the Moth is not lost`).toBeNull();
      for (const alpha of ALPHAS) {
        const what = `tick ${now}, alpha ${alpha}`;
        const list = copy(model.list(f.state, alpha));
        const got = cloudsIn(list);
        expect(got.length, `${what}: one item a cloud`).toBe(dustOwn(f.fight).clouds.length);
        const it = got[0]!;
        if (id === null) id = it.id;
        expect(it.id, `${what}: its id is held`).toBe(id);
        expect([it.x, it.y, it.size], `${what}: its middle and its radius`).toEqual([cloud.x, cloud.y, cloud.r]);
        expect([it.state, it.stateSince], `${what}: it hangs, since the tick it burst`).toEqual([HANGS, born]);
        expect(it.until, `${what}: the tick it drifts away at`).toBe(cloud.until);
        expect(it.t, `${what}: the share of its life gone`).toBeCloseTo(Math.min(1, (now - born + alpha) / life), 9);
        expect(it.t, `${what}: the share never runs back`).toBeGreaterThanOrEqual(lastT);
        lastT = it.t;
        expect(it.flags & FLAG.reduceMotion, `${what}: Reduce motion off, no bit`).toBe(0);
        const held = expectUnder(list, it, what);
        under += held;
        if (list.some((o) => o.kind === 'hazard')) withMark += 1;
        // The painter named for the look is the one the item is laid by.
        const before = handed;
        expect(layItem(it, recorder().sink), `${what}: a painter answers`).toBe(true);
        expect(handed - before, `${what}: the painter of the look is handed the item, once`).toBe(1);
        pictures += 1;
      }
      // Reduce motion on: the same item with the bit.
      model.setReduceMotion(true);
      const still = cloudsIn(copy(model.list(f.state, 0)));
      expect(still.length, `tick ${now}: under Reduce motion the item stands`).toBe(1);
      expect(still[0]!.flags & FLAG.reduceMotion, `tick ${now}: Reduce motion on, the bit`).not.toBe(0);
      model.setReduceMotion(false);
      // No painter of the look named: no item.
      unregister(KIND, LOOK, ANY);
      expect(cloudsIn(copy(model.list(f.state, 0))).length, `tick ${now}: no painter of the look, no item`).toBe(0);
      register(KIND, LOOK, ANY, painter);
      step(f, model);
    }
    const gone = f.state.clock.tick;
    console.log(`dust-cloud: hangs: born ${born}, gone ${gone}, life ${life}, ${pictures} pictures, ${under} places held under, ${withMark} pictures with a danger mark`);
    expect(gone, 'it drifted away when its time had run').toBe(cloud.until);
    expect(pictures, 'a picture at every tick of its life').toBe(ALPHAS.length * life);
    expect(under, 'the list held marks, bodies or the knight to lie under').toBeGreaterThan(0);
    // Gone by its time: no item on that tick, and none for as long as a fan's item would stand.
    for (let i = 0; i <= fanTicks(f); i++) {
      expect(cloudsIn(copy(model.list(f.state, 0))).length, `tick ${f.state.clock.tick}: its time ran, no item`).toBe(dustOwn(f.fight).clouds.length);
      expect(cloudsIn(copy(model.list(f.state, 0))).some((o) => o.state === FANNED), `tick ${f.state.clock.tick}: no fan was`).toBe(false);
      rideTo(f, outOf(f, cloud));
      step(f, model);
    }
  });

  it('the cloud the Moth is lost at: it says no end while the search is on and hangs past its time; fanned away, one item of the same id says the fan, its tick and its way, for the length of the fan\'s cue, and then none', () => {
    name();
    const f = moth();
    const model = new SceneModel();
    model.tick(f.state, []);
    const cloud = burst(f, model);
    const born = f.state.clock.tick;
    const life = lifeTicks(f);
    const id = cloudsIn(copy(model.list(f.state, 0)))[0]?.id;
    expect(id, 'the cloud\'s item on the tick it burst').toBeDefined();
    // The knight rides into the cloud and stays: the Moth loses him at its next Swoop.
    let lostTicks = 0;
    let past = 0;
    // The tick the search began at, as this ride saw it: the first tick the rules say the Moth lost.
    let lostAt = -1;
    const limit = f.ctx.ticks(f.data.number('level_length_s'));
    let steps = 0;
    while (dustOwn(f.fight).clouds.some((c) => c.id === cloud.id)) {
      expect(steps++, 'the search ends').toBeLessThan(limit);
      const now = f.state.clock.tick;
      const lost = dustOwn(f.fight).lost;
      const got = cloudsIn(copy(model.list(f.state, 0)));
      expect(got.length, `tick ${now}: one item`).toBe(1);
      const it = got[0]!;
      expect([it.id, it.x, it.y, it.size], `tick ${now}: the same item`).toEqual([id, cloud.x, cloud.y, cloud.r]);
      expect([it.state, it.stateSince], `tick ${now}: it hangs, since the tick it burst`).toEqual([HANGS, born]);
      expect(it.t, `tick ${now}: the share of its life gone, 1 at the most`).toBeCloseTo(Math.min(1, (now - born) / life), 9);
      if (lost !== null) {
        lostTicks += 1;
        if (lostAt < 0) lostAt = now;
        expect(lost.cloud, `tick ${now}: the Moth is lost at this cloud`).toBe(cloud.id);
        expect(it.until, `tick ${now}: lost at it, no end is said`).toBeUndefined();
        expect(it.value, `tick ${now}: lost at it, the tick the search began at`).toBe(lostAt);
        if (now >= cloud.until) past += 1;
      } else {
        expect(it.until, `tick ${now}: its end is said`).toBe(cloud.until);
        expect(it.value, `tick ${now}: not lost at it, no tick of a search`).toBe(0);
      }
      rideTo(f, { x: cloud.x, y: cloud.y });
      step(f, model);
    }
    const fan = f.state.clock.tick;
    expect(lostTicks, 'the Moth was lost at the cloud').toBeGreaterThan(0);
    expect(past, 'the cloud hung past its time while the Moth searched').toBeGreaterThan(0);
    expect(saidAt(f, FAN_CUE), 'the rules say the fan\'s moment on the tick the cloud is taken out').toContain(fan);
    const body = { ...f.body.pos };
    const way = Math.atan2(cloud.y - body.y, cloud.x - body.x);
    const length = fanTicks(f);
    let fanned = 0;
    for (let i = 0; i < length; i++) {
      const now = f.state.clock.tick;
      for (const reduce of [false, true]) {
        model.setReduceMotion(reduce);
        const got = cloudsIn(copy(model.list(f.state, 0))).filter((o) => o.id === id);
        expect(got.length, `tick ${now}: one item of the fanned cloud`).toBe(1);
        const it = got[0]!;
        expect([it.x, it.y, it.size], `tick ${now}: its place and its size`).toEqual([cloud.x, cloud.y, cloud.r]);
        expect([it.state, it.stateSince], `tick ${now}: fanned, since the fan's tick`).toEqual([FANNED, fan]);
        expect(it.angle, `tick ${now}: the way from the Moth to the cloud on the fan's tick`).toBeCloseTo(way, 9);
        expect(it.size2, `tick ${now}: a way is told`).toBe(WAY_TOLD);
        expect(it.t, `tick ${now}: the share of the fan's cue gone`).toBeCloseTo((now - fan) / length, 9);
        expect((it.flags & FLAG.reduceMotion) !== 0, `tick ${now}: Reduce motion ${reduce ? 'on' : 'off'}`).toBe(reduce);
        expectUnder(copy(model.list(f.state, 0)), cloudsIn(copy(model.list(f.state, 0))).find((o) => o.id === id)!, `tick ${now}, fanned`);
      }
      model.setReduceMotion(false);
      fanned += 1;
      rideTo(f, outOf(f, cloud));
      step(f, model);
    }
    console.log(`dust-cloud: fanned: born ${born}, its time ${cloud.until}, the fan ${fan}, the search from ${lostAt}, ${lostTicks} ticks lost, ${past} past its time, ${fanned} ticks fanned`);
    expect(cloudsIn(copy(model.list(f.state, 0))).filter((o) => o.id === id).length, 'the fan\'s length over, no item').toBe(0);
  });

  it('a fight that keeps no cloud (the role with no signature): no item, and the list is made', () => {
    name();
    const f = plain();
    const model = new SceneModel();
    untilPhase(f, 'flight');
    model.tick(f.state, []);
    expect(skylordOwn(f.fight).phase, 'the role flies').toBe('flight');
    expect(cloudsIn(copy(model.list(f.state, 0))).length, 'no state of the signature, no item').toBe(0);
  });
});
