// THE CHEST'S SHOW AS A SCHEDULE (kit/addenda/030, rules 2 to 11; the lead's order of Dec 5, 2026, 11:10 AM MT,
// RED FIRST): the lengths in steps of a chest of each count against the rows of the sounds; a change ready
// shows no lock before the choice; Not now gives moments 3 and 4, the peak and the summary; Skip, Quick Chests
// and Reduce Motion each give their calm form; no schedule holds more than three flashes of a light in any one
// second with Flashing on.
//
// TWO ROADS TO A ROW. The schedule finds a row by its sender's words (the trigger and the key of the pairing).
// The test finds the same row by the name the plan's sound list gives it (the column `name` of
// src/data/sound.json) and holds the two to one length. No cue id and no length is typed; the counts are those
// of `chest_odds`; seconds become steps by the contract's `ticksOf`, as `revealStep` of src/app/core.ts turns
// its own. The fade of the calm frame and the most flashes in a second are the data's two settings of the
// addendum, read by name on both roads: nothing is handed in (the lead's word of Dec 5, 2026, 2:29 PM MT).
import { describe, expect, it, vi } from 'vitest';
import { chestShow, momentAt, worstSecond } from '../../../src/app/chest-show/index';
import type { Ask, Cue, Moment, Show, ShowData } from '../../../src/app/chest-show/index';
import { showData } from '../../../src/app/chest-show/data';
import { settingNumber, settings, soundCues, soundEndLines } from '../../../src/data/index';
import { stepHz, stepSeconds, ticksOf } from '../../../src/sim/contract/index';
import { READS_SHOW_DATA_MS } from './patience';

vi.setConfig({ testTimeout: READS_SHOW_DATA_MS });

const DATA = showData();
/** The two settings of kit/addenda/030, by name: the fade of the calm frame and the most flashes of a light in one second. */
const FADE_S = settingNumber('chest_reduce_motion_fade_s');
const FLASHES_MOST = settingNumber('chest_flashes_most_per_s');
/** The counts of places a chest may hold, rising: the counts of `chest_odds`. */
const COUNTS = Object.keys(settings['chest_odds'].value as Record<string, number>).map(Number).sort((a, b) => a - b);
const LEAST = COUNTS[0]!;
const MOST = COUNTS[COUNTS.length - 1]!;

/** The rows by the names of the plan's sound list. */
const ROW = {
  lands: 'Chest moment 1: the chest lands',
  lid: 'Chest moment 2: the lid bursts open',
  rise: 'Chest moment 3: pillar of light, coins and items rise',
  lock: 'Chest moment 4: an item locks in',
  goldRuns: 'Gold counts up',
  goldEnd: 'A gold count ends on its total',
  /** The peaks that have a row of their own, in the order of the counts above the least. */
  peaks: ['Chest peak, three items: golden burst', 'Chest peak, five items: jackpot'],
} as const;

/** The length in seconds of the one row of that name. */
function rowS(name: string): number {
  const rows = Object.values(soundCues).filter((row) => row['name'] === name);
  if (rows.length !== 1) throw new Error(`The sound list holds ${rows.length} rows named ${name}`);
  return rows[0]!['length_s'] as number;
}
/** The row of a count's peak: the count's end for the least (rule 2: "of one, R018"), its own row for the others. */
const peakRow = (count: number): string => (count === LEAST ? ROW.goldEnd : ROW.peaks[COUNTS.indexOf(count) - 1]!);

/** The sender's words of the cues (kit/addenda/030, rule 4). */
const show = (key: string): Cue => ({ trigger: 'app.chestShow', key });
const LID = show('lid');
const RISE = show('rise');
const LOCK = show('lock');
const SUMMARY = show('summary');
const READY = show('ready');
const SKIP = show('skip');
/** A count cut with no Skip and no end of its own (the sound's builder's line of Dec 5, 2026, 1:57 PM MT). */
const CUT = show('cut');
const PEAKS = [show('peakThree'), show('peakFive')];
const RUN: Cue = { trigger: 'app.goldCount', key: 'run' };
const END: Cue = { trigger: 'app.goldCount', key: 'end' };
const peakCues = (count: number): Cue[] => (count === LEAST ? [END] : [END, PEAKS[COUNTS.indexOf(count) - 1]!]);

const PLAIN: Omit<Ask, 'places'> = { ready: false, chosen: 'none', quickChests: false, reduceMotion: false, reduceMotionAt: null, flashing: true, skipAt: null };
const plain = (places: number, over: Partial<Ask> = {}): Show => chestShow({ ...PLAIN, places, ...over }, DATA);
const names = (s: Show): string[] => s.moments.map((m) => m.name);
const sent = (s: Show): Cue[] => s.moments.flatMap((m) => m.cues);
const sum = (ns: number[]): number => ns.reduce((a, b) => a + b, 0);
/** The steps of a plain chest of that count by the rows: moments 1 to 3, a lock for each place, the peak. */
const rowSteps = (count: number): number[] => [
  ticksOf(rowS(ROW.lands)), ticksOf(rowS(ROW.lid)), ticksOf(rowS(ROW.rise)),
  ...Array.from({ length: count }, () => ticksOf(rowS(ROW.lock))), ticksOf(rowS(peakRow(count))),
];
const momentNames = (count: number): string[] => ['lands', 'lid', 'rise', ...Array.from({ length: count }, () => 'lock'), 'peak'];
/** Every moment begins on the step after the one before it ends, the first on step 0. */
function inARow(moments: Moment[]): void {
  expect(moments.length).toBeGreaterThan(0);
  let next = 0;
  for (const m of moments) { expect(m.first).toBe(next); expect(m.steps).toBeGreaterThan(0); next = m.first + m.steps; }
}

describe('the lengths of a plain chest, against the rows of the sounds (rules 2 to 5)', () => {
  it('the data names the counts of a chest and a row for each moment', () => {
    expect(COUNTS.length).toBe(ROW.peaks.length + 1);
    expect(DATA.counts).toEqual(COUNTS);
    for (const name of [ROW.lands, ROW.lid, ROW.rise, ROW.lock, ROW.goldEnd, ...ROW.peaks]) expect(rowS(name)).toBeGreaterThan(0);
  });

  it('the fade of the calm frame and the most flashes in a second are the data\'s two settings, read by name: nothing is handed in', () => {
    expect(showData.length).toBe(0);
    expect(DATA.fadeS).toBe(FADE_S);
    expect(DATA.flashesMost).toBe(FLASHES_MOST);
    expect(FADE_S).toBeGreaterThan(0);
    expect(Number.isInteger(FLASHES_MOST) && FLASHES_MOST > 0).toBe(true);
    expect(DATA.inputDelayS).toBe(settingNumber('card_input_delay_s'));
  });

  for (const count of COUNTS) {
    it(`a chest of ${count}: moments 1 to 4 and the peak, each as long as its row`, () => {
      const s = plain(count);
      expect(names(s)).toEqual(momentNames(count));
      expect(s.moments.map((m) => m.steps)).toEqual(rowSteps(count));
      inARow(s.moments);
      expect(s.steps).toBe(sum(rowSteps(count)));
      // Moment 4 lasts the count of places times the lock's row, the places in their order.
      const locks = s.moments.filter((m) => m.name === 'lock');
      expect(locks.map((m) => m.place)).toEqual(Array.from({ length: count }, (_, i) => i));
      expect(sum(locks.map((m) => m.steps))).toBe(count * ticksOf(rowS(ROW.lock)));
      expect(s.moments.filter((m) => m.name !== 'lock').every((m) => m.place === null)).toBe(true);
    });

    it(`a chest of ${count}: each cue on its moment's first step, and the gold counts through moment 4`, () => {
      const s = plain(count);
      const [lands, lid, rise] = s.moments;
      const locks = s.moments.filter((m) => m.name === 'lock');
      const peak = s.moments[s.moments.length - 1]!;
      // The rules send the landing's sound by `chestOpened`: the app sends nothing on it.
      expect(lands!.cues).toEqual([]);
      expect(lands!.sound).toEqual({ trigger: 'chestOpened', key: '' });
      expect(lid!.cues).toEqual([LID]);
      expect(rise!.cues).toEqual([RISE]);
      expect(locks.map((m) => m.cues)).toEqual(locks.map((_, i) => (i === 0 ? [LOCK, RUN] : [LOCK])));
      expect(peak.cues).toEqual(peakCues(count));
      expect(s.gold).toEqual({ first: locks[0]!.first, whole: peak.first });
      expect(s.moments.map((m) => m.gold)).toEqual(s.moments.map((m) => (m.name === 'lock' ? 'runs' : m.name === 'peak' ? 'stops' : 'none')));
      // It ends by itself: the app's skip to the rules, whose guard arms the summary; no Skip is sounded.
      expect(s.cut).toBeNull();
      expect(s.then).toEqual({ by: 'skip', shows: 'summary', cues: [SUMMARY], arm: null });
    });
  }

  it('every moment reads its length from the row of its sound, by the sender\'s words', () => {
    expect(plain(MOST).moments.length).toBeGreaterThan(0);
    for (const m of plain(MOST).moments) expect(m.steps).toBe(ticksOf(DATA.lengthS(m.sound!)));
    expect(DATA.loops(RUN)).toBe(true);
    for (const cue of [LID, RISE, LOCK, END, ...PEAKS, SUMMARY, READY, SKIP]) expect(DATA.loops(cue)).toBe(false);
  });

  it('when a row\'s length changes, the show follows it', () => {
    /** The test's own: each row made so many times as long. */
    const TIMES = 2;
    const longer: ShowData = { ...DATA, lengthS: (cue) => DATA.lengthS(cue) * TIMES };
    for (const count of COUNTS) {
      const s = chestShow({ ...PLAIN, places: count }, longer);
      expect(s.moments.map((m) => m.steps)).toEqual(plain(count).moments.map((m) => ticksOf(DATA.lengthS(m.sound!) * TIMES)));
      inARow(s.moments);
    }
  });

  it('a count the data does not name is no chest', () => {
    expect(() => plain(MOST + LEAST)).toThrow();
    expect(() => plain(LEAST - LEAST)).toThrow();
  });
});

describe('a chest with a change ready (rule 6)', () => {
  for (const count of COUNTS) {
    it(`a chest of ${count}: moments 1 and 2, no stream, no lock and no peak before the choice`, () => {
      const s = plain(count, { ready: true });
      expect(names(s)).toEqual(['lands', 'lid']);
      expect(s.moments.map((m) => m.steps)).toEqual([ticksOf(rowS(ROW.lands)), ticksOf(rowS(ROW.lid))]);
      inARow(s.moments);
      expect(sent(s)).toEqual([LID]);
      // No item is drawn until the choice is made: no gold figure, no light of a lock or of a peak.
      expect(s.gold).toEqual({ first: null, whole: null });
      expect(s.moments.every((m) => m.gold === 'none')).toBe(true);
      expect(s.flashes).toEqual([]);
      expect(s.rays).toBe(false);
      expect(s.then).toEqual({ by: 'skip', shows: 'choice', cues: [READY], arm: null });
    });

    it(`a chest of ${count}, Not now: moments 3 and 4, the peak and the summary, the app's alone`, () => {
      const s = plain(count, { ready: true, chosen: 'notNow' });
      const whole = plain(count);
      const after = whole.moments.filter((m) => m.name !== 'lands' && m.name !== 'lid');
      expect(names(s)).toEqual(momentNames(count).filter((n) => n !== 'lands' && n !== 'lid'));
      // The same moments as a plain chest's from moment 3, counted from the step of the choice.
      expect(s.moments).toEqual(after.map((m) => ({ ...m, first: m.first - after[0]!.first })));
      inARow(s.moments);
      expect(s.steps).toBe(sum(after.map((m) => m.steps)));
      expect(s.gold).toEqual({ first: whole.gold.first! - after[0]!.first, whole: whole.gold.whole! - after[0]!.first });
      expect(s.flashes).toEqual(whole.flashes.map((f) => f - after[0]!.first));
      // It stands over the rules' summary: the app ends it by itself and arms the buttons by its own count.
      expect(s.cut).toBeNull();
      expect(s.then).toEqual({ by: 'own', shows: 'summary', cues: [SUMMARY], arm: ticksOf(settingNumber('card_input_delay_s')) });
    });

    it(`a chest of ${count}, a change picked: its reveal as built, with no stream, no lock and no peak`, () => {
      const s = plain(count, { ready: true, chosen: 'change' });
      expect(s.moments).toEqual([]);
      expect(s.steps).toBe(0);
      expect(s.flashes).toEqual([]);
      expect(s.then.shows).toBe('reveal');
      expect(s.then.by).toBe('none');
      expect(s.then.cues).toEqual([]);
    });
  }

  it('a choice made where no change was ready is no chest', () => {
    expect(() => plain(LEAST, { chosen: 'notNow' })).toThrow();
    expect(() => plain(LEAST, { chosen: 'change' })).toThrow();
  });
});

describe('Skip (rule 8)', () => {
  for (const count of COUNTS) {
    it(`a plain chest of ${count}, skipped on each of its steps: the summary, the gold whole at once, no count's end`, () => {
      const whole = plain(count);
      expect(whole.steps).toBeGreaterThan(0);
      for (let at = 1; at < whole.steps; at++) {
        const s = plain(count, { skipAt: at });
        // The moments begun before the Skip stand as they were; the one it falls in is cut on its step.
        const begun = whole.moments.filter((m) => m.first < at);
        expect(s.moments.slice(0, -1)).toEqual(begun.slice(0, -1));
        const last = s.moments[s.moments.length - 1]!;
        expect({ ...last, steps: begun[begun.length - 1]!.steps }).toEqual(begun[begun.length - 1]!);
        expect(last.first + last.steps).toBe(at);
        expect(s.steps).toBe(at);
        expect(s.cut!.at).toBe(at);
        expect(s.cut!.cues).toEqual([SKIP]);
        expect(s.gold.whole).toBe(Math.min(at, whole.gold.whole!));
        expect(s.gold.first).toBe(whole.gold.first! < at ? whole.gold.first : null);
        // A count cut by the Skip sounds no end (no R018); one that had stopped by itself has sounded it already.
        expect(sent(s).filter((c) => c.trigger === END.trigger && c.key === END.key).length).toBe(whole.gold.whole! < at ? 1 : 0);
        expect(s.flashes).toEqual(whole.flashes.filter((f) => f < at));
        expect(s.then).toEqual({ by: 'skip', shows: 'summary', cues: [SUMMARY], arm: null });
      }
    });
  }

  it('the sounds of the moments skipped fade: those begun and not over on the step of the Skip', () => {
    const whole = plain(MOST);
    const [lands, lid, rise] = whole.moments;
    const locks = whole.moments.filter((m) => m.name === 'lock');
    const peak = whole.moments[whole.moments.length - 1]!;
    expect(plain(MOST, { skipAt: lands!.first + 1 }).cut!.fades).toEqual([lands!.sound]);
    expect(plain(MOST, { skipAt: lid!.first + 1 }).cut!.fades).toEqual([LID]);
    expect(plain(MOST, { skipAt: rise!.first + 1 }).cut!.fades).toEqual([RISE]);
    // The count's loop sounds from the first lock until the count stops.
    expect(plain(MOST, { skipAt: locks[0]!.first + 1 }).cut!.fades).toEqual([LOCK, RUN]);
    expect(plain(MOST, { skipAt: locks[locks.length - 1]!.first + 1 }).cut!.fades).toEqual([RUN, LOCK]);
    expect(plain(MOST, { skipAt: peak.first + 1 }).cut!.fades).toEqual(peakCues(MOST));
  });

  it('a chest with a change ready, skipped: the choice; after Not now the Skip is the app\'s own', () => {
    const ready = plain(MOST, { ready: true });
    expect(ready.steps).toBeGreaterThan(0);
    for (let at = 1; at < ready.steps; at++) {
      const s = plain(MOST, { ready: true, skipAt: at });
      expect(s.steps).toBe(at);
      expect(s.cut!.cues).toEqual([SKIP]);
      expect(s.gold).toEqual({ first: null, whole: null });
      expect(s.then).toEqual({ by: 'skip', shows: 'choice', cues: [READY], arm: null });
    }
    const after = plain(MOST, { ready: true, chosen: 'notNow' });
    for (let at = 1; at < after.steps; at++) {
      const s = plain(MOST, { ready: true, chosen: 'notNow', skipAt: at });
      expect(s.steps).toBe(at);
      expect(s.cut!.cues).toEqual([SKIP]);
      expect(s.gold.whole).toBe(Math.min(at, after.gold.whole!));
      expect(s.then).toEqual({ by: 'own', shows: 'summary', cues: [SUMMARY], arm: ticksOf(settingNumber('card_input_delay_s')) });
    }
  });

  it('a Skip on a step the show no longer holds cuts nothing', () => {
    const whole = plain(MOST);
    expect(whole.steps).toBeGreaterThan(0);
    expect(plain(MOST, { skipAt: whole.steps })).toEqual(whole);
    expect(plain(MOST, { skipAt: whole.steps + whole.steps })).toEqual(whole);
  });
});

describe('Quick Chests (rule 9)', () => {
  for (const count of COUNTS) {
    it(`a chest of ${count}: no moving moment, no peak and no reveal`, () => {
      const quick = { quickChests: true };
      const s = plain(count, quick);
      expect(s.moments).toEqual([]);
      expect(s.steps).toBe(0);
      expect(s.flashes).toEqual([]);
      expect(s.rays).toBe(false);
      // The rules stand at the summary already: nothing is sent to them. The gold stands whole.
      expect(s.gold).toEqual({ first: null, whole: 0 });
      expect(s.cut).toEqual({ at: 0, cues: [SKIP], fades: [] });
      expect(s.then).toEqual({ by: 'none', shows: 'summary', cues: [SUMMARY], arm: null });

      const ready = plain(count, { ...quick, ready: true });
      expect(ready.moments).toEqual([]);
      expect(ready.gold).toEqual({ first: null, whole: null });
      expect(ready.cut).toEqual({ at: 0, cues: [SKIP], fades: [] });
      expect(ready.then).toEqual({ by: 'none', shows: 'choice', cues: [READY], arm: null });

      // After the choice, either way: the summary at once, and no second Skip sounded.
      for (const chosen of ['notNow', 'change'] as const) {
        const after = plain(count, { ...quick, ready: true, chosen });
        expect(after.moments).toEqual([]);
        expect(after.cut).toBeNull();
        expect(after.gold).toEqual({ first: null, whole: 0 });
        expect(after.then).toEqual({ by: 'none', shows: 'summary', cues: [SUMMARY], arm: null });
      }
    });
  }

  it('Quick Chests stands before Reduce Motion: no calm frame either', () => {
    expect(plain(MOST, { quickChests: true, reduceMotion: true })).toEqual(plain(MOST, { quickChests: true }));
  });
});

describe('Reduce Motion (rule 10)', () => {
  const calm = { reduceMotion: true };
  const MOVING = [RISE, LOCK, RUN, END, ...PEAKS];
  const holds = (cues: Cue[], cue: Cue): boolean => cues.some((c) => c.trigger === cue.trigger && c.key === cue.key);

  for (const count of COUNTS) {
    it(`a chest of ${count}: the calm frame for the fade's length, then the next decision`, () => {
      const s = plain(count, calm);
      expect(s.moments).toEqual([{ name: 'calm', place: null, first: 0, steps: ticksOf(FADE_S), sound: null, cues: [LID], gold: 'stops' }]);
      expect(s.steps).toBe(ticksOf(FADE_S));
      for (const cue of MOVING) expect(holds([...sent(s), ...s.then.cues], cue)).toBe(false);
      expect(s.gold).toEqual({ first: null, whole: 0 });
      expect(s.flashes).toEqual([]);
      expect(s.rays).toBe(false);
      expect(s.cut).toBeNull();
      expect(s.then).toEqual({ by: 'skip', shows: 'summary', cues: [SUMMARY], arm: null });

      const ready = plain(count, { ...calm, ready: true });
      expect(ready.moments).toEqual(s.moments.map((m) => ({ ...m, gold: 'none' })));
      expect(ready.gold).toEqual({ first: null, whole: null });
      expect(ready.then).toEqual({ by: 'skip', shows: 'choice', cues: [READY], arm: null });
    });

    it(`a chest of ${count}, Not now: the summary at once`, () => {
      const s = plain(count, { ...calm, ready: true, chosen: 'notNow' });
      expect(s.moments).toEqual([]);
      expect(s.steps).toBe(0);
      expect(s.gold).toEqual({ first: null, whole: 0 });
      expect(s.flashes).toEqual([]);
      expect(s.cut).toBeNull();
      expect(s.then).toEqual({ by: 'own', shows: 'summary', cues: [SUMMARY], arm: ticksOf(settingNumber('card_input_delay_s')) });
    });
  }

  it('the fade follows its setting', () => {
    const TIMES = 2;
    const s = chestShow({ ...PLAIN, places: LEAST, reduceMotion: true }, { ...DATA, fadeS: FADE_S * TIMES });
    expect(s.moments[0]!.steps).toBe(ticksOf(FADE_S * TIMES));
  });
});

describe('Reduce Motion turned on in mid show (rules 10 and 11)', () => {
  for (const count of COUNTS) {
    it(`a plain chest of ${count}, on each of its steps: the moving part ends there and the calm frame fades into the summary`, () => {
      const whole = plain(count);
      const lid = whole.moments.find((m) => m.name === 'lid')!;
      expect(whole.steps).toBeGreaterThan(0);
      for (let at = 1; at < whole.steps; at++) {
        const s = plain(count, { reduceMotion: true, reduceMotionAt: at });
        const begun = whole.moments.filter((m) => m.first < at);
        const moving = s.moments.slice(0, -1);
        expect(moving.slice(0, -1)).toEqual(begun.slice(0, -1));
        expect({ ...moving[moving.length - 1]!, steps: begun[begun.length - 1]!.steps }).toEqual(begun[begun.length - 1]!);
        // The frame's sound is the lid's: sent with the frame where the lid's moment had not sent it yet.
        expect(s.moments[s.moments.length - 1]).toEqual({ name: 'calm', place: null, first: at, steps: ticksOf(FADE_S), sound: null, cues: lid.first < at ? [] : [LID], gold: 'stops' });
        inARow(s.moments);
        expect(s.steps).toBe(at + ticksOf(FADE_S));
        expect(sent(s).filter((c) => c.key === LID.key).length).toBe(1);
        // No Skip is sounded; the sounds of the moving part fade as at a Skip; the gold stands whole. A count that
        // ran is cut there by its own word, the third end of its loop; where none ran nothing is sent.
        const ran = whole.gold.first! < at && at <= whole.gold.whole!;
        expect(s.cut).toEqual({ at, cues: ran ? [CUT] : [], fades: plain(count, { skipAt: at }).cut!.fades });
        expect(s.gold).toEqual(plain(count, { skipAt: at }).gold);
        expect(s.flashes).toEqual(whole.flashes.filter((f) => f < at));
        expect(s.then).toEqual({ by: 'skip', shows: 'summary', cues: [SUMMARY], arm: null });
      }
    });

    it(`a chest of ${count} with a change ready, and after Not now`, () => {
      const ready = plain(count, { ready: true });
      expect(ready.steps).toBeGreaterThan(0);
      for (let at = 1; at < ready.steps; at++) {
        const s = plain(count, { ready: true, reduceMotion: true, reduceMotionAt: at });
        expect(s.moments[s.moments.length - 1]!.name).toBe('calm');
        expect(s.moments[s.moments.length - 1]!.gold).toBe('none');
        expect(s.steps).toBe(at + ticksOf(FADE_S));
        expect(s.gold).toEqual({ first: null, whole: null });
        expect(s.then).toEqual({ by: 'skip', shows: 'choice', cues: [READY], arm: null });
      }
      // After Not now the summary stands at once: no frame.
      const after = plain(count, { ready: true, chosen: 'notNow' });
      for (let at = 1; at < after.steps; at++) {
        const s = plain(count, { ready: true, chosen: 'notNow', reduceMotion: true, reduceMotionAt: at });
        expect(names(s).includes('calm')).toBe(false);
        expect(s.steps).toBe(at);
        // A count that ran is cut by its own word; where none ran nothing is sent.
        expect(s.cut!.cues).toEqual(after.gold.first! < at && at <= after.gold.whole! ? [CUT] : []);
        expect(s.gold.whole).toBe(Math.min(at, after.gold.whole!));
        expect(s.then).toEqual({ by: 'own', shows: 'summary', cues: [SUMMARY], arm: ticksOf(settingNumber('card_input_delay_s')) });
      }
    });
  }

  it('turned on as the part begins, or on a step the show no longer holds', () => {
    const calm = plain(MOST, { reduceMotion: true });
    expect(calm.steps).toBeGreaterThan(0);
    expect(plain(MOST, { reduceMotion: true, reduceMotionAt: 0 })).toEqual(calm);
    const whole = plain(MOST);
    expect(plain(MOST, { reduceMotion: true, reduceMotionAt: whole.steps })).toEqual(whole);
    // Where Reduce Motion is off, the step is not read.
    expect(plain(MOST, { reduceMotionAt: whole.moments[1]!.first })).toEqual(whole);
  });

  it('the calm frame has no Skip: a press on it cuts nothing, and a Skip before it ends the show as a Skip does', () => {
    const calm = plain(MOST, { reduceMotion: true });
    for (let at = 0; at < calm.steps; at++) expect(plain(MOST, { reduceMotion: true, skipAt: at })).toEqual(calm);
    const whole = plain(MOST);
    const lid = whole.moments[1]!;
    expect(plain(MOST, { reduceMotion: true, reduceMotionAt: lid.first + 1, skipAt: lid.first })).toEqual(plain(MOST, { skipAt: lid.first }));
    const cut = plain(MOST, { reduceMotion: true, reduceMotionAt: lid.first });
    expect(plain(MOST, { reduceMotion: true, reduceMotionAt: lid.first, skipAt: lid.first + 1 })).toEqual(cut);
  });
});

describe('what stands at a step', () => {
  it('each step of the show is held by one moment, and none after its last', () => {
    for (const s of [plain(MOST), plain(LEAST, { ready: true }), plain(MOST, { ready: true, chosen: 'notNow' }), plain(MOST, { reduceMotion: true })]) {
      expect(s.steps).toBeGreaterThan(0);
      for (const m of s.moments) for (const step of [m.first, m.first + m.steps - 1]) expect(momentAt(s, step)).toBe(m);
      expect(momentAt(s, s.steps)).toBeNull();
    }
    expect(momentAt(plain(MOST, { quickChests: true }), 0)).toBeNull();
  });
});

describe('Flashing (rule 11)', () => {
  /**
   * HOW A FLASH IS COUNTED (the rule's own words now): a flash is a step of `Show.flashes`, a step on which a
   * light of the show rises: a lock's flash and a beat of the strobe are each one. The named number is
   * `worstSecond`: the most of those steps in any run of one second of steps (`sim_step_hz` of them), the
   * first step counted and the step one second later not.
   */
  const byHand = (flashes: number[]): number => Math.max(0, ...flashes.map((from) => flashes.filter((f) => f >= from && f < from + stepHz()).length));
  /** The steps the lights rise on, by the rule: each lock's first step; on a peak above the least, its first step and one more each lock's length after it while the peak lasts. */
  function lights(s: Show, count: number, data: ShowData = DATA): number[] {
    const locks = s.moments.filter((m) => m.name === 'lock').map((m) => m.first);
    const peak = s.moments.find((m) => m.name === 'peak');
    if (peak === undefined || count === LEAST) return locks;
    const beats: number[] = [];
    for (let at = peak.first; at < peak.first + peak.steps; at += ticksOf(data.lengthS(LOCK))) beats.push(at);
    return [...locks, ...beats];
  }

  for (const count of COUNTS) {
    it(`a chest of ${count}, Flashing on: a flash at each lock, the strobe's beats on a peak above the least, no second over the most`, () => {
      for (const ask of [{}, { ready: true, chosen: 'notNow' as const }]) {
        const s = plain(count, ask);
        expect(s.flashes).toEqual(lights(s, count));
        expect(s.flashes.length).toBeGreaterThanOrEqual(count);
        const peak = s.moments[s.moments.length - 1]!;
        // A chest of the least keeps its single column and no beat; the others beat from the peak's first step.
        expect(s.flashes.includes(peak.first)).toBe(count !== LEAST);
        expect(s.flashes.filter((f) => f >= peak.first).length).toBe(count === LEAST ? 0 : Math.ceil(peak.steps / ticksOf(rowS(ROW.lock))));
        expect(worstSecond(s)).toBe(byHand(s.flashes));
        expect(worstSecond(s)).toBeLessThanOrEqual(FLASHES_MOST);
        // By the rows as they read today the measure leaves no flash out.
        expect(s.leftOut).toBe(0);
        // The wheel of rays stands on the peak of the greatest count alone.
        expect(s.rays).toBe(count === MOST);
      }
    });

    it(`a chest of ${count}, Flashing reduced or off: no strobe, no wheel of rays and no flash at a lock`, () => {
      for (const ask of [{}, { ready: true, chosen: 'notNow' as const }]) {
        const s = plain(count, { ...ask, flashing: false });
        expect(s.flashes).toEqual([]);
        expect(worstSecond(s)).toBe(0);
        expect(s.leftOut).toBe(0);
        expect(s.rays).toBe(false);
        // Nothing else of the show moves by it: the moments are the same and only the lights differ.
        expect({ ...s, flashes: [], rays: false }).toEqual({ ...plain(count, ask), flashes: [], rays: false });
      }
    });
  }

  it('rows that would flash faster than the measure allows: the flash that would be one too many is left out, and the schedule says how many', () => {
    // The test's own rows: a lock one step long, so the locks and the beats fall on steps in a row.
    const fast: ShowData = { ...DATA, lengthS: (cue) => (cue.key === LOCK.key ? stepSeconds() : DATA.lengthS(cue)) };
    expect(MOST).toBeGreaterThan(FLASHES_MOST);
    for (const ask of [{}, { ready: true, chosen: 'notNow' as const }]) {
      const s = chestShow({ ...PLAIN, places: MOST, ...ask }, fast);
      const all = lights(s, MOST, fast);
      expect(byHand(all)).toBeGreaterThan(FLASHES_MOST);
      expect(worstSecond(s)).toBe(FLASHES_MOST);
      // The first of them stand; each one left out would have made a second hold one too many.
      expect(s.flashes.slice(0, FLASHES_MOST)).toEqual(all.slice(0, FLASHES_MOST));
      for (const f of s.flashes) expect(all.includes(f)).toBe(true);
      // A flash left out is never silent (the lead's word of Dec 5, 2026, 11:29 AM MT): the schedule counts them.
      expect(s.leftOut).toBe(all.length - s.flashes.length);
      expect(s.leftOut).toBeGreaterThan(0);
      // Cut short, it counts those of the steps it still holds.
      for (const at of [s.flashes[FLASHES_MOST]!, s.steps - 1]) {
        const cut = chestShow({ ...PLAIN, places: MOST, ...ask, skipAt: at }, fast);
        expect(cut.leftOut).toBe(all.filter((f) => f < at).length - cut.flashes.length);
      }
      // Where Flashing is not on, no light flashes and none is left out by the measure.
      expect(chestShow({ ...PLAIN, places: MOST, ...ask, flashing: false }, fast).leftOut).toBe(0);
      for (const out of all.filter((f) => !s.flashes.includes(f))) {
        expect(byHand([...s.flashes.filter((f) => f < out), out])).toBeGreaterThan(FLASHES_MOST);
      }
    }
    // And the most is the data's: with one less, one less.
    const fewer = chestShow({ ...PLAIN, places: MOST }, { ...fast, flashesMost: FLASHES_MOST - 1 });
    expect(worstSecond(fewer)).toBe(FLASHES_MOST - 1);
  });

  it('every schedule there is, with Flashing on: none holds more than the most in any one second, and none leaves a flash out by today\'s rows', () => {
    let read = 0;
    let worst = 0;
    for (const places of COUNTS) for (const ready of [false, true]) for (const chosen of ['none', 'change', 'notNow'] as const) {
      if (!ready && chosen !== 'none') continue;
      for (const quickChests of [false, true]) {
        const ask: Ask = { places, ready, chosen, quickChests, reduceMotion: false, reduceMotionAt: null, flashing: true, skipAt: null };
        const whole = chestShow(ask, DATA);
        const forms = [whole, chestShow({ ...ask, reduceMotion: true }, DATA)];
        for (let at = 1; at < whole.steps; at++) forms.push(chestShow({ ...ask, skipAt: at }, DATA), chestShow({ ...ask, reduceMotion: true, reduceMotionAt: at }, DATA));
        for (const s of forms) {
          expect(worstSecond(s)).toBeLessThanOrEqual(FLASHES_MOST);
          expect(worstSecond(s)).toBe(byHand(s.flashes));
          // THE NUMBER HELD AT 0 (the lead's word of 11:29 AM MT): a row's length changed later so that the measure
          // leaves a flash out turns this red, and a person decides, not the code.
          expect(s.leftOut).toBe(0);
          worst = Math.max(worst, worstSecond(s));
          read += 1;
        }
      }
    }
    expect(read).toBeGreaterThan(COUNTS.length);
    // The worst second of them all is a moving chest's: its number is the whole show's of the greatest count.
    expect(worst).toBe(worstSecond(plain(MOST)));
    expect(worst).toBeGreaterThan(0);
  });
});

describe('Flashing turned on in mid show (rule 11; the lead\'s rulings of Dec 7, 2026, 6:36 PM and 7:14 PM MT)', () => {
  for (const count of COUNTS) {
    it(`a plain chest of ${count}, turned on at each of its steps: the lights that rise from that step on and none before it; no moment, cue, gold, ray or end moves`, () => {
      const whole = plain(count);
      expect(whole.flashes.length).toBeGreaterThan(0);
      for (let at = 0; at <= whole.steps; at++) {
        const s = plain(count, { flashingAt: at });
        expect(s.flashes, `turned on at step ${at}`).toEqual(whole.flashes.filter((f) => f >= at));
        expect({ ...s, flashes: whole.flashes }, `turned on at step ${at}`).toEqual(whole);
      }
    });

    it(`a plain chest of ${count}, turned on in mid show and then skipped, or calmed: the list is cut as the whole one is`, () => {
      const whole = plain(count);
      const lit = whole.flashes[0]!;
      const cut = whole.flashes[whole.flashes.length - 1]! + 1;
      for (const then of [{ skipAt: cut }, { reduceMotion: true, reduceMotionAt: cut }] as const) {
        expect(plain(count, { ...then, flashingAt: lit + 1 }).flashes).toEqual(plain(count, then).flashes.filter((f) => f > lit));
        expect(plain(count, then).flashes).toContain(lit);
      }
    });
  }

  it('with no step named, or null, the list is whole: Flashing stood so as the part began', () => {
    expect(plain(MOST, { flashingAt: null })).toEqual(plain(MOST));
    expect(PLAIN).not.toHaveProperty('flashingAt');
  });

  it('with Flashing not on the step is nothing: no flash and no rays', () => {
    const off = plain(MOST, { flashing: false });
    expect(off.flashes).toEqual([]);
    for (let at = 0; at <= off.steps; at++) expect(plain(MOST, { flashing: false, flashingAt: at })).toEqual(off);
  });

  it('a step that is none stops by name', () => {
    for (const bad of [-1, 1 / 2, Number.NaN]) expect(() => plain(MOST, { flashingAt: bad }), String(bad)).toThrow(/Flashing was turned on at/);
  });
});

describe('the count\'s loop and what ends it (rules 3, 4, 8 and 10; the data\'s ends of the row)', () => {
  const sameCue = (a: Cue, b: Cue): boolean => a.trigger === b.trigger && a.key === b.key;
  /** The ends of the loop by the plan's name of its row: the data's lines that end it, as senders' words. */
  const ENDS: Cue[] = (() => {
    const rows = Object.entries(soundCues).filter(([, row]) => row['name'] === ROW.goldRuns);
    if (rows.length !== 1) throw new Error(`The sound list holds ${rows.length} rows named ${ROW.goldRuns}`);
    return soundEndLines(rows[0]![0]).map((line) => ({ trigger: line.trigger, key: line.key }) as Cue);
  })();
  const isEnd = (cue: Cue): boolean => ENDS.some((end) => sameCue(end, cue));

  it('the row of the count is a loop, and its ends in the data are the count\'s own end, a Skip and the cut, and no other', () => {
    expect(DATA.loops(RUN)).toBe(true);
    expect(ENDS.length).toBe([END, SKIP, CUT].length);
    for (const cue of [END, SKIP, CUT]) expect(isEnd(cue)).toBe(true);
  });

  it('every schedule there is: a count that began is ended by one end of its row, after it began; the cut is sent for a running count alone', () => {
    let cuts = 0;
    let read = 0;
    for (const places of COUNTS) for (const ready of [false, true]) for (const chosen of ['none', 'change', 'notNow'] as const) {
      if (!ready && chosen !== 'none') continue;
      for (const quickChests of [false, true]) for (const flashing of [true, false]) {
        const ask: Ask = { places, ready, chosen, quickChests, reduceMotion: false, reduceMotionAt: null, flashing, skipAt: null };
        const whole = chestShow(ask, DATA);
        const forms = [whole, chestShow({ ...ask, reduceMotion: true }, DATA)];
        for (let at = 1; at <= whole.steps; at++) forms.push(chestShow({ ...ask, skipAt: at }, DATA), chestShow({ ...ask, reduceMotion: true, reduceMotionAt: at }, DATA));
        for (const s of forms) {
          // What the app sends through the part, in order: each moment's cues on its first step, then the cut's.
          const told = [...s.moments.flatMap((m) => m.cues.map((cue) => ({ cue, step: m.first }))), ...(s.cut?.cues ?? []).map((cue) => ({ cue, step: s.cut!.at }))];
          const began = told.filter((t) => sameCue(t.cue, RUN));
          const ended = told.filter((t) => isEnd(t.cue));
          const cut = told.filter((t) => sameCue(t.cue, CUT));
          expect(began.length).toBeLessThanOrEqual(1);
          if (began.length === 1) {
            expect(ended.length).toBeGreaterThan(0);
            expect(ended[0]!.step).toBeGreaterThan(began[0]!.step);
            // A second end is a Skip pressed after the count ended by itself: it is R004's sender too, and ends nothing.
            for (const later of ended.slice(1)) { expect(sameCue(ended[0]!.cue, END)).toBe(true); expect(sameCue(later.cue, SKIP)).toBe(true); }
            expect(ended.length).toBeLessThanOrEqual([END, SKIP].length);
          } else {
            // No count began: a Skip may still be told (it is R004's sender too); the cut never is.
            expect(cut.length).toBe(0);
            expect(ended.every((t) => sameCue(t.cue, SKIP))).toBe(true);
          }
          // The cut is the word of Reduce Motion's cut alone: never beside a Skip, never on a show that ran whole.
          if (cut.length > 0) { expect(s.cut!.cues).toEqual([CUT]); expect(s.cut!.fades.some((f) => sameCue(f, RUN))).toBe(true); cuts += 1; }
          read += 1;
        }
      }
    }
    expect(read).toBeGreaterThan(COUNTS.length);
    expect(cuts).toBeGreaterThan(0);
  });
});
