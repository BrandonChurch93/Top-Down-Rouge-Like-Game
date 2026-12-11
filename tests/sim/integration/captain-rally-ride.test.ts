// THE IRONCLAD CAPTAIN'S SHIELD-WALL RALLY ON THE REAL LOOP (the keeper's row O1940, the next open clause
// by my own choice, rule 24 (6)): the circle of the first named elite a player meets, the one mark of his
// that is no danger. Its sibling of the same body is captain-cleave-ride.test.ts (the Heavy Cleave). No
// file of this folder rode a rally of an elite before this one (the folder listed and the journal
// searched, Dec 10, 2026); the elites' own beds hold the card apart from the loop
// (tests/sim/enemies/elites/).
// THE PLAN:
//   game-plan/ENEMIES-behaviours.md l.37: "On its first frame lock the origin, facing vector and endpoint".
//   game-plan/ENEMIES-elites.md l.20: "pauses the elite, all its clocks, and its marks in place until
//     thaw" (of a Freeze; the hand of the elites holds it so for every step the body is held, as the
//     sibling says).
//   game-plan/ENEMIES-elites.md l.42: "At least one eligible unlinked walking regular is inside 3.00 L.
//     `Cooldown` 6.00 s after Recovery.", "does not start if Heavy Cleave is in progress", "(ties by
//     arrival; excludes bosses, lords, elites, Banners, Sappers, Plunderers, Fliers, Burrowers
//     underground, children)".
//   game-plan/ENEMIES-elites.md l.43: "No red danger mark. Broken warm bone-gold circle, radius 3.00 L,
//     expands with notched shield-rim ticks under all danger marks for 0.90 s."
//   game-plan/ENEMIES-elites.md l.44: "W1 plants wide iron greaves", "broken bone-gold aura ring locks at
//     3.00 L".
//   game-plan/ENEMIES-elites.md l.45: "0.20 s, zero direct damage."
//   game-plan/ENEMIES-elites.md l.46: "0.45 s".
// THE RIDES: the bed's first level, both seeds of the bed, a view of 1 by name, the knight kept alive, a
// quarter of the level each (the Captain comes in it); once the knight stands and once he fights as the
// bed's fighter: the four rides of the sibling. Every Shield-Wall Rally is watched from the first step of
// its wind-up to its last step.
// One clause a test:
//   the ride is whole: Shield-Wall Rallies were met, each seen from the first step of its wind-up, by a
//     named elite alone and by one kind of body; some came to their strike, to their recovery and out of
//     it alive, a shape was seen in a wind-up and live in a strike, and a body began a second one;
//   elites l.42, "At least one eligible unlinked walking regular is inside 3.00 L": on the first step of
//     a wind-up, or on the step before it, a walking regular that no rally links and the card's brackets
//     do not leave out stands no further from the body than the card's reach;
//   elites l.42, "does not start if Heavy Cleave is in progress": on the step before a wind-up's first
//     the body stood in no step of a Heavy Cleave, the last step of its recovery aside;
//   elites l.42, "`Cooldown` 6.00 s after Recovery": from the step a Shield-Wall Rally's recovery named
//     as its end to the first step of the same body's next one are no fewer steps than the card's;
//   elites l.43, "No red danger mark", "under all danger marks for 0.90 s": on every step of the wind-up
//     one shape of the card lies, it waits, it goes live on the step the wind-up ends, it is shown from
//     the wind-up's first step, and the word it says to the picture is of the neutral family and of the
//     aura's, never one of the danger family and never 'none';
//   elites l.43 and l.44, "circle, radius 3.00 L", "plants", "locks at 3.00 L", and behaviours l.37,
//     "lock the origin": that shape, and the shape its mark shows, is a circle of the card's reach about
//     the body's place, one circle from the first step to the last on which it lies, and the body stands
//     on one place through its wind-up and its strike;
//   elites l.45, "zero direct damage": the shape says the effect that never hurts and names no damage;
//   elites l.43, "0.90 s": the wind-up says the card's time on its first step, its end moves by one step
//     for each step the body is held and by nothing else, and the strike begins on the step it names;
//   elites l.45, "0.20 s": the strike likewise, and a shape that lies in it is live or spent;
//   elites l.46, "0.45 s": the recovery likewise, and no shape of the card waits or is live in it;
//   and the bed's guards find no fault.
// WHAT A WALKING REGULAR IS, as the watch reads it: a body of the enemies whose form is 'regular', whose
// gait by the roster of its land is the word Walk (the catalogue names the body's shown name and land,
// the roster its class word under `speed` or `gait`), that came of no other body (Enemy.parent absent:
// "children"), whose role is none of the four the brackets name, that is no Burrower under the ground,
// and on which no rally stands (Enemy.rallyUntil absent or past).
// WHY THE STEP BEFORE: the watch reads the state between two steps. The body picks its wind-up inside a
// step, after some bodies of that step have moved and before the weapons of that step have struck; a
// walker it saw may have died or walked on by the step's end. So the clause asks a walker of the state
// before the step or of the state after it, each by its place there.
// WHEN A BODY IS HELD, as the watch reads it: as the sibling says (a step where the state of the step
// before said a stun past that step).
// NOT HELD HERE: whom the strike links, how many, the nearest first, how long a link stands and what ends
// it, the speed and the strike's class of a linked body (all HELD BY THE SIBLING
// captain-rally-link-ride.test.ts); "Counts against active support casts (`WarningBudget`)"; "ties by
// arrival"; "frontal `GuardArc` remains active, 0.25x guarded push"; the 0.50x push cap of a linked
// body; that the knight who stands in the circle takes no hit of it (the shape's words alone are
// asked); the veteran's numbers (l.49); other elites' rallies, the War Banner's; other levels and lands;
// anything painted or heard.
// No number of the game is typed: the times, the reach and the cooldown are the plan's, read from the
// data; the cards are named by their data ids; the gait is the roster's word; the seeds are the bed's;
// every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { catalogue, enemyAttackNumber, rosters } from '../../../src/data/index';
import { DANGER_MARK_KINDS, NEUTRAL_MARK_KINDS, NO_TICK, ZOOM_NONE, ticksOf } from '../../../src/sim/index';
import type { Enemy, HazardShape, InputBody, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its data id (ENEMIES-elites.md l.40), and its sibling of the same body (l.51). */
const RALLY = 'Shield-Wall Rally, Ironclad Captain';
const CLEAVE = 'Heavy Cleave, Ironclad Captain';
/** The form of the body that owns it (ENEMIES-elites.md l.32, "Named Elite 1"), and the form of a regular. */
const NAMED = 'namedElite';
const REGULAR = 'regular';
/** l.42, "walking": the gait's word of the rosters. */
const WALK = 'Walk';
/** l.42, the brackets: the roles left out, by the plan's role words, and the one left out under the ground. */
const LEFT_OUT: readonly string[] = ['War Banner', 'Sapper', 'Plunderer', 'Flier'];
const BURROWER = 'Burrower';
const UNDER = 'under';
/** l.43: the family of the mark's word, the contract's word for a rally's ring (NEUTRAL_MARK_KINDS). */
const AURA = 'aura';
/** l.42, l.43: the reach of the circle, in L. */
const REACH = enemyAttackNumber(RALLY, 'reach_L');
/** l.43, l.45, l.46: the three times of the card, in steps; l.42: its cooldown, in steps. */
const TELL = ticksOf(enemyAttackNumber(RALLY, 'tell_s'));
const STRIKE = ticksOf(enemyAttackNumber(RALLY, 'strike_s'));
const RECOVERY = ticksOf(enemyAttackNumber(RALLY, 'recovery_s'));
const COOLDOWN = ticksOf(enemyAttackNumber(RALLY, 'cooldown_s'));
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The room of a float's sum: the root of the least step of a number near one. */
const ROOM = Math.sqrt(Number.EPSILON);
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The gait's word of a body by the roster of its land, kept once read; null where the roster names none. */
const gaits = new Map<string, string | null>();
function gaitOf(body: string): string | null {
  const kept = gaits.get(body);
  if (kept !== undefined) return kept;
  let found: string | null = null;
  for (const group of Object.values(catalogue)) {
    const item = group.items[body];
    const [name, land] = [item?.['Shown name']?.raw, item?.['Land']?.raw];
    if (name === undefined || land === undefined) continue;
    const classes = rosters.find((l) => l.code === land)?.bodies.find((b) => b.name === name)?.fields['Stats']?.classes;
    found = (classes?.['speed'] ?? classes?.['gait'])?.class ?? null;
  }
  gaits.set(body, found);
  return found;
}
/** Whether a body is a walking regular that no rally links and the card's brackets do not leave out, on this tick. */
function walker(e: Enemy, tick: number): boolean {
  return e.owner === 'enemies' && e.form === REGULAR && !e.gone && e.parent === undefined && gaitOf(e.body) === WALK
    && !LEFT_OUT.includes(e.role) && !(e.role === BURROWER && e.pose === UNDER) && !(e.rallyUntil !== undefined && e.rallyUntil > tick);
}

type Pair = readonly [number, number];
/** A shape the body had made, as a step saw it: the hazard's words, its shape and the shape its mark shows. */
interface Laid { card: string | undefined; phase: string; mark: string | undefined; from: number | undefined; shown: string; effect: string | undefined; raw: number | undefined; liveAt: number; shape: HazardShape }
/** One step of a Shield-Wall Rally: the tick, the act's state and its two ticks, the body's place, the stun it stood under, its shapes. */
interface Row { tick: number; st: string; since: number; until: number; pos: Pair; stun: number; laid: Laid[] }
/**
 * One Shield-Wall Rally: its body, the body's form and kind; the places of the walking regulars no rally
 * linked, on its first step and on the step before; what the body's act said on the step before (the card,
 * the state, the end), where it said any; its steps; and how it ended: the body came out alive, the body
 * was gone, or the ride ended.
 */
interface Rally { id: number; form: string; body: string; walkers: Pair[]; before: { card: string; st: string; until: number } | null; rows: Row[]; end: 'out' | 'gone' | 'open' }

/** A rider of the bed and the watch: every Shield-Wall Rally of every body, step by step. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private readonly open = new Map<number, Rally>();
  /** The step before: the places of its walking regulars, and what each body's act said. */
  private walkersBefore: Pair[] = [];
  private actsBefore = new Map<number, { card: string; st: string; until: number }>();
  readonly rallies: Rally[] = [];

  constructor(private readonly rider: BedRider) {}

  private read(state: State): void {
    const tick = state.clock.tick;
    const walkers = state.enemies.filter((e) => walker(e, tick)).map((e): Pair => [e.pos.x, e.pos.y]);
    const acts = new Map<number, { card: string; st: string; until: number }>();
    const seen = new Set<number>();
    for (const e of state.enemies) {
      const act = e.act;
      if (e.gone || act === undefined) continue;
      acts.set(e.id, { card: act.card, st: act.state, until: act.until });
      if (act.card !== RALLY || act.state === 'move') continue;
      seen.add(e.id);
      let rally = this.open.get(e.id);
      // A new wind-up of a body whose last Shield-Wall Rally was not seen to end is a new one.
      if (rally !== undefined && act.state === 'tell' && rally.rows[NONE]!.since !== act.since) {
        rally.end = 'out';
        rally = undefined;
      }
      if (rally === undefined) {
        rally = { id: e.id, form: e.form, body: e.body, walkers: [...this.walkersBefore, ...walkers], before: this.actsBefore.get(e.id) ?? null, rows: [], end: 'open' };
        this.open.set(e.id, rally);
        this.rallies.push(rally);
      }
      const laid = state.hazards.filter((h) => h.ownerId === e.id).map((h): Laid => ({
        card: h.card, phase: h.phase, mark: h.mark?.kind, from: h.mark?.from, shown: JSON.stringify(h.mark?.shape), effect: h.effect, raw: h.raw, liveAt: h.liveAt, shape: { ...h.shape },
      }));
      rally.rows.push({ tick, st: act.state, since: act.since, until: act.until, pos: [e.pos.x, e.pos.y], stun: e.stunUntil, laid });
    }
    for (const [id, rally] of this.open) {
      if (seen.has(id)) continue;
      rally.end = state.enemies.some((e) => e.id === id && !e.gone) ? 'out' : 'gone';
      this.open.delete(id);
    }
    this.walkersBefore = walkers;
    this.actsBefore = acts;
  }

  inputs(state: State): InputBody[] {
    if (state.clock.tick !== this.lastTick) {
      this.lastTick = state.clock.tick;
      this.read(state);
    }
    return this.rider.inputs(state);
  }
}

/** The steps of a Shield-Wall Rally in one state. */
function of(rally: Rally, st: string): Row[] {
  return rally.rows.filter((r) => r.st === st);
}
/** The steps of a Shield-Wall Rally on which a shape of the card lies, in a wind-up or a strike, each with those shapes alone. */
function shaped(rally: Rally): Row[] {
  return rally.rows.filter((r) => r.st !== 'recover').map((r) => ({ ...r, laid: r.laid.filter((h) => h.card === RALLY) })).filter((r) => r.laid.length > NONE);
}
/**
 * What a state of a Shield-Wall Rally says against the card's steps: nothing, or the first thing wrong, as
 * in the sibling. On its first step the act says the card's time from that step; from one step to the
 * next the end moves by one where the body was held and by nothing where it was not; and where the state
 * ended in the next one (`whole`), its steps run to the step before the end it named.
 */
function wrong(rally: Rally, st: string, steps: number, whole: boolean): string {
  const rows = of(rally, st);
  const first = rows[NONE]!;
  if (first.tick !== first.since || first.until - first.since !== steps) return `the body ${rally.id}: the first step ${first.tick} of its ${st} says ${first.since} to ${first.until}, where the card has ${steps} steps`;
  for (let i = ONCE; i < rows.length; i += ONCE) {
    const [a, b] = [rows[i - ONCE]!, rows[i]!];
    const held = b.tick < a.stun ? ONCE : NONE;
    if (b.tick !== a.tick + ONCE || b.since !== a.since || b.until - a.until !== held) return `the body ${rally.id}: the step ${b.tick} of its ${st} says ${b.since} to ${b.until} after ${a.since} to ${a.until} on the step ${a.tick}, the body held ${held} step`;
  }
  const last = rows[rows.length - ONCE]!;
  if (whole && last.tick !== last.until - ONCE && !(last.tick + ONCE < last.stun)) return `the body ${rally.id}: its ${st} ended on the step ${last.tick}, where it named ${last.until}`;
  return rows.length >= (whole ? steps : NONE) ? '' : `the body ${rally.id}: ${rows.length} steps of ${st} from the step ${first.since}, where the card has ${steps}`;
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
  const run = bedRun(`the Ironclad Captain's Shield-Wall Rally, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe('the plan\'s words of the Shield-Wall Rally', () => {
  it('are three times, a reach and a cooldown that are not none, the cooldown longer than the three times together, and a mark\'s word that the contract lists as neutral and not as a danger', () => {
    for (const n of [TELL, STRIKE, RECOVERY, REACH, COOLDOWN]) expect(n).toBeGreaterThan(NONE);
    expect(COOLDOWN).toBeGreaterThan(TELL + STRIKE + RECOVERY);
    expect((NEUTRAL_MARK_KINDS as readonly string[]).includes(AURA)).toBe(true);
    expect((DANGER_MARK_KINDS as readonly string[]).includes(AURA)).toBe(false);
  });

  it('and the roster of the bed\'s land names a walking body and a body that does not walk, so the gait\'s word tells them apart', () => {
    const words = new Set(rosters.find((l) => l.number === level.land)?.bodies.map((b) => (b.fields['Stats']?.classes?.['speed'] ?? b.fields['Stats']?.classes?.['gait'])?.class));
    expect(words.has(WALK)).toBe(true);
    expect(words.size).toBeGreaterThan(ONCE);
  });
});

describe.each(RIDES)('the Shield-Wall Rallies of the bed\'s first level beside a knight who $how, seed $seed', ({ watcher, run }) => {
  const rallies = watcher.rallies;
  const struck = rallies.filter((c) => of(c, 'strike').length > NONE);
  const recovered = rallies.filter((c) => of(c, 'recover').length > NONE);
  const out = recovered.filter((c) => c.end === 'out');
  /** Each Shield-Wall Rally that came out of its recovery alive, beside the same body's next one. */
  const again = out.flatMap((c) => {
    const next = rallies.find((n) => n.id === c.id && n.rows[NONE]!.tick > c.rows[NONE]!.tick);
    return next === undefined ? [] : [[c, next] as const];
  });

  it('the ride is whole: Shield-Wall Rallies were met from their first step, by a named elite alone and one kind of body, some to their strike, to their recovery and out of it alive, a shape was seen in a wind-up and live in a strike, and a body began a second one', () => {
    expect(run.steps).toBe(WATCH);
    expect(rallies.length).toBeGreaterThan(NONE);
    expect(rallies.filter((c) => c.rows[NONE]!.st !== 'tell' || c.rows[NONE]!.tick !== c.rows[NONE]!.since).map((c) => c.id)).toEqual([]);
    expect([...new Set(rallies.map((c) => c.form))]).toEqual([NAMED]);
    expect(new Set(rallies.map((c) => c.body)).size).toBe(ONCE);
    expect(struck.length).toBeGreaterThan(NONE);
    expect(recovered.length).toBeGreaterThan(NONE);
    expect(out.length).toBeGreaterThan(NONE);
    expect(rallies.some((c) => of(c, 'tell').some((r) => r.laid.length > NONE))).toBe(true);
    expect(struck.some((c) => of(c, 'strike').some((r) => r.laid.some((h) => h.phase === 'live')))).toBe(true);
    expect(again.length).toBeGreaterThan(NONE);
  });

  it('elites l.42, "At least one eligible unlinked walking regular is inside 3.00 L": on the first step of a wind-up, or on the step before it, a walking regular that no rally links stands no further from the body than the card\'s reach', () => {
    const said = firstSaid(rallies.map((c) => {
      const r = c.rows[NONE]!;
      const least = Math.min(...c.walkers.map(([x, y]) => hypot(x - r.pos[NONE], y - r.pos[ONCE])));
      return least <= REACH + ROOM ? '' : `the body ${c.id} began its wind-up on the step ${r.tick} with ${c.walkers.length} places of walking regulars about, the nearest ${least} L off`;
    }));
    expect(said).toBe('');
  });

  it('elites l.42, "does not start if Heavy Cleave is in progress": on the step before a wind-up\'s first the body stood in no step of a Heavy Cleave, the last step of its recovery aside', () => {
    const said = firstSaid(rallies.map((c) => {
      const [r, b] = [c.rows[NONE]!, c.before];
      const free = b === null || b.card !== CLEAVE || b.st === 'move' || (b.st === 'recover' && b.until === r.tick);
      return free ? '' : `the body ${c.id} began its wind-up on the step ${r.tick} out of the ${b.st} of a Heavy Cleave that named ${b.until}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.42, "`Cooldown` 6.00 s after Recovery": from the step a Shield-Wall Rally\'s recovery named as its end to the first step of the same body\'s next one are no fewer steps than the card\'s cooldown', () => {
    const waits = again.map(([c, next]) => next.rows[NONE]!.tick - of(c, 'recover').pop()!.until);
    console.log(`  the waits between a recovery's end and the body's next Shield-Wall Rally, in steps (the card: ${COOLDOWN}): ${waits.join(', ')}`);
    for (const [i, wait] of waits.entries()) expect(wait, `the body ${again[i]![NONE].id}, its Shield-Wall Rally of the step ${again[i]![NONE].rows[NONE]!.tick}`).toBeGreaterThanOrEqual(COOLDOWN);
  });

  it('elites l.43, "No red danger mark", "under all danger marks for 0.90 s": on every step of the wind-up one shape of the card lies, it waits, it goes live on the step the wind-up ends, it is shown from the wind-up\'s first step, and its word to the picture is of the neutral family and the aura\'s, no danger\'s and not none', () => {
    const neutral: readonly string[] = NEUTRAL_MARK_KINDS;
    const danger: readonly string[] = DANGER_MARK_KINDS;
    const said = firstSaid(rallies.map((c) => {
      const bad = of(c, 'tell').find((r) => {
        const h = r.laid[NONE];
        if (r.laid.length !== ONCE || h === undefined || h.card !== RALLY || h.phase !== 'tell' || h.liveAt !== r.until || h.from !== r.since) return true;
        return h.mark === undefined || !neutral.includes(h.mark) || danger.includes(h.mark) || h.mark.split('.')[NONE] !== AURA;
      });
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} of its wind-up (${bad.since} to ${bad.until}): ${bad.laid.map((h) => `${h.card} ${h.phase} live at ${h.liveAt} mark ${h.mark} from ${h.from}`).join('; ') || 'no shape'}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.43 and l.44, "circle, radius 3.00 L", "plants", "locks at 3.00 L", behaviours l.37, "lock the origin": that shape and the shape its mark shows are one circle of the card\'s reach about the body\'s place on every step it lies, and the body stands on one place through its wind-up and its strike', () => {
    const said = firstSaid(rallies.map((c) => {
      const o = c.rows[NONE]!;
      const walked = c.rows.find((r) => r.st !== 'recover' && (r.pos[NONE] !== o.pos[NONE] || r.pos[ONCE] !== o.pos[ONCE]));
      if (walked !== undefined) return `the body ${c.id} stood at (${o.pos[NONE]}, ${o.pos[ONCE]}) on the step ${o.tick} and at (${walked.pos[NONE]}, ${walked.pos[ONCE]}) on the step ${walked.tick} of its ${walked.st}`;
      const rows = shaped(c);
      const firstShape = rows[NONE]?.laid[NONE]?.shape;
      const bad = rows.find((r) => r.laid.some((h) => {
        const s = h.shape;
        return s.kind !== 'circle' || s.x !== o.pos[NONE] || s.y !== o.pos[ONCE] || Math.abs(s.r - REACH) > ROOM || !same(s, firstShape!) || h.shown !== JSON.stringify(s);
      }));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} at (${bad.pos[NONE]}, ${bad.pos[ONCE]}): ${bad.laid.map((h) => `${JSON.stringify(h.shape)} shown as ${h.shown}`).join('; ')}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.45, "zero direct damage": the shape says the effect that never hurts and names no damage, in its wind-up and in its strike', () => {
    const said = firstSaid(rallies.map((c) => {
      const bad = shaped(c).find((r) => r.laid.some((h) => h.effect !== 'none' || (h.raw !== undefined && h.raw !== NONE)));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick}: ${bad.laid.map((h) => `effect ${h.effect}, damage ${h.raw}`).join('; ')}`;
    }));
    expect(said).toBe('');
  });

  it('elites l.43, "0.90 s": the wind-up says the card\'s time on its first step, its end moves by one step for each step the body is held and by nothing else, and the strike begins on the step it names: the circle is never shown shorter', () => {
    expect(firstSaid(rallies.map((c) => wrong(c, 'tell', TELL, struck.includes(c))))).toBe('');
    for (const c of struck) expect(of(c, 'strike')[NONE]!.tick, `the body ${c.id}`).toBe(of(c, 'tell').pop()!.until);
    for (const c of struck) expect(of(c, 'tell').length, `the body ${c.id}`).toBeGreaterThanOrEqual(TELL);
  });

  it('elites l.45, "0.20 s": the strike says the card\'s time on its first step, its end moves by one step for each step the body is held, the recovery begins on the step it names, and a shape of the card that lies in it is live or spent', () => {
    expect(firstSaid(struck.map((c) => wrong(c, 'strike', STRIKE, recovered.includes(c))))).toBe('');
    for (const c of recovered) expect(of(c, 'recover')[NONE]!.tick, `the body ${c.id}`).toBe(of(c, 'strike').pop()!.until);
    const said = firstSaid(struck.map((c) => {
      const bad = of(c, 'strike').find((r) => r.laid.some((h) => h.card === RALLY && h.phase === 'tell'));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} of its strike: a shape that waits`;
    }));
    expect(said).toBe('');
  });

  it('elites l.46, "0.45 s": the recovery says the card\'s time on its first step, its end moves by one step for each step the body is held, a body that came out of it alive left it on the step it names, and no shape of the card waits or is live in it', () => {
    expect(firstSaid(recovered.map((c) => wrong(c, 'recover', RECOVERY, out.includes(c))))).toBe('');
    const said = firstSaid(recovered.map((c) => {
      const bad = of(c, 'recover').find((r) => r.laid.some((h) => h.card === RALLY && h.phase !== 'spent'));
      return bad === undefined ? '' : `the body ${c.id} on the step ${bad.tick} of its recovery: a shape of the card that is not spent`;
    }));
    expect(said).toBe('');
  });

  it('and the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
  });
});
