// THE HOUNDMASTER'S KENNEL CALL ON THE REAL LOOP, ITS WHEN AND WHAT IT RAISES (row O1940 of work/OWED.md;
// the lead's yes and his clauses of Dec 9, 2026, 7:32 AM MT). The sibling kennel-call-ride.test.ts holds the
// circles, the count born, the grace and the cap; this file holds what it names NOT HELD of the same card.
// WHAT THE PLAN SAYS: game-plan/ENEMIES-elites.md, the card Kennel Call, Houndmaster:
//   l.74, When: "Rider between 2.20 and 5.00 L"; "`Cooldown` 6.50 s after Recovery"; "candidate spots
//     1.10 L to left, right and forward-left of his boots";
//   l.75, Tell: "rotating inward for 1.15 s";
//   l.77, Strike: "0.20 s"; "Kennel Call raises Fodder Gargoyle Hounds at Run speed"; "zero experience,
//     zero gold and zero chest";
//   l.78, Recovery: "0.50 s";
//   l.67, of the Houndmaster: "Elite health".
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: the level the rosters of the data first meet the body the card's heading names.
// THE RIDES: that level, each of the bed's seeds, every module the real one, the knight kept alive, no
// save's first run; once he stands, once he is the bed's fighter. A ride is a quarter of the level long: a
// bound of the test, no figure of the rule.
// HOW A CALL IS SEEN: a circle is a hazard that names the card (Hazard.card). The circles one body lays on
// one step are one call. A hound of the call is a body seen alive that names the caller its parent
// (Enemy.parent).
// HIS BOOTS AND HIS BEARING: where the caller stands on the first step of a call (Enemy.pos), and the
// straight line from there to the knight on that step. The loop moves the knight before the enemies on
// each step (src/sim/loop/sim.ts), so the step's end shows what the caller chose by.
// HIS OWN ACT: what the contract shows of him (Enemy.act: 'tell', 'strike', 'recover', each naming the
// card), counted in steps for a call whose act ended inside the ride while he lived. A call on a step of
// whose act a weapon holds him (Enemy.stunUntil, "a freeze, a stun") is left out of the three lengths: the
// hold's length is the weapon's rule, not the card's.
// WHAT A DEATH LEAVES: a body that leaves is a record of state.departed (Departure: enemyId, tick, pos,
// credit). A gem or a chest of that death is one first seen on that step at the very place the body stood
// (state.field.gems, state.field.chests). The watch is shown to see one: on every ride a body of no call,
// killed by the knight, leaves a gem so.
// One clause a test:
//   the ride is whole: he called more than once, his act ended, hounds were seen, one was killed, and a
//     body of no call left a gem where it stood;
//   l.74, "Rider between 2.20 and 5.00 L": on the first step of every call the knight is that far from his boots;
//   l.74, "`Cooldown` 6.50 s after Recovery": no call of his begins sooner after his last than the last
//     one's tell, strike and recovery and the cooldown;
//   l.74, "1.10 L ... of his boots": every circle is that far from his boots;
//   l.74, "to left, right and forward-left": every circle is square to his bearing or half a right angle
//     forward of it, no two of a call on one spot, one to each hand where two are square, at most one forward;
//   l.75, "1.15 s": his own act tells that long;
//   l.77, "0.20 s": his own act strikes that long;
//   l.78, "0.50 s": his own act recovers that long;
//   l.77, "Fodder": every hound is of that class by its word, and its health is to the caller's as the
//     class's is to his (l.67);
//   l.77, "at Run speed": out of a card the hounds are seen at the Run's speed, and on no step at another
//     gait's;
//   l.77, "zero experience": no hound the knight kills leaves a gem where it stood;
//   l.77, "zero chest": none leaves a chest;
//   and the bed's guards find no fault.
// MY READINGS: (1) the health: the enemies' module gives a child "the share of its class's health its
// living parent came with" (its own pick, src/sim/enemies/index.ts, spawnChild), so a hound's health is
// read beside the caller's; were that pick undone, this one expect moves with it. (2) The speed: a hound
// is pushed and stopped by the crowd like any body (beside the standing knight more than half of its steps
// are slower than its gait: a throwaway probe, Dec 9, 2026, 7:43 to 7:44 AM MT), so the clause asks no
// middle and no most: of the speeds seen (Enemy.vel, in L a second) on the steps it is in no card, some are
// the Run's and none is another gait's, each to the machine's rounding.
// NOT HELD HERE: which hand the plan calls left (the forward circle's side); "at least 1 open slot under
// `LiveAdds` 6 and at least 1 valid flanking site" (neither binds on these rides); "clear of walls"; the
// hounds' body, pursuit and card; a hound that dies on the step it is born (never seen alive, so of no
// class and no speed here); zero gold (the draft summon-coin-ride's, which waits for its cure); "Killing
// Houndmaster during Wind-up cancels all pending births; already risen hounds stay": no ride of the bed's
// seeds gives that moment (on the whole level, the bed's fighter, he dies on the steps 8,336 and 9,213 with
// no act under way: a throwaway probe, Dec 9, 2026, 7:34 to 7:39 AM MT), and no stand-in is made for it.
// No number of the game is typed: the card's numbers are the data's view of it (views.eliteAttacks), the
// classes' healths and the gait's speed are the settings', the level is found in the rosters, the seeds
// are the bed's.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { rosters, views } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, levelId, ticksOf } from '../../../src/sim/index';
import type { InputBody, LevelId, RunStart, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The card, by its heading in the plan and the data. */
const KENNEL = 'Kennel Call, Houndmaster';
/** The body the heading names, after its comma. */
const MASTER = KENNEL.slice(KENNEL.indexOf(',') + TWO);
/** The plan's words of the two classes: the hounds' (l.77) and the caller's (l.67). */
const FODDER = 'Fodder';
const ELITE = 'Elite';
/** The card's numbers, by the data's view of the elites' cards. */
const CARD = (views.eliteAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[KENNEL]?.numbers ?? {};
function card(key: string): number {
  const v = CARD[key];
  if (v === undefined) throw new Error(`the data's view of "${KENNEL}" names no ${key}`);
  return v;
}
const TELL = ticksOf(card('tell_s'));
const STRIKE = ticksOf(card('strike_s'));
const RECOVERY = ticksOf(card('recovery_s'));
const COOLDOWN = ticksOf(card('cooldown_s'));
const RANGE_FROM_L = card('rangeFrom_L');
const RANGE_L = card('range_L');
const SPOT_L = card('spot_L');
/** The Run's speed in L a second: the gait's share of the knight's own (the settings); and the other gaits'. */
const RUN_L_S = data.number('speed_run') * data.number('knight_ride_speed_L_s');
const OTHER_GAITS_L_S = [data.number('speed_slow'), data.number('speed_walk'), data.number('speed_sprint')].map((share) => share * data.number('knight_ride_speed_L_s'));
/** Whether a speed seen is a gait's, to the machine's rounding. */
function isOf(seen: number, gait: number): boolean {
  return Math.abs(seen - gait) <= gait * Math.sqrt(Number.EPSILON);
}
/** The health of the hounds' class as a share of the caller's class's (the settings). */
const HEALTH_SHARE = data.number('hp_fodder') / data.number('hp_elite');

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

/** One circle of a call, from the caller's boots: how far, and the share of that along his bearing and across it. */
interface Circle { id: number; off: number; along: number; across: number }
/** The steps the caller's own act showed each word of the card on, whether the act ended in the ride while he lived, and whether a weapon held him in it. */
interface Act { tell: number; strike: number; recover: number; over: boolean; held: boolean }
/** One call: the caller, its first step, how far the knight was from his boots on it, its circles and his own act. */
interface Call { master: number; first: number; range: number; circles: Circle[]; act: Act }
/** One hound seen alive: its class's word, its health beside its caller's, and the caller's class's word. */
interface Hound { id: number; cls: string; share: number; masterCls: string }

/** A rider of the bed and the watch of the calls, the hounds and what their deaths leave. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private readonly circleIds = new Set<number>();
  private readonly gemIds = new Set<number>();
  private readonly chestIds = new Set<number>();
  readonly calls: Call[] = [];
  readonly hounds = new Map<number, Hound>();
  /** The speeds of the hounds, in L a second, one for each step one of them is in no card. */
  readonly speeds: number[] = [];
  /** The hounds the knight killed, those of them that left a gem or a chest where they stood, one line each, and the bodies of no call that left a gem so. */
  killed = NONE; readonly gems: string[] = []; readonly chests: string[] = []; otherGems = NONE;

  constructor(private readonly rider: BedRider) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const him = state.rider.pos;
      // The circles first seen on this step, and the call they are.
      for (const h of state.hazards) {
        if (h.card !== KENNEL || this.circleIds.has(h.id)) continue;
        this.circleIds.add(h.id);
        const boots = state.enemies.find((e) => e.id === h.ownerId)?.pos ?? { x: NaN, y: NaN };
        const range = hypot(him.x - boots.x, him.y - boots.y);
        let call = this.calls.find((c) => c.master === h.ownerId && c.first === tick);
        if (!call) this.calls.push((call = { master: h.ownerId, first: tick, range, circles: [], act: { tell: NONE, strike: NONE, recover: NONE, over: false, held: false } }));
        const shape = h.mark?.shape ?? h.shape;
        const at = shape.kind === 'circle' ? shape : { x: NaN, y: NaN };
        const dx = at.x - boots.x;
        const dy = at.y - boots.y;
        const off = hypot(dx, dy);
        const bx = (him.x - boots.x) / range;
        const by = (him.y - boots.y) / range;
        call.circles.push({ id: h.id, off, along: (dx * bx + dy * by) / off, across: (bx * dy - by * dx) / off });
      }
      // The caller's own act: the last call of each caller, until its act is over or he is gone.
      for (const c of this.calls) {
        if (c.act.over || this.calls.some((o) => o.master === c.master && o.first > c.first)) continue;
        const master = state.enemies.find((e) => e.id === c.master && !e.gone);
        const word = master?.act !== undefined && master.act.card === KENNEL ? master.act.state : null;
        if (word !== null && master !== undefined && master.stunUntil > tick) c.act.held = true;
        if (word === 'tell') c.act.tell += ONCE;
        else if (word === 'strike') c.act.strike += ONCE;
        else if (word === 'recover') c.act.recover += ONCE;
        else if (master !== undefined) c.act.over = true;
      }
      // The hounds seen alive, and their speed out of a card.
      for (const e of state.enemies) {
        if (e.parent === undefined || e.form === 'part' || e.gone) continue;
        const master = state.enemies.find((o) => o.id === e.parent);
        if (!this.hounds.has(e.id) && master !== undefined && this.calls.some((c) => c.master === master.id)) {
          this.hounds.set(e.id, { id: e.id, cls: e.hpClass, share: e.maxHp / master.maxHp, masterCls: master.hpClass });
        }
        if (this.hounds.has(e.id) && (e.act === undefined || e.act.state === 'move')) this.speeds.push(hypot(e.vel.x, e.vel.y));
      }
      // What the deaths of this step leave where the body stood.
      const gems = state.field.gems.filter((g) => !this.gemIds.has(g.id));
      const chests = state.field.chests.filter((g) => !this.chestIds.has(g.id));
      for (const g of gems) this.gemIds.add(g.id);
      for (const g of chests) this.chestIds.add(g.id);
      for (const d of state.departed) {
        if (d.tick !== tick || !d.credit) continue;
        const gem = gems.some((g) => g.pos.x === d.pos.x && g.pos.y === d.pos.y);
        const chest = chests.some((g) => g.pos.x === d.pos.x && g.pos.y === d.pos.y);
        if (!this.hounds.has(d.enemyId)) {
          if (gem && !this.calls.some((c) => c.master === d.enemyId)) this.otherGems += ONCE;
          continue;
        }
        this.killed += ONCE;
        if (gem) this.gems.push(`the hound ${d.enemyId}, killed on the step ${tick}, leaves a gem where it stood`);
        if (chest) this.chests.push(`the hound ${d.enemyId}, killed on the step ${tick}, leaves a chest where it stood`);
      }
    }
    return this.rider.inputs(state);
  }

  /** The calls whose act ended in the ride while he lived, no weapon holding him in it. */
  over(): Call[] {
    return this.calls.filter((c) => c.act.over && !c.act.held);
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
  const run = bedRun(`the Kennel Call's When on ${AT}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

/** The first line of a list of findings, with their count; empty where there is none. */
function said(found: readonly string[]): string {
  return found.length === NONE ? '' : `${found.length}; the first: ${found[NONE]}`;
}

describe.each(RIDES)(`the Kennel Call's When on ${AT} beside a knight who $how, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: he called more than once, his act ended, hounds were seen, one was killed, and a body of no call left a gem', () => {
    expect(run.steps).toBe(WATCH);
    expect(watcher.calls.length).toBeGreaterThan(ONCE);
    expect(watcher.over().length).toBeGreaterThan(NONE);
    expect(watcher.hounds.size).toBeGreaterThan(NONE);
    expect(watcher.speeds.length).toBeGreaterThan(NONE);
    expect(watcher.killed).toBeGreaterThan(NONE);
    expect(watcher.otherGems).toBeGreaterThan(NONE);
  });

  it('l.74, "Rider between 2.20 and 5.00 L": on the first step of every call the knight is that far from his boots', () => {
    const off = watcher.calls.filter((c) => !(c.range >= RANGE_FROM_L && c.range <= RANGE_L));
    expect(said(off.map((c) => `the call of the step ${c.first} begins with the knight ${c.range} L from his boots`))).toBe('');
  });

  it('l.74, "`Cooldown` 6.50 s after Recovery": no call of his begins sooner after his last than its tell, strike, recovery and the cooldown', () => {
    const soon: string[] = [];
    for (const c of watcher.calls) {
      const next = watcher.calls.find((o) => o.master === c.master && o.first > c.first);
      if (next && next.first - c.first < TELL + STRIKE + RECOVERY + COOLDOWN) soon.push(`the call of the step ${next.first} begins ${next.first - c.first} steps after the call of the step ${c.first}`);
    }
    expect(said(soon)).toBe('');
  });

  it('l.74, "1.10 L ... of his boots": every circle is that far from his boots', () => {
    for (const c of watcher.calls) {
      for (const o of c.circles) expect(o.off, `the circle ${o.id} of the call of the step ${c.first}: how far from his boots`).toBeCloseTo(SPOT_L);
    }
  });

  it('l.74, "to left, right and forward-left": every circle to a hand or half a right angle forward, no spot twice', () => {
    const found: string[] = [];
    for (const c of watcher.calls) {
      let left = NONE; let right = NONE; let forward = NONE;
      for (const o of c.circles) {
        const where = `the circle ${o.id} of the call of the step ${c.first}`;
        const square = Math.abs(o.along) < Math.SQRT1_2 / TWO;
        expect(Math.abs(o.along), `${where}: the share along his bearing`).toBeCloseTo(square ? NONE : Math.SQRT1_2);
        expect(Math.abs(o.across), `${where}: the share across his bearing`).toBeCloseTo(square ? ONCE : Math.SQRT1_2);
        if (!square) { forward += ONCE; if (!(o.along > NONE)) found.push(`${where} lies behind him`); }
        else if (o.across > NONE) left += ONCE;
        else right += ONCE;
      }
      if (left > ONCE || right > ONCE || forward > ONCE) found.push(`the call of the step ${c.first} lays ${left} and ${right} circles to his two hands and ${forward} forward`);
    }
    expect(said(found)).toBe('');
  });

  it('l.75, "1.15 s": his own act tells that long', () => {
    const off = watcher.over().filter((c) => c.act.tell !== TELL);
    expect(said(off.map((c) => `the call of the step ${c.first}: he tells ${c.act.tell} steps`))).toBe('');
  });

  it('l.77, "0.20 s": his own act strikes that long', () => {
    const off = watcher.over().filter((c) => c.act.strike !== STRIKE);
    expect(said(off.map((c) => `the call of the step ${c.first}: he strikes ${c.act.strike} steps`))).toBe('');
  });

  it('l.78, "0.50 s": his own act recovers that long', () => {
    const off = watcher.over().filter((c) => c.act.recover !== RECOVERY);
    expect(said(off.map((c) => `the call of the step ${c.first}: he recovers ${c.act.recover} steps`))).toBe('');
  });

  it('l.77, "Fodder": every hound is of that class by its word, and its health is to the caller\'s as the class\'s is to his', () => {
    const other = [...watcher.hounds.values()].filter((h) => h.cls !== FODDER || h.masterCls !== ELITE);
    expect(said(other.map((h) => `the hound ${h.id} is of the class ${h.cls}, its caller of the class ${h.masterCls}`))).toBe('');
    for (const h of watcher.hounds.values()) expect(h.share / HEALTH_SHARE, `the hound ${h.id}: its health beside its caller's, as a share of what the classes give`).toBeCloseTo(ONCE);
  });

  it('l.77, "at Run speed": out of a card the hounds are seen at the Run\'s speed, and on no step at another gait\'s', () => {
    expect(watcher.speeds.filter((v) => isOf(v, RUN_L_S)).length).toBeGreaterThan(NONE);
    const other = watcher.speeds.filter((v) => OTHER_GAITS_L_S.some((gait) => isOf(v, gait)));
    expect(said(other.map((v) => `a hound is seen at ${v} L a second, another gait's speed`))).toBe('');
  });

  it('l.77, "zero experience": no hound the knight kills leaves a gem where it stood', () => {
    expect(said(watcher.gems)).toBe('');
  });

  it('l.77, "zero chest": no hound the knight kills leaves a chest where it stood', () => {
    expect(said(watcher.chests)).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
