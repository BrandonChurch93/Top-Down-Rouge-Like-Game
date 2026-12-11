// THE HOUNDMASTER'S CHAIN-COLLAR LASH ON THE REAL LOOP, ITS WHEN AND ITS LENGTHS (row O1940 of
// work/OWED.md; the lead's yes of Dec 9, 2026, 8:14 AM MT). The siblings kennel-call-ride.test.ts and
// kennel-call-when-ride.test.ts hold his other card on the same rides.
// WHAT THE PLAN SAYS: game-plan/ENEMIES-elites.md, the card Chain-Collar Lash, Houndmaster (l.83):
//   l.85, When: "Rider within 1.20 to 3.40 L"; "`Cooldown` 3.20 s after Recovery"; "Houndmaster stays
//     rooted at his feet while lashing the chains forward (does not lunge his body)";
//   l.86, Tell: "0.85 s, 3.20 L long by 0.55 L wide anchored at his boots";
//   l.88, Strike: "0.22 s, stationary feet, moving chain-head hurtbox 0.55 L wide by 0.65 L deep sweeping
//     straight out 3.20 L along the locked lane";
//   l.89, Recovery: "0.58 s".
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE; the lead's rule of
// Dec 5, 2026, 7:56 PM MT).
// WHICH LEVEL: the level the rosters of the data first meet the body the card's heading names.
// THE RIDES: that level, each of the bed's seeds, every module the real one, the knight kept alive, no
// save's first run; once he stands, once he is the bed's fighter. A ride is a quarter of the level long: a
// bound of the test, no figure of the rule.
// HOW A LASH IS SEEN: a hazard that names the card (Hazard.card), from the step it is first seen. Its lane
// is the box of its mark on that step (Hazard.mark.shape: a centre, half its length as an arrow, half its
// width); its head is the box of its shape (Hazard.shape) on each step it is live.
// HIS BOOTS: where its owner stands on the first step of the lash (Enemy.pos).
// HIS OWN ACT: what the contract shows of him (Enemy.act: 'tell', 'strike', 'recover', each naming the
// card), counted in steps for a lash whose act ended inside the ride while he lived. A lash on a step of
// whose act a weapon holds him (Enemy.stunUntil, "a freeze, a stun") is left out of the lengths and of the
// head's sweep: the hold's length is the weapon's rule, not the card's.
// One clause a test:
//   the ride is whole: he lashed more than once, an act of his ended, and a head was live the whole strike;
//   l.85, "Rider within 1.20 to 3.40 L": on the first step of every lash the knight is that far from his boots;
//   l.85, "`Cooldown` 3.20 s after Recovery": no lash of his begins sooner after his last than the last
//     one's tell, strike and recovery and the cooldown;
//   l.85, "stays rooted at his feet": on every step he tells and strikes he stands where the lash began;
//   l.86, "0.85 s": his own act tells that long;
//   l.86, "3.20 L long by 0.55 L wide anchored at his boots": the lane is that long and that wide, and
//     one end of it is his boots;
//   l.88, "0.22 s": his own act strikes that long;
//   l.88, "0.55 L wide ... sweeping straight out 3.20 L along the locked lane": on every live step the
//     head is the lane's width and lies inside the lane, its far end goes out by one even share of the
//     lane each step, and a head live the whole strike is at the lane's end on its last;
//   l.88, "Hit once": a head gone before the strike's end is gone on a step the knight takes a hit;
//   l.88, "0.65 L deep": on no step is the head deeper than that and one step's travel, nor shallower
//     than that once its back is clear of his boots;
//   l.89, "0.58 s": his own act recovers that long;
//   and the bed's guards find no fault.
// MY READING, one expect to undo: the head's box of a step is read as what the head covers through that
// step, so its depth may be the plan's 0.65 L and the way it goes in one step; the far end is the head's
// front. The plan names no box of a step.
// MY READING, one test to undo: "Hit once" is read as the head ending on its hit, seen as the count of the
// hits he took (State.stats.hitsTaken) rising on the step its hazard is first gone or spent. A head that
// hits on its first step is never seen live: it is held by this clause and has no step for the sweep's.
// A hit a carried weapon's shield turned is the landed hit of nothing and spends the head as one that
// landed (the lead's ruling of Dec 10, 2026, 9:53 AM MT, row O2717; READ in src/sim/rider/index.ts,
// takeHits): no hit is counted on that step, and the shield says its beat `block` in that taking, which
// the test's hand behind the rider's `takeHits` counts. MEASURED on the join of this line with main
// 567ee9a4, Dec 11, 2026: the bed's fighter, seed 20261203, the lash of the step 7844, its head live 4
// steps and gone on a step of no hit.
// NOT HELD HERE: "with clear line of sight and safe escape route"; "Reserves one elite warning place";
// where the lane is aimed; that the hit is the head's own and how much it takes (the bed hands a rider
// the state and no event, and the state names no hit's maker); "Clips at solid masonry"; the recovery's push; the Cross-Snap of the veteran (l.92: not
// on this level); a lash cut by his death or by a warning (the sibling houndmaster-withdrawal-ride's).
// No number of the game is typed: the card's numbers are the data's view of it (views.eliteAttacks), the
// level is found in the rosters, the seeds are the bed's.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { rosters, views } from '../../../src/data/index';
import { NO_TICK, ZOOM_NONE, buildModules, levelId, ticksOf } from '../../../src/sim/index';
import type { Ctx, InputBody, LevelId, Modules, RunStart, SimEvent, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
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
const TELL = ticksOf(card('tell_s'));
const STRIKE = ticksOf(card('strike_s'));
const RECOVERY = ticksOf(card('recovery_s'));
const COOLDOWN = ticksOf(card('cooldown_s'));
const RANGE_FROM_L = card('rangeFrom_L');
const RANGE_L = card('range_L');
const REACH_L = card('reach_L');
const WIDTH_L = card('laneWidth_L');
const HEAD_L = card('headDeep_L');
/** The way the head's front goes in one step of the strike: an even share of the lane. */
const STEP_L = REACH_L / STRIKE;
/** What the machine's rounding may add to a length of the lane's size. */
const ROUND_L = REACH_L * Math.sqrt(Number.EPSILON);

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

/** A box as the contract writes it: its centre, half its length as an arrow, half its width. */
interface Box { x: number; y: number; hx: number; hy: number; w: number }
/** The lane of a lash from his boots: how far its two ends are, how long and how wide it is. */
interface Lane { near: number; far: number; long: number; wide: number }
/** The head on one live step, along the lane from his boots: its back, its front, its width, and how far its centre lies off the lane's line. */
interface Head { tick: number; back: number; front: number; wide: number; off: number }
/** The steps his own act showed each word of the card on, whether the act ended in the ride while he lived, and whether a weapon held him in it. */
interface Act { tell: number; strike: number; recover: number; over: boolean; held: boolean }
/** One lash: its hazard, its owner, its first step, how far the knight was from his boots on it, its lane, its head's steps, the last step its hazard was seen unspent, the hits the knight took on the step it was first gone (null till then), how far he strayed from his boots while he told and struck, and his own act. */
interface Lash { id: number; master: number; first: number; range: number; boots: { x: number; y: number }; lane: Lane | null; ux: number; uy: number; heads: Head[]; last: number; hitAtEnd: number | null; turnedAtEnd: number | null; strayed: number; act: Act }

/** What the loop has told so far in this tick (the loop's own list, read and never written). */
const eventsOf = (ctx: Ctx): readonly SimEvent[] => (ctx as Ctx & { events?: readonly SimEvent[] }).events ?? [];
/** The blocks a carried weapon's shield has said in the rider's takings of the ride so far. */
interface Turns { blocks: number }
/** The real modules, with the test's hand behind the rider's `takeHits`: it counts the beat `block` a carried shield says in that taking, and changes nothing. */
function counted(turns: Turns): Modules {
  const real = buildModules();
  return {
    ...real,
    rider: {
      ...real.rider,
      takeHits(state: State, ctx: Ctx): void {
        const sent = eventsOf(ctx);
        const from = sent.length;
        real.rider.takeHits(state, ctx);
        turns.blocks += sent.slice(from).filter((e) => e.type === 'weaponFired' && e.beat === 'block').length;
      },
    },
  };
}

/** A rider of the bed and the watch of the lashes. */
class Watcher implements BedRider {
  private lastTick: number = NO_TICK;
  private hits: number = NONE;
  private blocks: number = NONE;
  readonly lashes: Lash[] = [];

  constructor(private readonly rider: BedRider, private readonly turns: Turns) {}

  inputs(state: State): InputBody[] {
    const tick = state.clock.tick;
    if (tick !== this.lastTick) {
      this.lastTick = tick;
      const him = state.rider.pos;
      for (const h of state.hazards) {
        if (h.card !== LASH) continue;
        let lash = this.lashes.find((l) => l.id === h.id);
        if (!lash) {
          // The first step of a lash: his boots, the knight's range, and the lane of the mark.
          const at = state.enemies.find((e) => e.id === h.ownerId)?.pos ?? { x: NaN, y: NaN };
          const boots = { x: at.x, y: at.y };
          const shape = h.mark?.shape ?? h.shape;
          const box: Box | null = shape.kind === 'box' ? shape : null;
          const half = box === null ? NaN : hypot(box.hx, box.hy);
          const mid = box === null ? NaN : hypot(box.x - boots.x, box.y - boots.y);
          lash = {
            id: h.id, master: h.ownerId, first: tick, range: hypot(him.x - boots.x, him.y - boots.y), boots,
            lane: box === null ? null : { near: Math.abs(mid - half), far: mid + half, long: TWO * half, wide: TWO * box.w },
            ux: box === null ? NaN : box.hx / half, uy: box === null ? NaN : box.hy / half,
            heads: [], last: tick, hitAtEnd: null, turnedAtEnd: null, strayed: NONE, act: { tell: NONE, strike: NONE, recover: NONE, over: false, held: false },
          };
          this.lashes.push(lash);
        }
        if (h.phase !== 'spent') lash.last = tick;
        if (h.phase === 'live' && h.shape.kind === 'box') {
          // The head on this step: its two ends along the lane's own line from his boots, and its centre's way off that line.
          const dx = h.shape.x - lash.boots.x;
          const dy = h.shape.y - lash.boots.y;
          const along = Math.abs(dx * lash.ux + dy * lash.uy);
          const half = hypot(h.shape.hx, h.shape.hy);
          lash.heads.push({ tick, back: along - half, front: along + half, wide: TWO * h.shape.w, off: Math.abs(dx * lash.uy - dy * lash.ux) });
        }
      }
      // The hazard first gone or spent: the hits the knight took on this step, and the blocks a carried shield said in it.
      for (const l of this.lashes) {
        if (l.hitAtEnd === null && l.last !== tick) {
          l.hitAtEnd = state.stats.hitsTaken - this.hits;
          l.turnedAtEnd = this.turns.blocks - this.blocks;
        }
      }
      this.hits = state.stats.hitsTaken;
      this.blocks = this.turns.blocks;
      // His own act: the last lash of each owner, until its act is over or he is gone.
      for (const l of this.lashes) {
        if (l.act.over || this.lashes.some((o) => o.master === l.master && o.first > l.first)) continue;
        const master = state.enemies.find((e) => e.id === l.master && !e.gone);
        const word = master?.act !== undefined && master.act.card === LASH ? master.act.state : null;
        if (word !== null && master !== undefined && master.stunUntil > tick) l.act.held = true;
        if (master !== undefined && (word === 'tell' || word === 'strike')) l.strayed = Math.max(l.strayed, hypot(master.pos.x - l.boots.x, master.pos.y - l.boots.y));
        if (word === 'tell') l.act.tell += ONCE;
        else if (word === 'strike') l.act.strike += ONCE;
        else if (word === 'recover') l.act.recover += ONCE;
        else if (master !== undefined) l.act.over = true;
      }
    }
    return this.rider.inputs(state);
  }

  /** The lashes whose act ended in the ride while he lived, no weapon holding him in it. */
  over(): Lash[] {
    return this.lashes.filter((l) => l.act.over && !l.act.held);
  }
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const turns: Turns = { blocks: NONE };
  const watcher = new Watcher(make(), turns);
  const run = bedRun(`the Chain-Collar Lash on ${AT}, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH, modules: counted(turns) });
  return { how, seed, watcher, run };
}));

/** The first line of a list of findings, with their count; empty where there is none. */
function said(found: readonly string[]): string {
  return found.length === NONE ? '' : `${found.length}; the first: ${found[NONE]}`;
}

describe.each(RIDES)(`the Chain-Collar Lash on ${AT} beside a knight who $how, seed $seed`, ({ watcher, run }) => {
  it('the ride is whole: he lashed more than once, an act of his ended, and a head was live the whole strike', () => {
    expect(run.steps).toBe(WATCH);
    expect(watcher.lashes.length).toBeGreaterThan(ONCE);
    expect(watcher.over().length).toBeGreaterThan(NONE);
    expect(watcher.over().filter((l) => l.heads.length === STRIKE).length).toBeGreaterThan(NONE);
  });

  it('l.85, "Rider within 1.20 to 3.40 L": on the first step of every lash the knight is that far from his boots', () => {
    const off = watcher.lashes.filter((l) => !(l.range >= RANGE_FROM_L && l.range <= RANGE_L));
    expect(said(off.map((l) => `the lash of the step ${l.first} begins with the knight ${l.range} L from his boots`))).toBe('');
  });

  it('l.85, "`Cooldown` 3.20 s after Recovery": no lash of his begins sooner after his last than its tell, strike, recovery and the cooldown', () => {
    const soon: string[] = [];
    for (const l of watcher.lashes) {
      const next = watcher.lashes.find((o) => o.master === l.master && o.first > l.first);
      if (next && next.first - l.first < TELL + STRIKE + RECOVERY + COOLDOWN) soon.push(`the lash of the step ${next.first} begins ${next.first - l.first} steps after the lash of the step ${l.first}`);
    }
    expect(said(soon)).toBe('');
  });

  it('l.85, "stays rooted at his feet": on every step he tells and strikes he stands where the lash began', () => {
    const off = watcher.over().filter((l) => l.strayed !== NONE);
    expect(said(off.map((l) => `the lash of the step ${l.first}: he strays ${l.strayed} L from his boots`))).toBe('');
  });

  it('l.86, "0.85 s": his own act tells that long', () => {
    const off = watcher.over().filter((l) => l.act.tell !== TELL);
    expect(said(off.map((l) => `the lash of the step ${l.first}: he tells ${l.act.tell} steps`))).toBe('');
  });

  it('l.86, "3.20 L long by 0.55 L wide anchored at his boots": the lane is that long and that wide, and one end of it is his boots', () => {
    for (const l of watcher.lashes) {
      const where = `the lash of the step ${l.first}`;
      expect(l.lane, `${where}: its mark is a box`).not.toBeNull();
      expect(l.lane!.long, `${where}: how long its lane is`).toBeCloseTo(REACH_L);
      expect(l.lane!.wide, `${where}: how wide its lane is`).toBeCloseTo(WIDTH_L);
      expect(l.lane!.near, `${where}: how far its lane begins from his boots`).toBeCloseTo(NONE);
      expect(l.lane!.far, `${where}: how far its lane ends from his boots`).toBeCloseTo(REACH_L);
    }
  });

  it('l.88, "0.22 s": his own act strikes that long', () => {
    const off = watcher.over().filter((l) => l.act.strike !== STRIKE);
    expect(said(off.map((l) => `the lash of the step ${l.first}: he strikes ${l.act.strike} steps`))).toBe('');
  });

  it('l.88, "0.55 L wide ... sweeping straight out 3.20 L along the locked lane": the head is the lane\'s width, inside the lane, its far end out by an even share each step, and at the lane\'s end on the last of a whole strike', () => {
    for (const l of watcher.over()) {
      const where = `the lash of the step ${l.first}`;
      expect(l.heads.length, `${where}: the steps its head is live`).toBeLessThanOrEqual(STRIKE);
      l.heads.forEach((head, k) => {
        const step = `${where}, the live step ${head.tick}`;
        expect(head.wide, `${step}: how wide the head is`).toBeCloseTo(WIDTH_L);
        expect(head.off, `${step}: how far the head's centre lies off the lane's line`).toBeCloseTo(NONE);
        expect(head.back, `${step}: the head's back, from his boots`).toBeGreaterThanOrEqual(-ROUND_L);
        expect(head.front, `${step}: the head's front, from his boots`).toBeCloseTo((k + ONCE) * STEP_L);
      });
      if (l.heads.length === STRIKE) expect(l.heads[l.heads.length - ONCE]?.front, `${where}: the head's front on its last step`).toBeCloseTo(REACH_L);
    }
  });

  it('l.88, "Hit once": a head gone before the strike\'s end is gone on a step the knight takes a hit, or takes none and a carried shield says its block (the landed hit of nothing, row O2717)', () => {
    const short = watcher.over().filter((l) => l.heads.length < STRIKE);
    const turned = short.filter((l) => l.hitAtEnd === NONE && (l.turnedAtEnd ?? NONE) > NONE);
    console.log(`  "Hit once", ${run.name}: ${short.length} heads gone before the strike's end, ${turned.length} of them turned by a carried shield${turned.length > NONE ? ` (the lashes of the steps ${turned.map((l) => l.first).join(', ')})` : ''}`);
    const off = short.filter((l) => l.hitAtEnd !== ONCE && !turned.includes(l));
    expect(said(off.map((l) => `the lash of the step ${l.first}: its head is live ${l.heads.length} steps, and the knight takes ${String(l.hitAtEnd)} hits on the step it is gone, with ${String(l.turnedAtEnd)} blocks of a carried shield said in it`))).toBe('');
  });

  it('l.88, "0.65 L deep": on no step is the head deeper than that and one step\'s travel, nor shallower than that once its back is clear of his boots', () => {
    const off: string[] = [];
    for (const l of watcher.over()) {
      for (const head of l.heads) {
        const deep = head.front - head.back;
        if (deep > HEAD_L + STEP_L + ROUND_L || (head.back > ROUND_L && deep < HEAD_L - ROUND_L)) off.push(`the lash of the step ${l.first}, the live step ${head.tick}: the head is ${deep} L deep`);
      }
    }
    expect(said(off)).toBe('');
  });

  it('l.89, "0.58 s": his own act recovers that long', () => {
    const off = watcher.over().filter((l) => l.act.recover !== RECOVERY);
    expect(said(off.map((l) => `the lash of the step ${l.first}: he recovers ${l.act.recover} steps`))).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});
