// LAND 2, a difference of the build from the plan, D9 (found on the way of the keeper's row O2397, "the
// Plunderer's place in its block"): ON THE OPEN FIELD A GOLD RUNNER THE KNIGHT RIDES AWAY FROM IS TAKEN BY THE
// FAR REMOVAL WHILE ITS ESCAPE CLOCK STILL RUNS.
//
// The plan: game-plan/ENEMIES-behaviours.md l.29 ("A regular that is not attacking and meets
// `despawn_far_margin_L` continuously for `despawn_far_delay_s` ... is removed without reward. ... Do not cull
// an active edge-cued attack or a Plunderer in its own escape sequence"), l.488 ("Start
// `gold_runner_escape_s` from `BALANCE.md` on first visible entry. Do not escape before that clock expires.
// ... When eligible, only crossing an authored gate on a walled field or reaching off-camera in Open Field
// finishes the escape. ... no disappearance short of it"); game-plan/BALANCE.md l.197 ("flees, escapes after
// 20 s off screen").
//
// The build as it stands: the far removal (src/sim/enemies/index.ts, cleanUp) spares a Plunderer between
// walls alone (its PICK there: "a Plunderer between walls is not taken by the far removal"); on the Open
// Field it takes it as any ordinary body. The Plunderer's own hand takes no step off the camera while its
// clock runs (src/sim/enemies/plunderer.ts, fleeWay) and comes no nearer either, so a knight who rides the
// other way leaves it past the margin, and it is gone, with no word of an escape, before the clock is over.
// MEASURED on the ride of LA2.10 by the bed's fighter: its three Stags left 509, 571 and 590 ticks after
// they were first seen, whole of health, in no fight; and by this test.
// THE CURE is in the enemies' folder (src/sim/enemies/index.ts, enemies_builder).
//
// CARRIED AS AN EXPECTED FAIL (the lead's rule R47: "a land head rides a round only green. Each difference is
// an expected fail (it.fails) named EXPECTED FAIL Dn (plan lines; whose cure it is): what it holds ...; each
// place has its row in tests/tools/skips.list.ts in the same sha ... The owner of the cure takes mark and row
// out in the sha of the cure"). It fails for its own reason: the tests beside it hold that the Stag is seen,
// is not killed, and stands its whole clock beside a knight who stands. TO LIFT IT: write `it` for
// `it.fails`, take EXPECTED FAIL and its brackets out of the name, and take its row out of the kept list.
// LIFTED (Dec 9, 2026, 8:25 PM MT, c608199a, "D9 is cured: Land 2's expected fail is a plain test, its row out of the
// kept list"): the cure is the enemies' (src/sim/enemies/index.ts, cleanUp: "on any field (l.29, \"Do not cull
// ... a Plunderer in its own escape sequence\"; row O2466)"); the mark and its row are out here, and the three
// tests below are plain tests. What is written above of the build is how it stood before that cure.
//
// THE FLOOR OF THE CLOCK (the keeper's row O3633): "not gone before its clock is over" is held of a ride that
// REACHED the clock's end: the tick the Stag left, or with a Stag that stands still the last tick ridden, is
// no sooner than the tick its clock is over. A ride that ended sooner says nothing of the clock, and is red.
//
// The bed is the real loop with the real modules but the director, the weapons and the cards (their stubs: no
// wave, no shot and no hand of cards, so the Stag is alone with the knight), on the first level of Land 2, from the one
// that first meets the runner on, whose field is the Open Field; the Stag is put into the knight's view by
// the enemies' own `spawn`. The test is not about the view: its bed lies at a view of one by name
// (ZOOM_NONE). No number of the game is typed: the clock is the data's by name.
import { describe, expect, it } from 'vitest';
import { ZOOM_NONE, buildModules, createSim, levelId, stubModules } from '../../../src/sim/index';
import type { Enemy, InputBody } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/loop/index';
import { goldLessonLevel, goldRunner } from '../../../src/sim/director/plan-of-level';
import type { Play } from '../../../src/sim/enemies/plunderer';
import { OPEN_FIELD, mapShape } from '../../../src/sim/field/maps';
import { BED_SEEDS, data, start } from '../../sim/integration/bed';
import { RUNNER_ROLE, land, levelAt } from './ride';

/** The time limit of a test of this file, in the machine's milliseconds: it rides the real loop; no number of the game. */
const LIMIT_MS = 240_000;
/** Counts and words of the tests, no number of the game. */
const NONE = 0;
const ONE = 1;
const FIRST = 0;
/** How far from the knight the Stag is put, in parts of the view's width: inside the view. */
const VIEW_PART = 4;
/** The knight's stick at full tilt away from the Stag, and let go. */
const AWAY: InputBody[] = [{ type: 'steer', x: -ONE, y: NONE }];
const STANDS: InputBody[] = [{ type: 'steer', x: NONE, y: NONE }];

interface Ridden {
  /** The tick the Stag's hand first saw it in the view; -1 if never. */
  seenAt: number;
  /** The tick the Stag was first found gone; -1 if it stood to the last tick ridden. */
  goneAt: number;
  /** The first tick its clock is over. */
  over: number;
  /** The last tick ridden. */
  last: number;
  /** True when its leaving is noted as a kill the knight earned. */
  killed: boolean;
  /** The knight's health at the end, of his most. */
  riderHp: number;
}

/**
 * Every real module but three: no waves come (the director's stub), no weapon fires and no hand of cards
 * opens (the weapons' stub and the cards'), so that the Stag is alone with the knight and the clock of the
 * world does not stand for an overlay.
 */
function modules(): ReturnType<typeof buildModules> {
  const stubs = stubModules();
  return { ...buildModules(), director: stubs.director, weapons: stubs.weapons, cards: stubs.cards };
}

/** The real loop on the land's first Open Field level that has a gold runner. */
function simOf(): Sim {
  const lesson = goldLessonLevel(data, levelAt(FIRST).landCode);
  if (lesson === null) throw new Error('the land has no gold runner');
  for (const row of land.levels) {
    if (row.level < lesson) continue;
    const sim = createSim({ ...start, fieldZoomStart: ZOOM_NONE, level: levelId({ land: land.number, level: row.level }) }, BED_SEEDS[FIRST], 'computer', modules());
    if (mapShape(sim.state) === OPEN_FIELD) return sim;
  }
  throw new Error('the land has no Open Field level with a gold runner');
}

/** One Stag put into the view; the knight steers as told until the Stag is gone or its clock is over by a second. */
function ride(inputs: InputBody[]): Ridden {
  const sim = simOf();
  const { state, ctx } = sim;
  const clock = ctx.ticks(ctx.data.number('gold_runner_escape_s'));
  // To the live field (a loop with a bound: the clock's own length is more than any opening asks).
  for (let i = NONE; i < clock && state.run.phase !== 'live'; i += ONE) sim.step([]);
  expect(state.run.phase).toBe('live');
  const runner = goldRunner(sim.data, sim.data.level(state.meta.start.level));
  if (runner === null) throw new Error('the level has no gold runner');
  const e: Enemy = ctx.modules.enemies.spawn(state, ctx, { body: runner.id, form: 'regular', pos: { x: state.rider.pos.x + state.view.w / VIEW_PART, y: state.rider.pos.y }, hpMult: ONE, hp: null, slot: -ONE });
  expect([e.role, e.gone]).toEqual([RUNNER_ROLE, false]);
  let seenAt = -ONE;
  let goneAt = -ONE;
  const most = clock + ctx.ticks(ONE) + ctx.ticks(ONE);
  for (let i = NONE; i < most && goneAt < NONE; i += ONE) {
    sim.step(inputs);
    const play = e.ai['plunderer'] as Play | undefined;
    if (!e.gone && play !== undefined && play.seenAt >= NONE) seenAt = play.seenAt;
    if (e.gone) goneAt = state.clock.tick;
    if (seenAt >= NONE && state.clock.tick > seenAt + clock + ctx.ticks(ONE)) break;
  }
  const left = state.departed.find((d) => d.enemyId === e.id);
  return { seenAt, goneAt, over: seenAt + clock, last: state.clock.tick, killed: left?.credit === true, riderHp: state.rider.hp / state.rider.maxHp };
}

/** The tick the ride says of the Stag's clock: the tick it left, or with a Stag that stands still the last tick ridden. */
const stoodTo = (r: Ridden): number => (r.goneAt >= NONE ? r.goneAt : r.last);

describe('Land 2, the Open Field: the Relic Stag is not taken from the field while its escape clock runs (ENEMIES-behaviours.md l.29, l.488; the keeper\'s row O2397)', () => {
  it('beside a knight who stands, the Stag is seen, is not killed, and is not gone before its clock is over', { timeout: LIMIT_MS }, () => {
    const r = ride(STANDS);
    expect(r.seenAt).toBeGreaterThanOrEqual(NONE);
    expect(r.killed).toBe(false);
    expect(r.riderHp).toBeGreaterThan(NONE);
    expect(stoodTo(r), 'the tick the Stag left, or the last tick ridden with it standing').toBeGreaterThanOrEqual(r.over);
  });

  it('ridden away from at full tilt, the Stag is seen and is not killed, and the knight lives', { timeout: LIMIT_MS }, () => {
    const r = ride(AWAY);
    expect(r.seenAt).toBeGreaterThanOrEqual(NONE);
    expect(r.killed).toBe(false);
    expect(r.riderHp).toBeGreaterThan(NONE);
  });

  it('ridden away from at full tilt, the Stag is not gone before its clock is over', { timeout: LIMIT_MS }, () => {
    const r = ride(AWAY);
    expect(r.seenAt, 'the Stag is seen, so its clock runs').toBeGreaterThanOrEqual(NONE);
    expect(stoodTo(r), 'the tick the Stag left, or the last tick ridden with it standing').toBeGreaterThanOrEqual(r.over);
  });
});
