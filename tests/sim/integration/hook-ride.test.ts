// THE SWARMER'S HOOK, ON THE REAL LOOP (row O1940 of work/OWED.md; by rule 24 (6), my own choice of the next
// open clause of the row: the first attack a player meets). The Swarmer is the role of minute zero
// (game-plan/ENEMIES-behaviours.md l.646, "Pack Flanker on level 1, because minute zero teaches Swarmer"),
// and a regular's one attack is the Hook. THE PLAN'S LINES, game-plan/ENEMIES-behaviours.md:
//   l.80: "**When**: At most 0.85 L and facing the rider with clear footing. `cooldown_s` 2.10 s. At most
//     two Swarmer Hooks in progress; at most three from LA6 onward, subject to `WarningBudget`.";
//   l.81: "**Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.70 s.";
//   l.83: "W1 halts lead foot and lowers the shoulders.";
//   l.84: "**Strike**: 0.10 s, 0.75 L reach, 55-degree full Cone, Graze. S1 snaps weapon or claws across
//     the front, heel planted"; "Feet do not lunge.";
//   l.85: "**Recovery**: 0.32 s.".
// WHY THIS FILE: the enemies' own tests lay a Boar Raider on a fixture. On the real loop the director sends
// the pack, the knight's weapons fire, the bodies die in their wind-ups, and what stands here is what a
// player meets in his first seconds. Every clause reads the contract's words alone: Enemy.act (the card by
// its data id, the state, `since`, `until`, `dir`: src/sim/contract/types.ts, EnemyAct), the places of the
// state, state.hazards with their maker, and state.stats.hitsTaken; no file of the enemies.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// THE RIDES: the bed's first level, each of the bed's seeds, every module the real one, the knight kept
// alive; once he stands from the first step to the last, once he is the bed's fighter. A ride is a quarter
// of the level long: a bound of the test, no figure of the rule. Every Hook of every regular is watched
// from the first step of its wind-up to its last step.
// One clause a test:
//   the ride is whole: Hooks were met, each seen from the first step of its wind-up, by Swarmers alone;
//     some came to their strike, a strike's shape was seen, and the cap was reached, so each bound has
//     something to bind; that some ran to the end of their recovery is asked of a seed over its riders;
//   l.80, "At most 0.85 L": on the first step of a wind-up the body is no further from the knight;
//   l.80, "facing the rider": on that step the bearing of the Hook points from the body at the knight;
//   the contract's word, "`dir` is the locked bearing": the bearing is one pair of numbers to its last step;
//   l.80, "At most two Swarmer Hooks in progress": on no step are more under way than the land's count;
//   l.81, "No ground mark for a regular": the body lays no shape in its wind-up, and its strike's shape
//     says 'none' to the picture (types.ts, HazardMark: "`kind` 'none' says no mark at all");
//   l.81, "0.70 s": a Hook that came to its strike had that many steps of wind-up, as its act said;
//   l.84, "0.10 s": a Hook that came to its recovery had that many steps of strike, as its act said;
//   l.85, "0.32 s": a Hook whose body came out of it alive had that many steps of recovery, as its act said;
//   l.84, "0.75 L reach, 55-degree full Cone, Graze": the one shape of a strike is that cone, from the
//     body's place along its bearing, of the card's class, and it hurts; the class is the rally's
//     (game-plan/BALANCE.md l.194, "their next Graze strike becomes Hit 10"; `rally_strike_class`) where
//     a rally's link stood on the body as the shape was laid (the contract's Enemy.rallyUntil);
//   l.84, the strike begins with its shape: on the first step of a strike the cone stands, or the knight
//     took a hit on that very step (the cone was spent on him);
//   l.83, "halts lead foot": the body stands on one place through its wind-up;
//   l.84, "heel planted", "Feet do not lunge": and through its strike;
//   and the bed's guards find no fault.
// WHAT IS COUNTED AS IN PROGRESS, my reading (pick; l.80 says "in progress" and names no first or last
// step): a Hook is in progress from the first step of its wind-up to the last step of its recovery, the
// three parts the card names. To undo: leave the state 'recover' out of `under`. WHAT BINDS, found by a
// throwaway put back at once (Dec 10, 2026, 4:58 AM MT): with the card's own count raised by one, three
// were under way on both rides of the knight who stands, by this reading, and never more than two in
// wind-up or strike: so by this reading it is the card's count that the file holds, and by the narrower
// one another rule of the enemies would keep it (the land's `WarningBudget`, BALANCE.md l.331).
// NOT HELD HERE: "`cooldown_s` 2.10 s" (on these rides no body lives to a second Hook: the knight's
// weapons take it first); "with clear footing"; "at most three from LA6 onward"; "subject to
// `WarningBudget`" apart from the card's count; (that the knight who moves from its front is
// missed, l.87, what the hit costs him and that it does not move him, l.85, are held in the sibling
// hook-miss-ride.test.ts); the tougher tier (l.88); an elite's, a giant's, a
// boss's or a lord's Hook and its mark (l.82); a summoned body's grace (l.369); other levels and lands;
// anything painted. One Hook of one ride begins on the knight's very place (a Swarmer walks to where he
// stands): the bearing of such a Hook has no knight to point at and is not asked.
// No number of the game is typed: the times, the range, the reach, the angle and the class are the plan's,
// read from the data; the counts are the plan's words by the data; the card is named by its data id; the
// land is the state's own; the seeds are the bed's; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { PI, cos, hypot, sin } from '../../../src/core/math';
import { enemyAttack, enemyAttackNumber, proseNumber, proseNumbers, settingWord } from '../../../src/data/index';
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
/** The degrees of half a turn: a unit, not a number of the game. */
const HALF_TURN_DEG = 180;
/** The role's word of the plan (ENEMIES-behaviours.md l.74). */
const SWARMER = 'Swarmer';
/** The card, by its data id (ENEMIES-behaviours.md l.78). */
const HOOK = 'Hook, Swarmer';
/** l.80: the range, in L. */
const RANGE = enemyAttackNumber(HOOK, 'range_L');
/** l.81, l.84, l.85: the three times of the card, in steps. */
const TELL = ticksOf(enemyAttackNumber(HOOK, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(HOOK, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(HOOK, 'recovery_s'));
/** l.84: the cone's reach in L, half its full angle in radians, and the class of the blow. */
const REACH = enemyAttackNumber(HOOK, 'reach_L');
const HALF_CONE = (enemyAttackNumber(HOOK, 'cone_deg') * PI) / HALF_TURN_DEG / TWO;
const CLASS = enemyAttack(HOOK).strikeClass;
/** The class a rally raises a linked body's next strike of the lowest class to (game-plan/BALANCE.md l.194, l.1094). */
const RAISED = settingWord('rally_strike_class');
/** l.80: the most in progress, and the plan's words of the later lands: the greater count and the land it holds from. */
const CAP = proseNumber('swarmer_hooks_in_progress_max');
const [CAP_LATER, LATER_FROM] = proseNumbers('swarmer_hooks_in_progress_max_from_land') as [number, number];
/** The most Hooks in progress on a land, by the plan's words. */
function capOf(land: number): number {
  return land >= LATER_FROM ? CAP_LATER : CAP;
}
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

type Pair = readonly [number, number];
/** A shape the body had made, as a step saw it: the hazard's words and its shape. */
interface Laid { attack: string; card: string | undefined; cls: string; phase: string; mark: string | undefined; shape: HazardShape }
/** One step of a Hook: the tick, the act's state and its two ticks, the bearing, the body's place, its shapes, and whether the knight took a hit on the step. */
interface Row { tick: number; st: string; since: number; until: number; dir: Pair; pos: Pair; laid: Laid[]; hit: boolean; rally: boolean }
/** One Hook: its body, the knight's place on its first step, its steps, and how it ended: the body came out alive, the body was gone, or the ride ended. */
interface Hook { id: number; role: string; him: Pair; rows: Row[]; end: 'out' | 'gone' | 'open' }

/** A rider of the bed and the watch: every Hook of every regular, step by step. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private hits = NONE;
  private readonly open = new Map<number, Hook>();
  readonly hooks: Hook[] = [];
  /** The land the ride is on, by the state. */
  land = NONE;
  /** The most Hooks in progress on one step, the step, and the steps on which the land's count was met exactly. */
  most = NONE;
  mostTick: number = NO_TICK;
  full = NONE;

  constructor(private readonly rider: BedRider) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    const hit = state.stats.hitsTaken > this.hits;
    this.hits = state.stats.hitsTaken;
    this.land = state.meta.level.land;
    const him: Pair = [state.rider.pos.x, state.rider.pos.y];
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || e.form !== 'regular' || act === undefined || act.card !== HOOK || act.state === 'move') continue;
      seen.add(e.id);
      let hook = this.open.get(e.id);
      // A new wind-up of a body whose last Hook was not seen to end is a new Hook.
      if (hook !== undefined && act.state === 'tell' && hook.rows[NONE]!.since !== act.since) {
        hook.end = 'out';
        hook = undefined;
      }
      if (hook === undefined) {
        hook = { id: e.id, role: e.role, him, rows: [], end: 'open' };
        this.open.set(e.id, hook);
        this.hooks.push(hook);
      }
      const laid = state.hazards.filter((h) => h.ownerId === e.id).map((h): Laid => ({ attack: h.attack, card: h.card, cls: h.class, phase: h.phase, mark: h.mark?.kind, shape: { ...h.shape } }));
      hook.rows.push({ tick, st: act.state, since: act.since, until: act.until, dir: [act.dir.x, act.dir.y], pos: [e.pos.x, e.pos.y], laid, hit, rally: e.rallyUntil !== undefined && tick < e.rallyUntil });
    }
    for (const [id, hook] of this.open) {
      if (seen.has(id)) continue;
      hook.end = state.enemies.some((e) => e.id === id && !e.gone) ? 'out' : 'gone';
      this.open.delete(id);
    }
    const under = seen.size;
    if (under > this.most) { this.most = under; this.mostTick = tick; }
    if (under === capOf(this.land)) this.full += ONCE;
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

/** The steps of a Hook in one state. */
function of(hook: Hook, st: string): Row[] {
  return hook.rows.filter((r) => r.st === st);
}
/** What a state of a Hook says against the card's steps: nothing, or the first thing wrong. The steps follow one another from `since`, the act says the card's time, and there are as many as the card says. */
function wrong(hook: Hook, st: string, steps: number): string {
  const rows = of(hook, st);
  const first = rows[NONE]!;
  const bad = rows.find((r, i) => r.tick !== first.since + i || r.since !== first.since || r.until - r.since !== steps);
  if (bad !== undefined) return `the body ${hook.id}: the step ${bad.tick} of its ${st} says ${bad.since} to ${bad.until}, where it began at ${first.since} and the card has ${steps} steps`;
  return rows.length === steps ? '' : `the body ${hook.id}: ${rows.length} steps of ${st} from the step ${first.since}, where the card has ${steps}`;
}
/** The first that is not empty, or nothing. */
function firstSaid(said: readonly string[]): string {
  return said.find((s) => s !== '') ?? '';
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the Swarmer's Hook, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

// The clauses of l.84's and l.85's times ask a Hook that came to its recovery and a body that came out of
// it alive. Beside the bed's fighter a ride can hold none (on main 57b00891 the first seed's one Hook that
// came to its strike died in it), so that is asked of each seed over its riders and not of each ride: a
// seed on which no body lived through a Hook would leave the two clauses empty, and is red here.
describe.each(BED_SEEDS.map((seed) => ({ seed })))('the Hooks of seed $seed over its riders', ({ seed }) => {
  const hooks = RIDES.filter((r) => r.seed === seed).flatMap((r) => r.watcher.hooks);

  it('some came to their recovery, and of some the body came out alive', () => {
    const recovered = hooks.filter((h) => of(h, 'recover').length > NONE);
    expect(recovered.length).toBeGreaterThan(NONE);
    expect(recovered.filter((h) => h.end === 'out').length).toBeGreaterThan(NONE);
  });
});

describe('the plan\'s words of the Hook', () => {
  it('are three times, a range, a reach and an angle that are not none, and a class', () => {
    for (const n of [TELL, STRIKE, RECOVERY, RANGE, REACH, HALF_CONE]) expect(n).toBeGreaterThan(NONE);
    expect(CLASS).not.toBeNull();
  });

  it('are two counts, the later lands\' the greater, and neither is none', () => {
    expect(proseNumbers('swarmer_hooks_in_progress_max_from_land').length).toBe(TWO);
    expect(CAP).toBeGreaterThan(NONE);
    expect(CAP_LATER).toBeGreaterThan(CAP);
  });
});

describe.each(RIDES)('the Hooks of the bed\'s first level beside a knight who $how, seed $seed', ({ watcher, run }) => {
  const hooks = watcher.hooks;
  const struck = hooks.filter((h) => of(h, 'strike').length > NONE);
  const recovered = hooks.filter((h) => of(h, 'recover').length > NONE);
  const out = recovered.filter((h) => h.end === 'out');

  it('the ride is whole: Hooks were met from their first step, by Swarmers alone, some to their strike, a shape was seen and the cap was reached', () => {
    expect(run.steps).toBe(WATCH);
    expect(hooks.length).toBeGreaterThan(NONE);
    expect(hooks.filter((h) => h.rows[NONE]!.st !== 'tell' || h.rows[NONE]!.tick !== h.rows[NONE]!.since).map((h) => h.id)).toEqual([]);
    expect([...new Set(hooks.map((h) => h.role))]).toEqual([SWARMER]);
    expect(struck.length).toBeGreaterThan(NONE);
    expect(struck.some((h) => of(h, 'strike').some((r) => r.laid.length > NONE))).toBe(true);
    expect(watcher.full).toBeGreaterThan(NONE);
  });

  it('l.80, "At most 0.85 L": on the first step of a wind-up the body is no further from the knight than the card\'s range', () => {
    const said = firstSaid(hooks.map((h) => {
      const r = h.rows[NONE]!;
      const d = hypot(h.him[NONE] - r.pos[NONE], h.him[ONCE] - r.pos[ONCE]);
      return d <= RANGE + ROOM ? '' : `the body ${h.id} began its wind-up on the step ${r.tick} at ${d} L from the knight`;
    }));
    expect(said).toBe('');
  });

  it('l.80, "facing the rider": on the first step of a wind-up the bearing points from the body at the knight', () => {
    const apart = hooks.filter((h) => h.him[NONE] !== h.rows[NONE]!.pos[NONE] || h.him[ONCE] !== h.rows[NONE]!.pos[ONCE]);
    expect(apart.length).toBeGreaterThan(NONE);
    const said = firstSaid(apart.map((h) => {
      const r = h.rows[NONE]!;
      const x = h.him[NONE] - r.pos[NONE];
      const y = h.him[ONCE] - r.pos[ONCE];
      const d = hypot(x, y);
      return Math.abs(r.dir[NONE] - x / d) <= ROOM && Math.abs(r.dir[ONCE] - y / d) <= ROOM ? '' : `the body ${h.id} on the step ${r.tick}: its bearing (${r.dir[NONE]}, ${r.dir[ONCE]}), the knight at (${x / d}, ${y / d}) of it`;
    }));
    expect(said).toBe('');
  });

  it('the contract\'s word, "`dir` is the locked bearing": the bearing of a Hook is one pair of numbers from its first step to its last', () => {
    const said = firstSaid(hooks.map((h) => {
      const first = h.rows[NONE]!;
      const bad = h.rows.find((r) => r.dir[NONE] !== first.dir[NONE] || r.dir[ONCE] !== first.dir[ONCE]);
      return bad === undefined ? '' : `the body ${h.id}: the bearing moved on the step ${bad.tick}`;
    }));
    expect(said).toBe('');
  });

  it('l.80, "At most two Swarmer Hooks in progress": on no step are more under way than the land\'s count', () => {
    const cap = capOf(watcher.land);
    const said = watcher.most <= cap ? '' : `${watcher.most} Hooks in progress at once, the first time on the step ${watcher.mostTick}, where the land ${watcher.land} has ${cap}`;
    expect(said).toBe('');
  });

  it('l.81, "No ground mark for a regular": the body lays no shape in its wind-up, and its strike\'s shape says \'none\' to the picture', () => {
    const said = firstSaid(hooks.map((h) => {
      const told = of(h, 'tell').find((r) => r.laid.length > NONE);
      if (told !== undefined) return `the body ${h.id} lays a shape on the step ${told.tick} of its wind-up`;
      const marked = of(h, 'strike').find((r) => r.laid.some((l) => l.mark !== 'none'));
      return marked === undefined ? '' : `the body ${h.id}: the shape of its strike says ${String(marked.laid[NONE]!.mark)} on the step ${marked.tick}`;
    }));
    expect(said).toBe('');
  });

  it('l.81, "The wind-up is the warning, 0.70 s": a Hook that came to its strike had the card\'s steps of wind-up, as its act said', () => {
    expect(firstSaid(struck.map((h) => wrong(h, 'tell', TELL)))).toBe('');
  });

  it('l.84, "0.10 s": a Hook that came to its recovery had the card\'s steps of strike, as its act said', () => {
    expect(firstSaid(recovered.map((h) => wrong(h, 'strike', STRIKE)))).toBe('');
  });

  it('l.85, "0.32 s": a Hook whose body came out of it alive had the card\'s steps of recovery, as its act said', () => {
    expect(firstSaid(out.map((h) => wrong(h, 'recover', RECOVERY)))).toBe('');
  });

  it('l.84, "0.75 L reach, 55-degree full Cone, Graze": the one shape of a strike is the card\'s cone from the body\'s place along its bearing, of the card\'s class (or the rally\'s, BALANCE.md l.194, for a body a rally links as it is laid), and it hurts', () => {
    const said = firstSaid(struck.flatMap((h) => of(h, 'strike').filter((r) => r.laid.length > NONE).map((r) => {
      const at = `the body ${h.id} on the step ${r.tick}`;
      if (r.laid.length !== ONCE) return `${at}: ${r.laid.length} shapes`;
      const l = r.laid[NONE]!;
      const s = l.shape;
      if (s.kind !== 'sector') return `${at}: a ${s.kind}`;
      // The class is the card's, or the rally's for a body a rally links as its shape is laid (BALANCE.md
      // l.194: "their next Graze strike becomes Hit 10"): the link stood on the step the shape first lay
      // or on the step before it (the contract's Enemy.rallyUntil, as the watch read it).
      const first = h.rows.findIndex((o) => o.laid.length > NONE);
      const linked = h.rows[first]!.rally || h.rows[first - ONCE]?.rally === true;
      if (l.card !== HOOK || (l.cls !== CLASS && !(linked && l.cls === RAISED)) || l.phase !== 'live') return `${at}: the card ${String(l.card)}, the class ${l.cls}${linked ? ', a rally\'s link on the body' : ''}, the phase ${l.phase}`;
      if (s.x !== r.pos[NONE] || s.y !== r.pos[ONCE]) return `${at}: the cone stands at (${s.x}, ${s.y}), the body at (${r.pos[NONE]}, ${r.pos[ONCE]})`;
      if (s.rInner !== NONE || s.rOuter !== REACH) return `${at}: the cone reaches from ${s.rInner} to ${s.rOuter} L`;
      if (Math.abs(s.halfAngle - HALF_CONE) > ROOM) return `${at}: half the cone is ${s.halfAngle}`;
      return Math.abs(cos(s.dir) - r.dir[NONE]) <= ROOM && Math.abs(sin(s.dir) - r.dir[ONCE]) <= ROOM ? '' : `${at}: the cone looks along ${s.dir}, the bearing is (${r.dir[NONE]}, ${r.dir[ONCE]})`;
    })));
    expect(said).toBe('');
  });

  it('l.84, the strike begins with its shape: on the first step of a strike the cone stands, or the knight took a hit on that very step', () => {
    const said = firstSaid(struck.map((h) => {
      const r = of(h, 'strike')[NONE]!;
      return r.laid.length > NONE || r.hit ? '' : `the body ${h.id}: no shape on the first step ${r.tick} of its strike, and the knight took no hit on it`;
    }));
    expect(said).toBe('');
  });

  it('l.83, "halts lead foot": the body stands on one place through its wind-up', () => {
    const said = firstSaid(hooks.map((h) => {
      const first = h.rows[NONE]!;
      const bad = of(h, 'tell').find((r) => r.pos[NONE] !== first.pos[NONE] || r.pos[ONCE] !== first.pos[ONCE]);
      return bad === undefined ? '' : `the body ${h.id} moved on the step ${bad.tick} of its wind-up`;
    }));
    expect(said).toBe('');
  });

  it('l.84, "heel planted", "Feet do not lunge": the body stands on that place through its strike', () => {
    const said = firstSaid(struck.map((h) => {
      const first = h.rows[NONE]!;
      const bad = of(h, 'strike').find((r) => r.pos[NONE] !== first.pos[NONE] || r.pos[ONCE] !== first.pos[ONCE]);
      return bad === undefined ? '' : `the body ${h.id} moved on the step ${bad.tick} of its strike`;
    }));
    expect(said).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
