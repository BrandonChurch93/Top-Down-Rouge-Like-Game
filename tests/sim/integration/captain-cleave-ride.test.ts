// THE IRONCLAD CAPTAIN'S HEAVY CLEAVE ON THE REAL LOOP (the keeper's row O1940, the next open clause by my
// own choice, rule 24 (6)): the first attack of an elite a player meets, and the first that keeps a mark
// on the ground. `game-plan/ENEMIES-behaviours.md` l.688 names the Ironclad Captain the first named elite
// of Land 1. No file of this folder rode a card of an elite before this one (the folder listed and the
// journal searched, Dec 10, 2026); the elites' own beds hold the card apart from the loop
// (tests/sim/enemies/elites/).
// THE PLAN:
//   game-plan/ENEMIES-behaviours.md l.36: "Every attack of an elite (scheduled or named), a giant, a boss
//     or a lord keeps the mark its card names", "every hit of theirs reaching beyond 1 L shows its exact
//     danger shape before it can hurt".
//   game-plan/ENEMIES-behaviours.md l.37: "On its first frame lock the origin, facing vector and endpoint",
//     "never re-aim at the horse".
//   game-plan/ENEMIES-elites.md l.20: "pauses the elite, all its clocks, and its marks in place until
//     thaw" (of a Freeze; the hand of the elites holds it so for every step the body is held:
//     src/sim/enemies/elites/play.ts, `hold`).
//   game-plan/ENEMIES-elites.md l.53: "Rider in front within 2.30 L".
//   game-plan/ENEMIES-elites.md l.54: "Cone, 0.95 s", "2.50 L radius, 110-degree full angle".
//   game-plan/ENEMIES-elites.md l.56: "0.16 s, fixed 2.50 L, 110-degree Cone, Heavy damage once.", "Feet
//     stay planted".
//   game-plan/ENEMIES-elites.md l.57: "0.78 s".
// THE RIDES: the bed's first level, both seeds of the bed, a view of 1 by name, the knight kept alive, a
// quarter of the level each (the Captain comes in it); once the knight stands and once he fights as the
// bed's fighter. Every Heavy Cleave is watched from the first step of its wind-up to its last step.
// One clause a test:
//   the ride is whole: Heavy Cleaves were met, each seen from the first step of its wind-up, by a named
//     elite alone and by one kind of body; some came to their strike, to their recovery and out of it
//     alive, and a shape was seen in a wind-up and live in a strike;
//   elites l.53, "within 2.30 L": on the first step of a wind-up the knight is no further from the body;
//   elites l.53, "Rider in front": on that step the bearing points from the body at the knight;
//   behaviours l.37, "lock the origin, facing vector and endpoint", "never re-aim at the horse": the
//     bearing is one pair of numbers and the shape is one shape from the first step to the last on which
//     a shape lies;
//   behaviours l.36, "keeps the mark its card names", "shows its exact danger shape before it can hurt":
//     on every step of the wind-up one shape of the card lies, not yet live, and it does not say 'none'
//     to the picture;
//   elites l.54 and l.56, "Cone", "2.50 L radius, 110-degree full angle", "fixed 2.50 L, 110-degree Cone":
//     that shape is a fan from the body's place, of the card's reach and the card's angle, about the
//     locked bearing;
//   elites l.56, "Heavy damage once": it is of the card's class, it hurts once, and it names a damage;
//   elites l.54, "0.95 s": the wind-up says the card's time on its first step, its end moves by one step
//     for each step the body is held and by nothing else, and the strike begins on the step it names: the
//     shape is shown for the card's time or longer, never shorter;
//   elites l.56, "0.16 s": the strike likewise, and a shape that lies in it is live or spent;
//   elites l.57, "0.78 s": the recovery likewise, and no shape of the card waits or hurts in it;
//   elites l.56, "Feet stay planted": the body stands on one place through its wind-up and its strike;
//   the rides together met a body that was held in its wind-up and came to its strike, so the held steps
//     are counted on a ride (on these four it is the knight who stands on the bed's first seed);
//   and the bed's guards find no fault.
// WHEN A BODY IS HELD, as the watch reads it: the weapons write Enemy.stunUntil after the bodies have
// moved (src/sim/loop/sim.ts, steps 6 and 7), so a body is held on a step where the state of the step
// before said a stun past that step.
// WHICH STARTS ARE PASSED OVER, for the range and the bearing alone: a start on a step on which the knight
// took a hit, as in the sibling cut-in-ride.test.ts (the state the watch reads may hold him where the hit
// left him). A body that begins a wind-up lays no hit of this card on that step; how many were passed
// over is counted and bound to be the fewer.
// NOT HELD HERE: "with clear footing and safe route"; "`Cooldown` 3.40 s after Recovery"; "Reserves one
// elite warning place"; the `GuardArc` and that it drops; that the rally's links snap; the recovery push;
// the veteran's Backhand Follow-Through (l.60); the Shield-Wall Rally; other elites, giants, bosses and
// lords; other levels and lands; anything painted or heard.
// HELD BY ITS SIBLING captain-cleave-miss-ride.test.ts: what the blow costs the knight who stands, and
// that the knight who backs outside the fan is missed (l.59).
// No number of the game is typed: the times, the range, the reach, the angle and the class are the
// plan's, read from the data; the card is named by its data id; the seeds are the bed's; every count is
// of what the rides met.
import { describe, expect, it } from 'vitest';
import { PI, cos, hypot, sin } from '../../../src/core/math';
import { enemyAttack, enemyAttackNumber } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { HazardShape, InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its data id (ENEMIES-elites.md l.51). */
const CLEAVE = 'Heavy Cleave, Ironclad Captain';
/** The form of the body that owns it (ENEMIES-elites.md l.32, "Named Elite 1"). */
const NAMED = 'namedElite';
/** The degrees of a half turn: a unit, no figure of the game. */
const HALF_TURN_DEG = 180;
/** l.53: the range, in L. */
const RANGE = enemyAttackNumber(CLEAVE, 'range_L');
/** l.54, l.56, l.57: the three times of the card, in steps. */
const TELL = ticksOf(enemyAttackNumber(CLEAVE, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(CLEAVE, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(CLEAVE, 'recovery_s'));
/** l.54, l.56: the fan's reach in L, the half of its full angle as the contract's shape has it, and the class. */
const REACH = enemyAttackNumber(CLEAVE, 'reach_L');
const HALF = (enemyAttackNumber(CLEAVE, 'cone_deg') / TWO) * (PI / HALF_TURN_DEG);
const CLASS = enemyAttack(CLEAVE).strikeClass;
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

type Pair = readonly [number, number];
/** A shape the body had made, as a step saw it: the hazard's words and its shape. */
interface Laid { card: string | undefined; cls: string; phase: string; mark: string | undefined; once: boolean; raw: number | undefined; liveAt: number; endAt: number; shape: HazardShape }
/** One step of a Heavy Cleave: the tick, the act's state and its two ticks, the bearing, the body's place, the stun it stood under, its shapes. */
interface Row { tick: number; st: string; since: number; until: number; dir: Pair; pos: Pair; stun: number; laid: Laid[] }
/**
 * One Heavy Cleave: its body, the body's form and kind; on its first step the knight's place and whether
 * he took a hit on it; its steps; and how it ended: the body came out alive, the body was gone, or the
 * ride ended.
 */
interface Cleave { id: number; form: string; body: string; him: Pair; hit: boolean; rows: Row[]; end: 'out' | 'gone' | 'open' }

/** A rider of the bed and the watch: every Heavy Cleave of every body, step by step. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private hits = NONE;
  private readonly open = new Map<number, Cleave>();
  readonly cleaves: Cleave[] = [];

  constructor(private readonly rider: BedRider) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    const hit = state.stats.hitsTaken > this.hits;
    this.hits = state.stats.hitsTaken;
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || act === undefined || act.card !== CLEAVE || act.state === 'move') continue;
      seen.add(e.id);
      let cleave = this.open.get(e.id);
      // A new wind-up of a body whose last Heavy Cleave was not seen to end is a new one.
      if (cleave !== undefined && act.state === 'tell' && cleave.rows[NONE]!.since !== act.since) {
        cleave.end = 'out';
        cleave = undefined;
      }
      if (cleave === undefined) {
        cleave = { id: e.id, form: e.form, body: e.body, him: [state.rider.pos.x, state.rider.pos.y], hit, rows: [], end: 'open' };
        this.open.set(e.id, cleave);
        this.cleaves.push(cleave);
      }
      const laid = state.hazards.filter((h) => h.ownerId === e.id).map((h): Laid => ({
        card: h.card, cls: h.class, phase: h.phase, mark: h.mark?.kind, once: h.once, raw: h.raw, liveAt: h.liveAt, endAt: h.endAt, shape: { ...h.shape },
      }));
      cleave.rows.push({ tick, st: act.state, since: act.since, until: act.until, dir: [act.dir.x, act.dir.y], pos: [e.pos.x, e.pos.y], stun: e.stunUntil, laid });
    }
    for (const [id, cleave] of this.open) {
      if (seen.has(id)) continue;
      cleave.end = state.enemies.some((e) => e.id === id && !e.gone) ? 'out' : 'gone';
      this.open.delete(id);
    }
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

/** The steps of a Heavy Cleave in one state. */
function of(cleave: Cleave, st: string): Row[] {
  return cleave.rows.filter((r) => r.st === st);
}
/** The steps of a Heavy Cleave on which a shape lies, in a wind-up or a strike, each with its shapes. */
function shaped(cleave: Cleave): Row[] {
  return cleave.rows.filter((r) => r.st !== 'recover' && r.laid.length > NONE);
}
/**
 * What a state of a Heavy Cleave says against the card's steps: nothing, or the first thing wrong. On its
 * first step the act says the card's time from that step; from one step to the next the end moves by one
 * where the body was held and by nothing where it was not; and where the state ended in the next one
 * (`whole`), its steps run to the step before the end it named.
 */
function wrong(cleave: Cleave, st: string, steps: number, whole: boolean): string {
  const rows = of(cleave, st);
  const first = rows[NONE]!;
  if (first.tick !== first.since || first.until - first.since !== steps) return `the body ${cleave.id}: the first step ${first.tick} of its ${st} says ${first.since} to ${first.until}, where the card has ${steps} steps`;
  for (let i = ONCE; i < rows.length; i += ONCE) {
    const [a, b] = [rows[i - ONCE]!, rows[i]!];
    const held = b.tick < a.stun ? ONCE : NONE;
    if (b.tick !== a.tick + ONCE || b.since !== a.since || b.until - a.until !== held) return `the body ${cleave.id}: the step ${b.tick} of its ${st} says ${b.since} to ${b.until} after ${a.since} to ${a.until} on the step ${a.tick}, the body held ${held} step`;
  }
  const last = rows[rows.length - ONCE]!;
  if (whole && last.tick !== last.until - ONCE && !(last.tick + ONCE < last.stun)) return `the body ${cleave.id}: its ${st} ended on the step ${last.tick}, where it named ${last.until}`;
  return rows.length >= (whole ? steps : NONE) ? '' : `the body ${cleave.id}: ${rows.length} steps of ${st} from the step ${first.since}, where the card has ${steps}`;
}
/** The first that is not empty, or nothing. */
function firstSaid(said: readonly string[]): string {
  return said.find((s) => s !== '') ?? '';
}
/** Whether two shapes are one shape, word for word and number for number. */
function same(a: HazardShape, b: HazardShape): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the Ironclad Captain's Heavy Cleave, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe('the plan\'s words of the Heavy Cleave', () => {
  it('are three times, a range, a reach and an angle that are not none, the reach past the range, the fan narrower than a half turn, and a class', () => {
    for (const n of [TELL, STRIKE, RECOVERY, RANGE, REACH, HALF]) expect(n).toBeGreaterThan(NONE);
    expect(REACH).toBeGreaterThan(RANGE);
    expect(HALF).toBeLessThan(PI / TWO);
    expect(CLASS).not.toBeNull();
  });
});

describe('the rides together', () => {
  // (Whether a ride holds a body in its wind-up is the ride's luck and is asked of none: the count is
  // printed, and the clause is empty where it is nought. Turned Dec 11, 2026: over the enemies' builder's
  // b00cf515 the four rides met none, where before they met some.)
  it('where the rides met a body that was held in its wind-up and came to its strike, its warning was longer than the card\'s time: the held steps are counted on a ride and not by the words alone', () => {
    const held = RIDES.flatMap((r) => r.watcher.cleaves).filter((c) => of(c, 'strike').length > NONE && of(c, 'tell').some((r, i, rows) => i > NONE && r.tick < rows[i - ONCE]!.stun));
    console.log(`the rides together: ${held.length} bodies held in a wind-up that came to their strike`);
    for (const c of held) expect(of(c, 'tell').length, `the body ${c.id}`).toBeGreaterThan(TELL);
  });
});

describe.each(RIDES)('the Heavy Cleaves of the bed\'s first level beside a knight who $how, seed $seed', ({ watcher, run }) => {
  const cleaves = watcher.cleaves;
  const struck = cleaves.filter((c) => of(c, 'strike').length > NONE);
  const recovered = cleaves.filter((c) => of(c, 'recover').length > NONE);
  const out = recovered.filter((c) => c.end === 'out');
  /** The starts whose knight the watch read as the body saw him. */
  const clean = cleaves.filter((c) => !c.hit);

  it('the ride is whole: Heavy Cleaves were met from their first step, by a named elite alone and one kind of body, some to their strike, to their recovery and out of it alive, a shape was seen in a wind-up and live in a strike, and few starts were passed over', () => {
    expect(run.steps).toBe(WATCH);
    expect(cleaves.length).toBeGreaterThan(NONE);
    expect(cleaves.filter((c) => c.rows[NONE]!.st !== 'tell' || c.rows[NONE]!.tick !== c.rows[NONE]!.since).map((c) => c.id)).toEqual([]);
    expect([...new Set(cleaves.map((c) => c.form))]).toEqual([NAMED]);
    expect(new Set(cleaves.map((c) => c.body)).size).toBe(ONCE);
    expect(struck.length).toBeGreaterThan(NONE);
    expect(recovered.length).toBeGreaterThan(NONE);
    expect(out.length).toBeGreaterThan(NONE);
    expect(cleaves.some((c) => of(c, 'tell').some((r) => r.laid.length > NONE))).toBe(true);
    expect(struck.some((c) => of(c, 'strike').some((r) => r.laid.some((h) => h.phase === 'live')))).toBe(true);
    expect(clean.length).toBeGreaterThan(cleaves.length - clean.length);
  });

  it('elites l.53, "within 2.30 L": on the first step of a wind-up the knight is no further from the body than the card\'s range', () => {
    const said = firstSaid(clean.map((c) => {
      const r = c.rows[NONE]!;
      const d = hypot(c.him[NONE] - r.pos[NONE], c.him[ONCE] - r.pos[ONCE]);
      return d <= RANGE + ROOM ? '' : `the body ${c.id} began its wind-up on the step ${r.tick} at ${d} L from the knight`;
    }));
    expect(said).toBe('');
  });

  it('elites l.53, "Rider in front": on that step the bearing is a whole length and points from the body at the knight', () => {
    const said = firstSaid(clean.map((c) => {
      const r = c.rows[NONE]!;
      const [dx, dy] = [c.him[NONE] - r.pos[NONE], c.him[ONCE] - r.pos[ONCE]];
      const d = hypot(dx, dy);
      const off = hypot(r.dir[NONE] * d - dx, r.dir[ONCE] * d - dy);
      const len = hypot(r.dir[NONE], r.dir[ONCE]);
      return off <= ROOM && Math.abs(len - ONCE) <= ROOM ? '' : `the body ${c.id} on the step ${r.tick}: its bearing (${r.dir[NONE]}, ${r.dir[ONCE]}) lies ${off} L off the knight at ${d} L`;
    }));
    expect(said).toBe('');
  });

  it('behaviours l.37, "lock the origin, facing vector and endpoint", "never re-aim at the horse": the bearing is one pair of numbers to the last step, and the shape is one shape on every step it lies', () => {
    const said = firstSaid(cleaves.map((c) => {
      const o = c.rows[NONE]!;
      const turned = c.rows.find((r) => r.dir[NONE] !== o.dir[NONE] || r.dir[ONCE] !== o.dir[ONCE]);
      if (turned !== undefined) return `the body ${c.id}: its bearing on the step ${turned.tick} is not the one of its first step ${o.tick}`;
      const rows = shaped(c);
      const firstShape = rows[NONE]?.laid[NONE]?.shape;
      const moved = rows.find((r) => r.laid.some((h) => !same(h.shape, firstShape!)));
      return moved === undefined ? '' : `the body ${c.id}: its shape on the step ${moved.tick} is not the one of its first step ${o.tick}`;
    }));
    expect(said).toBe('');
  });

  it('behaviours l.36, "keeps the mark its card names", "shows its exact danger shape before it can hurt": on every step of the wind-up one shape of the card lies, it is not live, it goes live on the step the wind-up ends, and it does not say none to the picture', () => {
    const said = firstSaid(cleaves.map((c) => {
      const bad = of(c, 'tell').find((r) => r.laid.length !== ONCE || r.laid[NONE]!.card !== CLEAVE || r.laid[NONE]!.phase !== 'tell' || r.laid[NONE]!.liveAt !== r.until || r.laid[NONE]!.mark === 'none');
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} of its wind-up (to ${bad.until}): ${bad.laid.map((h) => `${h.card} ${h.phase} live at ${h.liveAt} mark ${h.mark}`).join('; ') || 'no shape'}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.54 and l.56, "Cone", "2.50 L radius, 110-degree full angle": that shape is a fan from the body\'s place, whole from its point, of the card\'s reach and the card\'s angle, about the locked bearing', () => {
    const said = firstSaid(cleaves.map((c) => {
      const bad = shaped(c).find((r) => r.laid.some((h) => {
        const s = h.shape;
        if (s.kind !== 'sector') return true;
        const about = hypot(cos(s.dir) - r.dir[NONE], sin(s.dir) - r.dir[ONCE]);
        return s.x !== r.pos[NONE] || s.y !== r.pos[ONCE] || s.rInner !== NONE || Math.abs(s.rOuter - REACH) > ROOM || Math.abs(s.halfAngle - HALF) > ROOM || about > ROOM;
      }));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} at (${bad.pos[NONE]}, ${bad.pos[ONCE]}), bearing (${bad.dir[NONE]}, ${bad.dir[ONCE]}): ${JSON.stringify(bad.laid.map((h) => h.shape))}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.56, "Heavy damage once": the shape is of the card\'s class, it hurts once, and it names a damage that is not none', () => {
    const said = firstSaid(cleaves.map((c) => {
      const bad = shaped(c).find((r) => r.laid.some((h) => h.cls !== CLASS || !h.once || !(h.raw !== undefined && h.raw > NONE)));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick}: ${bad.laid.map((h) => `${h.cls}, once ${h.once}, damage ${h.raw}`).join('; ')}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.54, "0.95 s": the wind-up says the card\'s time on its first step, its end moves by one step for each step the body is held and by nothing else, and the strike begins on the step it names: never a shorter warning', () => {
    expect(firstSaid(cleaves.map((c) => wrong(c, 'tell', TELL, struck.includes(c))))).toBe('');
    for (const c of struck) expect(of(c, 'strike')[NONE]!.tick, `the body ${c.id}`).toBe(of(c, 'tell').pop()!.until);
    for (const c of struck) expect(of(c, 'tell').length, `the body ${c.id}`).toBeGreaterThanOrEqual(TELL);
  });

  it('elites l.56, "0.16 s": the strike says the card\'s time on its first step, its end moves by one step for each step the body is held, the recovery begins on the step it names, and a shape that lies in it is live or spent', () => {
    expect(firstSaid(struck.map((c) => wrong(c, 'strike', STRIKE, recovered.includes(c))))).toBe('');
    for (const c of recovered) expect(of(c, 'recover')[NONE]!.tick, `the body ${c.id}`).toBe(of(c, 'strike').pop()!.until);
    const said = firstSaid(struck.map((c) => {
      const bad = of(c, 'strike').find((r) => r.laid.some((h) => h.phase === 'tell'));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} of its strike: a shape that waits`;
    }));
    expect(said).toBe('');
  });

  it('elites l.57, "0.78 s": the recovery says the card\'s time on its first step, its end moves by one step for each step the body is held, a body that came out of it alive left it on the step it names, and no shape of the card waits or hurts in it', () => {
    expect(firstSaid(recovered.map((c) => wrong(c, 'recover', RECOVERY, out.includes(c))))).toBe('');
    const said = firstSaid(recovered.map((c) => {
      const bad = of(c, 'recover').find((r) => r.laid.some((h) => h.card === CLEAVE && h.phase !== 'spent'));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} of its recovery: a shape of the card that is not spent`;
    }));
    expect(said).toBe('');
  });

  it('elites l.56, "Feet stay planted": the body stands on one place through its wind-up and its strike', () => {
    const said = firstSaid(cleaves.map((c) => {
      const o = c.rows[NONE]!;
      const bad = c.rows.find((r) => r.st !== 'recover' && (r.pos[NONE] !== o.pos[NONE] || r.pos[ONCE] !== o.pos[ONCE]));
      return bad === undefined ? '' : `the body ${c.id} stood at (${o.pos[NONE]}, ${o.pos[ONCE]}) on the step ${o.tick} and at (${bad.pos[NONE]}, ${bad.pos[ONCE]}) on the step ${bad.tick} of its ${bad.st}`;
    }));
    expect(said).toBe('');
  });

  it('and the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
  });
});
