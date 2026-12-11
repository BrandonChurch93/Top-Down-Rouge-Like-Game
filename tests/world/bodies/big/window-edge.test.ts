// WHERE A BIG BODY'S FEET STAND AGAINST THE WINDOW'S EDGES THROUGH ITS FIGHT: THE READINGS KEPT
// (src/world/bodies/big/dev/window-edge.mjs; assets-src/body-<id>/proof/window-edge.json).
// WHY: on the upright phone the Siege-Breaker Ogre walked out of the window through most of his entry (found on
// stills, Dec 10, 2026); the tool reads every step of a fight from the rules alone and writes what it read beside
// the body. The findings are the planning side's (row O2963 of work/OWED.md), not this test's.
// WHAT IS HELD: of each reading kept: its window is one the showcase names, at that window's size; the view read is
// of that window's shape; its stretches follow one another without a gap and add up to the fight's steps and to
// its steps outside; the fight's least distance is the least of its stretches'; a stretch says steps outside
// exactly where its least distance is not inside; and the wide reading of the first level is of the STORED ride
// (its sha256 is the file's under replays/); and every reading says its ride was played whole and equal to its
// own checkpoints and end, which the tool requires before it reads (a ride that does not is refused: Dec 11, 2026,
// two rides of an older data hash were first read short of their end and mailed as measured).
// NOT HELD: that the rules read today say the same (the tool is run again by the line each reading carries: a
// whole ride through the rules, too long for this list); anything of an own ride's file, which is not committed.
// No number of the game is typed.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = resolve(__dirname, '../../../..');
const WINDOWS = (JSON.parse(readFileSync(resolve(ROOT, 'config/showcase.json'), 'utf8')) as { windows: Record<string, { width: number; height: number }> }).windows;
const PARTS = ['body-la1-giant-boar-raider', 'body-la1-siege-breaker-ogre', 'body-la1-skull-banner-warchief'];
/** The tool's own allowance for a view's shape against its window's (window-edge.mjs, SHAPE_SLACK). */
const SHAPE_SLACK = 1 / 1000;

interface Least { step: number; edge: string; px: number; l: number }
interface Stretch { word: string; card: string; from: number; to: number; steps: number; outside: number; least: Least }
interface Reading { replay: string; replaySha256: string; playedEqual: { steps: number; checkpoints: number }; again: string; window: { width: number; height: number }; look: string; fight: number; viewL: { w: number; h: number }; steps: number; outside: number; least: Least; stretches: Stretch[] }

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

  it('a reading of a ride under replays/ is of the stored ride as it stands, and the first level\'s wide reading is one', () => {
    let stored = 0;
    for (const { part, file } of kept) for (const [name, r] of Object.entries(file.windows)) {
      if (!r.replay.startsWith('replays/')) continue;
      expect(existsSync(resolve(ROOT, r.replay)), `${part} ${name}: ${r.replay}`).toBe(true);
      const text = readFileSync(resolve(ROOT, r.replay), 'utf8');
      expect(createHash('sha256').update(text).digest('hex'), `${part} ${name}`).toBe(r.replaySha256);
      const ride = JSON.parse(text) as { steps: number; checkpoints: unknown[] };
      expect(r.playedEqual, `${part} ${name}`).toEqual({ steps: ride.steps, checkpoints: ride.checkpoints.length });
      stored += 1;
    }
    for (const part of ['body-la1-giant-boar-raider', 'body-la1-siege-breaker-ogre']) {
      expect(kept.find((k) => k.part === part)!.file.windows['wide']?.replay.startsWith('replays/'), part).toBe(true);
    }
    expect(stored).toBeGreaterThanOrEqual(2);
  });

  it('every reading says its ride was played whole and equal, and its last stretch ends inside the ride', () => {
    for (const { part, file } of kept) for (const [name, r] of Object.entries(file.windows)) {
      expect(r.playedEqual.steps, `${part} ${name}`).toBeGreaterThan(0);
      expect(r.playedEqual.checkpoints, `${part} ${name}`).toBeGreaterThan(0);
      expect(r.stretches[r.stretches.length - 1]!.to, `${part} ${name}`).toBeLessThanOrEqual(r.playedEqual.steps);
    }
  });
});
