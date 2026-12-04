// The play proof's own time under --gate (tools/playproof.mjs, GATE_TIME; the lead's ruling of Dec 3, 2026,
// 5:58 PM MT): a ride stopped at its time, no pair begun past the whole's, and the gate's word NOT GREEN with
// the pairs to ride again, never FAIL. Every time of a test is made from the limits the tool itself names.
import { describe, expect, it } from 'vitest';
import { GATE_TIME, PastTime, gateLimits, gatePairs, gateTime, gateVerdict, withinTime } from '../../tools/playproof.mjs';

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
  it('is this run\'s alone with no record, or when the run rides every pair the record held', () => {
    expect(gateTime(null, names, inside)).toBe(inside);
    expect(gateTime({ wallMs: past, pairs: all }, names, inside)).toBe(inside);
    expect(gateTime({ wallMs: past, pairs: [passed(names[0]!)] }, [names[0]!, names[1]!], inside)).toBe(inside);
  });

  it('adds the record\'s time when a pair of it is kept', () => {
    expect(gateTime({ wallMs: past, pairs: all }, [names[0]!], inside)).toBe(past + inside);
    expect(gateTime({ pairs: all }, [names[0]!], inside)).toBe(inside);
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
