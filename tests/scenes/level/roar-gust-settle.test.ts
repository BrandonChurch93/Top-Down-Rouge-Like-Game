// THE GUST'S SETTLE, CARRIED ON BY THE SCENE (the lead's ruling of Dec 5, 2026, 12:11 PM MT, (1): "the carried
// front goes on by a third of its last step. The share is ONE named number in the rules or the painters own
// table"; his order of 2:46 PM MT for T50: the gust settle, red first, by the marks' painter's
// `gustSettleStepOf` and `gustSettleReachL`, "No paint of the strikes own ticks moves"). Before this the
// scene listed no gust after the strike's last tick: the dust was gone at one step.
// PLAINLY: the ride is the real loop with every real module into the Warlord's first Roar (the recipe of
// roar-gust.test.ts), with the integration bed's rider and the marks' painters named. THE TEST'S HAND, and
// nothing else: the knight's health is filled before each tick. From the strike's last tick the ride goes on
// until no gust is listed. What the painter lays at rest is the marks' own (tests/world/marks/gust-rest.test.ts,
// by a hand-made item); here: that the scene makes that item, tick for tick.
// No number of the game is typed: the share and the reach are the marks' part's own words, the fronts the rules'.
import { afterEach, describe, expect, it } from 'vitest';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { GUST_LIVE } from '../../../src/scenes/level/roar-gust';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { gustSettleReachL, gustSettleStepOf } from '../../../src/world/marks/gust';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { GUST } from '../../../src/world/marks/numbers';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy, recorder } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop to a boss's Roar and past it. */
const RIDE_MS = 240_000;
/** The shares between two ticks the list is read at. No number of the game. */
const ALPHAS = [0, 1 / 2, 1] as const;
/** How near two lengths are one (a rounding of the sums, no number of the game). */
const NEAR = 1e-9;

/** What the Warlord's bag says of its Roar (src/sim/boss/warlord.ts, WarlordOwn). */
interface RoarBag { phase: string; attack: string; from: number; until: number; banner: { x: number; y: number }; gust: number }
const bagOf = (fight: BossFight | null): RoarBag | null => (fight !== null && fight.own[WARLORD_KEY] !== undefined ? (fight.own[WARLORD_KEY] as unknown as RoarBag) : null);
const gusts = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'warning' && o.look === GUST.look);
/** What of a gust's item must stand through the settle. */
const kept = (g: DrawItem): unknown[] => [g.id, g.form, g.x, g.y, g.x2, g.y2, g.size2, g.t, g.liveAt, g.endAt, g.flags];

let installed = false;
afterEach(() => {
  if (installed) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  installed = false;
});

/** Rides the Warlord's own level to the last tick of the strike of its first Roar and on while a gust is listed; `painted`: with the marks' painters named. */
function rideThroughTheSettle(painted: boolean): { rested: number; listed: number; laid: number; ended: string } {
  if (painted) {
    installMarks();
    installed = true;
  }
  const reach = gustSettleReachL();
  expect(reach, 'the kit names a gust').not.toBeNull();
  const stepOf = gustSettleStepOf();
  expect(stepOf, 'the share of the last step is a share').toBeGreaterThan(0);
  const where = fightOf('Warlord', false);
  const row = data.level(where.level);
  const seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  const cap = 2 * ticksOf(row.lengthS);
  let steps = 0;
  let last = -1;
  /** The rules' front at the strike's tick before, and the strike's last tick as the scene listed it at its end. */
  let frontBefore = -1;
  let lastTick: { tick: number; fight: number; front: number; step: number; item: DrawItem | null } | null = null;
  let rested = 0;
  let listed = 0;
  let laid = 0;
  let sizeBefore = -1;
  let ended = '';
  while (state.run.end === null && steps < cap && ended === '') {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    steps += 1;
    model.tick(state, events);
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const tick = state.clock.tick;
    const fight = state.boss;
    const bag = bagOf(fight);
    const what = `${where.level} Warlord, tick ${tick}`;
    const roars = bag !== null && bag.attack === 'roar' && fight !== null && (bag.phase === 'tell' || bag.phase === 'strike');
    if (lastTick === null) {
      if (!roars || bag.phase !== 'strike') continue;
      if (tick + 1 >= bag.until) {
        expect(frontBefore, `${what}: the strike's last tick has a tick before it`).toBeGreaterThan(0);
        const at = gusts(copy(model.list(state, 1)));
        if (painted) expect(at.length, `${what}: one gust at the strike's last tick`).toBe(1);
        lastTick = { tick, fight: fight.fight, front: bag.gust, step: bag.gust - frontBefore, item: at[0] ?? null };
        expect(lastTick.step, `${what}: the front's last step`).toBeGreaterThan(0);
        if (painted) expect(at[0]!.size, `${what}: the front at the strike's last tick is the rules'`).toBe(bag.gust);
        sizeBefore = bag.gust;
      }
      frontBefore = bag.gust;
      continue;
    }
    // AFTER THE STRIKE'S LAST TICK. The fight gone, another, or a Roar again: no gust of the settle is listed.
    if (fight === null || fight.fight !== lastTick.fight || roars) {
      if (!roars) expect(gusts(copy(model.list(state, 0))).length, `${what}: the fight is gone, no gust`).toBe(0);
      ended = fight === null ? 'the fight was gone' : roars ? 'the Warlord roared again' : 'another fight';
      break;
    }
    const k = tick - lastTick.tick;
    let any = false;
    for (const alpha of ALPHAS) {
      const want = lastTick.front + stepOf * lastTick.step * (k - 1 + alpha);
      const got = gusts(copy(model.list(state, alpha)));
      listed += got.length;
      if (!painted) {
        expect(got.length, `${what}: no painter, no gust`).toBe(0);
        if (want < reach!) any = true;
        continue;
      }
      if (!(want < reach!)) {
        expect(got.length, `${what}, alpha ${alpha}: at the settle's reach no gust`).toBe(0);
        continue;
      }
      any = true;
      expect(got.length, `${what}, alpha ${alpha}: one gust at rest`).toBe(1);
      const g = got[0]!;
      expect(g.form, what).toBe(GUST_LIVE);
      // The carried front: from the strike's last front by the named share of its last step a tick.
      expect(Math.abs(g.size - want), `${what}, alpha ${alpha}: the carried front`).toBeLessThan(NEAR);
      expect(g.size, `${what}, alpha ${alpha}: never back`).toBeGreaterThanOrEqual(sizeBefore);
      expect(g.size, `${what}, alpha ${alpha}: under the reach`).toBeLessThan(reach!);
      sizeBefore = g.size;
      // The banner, the ring and every other word of the item: as the strike's last tick had them.
      expect(kept(g), `${what}, alpha ${alpha}: the item's other words`).toEqual(kept(lastTick.item!));
      // The marks' painter answers the item (no stand-in, no throw), and what it lays lies within the ring's wall.
      const rec = recorder();
      expect(layItem(g, rec.sink), `${what}, alpha ${alpha}: the marks' painter answers`).toBe(true);
      laid += rec.parts.length + rec.pictures.length;
      for (const p of rec.parts) expect(Math.hypot(p.x - g.x2, p.y - g.y2) - Math.hypot(p.sx, p.sy), `${what}: a part within the wall`).toBeLessThanOrEqual(g.size2);
    }
    if (any) rested += 1;
    else ended = 'the reach';
  }
  console.log(`roar-gust-settle: ${where.level} Warlord, painters ${painted ? 'named' : 'not named'}: ${steps} steps; the strike's last tick ${lastTick?.tick ?? -1}, front ${lastTick?.front ?? 0}, last step ${lastTick?.step ?? 0}; share ${stepOf}, reach ${reach}; ${rested} ticks at rest, ${listed} gusts listed, ${laid} parts laid; ended by: ${ended}`);
  expect(lastTick, 'the ride reached the strike\'s last tick').not.toBeNull();
  return { rested, listed, laid, ended };
}

describe('the gust settles after the Rallying Roar\'s strike: the scene carries its front on (the lead\'s ruling of Dec 5, 2026, 12:11 PM MT)', () => {
  it('ridden on real modules with the marks\' painters named: after the strike\'s last tick one gust a picture, its front carried on by the named share of its last step, to the settle\'s reach and no further', () => {
    const got = rideThroughTheSettle(true);
    expect(got.ended, 'the settle ran to its reach').toBe('the reach');
    expect(got.rested, 'ticks at rest').toBeGreaterThan(0);
    expect(got.laid, 'parts laid at rest').toBeGreaterThan(0);
  }, RIDE_MS);

  it('with no painter of the look no gust is listed in the settle either', () => {
    const got = rideThroughTheSettle(false);
    expect(got.listed).toBe(0);
    expect(got.rested, 'ticks the settle would have run').toBeGreaterThan(0);
  }, RIDE_MS);
});
