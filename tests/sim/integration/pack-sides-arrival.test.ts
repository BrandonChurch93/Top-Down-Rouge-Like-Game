// THE MEMBERS OF A PACK TAKE THEIR SIDES IN TURN, BY THE ORDER THEY ARRIVE IN (row O2253 of work/OWED.md).
// WHAT THE PLAN SAYS: game-plan/ENEMIES-behaviours.md l.125, the Pack Flanker: "Approach that point from a
// `flanker_side_offset_L` 0.85 L on the side assigned at spawn, alternating members by arrival order."
// THE FAULT, as the row gives it (found by the contract's builder, read by the lead, Dec 9, 2026): the side
// follows the parity of the body's id (src/sim/enemies/index.ts, at the spawn: "the side follows the body's
// id, which rises in arrival order"), and every kind of body draws its id from ONE count; the first level
// sends a body of another role between the hounds, so two members that arrive one after the other take the
// SAME side, and the pack comes at the knight from one half.
// WHY THIS FILE: no test of main holds the clause (flanker-lift-ride.test.ts and flanker-lock-ride.test.ts
// name it among what they do not hold). The contract's builder keeps a draft of his own outside the tree
// (to be tests/sim/integration/flanker-sides-ride.test.ts over the sha of the cure, row O1940): this file
// is not his and takes none of its lines; it holds the sentence on main until his stands.
// WHO IS A MEMBER (PICK; l.125 says "members" and names no list): every body of the role Pack Flanker the
// enemies' module owns that is no elite; the elite's Crossing Pair has a card of its own (l.137, "Crossing
// Pair and Giant Cut-in use their own cards"). To undo: drop the forms from `member`.
// WHAT THE ORDER IS (PICK; l.125 says "arrival order" and no more): the order the bodies are put on the
// field in, which their ids keep (the code's own word, "which rises in arrival order"). Two readings of
// "alternating" are held apart, so that a cure by either is judged by its own clause:
//   the narrow one, which every reading holds: members that arrive ON ONE STEP take their sides in turn;
//   the plain one: every member takes the other side than the member that arrived before it, the whole
//     ride long. To undo the plain one, should the ruling be a turn that begins anew with each pack: drop
//     the test named "the whole ride long".
// THE RIDES: the bed's first level, each of the bed's seeds, every module the real one, the knight kept
// alive; once he stands from the first step to the last, once he is the bed's fighter. A ride is a quarter
// of the level long: a bound of the test, no figure of the rule (as flanker-cap-ride.test.ts).
// THE MADE CASE: on the real loop, through the enemies' own door, a hound, a body of the land's Swarmer and
// a hound again. It shows the cause bare: the body between the two members takes the turn of the count.
// THIS TEST IS NOT ABOUT THE VIEW: the rides start at a view of 1 BY NAME (ZOOM_NONE).
// NOT HELD HERE: that a body keeps its side for its life (flanker-lift-ride.test.ts holds "on the side
// assigned at spawn"); the sides against a knight who stands (tests/sim/enemies/flank-way-forward.test.ts);
// any level but the first; the tougher form; an elite's or a giant's pack.
// No number of the game is typed: the level's length is the data's, the seeds are the bed's, the bodies are
// read from the land's roster by their role, and every count is of what the rides met.
import { describe, expect, it } from 'vitest';
import { bodyId } from '../../../src/sim/enemies/index';
import { ZOOM_NONE, buildModules, createSim, ticksOf } from '../../../src/sim/index';
import type { Enemy, InputBody, RunStart, Sim, State } from '../../../src/sim/index';
import { BED_SEEDS, FightRider, StandRider, bedRun, data, level, start } from './bed';
import type { BedRider } from './bed';
import { rideLimit } from './limits';

rideLimit();

/** Counts of the test, no number of the game. */
const NONE = 0;
const ONCE = 1;
const TWO = ONCE + ONCE;
/** The role, by the plan's word (ENEMIES-behaviours.md l.123), and the role of the body sent between. */
const ROLE = 'Pack Flanker';
const OTHER = 'Swarmer';
/** The two sides a member may be given: the halves of the line of the knight's way. */
const SIDES: readonly number[] = [ONCE, -ONCE];
/** The steps of a ride: a quarter of the level's length. A bound, not a figure of the rule. */
const WATCH = Math.floor(ticksOf(level.lengthS) / (TWO * TWO));
/** The bed's start at a view of 1 by name, the knight kept alive. */
const START: RunStart = { ...start, keptAlive: true, fieldZoomStart: ZOOM_NONE };

/** A member of the pack: a body of the role, the enemies' own, no elite. */
const member = (e: Pick<Enemy, 'role' | 'owner' | 'form'>): boolean => e.role === ROLE && e.owner === 'enemies' && e.form !== 'elite' && e.form !== 'namedElite';
/** The side a body was given at its spawn, as the enemies keep it. */
const sideOf = (e: Enemy): number => e.ai['side'] as number;

/** A body as it arrived: its id, the step it was first on the field, its side, and whether it is a member. */
interface Arrival { id: number; tick: number; side: number; member: boolean }

/** A rider of the bed and the watch: every body, once, on the step it is first on the field. */
class Watcher implements BedRider {
  private readonly seen = new Set<number>();
  readonly arrivals: Arrival[] = [];

  constructor(private readonly rider: BedRider) {}

  inputs(state: State): InputBody[] {
    for (const e of state.enemies) {
      if (this.seen.has(e.id)) continue;
      this.seen.add(e.id);
      this.arrivals.push({ id: e.id, tick: state.clock.tick, side: sideOf(e), member: member(e) });
    }
    return this.rider.inputs(state);
  }

  /** The members, in the order they arrived in. */
  members(): Arrival[] {
    return this.arrivals.filter((a) => a.member).sort((a, b) => a.id - b.id);
  }
}

/** The pairs of members that arrived one after the other, and those of them that took the same side. */
function pairsOf(members: readonly Arrival[], oneStep: boolean): { pairs: number; same: Arrival[][] } {
  const same: Arrival[][] = [];
  let pairs = NONE;
  for (let i = ONCE; i < members.length; i += ONCE) {
    const before = members[i - ONCE]!;
    const now = members[i]!;
    if (oneStep && before.tick !== now.tick) continue;
    pairs += ONCE;
    if (before.side === now.side) same.push([before, now]);
  }
  return { pairs, same };
}

/** What a clause says of its pairs: nothing when each took the other side, else how many did not and the first. */
function said(found: { pairs: number; same: Arrival[][] }): string {
  const first = found.same[NONE];
  if (first === undefined) return '';
  const [a, b] = first as [Arrival, Arrival];
  return `${found.same.length} of ${found.pairs} pairs of members that arrived one after the other took the same side; the first: the body ${a.id} (step ${a.tick}) and the body ${b.id} (step ${b.tick}), both on the side ${a.side}`;
}

/** The riders: the one who stands and the bed's fighter. */
const RIDERS: readonly (readonly [string, () => BedRider])[] = [
  ['stands', () => new StandRider()],
  ['fights as the bed\'s fighter', () => new FightRider()],
];

/** The rides: each rider on each seed of the bed. */
const RIDES = RIDERS.flatMap(([how, make]) => BED_SEEDS.map((seed) => {
  const watcher = new Watcher(make());
  const run = bedRun(`the sides of the pack, he ${how}, seed ${seed}`, seed, watcher, { start: START, capSteps: WATCH });
  return { how, seed, watcher, run };
}));

describe.each(RIDES)('the sides of the pack on the bed\'s first level beside a knight who $how, seed $seed', ({ how, seed, watcher, run }) => {
  const members = watcher.members();

  it('the ride is whole: members arrived, some on one step, a body of another role arrived between two of them, each has one of the two sides, and both sides were given', () => {
    expect(run.steps).toBe(WATCH);
    expect(members.length).toBeGreaterThan(ONCE);
    expect(pairsOf(members, true).pairs).toBeGreaterThan(NONE);
    const between = watcher.arrivals.filter((a) => !a.member && a.id > members[NONE]!.id && a.id < members[members.length - ONCE]!.id);
    expect(between.length).toBeGreaterThan(NONE);
    for (const m of members) expect(SIDES, `the body ${m.id}`).toContain(m.side);
    for (const side of SIDES) expect(members.some((m) => m.side === side), `the side ${side}`).toBe(true);
    const all = pairsOf(members, false);
    console.log(`pack-sides-arrival: he ${how}, seed ${seed}: ${run.steps} steps, ${members.length} members among ${watcher.arrivals.length} bodies; the same side in ${all.same.length} of ${all.pairs} pairs one after the other, in ${pairsOf(members, true).same.length} of ${pairsOf(members, true).pairs} pairs of one step`);
  });

  it('l.125, "alternating members by arrival order": the first two members to arrive take the two sides', () => {
    expect([members[NONE]!.side, members[ONCE]!.side].sort()).toEqual([...SIDES].sort());
  });

  it('l.125, the narrow reading: members that arrive on one step take their sides in turn', () => {
    expect(said(pairsOf(members, true))).toBe('');
  });

  it('l.125, the plain reading, the whole ride long: every member takes the other side than the member that arrived before it', () => {
    expect(said(pairsOf(members, false))).toBe('');
  });

  it('the bed\'s guards find no fault', () => {
    expect(run.faults).toEqual([]);
    expect(run.faultCount).toBe(NONE);
  });
});

describe('the made case, through the enemies\' own door on the real loop', () => {
  /** The first land's body of a role, read from its roster (the bed's level is of that land). */
  const bodyOf = (role: string): string => {
    const land = data.tables.rosters.find((l) => l.bodies.some((b) => b.fields['Behaviour']?.raw === ROLE))!;
    return bodyId(data, land.code, land.bodies.find((b) => b.fields['Behaviour']?.raw === role)!.name);
  };
  /** A run of the real loop and the bodies put on its field, one after the other, where the knight stands. */
  const put = (roles: readonly string[]): { sim: Sim; bodies: Enemy[] } => {
    const sim = createSim(START, BED_SEEDS[NONE], 'computer', buildModules());
    const { state, ctx } = sim;
    const bodies = roles.map((role) => ctx.modules.enemies.spawn(state, ctx, { body: bodyOf(role), form: 'regular', pos: { ...state.rider.pos }, hpMult: ONCE, hp: null, slot: -ONCE }));
    return { sim, bodies };
  };

  it('RED CONTROL: two members put one straight after the other take the two sides', () => {
    const { bodies } = put([ROLE, ROLE]);
    expect(bodies.map(member)).toEqual([true, true]);
    expect(bodies.map(sideOf).sort()).toEqual([...SIDES].sort());
  });

  it('l.125: two members with a body of another role put between them take the two sides: the body between is no member and takes no turn', () => {
    const { bodies } = put([ROLE, OTHER, ROLE]);
    expect(bodies.map(member)).toEqual([true, false, true]);
    const [first, , second] = bodies as [Enemy, Enemy, Enemy];
    expect([sideOf(first), sideOf(second)].sort()).toEqual([...SIDES].sort());
  });
});
