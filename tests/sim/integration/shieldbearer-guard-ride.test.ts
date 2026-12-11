// THE HEAVY SHIELDBEARER'S GUARD ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own
// choice, rule 24 (6); named as not held by tests/sim/integration/shield-shove-ride.test.ts).
// THE PLAN: game-plan/ENEMIES-behaviours.md l.163, "`GuardArc` 100 degrees full centred on its facing,
// measured to the attack origin or incoming projectile. A guard in motion or wind-up reduces eligible
// direct frontal damage to half (`GuardMultiplier`); no random block roll. Hits resolving from behind,
// area hits, and weapons flagged as piercing bypass guard."; l.172, the Shield Shove's Recovery: "guard
// down ... Player damage is not multiplied; the window is worth using because guard is gone."
// THE RIDES: the level of the first land that the roster names as the Ogre-Knight's first, both seeds of
// the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the level;
// once the knight stands and once he is the bed's fighter. The weapons come to him by the cards the bed's
// riders take; nothing gives one.
// THE WATCH is one door of the real modules, calling the real one and writing nothing of the state: the
// enemies' `damage`, given a context that sends every event on as it came and keeps the `enemyHit` events
// of the body it was asked for. One ride of the first seed is ridden again on the plain modules: its end
// is the watched ride's.
// A HIT ON THE BODY, as the watch reads it before the real door is called: the body's facing
// (`Enemy.facing`), the part of its card it stands in (`Enemy.act`: none, tell, strike, recover), its
// health, the hit's amount (by the body's `takenMult` where it has one), its kind, whether it pierces,
// and the place it comes from: `EnemyHit.from` where the hit names one; where the hit says no kind at
// all, the knight's place (the contract's reading of a sender before contract 2); otherwise none.
// THE ANGLE is the watch's own sum: between the facing and the line from the body to that place. A hit
// nearer than EDGE to the arc's very edge is counted and asked of nothing (the edge is the contract's own
// test, tests/sim/contract/hits.test.ts).
// One clause a test:
//   the rides are whole: together they met every sort of hit the clauses ask of;
//   l.163, "reduces eligible direct frontal damage to half", "no random block roll": EVERY direct hit that
//     does not pierce, from a place inside the arc, on a body in motion or in its wind-up takes the hit's
//     amount by `GuardMultiplier` (or what health the body had), and its event says `guarded`;
//   l.163, "Hits resolving from behind": a direct hit from a place outside the arc takes the whole amount
//     and its event does not say `guarded`;
//   l.163, "area hits": an area hit takes the whole amount, wherever it comes from;
//   l.163, "weapons flagged as piercing bypass guard": a hit that pierces takes the whole amount;
//   l.172, "guard down", "Player damage is not multiplied": every hit on a body in its recovery takes the
//     whole amount, whatever it is and wherever it comes from;
//   what is not a blow with a place: a tick of a status, and a hit that says its kind and names no place,
//     take the whole amount (the contract's reading, hits.ts; the lead's pick of Dec 2, 2026, 10:47 PM MT);
//   the event of every hit carries the amount that landed;
//   no regular but this body is ever said guarded on this level;
//   the watch moved nothing; and the bed's guards find no fault.
// PRINTED AND ASKED OF NOTHING: the guard in the STRIKE of 0.14 s. The plan names "motion or wind-up"
// (l.163) and the recovery (l.172) and says nothing of the strike between them; the enemies' own pick
// (src/sim/enemies/index.ts, at the guard) keeps it up through the strike. How many hits a strike met and
// how many of them were cut is printed.
// NOT HELD HERE: "stops turning during a tell" (shield-shove-ride.test.ts holds the locked bearing);
// "Show a shield spark rather than a body hit-flinch"; the push of a guarded hit; the tougher tier's
// 120-degree arc (none came on these rides); the Braced Shove's and the Giant's guards; a named elite's
// guard (its own files); a stunned or frozen body's guard (counted in, not told apart); other levels and
// lands; anything painted or heard.
// No number of the game is typed: the arc and the share are the data's, the level is the roster's, the
// seeds the bed's, every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { PI, hypot } from '../../../src/core/math';
import { catalogue, proseNumber, rosters } from '../../../src/data/index';
import { ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Modules, RunStart, SimEventBody } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider, BedRun } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The degrees of half a turn: a unit, not a number of the game. */
const HALF_TURN_DEG = 180;
/** How near the arc's edge a hit is asked of nothing, in radians: a bound of the watch, not a figure of the rule. */
const EDGE = Math.sqrt(Number.EPSILON);
/** The body, by the roster's name of it (ENEMIES-roster.md, the first land), and the form it is a regular in. */
const OGRE = 'Ogre-Knight';
const REGULAR = 'regular';
/** l.163: half the plain tier's arc, in radians, and the share a guarded hit takes. */
const HALF = (proseNumber('heavy_shieldbearer_GuardArc_deg') * PI) / HALF_TURN_DEG / TWO;
const SHARE = proseNumber('GuardMultiplier');

/** The first land's rows, and the level the roster names as the body's first. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === OGRE);
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(data.level(ID).lengthS) / TWO);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The roster's name of a body by its data id, kept once read; null where the catalogue names none. */
const names = new Map<string, string | null>();
function shownOf(body: string): string | null {
  const kept = names.get(body);
  if (kept !== undefined) return kept;
  let found: string | null = null;
  for (const group of Object.values(catalogue)) found = group.items[body]?.['Shown name']?.raw ?? found;
  names.set(body, found);
  return found;
}

/** Where a hit stands to the arc: inside it, outside it, on its edge, or with no place at all. */
type Arc = 'in' | 'out' | 'edge' | 'none';
/**
 * One hit on a regular: the step; whether the body is the Heavy Shieldbearer by the roster's name (`kin`)
 * and of the plain tier too (`ours`); the part
 * of its card it stood in; the hit's kind as it said it ('unsaid' where it said none); whether it pierces;
 * where it stands to the arc; the whole amount (the hit's, by the body's `takenMult` where it has one);
 * the body's health before it; what the door answered; and of the body's `enemyHit` events of this hit:
 * how many, whether one said `guarded`, and the amount it carried.
 */
interface Seen {
  tick: number; kin: boolean; ours: boolean; part: string; kind: string; pierces: boolean; arc: Arc; whole: number; hp: number;
  dealt: number; events: number; guarded: boolean; told: number;
}

/** The watch of a ride: the real modules behind one door, and what the door saw. */
interface Watch { modules: Modules; seen: Seen[] }
function watched(): Watch {
  const real = buildModules();
  const seen: Seen[] = [];
  const modules: Modules = {
    ...real,
    enemies: {
      ...real.enemies,
      damage(state, ctx, hit) {
        const e = state.enemies.find((x) => x.id === hit.enemyId);
        if (e === undefined || e.gone || e.form !== REGULAR) return real.enemies.damage(state, ctx, hit);
        const place = hit.from !== undefined ? hit.from : hit.kind === undefined ? state.rider.pos : null;
        const f = e.facing;
        let arc: Arc = 'none';
        if (place !== null && f !== undefined) {
          const dx = place.x - e.pos.x;
          const dy = place.y - e.pos.y;
          const d = hypot(dx, dy);
          const off = d > NONE ? Math.acos(Math.max(-ONCE, Math.min(ONCE, (dx * f.x + dy * f.y) / (d * hypot(f.x, f.y))))) : NONE;
          arc = Math.abs(off - HALF) < EDGE ? 'edge' : off < HALF ? 'in' : 'out';
        }
        const kin = shownOf(e.body) === OGRE;
        const s: Seen = {
          tick: state.clock.tick, kin, ours: kin && e.tougher !== true, part: e.act?.state ?? 'none',
          kind: hit.kind ?? 'unsaid', pierces: hit.pierces === true, arc,
          whole: e.takenMult === undefined ? hit.amount : hit.amount * e.takenMult, hp: e.hp,
          dealt: NONE, events: NONE, guarded: false, told: NONE,
        };
        const id = e.id;
        const counting = Object.create(ctx, {
          emit: {
            value: (ev: SimEventBody) => {
              if (ev.type === 'enemyHit' && ev.id === id) { s.events += ONCE; s.guarded = s.guarded || ev.guarded === true; s.told = ev.amount; }
              ctx.emit(ev);
            },
          },
        }) as typeof ctx;
        const out = real.enemies.damage(state, counting, hit);
        s.dealt = out.dealt;
        seen.push(s);
        return out;
      },
    },
  };
  return { modules, seen };
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed, behind the watch. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watch = watched();
  const run = bedRun(`the Heavy Shieldbearer's guard on ${ID}, he ${how}, seed ${seed}`, seed, make(), { start: START, capSteps: WATCH, modules: watch.modules });
  return { how, seed, watch, run, make };
}));
/** The first ride again on the plain modules, ridden once. */
let plain: BedRun | null = null;
function plainOf(): BedRun {
  const first = RIDES[NONE]!;
  plain ??= bedRun(`the same ride on the plain modules, he ${first.how}, seed ${first.seed}`, first.seed, first.make(), { start: START, capSteps: WATCH });
  return plain;
}

/** The sorts of hit the clauses ask of, each a reading of one hit on the body. */
const up = (s: Seen): boolean => s.part === 'none' || s.part === 'tell';
const blow = (s: Seen): boolean => (s.kind === 'direct' || s.kind === 'unsaid') && !s.pierces;
const SORTS: Record<string, (s: Seen) => boolean> = {
  /** l.163: eligible, direct, frontal, the guard up in motion or in the wind-up. */
  front: (s) => up(s) && blow(s) && s.arc === 'in',
  /** l.163: "from behind", the guard up. */
  behind: (s) => up(s) && blow(s) && s.arc === 'out',
  /** l.163: "area hits", the guard up, from inside the arc (where a guard would have cut a blow). */
  area: (s) => up(s) && s.kind === 'area' && s.arc === 'in',
  /** l.163: "weapons flagged as piercing", the guard up, from inside the arc. */
  pierce: (s) => up(s) && s.pierces && s.arc === 'in',
  /** l.172: the recovery, a blow from inside the arc (where a guard that stood would have cut it). */
  down: (s) => s.part === 'recover' && blow(s) && s.arc === 'in',
  /** A tick of a status, and a hit that says its kind and names no place. */
  placeless: (s) => s.kind === 'status' || (s.kind !== 'unsaid' && s.arc === 'none'),
};
/** What a hit takes when the guard cuts it and when it does not: the amount, or what health the body had. */
const cut = (s: Seen): number => Math.min(s.whole * SHARE, s.hp);
const full = (s: Seen): number => Math.min(s.whole, s.hp);
/** The first that is not empty, or nothing. */
function firstSaid(said: readonly string[]): string {
  return said.find((x) => x !== '') ?? '';
}
/** What a hit that should have landed whole says where it did not, or nothing. */
function wholeSaid(s: Seen): string {
  return s.dealt === full(s) && !s.guarded ? '' : `the step ${s.tick}, a ${s.kind} hit${s.pierces ? ' that pierces' : ''}, ${s.arc} of the arc, the body in ${s.part}: asked ${s.whole} of ${s.hp} health, took ${s.dealt}, guarded ${s.guarded}`;
}

describe(`the Heavy Shieldbearer's guard on ${ID}: a blow from the front is cut to the guard's share, and nothing else is`, () => {
  it('the roster of the first land names the body and the level it is first met on, and the data has an arc under a half turn and a share under the whole', () => {
    expect(ROSTERED).toBeDefined();
    expect(FIRST_MET).toBe(ROW.level);
    expect(HALF).toBeGreaterThan(NONE);
    expect(HALF).toBeLessThan(PI / TWO);
    expect(SHARE).toBeGreaterThan(NONE);
    expect(SHARE).toBeLessThan(ONCE);
  });

  it('the rides are whole: each ran its steps, and together they met every sort of hit the clauses ask of', () => {
    for (const { how, seed, watch, run } of RIDES) {
      const ours = watch.seen.filter((s) => s.ours);
      const strike = ours.filter((s) => s.part === 'strike' && blow(s) && s.arc === 'in');
      console.log(`  he ${how}, seed ${seed}: ${run.steps} steps; ${watch.seen.length} hits on regulars, ${ours.length} on the body: `
        + Object.entries(SORTS).map(([name, is]) => `${name} ${ours.filter(is).length}`).join(', ')
        + `; on the arc's edge ${ours.filter((s) => s.arc === 'edge').length}; a blow from the front in a strike ${strike.length}, cut ${strike.filter((s) => s.guarded).length}`
        + `; a blow from the front that ended the body ${ours.filter((s) => SORTS['front']!(s) && s.dealt === s.hp).length}`);
      expect(run.steps, `he ${how}, seed ${seed}`).toBe(WATCH);
      expect(run.capped, `he ${how}, seed ${seed}`).toBe(true);
    }
    const all = RIDES.flatMap((r) => r.watch.seen.filter((s) => s.ours));
    for (const [name, is] of Object.entries(SORTS)) expect(all.filter(is).length, name).toBeGreaterThan(NONE);
    // A cut is told from a whole hit only where the body outlived it: some such were met.
    expect(all.filter((s) => SORTS['front']!(s) && cut(s) < full(s)).length).toBeGreaterThan(NONE);
  });

  for (const { how, seed, watch, run } of RIDES) {
    describe(`beside a knight who ${how}, seed ${seed}`, () => {
      const ours = watch.seen.filter((s) => s.ours);

      it('l.163, "reduces eligible direct frontal damage to half (`GuardMultiplier`); no random block roll": every direct hit that does not pierce, from inside the arc, on a body in motion or in its wind-up takes the amount by the share, and its event says guarded', () => {
        expect(firstSaid(ours.filter(SORTS['front']!).map((s) => (s.dealt === cut(s) && s.guarded ? '' : `the step ${s.tick}, the body in ${s.part}: asked ${s.whole} of ${s.hp} health, took ${s.dealt}, guarded ${s.guarded}`)))).toBe('');
      });

      it('l.163, "Hits resolving from behind": a direct hit from a place outside the arc takes the whole amount and is not said guarded', () => {
        expect(firstSaid(ours.filter(SORTS['behind']!).map(wholeSaid))).toBe('');
      });

      it('l.163, "area hits": an area hit takes the whole amount, wherever it comes from and whatever the body does', () => {
        expect(firstSaid(ours.filter((s) => s.kind === 'area').map(wholeSaid))).toBe('');
      });

      it('l.163, "weapons flagged as piercing bypass guard": a hit that pierces takes the whole amount', () => {
        expect(firstSaid(ours.filter((s) => s.pierces).map(wholeSaid))).toBe('');
      });

      it('l.172, "guard down", "Player damage is not multiplied": every hit on a body in its recovery takes the whole amount', () => {
        expect(firstSaid(ours.filter((s) => s.part === 'recover').map(wholeSaid))).toBe('');
      });

      it('what is not a blow with a place: a tick of a status, and a hit that says its kind and names no place, take the whole amount', () => {
        expect(firstSaid(ours.filter(SORTS['placeless']!).map(wholeSaid))).toBe('');
      });

      it('every hit on the body sends one event of it, and the event carries the amount that landed', () => {
        expect(firstSaid(ours.map((s) => (s.events === ONCE && s.told === s.dealt ? '' : `the step ${s.tick}: ${s.events} events, the amount ${s.told}, took ${s.dealt}`)))).toBe('');
      });

      it('no regular but this body is said guarded', () => {
        expect(firstSaid(watch.seen.filter((s) => !s.kin).map((s) => (s.guarded ? `the step ${s.tick}: a hit on another regular is said guarded` : '')))).toBe('');
      });

      it('the bed\'s guards find no fault', () => {
        expect(run.faults).toEqual([]);
        expect(run.faultCount).toBe(NONE);
      });
    });
  }

  it('the watch moved nothing: the first ride on the plain modules ends on the watched ride\'s state', () => {
    const first = RIDES[NONE]!;
    const again = plainOf();
    expect(again.steps).toBe(first.run.steps);
    expect(again.hash).toBe(first.run.hash);
  });
});
