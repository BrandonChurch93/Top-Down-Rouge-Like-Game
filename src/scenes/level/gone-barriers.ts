// The raised solids that are gone (kinds.ts, BARRIER; the floors' painter's ask of Dec 5, 2026, 5:00 AM and
// 5:20 AM MT: the Gargoyle's fallen block's end listed with `brokenAt`, `t` and `state`, the word
// `shattered` or `spent`; game-plan/boss-cards/LA1-borderland-keep.md l.121, l.122 and l.124: the block
// "stays on the floor as a solid stone for `skylord.block_life_s`", a dive that ends against it "crashes
// into it, the block shatters", "a shattered block's pieces do no harm"). A barrier that is gone stays on
// the scene's list for a short named time with the tick it went and the word of how, as a prop that broke
// stays (broken-props.ts), so that a painter's end frames have an item to be drawn from.
//
// The field takes a barrier out of state.field.barriers at its `until` or when its owner lowers it early
// (src/sim/contract/types.ts, Barrier: "the field takes it off in step 15 of the first tick at or past this
// one; field.lower ends it early") and no event names either. So the scene keeps the barriers of the tick
// before and reads one that is in the list no longer as gone: see the PICKS below, and the need they stand
// for. Everything here moves in ticks of the rules: the same run gives the same list at any picture rate.
import { RIDER_PASSING } from '../../sim/contract/index';
import { RIDGE, ridgeSolid } from '../../sim/enemies/ridges';
import type { Barrier, BarrierEndHow, BarrierWhat, SimEvent, State } from '../../sim/contract/index';
import { PIKE_SINK_TICKS } from '../../world/floors/index';
import { CLEARED_SHOW_TICKS } from './standin-style';

/**
 * How long a barrier that is gone stays on the scene's list, in ticks of the rules.
 * PICK (game-plan/boss-cards/LA1-borderland-keep.md l.122 and l.125 name the burst into chunks and no
 * length of it; the floors' painter's ask names "the plan's fade" and the plan holds none for a block):
 * the one length the build has for a solid leaving the picture, the cleared solid's show. To undo: this line.
 */
export const BARRIER_GONE_TICKS = CLEARED_SHOW_TICKS;

/**
 * How long a ROW that was ended before its time is listed sinking, in ticks of the rules (the lead's ruling
 * of Dec 5, 2026, 9:29 AM MT, (4); the floors' painter sinks the clumps "after an early end, from the tick
 * it went", src/world/floors/raised.ts).
 * The floors' own word (`PIKE_SINK_TICKS` of src/world/floors/index.ts, on main c2535c66: the rise's keys last
 * to first, each for the part's ticks a key): the scene lists the row for exactly the ticks its painter
 * sinks it in, and types none of its own.
 */
export const BARRIER_SINK_TICKS: number = PIKE_SINK_TICKS;

/** How a barrier went (DrawItem.state on its last listing). */
export const BARRIER_END = { shattered: 'shattered', spent: 'spent', sunk: 'sunk' } as const;
export type BarrierEnd = (typeof BARRIER_END)[keyof typeof BARRIER_END];

/**
 * THE END'S OWN WORD (T49: src/sim/contract/events.ts, barrierEnded, `how` a word of BARRIER_ENDS; the lead's
 * yes of Dec 5, 2026, 11:11 AM MT, on the scene's ask). Where the tick's events tell how a barrier went:
 *  - 'shattered' is shattered and 'spent' is spent, whenever it went: the scene's reading of the two ticks
 *    (GoneBarriers, below) is not asked;
 *  - 'lowered' (its owner took it off and said no word): the switch below;
 *  - R181's two words (the lead's ruling ct84 of Dec 10, 2026; src/contracts/world.ts, WorldItem, (C) GONE,
 *    R181; BARRIER_ENDS of src/sim/contract/types.ts): 'sunk' is the state sunk whenever it went, and a row
 *    told so sinks where it stood (sinks, below); 'moved' is NO END: the owner raises the thing again in
 *    that tick under a new id, and no gone item is kept (tick, below). To undo: their three lines.
 * THE SWITCH IS ON (O3163; src/contracts/world.ts, WorldItem, R181: "told 'lowered' it says 'spent'"): a
 * barrier told 'lowered' is spent, whenever it went, and a row told so lies flat as every other barrier.
 * It was off while the lords' rows said no word of their end and were told 'lowered' (the lead's sc71 of
 * Dec 11, 2026, 12:24 PM MT: a working pick that held their sinking); they say 'sunk' themselves now
 * (src/sim/boss/lords/frame.ts, SOLID_PROP_END, by sinkProps), so the row that sinks is the row told so.
 * Of a Skylord's block the role says 'shattered' where it broke and no word at every other end
 * (src/sim/boss/skylord.ts): told 'lowered' it is spent, as its fight's bag says of it too.
 * PICK: an owner that takes a ROW off and says no word (told 'lowered') has it lie flat from this cure on,
 * where it sank before; the owner whose row should sink says 'sunk'. To undo: false, one line.
 * The two ticks are asked only where no event tells the end.
 */
export const LOWERED_IS_SPENT: boolean = true;

/** A barrier that is gone, as it stood in the last tick the state held it. */
export interface GoneBarrier {
  id: number;
  /** The tick it went: the first tick the state's list held it no more. */
  at: number;
  /** Its shape as a solid's item says it (model.ts, solidItem): the middle, the radius, a capsule's half spine or 0, 0. */
  x: number;
  y: number;
  r: number;
  hx: number;
  hy: number;
  state: BarrierEnd;
  /** Whether `state` is the rules' own word of the end (the event barrierEnded), and not the scene's reading of two ticks. */
  told: boolean;
  /** What it was (Barrier.what), where its maker said so. */
  what: BarrierWhat | undefined;
  /** V3 may be partway through its rise or sink when a phase gate cuts it short. */
  pikeUntil?: number;
  pikeOpening?: Passed;
  /**
   * The barrier as a solid of the field, as it last stood: what the scene stands among the bodies for a row
   * that sinks (model.ts, list). Its `until` is the tick it went: it blocks nothing and stands in no list
   * of the rules.
   */
  solid: Barrier;
}

/**
 * True for a barrier that is gone and sinks where it stood: a row (a spine) told 'sunk' (R181), or one the
 * scene itself reads as ended before its time (no word of the end; 'lowered' too were LOWERED_IS_SPENT
 * false). A row TOLD 'shattered' lies flat as every other barrier (src/contracts/world.ts, R181: "told
 * 'shattered' 'shattered', as every other barrier").
 * PICK (no caller of the rules says 'shattered' of a row today): the told break of a row lies flat from
 * this cure on, where it sank before. To undo: the last clause without `!b.told`.
 */
export function sinks(b: GoneBarrier): boolean {
  if (b.hx === 0 && b.hy === 0) return false;
  return b.state === BARRIER_END.sunk || (b.state === BARRIER_END.shattered && !b.told);
}

/** The ticks a barrier that is gone stays listed from the tick it went. */
export function goneTicks(b: GoneBarrier): number {
  if (b.pikeUntil !== undefined) return b.pikeUntil - b.at;
  return sinks(b) ? BARRIER_SINK_TICKS : BARRIER_GONE_TICKS;
}

/** The knight's passing of a barrier: his place at the last tick he passed it, and the first tick he passed it no longer. */
export interface Passed { x: number; y: number; leftAt: number | undefined }

/** Whether the rules say the knight passes the barrier now (src/sim/contract/types.ts, Barrier.passing, RIDER_PASSING). */
export function passesRider(b: Barrier): boolean {
  return b.passing !== undefined && b.passing.includes(RIDER_PASSING);
}

const NO_EVENTS: readonly SimEvent[] = [];

interface Stood { id: number; x: number; y: number; r: number; hx: number; hy: number; until: number; owner: Barrier['owner']; what: BarrierWhat | undefined }

/**
 * The scene's memory of the raised solids: who stood at the tick before, who went and is still listed.
 * PICK (src/sim/contract/types.ts, Field.barriers, and events.ts: a barrier that is taken off is dropped
 * from the list and no event names it): a barrier the list held at the tick before and holds no more went
 * in this tick. It is read from two ticks that follow each other only; over a jump of the state nothing is
 * taken as gone.
 * PICK (the same: the rules say no word of HOW it went): one that went at or past its own `until` ran out
 * its life, `spent`; one that went before it was ended early by its owner, `shattered` (the Gargoyle's
 * crash is the one early end of a block the plan names, l.122). The reading holds for every barrier, a
 * lord's pike rows and a Sand Ridge among them, whose painters may read the word or not.
 * A need of the rules' contract: the end's own word (an event with the barrier's id and how it went, or
 * the barrier kept in the list with the tick and the word); with it both readings go.
 */
export class GoneBarriers {
  private readonly ridgeTips = new Map<number, Extract<Barrier['shape'], { kind: 'capsule' }>>();
  private readonly stood = new Map<number, Stood>();
  private stoodAt = -1;
  /** The barriers that went and are still listed, the oldest first. */
  readonly gone: GoneBarrier[] = [];
  /** The tick each standing barrier was first seen at, where the scene saw it come (raisedAt). */
  private readonly raised = new Map<number, number>();
  /** The knight's passing of each standing barrier he stood in (passedOf). */
  private readonly passed = new Map<number, Passed>();
  /** How each barrier that the tick's events name went (barrierEnded): this tick's alone. */
  private readonly ended = new Map<number, BarrierEndHow>();

  /**
   * The knight's passing of the standing barrier `id`, as the scene saw it (wall-foot.ts, BARRIER_PASSING;
   * game-plan/ENEMIES-lords.md l.87): where he stood at the last tick the rules said he passes it
   * (Barrier.passing holding RIDER_PASSING), and the first tick they said it no longer (`leftAt`, undefined
   * while he passes). Undefined for a barrier the scene never saw him pass. Kept until the barrier ends.
   */
  passedOf(id: number): Readonly<Passed> | undefined {
    return this.passed.get(id);
  }

  /**
   * The tick the barrier `id` was RAISED (the lead's ruling of Dec 5, 2026, 8:29 AM MT: "THE ITEM OF A RAISED
   * BARRIER carries the tick it was raised and the tick it ends").
   * The rules' own word where the field writes it (T49: Barrier.from) is read before this (model.ts,
   * solidItem); this is for a barrier of a field that writes none.
   * PICK (src/sim/contract/types.ts, Barrier.from: "Absent on a barrier of a field that does not write it
   * yet: a reader then knows no tick of its raise and makes none up"; no event names a raise): the first
   * tick the state's list held it, where the scene saw the tick before and the list held it not. Undefined
   * on a barrier the scene never saw come (a state shown by hand, a jump of the state): no tick is made up.
   */
  raisedAt(id: number): number | undefined {
    return this.raised.get(id);
  }

  /** The barrier `id` where it is gone and still listed (the oldest of that id; an id is a run's own). */
  goneOf(id: number): GoneBarrier | undefined {
    for (const b of this.gone) if (b.id === id) return b;
    return undefined;
  }

  reset(): void {
    this.ridgeTips.clear();
    this.raised.clear();
    this.passed.clear();
    this.stood.clear();
    this.stoodAt = -1;
    this.gone.length = 0;
  }

  /** After each tick of the rules, with the tick's events (the ends' own words, where the field sends them). */
  tick(state: State, events: readonly SimEvent[] = NO_EVENTS): void {
    const now = state.clock.tick;
    const barriers: readonly Barrier[] | undefined = state.field.barriers;
    if (this.ended.size > 0) this.ended.clear();
    for (const ev of events) if (ev.type === 'barrierEnded') this.ended.set(ev.id, ev.how);
    // The ones whose time is spent leave the list.
    let kept = 0;
    for (const b of this.gone) if (now - b.at < goneTicks(b) && now >= b.at) this.gone[kept++] = b;
    this.gone.length = kept;
    // A denied Sand Ridge never stood. Keep its last bracket for the same flat
    // crumble as an expired crest, but never register it in the field or as raised.
    if (this.stoodAt === now - 1) for (const [hazard, shape] of this.ridgeTips) {
      if (state.hazards.some(h => h.id === hazard && h.phase === 'live')) continue;
      const id = -hazard;
      const solid: Barrier = { id, class: 'barrier', shape, until: now, owner: 'enemies', what: 'ridge' };
      this.gone.push({ id, at: now, ...shape, state: BARRIER_END.spent, told: false, what: 'ridge', solid });
    }
    this.ridgeTips.clear();
    if (state.meta.level.land === 4) for (const h of state.hazards) {
      if (h.liveAt !== now + 1 || h.phase !== 'tell' || h.effect !== 'solid') continue;
      // The Scarab-Guard keeps its attack card and tags the same bracket by form.
      if (h.own['hand'] !== RIDGE && !(h.own['elite'] === true && h.own['form'] === 'ridge')) continue;
      const shape = ridgeSolid(h);
      if (shape.kind === 'capsule') this.ridgeTips.set(h.id, shape);
    }
    if (this.stoodAt === now - 1) {
      for (const [id, was] of this.stood) {
        let stands = false;
        if (barriers !== undefined) for (const b of barriers) if (b.id === id) { stands = true; break; }
        if (stands) continue;
        // The end's own word where the tick's events say it.
        const how = this.ended.get(id);
        // Told 'moved' nothing ended (R181): its owner raised it again in this tick under a new id, which
        // the list below takes as a barrier that came. No gone item.
        if (how === 'moved') continue;
        const long = was.hx !== 0 || was.hy !== 0;
        const solid: Barrier = { id, class: 'barrier', shape: long ? { kind: 'capsule', x: was.x, y: was.y, hx: was.hx, hy: was.hy, r: was.r } : { kind: 'circle', x: was.x, y: was.y, r: was.r }, until: now, owner: was.owner };
        if (was.what !== undefined) solid.what = was.what;
        // The word stands (LOWERED_IS_SPENT, above); else the two ticks.
        const told = how === 'shattered' || how === 'spent' || how === 'sunk' || (how === 'lowered' && LOWERED_IS_SPENT);
        // Were the switch off: told 'lowered' its owner took it off, so it ended before its time WHENEVER
        // it went, also on the very tick of its until, where the two ticks alone would say spent.
        const early = how === 'lowered' || now < was.until;
        const state: BarrierEnd = told ? (how === 'shattered' ? BARRIER_END.shattered : how === 'sunk' ? BARRIER_END.sunk : BARRIER_END.spent) : early ? BARRIER_END.shattered : BARRIER_END.spent;
        const gone: GoneBarrier = { id, at: now, x: was.x, y: was.y, r: was.r, hx: was.hx, hy: was.hy, state, told, what: was.what, solid };
        if (was.what === 'pikes' && state === BARRIER_END.sunk) {
          // The standing painter already lowered the row over its final
          // keys. On a gate during rise, rewind only the keys actually seen.
          if (now >= was.until) continue;
          const start = this.raised.get(id);
          const rise = start === undefined ? BARRIER_SINK_TICKS : Math.min(BARRIER_SINK_TICKS, now - start);
          gone.pikeUntil = Math.min(was.until, now + rise);
          // Never grow a missing clump through the horse as Phase III clears the row.
          const opening = this.passed.get(id);
          if (opening && opening.leftAt === undefined) gone.pikeOpening = opening;
        }
        this.gone.push(gone);
      }
    }
    // The ones that came in this tick: not held at the tick before, which the scene saw. One that stands keeps its tick.
    const follows = this.stoodAt === now - 1;
    if (this.raised.size > 0) {
      for (const id of this.raised.keys()) {
        let stands = false;
        if (barriers !== undefined) for (const b of barriers) if (b.id === id) { stands = true; break; }
        if (!stands) this.raised.delete(id);
      }
    }
    if (barriers !== undefined) for (const b of barriers) {
      if (b.what === 'pikes' && b.from !== undefined) this.raised.set(b.id, b.from);
      else if (follows && !this.stood.has(b.id) && !this.raised.has(b.id)) this.raised.set(b.id, now);
    }
    // The knight's passing: where he stands while the rules say he passes, and the tick they say it no longer.
    if (this.passed.size > 0) {
      for (const id of this.passed.keys()) {
        let stands = false;
        if (barriers !== undefined) for (const b of barriers) if (b.id === id) { stands = true; break; }
        if (!stands) this.passed.delete(id);
      }
    }
    if (barriers !== undefined) {
      for (const b of barriers) {
        const was = this.passed.get(b.id);
        if (passesRider(b)) {
          const at = state.rider.pos;
          if (was === undefined) this.passed.set(b.id, { x: at.x, y: at.y, leftAt: undefined });
          else { was.x = at.x; was.y = at.y; was.leftAt = undefined; }
        } else if (was !== undefined && was.leftAt === undefined) was.leftAt = now;
      }
    }
    if (this.stood.size > 0) this.stood.clear();
    if (barriers !== undefined) {
      for (const b of barriers) {
        const sh = b.shape;
        const capsule = sh.kind === 'capsule';
        this.stood.set(b.id, { id: b.id, x: sh.x, y: sh.y, r: sh.r, hx: capsule ? sh.hx : 0, hy: capsule ? sh.hy : 0, until: b.until, owner: b.owner, what: b.what });
      }
    }
    this.stoodAt = now;
  }
}
