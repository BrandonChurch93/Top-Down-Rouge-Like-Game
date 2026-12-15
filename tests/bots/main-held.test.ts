// The head's word on the main a tree holds (bots/main-held.ts; the lead's word of Dec 9, 2026, 2:26 PM MT). A
// made git answers here: names of commits, no number of the game.
import { describe, expect, it } from 'vitest';
import { GATE_LEVEL, comparable, tablePath } from '../../bots/command';
import { LANDING, mainHeld, rulesLine } from '../../bots/main-held';
import type { GitWord } from '../../bots/main-held';
import { FAR, HELD_ALONE, REF, heldOn } from '../../bots/main-held';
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
    // The gate's committed table names main by its first letters alone where it was made before this mend, and whole where it was made anew after it (it is made anew when the data set moves).
    // PICK (the lead's ruling RB2 of Dec 10, 2026, 12:05 AM MT, "the table stands, the test yields", names not what the clause holds of a table that names main whole): in
    // whichever form the table names it, the table compares the same with another commit in main's place, whole and by its first letters as git shortens one. To undo: hold one form alone.
    const committed = read(tablePath(GATE_LEVEL)).split('\n').find((l) => l.includes('The tree holds main '))!;
    const named = /The tree holds main ([0-9a-f]+);/.exec(committed)![1]!;
    expect(named.length).toBeLessThanOrEqual(NEW.length);
    const short = NEW.slice(0, gitOf(OLD, NEW)('log', '-1', '--format=%h', '--', 'src/sim/rider').length);
    expect(short.length).toBeLessThan(NEW.length);
    for (const other of [NEW, short]) {
      expect(other).not.toBe(named);
      expect(comparable(committed.replace(named, other))).toEqual(comparable(committed));
    }
  }, PACK_MS);
});

/**
 * A made history for the cure of Dec 10 (the lead's word RB15): main's first line of parents, the oldest
 * first, and beside it a line of one's own that left main at `LEFT` and that main took in above it. Names
 * of commits, no number of the game.
 */
const MAIN = ['d', 'e', 'f'].map((letter) => letter.repeat(OLD.length));
const [LEFT, TOOK, TIP] = MAIN as [string, string, string];
const OWN_HEAD = '9'.repeat(OLD.length);

/**
 * A git of that history. HEAD is `head`; `under` names the commits of main's line under HEAD; the clone's
 * ref stands at `ref` ('' for none), the remote says `far` ('' for no net), and the clone holds the commits
 * of `has`. The merge base of HEAD with a tip is HEAD itself where main took HEAD in, else the newest of
 * main's line under HEAD. A name of `names` is answered for as the commit it names: a name the clone holds.
 */
function historyOf(spec: { head: string; under: readonly string[]; ref: string; far: string; has: readonly string[]; landing?: string; names?: Readonly<Record<string, string>> }, asked: string[][] = []): GitWord {
  const tipOf = (name: string): string => (name === REF ? spec.ref : (spec.names?.[name] ?? name));
  const heldBy = (tip: string): string => [...MAIN.slice(0, MAIN.indexOf(tip) + 1)].reverse().find((c) => spec.under.includes(c)) ?? '';
  return (...all) => {
    asked.push(all);
    const words = all[0] === HELD_ALONE ? all.slice(1) : all;
    if (words[0] === FAR[0]) return spec.far === '' ? '' : `${spec.far}\t${FAR[FAR.length - 1]}`;
    if (words[0] === 'merge-base' && words[1] === 'HEAD') {
      const tip = tipOf(words[2]!);
      if (tip === '' || !spec.has.includes(tip)) return '';
      return spec.head === OWN_HEAD && MAIN.indexOf(tip) >= MAIN.indexOf(TOOK) ? OWN_HEAD : heldBy(tip);
    }
    if (words[0] === 'merge-base') return MAIN[Math.min(MAIN.indexOf(words[1]!), MAIN.indexOf(words[2]!))] ?? '';
    if (words[0] === 'rev-list') {
      const tip = tipOf(words[words.length - 2]!);
      return spec.has.includes(tip) ? String(MAIN.indexOf(tip) - MAIN.indexOf(heldBy(tip))) : '';
    }
    if (words[0] === 'rev-parse') {
      const [, name, down] = /^(.+)~([0-9]+)\^\{commit\}$/.exec(words[words.length - 1]!)!;
      return MAIN[MAIN.indexOf(tipOf(name!)) - Number(down)] ?? '';
    }
    if (words[0] === 'log' && words.some((w) => w.startsWith('--grep='))) return spec.landing ?? '';
    return '';
  };
}

describe('the main a tree holds, by main\'s first line of parents (the cure of Dec 10)', () => {
  it('names main\'s tip for a tree over a landing that has no landing\'s words, the clone\'s ref landings behind', () => {
    // The fault of the fourth landing: the ref stale, the newest landing by its words old, the remote's tip held by the clone.
    const git = historyOf({ head: 'over the tip', under: MAIN, ref: LEFT, far: TIP, has: MAIN, landing: LEFT });
    expect(mainHeld(git)).toBe(TIP);
    expect(rulesLine(git, ['rider'])).toContain(`The tree holds main ${TIP};`);
  }, PACK_MS);

  it('names the main a line left, not the line\'s own head, once main has taken that head in', () => {
    // The second fault: the merge base of such a head with main is the head itself.
    const taken = { head: OWN_HEAD, under: [LEFT], has: [...MAIN, OWN_HEAD], landing: LEFT };
    expect(mainHeld(historyOf({ ...taken, ref: LEFT, far: TIP }))).toBe(LEFT);
    expect(mainHeld(historyOf({ ...taken, ref: TIP, far: '' }))).toBe(LEFT);
    expect(mainHeld(historyOf({ ...taken, ref: TIP, far: '', landing: '' }))).toBe(LEFT);
    expect(heldOn(historyOf({ ...taken, ref: TIP, far: '' }), REF, OWN_HEAD)).toBe(LEFT);
  }, PACK_MS);

  it('falls back on the ref and the words with no net, and where the clone does not hold the remote\'s tip', () => {
    const stale = { head: 'over the tip', under: MAIN, ref: LEFT, landing: TOOK };
    expect(mainHeld(historyOf({ ...stale, far: '', has: MAIN }))).toBe(TOOK);
    expect(mainHeld(historyOf({ ...stale, far: TIP, has: [LEFT, TOOK] }))).toBe(TOOK);
    expect(mainHeld(historyOf({ ...stale, far: 'no sha at all', has: MAIN, names: { no: TIP } }))).toBe(TOOK);
    // A git that answers none of the new questions gives the base it was handed.
    expect(heldOn(gitOf(MID, NEW), REF, MID)).toBe(MID);
  }, PACK_MS);

  it('asks the remote for its ref and fetches nothing: every question on the remote\'s tip forbids a fetch', () => {
    const asked: string[][] = [];
    mainHeld(historyOf({ head: 'over the tip', under: MAIN, ref: LEFT, far: TIP, has: MAIN }, asked));
    expect(asked).toContainEqual([...FAR]);
    // Every question that names the remote's tip but the last compare of two commits found under HEAD.
    const onTip = asked.filter((words) => words.some((w) => w.includes(TIP)) && (words[0] !== 'merge-base' || words.includes('HEAD')));
    expect(onTip.length).toBeGreaterThan(0);
    for (const words of onTip) expect(words[0]).toBe(HELD_ALONE);
    expect(asked.some((words) => words.includes('fetch') || words.includes('pull'))).toBe(false);
  }, PACK_MS);
});
