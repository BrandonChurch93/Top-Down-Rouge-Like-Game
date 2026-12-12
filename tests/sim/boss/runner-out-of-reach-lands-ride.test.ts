// EVERY LAND'S RUNNER IS OUT OF REACH NO LONGER THAN ITS CARD STATES, ON THE REAL LOOP (the keeper's row
// O1553, Dec 12, 2026: "`unreachableMaxS` is declared ..., read by nothing else in src: a caller for it, or
// its removal").
//
// THE PLAN. game-plan/ENEMIES-bosses.md l.542: the escape bar "also stops while the Runner cannot be hit,
// under the ground or in the air out of reach (lead ruling LR63). Every Runner card states the longest time
// it can be out of reach in one go (`<runner>.unreachable_max_s`, 0 when it is always hittable)".
// game-plan/LEAD-RULINGS.md, LR63: "Every Runner card says for how long that can be", and why: "LR32 gives
// the rider 30 s of live fight; time in which no weapon can reach the Runner is not that."
//
// PICK (ENEMIES-bosses.md l.542 and LR63 state the time as the card's own and write no cap on the standing
// bar; the row leaves the roles' owner a caller or the removal, rule 24): the removal. The time is a statement of the card, and
// the data holds it for every land (the view `runnerLand`; tests/data/runner-lands.test.ts). The role's
// clock stands on every tick its body is no target, however long (runner.ts, the escape clock;
// tests/sim/boss/runner.test.ts), and no line of the role had a use for the number: a cap on the standing
// bar would be a rule the plan does not write. So the kit carries it no longer, and what the kit's number
// could only repeat is asked here of the fights themselves: that no Runner breaks its card's statement.
//
// WHAT STOOD BEFORE. Lands 4, 5, 7 and 8 are held on the real loop, with the dive itself, by
// runner-reach-gold-lands-ride.test.ts, and land 7 by tests/lands/la7/runner-spill.test.ts. Lands 1, 2, 3
// and 6 were held by no ride: only that their kit read the data's number.
//
// THE RIDES. Every fight of a Runner the data lays in the eight lands (levels.ts), the real loop with every
// real module, from one tick before the fight's mark on the wave clock, the bed's first seed, three
// knights: the bed's kiter, the bed's knight who keeps as far from the boss as he can, and a knight of this
// file who rides at the boss and stays half as far off as the nearest "within" of its kit's first two
// attacks (the kit's numbers; the half is the test's own), so that its attacks are told and he stands on
// none of its ground. The knight's health is filled on every step. No knight's hand is a player's: they
// are the measure's.
//
// WHAT IS ASKED. After every step on which the fight stands live with its body on the field, whether the
// body is a target (the contract's word, Enemy.targetable). The longest unbroken run of steps on which it
// is none is no longer than the land's `<runner>.unreachable_max_s` in ticks: for a card that states
// nothing, never.
// THE WEIGHT. Every ride came to the live fight and rode it to its end; and where a card states a time
// above nothing, a ride of that land did go out of reach, so that the law is asked of something.
//
// NOT HELD HERE: the bar's standing and the dive's own times (the files named above). No number of the game
// is typed: each is read by its name.
import { describe, expect, it, vi } from 'vitest';
import { levels, runnerLand } from '../../../src/data/index';
import type { SettingName } from '../../../src/data/index';
import { runnerKit } from '../../../src/sim/boss/runner';
import { STEER_GRID, ticksOf } from '../../../src/sim/contract/index';
import type { InputBody, LevelId, State } from '../../../src/sim/contract/index';
import { buildModules, createSim } from '../../../src/sim/index';
import { AwayRider, BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';

// THE TIME LIMIT of every test of this file, in milliseconds: a named number of the file's own (the lead's
// rule 1: at least 240,000 for a test that rides the real loop). No number of the game.
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const SEED = BED_SEEDS[0];

/** Every fight of a Runner the data lays. */
interface Where {
  level: LevelId;
  land: number;
  fight: number;
}
const FIGHTS: Where[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((f, at) => {
      if (f.role === 'Runner') FIGHTS.push({ level: `LA${land.number}.${lv.level}`, land: land.number, fight: at });
    });
  }
}
const LANDS: readonly number[] = levels.map((l) => l.number);

/**
 * PICK (ENEMIES-bosses.md l.542 names no knight to measure the statement by): beside the bed's two, one who
 * keeps this share of the nearest "within" off, so that the attacks told only to a near knight are ridden.
 * The share is the test's own, no number of the game.
 */
const KEEP_SHARE = 1 / 2;

/** The knight of this file: at the boss while its fight stands, no nearer than `keep`; the bed's kiter before it and at every question. */
class NearRider implements BedRider {
  private readonly kiter: EveryTickRider;

  constructor(seed: number, private readonly keep: number) {
    this.kiter = new EveryTickRider(seed);
  }

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    const body = fight !== null && fight.stage === 'fight' ? state.enemies.find((e) => e.id === fight.enemyId && !e.gone) : undefined;
    if (state.run.overlay !== null || body === undefined) return this.kiter.inputs(state);
    const x = body.pos.x - state.rider.pos.x;
    const y = body.pos.y - state.rider.pos.y;
    const d = Math.sqrt(x * x + y * y);
    if (!(d > 0)) return this.kiter.inputs(state);
    const to = d > this.keep ? 1 : -1;
    return [{ type: 'steer', x: Math.round((x / d) * to * STEER_GRID) + 0, y: Math.round((y / d) * to * STEER_GRID) + 0 }];
  }
}

/** The three knights. */
type Way = 'kiter' | 'far' | 'near';
const WAYS: readonly Way[] = ['kiter', 'far', 'near'];
function riderOf(way: Way, land: number): BedRider {
  if (way === 'kiter') return new EveryTickRider(SEED);
  if (way === 'far') return new AwayRider(SEED, 'far');
  const kit = runnerKit(data, land);
  return new NearRider(SEED, Math.min(kit.caltrop.withinL, kit.flick.withinL) * KEEP_SHARE);
}

/** The card's statement of a land, in ticks: the data's number under the Runner's word of the view. */
const nameOf = (land: number): SettingName => `${runnerLand(`LA${land}`).runner}.unreachable_max_s` as SettingName;
const mostOf = (land: number): number => ticksOf(data.number(nameOf(land)));

interface Seen {
  tag: string;
  /** The steps after which the fight stood live with its body on the field. */
  live: number;
  /** Of them, the steps after which the body was no target; and the longest unbroken run of such steps. */
  dark: number;
  longest: number;
  /** The fight came to its end inside the ride (the boss's word of the state names it no longer). */
  ended: boolean;
}

const RIDDEN = new Map<string, Seen>();
function ride(where: Where, way: Way): Seen {
  const key = `${where.level}|${where.fight}|${way}`;
  let got = RIDDEN.get(key);
  if (got === undefined) {
    got = rideOnce(where, way);
    RIDDEN.set(key, got);
  }
  return got;
}

function rideOnce(where: Where, way: Way): Seen {
  const row = data.level(where.level);
  const sim = createSim({ ...start, level: where.level, firstRun: false }, SEED, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < where.fight);
  state.clock.wave = ticksOf(row.fights[where.fight]!.atS) - 1;
  const rider = riderOf(way, where.land);
  const seen: Seen = { tag: `${where.level} fight ${where.fight}, seed ${SEED}, ${way}`, live: 0, dark: 0, longest: 0, ended: false };
  let run = 0;
  let met = false;
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  for (let steps = 0; steps < cap && state.run.end === null; steps++) {
    state.rider.hp = state.rider.maxHp;
    sim.step(rider.inputs(state));
    const fight = state.boss;
    const mine = fight !== null && fight.fight === where.fight;
    if (!mine) {
      if (met) {
        seen.ended = true;
        break;
      }
      continue;
    }
    met = true;
    if (fight.stage !== 'fight') continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    seen.live += 1;
    if (body.targetable) {
      run = 0;
    } else {
      run += 1;
      seen.dark += 1;
      if (run > seen.longest) seen.longest = run;
    }
  }
  return seen;
}

const ridesOf = (land: number): Seen[] => FIGHTS.filter((w) => w.land === land).flatMap((w) => WAYS.map((way) => ride(w, way)));

describe('every land\'s Runner is out of reach no longer than its card states, on the real loop (ENEMIES-bosses.md l.542; LR63)', () => {
  it('the data lays a Runner\'s fight in each of the lands and names each land\'s time out of reach, none below nothing', () => {
    for (const land of LANDS) {
      expect(FIGHTS.filter((w) => w.land === land).length, `land ${land}`).toBeGreaterThan(0);
      expect(data.number(nameOf(land)), nameOf(land)).toBe(runnerLand(`LA${land}`).unreachable_max_s);
      expect(data.number(nameOf(land)), nameOf(land)).toBeGreaterThanOrEqual(0);
    }
  });

  it.each(LANDS)('in land %i no ride finds its Runner out of reach for longer in one go than its card states', (land) => {
    const most = mostOf(land);
    for (const seen of ridesOf(land)) {
      expect(seen.live, `${seen.tag}: the steps of its live fight`).toBeGreaterThan(0);
      expect(seen.ended, `${seen.tag}: the fight came to its end`).toBe(true);
      expect(seen.longest, `${seen.tag}: the longest run of steps it was no target (${nameOf(land)} is ${most} ticks)`).toBeLessThanOrEqual(most);
    }
  });

  it('THE WEIGHT: where a card states a time above nothing a ride of that land went out of reach, and where it states nothing none did', () => {
    const stated = LANDS.filter((land) => mostOf(land) > 0);
    expect(stated.length, 'the lands whose card states a time above nothing').toBeGreaterThan(0);
    for (const land of LANDS) {
      const longest = Math.max(...ridesOf(land).map((s) => s.longest));
      if (mostOf(land) > 0) expect(longest, `land ${land}: the longest run out of reach of its rides`).toBeGreaterThan(0);
      else expect(longest, `land ${land}: the longest run out of reach of its rides`).toBe(0);
    }
  });
});
