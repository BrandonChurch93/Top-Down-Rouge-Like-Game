// The rides of a judged set ridden by several processes at once (`node tools/judged.mjs --set <units> --jobs n`;
// tools/lib/judged-jobs.mjs). The set's own order of asking, keeping and passing over is not touched: it asks
// the pool where it rode itself. Held here, with no ride ridden: the word, the pool (each ride once, at most
// `jobs` at once, a ride asked for itself before one asked ahead, a fault heard where the ride is awaited), the
// hand (a process that answers with the structured clone of what it made, and whose death is a fault that
// names it), and the command's refusals. That a set made with `--jobs` is the set made without is MEASURED on
// the command itself and said in the builder's record: it rides for many minutes and is no test's work.
import { afterAll, describe, expect, it, vi } from 'vitest';
import './not-judged.setup';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { childHand, jobsOf, rideKey, ridePool } from '../../tools/lib/judged-jobs.mjs';
import { PLAN, TRIES, WORDS, apartOf, apartTriesOf, apartTriesSeed } from '../../tools/judged.mjs';

/**
 * The time a test of this file may take, in milliseconds, a number of this file's own and no number of the
 * game: its tests start processes (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 60,000 for such a
 * test, none on the runner's own limit).
 */
const READ_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: READ_LIMIT_MS, hookTimeout: READ_LIMIT_MS });

const ROOT = join(import.meta.dirname, '../..');

/** A made-up ask: this test's own names, no level or seed of the game. */
const ask = (seed: number, window = 'made-window') => ({ level: 'MADE.1', rider: 'made-rider', seed, window });

/** A hand that rides nothing: each ride stands open until the test ends it by its seed. */
function madeHands() {
  const open = new Map<number, { resolve: (made: unknown) => void; reject: (e: Error) => void }>();
  const order: number[] = [];
  let opened = 0;
  let closedHands = 0;
  let dead = false;
  const hand = () => {
    opened += 1;
    let alive = true;
    return {
      ride(a: { seed: number }) {
        order.push(a.seed);
        return new Promise<unknown>((resolve, reject) => {
          open.set(a.seed, {
            resolve,
            reject: (e: Error) => { if (dead) alive = false; reject(e); },
          });
        });
      },
      alive: () => alive,
      close() { closedHands += 1; },
    };
  };
  return {
    hand,
    order,
    end: (seed: number, made: unknown = { seed }) => open.get(seed)!.resolve(made),
    fail: (seed: number, words: string, dies = false) => { dead = dies; open.get(seed)!.reject(new Error(words)); dead = false; },
    opened: () => opened,
    closed: () => closedHands,
  };
}

/** The turn of the pool's own promises: what was ended is heard, and the next ride is given to a hand. */
const turn = async () => { for (let i = 0; i < 5; i++) await Promise.resolve(); };

describe('the word --jobs of a set', () => {
  it('is 1 where it is not given, and a whole number from 1 up where it is', () => {
    expect(jobsOf(undefined)).toBe(1);
    expect(jobsOf('1')).toBe(1);
    expect(jobsOf('4')).toBe(4);
  });

  it('refuses what is no whole number from 1 up, naming what was given', () => {
    for (const word of ['0', '-2', '1.5', 'four', '', '3x', true]) {
      expect(() => jobsOf(word), String(word)).toThrow(/--jobs is a whole number from 1 up/);
      expect(() => jobsOf(word), String(word)).toThrow(String(word));
    }
  });

  it('is a word of the command that takes a value, and the hand\'s word stands alone', () => {
    expect(WORDS.jobs).toBe('value');
    expect(WORDS['ride-hand']).toBe('alone');
  });
});

describe('the pool of the rides of a set', () => {
  it('knows a ride by all it is asked: the level, the rider, the seed and the window', () => {
    expect(rideKey(ask(1))).toBe(rideKey(ask(1)));
    const others = [ask(2), ask(1, 'other-window'), { ...ask(1), level: 'MADE.2' }, { ...ask(1), rider: 'other-rider' }];
    for (const other of others) expect(rideKey(other)).not.toBe(rideKey(ask(1)));
  });

  it('rides a ride once however often it is asked, and gives each asker what it made', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 2, open: hands.hand });
    const first = pool.ask(ask(1));
    const again = pool.ask(ask(1));
    expect(again).toBe(first);
    await turn();
    hands.end(1, { made: 'one' });
    expect(await first).toEqual({ made: 'one' });
    expect(await pool.ask(ask(1))).toEqual({ made: 'one' });
    expect(hands.order).toEqual([1]);
    expect(pool.counts().ridden).toBe(1);
  });

  it('rides at most `jobs` rides at once, opens no more hands than that, and goes on in the order asked', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 2, open: hands.hand });
    const all = [1, 2, 3, 4, 5].map((seed) => pool.ask(ask(seed)));
    await turn();
    expect(hands.order).toEqual([1, 2]);
    expect(pool.counts()).toEqual({ ridden: 2, hands: 2, waits: 3 });
    hands.end(2);
    await turn();
    expect(hands.order).toEqual([1, 2, 3]);
    hands.end(1);
    hands.end(3);
    await turn();
    expect(hands.order).toEqual([1, 2, 3, 4, 5]);
    hands.end(4);
    hands.end(5);
    expect((await Promise.all(all)).map((m) => (m as { seed: number }).seed)).toEqual([1, 2, 3, 4, 5]);
    expect(hands.opened()).toBe(2);
  });

  it('with one hand rides one ride after another', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 1, open: hands.hand });
    void pool.ask(ask(1));
    void pool.ask(ask(2));
    await turn();
    expect(hands.order).toEqual([1]);
    hands.end(1);
    await turn();
    expect(hands.order).toEqual([1, 2]);
    expect(hands.opened()).toBe(1);
  });

  it('lets a ride asked for itself go before every ride asked ahead, whenever the ahead one was asked', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 1, open: hands.hand });
    void pool.ask(ask(1));
    void pool.ask(ask(7), { ahead: true });
    void pool.ask(ask(8), { ahead: true });
    void pool.ask(ask(2));
    await turn();
    hands.end(1);
    await turn();
    expect(hands.order).toEqual([1, 2]);
    hands.end(2);
    await turn();
    expect(hands.order).toEqual([1, 2, 7]);
  });

  it('makes a ride asked ahead one asked for itself when the set does ask it', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 1, open: hands.hand });
    void pool.ask(ask(1));
    const ahead = pool.ask(ask(7), { ahead: true });
    void pool.ask(ask(8), { ahead: true });
    void pool.ask(ask(2));
    expect(pool.ask(ask(8))).not.toBe(ahead);
    await turn();
    hands.end(1);
    await turn();
    // 8 was asked before 2 and is asked for itself now: it goes first; 7 stays ahead and goes last.
    expect(hands.order).toEqual([1, 8]);
    hands.end(8);
    await turn();
    hands.end(2);
    await turn();
    expect(hands.order).toEqual([1, 8, 2, 7]);
    // An ask ahead of a ride already asked for itself does not send it back.
    void pool.ask(ask(2), { ahead: true });
    expect(pool.counts().ridden).toBe(4);
  });

  it('gives a ride\'s fault to the one who awaits it, in the ride\'s own words, and rides on', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 1, open: hands.hand });
    const bad = pool.ask(ask(1));
    const good = pool.ask(ask(2));
    await turn();
    hands.fail(1, 'The ride of MADE.1 does not play again from its file: made-up words');
    await expect(bad).rejects.toThrow('The ride of MADE.1 does not play again from its file: made-up words');
    await turn();
    hands.end(2);
    expect(await good).toEqual({ seed: 2 });
    // Asked again, the fault is the same one: the ride is not ridden a second time.
    await expect(pool.ask(ask(1))).rejects.toThrow('made-up words');
    expect(hands.order).toEqual([1, 2]);
  });

  it('does not end the command by the fault of a ride asked ahead that nobody awaits', async () => {
    const unheard: unknown[] = [];
    const hear = (e: unknown) => { unheard.push(e); };
    process.on('unhandledRejection', hear);
    try {
      const hands = madeHands();
      const pool = ridePool({ jobs: 1, open: hands.hand });
      void pool.ask(ask(9), { ahead: true });
      await turn();
      hands.fail(9, 'a fault nobody waits for');
      await new Promise((r) => setTimeout(r, 20));
      expect(unheard).toEqual([]);
    } finally {
      process.off('unhandledRejection', hear);
    }
  });

  it('opens a new hand in the place of one that died, for the rides after it', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 1, open: hands.hand });
    const lost = pool.ask(ask(1));
    const next = pool.ask(ask(2));
    await turn();
    hands.fail(1, 'A process that rode for the set ended before its ride did (made-up)', true);
    await expect(lost).rejects.toThrow('ended before its ride did');
    await turn();
    expect(hands.opened()).toBe(2);
    hands.end(2);
    expect(await next).toEqual({ seed: 2 });
  });

  it('closed, closes every hand, rides nothing that still waits and takes no ask', async () => {
    const hands = madeHands();
    const pool = ridePool({ jobs: 2, open: hands.hand });
    for (const seed of [1, 2, 3]) void pool.ask(ask(seed));
    await turn();
    pool.close();
    expect(hands.closed()).toBe(2);
    hands.end(1);
    await turn();
    expect(hands.order).toEqual([1, 2]);
    expect(() => pool.ask(ask(4))).toThrow(/closed/);
  });

  it('refuses a count of hands that is no whole number from 1 up', () => {
    for (const jobs of [0, -1, 1.5, Number.NaN]) expect(() => ridePool({ jobs, open: () => { throw new Error('never opened'); } })).toThrow(/whole number of hands/);
  });
});

describe('a hand of the pool, a process', () => {
  const dir = mkdtempSync(join(tmpdir(), 'judged-jobs-'));
  afterAll(() => rmSync(dir, { recursive: true, force: true }));
  /** A made-up command that answers as a hand does: what it is asked, with values a text would lose. */
  const script = join(dir, 'hand.mjs');
  writeFileSync(script, [
    'process.on("message", (m) => {',
    '  if (m.ask.seed === 13) { console.error("made-up last words"); process.exit(3); }',
    '  if (m.ask.seed === 7) { process.send({ error: "the ride of seed 7 lacks: made-up" }); return; }',
    '  process.send({ made: { ask: m.ask, pid: process.pid, word: process.argv[2], list: [Number.NaN, -0, undefined, 0.1 + 0.2], none: undefined, map: new Map([["a", 1]]) } });',
    '});',
    'process.on("disconnect", () => process.exit(0));',
  ].join('\n'));

  it('answers with what its process made, a number, a missing field and a list as they were, one ride after another', async () => {
    const hand = childHand(script, ['--made-word']);
    try {
      const one = await hand.ride(ask(1)) as { ask: object; pid: number; word: string; list: unknown[]; none?: unknown; map: Map<string, number> };
      expect(one.ask).toEqual(ask(1));
      expect(one.pid).not.toBe(process.pid);
      expect(one.word).toBe('--made-word');
      expect(Number.isNaN(one.list[0])).toBe(true);
      expect(Object.is(one.list[1], -0)).toBe(true);
      expect(one.list[2]).toBeUndefined();
      expect(one.list[3]).toBe(0.1 + 0.2);
      expect(Object.hasOwn(one, 'none')).toBe(true);
      expect(one.map.get('a')).toBe(1);
      const two = await hand.ride(ask(2)) as { ask: object; pid: number };
      expect(two.ask).toEqual(ask(2));
      expect(two.pid).toBe(one.pid);
      expect(hand.alive()).toBe(true);
    } finally {
      hand.close();
    }
  });

  it('gives a ride\'s fault in the ride\'s own words and lives on', async () => {
    const hand = childHand(script, []);
    try {
      await expect(hand.ride(ask(7))).rejects.toThrow('the ride of seed 7 lacks: made-up');
      expect(hand.alive()).toBe(true);
      expect((await hand.ride(ask(2)) as { ask: object }).ask).toEqual(ask(2));
    } finally {
      hand.close();
    }
  });

  it('names its own end where it dies under a ride, with its last words, and takes no ride after', async () => {
    const hand = childHand(script, []);
    try {
      await expect(hand.ride(ask(13))).rejects.toThrow(/ended before its ride did \(exit code 3\): made-up last words/);
      expect(hand.alive()).toBe(false);
      await expect(hand.ride(ask(1))).rejects.toThrow(/has ended .* and takes no ride/);
    } finally {
      hand.close();
    }
  });

  it('rides in a pool: three rides by two processes, each once', async () => {
    const opened: ReturnType<typeof childHand>[] = [];
    const pool = ridePool({ jobs: 2, open: () => { const h = childHand(script, []); opened.push(h); return h; } });
    try {
      const made = await Promise.all([1, 2, 3].map((seed) => pool.ask(ask(seed)))) as { ask: { seed: number }; pid: number }[];
      expect(made.map((m) => m.ask.seed)).toEqual([1, 2, 3]);
      expect(new Set(made.map((m) => m.pid)).size).toBe(2);
      expect(opened.length).toBe(2);
    } finally {
      pool.close();
    }
  });
});

describe('the seeds a set asks of the pool before it comes to them, for a view that rides apart', () => {
  // With `--jobs` the set asks the first seed after the one seed for every view that rides apart, and, while it
  // waits for a seed, the seed after it AHEAD. Both ask by one rule (apartTriesSeed): a seed is asked where the
  // view would try it, by the count of its own line of the plan where it holds one (the lead's word of Dec 9,
  // 2026, 9:20 PM MT: "a cap on the tries written in the table") and by the command's word else. So no hand
  // rides a seed the view never tries, and the seeds of a view with its own count are ridden ahead to its end.
  const plan = PLAN as Record<string, { views: Record<string, string>, apart?: Record<string, { rider: string, tries?: number }> }>;

  it('asks a seed where the view tries it: from the first to the last of its own count, or of the word\'s', () => {
    let withCount = 0;
    let withWord = 0;
    for (const [unit, p] of Object.entries(plan)) {
      for (const [view, line] of Object.entries(p.apart ?? {})) {
        const tries = apartTriesOf(unit, view, TRIES);
        expect(apartTriesSeed(unit, view, 0, TRIES), `${unit}.${view}`).toBe(false);
        expect(apartTriesSeed(unit, view, 1, TRIES), `${unit}.${view}`).toBe(true);
        expect(apartTriesSeed(unit, view, tries, TRIES), `${unit}.${view}`).toBe(true);
        expect(apartTriesSeed(unit, view, tries + 1, TRIES), `${unit}.${view}`).toBe(false);
        if (line.tries !== undefined) {
          // The table's count stands over the word, fewer or more: the seed after the word's last is asked, and
          // the seed after the table's last is not, though the word would reach it.
          expect(apartTriesSeed(unit, view, line.tries, 1), `${unit}.${view}`).toBe(true);
          expect(apartTriesSeed(unit, view, line.tries + 1, line.tries + 2), `${unit}.${view}`).toBe(false);
          withCount += 1;
        } else {
          expect(apartTriesSeed(unit, view, 2, 1), `${unit}.${view}`).toBe(false);
          expect(apartTriesSeed(unit, view, TRIES + 2, TRIES + 2), `${unit}.${view}`).toBe(true);
          withWord += 1;
        }
      }
    }
    expect(withCount).toBeGreaterThan(0);
    expect(withWord).toBeGreaterThan(0);
  });

  it('asks no seed for a view that rides on the one seed', () => {
    const plain = Object.entries(plan).flatMap(([unit, p]) => Object.keys(p.views).filter((view) => apartOf(unit, view) === null).map((view) => ({ unit, view })));
    expect(plain.length).toBeGreaterThan(0);
    for (const { unit, view } of plain) expect(apartTriesSeed(unit, view, 1, TRIES), `${unit}.${view}`).toBe(false);
  });

  it('is the rule the set asks by, in both places', () => {
    const code = readFileSync(join(ROOT, 'tools/judged.mjs'), 'utf8');
    const asks = code.split('\n').filter((line) => line.includes('void pool.ask(') && line.includes('apart'));
    expect(asks.length).toBeGreaterThan(1);
    for (const line of asks) expect(line).toContain('apartTriesSeed(');
  });
});

describe('the command, asked for jobs', () => {
  const run = (...words: string[]) => spawnSync(process.execPath, ['tools/judged.mjs', ...words], { cwd: ROOT, encoding: 'utf8' });

  it('refuses a count that is no whole number from 1 up before anything is ridden', () => {
    for (const word of ['0', 'two']) {
      const r = run('--set', 'made-unit', '--trial', join(tmpdir(), 'judged-jobs-never'), '--jobs', word);
      expect(r.status).toBe(1);
      expect(r.stderr).toContain('--jobs is a whole number from 1 up');
      expect(r.stdout).toBe('');
    }
  });

  it('takes --jobs with --set alone: a check reads and a kept ride is one ride', () => {
    const check = run('--check', '--jobs', '2');
    expect(check.status).toBe(1);
    expect(check.stderr).toContain('--check takes no other word');
    const ride = run('--ride', 'MADE.1', '--rider', 'made-rider', '--jobs', '2');
    expect(ride.status).toBe(1);
    expect(ride.stderr).toContain('--jobs');
    const bare = run('--jobs', '2');
    expect(bare.status).toBe(1);
    expect(bare.stderr).toContain('Usage');
  });

  it('keeps the hand\'s word to itself: it goes with no other word', () => {
    const r = run('--ride-hand', '--set', 'made-unit');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('--ride-hand goes with no other word');
    expect(r.stdout).toBe('');
    // Started by hand it has no one to answer, and says so before it opens the rules.
    const alone = run('--ride-hand');
    expect(alone.status).toBe(1);
    expect(alone.stderr).toContain('--ride-hand');
    expect(alone.stderr).toContain('--jobs');
    expect(alone.stdout).toBe('');
  });
});
