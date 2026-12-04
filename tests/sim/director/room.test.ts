// THE ROOM OF AN EVENT under the event's cap (O1041; the manager's ruling BUILD-47 (b), Dec 4, 2026, in the
// lead's mail of 6:12 AM MT): "no warning is shown for a body that is not born. An event with room for none
// waits unsaid in its window, as one with no place does (BUILD-40 1 (b)), and is counted not held, under a
// name of its own, if the window closes. An event with room for a part is told by the part that is born, its
// mark that part's alone." Why: BALANCE.md l.340, "which always show their 1.0 s landing ring first". The cap
// stands as addendum 017 has it (kit/addenda/017-the-bodies-a-cap-counts.md l.19, "is of the bodies the
// director lays").
// The probe's own case first: the standing rider of the director's bed, whom nothing kills and who kills
// nothing, on the computer's row; the third ambush falls due with the field at the event's cap.
import { describe, expect, it } from 'vitest';
import { levels, settingNumber } from '../../../src/data/index';
import { NOT_HELD_WHYS, levelId } from '../../../src/sim/contract/index';
import type { LevelId, SimEvent, State } from '../../../src/sim/contract/index';
import { EVENT_KINDS, NO_ROOM, notHeldKey } from '../../../src/sim/director/index';
import type { EventKind } from '../../../src/sim/director/index';
import { sweepBody } from '../../../src/sim/director/sweep';
import { LEVEL_RIDE_LIMIT_MS, RIDE_LIMIT_MS, makeBed, mine } from './driver';
import type { Bed } from './driver';

interface Own {
  next: Record<string, number>;
  pending: { kind: string; size: number; at: number; marks: number[] }[];
  noRoom?: string[];
  noPlace?: string[];
  notHeld?: Record<string, number>;
  sweepDue?: { size: number; edge: number };
}
const ownOf = (state: State): Own => state.director.own as unknown as Own;
const second = (bed: Bed): number => bed.sim.data.stepHz;
const sizeOf = (kind: EventKind): { from: number; to: number } => makeBed().sim.data.tables.settings[`ev_${kind}_size`].value as { from: number; to: number };
/** The bodies of an event born in these events. */
const bornOf = (events: readonly SimEvent[]): number => events.filter((e) => e.type === 'enemySpawned' && e.form === 'event').length;
/** The marks of an event's warning on the ground. */
const marksOf = (state: State): State['hazards'] => state.hazards.filter((h) => h.own['event'] !== undefined);
/** Whether the contract holds the word the count is said with (eventNotHeld's why). */
const WORD = (NOT_HELD_WHYS as readonly string[]).includes(NO_ROOM);
/** The events said not held on a bed so far, counted by the key of the director's own book; none = undefined. */
function saidNotHeld(bed: Bed): Record<string, number> | undefined {
  let out: Record<string, number> | undefined;
  for (const e of bed.events) {
    if (e.type !== 'eventNotHeld') continue;
    out ??= {};
    out[notHeldKey(e.kind, e.why)] = (out[notHeldKey(e.kind, e.why)] ?? 0) + 1;
  }
  return out;
}
/** No event before the level's end. */
function noEvents(bed: Bed): void {
  const own = ownOf(bed.state);
  const never = bed.sim.data.level(bed.state.meta.start.level).lengthS;
  for (const k of Object.keys(own.next)) own.next[k] = never + never;
}

/**
 * The seed of the ride on which the bed meets the probe's case (MEASURED Dec 4, 2026, of the seeds 0 to 3 and
 * 20261202: on this one the third ring has room for a part and the third ambush for none): no number of the game.
 */
const CASE_SEED = 3;

/** One event as it was told and as it landed. */
interface Told { kind: string; atS: number; size: number; marks: number; room: number; born: number }

describe('the probe\'s case: the standing rider on the computer\'s row, to the third ambush', () => {
  it('every event that is told gets the bodies it was told with, an ambush a landing ring for each; the ring with room for a part is told by the part; the ambush that falls due with room for none is not told and waits', { timeout: LEVEL_RIDE_LIMIT_MS }, () => {
    const bed = makeBed({ seed: CASE_SEED });
    const data = bed.sim.data;
    const own = ownOf(bed.state);
    const cap = bed.state.meta.capRow.event;
    // The third ambush's time, and the time it may start by: the ring's third time is the same second, and
    // the ambush follows it one gap of two events later (BALANCE.md l.330).
    const third = settingNumber('ev_ambush_first_s') + (1 + 1) * settingNumber('ev_ambush_every_s');
    const until = third + settingNumber('ev_min_gap_s') + (1 + 1) * settingNumber('ev_ambush_warn_s');
    const told: Told[] = [];
    let open: Told | null = null;
    let before = mine(bed.state).length;
    /** The ticks an ambush was due with room for none, and the marks and the said events of those ticks. */
    let dueFull = 0;
    bed.toWave(until, (state, events) => {
      const said = events.filter((e) => e.type === 'eventStarted' && (EVENT_KINDS as readonly string[]).includes(e.kind));
      if (said.length > 0) {
        expect(said.length).toBe(1);
        expect(open).toBeNull();
        const p = own.pending[own.pending.length - 1]!;
        open = { kind: p.kind, atS: state.clock.wave / data.stepHz, size: p.size, marks: state.hazards.filter((h) => p.marks.includes(h.id)).length, room: cap - before, born: -1 };
      } else if (open !== null && own.pending.length === 0) {
        // The step its warning ended in: the bodies of an event born in it are its own.
        open.born = bornOf(events);
        told.push(open);
        open = null;
      }
      if (own.noRoom?.includes('ambush')) dueFull += 1;
      before = mine(state).length;
    });
    console.log(`ROOM: the standing rider, row computer (event cap ${cap}), to wave second ${until}: ${told.map((t) => `${t.kind} at ${t.atS.toFixed(1)} s, room ${t.room}, told ${t.size}, marks ${t.marks}, born ${t.born}`).join('; ')}; bodies at the end ${mine(bed.state).length}; ticks an ambush waited for room ${dueFull}; waiting now ${JSON.stringify(own.noRoom ?? [])}`);
    expect(told.length).toBeGreaterThan(0);
    // No warning for a body that is not born: the count told is the count born, never nought and never past
    // the room; an ambush lays a landing ring for each body that lands, and no more.
    const faults = told.filter((t) => t.born !== t.size || t.size === 0 || t.size > t.room || (t.kind === 'ambush' && t.marks !== t.size));
    expect(faults.map((t) => `${t.kind} at ${t.atS.toFixed(1)} s: room ${t.room}, told ${t.size}, marks ${t.marks}, born ${t.born}`)).toEqual([]);
    // The ring before it had room for a part and was told by the part.
    const ring = told.filter((t) => t.kind === 'ring').pop()!;
    expect(ring.size).toBe(ring.room);
    expect(ring.size).toBeLessThan(sizeOf('ring').to);
    // The case itself: the field stands at the event's cap, the third ambush is due and is not told.
    expect(mine(bed.state).length).toBe(cap);
    expect(told.filter((t) => t.kind === 'ambush').length).toBe(1 + 1);
    expect(own.next['ambush']).toBe(third);
    expect(own.noRoom).toEqual(['ambush']);
    expect(dueFull).toBeGreaterThan(0);
    expect(marksOf(bed.state)).toEqual([]);
    expect(own.notHeld).toBeUndefined();
  });
});

describe('an event with room for none under the event\'s cap', () => {
  for (const kind of EVENT_KINDS) {
    const every = settingNumber(`ev_${kind}_every_s`);
    /** A bed whose event cap leaves `spare` bodies of room and whose waves send nothing, the kind due `ago` seconds before now. */
    const full = (ago: number, spare: number): { bed: Bed; due: number; said(): number } => {
      const bed = makeBed();
      bed.steps(1);
      noEvents(bed);
      const there = mine(bed.state).length;
      bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there, event: there + spare };
      const due = bed.state.clock.wave / bed.sim.data.stepHz - ago;
      ownOf(bed.state).next[kind] = due;
      const from = bed.events.length;
      return { bed, due, said: () => bed.events.slice(from).filter((e) => e.type === 'eventStarted').length };
    };

    it(`${kind}: no warning is laid and nothing is said; it stays due, and is told on the tick there is room`, { timeout: RIDE_LIMIT_MS }, () => {
      const { bed, due, said } = full(0, 0);
      const own = ownOf(bed.state);
      bed.steps(second(bed));
      expect(said()).toBe(0);
      expect(own.pending).toEqual([]);
      expect(marksOf(bed.state)).toEqual([]);
      expect(own.next[kind]).toBe(due);
      expect(own.noRoom).toEqual([kind]);
      expect(own.noPlace).toBeUndefined();
      expect(own.notHeld).toBeUndefined();
      expect(saidNotHeld(bed)).toBeUndefined();
      bed.state.meta.capRow = { ...bed.state.meta.capRow, event: bed.state.meta.capRow.event + sizeOf(kind).to };
      bed.steps(1);
      expect(said()).toBe(1);
      expect(own.pending.map((p) => p.kind)).toEqual([kind]);
      expect(own.next[kind]).toBeGreaterThan(due);
      expect(own.noRoom).toBeUndefined();
      expect(own.notHeld).toBeUndefined();
    });

    it(`${kind}: its window closes when it would next fall due: it is counted not held once under its own name, no event is started, and the next window opens with its clock one turn on`, { timeout: RIDE_LIMIT_MS }, () => {
      // Due a window less two seconds ago: the window closes in the second second from now.
      const { bed, due, said } = full(every - (1 + 1), 0);
      const own = ownOf(bed.state);
      const key = notHeldKey(kind, NO_ROOM);
      bed.steps(second(bed));
      expect(own.next[kind]).toBe(due);
      expect(own.notHeld).toBeUndefined();
      bed.steps(second(bed) + 1);
      expect(own.next[kind]).toBe(due + every);
      expect(own.notHeld).toEqual({ [key]: 1 });
      // Said by the contract's eventNotHeld once its list of whys holds the word.
      expect(saidNotHeld(bed)).toEqual(WORD ? { [key]: 1 } : undefined);
      expect(said()).toBe(0);
      expect(own.pending).toEqual([]);
      expect(marksOf(bed.state)).toEqual([]);
      // The next window is asked from its first tick.
      expect(own.noRoom).toEqual([kind]);
    });

    it(`${kind}: with room for a part it is told by the part: that many bodies are born at its landing, and an ambush lays that many landing rings`, { timeout: RIDE_LIMIT_MS }, () => {
      // One body under the least the kind is drawn with: a part of every draw.
      const part = sizeOf(kind).from - 1;
      const { bed, said } = full(0, part);
      const own = ownOf(bed.state);
      bed.steps(1);
      expect(said()).toBe(1);
      expect(own.pending.map((p) => [p.kind, p.size])).toEqual([[kind, part]]);
      expect(own.noRoom).toBeUndefined();
      if (kind === 'ambush') expect(marksOf(bed.state).length).toBe(part);
      const from = bed.events.length;
      bed.steps(bed.sim.ctx.ticks(settingNumber(`ev_${kind}_warn_s`)) + 1);
      expect(own.pending).toEqual([]);
      expect(bornOf(bed.events.slice(from))).toBe(part);
      expect(mine(bed.state).length).toBe(bed.state.meta.capRow.event);
    });
  }

  it('the room a warning has promised is kept to its landing: the waves send no body into it', { timeout: RIDE_LIMIT_MS }, () => {
    const kind: EventKind = 'ring';
    const bed = makeBed();
    const data = bed.sim.data;
    // Into the level, where the waves send bodies every second.
    bed.toWave(settingNumber('ev_stampede_first_s') / (1 + 1));
    noEvents(bed);
    const own = ownOf(bed.state);
    const there = mine(bed.state).length;
    const part = sizeOf(kind).from;
    // A row whose two caps are one, so that the waves may fill all of it; room for the least ring and no more.
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there + part, event: there + part };
    own.next[kind] = bed.state.clock.wave / data.stepHz;
    const from = bed.events.length;
    bed.steps(1);
    expect(own.pending.map((p) => p.kind)).toEqual([kind]);
    const size = own.pending[0]!.size;
    let most = 0;
    let born = 0;
    bed.steps(bed.sim.ctx.ticks(settingNumber(`ev_${kind}_warn_s`)) + 1, (state, events) => {
      if (own.pending.length > 0) most = Math.max(most, mine(state).length);
      else born += bornOf(events);
    });
    expect(own.pending).toEqual([]);
    // While the warning ran the field never stood in the room it had promised; and the whole ring was born.
    expect(most).toBeLessThanOrEqual(bed.state.meta.capRow.event - size);
    expect(born).toBe(size);
    expect(size).toBe(part);
    expect(bed.events.slice(from).filter((e) => e.type === 'eventStarted').length).toBe(1);
  });
});

describe('a Crow Sweep with room for none', () => {
  it('waits unsaid in the stampede\'s window and is counted not held under the same name when it closes; its draws are made anew for the next', { timeout: RIDE_LIMIT_MS }, () => {
    const data = makeBed().sim.data;
    const ids: LevelId[] = levels.flatMap((land) => land.levels.map((l) => levelId({ land: land.number, level: l.level })));
    const bed = makeBed({ start: { level: ids.find((x) => sweepBody(data, data.level(x)) !== null)! } });
    bed.steps(1);
    noEvents(bed);
    const own = ownOf(bed.state);
    const there = mine(bed.state).length;
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: there, event: there };
    const every = settingNumber('ev_stampede_every_s');
    const due = bed.state.clock.wave / data.stepHz - every + 1;
    own.next['stampede'] = due;
    const from = bed.events.length;
    const said = (): number => bed.events.slice(from).filter((e) => e.type === 'eventStarted').length;
    const flock = (): number => mine(bed.state).filter((e) => e.form === 'event').length;
    bed.steps(1);
    expect(own.noRoom).toEqual(['stampede']);
    expect(own.sweepDue).toBeDefined();
    expect(flock()).toBe(0);
    own.sweepDue = { size: 0, edge: own.sweepDue!.edge };
    bed.steps(second(bed));
    expect(own.next['stampede']).toBe(due + every);
    expect(own.notHeld).toEqual({ [notHeldKey('stampede', NO_ROOM)]: 1 });
    expect(saidNotHeld(bed)).toEqual(WORD ? { [notHeldKey('stampede', NO_ROOM)]: 1 } : undefined);
    expect(said()).toBe(0);
    expect(flock()).toBe(0);
    // The draws of the window that closed are gone: the size written above is not the next window's.
    expect(own.sweepDue?.size).not.toBe(0);
  });
});
