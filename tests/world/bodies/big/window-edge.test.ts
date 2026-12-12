// WHERE A BIG BODY'S FEET STAND AGAINST THE WINDOW'S EDGES THROUGH ITS FIGHT: THE READINGS KEPT
// (src/world/bodies/big/dev/window-edge.mjs; assets-src/body-<id>/proof/window-edge.json).
// WHY: on the upright phone the Siege-Breaker Ogre walked out of the window through most of his entry (found on
// stills, Dec 10, 2026); the tool reads every step of a fight from the rules alone and writes what it read beside
// the body. The findings are the planning side's (row O2963 of work/OWED.md), not this test's.
// WHAT IS HELD: of each reading kept: its window is one the showcase names, at that window's size; the view read is
// of that window's shape; its stretches follow one another without a gap and add up to the fight's steps and to
// its steps outside; the fight's least distance is the least of its stretches'; a stretch says steps outside
// exactly where its least distance is not inside; and the wide reading of the first level is of a STORED ride:
// it names the ride, its sha256 and the data set the ride was made on, and against the stored file as it stands it
// is of that very file (then its steps and checkpoints are the file's) or the file was STORED ANEW ON ANOTHER DATA
// SET (src/world/bodies/big/dev/stored-ride.mjs: `moved`; the reading is of the ride of the data set it names and
// is made anew by its own line); another ride on the SAME data set is red; and every reading says its ride was played whole and equal to its
// own checkpoints and end, which the tool requires before it reads (a ride that does not is refused: Dec 11, 2026,
// two rides of an older data hash were first read short of their end and mailed as measured).
// WHY `moved` IS NOT RED (the lead's gp203, Dec 11, 2026): a round that moves the data set stores every ride under
// replays/ anew; held byte for byte, this clause read red in the trial of each such round with nothing wrong. Which
// readings wait to be made anew is said by the tool (`window-edge.mjs --stale`), not by a red test.
// NOT HELD: that the rules read today say the same (the tool is run again by the line each reading carries: a
// whole ride through the rules, too long for this list); anything of an own ride's file, which is not committed.
// No number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { storedRideSays } from '../../../../src/world/bodies/big/dev/stored-ride.mjs';

const ROOT = resolve(__dirname, '../../../..');
const WINDOWS = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const PARTS = ['body-la1-giant-boar-raider', 'body-la1-siege-breaker-ogre', 'body-la1-skull-banner-warchief'];
/** The tool's own allowance for a view's shape against its window's (window-edge.mjs, SHAPE_SLACK). */
const SHAPE_SLACK = 1 / 1000;

interface Least { step: number; edge: string; px: number; l: number }
interface Stretch { word: string; card: string; from: number; to: number; steps: number; outside: number; least: Least }
interface Reading { replay: string; replaySha256: string; replayDataHash?: string; playedEqual: { steps: number; checkpoints: number }; again: string; window: { width: number; height: number }; look: string; fight: number; viewL: { w: number; h: number }; steps: number; outside: number; least: Least; stretches: Stretch[] }

const kept = PARTS.map((part) => ({ part, file: JSON.parse(readFileSync(resolve(ROOT, 'assets-src', part, 'proof/window-edge.json'), 'utf8')) as { windows: Record<string, Reading> } }));

describe('THE FEET OF A BIG BODY AGAINST THE WINDOW\'S EDGES: THE READINGS KEPT BESIDE THE BODY', () => {
  it('each reading is of a window the showcase names, at its size, and the view read is of that window\'s shape', () => {
    for (const { part, file } of kept) {
      expect(Object.keys(file.windows).length, part).toBeGreaterThan(0);
      for (const [name, r] of Object.entries(file.windows)) {
        expect(WINDOWS[name], `${part} ${name}`).toEqual(expect.objectContaining(r.window));
        expect(Math.abs((r.viewL.w / r.viewL.h) / (r.window.width / r.window.height) - 1), `${part} ${name}`).toBeLessThanOrEqual(SHAPE_SLACK);
        expect(r.again, `${part} ${name}`).toContain(`--window ${name}`);
        expect(r.again, `${part} ${name}`).toContain(`${r.fight}:${part}`);
      }
    }
  });

  it('the stretches follow one another without a gap and add up to the fight; its least distance is theirs', () => {
    for (const { part, file } of kept) for (const [name, r] of Object.entries(file.windows)) {
      const at = `${part} ${name}`;
      expect(r.stretches.length, at).toBeGreaterThan(0);
      r.stretches.forEach((s, k) => {
        expect(s.steps, `${at} ${s.from}`).toBe(s.to - s.from + 1);
        if (k > 0) expect(s.from, `${at} ${s.from}`).toBe(r.stretches[k - 1]!.to + 1);
        expect(s.least.step >= s.from && s.least.step <= s.to, `${at} ${s.from}`).toBe(true);
        expect(s.outside > 0, `${at} ${s.from}: outside ${s.outside}, least ${s.least.px}`).toBe(s.least.px < 0 || (s.least.px === 0 && s.outside > 0));
        expect(s.outside, `${at} ${s.from}`).toBeLessThanOrEqual(s.steps);
      });
      expect(r.stretches.reduce((n, s) => n + s.steps, 0), at).toBe(r.steps);
      expect(r.stretches.reduce((n, s) => n + s.outside, 0), at).toBe(r.outside);
      expect(Math.min(...r.stretches.map((s) => s.least.px)), at).toBe(r.least.px);
    }
  });

  it('a reading of a ride under replays/ names the data set of its ride and is of the stored ride as it stands, or of the ride before a data set moved; the first level\'s wide reading is one', () => {
    let stored = 0;
    for (const { part, file } of kept) for (const [name, r] of Object.entries(file.windows)) {
      if (!r.replay.startsWith('replays/')) continue;
      expect(r.replaySha256, `${part} ${name}`).toMatch(/^[0-9a-f]{64}$/);
      expect(r.replayDataHash, `${part} ${name}`).toMatch(/^[0-9a-f]{64}$/);
      expect(existsSync(resolve(ROOT, r.replay)), `${part} ${name}: ${r.replay}`).toBe(true);
      const says = storedRideSays(r, readFileSync(resolve(ROOT, r.replay), 'utf8'));
      expect(says.how, `${part} ${name}: ${says.why}`).not.toBe('wrong');
      stored += 1;
    }
    for (const part of ['body-la1-giant-boar-raider', 'body-la1-siege-breaker-ogre']) {
      expect(kept.find((k) => k.part === part)!.file.windows['wide']?.replay.startsWith('replays/'), part).toBe(true);
    }
    expect(stored).toBeGreaterThanOrEqual(2);
  });

  it('the judge of a stored ride: the very file is `same`; a ride stored anew on another data set is `moved`; another ride on the same data set, a reading that names no data set, and other steps of the very file are `wrong`', () => {
    // made-up rides of this test alone (no file of the game): a ride's text, and a reading made on it
    const DATA_A = 'a'.repeat(64), DATA_B = 'b'.repeat(64);
    const ride = (dataHash: string, steps: number): string => JSON.stringify({ dataHash, steps, checkpoints: [0, 0, 0] });
    const sha = (text: string): string => createHash('sha256').update(text).digest('hex');
    const first = ride(DATA_A, 100);
    const reading = { replay: 'replays/made-up.json', replaySha256: sha(first), replayDataHash: DATA_A, playedEqual: { steps: 100, checkpoints: 3 } };
    expect(storedRideSays(reading, first).how).toBe('same');
    // the round that moves the data set stores the ride anew: other bytes, another data set, other steps
    expect(storedRideSays(reading, ride(DATA_B, 90)).how).toBe('moved');
    // another ride under the same name with the data set unmoved: the reading claims a ride it is not of
    expect(storedRideSays(reading, ride(DATA_A, 90)).how).toBe('wrong');
    // a reading of before this clause, with no data set named, against a moved ride: nothing says the data moved
    expect(storedRideSays({ ...reading, replayDataHash: undefined }, ride(DATA_B, 90)).how).toBe('wrong');
    // the very file, and the reading says other steps, other checkpoints or another data set than it holds
    expect(storedRideSays({ ...reading, playedEqual: { steps: 99, checkpoints: 3 } }, first).how).toBe('wrong');
    expect(storedRideSays({ ...reading, playedEqual: { steps: 100, checkpoints: 2 } }, first).how).toBe('wrong');
    expect(storedRideSays({ ...reading, replayDataHash: DATA_B }, first).how).toBe('wrong');
    // a stored file that is no ride
    expect(storedRideSays(reading, 'no ride').how).toBe('wrong');
    expect(storedRideSays(reading, JSON.stringify({ steps: 90, checkpoints: [] })).how).toBe('wrong');
  });

  it('every reading says its ride was played whole and equal, and its last stretch ends inside the ride', () => {
    for (const { part, file } of kept) for (const [name, r] of Object.entries(file.windows)) {
      expect(r.playedEqual.steps, `${part} ${name}`).toBeGreaterThan(0);
      expect(r.playedEqual.checkpoints, `${part} ${name}`).toBeGreaterThan(0);
      expect(r.stretches[r.stretches.length - 1]!.to, `${part} ${name}`).toBeLessThanOrEqual(r.playedEqual.steps);
    }
  });
});
