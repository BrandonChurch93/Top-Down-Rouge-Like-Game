// src/sound/cuts.json is made, never mended by hand: this test makes it again from the pairing and the words of the
// sound list, and holds the file to it. To write the file: SOUND_CUTS_WRITE=1 npx vitest run tests/sound/cuts.test.ts
// (src/sound/cuts.ts reads the file as this test is loaded: after a write, run the test once more).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { CUE_IDS, CUT_CUES, SoundCounter, SoundEngine, SoundSession, TRIGGERS, cuts, cutsOf, isCut, isLoop, movesOf, newMemory, pairing, signalsOf, sourceOf } from '../../src/sound/index';
import type { ContextLike, GainLike, SourceLike } from '../../src/sound/index';
import type { SimEvent } from '../../src/sim/index';
import { madeFor } from './events';
import { CUTS_FILE, CUT_WORDS, cutsText, makeCuts, namesCut, wordsOf } from './gen/cuts-gen';
import { ROOT } from './gen/pairing-gen';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const made = makeCuts();
const file = join(ROOT, CUTS_FILE);

/** The events that carry a line of the pairing or of the cuts, as the rules of today would send them. */
const eventsOf = (line: { trigger: keyof typeof TRIGGERS; key: string }): SimEvent[] => {
  const of = madeFor(line.trigger, line.key, start);
  if (of === null) throw new Error(`no event of today carries ${line.trigger} ${line.key}`);
  return of.events;
};

interface FakeSource extends SourceLike { started: number; stopped: number }

/** A stand-in for the browser's audio context: it keeps the voices it made. */
class FakeContext implements ContextLike {
  readonly state = 'running';
  readonly destination = { name: 'destination' };
  readonly sources: FakeSource[] = [];
  resume(): Promise<void> {
    return Promise.resolve();
  }
  createGain(): GainLike {
    return { gain: { value: Number.NaN }, connect: (to) => to };
  }
  createBufferSource(): FakeSource {
    const source: FakeSource = { buffer: null, loop: false, started: 0, stopped: 0, connect: (to) => to, start() { this.started++; }, stop() { this.stopped++; } };
    this.sources.push(source);
    return source;
  }
}

function engine() {
  const context = new FakeContext();
  const sound = new SoundEngine(() => context);
  sound.tap();
  return { sound, sources: context.sources };
}

/** The browser's word that a voice is over: it calls the voice's `onended`. */
const playedOut = (source: FakeSource): void => {
  (source.onended as (() => void) | null | undefined)?.();
};

/**
 * Held by tsc: the browser's own audio context fits the faces the engine uses, the voice's `onended` among them
 * (src/sound/engine.ts: "An AudioContext, a GainNode and an AudioBufferSourceNode fit them"). No test under Node
 * calls it: Node has no audio context.
 */
const browserFits = (context: AudioContext): ContextLike => context;

const BUFFER = { name: 'a decoded buffer of a test' };
const NONE = { end: [], cut: [], fire: [], low: [] };

describe('what cuts a cue played once', () => {
  it('is the file the maker makes', () => {
    const text = cutsText(made);
    if (process.env['SOUND_CUTS_WRITE']) writeFileSync(file, text);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('names every cue played once whose row names a cut, and no other; no loop is among them', () => {
    expect(CUT_CUES).toEqual(CUE_IDS.filter(namesCut));
    expect(CUT_CUES.length).toBeGreaterThan(0);
    for (const cue of CUT_CUES) {
      expect(isLoop(cue), cue).toBe(false);
      expect(isCut(cue), cue).toBe(true);
      expect(cuts[cue]!.length, cue).toBeGreaterThan(0);
    }
    // Each word of the maker's list finds a row: a word that finds none is a rule of no row.
    for (const word of CUT_WORDS) expect(CUT_CUES.filter((cue) => wordsOf(cue).includes(word)).length, word).toBeGreaterThan(0);
    // Every line of the file, read back as a signal, cuts its cue.
    for (const cue of CUT_CUES) for (const line of cuts[cue]!) expect(cutsOf(line), `${cue} by ${line.trigger} ${line.key}`).toContain(cue);
    expect(CUE_IDS.filter(isLoop).filter(isCut)).toEqual([]);
    console.log(`cues played once that a moment cuts short: ${CUT_CUES.length} (${CUT_CUES.map((cue) => `${cue} by ${cuts[cue]!.map((line) => `${line.trigger} ${line.key}`).join(', ')}`).join('; ')})`);
  });

  it('names only triggers of the list that the rules send, and no cue is cut by its own start', () => {
    for (const cue of CUT_CUES) {
      for (const line of cuts[cue]!) {
        expect(Object.keys(TRIGGERS), cue).toContain(line.trigger);
        expect(sourceOf(line.trigger), cue).toBe('rules');
        expect(pairing[cue]!.some((from) => from.trigger === line.trigger && from.key === line.key), cue).toBe(false);
      }
    }
  });

  it('every start of every such cue, then every cut of it: the moves name the cut, and the count takes it once', () => {
    for (const cue of CUT_CUES) {
      for (const from of pairing[cue]!) {
        for (const to of cuts[cue]!) {
          const counter = new SoundCounter(start);
          // A cut before any firing is no cut.
          for (const event of eventsOf(to)) counter.event(event);
          expect(counter.cutShort(), cue).toEqual({});
          for (const event of eventsOf(from)) counter.event(event);
          expect(counter.counts()[cue], `${cue} by ${from.trigger} ${from.key}`).toBe(1);
          const moves = eventsOf(to).map((event) => counter.eventMoves(event));
          expect(moves.flatMap((of) => of.cut), `${cue} cut by ${to.trigger} ${to.key}`).toEqual([cue]);
          expect(moves.flatMap((of) => of.end)).not.toContain(cue);
          expect(counter.cutShort()[cue]).toBe(1);
          // A second cut meets no firing.
          for (const event of eventsOf(to)) counter.event(event);
          expect(counter.cutShort()[cue]).toBe(1);
          expect(counter.counts()[cue]).toBe(1);
        }
      }
    }
  });

  it('a signal that cuts nothing names no cut, and the moves of a sitting carry the cuts as the count\'s do', () => {
    expect(movesOf([{ trigger: 'revived', key: '' }]).cut).toEqual([]);
    const session = new SoundSession();
    expect(session.scene([])).toEqual(NONE);
    session.runBegins(start);
    const cue = CUT_CUES[0]!;
    const moves = eventsOf(cuts[cue]![0]!).map((event) => session.event(event));
    expect(moves.flatMap((of) => of.cut)).toEqual([cue]);
    // The same moves, told from the event by the signals alone.
    const memory = newMemory(start);
    expect(eventsOf(cuts[cue]![0]!).flatMap((event) => movesOf(signalsOf(event, memory)).cut)).toEqual([cue]);
  });

  it('the engine stops one voice a cut, the oldest; a voice that played out is no longer held; a cover and a cue of no cut hold none', () => {
    const cue = CUT_CUES[0]!;
    const other = CUE_IDS.find((of) => !isLoop(of) && !isCut(of))!;
    const { sound, sources } = engine();
    // No buffer: nothing sounds and a cut stops nothing.
    sound.hear({ end: [], cut: [cue], fire: [cue] });
    expect(sources.length).toBe(0);
    sound.hold(cue, BUFFER);
    sound.hold(other, BUFFER);
    sound.hear({ end: [], cut: [], fire: [cue, other] });
    sound.hear({ end: [], cut: [], fire: [cue] });
    const [first, plain, second] = sources as [FakeSource, FakeSource, FakeSource];
    expect(sound.shotsOf(cue)).toBe(2);
    expect(sound.shotsOf(other)).toBe(0);
    // (Whether a voice of a cue of no cut is kept for the count of the voices is the budget's: tests/sound/budget.test.ts.)
    sound.hear({ end: [], cut: [cue], fire: [] });
    expect([first.stopped, second.stopped, plain.stopped]).toEqual([1, 0, 0]);
    expect(sound.shotsOf(cue)).toBe(1);
    // The browser says the stopped voice is over: nothing more leaves the list.
    playedOut(first);
    expect(sound.shotsOf(cue)).toBe(1);
    // The second voice plays out: a cut after it stops nothing.
    playedOut(second);
    expect(sound.shotsOf(cue)).toBe(0);
    sound.hear({ end: [], cut: [cue], fire: [] });
    expect([first.stopped, second.stopped]).toEqual([1, 0]);
    // A moment that cuts the cue and fires it: the voice that sounds stops and a new one starts.
    sound.fire(cue);
    sound.hear({ end: [], cut: [cue], fire: [cue] });
    const [, , , third, fourth] = sources as [FakeSource, FakeSource, FakeSource, FakeSource, FakeSource];
    expect([third.stopped, fourth.stopped, fourth.started]).toEqual([1, 0, 1]);
    expect(sound.shotsOf(cue)).toBe(1);
    // Under a cover a cue played once is dropped: no voice is held, and the one that sounds can still be cut.
    sound.cover();
    expect(sound.fire(cue)).toBe(false);
    expect(sound.shotsOf(cue)).toBe(1);
    sound.cut(cue);
    expect(fourth.stopped).toBe(1);
    expect(sound.shotsOf(cue)).toBe(0);
    // The moves of the engine before this rev, with no cuts named, are heard as they were.
    sound.uncover();
    sound.hear({ end: [], fire: [other] });
    expect(sources.length).toBe(6);
    // THE INSTRUMENT'S OWN CHECK (the lead's ruling cm265 (e) of Dec 13, 2026, 2:34 PM MT; the map's row O3807):
    // browserFits is the test's own const: the next line asks only that it is a function; what it is for is held by
    // tsc alone, as the comment over the const says. No line of src is read by it. Kept; counted apart from the teeth
    // against src.
    expect(browserFits).toBeTypeOf('function');
  });

  // The Spore Duchess (game-plan/sound/cues.tsv l.614, B302, "stopped at once if the bud is crushed"; l.615, B303):
  // a creak a bud, a crush a bud, and the crush's own sound at every crush.
  it('the bud\'s creak is cut at the crush, one creak a crush, and the crush sounds every time', () => {
    const CREAK = 'B302';
    const PUFF = 'B303';
    const body = pairing[CREAK]![0]!.key.split('|')[0]!;
    const moment = (cue: string): SimEvent => ({ type: 'bossBeat', id: 0, body, moment: cue, tick: 0 });
    const counter = new SoundCounter(start);
    const buds = [CREAK, CREAK];
    for (const bud of buds) expect(counter.eventMoves(moment(bud))).toEqual({ end: [], cut: [], fire: [CREAK], low: [] });
    for (let crush = 1; crush <= buds.length + 1; crush++) {
      expect(counter.eventMoves(moment(PUFF))).toEqual({ end: [], cut: [CREAK], fire: [PUFF], low: [] });
      expect(counter.cutShort()[CREAK]).toBe(Math.min(crush, buds.length));
      expect(counter.counts()[PUFF]).toBe(crush);
    }
    expect(counter.counts()[CREAK]).toBe(buds.length);
  });

  // The Drowned Colossus (cues.tsv l.435, B123: "it runs under the whole 1.0 s tell ... and is cut by the bell strike").
  it('the suction under the bell\'s tell is cut by the strike of the same attack, and by no other attack\'s strike', () => {
    const SUCTION = 'B123';
    const from = pairing[SUCTION]!.find((line) => line.trigger === 'attackBeat')!;
    const [body, attack] = from.key.split('|') as [string, string];
    const beat = (of: string, at: 'tell' | 'strike'): SimEvent => ({ type: 'attackBeat', id: 0, hazard: 0, body, attack: of, class: 'none', beat: at, pos: { x: 0, y: 0 }, tick: 0 });
    const counter = new SoundCounter(start);
    expect(counter.eventMoves(beat(attack, 'tell')).fire).toContain(SUCTION);
    expect(counter.eventMoves(beat('another attack', 'strike')).cut).toEqual([]);
    expect(counter.eventMoves(beat(attack, 'strike')).cut).toEqual([SUCTION]);
    expect(counter.cutShort()).toEqual({ [SUCTION]: 1 });
  });
});
