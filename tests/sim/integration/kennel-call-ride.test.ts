// THE HOUNDMASTER'S KENNEL CALL, THE FIRST SUMMONS A PLAYER MEETS, ON THE REAL LOOP (row O1940 of
// work/OWED.md, "a Pack Flanker's own step"; named NOT HELD in the sibling flanker-cap-ride.test.ts: the
// hounds an elite calls up).
// WHAT THE PLAN SAYS: game-plan/ENEMIES-elites.md, the card Kennel Call, Houndmaster:
//   l.72, When: "candidate spots 1.10 L to left, right and forward-left of his boots (each at least 1.50 L
//     from rider and clear of walls)";
//   l.73, Tell: "No red danger mark. One neutral broken spawn circle per clamped hound (1 to 3 circles,
//     radius 0.35 L each), rotating inward for 1.15 s";
//   l.75, Strike: "the clamped batch (1 to 3 Gargoyle Hounds) bursts out of low shadow on the marked
//     circles"; "Pack Flanker pursuit and Cut-in obeying the shared Flanker cap, 0.60 s `ChildGrace`";
//   l.21, of every summon: "marking only the exact count of circles that will actually spawn".
//   game-plan/ENEMIES-behaviours.md l.369: the added bodies "use touch and Hook only after 0.60 s grace on
//     appearance"; l.129, the Cut-in: "two active Cut-ins, one if this is the first lesson beat".
// WHY THIS FILE: the elites' own tests lay the Houndmaster on a fixture. On the real loop he arrives on the
// level's clock among the waves, the knight fights or stands, and what a player meets is this: grey circles
// that keep their distance from him, as many hounds as circles, each out of its circle, none that bites or
// crouches in its first moment, and no more hounds crouching at once for his being there.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: the level the rosters of the data first meet the body the card's heading names.
// THE RIDES: that level, each of the bed's seeds, every module the real one, the knight kept alive, no
// save's first run; once he stands, once he is the bed's fighter. A ride is a quarter of the level long: a
// bound of the test, no figure of the rule.
// HOW A CALL IS SEEN: a circle is a hazard that names the card (Hazard.card). The circles one body lays on
// one step are one call; the call ends on the first step none of them stands. A hound of a call is a body
// first seen then or after that names the caller its parent (Enemy.parent), up to his next call.
// A HOUND THAT DIES ON THE STEP IT IS BORN is in no list of the living when the step is over (the standing
// knight's weapon reaches a circle: seed 20261203, the calls of the steps 5,992 and 6,591 each lose one so).
// It is read where the contract keeps it, state.departed (Departure.tick, enemyId, pos): my pick of the
// test, a body that left on the step a call's circles went, never seen alive, where it stood inside a
// circle of that call, is a hound of that call. Without it the count born reads under the count told.
// One clause a test:
//   the ride is whole: he called more than once, hounds were born, and a summoned hound cut in;
//   l.72, "each at least 1.50 L from rider": every circle, on the step it is first seen, is that far from him;
//   l.73, "No red danger mark. One neutral broken spawn circle": every circle is the contract's neutral spot;
//   l.73, "(1 to 3 circles, radius 0.35 L each)": no call of more circles than the batch, each of the radius;
//   l.73, "rotating inward for 1.15 s": the circles of a call he lived through stand that long;
//   l.21, "the exact count of circles that will actually spawn": such a call bears as many hounds as circles;
//   l.75, "on the marked circles": each of its hounds seen alive is first seen inside a circle of the call;
//   l.75 and l.369, the grace: no summoned hound touches or begins a card of its own before its grace ends;
//   l.75, "obeying the shared Flanker cap": on no step are more Cut-ins under way than the plan's cap, and
//     on no step of a running beat more than the beat's;
//   and the bed's guards find no fault.
// NOT HELD HERE: `LiveAdds` (the hounds die before a second batch joins them, so the cap never binds on
// these rides); the skip at no valid site; "Killing Houndmaster during Wind-up cancels all pending births"
// (a call he did not live through is left out of the clauses of the births); the hounds' class of health
// and their gait; that a summoned hound pays nothing (the draft summon-coin-ride's); the boss's warning.
// No number of the game is typed: the card's numbers are the data's view of it (views.eliteAttacks), the
// caps are the plan's words by the data, the level is found in the rosters, the seeds are the bed's.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { proseNumbers, rosters, views } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, lessonOf, levelId, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its heading in the plan and the data, and the hounds' own card (ENEMIES-behaviours.md l.127). */
const KENNEL = 'Kennel Call, Houndmaster';
const CUT_IN = 'Cut-in, Pack Flanker';
/** The contract's word of a neutral circle where a body will stand (NEUTRAL_MARK_KINDS). */
const SPOT = 'spot';
/** The body the heading names, after its comma. */
const MASTER = KENNEL.slice(KENNEL.indexOf(',') + TWO);
/** The card's numbers, by the data's view of the elites' cards. */
const CARD = (views.eliteAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[KENNEL]?.numbers ?? {};
function card(key: string): number {
  const v = CARD[key];
  if (v === undefined) throw new Error(`the data's view of "${KENNEL}" names no ${key}`);
  return v;
}
const BATCH = card('batch');
const CLEAR_L = card('clear_L');
const MARK_L = card('mark_L');
const TELL = ticksOf(card('tell_s'));
const GRACE = ticksOf(card('childGrace_s'));
/** The plan's words of l.129, in their order: the most active at once, and the most in the first lesson beat. */
const [CAP, CAP_BEAT] = proseNumbers('cut_ins_active_max') as [number, number];

/** The level the rosters first meet the heading's body on; null where none does. */
function firstLevel(): LevelId | null {
  for (const land of rosters) {
    for (const body of land.bodies) {
      const met = body.fields['First met']?.level;
      if (body.name === MASTER && met !== undefined) return levelId({ land: land.number, level: met });
    }
  }
  return null;
}

const AT = firstLevel();
if (AT === null) throw new Error(`no roster of the data holds ${MASTER} with a level he is first met on`);
const LEVEL = data.level(AT);
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(LEVEL.lengthS) / (TWO * TWO));
/** The bed's start on that level at a view of 1 by name, the knight kept alive, no save's first run. */
const START: RunStart = { ...start, level: AT, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** One circle of a call: where, how wide, its mark's word, the steps it was seen on, and how far from the knight on the first. */
interface Circle { id: number; x: number; y: number; r: number; kind: string; first: number; last: number; far: number }
/** One hound of a call: the step and the place it was first seen at, and whether it was seen alive. */
interface Hound { id: number; tick: number; x: number; y: number; alive: boolean }
/** One call: the caller, its circles, the step they were gone on, whether he lived to it, and the hounds born of it. */
interface Call { master: number; first: number; circles: Circle[]; ended: number; lived: boolean; hounds: Hound[] }

/** A rider of the bed and the watch of the calls, the hounds and the Cut-ins. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private readonly seen = new Set<number>();
  private readonly born = new Map<number, number>();
  readonly calls: Call[] = [];
  /** What a summoned hound did inside its grace, one line each. */
  readonly early: string[] = [];
  /** The most Cut-ins under way on one step, in a beat and out of one, and the steps a summoned hound was among them. */
  most = NONE; mostTick: number = NO_TICK; mostBeat = NONE; mostBeatTick: number = NO_TICK; summonedCuts = NONE;

  constructor(private readonly rider: BedRider) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const him = state.rider.pos;
      // The circles.
      const standing = new Set<number>();
      for (const h of state.hazards) {
        if (h.card !== KENNEL) continue;
        standing.add(h.id);
        const shape = h.mark?.shape ?? h.shape;
        let circle: Circle | undefined;
        for (const c of this.calls) circle = circle ?? c.circles.find((o) => o.id === h.id);
        if (circle) { circle.last = tick; continue; }
        let call = this.calls.find((c) => c.master === h.ownerId && c.first === tick);
        if (!call) this.calls.push((call = { master: h.ownerId, first: tick, circles: [], ended: NO_TICK, lived: false, hounds: [] }));
        const at = shape.kind === 'circle' ? shape : { x: NaN, y: NaN, r: NaN };
        call.circles.push({ id: h.id, x: at.x, y: at.y, r: at.r, kind: h.mark?.kind ?? 'none', first: tick, last: tick, far: hypot(at.x - him.x, at.y - him.y) });
      }
      for (const c of this.calls) {
        if (c.ended !== NO_TICK || c.circles.some((o) => standing.has(o.id))) continue;
        c.ended = tick;
        c.lived = state.enemies.some((e) => e.id === c.master && !e.gone);
      }
      // The hounds, and what each does in its grace.
      for (const e of state.enemies) {
        if (e.parent === undefined || e.form === 'part') continue;
        if (!this.seen.has(e.id)) {
          this.seen.add(e.id);
          let of: Call | undefined;
          for (const c of this.calls) if (c.master === e.parent && c.first <= tick) of = c;
          if (!of) continue;
          of.hounds.push({ id: e.id, tick, x: e.pos.x, y: e.pos.y, alive: true });
          this.born.set(e.id, tick);
        }
        const from = this.born.get(e.id);
        if (from !== undefined && !e.gone && tick < from + GRACE && (e.contact || (e.act !== undefined && e.act.state !== 'move'))) {
          this.early.push(`the hound ${e.id}, first seen on the step ${from}, on the step ${tick}: ${e.contact ? 'it touches' : `its act is ${e.act?.state} of ${e.act?.card}`}`);
        }
      }
      // The hounds that left on the step they were born on: the records of this step, inside a circle of a
      // call whose circles went on it.
      for (const d of state.departed) {
        if (d.tick !== tick || this.seen.has(d.enemyId)) continue;
        const of = this.calls.find((c) => c.ended === tick && c.circles.some((o) => hypot(d.pos.x - o.x, d.pos.y - o.y) <= o.r));
        if (!of) continue;
        this.seen.add(d.enemyId);
        of.hounds.push({ id: d.enemyId, tick, x: d.pos.x, y: d.pos.y, alive: false });
      }
      // The Cut-ins under way.
      const under = state.enemies.filter((e) => !e.gone && e.form !== 'elite' && e.form !== 'namedElite' && e.act !== undefined && e.act.card === CUT_IN && (e.act.state === 'tell' || e.act.state === 'strike'));
      if (lessonOf(state) !== null) { if (under.length > this.mostBeat) { this.mostBeat = under.length; this.mostBeatTick = tick; } }
      else if (under.length > this.most) { this.most = under.length; this.mostTick = tick; }
      if (under.some((e) => this.born.has(e.id))) this.summonedCuts += ONCE;
    }
    return this.rider.inputs(state);
  }

  /** The calls he lived through to the step their circles were gone. */
  whole(): Call[] {
    return this.calls.filter((c) => c.lived);
  }
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the Kennel Call on ${AT}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

/** The first line of a list of findings, with their count; empty where there is none. */
function said(found: readonly string[]): string {
  return found.length === NONE ? '' : `${found.length}; the first: ${found[NONE]}`;
}

describe.each(RIDES)(`the Kennel Call on ${AT} beside a knight who $how, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: he called more than once, hounds were born, and a summoned hound cut in', () => {
    expect(run.steps).toBe(WATCH);
    expect(watcher.whole().length).toBeGreaterThan(ONCE);
    expect(watcher.whole().flatMap((c) => c.hounds).length).toBeGreaterThan(NONE);
    expect(watcher.summonedCuts).toBeGreaterThan(NONE);
  });

  it('l.72, "each at least 1.50 L from rider": every circle, on the step it is first seen, is that far from him', () => {
    const near = watcher.calls.flatMap((c) => c.circles).filter((o) => !(o.far >= CLEAR_L));
    expect(said(near.map((o) => `the circle ${o.id}, first seen on the step ${o.first}, is ${o.far} L from him`))).toBe('');
  });

  it('l.73, "No red danger mark. One neutral broken spawn circle": every circle is the contract\'s neutral spot', () => {
    const other = watcher.calls.flatMap((c) => c.circles).filter((o) => o.kind !== SPOT);
    expect(said(other.map((o) => `the circle ${o.id}, first seen on the step ${o.first}, is marked ${o.kind}`))).toBe('');
  });

  it('l.73, "(1 to 3 circles, radius 0.35 L each)": no call of more circles than the batch, each of the radius', () => {
    const many = watcher.calls.filter((c) => c.circles.length > BATCH);
    expect(said(many.map((c) => `the call of the step ${c.first} lays ${c.circles.length} circles`))).toBe('');
    const wide = watcher.calls.flatMap((c) => c.circles).filter((o) => o.r !== MARK_L);
    expect(said(wide.map((o) => `the circle ${o.id}, first seen on the step ${o.first}, has the radius ${o.r} L`))).toBe('');
  });

  it('l.73, "rotating inward for 1.15 s": the circles of a call he lived through stand that long', () => {
    const off = watcher.whole().flatMap((c) => c.circles).filter((o) => o.last - o.first + ONCE !== TELL);
    expect(said(off.map((o) => `the circle ${o.id}, first seen on the step ${o.first}, stood ${o.last - o.first + ONCE} steps`))).toBe('');
  });

  it('l.21, "the exact count of circles that will actually spawn": such a call bears as many hounds as circles', () => {
    const off = watcher.whole().filter((c) => c.hounds.length !== c.circles.length);
    expect(said(off.map((c) => `the call of the step ${c.first} lays ${c.circles.length} circles and bears ${c.hounds.length} hounds`))).toBe('');
  });

  it('l.75, "on the marked circles": each of its hounds seen alive is first seen inside a circle of the call', () => {
    const out = watcher.whole().flatMap((c) => c.hounds.filter((h) => h.alive && !c.circles.some((o) => hypot(h.x - o.x, h.y - o.y) <= o.r)).map((h) => `the hound ${h.id}, first seen on the step ${h.tick}, stands in no circle of the call of the step ${c.first}`));
    expect(said(out)).toBe('');
  });

  it('l.75 and l.369, the grace: no summoned hound touches or begins a card of its own before its grace ends', () => {
    expect(said(watcher.early)).toBe('');
  });

  it('l.75, "obeying the shared Flanker cap": on no step more Cut-ins under way than the plan\'s cap, nor in a beat than the beat\'s', () => {
    const found: string[] = [];
    if (watcher.most > CAP) found.push(`${watcher.most} Cut-ins under way at once, the first time on the step ${watcher.mostTick}`);
    if (watcher.mostBeat > CAP_BEAT) found.push(`${watcher.mostBeat} Cut-ins under way at once in the beat, the first time on the step ${watcher.mostBeatTick}`);
    expect(said(found)).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
