// THE HOUNDMASTER'S CROSS-SNAP ON THE REAL LOOP, THE VETERAN'S SECOND LANE (row O1940 of work/OWED.md;
// named to the lead Dec 9, 2026, 9:33 AM MT). The sibling chain-collar-lash-ride.test.ts holds the card's
// first lane on the level he is first met on; this file holds what the veteran adds to it.
// WHAT THE PLAN SAYS: game-plan/ENEMIES-elites.md
//   l.92, the card's Changes: "Level 6 veteran trim adds Cross-Snap: after S4, if the rider is within
//     3.20 L and safe route holds, he locks a second 3.20 L by 0.55 L lane angled 30 degrees toward the
//     rider's side on a fresh 0.78 s tell (4 Wind-up keys, 4 Strike keys, Hit once), followed by a 0.65 s
//     Recovery";
//   l.24: "Starting on Level 6 of each land, named elites appear in veteran trim";
//   l.85, the card's When: "`Cooldown` 3.20 s after Recovery".
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: of the land whose roster holds the body the card's heading names, the level the data's
// setting names as the veterans' first (elite_veteran_from_level).
// THE RIDES: that level, each of the bed's seeds, every module the real one, the knight kept alive, no
// save's first run; once he stands, once he is the bed's fighter. A ride ends where the level's first
// fight is due: a bound of the test, no figure of the rule.
// HOW A LANE IS SEEN: a hazard that names the card (Hazard.card), from the step it is first seen; its lane
// is the box of its mark on that step (Hazard.mark.shape), its arrow the box's own, pointed away from his
// boots (Enemy.pos of its owner on that step).
// WHICH LANE IS THE SECOND: one first seen on a step before which its owner's own act (Enemy.act) was the
// strike of the card. The lane before it of the same owner is its first.
// HIS OWN ACT: what the contract shows of him (Enemy.act: 'tell', 'strike', 'recover'), counted in steps.
// A pair of lanes on a step of whose acts a weapon holds him (Enemy.stunUntil) is left out of the lengths:
// the hold's length is the weapon's rule, not the card's.
// One clause a test:
//   the ride is whole: it ran its steps;
//   l.92, "after S4": the second lane is first seen on the step the first one's whole strike ends, with
//     no recovery between;
//   l.92, "if the rider is within 3.20 L": on that step the knight is no farther from his boots;
//   l.92, "a second 3.20 L by 0.55 L lane": it is that long and that wide;
//   l.92, "angled 30 degrees": its arrow stands that far off the first lane's;
//   l.92, "toward the rider's side": where the knight has a side, the arrow is turned to it;
//   l.92, "on a fresh 0.78 s tell": his own act tells that long;
//   l.92, "followed by a 0.65 s Recovery": his own act recovers that long;
//   l.92, "Hit": its hazard is of the class the data names for the trim;
//   l.85 with l.92, "`Cooldown` 3.20 s after Recovery": no lane of his begins sooner than the cooldown
//     after the act of a second lane is over;
//   and the bed's guards find no fault.
// And once over the rides: together they are whole (he lashed, a second lane was seen, and an act of a
// second lane ended), and a second lane beside a knight who has a side was seen.
// WHY THE WHOLENESS IS ASKED OVER THE RIDES AND NOT OF EACH (turned Dec 10, 2026, a fault of my own design
// that the rider's builder found: MEASURED by him, 1:47 to 2:42 PM MT, under his cure of a hit the shield
// turns, the lead's ct60, the fighter's ride on the bed's second seed moved and met no second lane, and
// this file was red with no fault in the game): what a ride meets is the ride's luck, and a line of
// another module moves it. A clause of a second lane finds nothing on a ride that met none; the test over
// the rides is what says the clauses had lanes to ask, and it prints what each ride met.
// MY READING, one line to undo: the knight has a side where, on the step the second lane is first seen,
// he stands farther off the first lane's own line than half that lane's width. A knight on the line has
// none in the plan's words; what the lane does then is the enemies' own choice
// (src/sim/enemies/elites/cards.ts) and is not asked here.
// NOT HELD HERE: "safe route holds"; the second lane's strike time, its head and its sweep (the plan names
// none for it); "Hit once" as the head's end on its hit (it needs a strike time); "4 Wind-up keys, 4
// Strike keys" (painted); that no second lane comes before the veterans' level (the sibling's rides hold
// the card there with its recovery after the strike); the veteran's added part and ring.
// No number of the game is typed: the card's numbers and the trim's are the data's views of them, the
// level is the data's setting, the seeds are the bed's.
import { describe, expect, it } from 'vitest';
import { PI, cos, hypot } from '../../../src/core/math';
import { eliteTrimClass, eliteTrimNumber, rosters, views } from '../../../src/data/index';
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
/** The degrees of half a turn: a unit, not a number of the game. */
const HALF_TURN_DEG = 180;
/** The card, by its heading in the plan and the data. */
const LASH = 'Chain-Collar Lash, Houndmaster';
/** The body the heading names, after its comma. */
const MASTER = LASH.slice(LASH.indexOf(',') + TWO);
/** The card's numbers, by the data's view of the elites' cards. */
const CARD = (views.eliteAttacks.cards as Record<string, { numbers: Record<string, number | undefined> } | undefined>)[LASH]?.numbers ?? {};
function card(key: string): number {
  const v = CARD[key];
  if (v === undefined) throw new Error(`the data's view of "${LASH}" names no ${key}`);
  return v;
}
const STRIKE = ticksOf(card('strike_s'));
const COOLDOWN = ticksOf(card('cooldown_s'));
/** The trim's numbers and its class, by the data's view of the veterans' trims. */
const SNAP_TELL = ticksOf(eliteTrimNumber(MASTER, 'trimTell_s'));
const SNAP_RECOVERY = ticksOf(eliteTrimNumber(MASTER, 'trimRecovery_s'));
const SNAP_WITHIN_L = eliteTrimNumber(MASTER, 'trimWithin_L');
const SNAP_REACH_L = eliteTrimNumber(MASTER, 'trimReach_L');
const SNAP_WIDTH_L = eliteTrimNumber(MASTER, 'trimLaneWidth_L');
const SNAP_CLASS = eliteTrimClass(MASTER);
/** What two arrows of length 1 give when multiplied through, the trim's angle apart. */
const SNAP_COS = cos((eliteTrimNumber(MASTER, 'trimAngle_deg') * PI) / HALF_TURN_DEG);

/** The veterans' first level in the land whose roster holds the heading's body; null where none does. */
function veteranLevel(): LevelId | null {
  for (const land of rosters) {
    if (land.bodies.some((body) => body.name === MASTER)) return levelId({ land: land.number, level: data.number('elite_veteran_from_level') });
  }
  return null;
}

const AT = veteranLevel();
if (AT === null) throw new Error(`no roster of the data holds ${MASTER}`);
const LEVEL = data.level(AT);
const FIGHT = LEVEL.fights[NONE];
if (FIGHT === undefined) throw new Error(`the level ${AT} has no fight to end the ride at`);
/** The steps of a ride: to where the level's first fight is due. A bound, not a figure of the rule. */
const WATCH = ticksOf(FIGHT.atS);
/** The bed's start on that level at a view of 1 by name, the knight kept alive, no save's first run. */
const START: RunStart = { ...start, level: AT, firstRun: false, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** The steps his own act showed each word on, the step it was over on (NO_TICK till then), and whether a weapon held him in it. */
interface Act { tell: number; strike: number; recover: number; over: number; held: boolean }
/**
 * One lane: its hazard, its owner, its first step, its class, how far the knight was from his boots on that
 * step, its length and width, its arrow away from his boots, his own act, and, of a second lane, the first
 * (null of a first), how far the knight stood off the first lane's line (signed by the side) and how the
 * two arrows stand (multiplied through, and crossed).
 */
interface Lane {
  id: number; master: number; first: number; cls: string; range: number; long: number; wide: number; ux: number; uy: number; act: Act;
  before: Lane | null; side: number; dot: number; cross: number;
}

/** A rider of the bed and the watch of the lanes. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  /** The word of each owner's act of the card on the step before. */
  private readonly words = new Map<number, string | null>();
  readonly lanes: Lane[] = [];

  constructor(private readonly rider: BedRider) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const him = state.rider.pos;
      for (const h of state.hazards) {
        if (h.card !== LASH || this.lanes.some((l) => l.id === h.id)) continue;
        // The first step of a lane: his boots, the knight's range, the lane of the mark and its arrow.
        const boots = state.enemies.find((e) => e.id === h.ownerId)?.pos ?? { x: NaN, y: NaN };
        const shape = h.mark?.shape ?? h.shape;
        const box = shape.kind === 'box' ? shape : null;
        const half = box === null ? NaN : hypot(box.hx, box.hy);
        const away = box === null ? NaN : (box.x - boots.x) * box.hx + (box.y - boots.y) * box.hy;
        const turn = away < NONE ? -ONCE : ONCE;
        const ux = box === null ? NaN : (turn * box.hx) / half;
        const uy = box === null ? NaN : (turn * box.hy) / half;
        const former = this.lanes.filter((l) => l.master === h.ownerId).pop() ?? null;
        const before = former !== null && this.words.get(h.ownerId) === 'strike' ? former : null;
        const dx = him.x - boots.x;
        const dy = him.y - boots.y;
        this.lanes.push({
          id: h.id, master: h.ownerId, first: tick, cls: h.class, range: hypot(dx, dy),
          long: TWO * half, wide: box === null ? NaN : TWO * box.w, ux, uy,
          act: { tell: NONE, strike: NONE, recover: NONE, over: NO_TICK, held: false },
          before,
          side: before === null ? NaN : before.ux * dy - before.uy * dx,
          dot: before === null ? NaN : before.ux * ux + before.uy * uy,
          cross: before === null ? NaN : before.ux * uy - before.uy * ux,
        });
      }
      // His own act: the last lane of each owner, until its act is over or he is gone.
      for (const l of this.lanes) {
        if (l.act.over !== NO_TICK || this.lanes.some((o) => o.master === l.master && o.first > l.first)) continue;
        const master = state.enemies.find((e) => e.id === l.master && !e.gone);
        const word = master?.act !== undefined && master.act.card === LASH ? master.act.state : null;
        if (word !== null && master !== undefined && master.stunUntil > tick) l.act.held = true;
        if (word === 'tell') l.act.tell += ONCE;
        else if (word === 'strike') l.act.strike += ONCE;
        else if (word === 'recover') l.act.recover += ONCE;
        else if (master !== undefined) l.act.over = tick;
      }
      this.words.clear();
      for (const e of state.enemies) this.words.set(e.id, e.act !== undefined && e.act.card === LASH ? e.act.state : null);
    }
    return this.rider.inputs(state);
  }

  /** The second lanes, no weapon holding him in the first's act. */
  snaps(): Lane[] {
    return this.lanes.filter((l) => l.before !== null && !l.before.act.held);
  }

  /** The second lanes whose own act ended in the ride while he lived, no weapon holding him in either act. */
  over(): Lane[] {
    return this.snaps().filter((l) => l.act.over !== NO_TICK && !l.act.held);
  }

  /** The second lanes beside a knight who has a side: farther off the first lane's line than half its width. */
  sided(): Lane[] {
    return this.snaps().filter((l) => Math.abs(l.side) > (l.before?.wide ?? NaN) / TWO);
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
  const run = bedRun(`the Cross-Snap on ${AT}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

/** The first line of a list of findings, with their count; empty where there is none. */
function said(found: readonly string[]): string {
  return found.length === NONE ? '' : `${found.length}; the first: ${found[NONE]}`;
}

describe.each(RIDES)(`the Cross-Snap on ${AT} beside a knight who $how, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: it ran its steps', () => {
    expect(run.steps).toBe(WATCH);
  });

  it('l.92, "after S4": the second lane is first seen on the step the first one\'s whole strike ends, with no recovery between', () => {
    const off = watcher.snaps().filter((l) => l.before!.act.strike !== STRIKE || l.before!.act.recover !== NONE || l.first !== l.before!.first + l.before!.act.tell + l.before!.act.strike);
    expect(said(off.map((l) => `the second lane of the step ${l.first}: the first, of the step ${l.before!.first}, told ${l.before!.act.tell}, struck ${l.before!.act.strike} and recovered ${l.before!.act.recover} steps`))).toBe('');
  });

  it('l.92, "if the rider is within 3.20 L": on its first step the knight is no farther from his boots', () => {
    const off = watcher.snaps().filter((l) => !(l.range <= SNAP_WITHIN_L));
    expect(said(off.map((l) => `the second lane of the step ${l.first} begins with the knight ${l.range} L from his boots`))).toBe('');
  });

  it('l.92, "a second 3.20 L by 0.55 L lane": it is that long and that wide', () => {
    for (const l of watcher.snaps()) {
      expect(l.long, `the second lane of the step ${l.first}: how long it is`).toBeCloseTo(SNAP_REACH_L);
      expect(l.wide, `the second lane of the step ${l.first}: how wide it is`).toBeCloseTo(SNAP_WIDTH_L);
    }
  });

  it('l.92, "angled 30 degrees": its arrow stands that far off the first lane\'s', () => {
    for (const l of watcher.snaps()) expect(l.dot, `the second lane of the step ${l.first}: its arrow and the first's, multiplied through`).toBeCloseTo(SNAP_COS);
  });

  it('l.92, "toward the rider\'s side": where the knight has a side, the arrow is turned to it', () => {
    const off = watcher.sided().filter((l) => !(l.cross * l.side > NONE));
    expect(said(off.map((l) => `the second lane of the step ${l.first}: the knight stands ${l.side} L off the first lane's line, and the arrow is turned ${l.cross} of it`))).toBe('');
  });

  it('l.92, "on a fresh 0.78 s tell": his own act tells that long', () => {
    const off = watcher.over().filter((l) => l.act.tell !== SNAP_TELL);
    expect(said(off.map((l) => `the second lane of the step ${l.first}: he tells ${l.act.tell} steps`))).toBe('');
  });

  it('l.92, "followed by a 0.65 s Recovery": his own act recovers that long', () => {
    const off = watcher.over().filter((l) => l.act.recover !== SNAP_RECOVERY);
    expect(said(off.map((l) => `the second lane of the step ${l.first}: he recovers ${l.act.recover} steps`))).toBe('');
  });

  it('l.92, "Hit": its hazard is of the class the data names for the trim', () => {
    const off = watcher.snaps().filter((l) => l.cls !== SNAP_CLASS);
    expect(said(off.map((l) => `the second lane of the step ${l.first} is of the class ${l.cls}`))).toBe('');
  });

  it('l.85 with l.92, "`Cooldown` 3.20 s after Recovery": no lane of his begins sooner than the cooldown after the act of a second lane is over', () => {
    const soon: string[] = [];
    for (const l of watcher.over()) {
      const next = watcher.lanes.find((o) => o.master === l.master && o.first > l.first);
      if (next && next.first - l.act.over < COOLDOWN) soon.push(`the lane of the step ${next.first} begins ${next.first - l.act.over} steps after the act of the second lane of the step ${l.first} is over`);
    }
    expect(said(soon)).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});

describe(`the Cross-Snap on ${AT}, over the rides`, () => {
  it('together the rides are whole: he lashed, a second lane was seen, and an act of a second lane ended', () => {
    console.log(`the Cross-Snap on ${AT}: ${RIDES.map((ride) => `he ${ride.how}, seed ${ride.seed}: lanes ${ride.watcher.lanes.length}, second lanes ${ride.watcher.snaps().length}, acts of one ended ${ride.watcher.over().length}, beside a knight with a side ${ride.watcher.sided().length}`).join('; ')}`);
    const sum = (of: (watcher: Watcher) => number): number => RIDES.reduce((total, ride) => total + of(ride.watcher), NONE);
    expect(sum((w) => w.lanes.length), 'a lane of the card').toBeGreaterThan(NONE);
    expect(sum((w) => w.snaps().length), 'a second lane').toBeGreaterThan(NONE);
    expect(sum((w) => w.over().length), 'an act of a second lane that ended').toBeGreaterThan(NONE);
  });

  it('a second lane beside a knight who has a side was seen', () => {
    expect(RIDES.reduce((sum, ride) => sum + ride.watcher.sided().length, NONE)).toBeGreaterThan(NONE);
  });
});
