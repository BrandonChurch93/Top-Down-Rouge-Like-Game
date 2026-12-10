// WHICH KEYS OF A LORD'S PART THE GAME EVER LAYS (tools/keys-laid.mjs, tools/lib/keys-laid.mjs): asked by the
// knight's painter, his mail of Dec 10, 2026, 11:38 AM MT, rows O1704 and O1650 of work/OWED.md: "its failing
// test: every key of assets-src/body-la1-castellan-vane/keys/index.json is laid by some ride".
// What is held: the ways the rider is steered, the count of a ride, the record and its faults (no rule is read
// and nothing is ridden for these); and THE KEPT RECORD of Castellan Vane, a key to a test: a key that a ride
// laid, and a key that none laid, each by its name. No test of this file rides the real loop: the record is
// ridden by the tool (`node tools/keys-laid.mjs --write`, minutes) and `--check` rides it again.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { WAYS, WAY_TO_ENTRY, inputsOf, keyOf, linesOf, neverLaid, overlayAnswer, recordFaults, recordOf, recordStale, recordsDiffer, tally } from '../../tools/lib/keys-laid.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own (the
 * lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a carried file; none rides the loop).
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const PART = 'body-la1-castellan-vane';
const KEPT = `tools/keys-laid/${PART}.json`;
const LIST = `assets-src/${PART}/keys/index.json`;

/** A state of the rules as far as the ways read it: the rider, the bodies, the clock, no overlay. */
const stateOf = (over: Record<string, unknown> = {}) => ({
  run: { overlay: null, gateTick: 0 }, clock: { tick: 0 }, rider: { pos: { x: 0, y: 0 } },
  enemies: [{ gone: false, form: 'boss', pos: { x: 3, y: 0 } }], ...over,
});
/** A grid, a rate and a round of the tests' own: no number of the game. */
const OF = { hz: 10, grid: 100, roundS: 4, ring: ['giant', 'boss'] };

describe('the answer to an overlay, as the bodies\' dev page gives it', () => {
  it('is none where no overlay stands, and no input before the overlay takes one', () => {
    expect(overlayAnswer(stateOf())).toBeNull();
    expect(overlayAnswer(stateOf({ run: { overlay: { kind: 'hand', inputFrom: 5, banishAsk: null, cards: [1] }, gateTick: 4 } }))).toEqual([]);
  });
  it('rises from a revive, goes through a chest by its first choice, and takes the first card of a hand', () => {
    const at = (overlay: Record<string, unknown>) => overlayAnswer(stateOf({ run: { overlay: { inputFrom: 0, banishAsk: null, ...overlay }, gateTick: 0 } }));
    expect(at({ kind: 'revive' })).toEqual([{ type: 'prompt', prompt: 'revive', rise: true }]);
    expect(at({ kind: 'chest', stage: 'reveal' })).toEqual([{ type: 'skip' }]);
    expect(at({ kind: 'chest', stage: 'choice', choices: ['a', 'b'] })).toEqual([{ type: 'prompt', prompt: 'chestChoice', choice: 'a' }]);
    expect(at({ kind: 'chest', stage: 'choice', choices: [] })).toEqual([{ type: 'prompt', prompt: 'chestChoice', choice: null }]);
    expect(at({ kind: 'chest', stage: 'collect' })).toEqual([{ type: 'prompt', prompt: 'chestCollect' }]);
    expect(at({ kind: 'hand', banishAsk: 2, cards: [1] })).toEqual([{ type: 'cancel' }]);
    expect(at({ kind: 'hand', cards: [] })).toEqual([{ type: 'skip' }]);
    expect(at({ kind: 'hand', cards: [1, 2] })).toEqual([{ type: 'pick', position: 0 }]);
  });
});

describe('the ways the rider is steered', () => {
  it('names each way with what it is for, and the way to the lord\'s entry is one of them', () => {
    expect(Object.keys(WAYS).length).toBeGreaterThan(1);
    for (const words of Object.values(WAYS)) expect(words.length).toBeGreaterThan(10);
    expect(Object.keys(WAYS)).toContain(WAY_TO_ENTRY);
  });
  it('goes at the lord, away from him, or round whatever he does', () => {
    expect(inputsOf('at', stateOf(), OF)).toEqual([{ type: 'steer', x: OF.grid, y: 0 }]);
    expect(inputsOf('away', stateOf(), OF)).toEqual([{ type: 'steer', x: -OF.grid, y: 0 }]);
    // the round at tick 0 bears along x, and a quarter of a turn on along y: the lord's place is not read
    expect(inputsOf('round', stateOf(), OF)).toEqual([{ type: 'steer', x: OF.grid, y: 0 }]);
    expect(inputsOf('round', stateOf({ clock: { tick: (OF.roundS * OF.hz) / 4 } }), OF)).toEqual([{ type: 'steer', x: 0, y: OF.grid }]);
    expect(inputsOf('round', stateOf({ enemies: [{ gone: false, form: 'boss', pos: { x: 0, y: -3 } }] }), OF)).toEqual([{ type: 'steer', x: OF.grid, y: 0 }]);
  });
  it('rides the round where no body of a ring lives, and reads no body that is gone', () => {
    const none = stateOf({ enemies: [{ gone: true, form: 'boss', pos: { x: 0, y: 3 } }, { gone: false, form: 'regular', pos: { x: 0, y: 3 } }] });
    for (const way of Object.keys(WAYS)) expect(inputsOf(way, none, OF), way).toEqual([{ type: 'steer', x: OF.grid, y: 0 }]);
  });
  it('stands where the rider stands on the lord, and puts no minus zero into an input', () => {
    const on = stateOf({ enemies: [{ gone: false, form: 'boss', pos: { x: 0, y: 0 } }] });
    expect(inputsOf('at', on, OF)).toEqual([{ type: 'steer', x: 0, y: 0 }]);
    const below = inputsOf('away', stateOf({ enemies: [{ gone: false, form: 'giant', pos: { x: 0, y: 2 } }] }), OF)[0] as { x: number; y: number };
    expect(Object.is(below.x, 0)).toBe(true);
    expect(below.y).toBe(-OF.grid);
  });
  it('answers an overlay before it steers, and refuses a way it does not know', () => {
    expect(inputsOf('at', stateOf({ run: { overlay: { kind: 'revive', inputFrom: 0 }, gateTick: 0 } }), OF)).toEqual([{ type: 'prompt', prompt: 'revive', rise: true }]);
    expect(() => inputsOf('meet', stateOf(), OF)).toThrow(/no way "meet"/);
  });
});

describe('the key a painter laid', () => {
  it('is the first name of the part that is no outline and no flash frame, without the word of a head', () => {
    expect(keyOf('part-a', ['shared/shadow', 'part-a/p1-guard-1', 'part-a/edge-p1-guard-1'])).toBe('p1-guard-1');
    expect(keyOf('part-a', ['part-a/edge-p1-guard-1', 'part-a/flash-p1-guard-1', 'part-a/p1-rest-1'])).toBe('p1-rest-1');
    expect(keyOf('part-a', ['part-a/nohead-p2-move-1'])).toBe('p2-move-1');
    expect(keyOf('part-a', ['part-a/head-p2-move-2'])).toBe('p2-move-2');
  });
  it('is none where the painter laid nothing of the part', () => {
    expect(keyOf('part-a', [])).toBe('');
    expect(keyOf('part-a', ['shared/shadow', 'part-ab/p1-guard-1'])).toBe('');
  });
});

describe('the count of a ride', () => {
  it('counts each key\'s ticks with its first and last and what the scene said of him, the ticks with no key and the ticks he was not handed', () => {
    const c = tally();
    c.note(3, 'p1-guard-1', 'approach/1');
    c.note(4, 'p1-guard-1', 'rest/1');
    c.note(5, 'p1-rest-1', 'rest/1');
    c.note(9, 'p1-guard-1', 'approach/1');
    c.note(10, '', 'dead/1');
    c.unseen();
    c.unseen();
    expect(c.done()).toEqual({
      handed: 5, unseen: 2, none: 1,
      keys: { 'p1-guard-1': { ticks: 3, first: 3, last: 9, said: ['approach/1', 'rest/1'] }, 'p1-rest-1': { ticks: 1, first: 5, last: 5, said: ['rest/1'] } },
    });
  });
});

/** A record of two rides over three keys, one of them laid by none, and one key laid that the list does not hold. */
const made = () => recordOf({
  part: 'part-a', look: 'enemy_a', level: 'LA1.10', seed: 1, window: 'wide', dataSet: 'abc', entryTick: 100, keys: ['b-1', 'a-1', 'c-1'],
  rides: [
    { way: 'at', ended: 'the run ended', ticks: 50, handed: 40, unseen: 10, none: 2, keys: { 'a-1': { ticks: 30, first: 0, last: 29, said: ['rest/1'] }, 'x-1': { ticks: 1, first: 30, last: 30, said: ['rest/1'] } } },
    { way: 'away', ended: 'the tool\'s own stop', ticks: 60, handed: 60, unseen: 0, none: 0, keys: { 'a-1': { ticks: 5, first: 0, last: 4, said: ['rest/1'] }, 'b-1': { ticks: 7, first: 5, last: 11, said: ['approach/1'] } } },
  ],
});

describe('the record of a part', () => {
  it('holds every key of the list with the ticks each ride laid it, the keys no ride laid, and a key laid that the list does not hold', () => {
    const r = made();
    expect(Object.keys(r.keys)).toEqual(['a-1', 'b-1', 'c-1']);
    expect(r.keys['a-1']).toEqual({ ticks: 35, by: { at: 30, away: 5 } });
    expect(r.keys['b-1']).toEqual({ ticks: 7, by: { away: 7 } });
    expect(r.keys['c-1']).toEqual({ ticks: 0, by: {} });
    expect(r.neverLaid).toEqual(['c-1']);
    expect(neverLaid(r)).toEqual(['c-1']);
    expect(r.strangers).toEqual(['x-1']);
    expect(r.rides.map((x) => [x.way, x.ticks, x.handed, x.unseen, x.none, x.keysLaid])).toEqual([['at', 50, 40, 10, 2, 2], ['away', 60, 60, 0, 0, 2]]);
  });
  it('names its faults against the tree: a key more or less than the list\'s, a list of the never laid that its counts do not give, a stranger, no ride', () => {
    const r = made();
    expect(recordFaults({ ...r, strangers: [] }, ['a-1', 'b-1', 'c-1'])).toEqual([]);
    expect(recordFaults(r, ['a-1', 'b-1', 'c-1']).join('\n')).toMatch(/laid the key x-1/);
    expect(recordFaults({ ...r, strangers: [] }, ['a-1', 'b-1', 'c-1', 'd-1']).join('\n')).toMatch(/holds the key d-1 and the record does not/);
    expect(recordFaults({ ...r, strangers: [] }, ['a-1', 'b-1']).join('\n')).toMatch(/record holds the key c-1 and the part's list does not/);
    expect(recordFaults({ ...r, strangers: [], neverLaid: [] }, ['a-1', 'b-1', 'c-1']).join('\n')).toMatch(/not what its counts say \(c-1\)/);
    expect(recordFaults({ ...r, strangers: [], rides: [] }, ['a-1', 'b-1', 'c-1']).join('\n')).toMatch(/names no ride/);
    expect(recordFaults(null, [])).toEqual(['the record holds no keys']);
  });
  it('says where it was ridden on another data set than the head\'s, which is no fault of the list', () => {
    expect(recordStale(made(), 'abc')).toBeNull();
    expect(recordStale(made(), 'abd')).toMatch(/ridden on the data set abc and the head's is abd/);
  });
  it('names where two rides part ways, and nothing where the second gave the first again', () => {
    const a = made(), b = made();
    expect(recordsDiffer(a, b)).toEqual([]);
    b.keys['b-1'] = { ticks: 8, by: { away: 8 } };
    b.entryTick = 101;
    const d = recordsDiffer(a, b);
    expect(d).toHaveLength(2);
    expect(d[0]).toMatch(/^entryTick: kept 100, ridden 101$/);
    expect(d[1]).toMatch(/^b-1: kept .*"ticks":7.*ridden .*"ticks":8/);
  });
  it('prints each ride, each key with its ticks by the way, and the keys laid by no ride', () => {
    const lines = linesOf(made());
    expect(lines[0]).toMatch(/^keys laid: part-a \(enemy_a\), level LA1\.10, seed 1, window wide, data set abc; he enters at tick 100$/);
    expect(lines.filter((l) => l.startsWith('  ride "'))).toHaveLength(2);
    expect(lines.find((l) => /^ {2}a-1 /.test(l))).toMatch(/30\s+5\s+35$/);
    expect(lines.find((l) => /^ {2}c-1 /.test(l))).toMatch(/0\s+0\s+0$/);
    expect(lines[lines.length - 1]).toBe('keys laid: 1 of the 3 keys are laid by NO ride: c-1');
    const all = made();
    all.keys['c-1'] = { ticks: 1, by: { at: 1 } };
    all.neverLaid = [];
    expect(linesOf(all).pop()).toBe('keys laid: every one of the 3 keys is laid by some ride');
  });
});

/**
 * THE KEYS OF CASTELLAN VANE THAT NO RIDE OF THE KEPT RECORD LAYS, each with what the rides did not do. The
 * list is the record's own `neverLaid`, held here by name so that a key that comes to be laid (or one that is
 * laid no more) turns a test red and is looked at; its one row of tests/tools/skips.list.ts names the row of
 * the mappers' list, O2758 (the keeper's mail of Dec 10, 2026, 12:00 PM MT). The words are READ off lordPoseAt and off the record's counts, not proved of the rules:
 * whether the rules can ever reach such a key is the lords' builder's to say. A key's name, no number.
 */
const OWED: Readonly<Record<string, string>> = {
  // laid only where he stands open in the recovery of a card whose part holds no open set of its own
  // (src/world/bodies/lord.ts, lordPoseAt, 'recovery'): every card that opened him in these rides holds one
  'p1-open-1': 'his phase\'s plain open key: every card that opened him holds its own',
  'p2-open-1': 'his phase\'s plain open key: every card that opened him holds its own',
  'p3-open-1': 'his phase\'s plain open key: every card that opened him holds its own',
  // he walked in his first and third phase and never in his second
  'p2-move-1': 'he never walked in his second phase',
  'p2-move-2': 'he never walked in his second phase',
  // a card's closed recovery: in these rides the card always opened him there
  'p2-v2-rec-1': 'the thrust never recovered closed in his second phase',
  'p3-v4-rec-1': 'the Last Gate never recovered closed',
};

describe('the kept record of Castellan Vane (tools/keys-laid/body-la1-castellan-vane.json)', () => {
  const record = existsSync(join(ROOT, KEPT)) ? JSON.parse(readFileSync(join(ROOT, KEPT), 'utf8')) : null;
  const keys: string[] = existsSync(join(ROOT, LIST)) ? Object.keys(JSON.parse(readFileSync(join(ROOT, LIST), 'utf8')).keys) : [];

  it('stands, of his part and his level, ridden in every way the tool knows, and holds every key of his painter\'s list and no other', () => {
    expect(record, KEPT).not.toBeNull();
    expect(keys.length).toBeGreaterThan(0);
    expect(record.part).toBe(PART);
    expect(record.rides.map((r: { way: string }) => r.way)).toEqual(Object.keys(WAYS));
    expect(recordFaults(record, keys)).toEqual([]);
  });

  it('names as owed the keys its rides never laid, those and no other', () => {
    expect(record, KEPT).not.toBeNull();
    expect(Object.keys(OWED).sort()).toEqual(record.neverLaid);
  });

  for (const key of keys.filter((k) => !Object.hasOwn(OWED, k)).sort()) {
    it(`the key ${key} is laid by some ride`, () => {
      expect(record.keys[key].ticks).toBeGreaterThan(0);
    });
  }
  for (const key of Object.keys(OWED).sort()) {
    it.fails(`EXPECTED FAIL O2758 (no ride of the kept record lays it: ${OWED[key]}): the key ${key} is laid by some ride`, () => {
      expect(record.keys[key].ticks).toBeGreaterThan(0);
    });
  }
});
