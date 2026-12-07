// `WorldItem.keptUntil` (R94, the lead's ruling of Dec 4, 2026, 8:47 AM MT, on the scene's pick with its
// R91): the last tick the scene lists a kept shape. `endAt` on a kept shape is the last tick it was in the
// RULES' list (src/contracts/world.ts, kind shape), so the item had no word for the end of the time the
// scene lists it on, and a painter that fades a stain by its life had to know the scene's own lengths. The
// form alone is held here: the scene lays the tick on kept shapes alone, a painter reads it, and the lengths
// themselves are the scene's, held by its own tests.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { stepHz } from '../../../src/sim/contract/ticks';
import { readLimit } from '../integration/limits';

readLimit();

/** One second of ticks, from the setting sim_step_hz: the ticks of this file are counted in it. */
const SECOND = stepHz();
/** A shape that is in the rules' list still: it carries neither `endAt` nor `keptUntil`. */
const inList = { kind: 'shape' } as WorldItem;
/** A kept shape: gone from the rules' list after `endAt`, listed on by the scene up to `keptUntil`. */
const kept: WorldItem = { ...inList, endAt: SECOND, keptUntil: SECOND + SECOND };
/** A kept shape the scene lists on its last tick alone: the two ticks are one. */
const brief: WorldItem = { ...inList, endAt: SECOND, keptUntil: SECOND };

/**
 * A painter's reading, as the contract's sentence says it: the share of the kept time that is spent at
 * `now`, 0 on a shape that is not kept, 1 where the kept time has no length.
 */
function keptShare(item: WorldItem, now: number): number {
  if (item.endAt === undefined || item.keptUntil === undefined) return 0;
  const whole = item.keptUntil - item.endAt;
  if (!(whole > 0)) return 1;
  return Math.min(1, Math.max(0, (now - item.endAt) / whole));
}

describe('WorldItem.keptUntil: the last tick the scene lists a kept shape', () => {
  it('is optional: a shape in the rules\' list says nothing, and reads as not kept', () => {
    expect('keptUntil' in inList).toBe(false);
    expect(inList.keptUntil).toBeUndefined();
    expect(keptShare(inList, SECOND)).toBe(0);
  });

  it('is a tick beside endAt on a kept shape, never before it', () => {
    const last: number | undefined = kept.keptUntil;
    expect(last).toBe(SECOND + SECOND);
    expect(kept.keptUntil! >= kept.endAt!).toBe(true);
    expect(brief.keptUntil! >= brief.endAt!).toBe(true);
    // @ts-expect-error it is a tick, a number, or it is absent
    const wrong: WorldItem = { ...inList, endAt: SECOND, keptUntil: 'later' };
    expect(typeof wrong.keptUntil).not.toBe('number');
  });

  it('gives a painter the share of the kept time that is spent: 0 at endAt, 1 at keptUntil, by even steps between', () => {
    expect(keptShare(kept, kept.endAt!)).toBe(0);
    expect(keptShare(kept, kept.keptUntil!)).toBe(1);
    const half = kept.endAt! + (kept.keptUntil! - kept.endAt!) / 2;
    expect(keptShare(kept, half)).toBe(1 / 2);
    expect(keptShare(kept, kept.keptUntil! + SECOND)).toBe(1);
  });

  it('a kept time of no length is spent whole on its one tick, and nothing is divided by it', () => {
    expect(keptShare(brief, brief.endAt!)).toBe(1);
    expect(Number.isFinite(keptShare(brief, brief.endAt!))).toBe(true);
  });
});

// THE WORD ON A WARNING TOO (the lead's word of Dec 7, 2026, 3:22 AM MT: "one line of src/contracts/world.ts,
// keptUntil said of a warning too: the pen is yours"; the scene's builder's row O1898, built in his FLIP
// c97c7aa1, src/scenes/level/patch-fades.ts): a land rule's patch that ran out is listed on through its
// card's harmless fade, an item of the kind warning with the rules' `endAt` and with `keptUntil`. On it the
// word is the FIRST tick the scene lists it no more, where on a kept shape it is the last it does; the
// sentence has to say both. The listing itself is the scene's, held by tests/scenes/level/snag-fade.test.ts.
const ROOT = path.resolve(__dirname, '../../..');
/** Two fills of this part, no numbers of the game: nought and the least step of a count. */
const NOUGHT = 0;
const ONCE = 1;
const KEPT_UNTIL_LINE = '  readonly keptUntil?: number | undefined;';
const FADE = '0.30 s harmless fade';
const FADE_FILE = 'game-plan/ENEMIES-behaviours.md';

/** The comment over a line of a file, as one run of words: the comment's stars, its ticks and its line ends taken out. */
function sentenceOver(file: string, line: string): string {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const at = text.indexOf(line);
  expect(at, `the line "${line.trim()}" in ${file}`).toBeGreaterThan(-ONCE);
  return text.slice(text.lastIndexOf('/**', at), at).replace(/^\s*\/?\*+\/?/gm, ' ').replace(/`/g, '').replace(/\s+/g, ' ').trim();
}

/** The number of the first line of a plan's file that holds the words, counted from one. */
function planLine(file: string, words: string): number {
  const line = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').findIndex((row) => row.includes(words)) + ONCE;
  expect(line, words).toBeGreaterThan(NOUGHT);
  return line;
}

describe('WorldItem.keptUntil on a warning: a land rule\'s patch in its harmless fade', () => {
  /** A patch in its fade: the rules ended it at `endAt`, the scene lists it on to the tick before `keptUntil`. */
  const patch = { kind: 'warning', endAt: SECOND, keptUntil: SECOND + SECOND } as WorldItem;

  it('the share of the fade reads as on a kept shape: nought at its first kept picture, under one at its last, by even steps', () => {
    const first = patch.endAt!;
    const last = patch.keptUntil! - ONCE;
    expect(keptShare(patch, first)).toBe(NOUGHT);
    expect(keptShare(patch, last)).toBeLessThan(ONCE);
    expect(keptShare(patch, last)).toBeGreaterThan(keptShare(patch, last - ONCE));
    expect(keptShare(patch, last) - keptShare(patch, last - ONCE)).toBeCloseTo(keptShare(patch, first + ONCE) - keptShare(patch, first));
  });

  it('the sentence over keptUntil says it of the kind warning too, which tick it is there, and the plan\'s line by number and in its words', () => {
    const said = sentenceOver('src/contracts/world.ts', KEPT_UNTIL_LINE);
    for (const words of [
      'kind warning', 'a land rule\'s patch', 'harmless fade', 'the FIRST tick the scene lists it no more', 'not the last it does',
      'sink.now less endAt over keptUntil less endAt', 'under 1 at its last', 'patch-fades.ts',
    ]) expect(said, words).toContain(words);
    expect(said).toContain(FADE);
    expect(said).toContain(`${path.basename(FADE_FILE)} l.${planLine(FADE_FILE, FADE)}`);
    expect(said).not.toContain('on a kept shape alone');
  });

  it('the kept shape\'s own sentence stands: the last tick the scene lists it, 0 at endAt and 1 at keptUntil', () => {
    const said = sentenceOver('src/contracts/world.ts', KEPT_UNTIL_LINE);
    for (const words of ['on a kept shape', 'the last tick the scene lists it', '0 at endAt and 1 at keptUntil', 'a reader divides by nothing']) expect(said, words).toContain(words);
  });
});
