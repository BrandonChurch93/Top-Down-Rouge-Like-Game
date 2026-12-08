// THE NEUTRAL GROUNDS OF A FIGHT, HANDED TO THEIR PAINTER (the mapper's row O1835: "The scene does not read
// `BossFight.grounds` yet: Crossed Graft's seam stays unseen until it does"; the contract's word,
// src/sim/contract/types.ts, FightGround and BossFight.grounds, read with groundsOf; the card,
// game-plan/boss-cards/LA2-blackwood-weald.md l.32 to l.34: "A dashed seam ... has hoof ticks on both sides",
// "Ride across the marked seam"). Before this the scene listed nothing of a ground.
//
// WHAT IS HELD: for each ground the fight says, ONE item of the row `warning` whose look is the ground's
// kind, where a painter is named for that look BY A LINE OF ITS OWN (as the facing mark's is asked: the
// marks' painter of every warning answers a look it does not know with its plain circle, which is no seam);
// the ground's id; its shape's word and its geometry in the fields a weapon's shape has them in
// (src/contracts/world.ts, WorldItem.shape); `since`, `until`, `state` and `stateSince` the ground's own;
// `value` its side, 0 where none is told; under every danger mark, missile, body and the knight. None where
// the fight says none, on the very step the ground leaves the list; none where no painter of the look is named.
//
// PLAINLY: the first ride is the real loop with every real module (the recipe of fox-trail.test.ts: the
// wave's clock is put one tick before the Breaker's fight and the fights before it are marked done), with
// the integration bed's rider and the contract's own switch RunStart.keptAlive, as breaker-la2-ride.test.ts
// rides it. The painter of the look is THIS TEST'S OWN, named for the ride and taken back after it: no
// painter of the game draws a seam yet. The second clause is THE TEST'S HAND on a real state: grounds of the
// three other shapes laid by the rules' own hand (src/sim/boss/grounds.ts, showGround) and taken out again.
// No number of the game is typed: every place and every length is read from the state or from the data.
import { afterEach, describe, expect, it } from 'vitest';
import type { WorldItem, WorldPainter } from '../../../src/contracts/world';
import { SEAM_KIND, crossedGraft } from '../../../src/sim/boss/breaker-la2';
import { hideGround, showGround } from '../../../src/sim/boss/grounds';
import { ticksOf } from '../../../src/sim/contract/index';
import type { FightGround, State } from '../../../src/sim/contract/index';
import { buildModules, createSim, groundsOf } from '../../../src/sim/index';
import { FLAG } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, register, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy, recorder } from './run';

/** This file's own time limit for one ride of the real loop, in milliseconds. No number of the game. */
const RIDE_MS = 240_000;
/** Where between two ticks a picture is asked: at the tick's first moment, between, at its last. No measure of the game. */
const ALPHAS = [0, 0.5, 1];
/** The role's name in the data's list of a level's fights. */
const BREAKER = 'Breaker';

/** This test's own painter of a ground's look: it lays nothing and counts what it is handed. */
let handed = 0;
const painter: WorldPainter = (_item: WorldItem) => {
  handed += 1;
};

let named: string[] = [];
let marks = false;
/** Names the marks' painters, and this test's painter for each look given by a line of its own. */
function name(looks: readonly string[]): void {
  installMarks();
  marks = true;
  for (const look of looks) register('warning', look, ANY, painter);
  named = [...looks];
}
afterEach(() => {
  for (const look of named) unregister('warning', look, ANY);
  named = [];
  if (marks) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  marks = false;
});

/** The items of the grounds in a list: the warnings whose look is one of the looks given. */
const groundsIn = (list: readonly DrawItem[], looks: readonly string[]): DrawItem[] => list.filter((o) => o.kind === 'warning' && looks.includes(o.look));

/** A ride's start one tick before the Breaker's fight of the signature's land, on every real module. */
function atTheFight(seed: number): { state: State; step: () => void; model: SceneModel; cap: number; what: string } {
  const where = fightOf(BREAKER, false, crossedGraft().land);
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false, keptAlive: true }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  return {
    state, model, cap: 2 * ticksOf(row.lengthS), what: `${where.level} ${BREAKER}, seed ${seed}`,
    step: () => {
      const events = sim.step(rider.inputs(state)).events;
      model.tick(state, events);
    },
  };
}

/** One ground's item, field for field, as the rules say the ground at this tick. */
function expectGround(it: DrawItem, g: FightGround, what: string): void {
  expect(it.id, `${what}: the ground's id`).toBe(g.id);
  expect(it.form, `${what}: no form`).toBe('');
  const s = g.shape;
  expect(it.shape, `${what}: the word of its shape`).toBe(s.kind);
  if (s.kind === 'capsule') expect([it.x, it.y, it.x2, it.y2, it.size], `${what}: a capsule's two ends and its radius`).toEqual([s.x0, s.y0, s.x1, s.y1, s.r]);
  else if (s.kind === 'circle') expect([it.x, it.y, it.size], `${what}: a circle's middle and its radius`).toEqual([s.x, s.y, s.r]);
  else if (s.kind === 'ring') expect([it.x, it.y, it.size, it.size2], `${what}: a ring's middle and its two radii`).toEqual([s.x, s.y, s.rOuter, s.rInner]);
  else expect([it.x, it.y, it.size, it.size2, it.angle, it.arc], `${what}: a sector's middle, its two radii, its way and its half angle`).toEqual([s.x, s.y, s.rOuter, s.rInner, s.dir, s.halfAngle]);
  expect([it.since, it.until], `${what}: the tick it is shown from and the tick it is over`).toEqual([g.since, g.until]);
  expect([it.state, it.stateSince], `${what}: its state and the tick it was written`).toEqual([g.state, g.stateSince]);
  expect(it.value, `${what}: its side, nought where none is told`).toBe(g.side ?? 0);
}

/** A ground's item lies under the first danger mark, missile, body and the knight of the list. */
function expectUnder(list: readonly DrawItem[], it: DrawItem, what: string): void {
  const at = list.indexOf(it);
  for (const kind of ['hazard', 'shot', 'enemy', 'rider'] as const) {
    const first = list.findIndex((o) => o.kind === kind);
    if (first >= 0) expect(at, `${what}: the ground under the first ${kind}`).toBeLessThan(first);
  }
}

describe('a fight\'s neutral grounds are handed to their painter as warnings whose look is the ground\'s kind (the mapper\'s row O1835)', () => {
  it('ridden on real modules into the Breaker of the seam\'s land with a painter named for the seam: at every tick the rules say the seam, one item that is that seam; none at a tick they say none; none where no painter of the look is named', () => {
    let told = 0;
    let bare = 0;
    let listed = 0;
    let unnamed = 0;
    const states = new Set<string>();
    let rode = '';
    for (const seed of BED_SEEDS) {
      name([SEAM_KIND]);
      const ride = atTheFight(seed);
      const { state, model } = ride;
      let gone = false;
      let last = -1;
      for (let steps = 0; steps < ride.cap && state.run.end === null && !gone; steps++) {
        ride.step();
        if (state.clock.tick === last) continue;
        last = state.clock.tick;
        const said = groundsOf(state.boss);
        const what = `${ride.what}, tick ${state.clock.tick}`;
        if (said.length === 0) {
          bare += 1;
          expect(groundsIn(copy(model.list(state, 0)), [SEAM_KIND]).length, `${what}: no ground in the rules, none in the picture`).toBe(0);
          // The ride has done its work once a seam that was crossed is gone again.
          if (states.size > 1) gone = true;
          continue;
        }
        told += 1;
        for (const g of said) states.add(g.state ?? '');
        for (const alpha of ALPHAS) {
          const list = copy(model.list(state, alpha));
          const got = groundsIn(list, [SEAM_KIND]);
          listed += got.length;
          expect(got.length, `${what}, alpha ${alpha}: one item a ground`).toBe(said.length);
          said.forEach((g, k) => {
            expect(got[k]!.look, `${what}: the ground's kind is the look`).toBe(g.kind);
            expectGround(got[k]!, g, `${what}, alpha ${alpha}`);
            expectUnder(list, got[k]!, `${what}, alpha ${alpha}`);
            // The painter named for the look is the one the item is laid by: no stand-in, no painter of every warning.
            const before = handed;
            expect(layItem(got[k]!, recorder().sink), `${what}, alpha ${alpha}: a painter answers`).toBe(true);
            expect(handed - before, `${what}, alpha ${alpha}: the painter of the look is handed the item, once`).toBe(1);
          });
        }
        // With the marks' painters named and none named for the look itself, nothing of the ground is listed.
        unregister('warning', SEAM_KIND, ANY);
        unnamed += groundsIn(copy(model.list(state, 0)), [SEAM_KIND]).length;
        register('warning', SEAM_KIND, ANY, painter);
      }
      rode += ` seed ${seed}: ${told} told`;
      if (told > 0) break;
    }
    console.log(`fight-grounds:${rode}; ${bare} ticks without a ground, ${listed} items listed, states [${[...states].join(', ')}], ${unnamed} listed with no painter of the look`);
    expect(told, 'over the bed\'s seeds a seam was shown').toBeGreaterThan(0);
    expect(listed, 'an item for each ground at each picture').toBe(ALPHAS.length * told);
    expect(unnamed, 'no painter of the look, no item').toBe(0);
  }, RIDE_MS * BED_SEEDS.length);

  it('the test\'s hand on a real state of the fight: a ground of each other shape, three at once, is listed in the fight\'s order with its own geometry; Reduce motion is said on each; taken out, each is gone at once', () => {
    name([SEAM_KIND]);
    const ride = atTheFight(BED_SEEDS[0]);
    const { state, model } = ride;
    for (let steps = 0; steps < ride.cap && state.run.end === null && state.boss?.stage !== 'fight'; steps++) ride.step();
    const fight = state.boss!;
    expect(fight?.stage, `${ride.what}: the ride came to the fight`).toBe('fight');
    expect(groundsOf(fight).length, 'the fight says no ground of its own yet').toBe(0);
    // THE TEST'S HAND: three grounds about the knight, each length the boss's own radius, each tick the
    // state's own or the ride's cap, the way from the knight to the boss; laid by the rules' hand and by no rule.
    const p = state.rider.pos;
    const body = state.enemies.find((e) => e.id === fight.enemyId)!;
    expect(body, `${ride.what}: the boss's body`).toBeDefined();
    const len = body.radius;
    const tick = state.clock.tick;
    const until = tick + ride.cap;
    const laid: FightGround[] = [
      { id: 0, kind: SEAM_KIND, shape: { kind: 'circle', x: p.x, y: p.y, r: len }, since: tick, until },
      { id: 1, kind: SEAM_KIND, shape: { kind: 'ring', x: p.x, y: p.y, rInner: len, rOuter: len + len }, since: tick, until, state: 'crossed', stateSince: tick },
      { id: 2, kind: SEAM_KIND, shape: { kind: 'sector', x: p.x, y: p.y, rInner: len, rOuter: len + len, dir: Math.atan2(body.pos.y - p.y, body.pos.x - p.x), halfAngle: Math.PI / 4 }, since: tick, until },
    ];
    for (const g of laid) showGround(fight, g);
    for (const reduce of [false, true]) {
      model.setReduceMotion(reduce);
      const list = copy(model.list(state, 0));
      const got = groundsIn(list, [SEAM_KIND]);
      expect(got.length, 'one item a ground').toBe(laid.length);
      laid.forEach((g, k) => {
        expectGround(got[k]!, g, `ground ${g.id} (${g.shape.kind})`);
        expectUnder(list, got[k]!, `ground ${g.id}`);
        expect((got[k]!.flags & FLAG.reduceMotion) !== 0, `ground ${g.id}: Reduce motion ${reduce ? 'on' : 'off'} is said on it`).toBe(reduce);
      });
    }
    model.setReduceMotion(false);
    // A ground of a look no painter is named for is not listed, the others are.
    const other = `${SEAM_KIND}.unnamed`;
    showGround(fight, { ...laid[0]!, id: laid.length, kind: other });
    expect(groundsIn(copy(model.list(state, 0)), [SEAM_KIND, other]).map((o) => o.look), 'the look no painter answers is left out').toEqual(laid.map((g) => g.kind));
    hideGround(fight, laid.length);
    // Taken out one by one: each is gone from the very next list, with no tick between.
    for (let k = laid.length - 1; k >= 0; k--) {
      hideGround(fight, laid[k]!.id);
      expect(groundsIn(copy(model.list(state, 0)), [SEAM_KIND]).map((o) => o.id), `ground ${laid[k]!.id} taken out`).toEqual(laid.slice(0, k).map((g) => g.id));
    }
    expect(fight.grounds, 'the key is gone with the last ground').toBeUndefined();
  }, RIDE_MS);
});
