// THE OGRE-KNIGHT'S SHIELD SHOVE ON THE REAL LOOP (the keeper's row O1940, the next open clause by my own
// choice, rule 24 (6)): the Heavy Shieldbearer's one attack as a regular, on the level whose lesson it is.
// No file of this folder rode a Shield Shove before this one (the folder searched, Dec 10, 2026); the
// enemies' own tests lay the body on a fixture (tests/sim/enemies/).
// THE PLAN, game-plan/ENEMIES-behaviours.md:
//   l.163: "stops turning during a tell".
//   l.167: "**When**: Rider in front within 1.00 L and facing within the planned Cone. `cooldown_s`
//     3.10 s; one active, with a second allowed from LA6 onward only on a different rider approach angle."
//   l.168: "**Tell**: No ground mark for a regular (LR467 (1)). The wind-up is the warning, 0.85 s."
//   l.171: "**Strike**: 0.14 s, 0.90 L Cone at 70 degrees, Hit. S1 stamps forward within its stance,
//     without moving the feet anchor."
//   l.172: "**Recovery**: 0.55 s, guard down and class-table push."
// THE RIDES: the level of the first land that the roster names as the Ogre-Knight's first, both seeds of
// the bed, a view of 1 by name, the knight kept alive, no save's first run, the first half of the level;
// once the knight stands and once he is the bed's fighter. (The bed's kiter met no Shield Shove on a
// throwaway of the same half: no rider of his is here.) Every Shield Shove is watched from the first step
// of its wind-up to its last step.
// One clause a test:
//   the ride is whole: it ran its steps, and each Shield Shove it met was seen from the first step of
//     its wind-up, by a regular of the plain tier alone and by the one body the roster names;
//   l.167, "within 1.00 L": on the first step of a wind-up the body is no further from the knight;
//   l.167, "Rider in front", "facing within the planned Cone": on that step the knight stands inside
//     half the cone's angle of the Shield Shove's bearing;
//   l.163, "stops turning during a tell", and the contract's word, "`dir` is the locked bearing": the
//     bearing is one pair of numbers from the first step to the last;
//   l.167, "`cooldown_s` 3.10 s": from the step a recovery named as its end to the first step of the
//     same body's next Shield Shove are no fewer steps than the card's;
//   l.168, "No ground mark for a regular": the body lays no shape in its wind-up, and its strike's shape
//     says 'none' to the picture;
//   l.168, "0.85 s": the wind-up says the card's time on its first step, its end moves by one step for
//     each step the body is held and by nothing else, and the strike begins on the step it names;
//   l.171, "0.14 s": the strike likewise, and the recovery begins on the step it names;
//   l.172, "0.55 s": the recovery likewise, and a body that came out of it alive left it on the step it
//     names;
//   l.171, "0.90 L Cone at 70 degrees, Hit": the one shape of a strike is that cone, from the body's
//     place along its bearing, of the card and of its class, live (or in its tell while its body is
//     held: a held strike is held with its body and cannot hurt, the cure of the keeper's O2791), and
//     its damage is that class's of the level;
//   l.171, the strike begins with its shape: on the first step of a strike the cone stands, or the
//     knight took a hit on that very step (the cone was spent on him);
//   l.171, "without moving the feet anchor": the body stands on one place through its wind-up and its
//     strike;
//   the bed's guards find no fault;
//   O2718, l.167, "one active": on no step is more than one body in a Shield Shove.
// And once over the rides: together they are whole (Shield Shoves were met; some came to their strike,
// to their recovery and out of it alive; a strike's shape was seen; a body began a second one; one was
// begun apart from the knight's very place). A FAULT OF MY OWN DESIGN SET RIGHT (Dec 10, 2026, 3:24 PM
// MT, the same as the Cross-Snap's and the Freeze's): these were asked of each ride, and under the cure
// of O2718 the fighter's ride on the bed's first seed met no body that began a second one; a ride's
// luck is no rule.
// WHEN A BODY IS HELD, as the watch reads it: a step where the state of the step before said a stun past
// that step. How many such steps the ride met is printed.
// A FAULT FOUND HERE, HELD AS AN EXPECTED FAILURE (found Dec 10, 2026, 9:23 AM MT; the lead's ruling of
// 9:50 AM MT, RULING 2: "a fault by ENEMIES-behaviours.md l.167 ... The cure is the enemies builders; hold
// your clause as an expected failure with its row on your line; the keeper writes the row"): l.167, "one
// active, with a second allowed from LA6 onward": on this level of the first land two bodies stand in a
// Shield Shove at once, on every ride of these (src/sim/enemies/index.ts, `capOf`, gives the card the
// Swarmer Hook's count). The clause is the last of each ride and stood as an expected failure. TURNED to
// a plain clause (Dec 10, 2026, 3:24 PM MT) in the head that joins the cure: the enemies' builder's
// "The Shield Shove's cap by its card", df65d0b9a, as it stands under agent/land-8-freeze 4dd79fda; its
// row is out of tests/tools/skips.list.ts. The land a second may stand from is read from the card's own
// words. How many stood at once is printed.
// NOT HELD HERE: the second "on a different rider approach angle" from that land on; the guard (l.163:
// the `GuardArc`, the half damage from the front, "guard down" in the recovery); "class-table push" (in
// how many recoveries the body was moved is printed); "No forced rider movement"; that the knight who
// turns away is missed (l.174) and what the Hit costs him (he is kept alive); the tougher tier (l.175:
// none came); the Braced Shove and the Giant Shield Shove; an elite's, a giant's, a boss's or a lord's
// Cone mark (l.169); the lesson's beat of the role; a Shield Shove begun on the knight's very place (the
// bearing has no knight to point at: counted and not asked); other levels and lands; anything painted
// or heard.
// No number of the game is typed: the times, the cooldown and the class are the card's by the data's
// attack cards; the range, the reach and the angle are the card's measures, read by their place in its
// fields; the level is the roster's; the card and the body are named by their data ids; the seeds are
// the bed's; every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { PI, cos, hypot, sin } from '../../../src/core/math';
import { attackCard, catalogue, enemyCards, rosters } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { HazardShape, InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The degrees of half a turn: a unit, not a number of the game. */
const HALF_TURN_DEG = 180;
/** The card, by its data id (ENEMIES-behaviours.md l.165), and the set of the data's attack cards it stands in. */
const SHOVE = 'Shield Shove, Heavy Shieldbearer';
const SET = 'behaviours';
/** The body, by the roster's name of it (ENEMIES-roster.md, the first land). */
const OGRE = 'Ogre-Knight';
/** The form of the body that owns the card as a regular's. */
const REGULAR = 'regular';
/** The card as the data's attack cards hold it: its three times, its cooldown, the class of its strike. */
const CARD = attackCard(SET, SHOVE);
/** The card's own words, for the measures no view names: the nth measure of a unit in a field, or none. */
const WORDS = enemyCards.find((c) => c.heading === SHOVE);
function measure(field: string, unit: string, n: number): number {
  return WORDS?.fields[field]?.measures.filter((m) => m.unit === unit)[n]?.value ?? NONE;
}
/**
 * l.167, "one active, with a second allowed from LA6 onward": the land a second may stand from, read from
 * the card's own words (no view of the data names it); not a number where the words are not found.
 */
const SECOND_FROM = Number(/one active, with a second allowed from LA(\d+) onward/.exec(WORDS?.fields['When']?.raw ?? '')?.[ONCE]);
/** l.167: the range, in L (the first length of the card's When). */
const RANGE = measure('When', 'L', NONE);
/** l.168, l.171, l.172: the three times of the card, in steps; l.167: its cooldown, in steps. */
const TELL = ticksOf(CARD.tell_s ?? NONE);
const STRIKE = ticksOf(CARD.strike_s ?? NONE);
const RECOVERY = ticksOf(CARD.recovery_s ?? NONE);
const COOLDOWN = ticksOf(CARD.cooldown_s ?? NONE);
/** l.171: the cone's reach in L (the first length of the card's Strike), half its full angle in radians (the first angle), and the class. */
const REACH = measure('Strike', 'L', NONE);
const HALF_CONE = (measure('Strike', 'degree', NONE) * PI) / HALF_TURN_DEG / TWO;
const CLASS = CARD.strikeClass;
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);

/** The first land's rows, and the roster's row of the body in it. */
const LAND = data.tables.levels[NONE]!;
const ROSTERED = rosters.find((l) => l.number === LAND.number)?.bodies.find((b) => b.name === OGRE);
/** The level the roster names as the body's first. */
const FIRST_MET = ROSTERED?.fields['First met']?.level;
const ROW = LAND.levels.find((r) => r.level === FIRST_MET) ?? LAND.levels[NONE]!;
const ID = levelId({ land: LAND.number, level: ROW.level });
const LEVEL = data.level(ID);
/** The steps of a ride: a half of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(LEVEL.lengthS) / TWO);
/** The bed's start with the level in its place, no save's first run, a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, level: ID, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/**
 * The damage before armour of a class on a level, by the plan's rule of it (BALANCE.md, the growth by the
 * level and by the land, and the land's own multiplier where the data names one), as the siblings read it.
 */
function scaled(cls: string, ref: { land: number; level: number }): number {
  const base = data.number(cls.toLowerCase() as Parameters<typeof data.number>[number]) * (ONCE + data.number('level_dmg_step') * (ref.level - ONCE)) * (ONCE + data.number('land_dmg_step') * (ref.land - ONCE));
  const cell = data.columns('wave_dmg_land_mult')[`Land ${ref.land}`];
  return typeof cell === 'number' ? base * cell : base;
}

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

type Pair = readonly [number, number];
/** A shape the body had made, as a step saw it: the hazard's words and its shape. */
interface Laid { attack: string; card: string | undefined; cls: string; phase: string; mark: string | undefined; raw: number | undefined; shape: HazardShape }
/** One step of a Shield Shove: the tick, the act's state and its two ticks, the bearing, the body's place, the stun it stood under, its shapes, and whether the knight took a hit on the step. */
interface Row { tick: number; st: string; since: number; until: number; dir: Pair; pos: Pair; stun: number; laid: Laid[]; hit: boolean }
/** One Shield Shove: its body, the body's form, kind and tier, the knight's place on its first step, its steps, and how it ended: the body came out alive, the body was gone, or the ride ended. */
interface Shove { id: number; form: string; body: string; tougher: boolean; him: Pair; rows: Row[]; end: 'out' | 'gone' | 'open' }

/** A rider of the bed and the watch: every Shield Shove of every body, step by step. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private hits = NONE;
  private readonly open = new Map<number, Shove>();
  readonly shoves: Shove[] = [];
  /** The most bodies in a Shield Shove on one step, and in its wind-up or its strike; the steps on which a body stood held in one. */
  most = NONE;
  mostBefore = NONE;
  held = NONE;

  constructor(private readonly rider: BedRider) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    const hit = state.stats.hitsTaken > this.hits;
    this.hits = state.stats.hitsTaken;
    const him: Pair = [state.rider.pos.x, state.rider.pos.y];
    const seen = new Set<number>();
    let before = NONE;
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || act === undefined || act.card !== SHOVE || act.state === 'move') continue;
      seen.add(e.id);
      if (act.state !== 'recover') before += ONCE;
      if (tick < e.stunUntil) this.held += ONCE;
      let shove = this.open.get(e.id);
      // A new wind-up of a body whose last Shield Shove was not seen to end is a new one.
      if (shove !== undefined && act.state === 'tell' && shove.rows[NONE]!.since !== act.since) {
        shove.end = 'out';
        shove = undefined;
      }
      if (shove === undefined) {
        shove = { id: e.id, form: e.form, body: e.body, tougher: e.tougher === true, him, rows: [], end: 'open' };
        this.open.set(e.id, shove);
        this.shoves.push(shove);
      }
      const laid = state.hazards.filter((h) => h.ownerId === e.id).map((h): Laid => ({ attack: h.attack, card: h.card, cls: h.class, phase: h.phase, mark: h.mark?.kind, raw: h.raw, shape: { ...h.shape } }));
      shove.rows.push({ tick, st: act.state, since: act.since, until: act.until, dir: [act.dir.x, act.dir.y], pos: [e.pos.x, e.pos.y], stun: e.stunUntil, laid, hit });
    }
    for (const [id, shove] of this.open) {
      if (seen.has(id)) continue;
      shove.end = state.enemies.some((e) => e.id === id && !e.gone) ? 'out' : 'gone';
      this.open.delete(id);
    }
    this.most = Math.max(this.most, seen.size);
    this.mostBefore = Math.max(this.mostBefore, before);
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

/** The steps of a Shield Shove in one state. */
function of(shove: Shove, st: string): Row[] {
  return shove.rows.filter((r) => r.st === st);
}
/**
 * What a state of a Shield Shove says against the card's steps: nothing, or the first thing wrong, as in
 * the siblings. On its first step the act says the card's time from that step; from one step to the next
 * the end moves by one where the body was held and by nothing where it was not; and where the state ended
 * in the next one (`whole`), its steps run to the step before the end it named.
 */
function wrong(shove: Shove, st: string, steps: number, whole: boolean): string {
  const rows = of(shove, st);
  const first = rows[NONE]!;
  if (first.tick !== first.since || first.until - first.since !== steps) return `the body ${shove.id}: the first step ${first.tick} of its ${st} says ${first.since} to ${first.until}, where the card has ${steps} steps`;
  for (let i = ONCE; i < rows.length; i += ONCE) {
    const [a, b] = [rows[i - ONCE]!, rows[i]!];
    const held = b.tick < a.stun ? ONCE : NONE;
    if (b.tick !== a.tick + ONCE || b.since !== a.since || b.until - a.until !== held) return `the body ${shove.id}: the step ${b.tick} of its ${st} says ${b.since} to ${b.until} after ${a.since} to ${a.until} on the step ${a.tick}${held === ONCE ? ', held' : ''}`;
  }
  const last = rows[rows.length - ONCE]!;
  if (whole && last.tick !== last.until - ONCE && !(last.tick + ONCE < last.stun)) return `the body ${shove.id}: its ${st} ended on the step ${last.tick}, where it named ${last.until}`;
  return rows.length >= (whole ? steps : NONE) ? '' : `the body ${shove.id}: ${rows.length} steps of ${st} from the step ${first.since}, where the card has ${steps}`;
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
  const run = bedRun(`the Ogre-Knight's Shield Shove on ${ID}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe('the plan\'s words of the Shield Shove', () => {
  it('are three times, a cooldown, a range, a reach and an angle that are not none, the reach inside the range\'s twice, the angle under half a turn, and a class', () => {
    for (const n of [TELL, STRIKE, RECOVERY, COOLDOWN, RANGE, REACH, HALF_CONE]) expect(n).toBeGreaterThan(NONE);
    expect(REACH).toBeLessThan(RANGE * TWO);
    expect(HALF_CONE).toBeLessThan(PI / TWO);
    expect(typeof CLASS).toBe('string');
    expect(scaled(CLASS!, { land: LAND.number, level: ROW.level })).toBeGreaterThan(NONE);
  });

  it('l.167 names the land a second Shield Shove may stand from, and the first land lies before it', () => {
    expect(Number.isInteger(SECOND_FROM)).toBe(true);
    expect(LAND.number).toBeLessThan(SECOND_FROM);
  });

  it('and the roster of the first land names the body and the level it is first met on, which is a level of that land and not its first', () => {
    expect(ROSTERED).toBeDefined();
    expect(LAND.levels.some((r) => r.level === FIRST_MET)).toBe(true);
    expect(ROW.level).toBe(FIRST_MET);
    expect(ROW).not.toBe(LAND.levels[NONE]);
  });
});

describe.each(RIDES)(`the Shield Shoves of ${ID} beside a knight who $how, seed $seed`, ({ how, watcher, run }) => {
  const shoves = watcher.shoves;
  const struck = shoves.filter((c) => of(c, 'strike').length > NONE);
  const recovered = shoves.filter((c) => of(c, 'recover').length > NONE);
  const out = recovered.filter((c) => c.end === 'out');
  /** Each Shield Shove that came out of its recovery alive, beside the same body's next one. */
  const again = out.flatMap((c) => {
    const next = shoves.find((n) => n.id === c.id && n.rows[NONE]!.tick > c.rows[NONE]!.tick);
    return next === undefined ? [] : [[c, next] as const];
  });
  /** The Shield Shoves begun apart from the knight's very place. */
  const apart = shoves.filter((c) => c.him[NONE] !== c.rows[NONE]!.pos[NONE] || c.him[ONCE] !== c.rows[NONE]!.pos[ONCE]);
  /** How far the knight stood off a Shield Shove's bearing on its first step, in radians. */
  const off = (c: Shove): number => {
    const r = c.rows[NONE]!;
    const [x, y] = [c.him[NONE] - r.pos[NONE], c.him[ONCE] - r.pos[ONCE]];
    return Math.acos(Math.max(-ONCE, Math.min(ONCE, (x * r.dir[NONE] + y * r.dir[ONCE]) / hypot(x, y))));
  };

  it('the ride is whole: it ran its steps, and each Shield Shove it met was seen from its first step, by a regular of the plain tier alone and the one body the roster names', () => {
    expect(run.steps).toBe(WATCH);
    expect(shoves.filter((c) => c.rows[NONE]!.st !== 'tell' || c.rows[NONE]!.tick !== c.rows[NONE]!.since).map((c) => c.id)).toEqual([]);
    expect(shoves.filter((c) => c.form !== REGULAR).map((c) => c.id)).toEqual([]);
    expect(shoves.filter((c) => c.tougher).map((c) => c.id)).toEqual([]);
    expect(shoves.filter((c) => shownOf(c.body) !== OGRE).map((c) => c.id)).toEqual([]);
    /** The Shield Shoves whose body stood on another place on some step of a state than on the step before it. */
    const moved = (st: string): number => shoves.filter((c) => c.rows.some((r, i) => i > NONE && r.st === st && (r.pos[NONE] !== c.rows[i - ONCE]!.pos[NONE] || r.pos[ONCE] !== c.rows[i - ONCE]!.pos[ONCE]))).length;
    console.log(`  he ${how}: ${shoves.length} Shield Shoves, ${struck.length} to a strike, ${recovered.length} to a recovery, ${out.length} out of it alive, ${again.length} with a next one; ${shoves.length - apart.length} begun on his very place; ${struck.filter((c) => of(c, 'strike').some((r) => r.hit)).length} with a hit of his on a step of the strike; the most bodies in a Shield Shove at once ${watcher.most}, in its wind-up or strike ${watcher.mostBefore}; the body moved in ${moved('tell')} wind-ups, ${moved('strike')} strikes and ${moved('recover')} recoveries; steps held ${watcher.held}`);
  });

  it('l.167, "Rider in front within 1.00 L": on the first step of a wind-up the body is no further from the knight than the card\'s range', () => {
    const said = firstSaid(shoves.map((c) => {
      const r = c.rows[NONE]!;
      const d = hypot(c.him[NONE] - r.pos[NONE], c.him[ONCE] - r.pos[ONCE]);
      return d <= RANGE + ROOM ? '' : `the body ${c.id} began its wind-up on the step ${r.tick} at ${d} L from the knight, where the card has ${RANGE} L`;
    }));
    expect(said).toBe('');
  });

  it('l.167, "Rider in front", "facing within the planned Cone": on the first step of a wind-up the knight stands inside half the cone\'s angle of the bearing', () => {
    console.log(`  the furthest the knight stood off a bearing on a first step, in radians (half the cone: ${HALF_CONE}): ${Math.max(...apart.map(off))} of ${apart.length}`);
    const said = firstSaid(apart.map((c) => (off(c) <= HALF_CONE + ROOM ? '' : `the body ${c.id} on the step ${c.rows[NONE]!.tick}: the knight stands ${off(c)} off its bearing, where half the cone is ${HALF_CONE}`)));
    expect(said).toBe('');
  });

  it('l.163, "stops turning during a tell", and the contract\'s word, "`dir` is the locked bearing": the bearing of a Shield Shove is one pair of numbers from its first step to its last', () => {
    const said = firstSaid(shoves.map((c) => {
      const first = c.rows[NONE]!;
      const bad = c.rows.find((r) => r.dir[NONE] !== first.dir[NONE] || r.dir[ONCE] !== first.dir[ONCE]);
      return bad === undefined ? '' : `the body ${c.id}: the bearing moved on the step ${bad.tick} of its ${bad.st}`;
    }));
    expect(said).toBe('');
  });

  it('l.167, "`cooldown_s` 3.10 s": from the step a Shield Shove\'s recovery named as its end to the first step of the same body\'s next one are no fewer steps than the card\'s cooldown', () => {
    const waits = again.map(([c, next]) => next.rows[NONE]!.tick - of(c, 'recover').pop()!.until);
    console.log(`  the least wait between a recovery's end and the body's next Shield Shove, in steps (the card: ${COOLDOWN}): ${Math.min(...waits)} of ${waits.length}`);
    for (const [i, wait] of waits.entries()) expect(wait, `the body ${again[i]![NONE].id}, its Shield Shove of the step ${again[i]![NONE].rows[NONE]!.tick}`).toBeGreaterThanOrEqual(COOLDOWN);
  });

  it('l.168, "No ground mark for a regular": the body lays no shape in its wind-up, and its strike\'s shape says \'none\' to the picture', () => {
    const said = firstSaid(shoves.map((c) => {
      const told = of(c, 'tell').find((r) => r.laid.length > NONE);
      if (told !== undefined) return `the body ${c.id} lays a shape on the step ${told.tick} of its wind-up`;
      const marked = of(c, 'strike').find((r) => r.laid.some((l) => l.mark !== 'none'));
      return marked === undefined ? '' : `the body ${c.id}: the shape of its strike says ${String(marked.laid[NONE]!.mark)} on the step ${marked.tick}`;
    }));
    expect(said).toBe('');
  });

  it('l.168, "The wind-up is the warning, 0.85 s": the wind-up says the card\'s time on its first step, its end moves by one step for each step the body is held and by nothing else, and the strike begins on the step it names: the warning is never shorter', () => {
    expect(firstSaid(shoves.map((c) => wrong(c, 'tell', TELL, struck.includes(c))))).toBe('');
    for (const c of struck) expect(of(c, 'strike')[NONE]!.tick, `the body ${c.id}`).toBe(of(c, 'tell').pop()!.until);
    for (const c of struck) expect(of(c, 'tell').length, `the body ${c.id}`).toBeGreaterThanOrEqual(TELL);
  });

  it('l.171, "0.14 s": the strike says the card\'s time on its first step, its end moves by one step for each step the body is held, and the recovery begins on the step it names', () => {
    expect(firstSaid(struck.map((c) => wrong(c, 'strike', STRIKE, recovered.includes(c))))).toBe('');
    for (const c of recovered) expect(of(c, 'recover')[NONE]!.tick, `the body ${c.id}`).toBe(of(c, 'strike').pop()!.until);
  });

  it('l.172, "0.55 s": the recovery says the card\'s time on its first step, its end moves by one step for each step the body is held, and a body that came out of it alive left it on the step it names', () => {
    expect(firstSaid(recovered.map((c) => wrong(c, 'recover', RECOVERY, out.includes(c))))).toBe('');
  });

  it('l.171, "0.90 L Cone at 70 degrees, Hit": the one shape of a strike is the card\'s cone from the body\'s place along its bearing, of the card and its class, live, and its damage is that class\'s of the level', () => {
    const raw = scaled(CLASS!, { land: LAND.number, level: ROW.level });
    const said = firstSaid(struck.flatMap((c) => of(c, 'strike').filter((r) => r.laid.length > NONE).map((r) => {
      const at = `the body ${c.id} on the step ${r.tick}`;
      if (r.laid.length !== ONCE) return `${at}: ${r.laid.length} shapes`;
      const l = r.laid[NONE]!;
      const s = l.shape;
      if (s.kind !== 'sector') return `${at}: a ${s.kind}`;
      // Live; or in its tell while its body is held: the state of the step before said a stun to this step or past it (the cure of O2791 holds the strike with its body).
      const stands = l.phase === 'live' || (l.phase === 'tell' && r.tick <= r.stun);
      if (l.card !== SHOVE || l.cls !== CLASS || !stands) return `${at}: the card ${String(l.card)}, the class ${l.cls}, the phase ${l.phase}`;
      if (l.raw !== raw) return `${at}: the damage ${String(l.raw)}, where the level makes the class ${raw}`;
      if (s.x !== r.pos[NONE] || s.y !== r.pos[ONCE]) return `${at}: the cone stands at (${s.x}, ${s.y}), the body at (${r.pos[NONE]}, ${r.pos[ONCE]})`;
      if (s.rInner !== NONE || s.rOuter !== REACH) return `${at}: the cone reaches from ${s.rInner} to ${s.rOuter} L`;
      if (Math.abs(s.halfAngle - HALF_CONE) > ROOM) return `${at}: half the cone is ${s.halfAngle}`;
      return Math.abs(cos(s.dir) - r.dir[NONE]) <= ROOM && Math.abs(sin(s.dir) - r.dir[ONCE]) <= ROOM ? '' : `${at}: the cone looks along ${s.dir}, the bearing is (${r.dir[NONE]}, ${r.dir[ONCE]})`;
    })));
    expect(said).toBe('');
  });

  it('l.171, the strike begins with its shape: on the first step of a strike the cone stands, or the knight took a hit on that very step', () => {
    const said = firstSaid(struck.map((c) => {
      const r = of(c, 'strike')[NONE]!;
      return r.laid.length > NONE || r.hit ? '' : `the body ${c.id}: no shape on the first step ${r.tick} of its strike, and the knight took no hit on it`;
    }));
    expect(said).toBe('');
  });

  it('l.171, "without moving the feet anchor": the body stands on one place through its wind-up and its strike', () => {
    const said = firstSaid(shoves.map((c) => {
      const first = c.rows[NONE]!;
      const bad = c.rows.find((r) => r.st !== 'recover' && (r.pos[NONE] !== first.pos[NONE] || r.pos[ONCE] !== first.pos[ONCE]));
      return bad === undefined ? '' : `the body ${c.id} moved on the step ${bad.tick} of its ${bad.st}`;
    }));
    expect(said).toBe('');
  });

  it('and the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
  });

  it('O2718 (the lead\'s ruling of Dec 10, 2026, 9:50 AM MT, RULING 2; `capOf`): l.167, "one active, with a second allowed from LA6 onward": on no step of this land, which lies before that one, is more than one body in a Shield Shove', () => {
    expect(watcher.most).toBeLessThanOrEqual(ONCE);
  });
});

describe(`the Shield Shoves of ${ID}, over the rides`, () => {
  it('together the rides are whole: Shield Shoves were met, some to their strike, to their recovery and out of it alive; a shape was seen; a body began a second one; and one was begun apart from the knight\'s very place', () => {
    const sum = (of: (shoves: readonly Shove[]) => number): number => RIDES.reduce((total, ride) => total + of(ride.watcher.shoves), NONE);
    const outOf = (shoves: readonly Shove[]): Shove[] => shoves.filter((c) => of(c, 'recover').length > NONE && c.end === 'out');
    expect(sum((shoves) => shoves.length), 'a Shield Shove').toBeGreaterThan(NONE);
    expect(sum((shoves) => shoves.filter((c) => of(c, 'strike').length > NONE).length), 'one that came to its strike').toBeGreaterThan(NONE);
    expect(sum((shoves) => shoves.filter((c) => of(c, 'recover').length > NONE).length), 'one that came to its recovery').toBeGreaterThan(NONE);
    expect(sum((shoves) => outOf(shoves).length), 'one that came out of its recovery alive').toBeGreaterThan(NONE);
    expect(sum((shoves) => shoves.filter((c) => of(c, 'strike').some((r) => r.laid.length > NONE)).length), 'a strike whose shape was seen').toBeGreaterThan(NONE);
    expect(sum((shoves) => outOf(shoves).filter((c) => shoves.some((n) => n.id === c.id && n.rows[NONE]!.tick > c.rows[NONE]!.tick)).length), 'a body that began a second one').toBeGreaterThan(NONE);
    expect(sum((shoves) => shoves.filter((c) => c.him[NONE] !== c.rows[NONE]!.pos[NONE] || c.him[ONCE] !== c.rows[NONE]!.pos[ONCE]).length), 'one begun apart from the knight\'s very place').toBeGreaterThan(NONE);
  });
});
