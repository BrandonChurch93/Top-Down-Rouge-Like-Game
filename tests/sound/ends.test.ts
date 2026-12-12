// src/sound/ends.json is made, never mended by hand: this test makes it again from the pairing and the loops of
// the sound list, and holds the file to it. To write the file: SOUND_ENDS_WRITE=1 npx vitest run tests/sound/ends.test.ts
// (src/sound/ends.ts reads the file as this test is loaded: when a trigger's name changes, write the file by a test
// of one line that calls `endsText(makeEnds())` of ./gen/ends-gen and does not load src/sound/index.)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { ANY, CUE_IDS, KEY_JOIN, LOOP_CUES, OWN_TRACKS, SoundCounter, TRIGGERS, TRIGGER_SOURCES, endSourcesOf, ends, endsOf, isLoop, linesFrom, movesOf, pairing, sourcesOf, unsent } from '../../src/sound/index';
import type { Signal } from '../../src/sound/index';
import type { SimEvent } from '../../src/sim/index';
import { soundEnds } from '../../src/data/index';
import { ENDS_FILE, endsText, makeEnds } from './gen/ends-gen';
import { ROOT } from './gen/pairing-gen';
import { start } from './ride';
import { SOUND_TEST_LIMIT_MS } from './limits';

vi.setConfig({ testTimeout: SOUND_TEST_LIMIT_MS });

const made = makeEnds();
const file = join(ROOT, ENDS_FILE);
const AT = { x: 0, y: 0 };
const TICK = 0;

/** The loops whose lines are not the same in both, trigger and key, line for line in order; a loop only one holds is one of them. */
function notAsTheView(mine: Readonly<Record<string, readonly { trigger: string; key: string }[]>>, view: Readonly<Record<string, readonly { trigger: string; key: string }[]>>): string[] {
  const said = (lines: readonly { trigger: string; key: string }[] | undefined): string => (lines === undefined ? '' : lines.map((line) => `${line.trigger} ${line.key}`).join('\n'));
  return [...new Set([...Object.keys(mine), ...Object.keys(view)])].filter((cue) => !Object.hasOwn(mine, cue) || !Object.hasOwn(view, cue) || said(mine[cue]) !== said(view[cue]));
}

describe('what ends each loop of the sound list', () => {
  it('is the file the maker makes', () => {
    const text = endsText(made);
    if (process.env['SOUND_ENDS_WRITE']) writeFileSync(file, text);
    expect(readFileSync(file, 'utf8')).toBe(text);
  });

  it('is the data\'s view of the ends, loop for loop and line for line, and the comparer sees a moved line, a line more and a loop gone', () => {
    // The map's row O217: "the ends are held to the view by no test of the sound's". The sound makes its ends from
    // the pairing (./gen/ends-gen); the data makes its view from the plan (src/data/sound-ends.json, MADE BY
    // pipeline/data.mjs). Two makers, one answer: where they part, this says which loops.
    const view = soundEnds.ends as Readonly<Record<string, readonly { trigger: string; key: string }[]>>;
    expect(notAsTheView(ends, view)).toEqual([]);
    expect(Object.keys(ends)).toEqual(Object.keys(view));
    expect([...Object.keys(ends)].sort()).toEqual([...soundEnds.loops].sort());
    // The controls, on copies of the sound's own ends: each fault is seen, and seen at its own loop alone.
    const [first, second] = LOOP_CUES as [string, string];
    const copy = (): Record<string, { trigger: string; key: string }[]> => Object.fromEntries(Object.entries(ends).map(([cue, lines]) => [cue, lines.map((line) => ({ ...line }))]));
    const moved = copy();
    moved[first]![0]!.key = moved[first]![0]!.key + KEY_JOIN;
    expect(notAsTheView(moved, view)).toEqual([first]);
    const more = copy();
    more[second]!.push({ ...more[second]![0]! });
    expect(notAsTheView(more, view)).toEqual([second]);
    const gone = copy();
    delete gone[first];
    expect(notAsTheView(gone, view)).toEqual([first]);
    expect(notAsTheView(view, gone)).toEqual([first]);
  });

  it('gives every loop of the data an end, and an end to no cue played once', () => {
    expect(Object.keys(ends)).toEqual(LOOP_CUES);
    expect(LOOP_CUES).toEqual(CUE_IDS.filter(isLoop));
    for (const cue of LOOP_CUES) expect(ends[cue]!.length, cue).toBeGreaterThan(0);
  });

  it('names only triggers of the list', () => {
    for (const cue of LOOP_CUES) for (const line of ends[cue]!) expect(Object.keys(TRIGGERS), cue).toContain(line.trigger);
  });

  it('a loop the rules of today can start, the rules of today can end; a loop of the screens, the screens; of the scene, the scene', () => {
    for (const cue of LOOP_CUES) {
      for (const source of TRIGGER_SOURCES) {
        if (sourcesOf(cue).includes(source)) expect(endSourcesOf(cue), `${cue}, started by ${source}`).toContain(source);
      }
    }
    console.log(`loops: ${LOOP_CUES.length}; with an end of today's events: ${LOOP_CUES.filter((cue) => endSourcesOf(cue).includes('rules')).length}; `
      + `ended by the screens: ${LOOP_CUES.filter((cue) => endSourcesOf(cue).includes('app')).length}; by the scene: ${LOOP_CUES.filter((cue) => endSourcesOf(cue).includes('scene')).length}`);
  });

  it('every start of every loop, then every end of it: the loop sounds, then it does not', () => {
    for (const cue of LOOP_CUES) {
      for (const from of pairing[cue]!) {
        for (const to of ends[cue]!) {
          // A track of a place's own sounds where its file is supplied (src/sound/tracks.ts): here it is.
          const supplied = cue in OWN_TRACKS ? new Set([cue]) : undefined;
          const counter = new SoundCounter(start, supplied);
          counter.signal(from);
          expect(counter.loops(), `${cue} by ${from.trigger} ${from.key}`).toContain(cue);
          const moves = movesOf([to], supplied);
          // A line with `*` that names the loop's own start too ends it only when the start is not in the same moment.
          if (moves.fire.includes(cue)) continue;
          counter.signalMoves(to);
          expect(counter.loops(), `${cue} ended by ${to.trigger} ${to.key}`).not.toContain(cue);
          expect(counter.ended()[cue]).toBe(1);
        }
      }
    }
  });

  it('the lines the app and the scene must send name every cue only they fire, and a test of theirs can hold their code to the list', () => {
    for (const source of ['app', 'scene'] as const) {
      const lines = linesFrom(source);
      const only = CUE_IDS.filter((cue) => sourcesOf(cue).every((of) => of === source));
      const fired = new Set(lines.flatMap((line) => line.fires));
      expect(only.filter((cue) => !fired.has(cue)), source).toEqual([]);
      expect(unsent(source, [])).toEqual(lines);
      // Sent with a word of the test's own where the line says `*`.
      const sent: Signal[] = lines.map((line) => ({ trigger: line.trigger, key: line.key.split('|').map((part) => (part === ANY ? 'any word' : part)).join('|') }));
      expect(unsent(source, sent)).toEqual([]);
      expect(unsent(source, sent.slice(1))).toEqual([lines[0]]);
      console.log(`lines of ${source}: ${lines.length}; cues only ${source} fires: ${only.length}; cues they fire in all: ${fired.size}; loops they end: ${new Set(lines.flatMap((line) => line.ends)).size}`);
    }
  });

  it('a moment that both ends and starts a loop leaves it sounding: a bed from one screen of its own to the other', () => {
    const bed = LOOP_CUES.find((cue) => pairing[cue]!.filter((line) => line.trigger === 'app.screen').length > 1 && ends[cue]!.some((line) => line.trigger === 'app.screen' && line.key === ANY))!;
    const [first, second] = pairing[bed]!.filter((line) => line.trigger === 'app.screen') as [Signal, Signal];
    const counter = new SoundCounter(start);
    counter.signal(first);
    // The ends of a move name every loop the move would end, sounding or not; the bed is not among them.
    const moves = counter.signalMoves(second);
    expect(moves.fire).toContain(bed);
    expect(moves.end).not.toContain(bed);
    expect(counter.ended()).toEqual({});
    expect(counter.loops()).toContain(bed);
    const away: Signal = { trigger: 'app.screen', key: 'a screen that is not its own' };
    expect(counter.signalMoves(away).end).toContain(bed);
    expect(counter.loops()).not.toContain(bed);
  });

  it('the horde ends with the last regular, by a kill or a removal, and not before', () => {
    const horde = pairing[LOOP_CUES.find((cue) => pairing[cue]!.some((line) => line.trigger === 'enemySpawned.form'))!]!;
    const form = horde.find((line) => line.trigger === 'enemySpawned.form')!.key as 'regular';
    const cue = endsOf({ trigger: 'lastGone.form', key: form })[0]!;
    const counter = new SoundCounter(start);
    const bodies = ['one body', 'another body', 'one body'];
    bodies.forEach((body, id) => counter.event({ type: 'enemySpawned', id, body, form, pos: AT, tick: TICK }));
    const gone = (id: number, credit: boolean): SimEvent => ({ type: 'enemyKilled', id, body: bodies[id]!, form, weapon: null, credit, pos: AT, tick: TICK });
    expect(counter.eventMoves(gone(0, true)).end).toEqual([]);
    // A kill of a body the sound never saw spawn, or of one gone already, takes none from the count.
    expect(counter.eventMoves(gone(0, true)).end).toEqual([]);
    expect(counter.eventMoves(gone(1, false)).end).toEqual([]);
    expect(counter.loops()).toContain(cue);
    expect(counter.eventMoves(gone(2, false)).end).toEqual([cue]);
    expect(counter.loops()).not.toContain(cue);
    expect(counter.counts()[cue]).toBe(bodies.length);
    expect(counter.ended()[cue]).toBe(1);
  });

  // The map's row O2680 (the keeper's rev 246; game-plan/sound/cues.tsv l.158, l.223 to l.225: one loop a kind of
  // ground, `takes` 1). The rides of the levels send several burrowers of one kind under the ground at once: the
  // loop sounds from the first of them under to the last of them up, and a body that is gone while under is up.
  it('a burrower\'s loop sounds from the first body of its kind under the ground to the last of them up, or gone while under', () => {
    type Beat = Extract<SimEvent, { type: 'enemyBeat' }>['beat'];
    const UNDER: Beat = 'under';
    const UP: Beat = 'surface';
    const lines = LOOP_CUES.flatMap((cue) => pairing[cue]!.filter((line) => line.trigger === 'enemyBeat' && line.key.split(KEY_JOIN)[1] === UNDER).map((line) => ({ cue, body: line.key.split(KEY_JOIN)[0]! })));
    expect(lines.length).toBeGreaterThan(0);
    for (const { cue, body } of lines) {
      const form = 'regular';
      const counter = new SoundCounter(start);
      const beat = (id: number, word: Beat): SimEvent => ({ type: 'enemyBeat', id, body, beat: word, tick: TICK });
      const gone = (id: number): SimEvent => ({ type: 'enemyKilled', id, body, form, weapon: null, credit: false, pos: AT, tick: TICK });
      const bodies = [0, 1, 2];
      for (const id of bodies) counter.event({ type: 'enemySpawned', id, body, form, pos: AT, tick: TICK });
      const [one, other, third] = bodies as [number, number, number];
      expect(counter.eventMoves(beat(one, UNDER)).fire, cue).toContain(cue);
      counter.event(beat(other, UNDER));
      // One of the two comes up and the other is under still: nothing of the loop ends.
      expect(counter.eventMoves(beat(one, UP)).end, cue).not.toContain(cue);
      expect(counter.loops(), cue).toContain(cue);
      // A body that comes up and was never under ends nothing.
      expect(counter.eventMoves(beat(third, UP)).end, cue).not.toContain(cue);
      expect(counter.loops(), cue).toContain(cue);
      expect(counter.eventMoves(beat(other, UP)).end, cue).toContain(cue);
      expect(counter.loops(), cue).not.toContain(cue);
      expect(counter.ended()[cue], cue).toBe(1);
      // Gone while under, by a kill or a removal: the first of two ends nothing, the last of them ends the loop,
      // though a body of the kind stands above the ground still.
      counter.event(beat(one, UNDER));
      counter.event(beat(other, UNDER));
      expect(counter.eventMoves(gone(one)).end, cue).not.toContain(cue);
      expect(counter.loops(), cue).toContain(cue);
      expect(counter.eventMoves(gone(other)).end, cue).toContain(cue);
      expect(counter.loops(), cue).not.toContain(cue);
      expect(counter.ended()[cue], cue).toBe(2);
      // The last body of the kind, gone while under: one end of the moment, not two.
      counter.event(beat(third, UNDER));
      expect(counter.loops(), cue).toContain(cue);
      expect(counter.eventMoves(gone(third)).end.filter((ended) => ended === cue), cue).toEqual([cue]);
      expect(counter.loops(), cue).not.toContain(cue);
      expect(counter.ended()[cue], cue).toBe(3);
    }
    console.log(`burrowers' loops: ${lines.map((line) => `${line.cue} ${line.body}`).join(', ')}`);
  });

  it('a carried weapon\'s loop runs on through its evolution, and ends when the weapon is fused away', () => {
    const cue = LOOP_CUES.find((loop) => pairing[loop]!.filter((line) => line.trigger === 'weaponCarried').length > 1)!;
    const [base, evolved] = pairing[cue]!.filter((line) => line.trigger === 'weaponCarried').map((line) => line.key) as [string, string];
    const counter = new SoundCounter({ ...start, loadout: { ...start.loadout, starter: base } });
    counter.begin();
    expect(counter.loops()).toContain(cue);
    expect(counter.eventMoves({ type: 'evolved', item: base, into: evolved, tick: TICK }).end).not.toContain(cue);
    expect(counter.loops()).toContain(cue);
    expect(counter.eventMoves({ type: 'fused', parents: [evolved, 'another weapon'], into: 'a fusion with no loop', tick: TICK }).end).toContain(cue);
    expect(counter.loops()).not.toContain(cue);
  });

  // The Loose Drum (tests/sound/gen/ends-gen.ts, ENDED_BY): the word of the boss's owner is that no hazard carries the
  // roll; the loop of the roll ends at the moment the drum breaks, whichever of its two breaks comes.
  it('the Loose Drum\'s roll starts at its moment and ends at either break, and at no hazard\'s end', () => {
    const ROLL = 'B358';
    const BREAKS = ['B359', 'B666'];
    const startLine = pairing[ROLL]![0]!;
    const body = startLine.key.split(KEY_JOIN)[0]!;
    const moment = (cue: string): SimEvent => ({ type: 'bossBeat', id: 0, body, moment: cue, tick: TICK });
    expect(ends[ROLL]!.filter((line) => line.trigger === 'hazardEnded.owner')).toEqual([]);
    for (const end of BREAKS) {
      const counter = new SoundCounter(start);
      counter.begin();
      expect(counter.eventMoves(moment(ROLL)).fire).toContain(ROLL);
      expect(counter.loops()).toContain(ROLL);
      expect(counter.eventMoves({ type: 'hazardEnded', attack: ROLL, hit: false, id: 0, body, tick: TICK }).end).not.toContain(ROLL);
      const moves = counter.eventMoves(moment(end));
      expect(moves.end).toContain(ROLL);
      expect(counter.loops()).not.toContain(ROLL);
      // The break is a cue of its own, played once.
      expect(counter.counts()[end]).toBe(1);
    }
  });
});
