// The play proof's own time under --gate (tools/playproof.mjs, GATE_TIME; the lead's ruling of Dec 3, 2026,
// 5:58 PM MT): a ride stopped at its time, no pair begun past the whole's, and the gate's word NOT GREEN with
// the pairs to ride again, never FAIL. Every time of a test is made from the limits the tool itself names.
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { GATE_TIME, PastTime, WINDOWS, gateLimits, gatePairs, gateRuns, gateTime, gateVerdict, layPairs, spansMs, withHold, withinTime } from '../../tools/playproof.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: none of this folder's files stands on the runner's own limit, which a loaded machine has run a test
 * of seven times over (the lead's rule of Dec 4, 2026, 1:22 AM MT; tests/capture/time-limits.test.ts).
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const names = gatePairs();
const limits = gateLimits();
const passed = (pair: string) => ({ pair, pass: true });
const all = names.map(passed);
/** A time inside the whole's limit, and one past it. */
const inside = limits.wholeMs - limits.rideMs;
const past = limits.wholeMs + limits.rideMs;

describe('the limits of the gate\'s time', () => {
  it('are the whole\'s and a ride\'s, a ride the shorter, in milliseconds of the minutes named', () => {
    expect(GATE_TIME.rideMin).toBeGreaterThan(0);
    expect(GATE_TIME.wholeMin).toBeGreaterThan(GATE_TIME.rideMin);
    expect(limits.wholeMs / limits.rideMs).toBe(GATE_TIME.wholeMin / GATE_TIME.rideMin);
    expect(gateLimits({ wholeMin: 2, rideMin: 1 })).toEqual({ wholeMs: 2 * (limits.rideMs / GATE_TIME.rideMin), rideMs: limits.rideMs / GATE_TIME.rideMin });
  });
});

describe('a piece of work within its time', () => {
  const after = <T>(ms: number, value: T): Promise<T> => new Promise((yes) => { setTimeout(() => yes(value), ms); });

  it('gives what the work gives when it ends in time, and stops nothing', async () => {
    let stopped = 0;
    await expect(withinTime(after(1, 'done'), 1000, () => { stopped += 1; })).resolves.toBe('done');
    expect(stopped).toBe(0);
  });

  it('hands on the work\'s own fault as it is, and stops nothing', async () => {
    let stopped = 0;
    const fault = new Error('the ride\'s own fault');
    await expect(withinTime(Promise.reject(fault), 1000, () => { stopped += 1; })).rejects.toBe(fault);
    expect(stopped).toBe(0);
  });

  it('stops the work once and throws PastTime when the time is over first', async () => {
    let stopped = 0;
    let said: unknown = null;
    const never = new Promise<string>(() => {});
    try { await withinTime(never, 5, () => { stopped += 1; }); } catch (e) { said = e; }
    expect(said).toBeInstanceOf(PastTime);
    expect((said as PastTime).limitMs).toBe(5);
    expect(stopped).toBe(1);
  });

  it('lets a work that fails after it was stopped fail unheard', async () => {
    let fail: (e: Error) => void = () => {};
    const work = new Promise<string>((_, no) => { fail = no; });
    await expect(withinTime(work, 5, () => fail(new Error('the page was closed')))).rejects.toBeInstanceOf(PastTime);
    await after(5, null);
  });

  it('names a ride\'s limit in its words', () => {
    expect(new PastTime(limits.rideMs).message).toContain(`${GATE_TIME.rideMin} min a ride`);
  });
});

describe('the time a gate\'s record holds', () => {
  /** A run of the proof on the clock: from `from`, `ms` long. */
  const run = (from: number, ms: number) => ({ from, to: from + ms });
  const first = run(limits.rideMs, inside);

  it('is this run\'s alone with no record, or when the run rides every pair the record held', () => {
    expect(gateTime(null, names, first)).toBe(inside);
    expect(gateTime({ runs: [run(0, past)], wallMs: past, pairs: all }, names, first)).toBe(inside);
    expect(gateTime({ runs: [run(0, past)], wallMs: past, pairs: [passed(names[0]!)] }, [names[0]!, names[1]!], first)).toBe(inside);
    expect(gateRuns(null, names, first)).toEqual([first]);
  });

  it('adds the time of a run that ended before this one began, when a pair of it is kept', () => {
    const before = run(0, limits.rideMs);
    expect(gateTime({ runs: [before], wallMs: limits.rideMs, pairs: all }, [names[0]!], first)).toBe(limits.rideMs + inside);
    expect(gateRuns({ runs: [before], pairs: all }, [names[0]!], first)).toEqual([before, first]);
    expect(gateTime({ pairs: all }, [names[0]!], first)).toBe(inside);
  });

  it('counts the clock once where runs lie side by side: the whole is as long as the clock was ridden', () => {
    // Four windows begun together, each a run of its own, laid into one record: the clock's span, not their sum.
    const beside = WINDOWS.map((_, n) => run(n, inside - n));
    expect(spansMs(beside)).toBe(inside);
    expect(gateTime({ runs: beside.slice(1), pairs: all }, [names[0]!], beside[0]!)).toBe(inside);
    // Half over each other: the part they share is counted once.
    expect(spansMs([run(0, inside), run(inside / 2, inside)])).toBe(inside + inside / 2);
    // Apart: each its own length, the clock between them not counted.
    expect(spansMs([run(0, limits.rideMs), run(past, limits.rideMs)])).toBe(limits.rideMs + limits.rideMs);
    expect(spansMs([])).toBe(0);
  });

  it('adds the time of a record made before the runs were kept, as that record said it', () => {
    // A record with wallMs and no runs: its time is added whole, laid on the clock right before this run.
    expect(gateTime({ wallMs: past, pairs: all }, [names[0]!], first)).toBe(past + inside);
    expect(gateRuns({ wallMs: past, pairs: all }, [names[0]!], first)).toEqual([{ from: first.from - past, to: first.from }, first]);
  });
});

describe('the pairs laid into a record', () => {
  it('keeps the record\'s pairs this run did not ride, takes this run\'s, in the gate\'s own order', () => {
    const mine = [{ ...passed(names[1]!), pass: false }, passed(names[names.length - 1]!)];
    const laid = layPairs(all.slice(0, 2), mine, names);
    expect(laid.map((p) => p.pair)).toEqual([names[0], names[1], names[names.length - 1]]);
    expect(laid[1]).toBe(mine[0]);
    expect(layPairs(null, mine, names)).toEqual(mine);
  });

  it('is laid by one run at a time: the record is read anew inside the hold, so a run beside it loses nothing', () => {
    const dir = join(import.meta.dirname, '..', '..', 'out', 'work', 'tests', 'capture', 'playproof-time');
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const file = join(dir, 'record.json');
    const hold = `${file}.hold`;
    expect(withHold(file, () => existsSync(hold))).toBe(true);
    expect(existsSync(hold)).toBe(false);
    // The hold is let go when the work throws.
    expect(() => withHold(file, () => { throw new Error('the work\'s own fault'); })).toThrow(/own fault/);
    expect(existsSync(hold)).toBe(false);
    // A hold another run keeps and never lets go is waited for, then named with what removes it.
    mkdirSync(hold);
    expect(() => withHold(file, () => true, 1)).toThrow(hold);
    rmSync(dir, { recursive: true, force: true });
  });
});

describe('the gate\'s word on a record', () => {
  it('is PASS when every pair passed in time and the site stood', () => {
    expect(gateVerdict({ names, pairs: all, moved: false, wallMs: inside })).toEqual({ pass: true, word: 'PASS', missing: [], notPassed: [], pastTime: [], again: [] });
  });

  it('is FAIL when a pair did not pass, is missing, or the site moved, all in time', () => {
    const one = gateVerdict({ names, pairs: all.map((p, n) => (n === 0 ? { ...p, pass: false } : p)), moved: false, wallMs: inside });
    expect(one).toMatchObject({ pass: false, word: 'FAIL', notPassed: [names[0]], pastTime: [], again: [] });
    const lacks = gateVerdict({ names, pairs: all.slice(1), moved: false, wallMs: inside });
    expect(lacks).toMatchObject({ pass: false, word: 'FAIL', missing: [names[0]], again: [] });
    expect(gateVerdict({ names, pairs: all, moved: true, wallMs: inside })).toMatchObject({ pass: false, word: 'FAIL' });
  });

  it('is NOT GREEN, never FAIL, when a ride was stopped at its time, and names the pair to ride again', () => {
    const last = names[names.length - 1]!;
    const v = gateVerdict({ names, pairs: all.map((p) => (p.pair === last ? { pair: last, pass: false, pastTime: true } : p)), moved: false, wallMs: inside });
    expect(v).toMatchObject({ pass: false, word: 'NOT GREEN', notPassed: [last], again: [last] });
    expect(v.pastTime).toHaveLength(1);
    expect(v.pastTime[0]).toContain(`${GATE_TIME.rideMin} min`);
    expect(v.pastTime[0]).toContain(last);
  });

  it('is NOT GREEN when no pair was begun past the whole\'s time, with the pairs left in the gate\'s own order', () => {
    const v = gateVerdict({ names, pairs: all.slice(0, 2), moved: false, wallMs: past, stoppedAt: past });
    expect(v).toMatchObject({ pass: false, word: 'NOT GREEN', missing: names.slice(2), notPassed: [], again: names.slice(2) });
    expect(v.pastTime[0]).toContain(`${GATE_TIME.wholeMin} min`);
  });

  it('is NOT GREEN when the whole took longer than its time though every pair passed: the whole is owed again', () => {
    const v = gateVerdict({ names, pairs: all, moved: false, wallMs: past });
    expect(v).toMatchObject({ pass: false, word: 'NOT GREEN', missing: [], notPassed: [], again: [] });
    expect(gateVerdict({ names, pairs: all, moved: false, wallMs: limits.wholeMs }).word).toBe('PASS');
  });

  it('stays NOT GREEN, not FAIL, when a pair failed beside a ride past its time', () => {
    const pairs = all.map((p, n) => (n === 0 ? { ...p, pass: false } : n === 1 ? { ...p, pass: false, pastTime: true } : p));
    expect(gateVerdict({ names, pairs, moved: false, wallMs: inside })).toMatchObject({ word: 'NOT GREEN', notPassed: [names[0], names[1]], again: [names[1]] });
  });

  it('reads other limits when they are given', () => {
    const small = gateLimits({ wholeMin: 2, rideMin: 1 });
    expect(gateVerdict({ names, pairs: all, moved: false, wallMs: small.wholeMs + 1, limits: small }).word).toBe('NOT GREEN');
    expect(gateVerdict({ names, pairs: all, moved: false, wallMs: small.wholeMs, limits: small }).word).toBe('PASS');
  });
});
