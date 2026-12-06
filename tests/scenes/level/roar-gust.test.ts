// THE RALLYING ROAR'S GUST, HANDED TO ITS PAINTER (the lead's ruling of Dec 5, 2026, 9:29 AM MT, (2), and his
// order of 2:46 PM MT: "Yours: the scenes piece that hands the gust to its painter"; card W2,
// game-plan/ENEMIES-bosses.md l.497 to l.504; the marks' painter's words of the item, src/world/marks/gust.ts
// and numbers.ts, GUST). Before this the scene listed no gust: the Roar's tell and its strike drew nothing.
// PLAINLY: the ride is the real loop with every real module (the recipe of role-entry-marks.test.ts: the
// wave's clock is put one tick before the Warlord's fight and the fights before it are marked done), with the
// integration bed's rider. THE TEST'S HAND, and nothing else: the knight's health is filled before each tick,
// so that he lives to the Roar's end. No number of the game is typed: every place and every length is read
// from the state of the ride or is the marks' part's own word.
import { afterEach, describe, expect, it } from 'vitest';
import { WARLORD_KEY } from '../../../src/sim/boss/warlord';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { GUST_LIVE, GUST_TELL } from '../../../src/scenes/level/roar-gust';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { GUST } from '../../../src/world/marks/numbers';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy, recorder } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop to a boss's Roar. */
const RIDE_MS = 240_000;

/** What the Warlord's bag says of its Roar (src/sim/boss/warlord.ts, WarlordOwn). */
interface RoarBag { phase: string; attack: string; from: number; until: number; banner: { x: number; y: number }; gust: number }
const bagOf = (fight: BossFight | null): RoarBag | null => (fight !== null && fight.own[WARLORD_KEY] !== undefined ? (fight.own[WARLORD_KEY] as unknown as RoarBag) : null);

const gusts = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'warning' && o.look === GUST.look);

let installed = false;
afterEach(() => {
  if (installed) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  installed = false;
});

/** Rides the Warlord's own level from one tick before its fight to the end of the strike of its first Roar; `painted`: with the marks' painters named. */
function rideToRoar(painted: boolean): { told: number; struck: number; listed: number; laid: number } {
  if (painted) {
    installMarks();
    installed = true;
  }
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
  let told = 0;
  let struck = 0;
  let listed = 0;
  let laid = 0;
  let last = -1;
  let ended = false;
  let tBefore = -1;
  let frontBefore = -1;
  while (state.run.end === null && steps < cap && !ended) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    steps += 1;
    model.tick(state, events);
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const fight = state.boss;
    const bag = bagOf(fight);
    const what = `${where.level} Warlord, tick ${state.clock.tick}`;
    const roars = bag !== null && bag.attack === 'roar' && fight !== null;
    if (roars && bag.phase === 'tell') {
      told += 1;
      const body = state.enemies.find((e) => e.id === fight.enemyId)!;
      for (const alpha of [0, 1]) {
        const got = gusts(copy(model.list(state, alpha)));
        listed += got.length;
        if (!painted) {
          expect(got.length, `${what}: no painter, no gust`).toBe(0);
          continue;
        }
        expect(got.length, `${what}, alpha ${alpha}: one gust in the tell`).toBe(1);
        const g = got[0]!;
        expect(g.form, what).toBe(GUST_TELL);
        // At the banner's foot, number for number.
        expect([g.x, g.y], `${what}: at the banner's foot`).toEqual([bag.banner.x, bag.banner.y]);
        // The body that stands on the foot: its radius where its circle holds the foot, nought where the banner stands alone.
        const on = Math.hypot(body.pos.x - bag.banner.x, body.pos.y - bag.banner.y) <= body.radius;
        expect(g.size, `${what}: the body on the foot`).toBe(on ? body.radius : 0);
        expect(g.t, what).toBeGreaterThanOrEqual(tBefore < 0 ? 0 : tBefore);
        expect(g.t, what).toBeLessThanOrEqual(1);
        expect(g.liveAt, what).toBe(bag.until);
        tBefore = g.t;
      }
    } else if (roars && bag.phase === 'strike') {
      struck += 1;
      expect(bag.gust, `${what}: the rules' front`).toBeGreaterThan(0);
      for (const alpha of [0, 1]) {
        const got = gusts(copy(model.list(state, alpha)));
        listed += got.length;
        if (!painted) {
          expect(got.length, `${what}: no painter, no gust`).toBe(0);
          continue;
        }
        expect(got.length, `${what}, alpha ${alpha}: one gust in the strike`).toBe(1);
        const g = got[0]!;
        expect(g.form, what).toBe(GUST_LIVE);
        expect([g.x, g.y], `${what}: at the banner's foot`).toEqual([bag.banner.x, bag.banner.y]);
        // The ring, named: nothing is laid beyond its wall.
        expect([g.x2, g.y2, g.size2], `${what}: the ring`).toEqual([fight.ring!.x, fight.ring!.y, fight.ring!.r]);
        // The front: the rules' own at the tick's end (alpha 1); at its start the front of the tick before
        // (the strike's first tick has none before it: the rules' own). Never ahead of the rules' front.
        expect(g.size, `${what}, alpha ${alpha}: the front`).toBe(alpha === 1 || frontBefore < 0 ? bag.gust : frontBefore);
        expect(g.size, what).toBeLessThanOrEqual(bag.gust);
        expect(g.endAt, what).toBe(bag.until);
        // The marks' painter answers the item as the scene lists it (no stand-in, no throw), and what it lays
        // lies within the ring's wall, by a part's own reach.
        const rec = recorder();
        expect(layItem(g, rec.sink), `${what}, alpha ${alpha}: the marks' painter answers`).toBe(true);
        laid += rec.parts.length + rec.pictures.length;
        for (const p of rec.parts) expect(Math.hypot(p.x - g.x2, p.y - g.y2) - Math.hypot(p.sx, p.sy), `${what}: a part within the wall`).toBeLessThanOrEqual(g.size2);
      }
      frontBefore = bag.gust;
      if (state.clock.tick + 1 >= bag.until) ended = true;
    } else if (struck === 0) {
      // Before the Roar's strike, outside its tell, no gust is listed.
      expect(gusts(copy(model.list(state, 0))).length, `${what}: outside the Roar`).toBe(0);
    }
  }
  console.log(`roar-gust: ${where.level} Warlord, painters ${painted ? 'named' : 'not named'}: ${steps} steps, the Roar's tell ${told} ticks, its strike ${struck} ticks, ${listed} gusts listed, ${laid} parts laid in the strike, run end ${state.run.end === null ? 'none' : state.run.end.route}`);
  expect(told, 'the ride reached the Roar\'s tell').toBeGreaterThan(0);
  expect(struck, 'the ride reached the Roar\'s strike').toBeGreaterThan(0);
  expect(ended, 'the ride reached the strike\'s last tick').toBe(true);
  return { told, struck, listed, laid };
}

describe('the Rallying Roar\'s gust is handed to the marks\' painter as a warning of the look gust (the lead\'s ruling of Dec 5, 2026, 9:29 AM MT, (2))', () => {
  it('ridden on real modules with the marks\' painters named: at every tick of the tell one gust at the banner\'s foot, and at every tick of the strike one with the rules\' front and the ring', () => {
    const got = rideToRoar(true);
    expect(got.listed).toBe(2 * (got.told + got.struck));
    expect(got.laid, 'the painter laid the gust in the strike').toBeGreaterThan(0);
  }, RIDE_MS);

  it('with no painter of the look no gust is listed: the stand-in draws no ring that grows', () => {
    const got = rideToRoar(false);
    expect(got.listed).toBe(0);
  }, RIDE_MS);
});
