// The head's word on the main a tree holds (bots/main-held.ts; the lead's word of Dec 9, 2026, 2:26 PM MT). A
// made git answers here: names of commits, no number of the game.
import { describe, expect, it } from 'vitest';
import { GATE_LEVEL, comparable, tablePath } from '../../bots/command';
import { LANDING, mainHeld, rulesLine } from '../../bots/main-held';
import type { GitWord } from '../../bots/main-held';
import { read } from './files';
import { PACK_MS } from './limits';

/** Made commits, the oldest first: each lies under those after it. */
const LINE = ['a'.repeat(40), 'b'.repeat(40), 'c'.repeat(40)] as const;
const [OLD, MID, NEW] = LINE;

/** A git whose `origin/main` ref gives `byRef` and whose newest landing under HEAD is `byLanding`. */
function gitOf(byRef: string, byLanding: string, asked: string[][] = []): GitWord {
  return (...words) => {
    asked.push(words);
    if (words[0] === 'merge-base' && words[1] === 'HEAD') return byRef;
    if (words[0] === 'merge-base') return LINE[Math.min(LINE.indexOf(words[1] as typeof OLD), LINE.indexOf(words[2] as typeof OLD))] ?? '';
    if (words[0] === 'log' && words.some((w) => w.startsWith('--grep='))) return byLanding;
    if (words[0] === 'log') return `${words[words.length - 1]!.replace('src/sim/', '')}123`.padEnd(9, '0').slice(0, 9);
    return '';
  };
}

describe('the main a tree holds', () => {
  it('is the newer of the ref\'s merge base and the newest landing under HEAD, whichever of them is stale', () => {
    // The fault of Dec 9: a clone that fetches by sha alone, its ref landings behind.
    expect(mainHeld(gitOf(OLD, NEW))).toBe(NEW);
    // A landing worded another way: the ref's is the newer.
    expect(mainHeld(gitOf(NEW, MID))).toBe(NEW);
    expect(mainHeld(gitOf(MID, MID))).toBe(MID);
  }, PACK_MS);

  it('takes the one git gives where it gives one, and says nothing where it gives none', () => {
    expect(mainHeld(gitOf('', MID))).toBe(MID);
    expect(mainHeld(gitOf(MID, ''))).toBe(MID);
    expect(mainHeld(gitOf('', ''))).toBe('');
    expect(rulesLine(gitOf('', ''), ['rider'])).toBe('');
  }, PACK_MS);

  it('seeks the landing by the words main\'s landings open with, under HEAD', () => {
    const asked: string[][] = [];
    mainHeld(gitOf(OLD, NEW, asked));
    expect(asked).toContainEqual(['log', '-1', '--format=%H', `--grep=${LANDING}`, 'HEAD']);
    expect(new RegExp(LANDING).test(`Land round T61 on main: merge ${NEW}`)).toBe(true);
    expect(new RegExp(LANDING).test(`Trial t61: merge ${NEW} into trial`)).toBe(false);
  }, PACK_MS);

  it('names it whole in the head\'s line, in words the comparison of two tables reads commits apart', () => {
    const line = rulesLine(gitOf(OLD, NEW), ['rider', 'field']);
    expect(line).toContain(`The tree holds main ${NEW};`);
    expect(line).not.toContain(OLD);
    const other = rulesLine(gitOf(MID, MID), ['rider', 'field']);
    expect(other).not.toBe(line);
    expect(comparable(other)).toEqual(comparable(line));
    // The gate's committed table, made before this mend with the main's first letters alone, compares the same with the whole sha in their place.
    const committed = read(tablePath(GATE_LEVEL)).split('\n').find((l) => l.includes('The tree holds main '))!;
    const short = /The tree holds main ([0-9a-f]+);/.exec(committed)![1]!;
    expect(short.length).toBeLessThan(NEW.length);
    expect(comparable(committed.replace(short, NEW))).toEqual(comparable(committed));
  }, PACK_MS);
});
