// THE TWO LOOKS OF A LORD'S MARKS (src/sim/boss/lords/beats.ts, sayMarks), held after a sweep of the file
// (Dec 11, 2026, 12:46 AM MT; the lead's order ld9: "in a scratch copy change one rule line at a time, see whether a
// test goes red, and write tests for the changes that stood"). Thirty-four lines of the file were changed
// one at a time; under five of them the whole of tests/sim/boss/lords stayed green. Four change what the
// file says, and each is held here by a clause, named by the words of the file's head, that goes red under
// it. The fifth changes nothing that can be read (a mark that stood in its tell and is not in its tell now
// is live: one that is gone was stepped over two lines before), so no clause is made of it.
// The marks are the test's own, laid by hand as the frame's two lists would hold them; the whole fights of
// tests/sim/boss/lords/beats.test.ts did not come to these four cases. No number of the game is typed.
import { describe, expect, it } from 'vitest';
import type { Ctx, DataId, Hazard, SimEvent, State } from '../../../../src/sim/contract/index';
import { sayMarks } from '../../../../src/sim/boss/lords/beats';
import type { StoodMark } from '../../../../src/sim/boss/lords/beats';

/** The lord of the test and a card's name: words of the test. */
const BODY = { id: 1, body: 'lord-of-the-test' as DataId };
const ATTACK = 'A card of the test';
/** The number of a cast, and the ids of its marks. */
const CAST = 7;
const FIRST = 11;
const SECOND = 12;

/** What two looks say, on a field that holds the hazards given. */
function said(hazards: Partial<Hazard>[], was: StoodMark[], now: StoodMark[]): SimEvent[] {
  const events: SimEvent[] = [];
  const ctx = { emit: (e: SimEvent) => events.push(e) } as unknown as Ctx;
  sayMarks({ hazards } as unknown as State, ctx, BODY, was, now, false);
  return events;
}

const mark = (id: number, phase: StoodMark['phase'], more: Partial<StoodMark> = {}): StoodMark => ({ id, attack: ATTACK, phase, preview: false, ...more });
const ends = (events: SimEvent[]): boolean[] => events.flatMap((e) => (e.type === 'hazardEnded' ? [e.hit] : []));
const beats = (events: SimEvent[]): string[] => events.flatMap((e) => (e.type === 'attackBeat' ? [e.beat] : []));

/** A hazard of the field as the two looks read it: its id, how it stands, a round shape at the middle. */
const hazard = (id: number, phase: Hazard['phase']): Partial<Hazard> => ({ id, phase, attack: ATTACK, class: 'Hit', shape: { kind: 'circle', x: 0, y: 0, r: 1 } });

describe('one hit a cast: "Where a mark of the cast is seen to its strike\'s end with the hit landed ... that mark says the cast\'s one hit at its end and its fellows end as not hit"', () => {
  it('a fellow found gone at the look that first finds the seen mark landed ends as not hit: the seen mark, standing yet, has the hit to say', () => {
    const was = [mark(FIRST, 'gone', { cast: CAST }), mark(SECOND, 'live', { cast: CAST, landed: false })];
    const now = [mark(SECOND, 'live', { cast: CAST, landed: true })];
    expect(ends(said([hazard(SECOND, 'live')], was, now))).toEqual([false]);
  });

  it('a fellow and the seen mark that end at one look: the fellow, first in the lists, ends as not hit and the seen mark says the hit', () => {
    const was = [mark(FIRST, 'gone', { cast: CAST }), mark(SECOND, 'live', { cast: CAST, landed: true })];
    expect(ends(said([], was, []))).toEqual([false, true]);
  });

  it('with no mark of the cast seen landed, the first of two fellows found gone says the hit and the second none', () => {
    const was = [mark(FIRST, 'gone', { cast: CAST }), mark(SECOND, 'gone', { cast: CAST })];
    expect(ends(said([], was, []))).toEqual([true, false]);
  });
});

describe('a mark that says no beat', () => {
  it('"a mark a card lays and takes back on the same tick ... says nothing": a mark first seen when it is spent already says no beat', () => {
    const events = said([hazard(FIRST, 'spent')], [], [mark(FIRST, 'gone')]);
    expect(beats(events)).toEqual([]);
    expect(events).toEqual([]);
  });

  it('"a mark that stood as a preview and stands in its tell with the key cleared: its \'tell\'": the key cleared on a mark that is live says no tell', () => {
    const was = [mark(FIRST, 'live', { preview: true })];
    const now = [mark(FIRST, 'live', { preview: false })];
    expect(said([hazard(FIRST, 'live')], was, now)).toEqual([]);
  });

  it('the control: the key cleared on a mark in its tell says its tell, once', () => {
    const was = [mark(FIRST, 'tell', { preview: true })];
    const now = [mark(FIRST, 'tell', { preview: false })];
    expect(beats(said([hazard(FIRST, 'tell')], was, now))).toEqual(['tell']);
  });
});
