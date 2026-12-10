// THE FOX'S DUST TRAIL, HANDED TO ITS PAINTER (the lead's order of Dec 6, 2026, 1:47 PM MT: "THE DUST TRAIL OF
// THE FOX IS LISTED BY NO BUILDER OF THE SCENE ... A player meets the Fox today with no trail before his Head
// Off", and his yes of 2:14 PM MT to the three picks named below; card game-plan/boss-cards/
// LA1-borderland-keep.md l.175 to l.178, Head Off: "a faint dust trail (neutral, not the danger colour) shows
// the path the Runner will take", "the trail is never a lie"; the seam's word, src/contracts/world.ts,
// WorldItem.path; the painter's words of the item, src/world/marks/trail.ts l.5 to l.7: "an item of the row
// `warning` with the look `trail`: `x`, `y` the Runner's shown place, `size` its body's radius, and `path`,
// the places it will stand on, nearest first, as the rules hold them"). Before this the scene listed no trail.
// PLAINLY: the ride is the real loop with every real module (the recipe of roar-gust.test.ts: the wave's clock
// is put one tick before the Fox's fight and the fights before it are marked done), with the integration
// bed's rider. THE TEST'S HAND, and nothing else: the knight's health is filled before each tick. No number of
// the game is typed: every place and every length is read from the state of the ride, from the data, or is
// the marks' part's own word. The view is not this test's matter: the ride's is the data's own.
import { afterEach, describe, expect, it } from 'vitest';
import { HEAD_OFF_KEY, headOff } from '../../../src/sim/boss/runner-la1';
import { ticksOf } from '../../../src/sim/contract/index';
import type { BossFight, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { layItem } from '../../../src/scenes/level/table';
import { ANY, unregister } from '../../../src/world/index';
import { MARK_ROWS, installMarks } from '../../../src/world/marks/index';
import { TRAIL } from '../../../src/world/marks/numbers';
import { fightOf } from '../../sim/boss/role-helpers';
import { BED_SEEDS, EveryTickRider, data, start } from '../../sim/integration/bed';
import { copy, recorder } from './run';

/** This file's own time limit, in milliseconds: it rides the real loop to a boss's flight. */
const RIDE_MS = 240_000;
/** The land whose Runner is the Fox: the signature's own word (src/sim/boss/runner-la1.ts, headOff). */
const FOX_LAND = headOff().land;
/** Where between two ticks a picture is asked: at the tick's first moment, between, at its last. No measure of the game. */
const ALPHAS = [0, 0.5, 1];

interface Place { x: number; y: number }
/** What the Fox's bag says (src/sim/boss/runner-la1.ts, HeadOffOwn): the places ahead of it, nearest first. */
const trailOf = (fight: BossFight | null): Place[] | null => {
  const bag = fight === null ? undefined : (fight.own[HEAD_OFF_KEY] as unknown as { trail?: Place[] } | undefined);
  return bag && Array.isArray(bag.trail) ? bag.trail : null;
};

const trails = (list: readonly DrawItem[]): DrawItem[] => list.filter((o) => o.kind === 'warning' && o.look === TRAIL.look);

let installed = false;
afterEach(() => {
  if (installed) for (const [kind, look] of MARK_ROWS) unregister(kind, look, ANY);
  installed = false;
});

/**
 * Rides the Fox's own level from one tick before its fight until its trail has been told as many ticks as
 * twice the trail's own length in ticks (fox.path_preview_s), or to the ride's cap; `painted`: with the
 * marks' painters named.
 */
function rideToTrail(painted: boolean): { told: number; bare: number; listed: number; laid: number; longest: number } {
  if (painted) {
    installMarks();
    installed = true;
  }
  const where = fightOf('Runner', false, FOX_LAND);
  const row = data.level(where.level);
  const seed = BED_SEEDS[0];
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state: State = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = new EveryTickRider(seed);
  const model = new SceneModel();
  const cap = 2 * ticksOf(row.lengthS);
  const enough = 2 * ticksOf(data.number('fox.path_preview_s'));
  let steps = 0;
  let told = 0;
  let bare = 0;
  let listed = 0;
  let laid = 0;
  let longest = 0;
  let last = -1;
  while (state.run.end === null && steps < cap && told < enough) {
    state.rider.hp = state.rider.maxHp;
    const events = sim.step(rider.inputs(state)).events;
    steps += 1;
    model.tick(state, events);
    if (state.clock.tick === last) continue;
    last = state.clock.tick;
    const fight = state.boss;
    const places = trailOf(fight);
    const what = `${where.level} Runner, tick ${state.clock.tick}`;
    if (fight === null || places === null || places.length === 0) {
      // No fight, a bag with no trail, or a trail with no place (the Fox does not flee): nothing is listed.
      bare += 1;
      expect(trails(copy(model.list(state, 0))).length, `${what}: no trail in the rules, none in the picture`).toBe(0);
      continue;
    }
    told += 1;
    longest = Math.max(longest, places.length);
    const body = state.enemies.find((e) => e.id === fight.enemyId)!;
    expect(body, `${what}: the Runner's body`).toBeDefined();
    for (const alpha of ALPHAS) {
      const list = copy(model.list(state, alpha));
      const got = trails(list);
      listed += got.length;
      if (!painted) {
        expect(got.length, `${what}: no painter, no trail`).toBe(0);
        continue;
      }
      expect(got.length, `${what}, alpha ${alpha}: one trail`).toBe(1);
      const t = got[0]!;
      // The places: the state's own list as it stands, handed and not copied.
      expect(t.path, `${what}, alpha ${alpha}: the rules' own list`).toBe(places);
      // The Runner's shown place: where its body is drawn in this very picture, number for number.
      const drawn = list.find((o) => o.kind === 'enemy' && o.id === body.id);
      if (drawn) expect([t.x, t.y], `${what}, alpha ${alpha}: at the Runner's shown place`).toEqual([drawn.x, drawn.y]);
      expect(Math.hypot(t.x - (body.prev.x + (body.pos.x - body.prev.x) * alpha), t.y - (body.prev.y + (body.pos.y - body.prev.y) * alpha)), `${what}, alpha ${alpha}: between its place of the tick before and this tick's`).toBeLessThanOrEqual(Number.EPSILON * Math.max(Math.abs(t.x), Math.abs(t.y), body.radius));
      // Its body's radius.
      expect(t.size, `${what}: the Runner's radius`).toBe(body.radius);
      // Neutral dust on the ground: under every danger mark, every missile, every body and the knight.
      const at = list.indexOf(t);
      for (const kind of ['hazard', 'shot', 'enemy', 'rider'] as const) {
        const first = list.findIndex((o) => o.kind === kind);
        if (first >= 0) expect(at, `${what}, alpha ${alpha}: the trail under the first ${kind}`).toBeLessThan(first);
      }
      // The marks' painter answers the item as the scene lists it (no stand-in, no throw).
      const rec = recorder();
      expect(layItem(t, rec.sink), `${what}, alpha ${alpha}: the marks' painter answers`).toBe(true);
      laid += rec.parts.length + rec.pictures.length;
    }
  }
  console.log(`fox-trail: ${where.level} Runner, painters ${painted ? 'named' : 'not named'}: ${steps} steps, ${told} ticks with a trail (the longest of ${longest} places), ${bare} without, ${listed} trails listed, ${laid} parts laid`);
  expect(told, 'the ride reached the Fox\'s flight: a trail in the rules').toBe(enough);
  return { told, bare, listed, laid, longest };
}

describe('the Fox\'s dust trail is handed to the marks\' painter as a warning of the look trail (the lead\'s order of Dec 6, 2026, 1:47 PM MT)', () => {
  it('ridden on real modules with the marks\' painters named: at every tick the rules hold a trail, one item at the Runner\'s shown place with the rules\' own places, under every mark and body; none where they hold none', () => {
    const got = rideToTrail(true);
    expect(got.listed).toBe(ALPHAS.length * got.told);
    expect(got.longest, 'the trail has places to lay').toBeGreaterThan(1);
    expect(got.laid, 'the painter laid dust').toBeGreaterThan(0);
  }, RIDE_MS);

  it('with no painter of the look no trail is listed: no stand-in is drawn for it', () => {
    const got = rideToTrail(false);
    expect(got.listed).toBe(0);
  }, RIDE_MS);
});
