// THE HIERARCH'S OWN FIGHT WITH THE PLACE OF ITS STANDARD, ON THE REAL LOOP (the keeper's row O621: "UNKNOWN:
// the Hierarch's own fight with SIGNS B's place"; written Dec 9, 2026). kit/addenda/014-the-hierarchs-standard.md,
// rules 5, 7 and 9, were built as a seam of the role (warlord.ts, WarlordSeams.place) and proven on a fixture
// with a place of the test's own (tests/sim/boss/warlord-place.test.ts); the land's signature finds the place
// (warlord-la8.ts, standardPlace; tests/sim/boss/warlord-la8-fields.test.ts). Here the two ride together: the
// real loop, buildModules and no stub, the land's own Warlord in its own fight, plain and stronger, and
// what a player would see of the three rules:
//   - rule 5: "walks to the standard's place at Slow" and "starts no attack on the walk. Its loop starts on
//     the tick it stands on the place";
//   - rule 7: "On the place it stands": it "does not hang back", and "warlord.keep_L moves it in no rest";
//   - rule 9: "The role's banner is this standard, and its place is the standard's place".
// The knight is the bed's kiter, kept alive (his health is written full on every step); the fight is ridden
// to its end or for half the level's length, a time of the data. No number of the game is typed.
import { describe, expect, it, vi } from 'vitest';
import { warlordKit, warlordOwn } from '../../../src/sim/boss/warlord';
import { squareOwn } from '../../../src/sim/boss/warlord-la8';
import { ticksOf } from '../../../src/sim/contract/index';
import type { Vec } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import { NEAR, fightOf } from './role-helpers';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1: at least 240,000 for a test that rides the real loop). No number of the game.
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const SEED = BED_SEEDS[0];
/** The land of the Hierarch: where the signature that gives a place is the Warlord's. */
const LAND = 8;

const away = (a: Vec, b: Vec): number => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

type Seen = {
  where: string;
  /** The place the land's signature found, and the place the role keeps: null where none. */
  found: Vec | null;
  kept: Vec | null;
  /** The ticks of the walk to the place, the farthest it moved in one of them, and how far it then stood from the place. */
  walk: number;
  farthest: number;
  /** Its marks not spent, the ticks it stood open, and the ticks an attack was named, on the walk. */
  walkMarks: number;
  walkOpen: number;
  walkAttacks: number;
  /** How far from the place it stood on the first tick after the walk; -1 where the walk did not end. */
  arrived: number;
  /** The phase of that tick. */
  then: string;
  /** The ticks of its rests, those it stood on the place in, and those in which it stood farther from the place than the tick before. */
  rests: number;
  restsOn: number;
  restsAway: number;
  /** The ticks the banner stood planted, and the farthest it then stood from the place. */
  planted: number;
  bannerOff: number;
  /** The phases it went through, each once, in order of first sight. */
  phases: string[];
};

function ride(strong: boolean): Seen {
  const where = fightOf('Warlord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new EveryTickRider(SEED);
  // The guard of the ride: half as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS) / 2;
  // The Slow stride of the role's own kit, in L a tick.
  const slow = warlordKit(data, LAND).walkLs / data.stepHz;
  const seen: Seen = {
    where: where.level, found: null, kept: null, walk: 0, farthest: 0, walkMarks: 0, walkOpen: 0, walkAttacks: 0, arrived: -1, then: '',
    rests: 0, restsOn: 0, restsAway: 0, planted: 0, bannerOff: 0, phases: [],
  };
  let last: Vec | null = null;
  let walking = false;
  for (let steps = 0, ridden = 0; state.run.end === null && ridden < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    sim.step(rider.inputs(state));
    if (state.clock.tick === tick) continue;
    ridden += 1;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight') continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) break;
    const own = warlordOwn(fight);
    if (!seen.phases.includes(own.phase)) seen.phases.push(own.phase);
    const sq = squareOwn(fight).place;
    seen.found = sq === null ? null : { x: sq.x, y: sq.y };
    seen.kept = own.place === null ? null : { x: own.place.x, y: own.place.y };
    const place = own.place;
    const moved = last === null ? 0 : away(body.pos, last);
    if (own.phase === 'toPlace') {
      walking = true;
      seen.walk += 1;
      seen.farthest = Math.max(seen.farthest, moved);
      seen.walkMarks += state.hazards.filter((h) => h.owner === 'boss' && h.ownerId === body.id && h.phase !== 'spent').length;
      if (fight.open) seen.walkOpen += 1;
      if (own.attack !== '') seen.walkAttacks += 1;
    } else if (walking && place !== null) {
      walking = false;
      seen.arrived = away(body.pos, place);
      seen.then = own.phase;
    }
    if (own.phase === 'rest' && place !== null) {
      seen.rests += 1;
      const now = away(body.pos, place);
      if (now <= NEAR) seen.restsOn += 1;
      if (last !== null && now > away(last, place) + NEAR) seen.restsAway += 1;
    }
    if (own.planted && place !== null) {
      seen.planted += 1;
      seen.bannerOff = Math.max(seen.bannerOff, away(own.banner, place));
    }
    last = { x: body.pos.x, y: body.pos.y };
  }
  return { ...seen, farthest: seen.farthest / slow };
}

describe('the Hierarch of the Host in its own fight, on the real loop: the walk to the standard\'s place, the stand on it, the banner at it (addendum 014, rules 5, 7 and 9; O621)', () => {
  it.each([{ strong: false, form: 'the plain form' }, { strong: true, form: 'the stronger form' }])('$form: the land\'s signature finds a place and the role keeps it; it walks there at Slow with no attack and begins its loop on it; in its rests it never steps away from it; its banner stands planted on it', ({ strong }) => {
    const seen = ride(strong);
    console.log(`THE HIERARCH'S PLACE, ${seen.where}${strong ? ', stronger form' : ''}: the place ${JSON.stringify(seen.found)}, kept ${JSON.stringify(seen.kept)}; the walk ${seen.walk} ticks, its longest stride ${seen.farthest} of a Slow stride, ${seen.walkMarks} marks, ${seen.walkOpen} open ticks and ${seen.walkAttacks} ticks of an attack on it; then '${seen.then}' ${seen.arrived} L from the place; ${seen.rests} ticks of rest, ${seen.restsOn} on the place, ${seen.restsAway} a step farther from it; the banner planted on ${seen.planted} ticks, at most ${seen.bannerOff} L from the place; phases ${seen.phases.join(', ')}`);
    // Rule 1, by both files: a place was found on this field, and the role keeps the same one.
    expect(seen.found).not.toBeNull();
    expect(seen.kept).toEqual(seen.found);
    // Rule 5: it walked, at Slow and no faster, with no attack, no mark and no opening on the walk.
    expect(seen.walk).toBeGreaterThan(0);
    expect(seen.farthest).toBeLessThanOrEqual(1 + NEAR);
    expect(seen.walkMarks).toBe(0);
    expect(seen.walkOpen).toBe(0);
    expect(seen.walkAttacks).toBe(0);
    // "Its loop starts on the tick it stands on the place": on the first tick after the walk it stands on it.
    expect(seen.arrived).toBeGreaterThanOrEqual(0);
    expect(seen.arrived).toBeLessThanOrEqual(NEAR);
    // Rule 7: it rested, on the place, and in no tick of a rest did it stand farther from it than before.
    expect(seen.rests).toBeGreaterThan(0);
    expect(seen.restsOn).toBeGreaterThan(0);
    expect(seen.restsAway).toBe(0);
    // Rule 9: the banner stood planted, and never off the place.
    expect(seen.planted).toBeGreaterThan(0);
    expect(seen.bannerOff).toBeLessThanOrEqual(NEAR);
  });
});
