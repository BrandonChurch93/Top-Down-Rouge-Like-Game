// The Phase 2 gate's readers (tools/lib/gate2.mjs), each on records and texts of the test's own: none stands
// on what the repo holds today, but for the last block, which asks only that the plan's files still give the
// readers something to read.
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { describe, expect, it, vi } from 'vitest';
import { crc32, pictureFacts } from '../../tools/lib/png.mjs';
import * as g from '../../tools/lib/gate2.mjs';
import * as gate from '../../tools/gate.mjs';
import { faultsOf, lay, ledgerLines, listRows, OPEN, toTsv } from '../../tools/known-items.mjs';
import { PACKS, testFiles, verdict } from '../../tools/packs.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const read = (rel: string) => readFileSync(join(ROOT, rel), 'utf8');
const t = (file: string, titles: string[], status = 'passed') => ({ file, titles, status });

describe('M15, the search for a key or a password in one text', () => {
  // Every text of this block is laid of pieces, so that this file holds nothing the search finds.
  const named = ['const PASS', "= 'courtier.arch_pass_s';"].join(' ');
  const secret = ['pass', 'word = "', 'q7'.repeat(8), '";'].join('');
  const names = new Set(['courtier.arch_pass_s', 'courtier.arch_mouth_L']);
  it('reads a name of the data set to a constant named PASS as no secret', () => {
    expect(g.keysIn(`// a card\n${named}\n`, names)).toEqual([]);
  });
  it('is as wide as it was where the value is no name of the data', () => {
    expect(g.keysIn(`// a card\n${named}\n`)).toEqual([{ what: g.KEY_SET_TO_VALUE, line: 2 }]);
    expect(g.keysIn(`// a card\n${named}\n`, new Set(['courtier.arch_mouth_L']))).toEqual([{ what: g.KEY_SET_TO_VALUE, line: 2 }]);
    expect(g.keysIn(`${secret}\n`, names)).toEqual([{ what: g.KEY_SET_TO_VALUE, line: 1 }]);
  });
  it('goes on past a name of the data to the secret behind it', () => {
    expect(g.keysIn(`${named}\n\n${secret}\n`, names)).toEqual([{ what: g.KEY_SET_TO_VALUE, line: 3 }]);
  });
  it('finds the other kinds whatever the names', () => {
    const block = ['-----BEGIN RSA', 'PRIVATE KEY-----'].join(' ');
    const token = ['gh', 'p_', 'a1'.repeat(18)].join('');
    expect(g.keysIn(`first\n${block}\n${token}\n`, new Set([block, token])).map((h) => `${h.what}, line ${h.line}`))
      .toEqual(['a private key block, line 2', 'a GitHub token, line 3']);
    expect(g.keysIn('nothing here\n', names)).toEqual([]);
  });
  it('finds nothing in its own source and in this file', () => {
    const settings = new Set(Object.keys(JSON.parse(read(gate.PHASE2.settings))));
    for (const file of ['tools/lib/gate2.mjs', 'tools/gate.mjs', 'tests/tools/gate2.test.ts']) expect(g.keysIn(read(file), settings), file).toEqual([]);
  });
});

describe('the tests of a measure, read from the report of npm test', () => {
  const report = {
    testResults: [
      { name: '/repo/tests/ui/fit.test.ts', assertionResults: [
        { ancestorTitles: ['M7: every string fits'], title: 'in the four windows', status: 'passed' },
        { ancestorTitles: ['other'], title: 'M70: not this measure', status: 'passed' },
      ] },
      { name: '/repo/tests/ui/touch.test.ts', assertionResults: [{ ancestorTitles: [], title: 'M8: every touch thing', status: 'failed' }] },
    ],
  };
  const tests = g.testsOf(report, '/repo');

  it('reads every test with its file from the root, its titles and its state', () => {
    expect(tests).toEqual([
      t('tests/ui/fit.test.ts', ['M7: every string fits', 'in the four windows']),
      t('tests/ui/fit.test.ts', ['other', 'M70: not this measure']),
      t('tests/ui/touch.test.ts', ['M8: every touch thing'], 'failed'),
    ]);
    expect(g.testsOf(null)).toEqual([]);
  });

  it('gives a measure the tests whose title, or a describe above, begins with its id and a colon', () => {
    expect(g.testsOfMeasure(tests, 'M7').map((x) => x.titles[1])).toEqual(['in the four windows']);
    expect(g.testsOfMeasure(tests, 'M8')).toHaveLength(1);
    expect(g.testsOfMeasure(tests, 'M9')).toEqual([]);
  });

  it('takes the lines a measure printed, each once', () => {
    const out = 'stdout | tests/ui/fit.test.ts\nM7: 10 keys drawn, 0 not in the text file, 0 do not fit\nM7: 10 keys drawn, 0 not in the text file, 0 do not fit\n M7: not at the line\'s start\nM70: other\n';
    expect(g.printedBy(out, 'M7')).toEqual(['M7: 10 keys drawn, 0 not in the text file, 0 do not fit']);
  });

  // Dec 5, 2026: the proof of the gate by records on 1fe21cdc differed in one line, M9: the same seven sentences,
  // one of them 7th in the whole-length gate and 4th by records. The test files of npm test end in the order the
  // workers end, which is of the run and not of the tree: the gate lays a measure's lines in an order of its own.
  it('lays the lines a measure printed in one order, whichever test file ended first', () => {
    const lines = ['M9: the named elites\' hand: with a ground mark 2', 'M9: enemies\' hands: with a ground mark 3', 'M9: the bosses\' loop: 1 card'];
    const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((o) => g.printedBy(`${o.map((i) => lines[i]).join('\nstdout | a.test.ts\n')}\n`, 'M9'));
    for (const got of orders) expect(got).toEqual(orders[0]);
    expect([...orders[0]].sort()).toEqual([...lines].sort());
    expect(orders[0]).toEqual([...lines].sort());
  });

  const m = { id: 'M7', needsCounts: true, what: 'What it proves', owner: 'the screens' };
  it('is not built with no test, fails on a failed or skipped test or a missing count, and passes else', () => {
    expect(g.readTests({ ...m, tests: [], printed: [] }).state).toBe('NOT BUILT');
    expect(g.readTests({ ...m, tests: [], printed: [] }).text).toContain('Owner: the screens');
    const own = g.testsOfMeasure(tests, 'M7');
    expect(g.readTests({ ...m, tests: own, printed: ['M7: 1 key'] })).toMatchObject({ state: 'PASS' });
    const noCount = g.readTests({ ...m, tests: own, printed: [] });
    expect(noCount.state).toBe('FAIL');
    expect(noCount.text).toContain('print no count');
    expect(g.readTests({ ...m, needsCounts: false, tests: own, printed: [] }).state).toBe('PASS');
    expect(g.readTests({ ...m, tests: [t('a.test.ts', ['M7: x'], 'skipped')], printed: ['M7: 1'] }).text).toContain('1 test did not run (skipped)');
    expect(g.readTests({ ...m, id: 'M8', tests: g.testsOfMeasure(tests, 'M8'), printed: ['M8: 1'] }).text).toContain('1 test failed');
  });
});

describe('M2, the parts register against the data', () => {
  const part = (id: string, kind: string, state = 'stand-in') => ({ id, kind, unit: 'land-1', state, file: null, hash: null });
  const register = { parts: [part('a', 'enemy'), part('b', 'enemy'), part('c', 'weapon')] };
  const record = { register: { total: register.parts.length, byKind: { enemy: 2, weapon: 1 } }, data: { total: register.parts.length, byKind: { enemy: 2, weapon: 1 } }, missing: [], extra: [], gone: [], badState: [] };
  const base = { built: true, command: { shown: 'npm run parts -- --check', code: 0 }, path: 'parts/PARTS.json', register, recordPath: 'out/work/parts/check.json', record, allowed: ['stand-in'] };

  it('is not built with no register and no command', () => {
    expect(g.readM2({ ...base, built: false, command: null, register: null, record: null }).state).toBe('NOT BUILT');
  });
  it('passes when the counts are equal by kind and every part is a stand-in', () => {
    const r = g.readM2(base);
    expect(r.state).toBe('PASS');
    expect(r.text).toContain('enemy 2/2, weapon 1/1');
    expect(g.readM2({ ...base, register: register.parts }).state).toBe('PASS');
  });
  it('fails on a count that differs, a part of another state, an id twice, a missing part, a failed command, no record', () => {
    expect(g.readM2({ ...base, record: { ...record, data: { total: register.parts.length + 1, byKind: { enemy: 3, weapon: 1 } }, missing: ['enemy:d'] } }).text).toMatch(/is not the data's.*differ in 1 kind: enemy.*1 named by the data and missing/);
    expect(g.readM2({ ...base, register: { parts: [part('a', 'enemy'), part('b', 'enemy'), part('c', 'weapon', 'built')] } }).text).toContain('1 part not stand-in: c (built)');
    // Phase 2 asks only that the counts are equal: with no list of allowed states, a part built by then passes and is counted.
    const builtOne = g.readM2({ ...base, allowed: null, register: { parts: [part('a', 'enemy'), part('b', 'enemy'), part('c', 'weapon', 'built')] } });
    expect(builtOne.state).toBe('PASS');
    expect(builtOne.text).toContain('states: built 1, stand-in 2; equal');
    expect(g.readM2({ ...base, allowed: null, record: { ...record, badState: ['c'] } }).state).toBe('FAIL');
    expect(g.readM2({ ...base, register: { parts: [part('a', 'enemy'), part('a', 'enemy'), part('c', 'weapon')] } }).text).toContain('1 part stand twice');
    expect(g.readM2({ ...base, command: { shown: 'x', code: 1 } }).state).toBe('FAIL');
    expect(g.readM2({ ...base, record: null }).text).toContain('there is no record');
    expect(g.readM2({ ...base, register: null }).state).toBe('FAIL');
  });
  it('reads a part as its kind and its id, and a line marked gone as kept and counted apart', () => {
    // The register's own rules (pipeline/parts.mjs): one id may stand in two kinds; nothing is removed, a line is marked gone.
    const two = { parts: [part('a', 'enemy'), part('a', 'weapon'), part('b', 'enemy')] };
    expect(g.readM2({ ...base, register: two }).state).toBe('PASS');
    const kept = { parts: [...register.parts, { ...part('S001', 'music_line'), gone: true }, { ...part('S002', 'music_line'), gone: true }] };
    const said = { ...record, gone: ['music_line:S001', 'music_line:S002'] };
    const r = g.readM2({ ...base, register: kept, record: said });
    expect(r.state).toBe('PASS');
    expect(r.text).toContain('3 parts, and 2 lines kept of parts the data no longer names');
    expect(r.text).not.toContain('music_line');
    // A gone line hides nothing: a part the data names and the live register lacks still fails, and so does a count that is not the record's.
    const hidden = { parts: [part('a', 'enemy'), { ...part('b', 'enemy'), gone: true }, part('c', 'weapon')] };
    expect(g.readM2({ ...base, register: hidden, record: { ...record, gone: ['enemy:b'], missing: ['enemy:b'] } }).text).toMatch(/count 2 is not the data's 3.*differ in 1 kind: enemy.*1 named by the data and missing/);
    expect(g.readM2({ ...base, register: kept, record }).text).toContain('the record lists 0 lines marked gone and the register marks 2');
    // A gone line that stands beside a live line of its kind and id is the part twice.
    expect(g.readM2({ ...base, register: { parts: [...register.parts, { ...part('a', 'enemy'), gone: true }] }, record: { ...record, gone: ['enemy:a'] } }).text).toContain('1 part stand twice');
  });
  it('asks a hash of a part that names a file, and the field of every part', () => {
    const named = { ...part('a', 'enemy'), file: 'art/a.webp' };
    expect(g.readM2({ ...base, register: { parts: [named, part('b', 'enemy'), part('c', 'weapon')] } }).text).toContain('a (hash)');
    expect(g.readM2({ ...base, register: { parts: [{ ...named, hash: 'abc' }, part('b', 'enemy'), part('c', 'weapon')] } }).state).toBe('PASS');
    const { hash: _none, ...bare } = part('a', 'enemy');
    expect(g.readM2({ ...base, register: { parts: [bare, part('b', 'enemy'), part('c', 'weapon')] } }).state).toBe('FAIL');
  });
});

describe('M6, the highest count beside the cap, a row and a kind', () => {
  const settings = Object.fromEntries(g.CAP_ROWS.flatMap((row, i) => g.CAP_KINDS.map((kind, k) => [g.capSetting(row, kind), { value: 100 * (i + 1) + 50 * k }])));
  const caps = g.capsOfData(settings);
  const scene = { ok: true, text: 'the test scene' };
  // `over`: how far all bodies stand over the cap less one; `laidOver`: the same for the bodies the director lays
  // (null: the record carries no such count).
  const all = (over = 0, laidOver: number | null = 0) => g.CAP_ROWS.flatMap((row) => g.CAP_KINDS.map((kind) => ({
    row, kind, highest: caps[row][kind]! - 1 + over, cap: caps[row][kind]!, level: 'L1', from: 'levels.json',
    ...(laidOver === null ? {} : { laid: caps[row][kind]! - 1 + laidOver, laidLevel: 'L2' }),
  })));

  it('reads the caps of the data by the settings\' names', () => {
    expect(g.capSetting('phone', 'event')).toBe('cap_event_phone');
    expect(caps.computer.ordinary).toBe(settings.cap_computer.value);
    expect(g.capsOfData({}).ipad.event).toBeNull();
  });
  it('takes the counts of a record that carries them and none of one that does not', () => {
    expect(g.capsSeen({ caps: [{ row: 'ipad', kind: 'event', highest: 3, cap: 9, level: 'L2' }] }, 'run.json')).toEqual([{ row: 'ipad', kind: 'event', highest: 3, cap: 9, level: 'L2', from: 'run.json' }]);
    expect(g.capsSeen({ rows: [] }, 'run.json')).toEqual([]);
    // The count of the bodies the director lays rides in the same row, with its own level where it has one.
    const laid = g.capsSeen({ caps: [{ row: 'ipad', kind: 'event', highest: 3, laid: 2, laidLevel: 'L5', cap: 9, level: 'L2' }] }, 'run.json')[0]!;
    expect(laid.laid).toBe(2);
    expect(laid.laidLevel).toBe('L5');
    // The record of main 43ae4af6 names the same count `director`: read where the row has no `laid`, and `laid` first.
    const old = g.capsSeen({ caps: [{ row: 'ipad', kind: 'event', highest: 3, director: 1, directorLevel: 'L6', cap: 9, level: 'L2' }] }, 'run.json')[0]!;
    expect(old.laid).toBe(1);
    expect(old.laidLevel).toBe('L6');
    const both = g.capsSeen({ caps: [{ row: 'ipad', kind: 'event', highest: 3, laid: null, director: 1, cap: 9, level: 'L2' }] }, 'run.json')[0]!;
    expect(both.laid).toBeNull();
  });
  it('is not built while no record carries the counts, passes with each row and kind at or under its cap', () => {
    expect(g.readM6({ scene, caps, seen: [] }).state).toBe('NOT BUILT');
    expect(g.readM6({ scene, caps, seen: all() }).state).toBe('PASS');
    expect(g.readM6({ scene, caps, seen: all(1, 1) }).state).toBe('PASS');
  });
  it('prints both counts and judges the director\'s alone against the cap: all bodies over the cap fail nothing', () => {
    // All bodies over every cap, the director's at it: green, and both counts stand in the line with their levels.
    const read = g.readM6({ scene, caps, seen: all(3, 1) });
    expect(read.state).toBe('PASS');
    const cap = caps.computer.ordinary!;
    expect(read.text).toContain(`computer ordinary: the director's ${cap} of ${cap} (L2); all bodies ${cap + 2} (L1)`);
    expect(read.text).not.toContain('alive passes');
    // The director's over the cap: red, by the director's count and its own level.
    const over = g.readM6({ scene, caps, seen: all(0, 2) });
    expect(over.state).toBe('FAIL');
    expect(over.text).toContain(`computer ordinary: ${cap + 1} laid by the director passes cap_computer ${cap} (level L2)`);
    // The highest of each count is taken apart, each from the record that holds it.
    const two = g.readM6({ scene, caps, seen: [...all(0, 0), ...all(1, -1).map((s) => ({ ...s, level: 'L3', laidLevel: 'L4' }))] });
    expect(two.state).toBe('PASS');
    expect(two.text).toContain(`computer ordinary: the director's ${cap - 1} of ${cap} (L2); all bodies ${cap} (L3)`);
    // A count of the director's with no level of its own stands with the level of the row.
    const noLevel = g.readM6({ scene, caps, seen: all().map(({ laidLevel: _none, ...s }) => s) });
    expect(noLevel.text).toContain(`computer ordinary: the director's ${cap - 1} of ${cap} (L1); all bodies ${cap - 1} (L1)`);
  });
  it('says what all bodies over the cap hold where the record says it (addendum 017, rules 2 to 4)', () => {
    const cap = caps.computer.ordinary!;
    // The riders' record names, of its highest count, the bodies of the boss and the parts: printed where all bodies pass the cap.
    const told = g.capsSeen({ caps: all(3, 1).map((s) => ({ ...s, ofBoss: 1, parts: 1 })) }, 'levels.json');
    expect(told[0]!.ofBoss).toBe(1);
    expect(told[0]!.parts).toBe(1);
    const read = g.readM6({ scene, caps, seen: told });
    expect(read.state).toBe('PASS');
    expect(read.text).toContain(`computer ordinary: the director's ${cap} of ${cap} (L2); all bodies ${cap + 2} (L1), 2 over the cap, of them the boss's 1 and parts 1`);
    // Under the cap, or with no such words in the record, nothing is added.
    expect(g.readM6({ scene, caps, seen: g.capsSeen({ caps: all(0, 0).map((s) => ({ ...s, ofBoss: 1, parts: 1 })) }, 'levels.json') }).text).not.toContain('over the cap');
    expect(g.readM6({ scene, caps, seen: all(3, 1) }).text).toContain(`all bodies ${cap + 2} (L1), 2 over the cap |`);
  });
  it('is not built, and judges nothing by all bodies, while no record carries the director\'s count', () => {
    // The record of today: all bodies alone, and one of them over its cap. No verdict by the letter: not built, owed by the riders.
    const read = g.readM6({ scene, caps, seen: all(2, null) });
    expect(read.state).toBe('NOT BUILT');
    expect(read.text.startsWith('not built: no record of the riders carries the count of the bodies the director lays (the field `laid` of `caps`)')).toBe(true);
    expect(read.text).toContain('Owner: the riders (H2)');
    const cap = caps.computer.ordinary!;
    expect(read.text).toContain(`computer ordinary: the director's not in the record; all bodies ${cap + 1} (L1), the cap ${cap}`);
    expect(read.text).not.toContain('fault');
    // Once one record carries it, a row and kind without it is not measured: red.
    const part = g.readM6({ scene, caps, seen: all().map((s, i) => (i === 0 ? { ...s, laid: null } : s)) });
    expect(part.state).toBe('FAIL');
    expect(part.text).toContain('not measured: computer ordinary, the director\'s');
    const lacks = g.readM6({ scene, caps, seen: all().map(({ laid: _none, ...s }, i) => (i === 0 ? s : { ...s, laid: _none })) });
    expect(lacks.state).toBe('FAIL');
    expect(lacks.text).toContain('not measured: computer ordinary, the director\'s');
    // A count that is no whole number, or that passes all bodies of its own record, is a fault of the record.
    const half = g.readM6({ scene, caps, seen: all().map((s, i) => (i === 0 ? { ...s, laid: 1.5 } : s)) });
    expect(half.state).toBe('FAIL');
    expect(half.text).toContain('computer ordinary: levels.json gives no whole count of the director\'s');
    const more = g.readM6({ scene, caps, seen: all(0, 0).map((s, i) => (i === 0 ? { ...s, highest: s.highest - 1 } : s)) });
    expect(more.state).toBe('FAIL');
    expect(more.text).toContain(`computer ordinary: levels.json says ${cap - 1} laid by the director where ${cap - 2} bodies are alive`);
  });
  it('fails over a cap, on a cap that is not the data\'s, on a row not measured once one is, and on the scene', () => {
    expect(g.readM6({ scene, caps, seen: all(2, 2) }).text).toContain('laid by the director passes cap_computer');
    expect(g.readM6({ scene, caps, seen: all().map((s) => ({ ...s, cap: s.cap + 1 })) }).state).toBe('FAIL');
    const part = g.readM6({ scene, caps, seen: all().slice(1) });
    expect(part.state).toBe('FAIL');
    expect(part.text).toContain('not measured: computer ordinary');
    expect(g.readM6({ scene: { ok: false, text: 'x' }, caps, seen: all() }).state).toBe('FAIL');
    expect(g.readM6({ scene, caps: g.capsOfData({}), seen: [] }).state).toBe('FAIL');
  });
  it('reads a count the record gives as null as not measured, never as none alive', () => {
    const none = g.readM6({ scene, caps, seen: all().map((s, i) => (i === 0 ? { ...s, highest: null } : s)) });
    expect(none.state).toBe('FAIL');
    expect(none.text).toContain('not measured: computer ordinary');
    expect(none.text).not.toContain('gives no whole count');
  });
});

describe('M10, the cues fired across the rides of the levels', () => {
  const list = ['hit', 'step', 'door'];
  it('is not built while the record gives no count of cues', () => {
    expect(g.readM10({ list, fired: null, from: 'levels.json', rides: null }).state).toBe('NOT BUILT');
  });
  it('passes when the code fires, names the cues not reached, and fails on a cue the list does not name', () => {
    const ok = g.readM10({ list, fired: { hit: 4, step: 0 }, from: 'levels.json', rides: 2 });
    expect(ok.state).toBe('PASS');
    expect(ok.notReached).toEqual(['step', 'door']);
    expect(ok.text).toContain('1 of the 3 cues of the list fired at least once across 2 rides');
    const stranger = g.readM10({ list, fired: { hit: 1, boom: 2 }, from: 'levels.json', rides: 2 });
    expect(stranger.state).toBe('FAIL');
    expect(stranger.notNamed).toEqual(['boom']);
    expect(g.readM10({ list, fired: {}, from: 'levels.json', rides: 2 }).text).toContain('no cue of the list fired');
    // The record's own list of cues fired outside the list is read beside the counts.
    const outside = g.readM10({ list, fired: { hit: 1 }, outside: ['boom'], from: 'levels.json', rides: 2 });
    expect(outside.state).toBe('FAIL');
    expect(outside.notNamed).toEqual(['boom']);
  });
});

describe('M12, one line a seam', () => {
  const plan = ['## 3. Before', '- [ ] Not a seam of section 4.', '## 4. What the build must do', '', 'Words.', '',
    '- [ ] Every file ships. More words. Proved by: a search.', '- [x] One doorway for saving, and it waits. Proved by: a test.',
    '- [ ] The same run plays at three speeds. Proved by: the run.', '- [ ] The icon exists. Proved by: the file.', '- [ ] Captures at the stores\' sizes. Proved by: the files.',
    '- [ ] Sound: buffers only. Proved by: a test.', '', '## 5. After', '- [ ] Not a seam either.'].join('\n');
  const seams = g.storeSeams(plan);
  const tsv = ['# words', 'n\topens\tdue\thow\tproof\towner\tnote',
    '1\tEvery file ships\t\tcommand\thostcheck\ttools\tthe search', '3\tThe same run plays\t\tline\tM4\tthe riders\t', '4\tThe icon exists\t\tfile\tart/icon.png\tthe lead\t',
    '5\tCaptures\t9\tnone\tnone\tthe film\t', '6\tSound\t\tnone\tnone\tthe sound\t'].join('\n');
  const ledger = g.seamsLedger(tsv);
  const base = { seams, ledger, file: 'STORES.md', tests: [t('tests/saves/door.test.ts', ['M12.2: a slow store'])], exists: (p: string) => p === 'art/icon.png', commands: { hostcheck: { shown: 'npm run hostcheck', code: 0 } }, lines: { M4: 'PASS' }, phase: 2 };

  it('reads the seams of section 4 alone, in order, with their line and their proof\'s words', () => {
    expect(seams.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(seams[0]).toMatchObject({ line: 7, opens: 'Every file ships', provedBy: 'a search.' });
    expect(seams[5].opens).toBe('Sound');
    expect(g.storeSeams('no section')).toEqual([]);
  });
  it('gives each seam its line: a command, a test by its title, another line, a file, a later phase, none', () => {
    const out = g.readM12(base);
    expect(out.map((l) => `${l.id} ${l.state}`)).toEqual(['M12.1 PASS', 'M12.2 PASS', 'M12.3 PASS', 'M12.4 PASS', 'M12.5 NOT DUE', 'M12.6 NOT BUILT']);
    expect(out[1].text).toContain('proof tests/saves/door.test.ts');
    expect(out[5].text).toContain('proof none. Owner: the sound');
    // What each line read of the tests of npm test and of another line of the gate: the gate by records marks by it.
    expect(out.map((l) => l.reads)).toEqual([
      { tests: false, lines: [] }, { tests: true, lines: [] }, { tests: false, lines: ['M4'] },
      { tests: false, lines: [] }, { tests: false, lines: [] }, { tests: false, lines: [] },
    ]);
  });
  it('goes red with its proof: the command, the other line, the file, the test', () => {
    const out = g.readM12({ ...base, commands: { hostcheck: { shown: 'npm run hostcheck', code: 1 } }, lines: { M4: 'NOT GREEN' }, exists: () => false, tests: [t('a.test.ts', ['M12.2: x'], 'failed')] });
    expect(out.map((l) => l.state)).toEqual(['FAIL', 'FAIL', 'NOT GREEN', 'FAIL', 'NOT DUE', 'NOT BUILT']);
  });
  it('holds a seam with several proofs only when each holds: a test, a file and a command of the ledger', () => {
    const cmd = 'node tests/doorways/check.mjs';
    const rows = [...ledger.filter((r) => r.n !== '6'), { n: '6', opens: 'Sound', due: '', how: 'file', proof: 'pipeline/LIST.tsv', owner: 'the seams', note: '' }, { n: '6', opens: 'Sound', due: '', how: 'command', proof: cmd, owner: 'the seams', note: '' }];
    const many = { ...base, ledger: rows, tests: [...base.tests, t('tests/doorways/memory.test.ts', ['M12.6: the sheets'])], exists: (p: string) => p === 'art/icon.png' || p === 'pipeline/LIST.tsv', commands: { ...base.commands, [cmd]: { shown: cmd, code: 0 } } };
    const six = (m: typeof many) => g.readM12(m)[5];
    expect(six(many).state).toBe('PASS');
    expect(six(many).text).toContain('proof tests/doorways/memory.test.ts (1 test of npm test, 1 passed); and pipeline/LIST.tsv; and node tests/doorways/check.mjs exit code 0');
    expect(six({ ...many, commands: { ...base.commands, [cmd]: { shown: cmd, code: 1 } } }).state).toBe('FAIL');
    expect(six({ ...many, exists: (p: string) => p === 'art/icon.png' }).state).toBe('FAIL');
    expect(six({ ...many, tests: [...base.tests, t('tests/doorways/memory.test.ts', ['M12.6: the sheets'], 'failed')] }).state).toBe('FAIL');
    // A command whose file is not in the tree was not run: the seam is not built, and says whose it is.
    const missing = g.readM12({ ...many, tests: base.tests, commands: { ...base.commands, [cmd]: { shown: cmd, code: null, missing: 'tests/doorways/check.mjs' } } })[5];
    expect(missing.state).toBe('NOT BUILT');
    expect(missing.text).toMatch(/^not built: .*whose file tests\/doorways\/check\.mjs is not in the tree.*Owner: the seams/);
    // Nothing of the seam's several proofs is in the tree yet: not built, not failed; one of them there and the file gone: failed.
    const none = g.readM12({ ...many, tests: base.tests, exists: (p: string) => p === 'art/icon.png', commands: { ...base.commands, [cmd]: { shown: cmd, code: null, missing: 'tests/doorways/check.mjs' } } })[5];
    expect(none.state).toBe('NOT BUILT');
    expect(none.text).toContain('pipeline/LIST.tsv, which does not exist');
    expect(gate.ledgerCommands(rows)).toEqual([{ proof: cmd, argv: ['node', 'tests/doorways/check.mjs'], file: 'tests/doorways/check.mjs' }]);
  });
  it('fails a seam whose ledger row opens another way than the plan, and a plan with no list', () => {
    const moved = g.readM12({ ...base, ledger: ledger.map((r) => (r.n === '1' ? { ...r, opens: 'Another line' } : r)) });
    expect(moved[0]).toMatchObject({ state: 'FAIL' });
    expect(moved[0].text).toContain('the plan\'s list moved under the ledger');
    expect(g.readM12({ ...base, seams: [] })).toEqual([{ id: 'M12', state: 'FAIL', text: 'STORES.md holds no list of seams in its section 4' }]);
  });
});

describe('M12.17, the saved flag and the rise from either source', () => {
  // STORES.md l.184 and store-seams.tsv row 17: both owners supply tests, not a file or command.
  const opens = 'The run save carries `extra_try_used` from day one, false when the Ride starts';
  const provedBy = 'a test that calls the routine with each source and gets the same rise.';
  const seams = [{ n: 17, line: 184, opens, provedBy }];
  const ledger = [{ n: '17', opens, due: '', how: 'none', proof: 'none', owner: 'the rider and the saves', note: '' }];
  const line = (...tests: ReturnType<typeof t>[]) => g.readM12({
    file: 'game-plan/STORES.md', seams, ledger, tests, exists: () => false, commands: {}, lines: {}, phase: 2,
  })[0];
  const saves = 'tests/app/save/saves.test.ts';
  const rider = 'tests/sim/rider/rise.test.ts';
  const saved = 'M12.17: the run save carries extra_try_used from day one, false when the Ride starts (game-plan/STORES.md l.184)';
  const rise = 'M12.17: the rise, one routine that takes its source (STORES.md l.184, l.621; exact-rules G2)';
  const fresh = t(saves, [saved, 'M12.17: a Ride just started is saved with the flag there and false, and the page opened again reads it false']);
  const later = t(saves, [saved, 'M12.17: the flag stays false through a ridden stretch, and a try once used is still used after the page ended and opened again']);
  const equal = t(rider, [rise, 'the two sources give the same rise: the whole state is equal but for the charge and extraTryUsed, and the events but for their source']);
  const charge = t(rider, [rise, 'the Revive\'s rise spends one charge and leaves extraTryUsed false']);

  it('needs both proofs and keeps every named failure, even if the other proof is missing', () => {
    expect(line()).toMatchObject({ id: 'M12.17', state: 'NOT BUILT' });
    expect(line(fresh, equal)).toMatchObject({ state: 'PASS', reads: { tests: true } });
    expect(line({ ...fresh, status: 'failed' }, equal).state).toBe('FAIL');
    expect(line(fresh, { ...equal, status: 'failed' }).state).toBe('FAIL');
    expect(line(fresh, equal, { ...charge, status: 'failed' }).state).toBe('FAIL');
    expect(line({ ...charge, status: 'failed' }).state).toBe('FAIL');
  });
  it.each([
    { what: 'the fresh save alone', tests: [fresh] },
    { what: 'the equal rise alone', tests: [equal] },
    { what: 'the fresh save and only a charge check', tests: [fresh, charge] },
    { what: 'the equal rise and only a later save', tests: [equal, later] },
  ])('is not built with $what', ({ tests }) => {
    expect(line(...tests).state).toBe('NOT BUILT');
  });
});

describe('M12.14, the icon read as a picture (the lead, Dec 3, 2026, 9:17 PM MT, (5))', () => {
  // A small PNG made here chunk by chunk: its colour kind, its colour space's chunk and a clear colour are the
  // test's to choose. Sizes are the test's own, no value of the game.
  const u32 = (n: number) => Uint8Array.from([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
  const chunk = (type: string, data: Uint8Array) => {
    const body = new Uint8Array(4 + data.length);
    for (let i = 0; i < 4; i += 1) body[i] = type.charCodeAt(i);
    body.set(data, 4);
    return [u32(data.length), body, u32(crc32(body))];
  };
  const RGB = 2;
  const RGBA = 6;
  const png = (width: number, height: number, m: { kind?: number, alpha?: number, space?: 'sRGB' | 'iCCP' | null, iccName?: string, clear?: boolean } = {}) => {
    const kind = m.kind ?? RGB;
    const wide = kind === RGBA ? 4 : 3;
    const rows = new Uint8Array(height * (1 + width * wide));
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) {
      const at = y * (1 + width * wide) + 1 + x * wide;
      rows[at] = 10; rows[at + 1] = 20; rows[at + 2] = 30;
      if (kind === RGBA) rows[at + 3] = x === 0 && y === 0 ? (m.alpha ?? 255) : 255;
    }
    const space = m.space === undefined ? 'sRGB' : m.space;
    const parts = [
      Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]),
      ...chunk('IHDR', Uint8Array.from([...u32(width), ...u32(height), 8, kind, 0, 0, 0])),
      ...(space === 'sRGB' ? chunk('sRGB', Uint8Array.from([0])) : []),
      ...(space === 'iCCP' ? chunk('iCCP', Uint8Array.from([...Buffer.from(m.iccName ?? 'sRGB IEC61966-2.1', 'latin1'), 0, 0, ...deflateSync(Buffer.from('made-up'))])) : []),
      ...(m.clear ? chunk('tRNS', Uint8Array.from([0, 10, 0, 20, 0, 30])) : []),
      ...chunk('IDAT', deflateSync(rows)),
      ...chunk('IEND', new Uint8Array(0)),
    ];
    return Buffer.concat(parts);
  };
  const SIDE = 8;

  it('reads what a PNG says of itself: its size, its alpha, its pixels that are not opaque, its colour space', () => {
    expect(pictureFacts(png(SIDE, SIDE))).toEqual({ width: SIDE, height: SIDE, alpha: null, notOpaque: 0, space: 'sRGB (the chunk sRGB)', srgb: true });
    expect(pictureFacts(png(SIDE, SIDE + 1, { space: null }))).toEqual({ width: SIDE, height: SIDE + 1, alpha: null, notOpaque: 0, space: null, srgb: false });
    expect(pictureFacts(png(SIDE, SIDE, { kind: RGBA }))).toMatchObject({ alpha: 'an alpha channel', notOpaque: 0 });
    expect(pictureFacts(png(SIDE, SIDE, { kind: RGBA, alpha: 254 }))).toMatchObject({ alpha: 'an alpha channel', notOpaque: 1 });
    expect(pictureFacts(png(SIDE, SIDE, { clear: true }))).toMatchObject({ alpha: 'a clear colour (tRNS)', notOpaque: SIDE * SIDE });
    expect(pictureFacts(png(SIDE, SIDE, { space: 'iCCP' }))).toMatchObject({ space: 'the profile "sRGB IEC61966-2.1" (iCCP)', srgb: true });
    expect(pictureFacts(png(SIDE, SIDE, { space: 'iCCP', iccName: 'Display P3' }))).toMatchObject({ space: 'the profile "Display P3" (iCCP)', srgb: false });
    expect(() => pictureFacts(Buffer.from('no picture'))).toThrow();
  });

  const plan = ['## 4. What the build must do', '', `- [ ] The icon exists at ${SIDE} px square with no transparency. Why: a store asks it. Proved by: the file.`, '- [ ] Another seam, with no size. Proved by: the file.'].join('\n');
  const seams = g.storeSeams(plan);
  const path = 'art/icon.png';
  const ledger = g.seamsLedger(['n\topens\tdue\thow\tproof\towner\tnote', `1\tThe icon exists\t\tpicture\t${path}\tthe painter\ta working picture`].join('\n'));
  const base = { seams, ledger, file: 'STORES.md', tests: [], exists: () => false, commands: {}, lines: {}, phase: 2 };
  const read = (picture: unknown) => g.readM12({ ...base, pictures: { [path]: picture } } as any)[0];

  it('reads the size the plan\'s line asks, and none where it names none', () => {
    expect(g.squareOf(seams[0].text)).toBe(SIDE);
    expect(g.squareOf(seams[1].text)).toBeNull();
  });
  it('is not built while the picture is not in the tree, and says whose it is', () => {
    for (const none of [{ missing: true }, undefined]) {
      const line = read(none);
      expect(line.state).toBe('NOT BUILT');
      expect(line.text).toMatch(/^not built: .*the picture art\/icon\.png, which is not in the tree.*Owner: the painter/);
    }
  });
  it('passes on the plan\'s size, square, with no alpha, every pixel opaque and sRGB named', () => {
    const line = read(pictureFacts(png(SIDE, SIDE)));
    expect(line.state).toBe('PASS');
    expect(line.text).toContain(`the picture ${path}: ${SIDE} by ${SIDE} px (the plan's line asks ${SIDE} px square), no alpha channel and no clear colour, 0 pixels that are not opaque, colour space sRGB (the chunk sRGB) (a working picture)`);
    expect(read(pictureFacts(png(SIDE, SIDE, { space: 'iCCP' }))).state).toBe('PASS');
  });
  it('goes red on another size, a side not equal, an alpha channel, a pixel not opaque, no sRGB, a file not read, a line with no size', () => {
    const red = (picture: unknown, word: string) => {
      const line = read(picture);
      expect(line.state, word).toBe('FAIL');
      expect(line.text, word).toContain(word);
    };
    red(pictureFacts(png(SIDE + 1, SIDE + 1)), `it is not ${SIDE} px square`);
    red(pictureFacts(png(SIDE, SIDE + 1)), `it is not ${SIDE} px square`);
    red(pictureFacts(png(SIDE, SIDE, { kind: RGBA })), 'it holds an alpha channel');
    red(pictureFacts(png(SIDE, SIDE, { kind: RGBA, alpha: 0 })), '1 pixel is not opaque');
    red(pictureFacts(png(SIDE, SIDE, { clear: true })), 'it holds a clear colour (tRNS)');
    red(pictureFacts(png(SIDE, SIDE, { space: null })), 'it names no colour space, so it is not said to be sRGB');
    red(pictureFacts(png(SIDE, SIDE, { space: 'iCCP', iccName: 'Display P3' })), 'its colour space is not sRGB');
    red({ fault: 'not a PNG file' }, 'cannot be read (not a PNG file)');
    const noSize = g.readM12({ ...base, ledger: g.seamsLedger(['n\topens\tdue\thow\tproof\towner\tnote', `2\tAnother seam\t\tpicture\t${path}\tthe painter\t`].join('\n')), pictures: { [path]: pictureFacts(png(SIDE, SIDE)) } } as any)[1];
    expect(noSize.state).toBe('FAIL');
    expect(noSize.text).toContain('the plan\'s line names no size');
  });
  it('stands in the real ledger for seam 14, with the size from the real plan\'s line', () => {
    const root = new URL('../../', import.meta.url);
    const real = g.storeSeams(readFileSync(new URL('game-plan/STORES.md', root), 'utf8'));
    const rows = g.seamsLedger(readFileSync(new URL('tools/store-seams.tsv', root), 'utf8')).filter((r) => r.how === 'picture');
    expect(rows).toHaveLength(1);
    const seam = real.find((s) => s.n === Number(rows[0].n))!;
    expect(seam.opens.startsWith(rows[0].opens)).toBe(true);
    expect(seam.opens).toContain('icon');
    expect(g.squareOf(seam.text)).toBeGreaterThan(0);
    expect(rows[0].proof.endsWith('.png')).toBe(true);
    expect(gate.ledgerPictures(rows)).toEqual([rows[0].proof]);
  });
});

describe('M7, the plan\'s check of record on a copy', () => {
  const C = g.TEXT_CHECK;
  const base = { shown: 'python3 -m x', code: 0, lastLine: '', copy: C.copy, fault: null, fresh: 'a\nb\nc', freshPath: `${C.copy}/${C.report}`, kept: 'a\nb\nc', keptPath: C.kept, plan: 'a\nb\nc', planPath: C.report };
  it('runs under out/work/ and never where the planning record lies', () => {
    expect(C.copy.startsWith('out/work/')).toBe(true);
    expect(C.report.startsWith(`${C.folder}/`)).toBe(true);
    expect(C.needs.some((n) => n === 'game-plan')).toBe(true);
    // The build's kept report is the build's own: not under research/, which the build never edits.
    expect(C.kept.startsWith('work/gate/')).toBe(true);
    expect(read(C.kept).length).toBeGreaterThan(0);
  });
  it('asks for exit 0, and names a fresh report that differs from the kept one without failing for it', () => {
    expect(g.readTextCheck(base)).toMatchObject({ faults: [] });
    expect(g.readTextCheck(base).text).toContain(`the fresh report equals the build's kept one (${C.kept})`);
    expect(g.readTextCheck(base).text).toContain(`the fresh report equals the plan's kept one, which the build does not edit (${C.report})`);
    expect(g.readTextCheck(base).text).not.toContain('to renew it');
    // Fresh against the build's kept one: a difference is said with the copy that renews it, and fails nothing.
    const differs = g.readTextCheck({ ...base, fresh: 'a\nB\nc\nd' });
    expect(differs.faults).toEqual([]);
    expect(differs.text).toContain(`differs from the build's kept one (${C.kept}) in 2 lines: l.2 fresh "B", kept "b"; l.4 fresh "d", kept ""`);
    expect(differs.text).toContain(`to renew it: cp ${C.copy}/${C.report} ${C.kept}`);
    // The plan's kept one is older than the plan: how it differs is said, it fails nothing, and no copy over it is named.
    const older = g.readTextCheck({ ...base, plan: 'A\nb\nc' });
    expect(older.faults).toEqual([]);
    expect(older.text).toContain(`the fresh report equals the build's kept one`);
    expect(older.text).toContain(`differs from the plan's kept one, which the build does not edit (${C.report}) in 1 line: l.1 fresh "a", kept "A"`);
    expect(older.text).not.toContain('to renew it');
    expect(g.readTextCheck({ ...base, plan: null }).text).toContain(`the plan's kept report ${C.report} is not in the commit`);
    expect(g.linesThatDiffer('a\nb', 'a\nb')).toEqual([]);
    const red = g.readTextCheck({ ...base, code: 1, lastLine: 'ERRORS: 2' });
    expect(red.faults).toEqual(['python3 -m x exit code 1 (ERRORS: 2)']);
    expect(g.readTextCheck({ ...base, fault: 'git archive exit code 128' }).faults).toHaveLength(1);
    const none = g.readTextCheck({ ...base, kept: null });
    expect(none.faults).toEqual([]);
    expect(none.text).toContain(`the build's kept report ${C.kept} is not there`);
  });
  it('joins the tests\' line: red when either is red, not built while no test is the measure\'s', () => {
    const ok = { faults: [], text: 'the check' };
    expect(g.withMore({ state: 'PASS', text: 't' }, ok)).toEqual({ state: 'PASS', text: 't; the check' });
    expect(g.withMore({ state: 'PASS', text: 't' }, { faults: ['x exit code 1'], text: 'the check' })).toEqual({ state: 'FAIL', text: 't; the check; 1 fault: x exit code 1' });
    expect(g.withMore({ state: 'FAIL', text: 't' }, ok).state).toBe('FAIL');
    expect(g.withMore({ state: 'NOT BUILT', text: 'not built: t' }, { faults: ['x'], text: 'the check' }).state).toBe('NOT BUILT');
  });
});

describe('M9, the list of ground marks card by card', () => {
  const tsv = ['# words', 'kind\tcard\tmark\tplan_file\tcard_line', 'enemy\tHook\tCone\tE.md\t7', 'enemy\tSplit\tnone\tE.md\t9', 'boss\tW1 to W4\tW1: entryMark, none; W3: cone, Cone\tB.md\t4'].join('\n');
  const marks = g.groundMarks(tsv);
  it('counts the cards with a mark and with none by the cell mark: the one word none is none', () => {
    expect(marks).toEqual({ cards: 3, withMark: 2, without: 1 });
    expect(g.groundMarks('a\tb\n1\t2')).toBeNull();
    expect(g.groundMarks('')).toBeNull();
  });
  it('sums the counts the tests print, a line an owner, and holds the sums against the list\'s two', () => {
    const [withMark, without] = [g.MARK_PHRASES.withMark, g.MARK_PHRASES.without];
    const line = (who: string, a: number, b: number) => `M9: ${who}: ${withMark} ${a} (the plan's ${a}), ${without} ${b} (the plan's ${b}); ${a + b} cards played`;
    const base = { path: 'pipeline/GROUND-MARKS.tsv', list: marks, exists: true, printed: [line('all hands', marks!.withMark, marks!.without)] };
    const whole = g.readGroundMarks(base);
    expect(whole.faults).toEqual([]);
    expect(whole.text).toBe(`the list pipeline/GROUND-MARKS.tsv: 3 cards, 2 with a mark, 1 with none; the tests' printed lines (1 read) sum to 2 with a mark and 1 with none: 3 of the 3 cards played`);
    // Two owners, each with a part of the list: the sums are the list's.
    expect(g.readGroundMarks({ ...base, printed: [line('enemies', 1, 1), line('bosses', 1, 0)] }).faults).toEqual([]);
    // A part of the list, or more than the list (a card counted by two owners), is not the list.
    const notTheLists = 'the count the tests print is not the list\'s (2 with a mark, 1 with none)';
    expect(g.readGroundMarks({ ...base, printed: [line('enemies', 1, 1)] }).faults).toEqual([notTheLists]);
    expect(g.readGroundMarks({ ...base, printed: [line('enemies', 2, 1), line('bosses', 1, 0)] }).faults).toEqual([notTheLists]);
    // A line that holds one of the phrases and no pair of counts is a fault by itself, and counts nothing.
    for (const half of [`M9: enemies: ${withMark} 2`, `M9: enemies: ${withMark} two, ${without} one`, `M9: 2 cards, 1 ${without}`]) {
      const bare = g.readGroundMarks({ ...base, printed: [line('enemies', 2, 1), half] });
      expect(bare.faults, half).toHaveLength(1);
      expect(bare.faults[0]).toContain('gives no pair of counts');
    }
    // A line that holds neither phrase counts no card: it is named beside the count and fails nothing.
    const pieces = 'M9: marks laid in pieces (two made-up casts): 2 casts, 0 untold';
    const beside = g.readGroundMarks({ ...base, printed: [line('enemies', 2, 1), pieces] });
    expect(beside.faults).toEqual([]);
    expect(beside.text).toContain(`(1 read) sum to 2 with a mark and 1 with none`);
    expect(beside.text).toContain(`; 1 printed line beside the count, with neither phrase, counting no card: ${pieces}`);
    // It counts nothing: with no other line the sums are not the list's, and that is the fault.
    expect(g.readGroundMarks({ ...base, printed: [pieces] }).faults).toEqual([notTheLists]);
    // No printed line: the tests' own reading says so (readTests); the list's half adds no fault.
    expect(g.readGroundMarks({ ...base, printed: [] })).toEqual({ faults: [], text: 'the list pipeline/GROUND-MARKS.tsv: 3 cards, 2 with a mark, 1 with none' });
    expect(g.readGroundMarks({ ...base, exists: false, list: null }).faults).toEqual(['there is no list pipeline/GROUND-MARKS.tsv']);
    expect(g.readGroundMarks({ ...base, list: null }).faults).toHaveLength(1);
    expect(g.holdsCount('2,203 cards', 203)).toBe(false);
    expect(g.holdsCount('203 cards.', 203)).toBe(true);
  });
  it('reads a count as the whole number after its phrase, never a part of a longer one', () => {
    const [withMark, without] = [g.MARK_PHRASES.withMark, g.MARK_PHRASES.without];
    expect(g.countsPrinted([`M9: a: ${withMark} 51, ${without} 4.`, `M9: b: ${withMark} 2; ${without} 0`])).toEqual({ withMark: 53, without: 4, read: 2, unread: [], beside: [] });
    expect(g.countsPrinted([`M9: a: ${withMark} 1,203, ${without} 4`]).unread).toHaveLength(1);
    expect(g.countsPrinted([`M9: a: ${withMark} 5`]).read).toBe(0);
  });
  it('shows the list by its own column set, in the list\'s order', () => {
    const bySet = g.groundMarks(['kind\tset\tcard\tmark', 'enemy\tbehaviours\tHook\tCone', 'enemy\tbehaviours\tSplit\tnone', 'boss\tboss\tW1\tRing'].join('\n'));
    expect(bySet!.sets).toEqual([{ set: 'behaviours', cards: 2, withMark: 1, without: 1 }, { set: 'boss', cards: 1, withMark: 1, without: 0 }]);
    expect(g.readGroundMarks({ path: 'p', list: bySet, exists: true, printed: [] }).text).toBe('the list p: 3 cards, 2 with a mark, 1 with none, by set: behaviours 2 (1 and 1), boss 1 (1 and 0)');
  });
});

describe('M9, the condition of the reader\'s mend (the lead, Dec 3, 2026, 9:17 PM MT)', () => {
  // "Every line the reader reads today must still be there with both its count phrases (take one out: red), and
  // the sum must still be the list's; the line that holds neither phrase is printed in the gate's row as named
  // and not read."
  const root = new URL('../../', import.meta.url);
  const [withMark, without] = [g.MARK_PHRASES.withMark, g.MARK_PHRASES.without];
  // The tests that print a counted line of M9 today, a line an owner: the enemies, the named elites, the bosses'
  // loop, the roles, the lords of lands 1 to 4 and of lands 5 to 8. A name of a file, no value of the game.
  const COUNTED_TODAY = [
    'tests/sim/enemies/m9.test.ts', 'tests/sim/enemies/elites/m9.test.ts', 'tests/sim/boss/m9.test.ts',
    'tests/sim/boss/m9-roles.test.ts', 'tests/sim/boss/lords/m9-early.test.ts', 'tests/sim/boss/lords/m9-late.test.ts',
  ];
  // Every statement of tests/sim that prints a line beginning "M9: ", as it stands in its file.
  const printers = (readdirSync(new URL('tests/sim', root), { recursive: true }) as string[])
    .map((f) => `tests/sim/${f.split('\\').join('/')}`).filter((f) => f.endsWith('.test.ts')).sort()
    .flatMap((file) => readFileSync(new URL(file, root), 'utf8').split('\n').filter((l) => l.includes('console.log(`M9: ')).map((line) => ({ file, line })));
  // A phrase followed by the place of a number of the test's own.
  const gives = (line: string, phrase: string) => new RegExp(`(^|[^A-Za-z])${phrase} \\$\\{`).test(line);
  const holds = (line: string, phrase: string) => new RegExp(`(^|[^A-Za-z])${phrase}([^A-Za-z]|$)`).test(line);

  it('finds each counted line of today in its test, with both count phrases, each before a number', () => {
    const counted = printers.filter((p) => gives(p.line, withMark) && gives(p.line, without));
    for (const file of COUNTED_TODAY) expect(counted.filter((p) => p.file === file).map((p) => p.file), `${file} prints no line "M9: " with "${withMark} <n>" and "${without} <n>"`).toEqual([file]);
    // No statement holds one of the phrases alone, or a phrase with no number after it: the gate would read it as a fault.
    for (const p of printers) {
      const any = holds(p.line, withMark) || holds(p.line, without);
      expect(!any || (gives(p.line, withMark) && gives(p.line, without)), `${p.file}: ${p.line.trim().slice(0, 120)}`).toBe(true);
    }
    // The other statements hold neither phrase: the reader names them beside the count and reads no card from them.
    const others = printers.filter((p) => !counted.includes(p));
    for (const p of others) expect(g.countsPrinted([p.line]), p.file).toMatchObject({ read: 0, unread: [], beside: [p.line] });
  });

  it('goes red when a counted line is taken out or loses a phrase, and holds the sum against the list\'s own count', () => {
    const path = 'pipeline/GROUND-MARKS.tsv';
    const list = g.groundMarks(readFileSync(new URL(path, root), 'utf8'))!;
    expect(list.cards).toBeGreaterThan(0);
    expect(list.withMark + list.without).toBe(list.cards);
    // A line a set of the real list, with the list's own two counts of the set: together they are the list.
    const sets = list.sets!.filter((s) => s.cards > 0);
    expect(sets.length).toBeGreaterThan(1);
    const line = (s: { set: string, withMark: number, without: number }) => `M9: the cards of the set ${s.set}: ${withMark} ${s.withMark} (the plan's ${s.withMark}), ${without} ${s.without}; ${s.withMark + s.without} cards played`;
    const lines = sets.map(line);
    const pieces = 'M9: marks laid in pieces (two made-up casts): 2 casts, 0 untold';
    const read = (printed: string[]) => g.readGroundMarks({ path, list, exists: true, printed });
    const notTheLists = `the count the tests print is not the list's (${list.withMark} with a mark, ${list.without} with none)`;

    // Every line there, and the line with neither phrase beside them: no fault, the sum is the list's count of
    // cards, and the other line is printed in the row as named and not read.
    const whole = read([...lines, pieces]);
    expect(whole.faults).toEqual([]);
    expect(whole.text).toContain(`the tests' printed lines (${lines.length} read) sum to ${list.withMark} with a mark and ${list.without} with none: ${list.cards} of the ${list.cards} cards played`);
    expect(whole.text).toContain(`; 1 printed line beside the count, with neither phrase, counting no card: ${pieces}`);

    for (const [i, s] of sets.entries()) {
      const rest = lines.filter((_, at) => at !== i);
      // Taken out: the sum is no longer the list's.
      expect(read([...rest, pieces]).faults, `${s.set} taken out`).toEqual([notTheLists]);
      // Both phrases gone: the line is beside the count, counts nothing, and the sum is red as before.
      const neither = `M9: the cards of the set ${s.set}: ${s.withMark} and ${s.without}`;
      const gone = read([...rest, neither, pieces]);
      expect(gone.faults, `${s.set} with neither phrase`).toEqual([notTheLists]);
      expect(gone.text).toContain('2 printed lines beside the count');
      // One phrase gone, or a phrase with no number: a fault by itself, beside the sum's.
      for (const half of [`M9: the cards of the set ${s.set}: ${withMark} ${s.withMark}`, `M9: the cards of the set ${s.set}: ${s.withMark} cards, ${without} ${s.without}`, `M9: the cards of the set ${s.set}: ${withMark} some, ${without} ${s.without}`]) {
        const faults = read([...rest, half, pieces]).faults;
        expect(faults.some((f) => f.includes('gives no pair of counts')), half).toBe(true);
        expect(faults, half).toContain(notTheLists);
      }
    }
    // A line counted twice is more than the list: red.
    expect(read([...lines, lines[0], pieces]).faults).toEqual([notTheLists]);
  });
});

describe('M13, the packs\' tests by name', () => {
  const plan = ['## 2. The setting', 'The test that proves the showcase build holds no purchase code, `off_build_clean`, is run on it.', '## 12. Tests', '| Test | Proves |', '|---|---|', '| `off_build_clean` | a |', '| `buy_then_owned` | b |', '| `restore_twice` | c |', '## 13. After', '| `not_a_test` | d |'].join('\n');
  const names = g.packTests(plan);
  const showcaseName = g.showcasePackTest(plan);
  const showcase = [t('tests/packs/off.test.ts', ['off_build_clean: no purchase code'])];
  const dist = { path: PACKS.dist, files: 2, bytes: 1200, sha256: 'ab12'.repeat(16) };
  const tests = [t('tests/packs/buy.test.ts', ['packs', 'buy_then_owned']), t('tests/packs/buy.test.ts', ['restore_twice (renamed: restore again)'])];
  const proof = { built: true, shown: 'npm run packs', code: 0, recordPath: PACKS.record, record: { dist, tests } };

  it('reads the names of section 12 and the showcase build\'s test from section 2', () => {
    expect(names).toEqual(['off_build_clean', 'buy_then_owned', 'restore_twice']);
    expect(showcaseName).toBe('off_build_clean');
  });
  it('finds a test by the plan\'s name as a whole word', () => {
    expect(g.testsNamed([t('a', ['buy_then_owned_twice']), t('a', ['x buy_then_owned.'])], 'buy_then_owned')).toHaveLength(1);
  });
  it('is not built with no test and no proof build, passes with every name green, fails on a part', () => {
    expect(g.readM13({ names, showcaseName, showcase: [], packs: { ...proof, built: false, code: null, record: null } }).state).toBe('NOT BUILT');
    expect(g.readM13({ names, showcaseName, showcase, packs: proof }).state).toBe('PASS');
    const part = g.readM13({ names, showcaseName, showcase, packs: { ...proof, record: { dist, tests: tests.slice(0, 1) } } });
    expect(part.state).toBe('FAIL');
    expect(part.text).toContain('1 name with no test: restore_twice');
    expect(g.readM13({ names, showcaseName, showcase, packs: { ...proof, code: 1 } }).state).toBe('FAIL');
    expect(g.readM13({ names, showcaseName, showcase: [], packs: proof }).text).toContain('off_build_clean');
    // The showcase build's test in the proof build's record alone does not count for the showcase build.
    expect(g.readM13({ names, showcaseName, showcase: [], packs: { ...proof, record: { dist, tests: [...tests, ...showcase] } } }).state).toBe('FAIL');
    expect(g.readM13({ names, showcaseName, showcase, packs: { ...proof, record: { dist, tests, fault: 'unreadable' } } }).state).toBe('FAIL');
  });
  // tools/packs.mjs can still run the tests when it cannot read the proof build's output.
  it.each([
    { what: 'no dist field', record: { tests } },
    { what: 'a null dist', record: { tests, dist: null } },
    { what: 'the showcase path', record: { tests, dist: { ...dist, path: 'dist' } } },
    { what: 'zero files', record: { tests, dist: { ...dist, files: 0 } } },
    { what: 'zero bytes', record: { tests, dist: { ...dist, bytes: 0 } } },
    { what: 'a fractional file count', record: { tests, dist: { ...dist, files: 1.5 } } },
    { what: 'an unsafe byte count', record: { tests, dist: { ...dist, bytes: Number.MAX_SAFE_INTEGER + 1 } } },
    { what: 'a short digest', record: { tests, dist: { ...dist, sha256: dist.sha256.slice(1) } } },
    { what: 'a non-hex digest', record: { tests, dist: { ...dist, sha256: 'z'.repeat(64) } } },
    { what: 'an uppercase digest', record: { tests, dist: { ...dist, sha256: dist.sha256.toUpperCase() } } },
  ])('rejects green names and exit zero with $what', ({ record }) => {
    expect(g.readM13({ names, showcaseName, showcase, packs: { ...proof, record } }).state).toBe('FAIL');
  });
});

describe('the blockout proof', () => {
  const data = g.levelsOfData({ lands: [{ code: 'A', levels: [{ level: 1 }, { level: 2 }] }, { code: 'B', levels: [{ level: 1 }] }] });
  const fresh = { files: 3, bytes: 30, sha256: 'abc' };
  const dist = { ...fresh };

  it('names the lands by their code and the levels by land and number', () => {
    expect(data).toEqual({ lands: ['A', 'B'], levels: ['A.1', 'A.2', 'B.1'] });
  });

  describe('the ride of the levels', () => {
    const T = g.LEVELS_TABLE;
    it('is ridden by the riders\' own file, by the script only where the script is that file, with its table sent to out/work/', () => {
      const R = gate.PHASE2.ride;
      expect(gate.levelsCommand({ scripts: {}, own: false })).toBeNull();
      expect(gate.levelsCommand({ scripts: {}, own: true })?.argv).toEqual(['node', R.own, '--out', R.out]);
      expect(gate.levelsCommand({ scripts: { [R.script]: `node ${R.own}` }, own: true })?.argv).toEqual(['npm', 'run', R.script, '--', '--out', R.out]);
      expect(gate.levelsCommand({ scripts: { [R.script]: 'node tools/other.mjs' }, own: true })?.argv).toEqual(['node', R.own, '--out', R.out]);
      // The run's table never lands on the committed one: only keep and status write to tracked folders.
      expect(R.out).not.toBe(R.table);
      expect(R.out.startsWith('out/work/')).toBe(true);
    });
    const line = (level: string, over = {}) => ({ level, end: 'clear', ownEnd: true, named: null, throws: 0, error: null, others: '', ...over });
    const levels = data.levels.map((level) => line(level));
    const row = (level: string, end: string) => `| ${level} | 0 | ${end} | 9 | the same end |`;
    const tableOf = (rows: string[]) => ['# The ride', '', `| ${T.level} | Seed | ${T.end} | Ticks | The other windows |`, '| --- | --- | --- | --- | --- |', ...rows, '', '## Another table', '', '| Cue | Fired |', '| --- | --- |', '| A.1 | 4 |'].join('\n');
    const own = `${T.own}: clear at 10:00`;
    const table = tableOf(data.levels.map((l) => row(l, own)));
    const base = { built: true, command: { shown: 'npm run levels', code: 0 }, path: 'levels.json', record: { commit: 'h1', levels }, levels: data.levels, head: 'h1', tablePath: 'bots/out/levels.md', table };
    it('reads the committed table: the cell The end of each level\'s line, and no line of another table', () => {
      const read = g.levelsTable(table);
      expect([...(read?.ends ?? [])]).toEqual(data.levels.map((l) => [l, own]));
      expect(read?.twice).toEqual([]);
      expect(g.levelsTable(tableOf([row('A.1', own), row('A.1', own)]))?.twice).toEqual(['A.1']);
      expect(g.levelsTable('# no table\n\n| Cue | Fired |\n| --- | --- |\n| A.1 | 4 |')).toBeNull();
    });
    it('is not built without the riders\' command, passes when every level reached its own end in every ride', () => {
      expect(g.readLevels({ ...base, built: false }).state).toBe('NOT BUILT');
      const r = g.readLevels(base);
      expect(r.state).toBe('PASS');
      expect(r.text).toContain('3 of the 3 levels of the data ridden to the level\'s own end in every ride; 0 ended another way');
    });
    it('names a level that ended another way and is named, and does not go red for it, though the riders\' command exits 1', () => {
      const died = { ...base, command: { shown: 'npm run levels', code: 1 }, record: { commit: 'h1', levels: [line('A.1', { end: 'death', ownEnd: false, named: 'another end: death at 4:10' }), ...levels.slice(1)] }, table: tableOf([row('A.1', `${T.other}: death at 4:10`), ...data.levels.slice(1).map((l) => row(l, own))]) };
      const r = g.readLevels(died);
      expect(r.state).toBe('PASS');
      expect(r.text).toContain('2 of the 3 levels');
      expect(r.text).toContain('1 ended another way, named: A.1 (another end: death at 4:10)');
      // Another ride of the level, in another window, ended another way: the record names it in `others`.
      const window = g.readLevels({ ...base, command: { shown: 'npm run levels', code: 1 }, record: { commit: 'h1', levels: [line('A.1', { others: 'phone: death at 3:00' }), ...levels.slice(1)] } });
      expect(window.state).toBe('PASS');
      expect(window.text).toContain('1 ended another way, named: A.1 (phone: death at 3:00)');
    });
    it('is red on an end with no name, a throw, a level missing in the record or in the table, a table that is not this run\'s', () => {
      const withLevel = (l: object) => ({ commit: 'h1', levels: [l, ...levels.slice(1)] });
      const noName = g.readLevels({ ...base, record: withLevel(line('A.1', { end: 'death', ownEnd: false, named: null })), table: tableOf([row('A.1', 'death at 4:10'), ...data.levels.slice(1).map((l) => row(l, own))]) });
      expect(noName.state).toBe('FAIL');
      expect(noName.text).toContain('1 level ended another way with no name: A.1 (death)');
      // A level that was not ridden has no end: its words are no name of another end.
      const notRidden = g.readLevels({ ...base, record: withLevel(line('A.1', { end: null, ownEnd: false, named: 'not ridden' })), table: tableOf(data.levels.map((l) => row(l, own))) });
      expect(notRidden.state).toBe('FAIL');
      expect(notRidden.text).toContain('1 level reached no end and threw nothing: A.1 (not ridden)');
      // The file's other tables are not the levels' table: a row of theirs is no level and stands twice nowhere.
      const more = `${tableOf(data.levels.map((l) => row(l, own)))}\n\n## The caps\n\n| Window | Cap row |\n| --- | --- |\n| wide | computer |\n| ipad | computer |\n\n| Cap row | Cap |\n| --- | --- |\n| computer | 450 |\n`;
      expect([...g.levelsTable(more)!.ends.keys()]).toEqual(data.levels);
      expect(g.levelsTable(more)!.twice).toEqual([]);
      const threw = g.readLevels({ ...base, record: withLevel(line('A.1', { end: null, ownEnd: false, named: 'not built: the card holds no measure', throws: 4, error: 'The card holds no measure' })), table: tableOf([row('A.1', `${T.notBuilt} (throws at 3:00)`), ...data.levels.slice(1).map((l) => row(l, own))]) });
      expect(threw.state).toBe('FAIL');
      expect(threw.text).toContain('1 level not built, the ride throws: A.1 (The card holds no measure)');
      expect(g.readLevels({ ...base, record: { commit: 'h1', levels: levels.slice(1) } }).text).toContain('1 level of the data not in the record: A.1');
      expect(g.readLevels({ ...base, table: tableOf(data.levels.slice(1).map((l) => row(l, own))) }).text).toContain('1 level of the data with no line in bots/out/levels.md: A.1');
      // The committed table says the level ended by its own end; this run's ride threw: the table is not this tree's.
      const stale = g.readLevels({ ...base, record: withLevel(line('A.1', { end: null, ownEnd: false, throws: 1, error: 'x' })) });
      expect(stale.text).toContain('1 level whose committed line is not this run\'s: A.1');
      expect(g.readLevels({ ...base, table: null }).text).toContain('the table bots/out/levels.md is not committed');
      expect(g.readLevels({ ...base, table: '# words' }).state).toBe('FAIL');
    });
    it('is red on another commit, a failed command the record does not explain, no record', () => {
      expect(g.readLevels({ ...base, head: 'h2' }).text).toContain('the record is of commit h1');
      const failed = g.readLevels({ ...base, command: { shown: 'x', code: 1 } });
      expect(failed.state).toBe('FAIL');
      expect(failed.text).toContain('x exit code 1 and the record names no cause');
      // A cue outside the list is the cause of the exit, and M10's line to fail: not this one's.
      expect(g.readLevels({ ...base, command: { shown: 'x', code: 1 }, record: { ...base.record, cuesOutside: ['boom'] } }).state).toBe('PASS');
      expect(g.readLevels({ ...base, record: null }).state).toBe('FAIL');
      expect(g.readLevels({ ...base, record: { fault: 'no JSON' } }).state).toBe('FAIL');
    });
  });

  describe('the riders\' second table, a rider who holds a weapon', () => {
    const H = gate.PHASE2.held;
    it('is ridden by the riders\' own file with the words of the second table, its table sent to out/work/', () => {
      expect(gate.heldCommand({ scripts: {}, own: false })).toBeNull();
      expect(gate.heldCommand({ scripts: {}, own: true })?.argv).toEqual(['node', H.own, ...H.words, '--out', H.out]);
      expect(gate.heldCommand({ scripts: { [H.script]: `node ${H.own}` }, own: true })?.argv).toEqual(['npm', 'run', H.script, '--', ...H.words, '--out', H.out]);
      expect(gate.heldCommand({ scripts: { [H.script]: 'node tools/other.mjs' }, own: true })?.argv).toEqual(['node', H.own, ...H.words, '--out', H.out]);
      expect(H.out).not.toBe(H.table);
      expect(H.out.startsWith('out/work/')).toBe(true);
      expect(H.record).not.toBe(gate.PHASE2.ride.record);
    });
    const weapons = ['snare', 'bow'];
    const levels = ['A.1', 'B.1'];
    const ride = (weapon: string, level: string, over = {}) => ({ weapon, level, window: 'wide', seed: 0, end: 'clear', noEnd: false, thrown: null, well: true, ...over });
    const rides = weapons.flatMap((w) => levels.map((l) => ride(w, l)));
    const record = { commit: 'h1', pass: true, ridesCount: rides.length, weapons, levels, windows: ['wide'], notWell: [], rides };
    const base = { built: true, command: { shown: 'npm run levels -- --holds status', code: 0 }, path: 'held.json', record, head: 'h1', tablePath: 'bots/out/held.md', table: '# The second table' };
    const withRide = (r: object, notWell: object[] = []) => ({ ...record, pass: false, notWell, rides: [r, ...rides.slice(1)] });
    it('is not built without the riders\' second ride, passes when every ride held its weapon to the level\'s own end', () => {
      expect(g.readHeld({ ...base, built: false }).state).toBe('NOT BUILT');
      const r = g.readHeld(base);
      expect(r.state).toBe('PASS');
      expect(r.text).toContain('4 of the 4 rides held their weapon and reached the level\'s own end (2 weapons, 2 levels, the window wide)');
      expect(r.text).toContain('the committed table bots/out/held.md is there');
    });
    it('says a table not committed yet and is not red for it', () => {
      const r = g.readHeld({ ...base, table: null });
      expect(r.state).toBe('PASS');
      expect(r.text).toContain('the table bots/out/held.md is not committed');
    });
    it('is red on a ride that is not well, named with the record\'s own why', () => {
      const thrown = g.readHeld({ ...base, command: { shown: 'x', code: 1 }, record: withRide(ride('snare', 'A.1', { end: null, thrown: { message: 'x' }, well: false }), [{ weapon: 'snare', level: 'A.1', window: 'wide', seed: 0, why: 'throws' }]) });
      expect(thrown.state).toBe('FAIL');
      expect(thrown.text).toContain('3 of the 4 rides');
      expect(thrown.text).toContain('1 ride not well: snare on A.1 in wide, seed 0 (throws)');
      const died = g.readHeld({ ...base, record: withRide(ride('snare', 'A.1', { end: 'death', well: false }), [{ weapon: 'snare', level: 'A.1', window: 'wide', seed: 0, why: 'another end: death' }]) });
      expect(died.text).toContain('1 ride not well: snare on A.1 in wide, seed 0 (another end: death)');
      // A ride the list of the record does not name is read of the ride itself.
      const noEnd = g.readHeld({ ...base, record: withRide(ride('snare', 'A.1', { end: null, noEnd: true, well: false })) });
      expect(noEnd.text).toContain('snare on A.1 in wide, seed 0 (no end)');
      const notHeld = g.readHeld({ ...base, record: withRide(ride('snare', 'A.1', { well: false })) });
      expect(notHeld.state).toBe('FAIL');
      expect(notHeld.text).toContain('snare on A.1 in wide, seed 0 (its end: clear; the record\'s list does not name the ride)');
    });
    it('is red on a weapon and a level of the record with no ride, on no ride at all, on a count that is not the rides\'', () => {
      const less = g.readHeld({ ...base, record: { ...record, ridesCount: 3, rides: rides.slice(1) } });
      expect(less.state).toBe('FAIL');
      expect(less.text).toContain('1 weapon and level of the record with no ride: snare on A.1 in wide');
      expect(g.readHeld({ ...base, record: { ...record, ridesCount: 0, rides: [] } }).text).toContain('the record holds no ride');
      expect(g.readHeld({ ...base, record: { ...record, ridesCount: 5 } }).text).toContain('the record counts 5 rides and holds 4');
    });
    it('is red on another commit, a record that says no pass and names no ride, a failed command the record does not explain, no record', () => {
      expect(g.readHeld({ ...base, head: 'h2' }).text).toContain('the record is of commit h1');
      expect(g.readHeld({ ...base, record: { ...record, pass: false } }).text).toContain('the record does not say pass and names no ride');
      const failed = g.readHeld({ ...base, command: { shown: 'x', code: 1 } });
      expect(failed.state).toBe('FAIL');
      expect(failed.text).toContain('x exit code 1 and the record names no cause');
      expect(g.readHeld({ ...base, record: null }).state).toBe('FAIL');
      expect(g.readHeld({ ...base, record: { fault: 'no JSON' } }).state).toBe('FAIL');
    });
  });

  describe('the walk', () => {
    const screens = ['pause', 'title'];
    const windows = ['wide', 'phone'];
    const stills = screens.flatMap((screen) => windows.map((window) => ({ screen, window, still: `out/${screen}-${window}.png` })));
    const base = { built: true, path: 'walk.json', record: { dist, stills }, command: 'node tools/walk.mjs', screens, windows, exists: () => true, fresh };
    it('is not built without the tool, not green without a record of this build, green with a still a screen and window', () => {
      expect(g.readWalk({ ...base, built: false }).state).toBe('NOT BUILT');
      expect(g.readWalk({ ...base, record: null }).state).toBe('NOT GREEN');
      expect(g.readWalk({ ...base, record: { dist: { ...dist, sha256: 'other' }, stills } }).state).toBe('NOT GREEN');
      expect(g.readWalk({ ...base, fresh: null, freshNote: 'no build' }).state).toBe('NOT GREEN');
      expect(g.readWalk(base)).toMatchObject({ state: 'PASS' });
      expect(g.readWalk(base).text).toContain('4 of 4 screens and windows with every still kept');
    });
    it('fails on a screen and window with no still and on a still that is gone', () => {
      expect(g.readWalk({ ...base, record: { dist, stills: stills.slice(1) } }).text).toContain('1 screen and window with no still: pause in wide');
      expect(g.readWalk({ ...base, exists: (p: string) => !p.includes('title-phone') }).text).toContain('1 still named and gone');
    });
    it('takes more than one still a screen and window, a still under the record\'s folder, and the walk\'s own word', () => {
      const more = [...stills, { screen: 'title', window: 'wide', still: 'title-wide-large.png' }];
      const under = { ...base, path: 'out/walk/walk.json', record: { dist, stills: more, pass: true, whole: true } };
      expect(g.readWalk({ ...under, exists: (p: string) => p.startsWith('out/') }).state).toBe('PASS');
      expect(g.readWalk({ ...under, exists: (p: string) => p.startsWith('out/') && !p.includes('large') }).text).toContain('1 still named and gone: title-wide-large.png');
      expect(g.readWalk({ ...base, record: { dist, stills, pass: false } }).state).toBe('FAIL');
      expect(g.readWalk({ ...base, record: { dist, stills, whole: false } }).state).toBe('FAIL');
    });
    it('owes a screen in a window only where its folder holds a layout of the window\'s family, and excuses the pair only by its row of the list', () => {
      const families = [{ window: 'wide', family: 'computer' }, { window: 'phone', family: 'upright_phone' }];
      const files: Record<string, string[]> = { pause: ['pause_build_computer.json', 'pause_build_computer_t125.json', 'pause_build_upright_phone_t150.json'], title: ['title_computer.json'] };
      const layouts = (screen: string) => files[screen] ?? [];
      const notOwed = [{ screen: 'title', window: 'phone', stands: 'always', ground: 'no device screen: the plan, l.1' }];
      const listPath = 'tools/walk-not-owed.tsv';
      const noPhoneTitle = stills.filter((s) => !(s.screen === 'title' && s.window === 'phone'));
      // The title has no phone layout and a row of the list: it is said, counted apart, and the line is green.
      const read = g.readWalk({ ...base, record: { dist, stills: noPhoneTitle, windows: families }, layouts, notOwed, listPath });
      expect(read.state).toBe('PASS');
      expect(read.text).toContain('3 of 3 screens and windows with every still kept');
      expect(read.text).toContain('1 not composed for the window, no layout of its family in the screen\'s folder, and not owed, each by its row of tools/walk-not-owed.tsv: always, 1 (title in phone)');
      // A layout that is there with no still still fails, by a text size's file alone too.
      const noPhonePause = stills.filter((s) => !(s.screen === 'pause' && s.window === 'phone'));
      expect(g.readWalk({ ...base, record: { dist, stills: noPhonePause, windows: families }, layouts, notOwed, listPath }).text).toContain('1 screen and window with no still: pause in phone');
      // A family is the whole word: `phone` is not `upright_phone`, `computer` not `supercomputer`.
      const other = g.readWalk({ ...base, record: { dist, stills: noPhoneTitle, windows: families }, layouts: () => ['title_x_upright_phone_extra.json', 'title_supercomputer.json.bak'], notOwed, listPath });
      expect(other.text).toContain('(title in phone)');
      expect(other.state).toBe('PASS');
      // With no family in the record, or no reader of the folders, every screen is owed in every window, and no row is said to be past.
      const noFamily = g.readWalk({ ...base, record: { dist, stills: noPhoneTitle }, layouts, notOwed, listPath });
      expect(noFamily.state).toBe('FAIL');
      expect(noFamily.text).not.toContain('past');
      expect(g.readWalk({ ...base, record: { dist, stills: noPhoneTitle, windows: families }, notOwed, listPath }).state).toBe('FAIL');
      // A still that is there is counted, whatever the folder holds.
      expect(g.readWalk({ ...base, record: { dist, stills, windows: families }, layouts }).text).toContain('4 of 4 screens and windows');
    });
    it('turns red on a pair with no layout that the list does not name with its ground: the rule alone excuses nothing', () => {
      const families = [{ window: 'wide', family: 'computer' }, { window: 'phone', family: 'upright_phone' }];
      const files: Record<string, string[]> = { pause: ['pause_computer.json'], title: ['title_computer.json'] };
      const layouts = (screen: string) => files[screen] ?? [];
      const listPath = 'tools/walk-not-owed.tsv';
      const titleRow = { screen: 'title', window: 'phone', stands: 'until its layout exists', ground: 'owed, the layout is not made: the plan, l.2' };
      const wideOnly = stills.filter((s) => s.window === 'wide');
      const record = { dist, stills: wideOnly, windows: families };
      // The red control: two pairs hold no phone layout; one has its row, the other (the one more) has none.
      const red = g.readWalk({ ...base, record, layouts, notOwed: [titleRow], listPath });
      expect(red.state).toBe('FAIL');
      expect(red.text).toContain('1 screen and window with no layout of the window\'s family and no row with its ground in tools/walk-not-owed.tsv: pause in phone');
      expect(red.text).toContain('until its layout exists, 1 (title in phone)');
      expect(red.text).toContain('2 of 3 screens and windows with every still kept');
      // On the list with its ground, the same walk is green; by how long each row stands.
      const green = g.readWalk({ ...base, record, layouts, notOwed: [titleRow, { screen: 'pause', window: 'phone', stands: 'always', ground: 'no device screen: the plan, l.3' }], listPath });
      expect(green.state).toBe('PASS');
      expect(green.text).toContain('2 not composed for the window');
      expect(green.text).toContain('always, 1 (pause in phone); until its layout exists, 1 (title in phone)');
      // No list at all, an empty list, and a row with no ground excuse nothing.
      expect(g.readWalk({ ...base, record, layouts }).state).toBe('FAIL');
      expect(g.readWalk({ ...base, record, layouts, notOwed: [], listPath }).text).toContain('2 screens and windows with no layout of the window\'s family and no row with its ground');
      const bare = g.readWalk({ ...base, record, layouts, notOwed: [titleRow, { screen: 'pause', window: 'phone', stands: 'always', ground: ' ' }], listPath });
      expect(bare.state).toBe('FAIL');
      expect(bare.text).toContain('1 row of the list with no ground, excusing nothing: pause in phone');
      // A row past its time (the layout is in the folder now) excuses nothing: the pair is owed its still; a row
      // of a pair that is walked is named as past and the line stays green.
      const withLayout = (screen: string) => (screen === 'title' ? ['title_computer.json', 'title_upright_phone.json'] : files[screen] ?? []);
      const pauseRow = { screen: 'pause', window: 'phone', stands: 'always', ground: 'no device screen: the plan, l.3' };
      const owedNow = g.readWalk({ ...base, record, layouts: withLayout, notOwed: [titleRow, pauseRow], listPath });
      expect(owedNow.state).toBe('FAIL');
      expect(owedNow.text).toContain('1 screen and window with no still: title in phone');
      expect(owedNow.text).toContain('1 row of the list past and excusing nothing');
      const walked = g.readWalk({ ...base, record: { dist, stills: stills.filter((s) => !(s.screen === 'pause' && s.window === 'phone')), windows: families }, layouts: withLayout, notOwed: [titleRow, pauseRow, { screen: 'gone', window: 'phone', stands: 'always', ground: 'a screen that left' }], listPath });
      expect(walked.state).toBe('PASS');
      expect(walked.text).toContain('2 rows of the list past and excusing nothing (the pair holds a layout or a still now, or is no composed screen and window of the config): title in phone, gone in phone');
    });
    it('reads the committed list: every row a screen, a window of the config, how long it stands and a ground, no pair twice', () => {
      const rows = g.walkList(read('tools/walk-not-owed.tsv')) as Record<string, string>[];
      const config = JSON.parse(read('config/showcase.json')) as { windows: Record<string, unknown> };
      const windowsOf = Object.keys(config.windows).filter((k) => config.windows[k] !== null && typeof config.windows[k] === 'object');
      for (const row of rows) {
        expect(Object.keys(row)).toEqual(['screen', 'window', 'stands', 'ground']);
        expect(row.screen).toMatch(/^[a-z0-9_]+$/);
        expect(windowsOf, `${row.window} is a window of config/showcase.json`).toContain(row.window);
        expect(['always', 'until its layout exists']).toContain(row.stands);
        expect(row.ground!.trim().length).toBeGreaterThan(0);
      }
      expect(new Set(rows.map((r) => `${r.screen} ${r.window}`)).size).toBe(rows.length);
      // The list as it stands, by name: a row more is a change of this line too, and the manager is told
      // (BUILD-33A, 6 (d)). Whether a pair of the tree lacks a row is the gate's line WALK, on the walk's record.
      expect(rows.map((r) => `${r.screen} in ${r.window}, ${r.stands}`)).toEqual([
        'app_icon in ipad, always', 'app_icon in phoneUpright, always', 'app_icon in phoneSideways, always',
        'kit_swatch in ipad, always', 'kit_swatch in phoneUpright, always', 'kit_swatch in phoneSideways, always',
      ]);
      // The two rows of remap_keys on the phones went when their layouts came into the folder (the gate on the
      // landed t36 named them past and excusing nothing).
    });
  });

  describe('a ride a land', () => {
    const lands = data.lands.map((land) => ({ land, level: `${land}.1`, end: 'death', passed: true }));
    const base = { built: true, path: 'lands.json', record: { dist, lands }, command: 'node tools/playproof.mjs --lands', lands: data.lands, fresh };
    it('is not built without the option, not green without a record of this build, green with a ride a land', () => {
      expect(g.readLands({ ...base, built: false }).state).toBe('NOT BUILT');
      expect(g.readLands({ ...base, record: null }).state).toBe('NOT GREEN');
      expect(g.readLands({ ...base, record: { dist: { ...dist, bytes: 31 }, lands } }).state).toBe('NOT GREEN');
      expect(g.readLands(base).state).toBe('PASS');
    });
    it('fails on a land with no ride or a ride not passed', () => {
      expect(g.readLands({ ...base, record: { dist, lands: lands.slice(1) } }).text).toContain('A: no ride');
      expect(g.readLands({ ...base, record: { dist, lands: [{ ...lands[0], passed: false }, lands[1]] } }).text).toContain('A: not passed');
    });
  });
});

describe('the pictures\' marks, a line of the gate from the first pack\'s landing', () => {
  const whole = { assertions: true, bound: true, signed: true, chain: true };
  const picture = (path: string, more: Record<string, unknown> = {}) => ({ path, there: true, row: 3, block: true, proof: whole, ...more });
  const record = { refused: { model: 'badmodel_5' }, pictures: [picture('a.png'), picture('b.png', { row: null }), { path: 'c.png', there: false, row: 4 }], shipped: [{ file: 'public/assets/la1/la1-0.webp', faults: [] }], faults: [] as string[] };
  const base = { code: 0, lastLine: 'marks: PASS  2 pictures read', path: 'marks.json', record, command: 'npm run marks' };

  it('passes on the command\'s PASS and says the counts of its record: the pictures, the blocks that hold, what ships', () => {
    const r = g.readMarks(base);
    expect(r.state).toBe('PASS');
    expect(r.text).toContain(`${record.pictures.filter((p) => p.there).length} pictures read (1 named by a row of ASSETS.md)`);
    expect(r.text).toContain('2 with a block, 2 of them whole');
    expect(r.text).toContain('1 of 1 shipped file traced');
    expect(r.text).toContain('who holds the certificate is not checked');
    // A tree on which nothing ships has nothing to trace, and says so.
    const none = g.readMarks({ ...base, record: { ...record, shipped: [] } });
    expect(none.state).toBe('PASS');
    expect(none.text).toContain('no file ships yet');
  });

  it('fails on a fault of the record, by name with its owner; on an exit code; on a last line that is no PASS; with no record', () => {
    const fault = 'a.png: its block does not hold: it is not of this file\'s bytes';
    const r = g.readMarks({ ...base, code: 1, lastLine: 'marks: FAIL', record: { ...record, pictures: [picture('a.png', { proof: { ...whole, bound: false } })], faults: [fault] } });
    expect(r.state).toBe('FAIL');
    expect(r.text).toContain('1 with a block, 0 of them whole');
    expect(r.text).toContain(fault);
    expect(r.text).toContain('Owner of a fault: the painter');
    expect(g.readMarks({ ...base, code: 1 }).state).toBe('FAIL');
    expect(g.readMarks({ ...base, lastLine: 'marks: something else' }).text).toContain('does not begin "marks: PASS"');
    expect(g.readMarks({ ...base, record: null }).state).toBe('FAIL');
    expect(g.readMarks({ ...base, record: null }).text).toContain('wrote no record marks.json');
    expect(g.readMarks({ ...base, record: { fault: 'no JSON' } }).state).toBe('FAIL');
  });
});

describe('the judged list present', () => {
  // The lead's rule of Dec 4, 2026, 3:27 PM and 3:33 PM MT, (a) to (d). Every number and name below is the test's own.
  const ride = { seed: 4, level: 'A.1', second: 12.5, window: 'wide' };
  const screen = { seed: null, level: null, second: null, window: 'wide', screen: 'main_menu', moment: 'saved' };
  const later = { seed: null, level: null, second: null, window: 'wide', waitsOn: 'the lords' };
  const units = {
    film: { builtInPhase: 9, views: { still1: null } },
    rider: { builtInPhase: 2, views: { still1: ride, clip: { ...ride, replay: 'replays/a.json' } } },
    menus: { builtInPhase: 4, views: { still1: screen, still2: later } },
  };
  const rows = (names: string[]) => `# Progress\n\n## Judged list\n\nWritten by the lead.\n\n| View | Set |\n|---|---|\n${names.map((n) => `| \`${n}\` | a row |`).join('\n')}\n\n## Next`;
  const all = ['rider.still1', 'rider.clip', 'menus.still1', 'menus.still2'];
  const proof = { command: { shown: 'node tools/views.mjs menus --only still1', code: 0 }, path: 'out/work/views/menus/views.json', record: { commit: 'h1', pass: true, views: [{ name: 'still1', screen: { id: 'main_menu', moment: 'saved' } }] } };
  const base = {
    progress: rows(all), units, film: 'film', windows: ['wide'], levels: ['A.1'], phase: 2, head: 'h1',
    replays: [{ file: 'replays/a.json', seed: 4, level: 'A.1' }], passes: new Map([['replays/a.json', true]]), screens: { 'menus.still1': proof },
  };

  it('reads a section of the progress file', () => {
    expect(g.progressSection(base.progress, 'Judged list')).toContain('| `rider.still1` | a row |');
    expect(g.progressSection(base.progress, 'Absent')).toBeNull();
  });
  it('names the views of a screen that are set, for the gate to open', () => {
    expect(g.screenViews({ units, film: 'film', windows: ['wide'] })).toEqual([{ unit: 'menus', view: 'still1', screen: 'main_menu', moment: 'saved' }]);
    expect(gate.viewCommand('menus', 'still1')).toEqual({ argv: ['node', gate.PHASE2.views.tool, 'menus', '--only', 'still1'], shown: `node ${gate.PHASE2.views.tool} menus --only still1`, record: `${gate.PHASE2.views.out}/menus/views.json` });
  });
  it('passes when the list names every view, every view due is set and proved, and every view set early has its proof', () => {
    const r = g.readJudged(base);
    expect(r.state).toBe('PASS');
    expect(r.text).toContain('written, 4 of the 4 views named');
    expect(r.text).toContain('4 views of the 2 units other than the film, 3 set (2 of a ride, 1 of a screen), 3 with their proof');
    expect(r.text).toContain('due at this gate (the units built in phase 2 or before): 2 views, 2 set, 2 proved');
    // (d) A view of a later phase that is not set is no fault: it is printed with its phase and what it waits on.
    expect(r.text).toContain('1 view not set and not due yet: Phase 4: 1 (menus.still2 waits on: the lords)');
    expect(r.notDue).toEqual([{ name: 'menus.still2', phase: 4, waitsOn: 'the lords' }]);
  });
  it('(a) is red on a list that reads none, on a view the list does not name, on a name that is no view', () => {
    expect(g.readJudged({ ...base, progress: '## Judged list\n\nnone\n' }).text).toContain('kit/PROGRESS.md, Judged list, reads none');
    const less = g.readJudged({ ...base, progress: rows(all.slice(1)) });
    expect(less.state).toBe('FAIL');
    expect(less.text).toContain('written, 3 of the 4 views named');
    expect(less.text).toContain('1 view the list does not name: rider.still1');
    const over = g.readJudged({ ...base, progress: rows([...all, 'rider.still9']) });
    expect(over.state).toBe('FAIL');
    expect(over.text).toContain('1 name of the list that is no view of the config: rider.still9');
    // A name in the words of a row is not a row's name: the row begins with it.
    expect(g.readJudged({ ...base, progress: rows(all.slice(1)) + '\n' }).state).toBe('FAIL');
    expect(g.readJudged({ ...base, progress: rows(all.slice(1)).replace('a row', 'as rider.still1') }).state).toBe('FAIL');
  });
  it('(b) is red on a view due at this gate that is not set, and takes a later phase\'s as not due', () => {
    const due = { ...units, menus: { ...units.menus, builtInPhase: 2 } };
    const r = g.readJudged({ ...base, units: due });
    expect(r.state).toBe('FAIL');
    expect(r.text).toContain('due at this gate (the units built in phase 2 or before): 4 views, 3 set, 3 proved');
    expect(r.text).toContain('1 view due at this gate and not set: menus.still2 (seed, level, second)');
    // The same views at the gate of a phase before theirs: none due.
    const early = g.readJudged({ ...base, phase: 1 });
    expect(early.state).toBe('PASS');
    expect(early.text).toContain('due at this gate (the units built in phase 1 or before): 0 views, 0 set, 0 proved');
    expect(g.readJudged({ ...base, units: { ...units, rider: { views: units.rider.views } } }).text).toContain('rider names no builtInPhase');
  });
  it('(c) holds a view set early all the same: a ride\'s replay committed and passing M4', () => {
    const early = { ...units, rider: { ...units.rider, builtInPhase: 4 } };
    expect(g.readJudged({ ...base, units: early }).state).toBe('PASS');
    expect(g.readJudged({ ...base, units: early, replays: [] }).text).toContain('no committed replay of seed 4 and level A.1');
    expect(g.readJudged({ ...base, units: early, passes: new Map([['replays/a.json', false]]) }).text).toContain('replays/a.json does not pass M4');
    expect(g.readJudged({ ...base, units: early, passes: null }).state).toBe('FAIL');
    const r = g.readJudged({ ...base, units: early, replays: [] });
    expect(r.text).toContain('3 set (2 of a ride, 1 of a screen), 1 with their proof');
    expect(r.text).toContain('2 views set without their proof');
  });
  it('(c) holds a view of a screen by the views tool on the built page: exit 0, pass, the same screen and moment', () => {
    const with_ = (over: object) => g.readJudged({ ...base, screens: { 'menus.still1': { ...proof, ...over } } });
    expect(g.readJudged({ ...base, screens: {} }).text).toContain('menus.still1 (not opened: no run of the views tool for it)');
    expect(with_({ command: { shown: 'x', code: 1 } }).text).toContain('menus.still1 (x exit code 1)');
    expect(with_({ record: null }).text).toContain('menus.still1 (no record out/work/views/menus/views.json)');
    expect(with_({ record: { ...proof.record, pass: false } }).text).toContain('menus.still1 (the record does not say pass)');
    expect(with_({ record: { ...proof.record, commit: 'h2' } }).text).toContain('menus.still1 (the record is of commit h2)');
    expect(with_({ record: { ...proof.record, views: [{ name: 'still1', screen: { id: 'main_menu', moment: 'new' } }] } }).text).toContain('menus.still1 ("main_menu/new" stood, not main_menu/saved)');
    expect(with_({ record: { ...proof.record, views: [] } }).text).toContain('menus.still1 (the record holds no view still1)');
    expect(with_({ record: { ...proof.record, views: [{ name: 'still1', fault: 'the still is not written' }] } }).text).toContain('menus.still1 (the still is not written)');
    expect(with_({ record: null }).state).toBe('FAIL');
  });
  it('is red on a view set in part, whatever its phase', () => {
    const part = { ...units, menus: { ...units.menus, views: { still1: screen, still2: { ...ride, level: 'B.9' } } } };
    const r = g.readJudged({ ...base, units: part });
    expect(r.state).toBe('FAIL');
    // The words in the brackets are what the view LACKS (Dec 7, 2026: "screens-menus.clip (level, second)" was
    // read as what it holds).
    expect(r.text).toContain('1 view set in part: menus.still2 (lacks level)');
    const half = { ...units, menus: { ...units.menus, views: { still1: { ...screen, moment: undefined }, still2: later } } };
    expect(g.readJudged({ ...base, units: half }).text).toContain('1 view set in part: menus.still1 (lacks moment)');
  });
  it('is not built with nothing written and no view set', () => {
    const empty = { rider: { builtInPhase: 4, views: { still1: { seed: null, level: null, second: null, window: 'wide' } } } };
    expect(g.readJudged({ ...base, progress: '## Judged list\n\nnone\n', units: empty }).state).toBe('NOT BUILT');
    expect(g.readJudged({ ...base, progress: '# Progress', units: empty }).state).toBe('NOT BUILT');
  });
});

describe('the last line of phase 2', () => {
  const words = { checks: 'the checks', rest: 'the rest' };
  it('is green only when no line is red, and a line not due is not red', () => {
    const green = g.summary2([{ id: 'M1', state: 'PASS' }, { id: 'M12.15', state: 'NOT DUE' }], words);
    expect(green.code).toBe(0);
    expect(green.line).toContain('PASS (0 red of 2 lines)');
    expect(green.line).toContain('not due: M12.15');
  });
  it('names every red line by its kind', () => {
    const red = g.summary2([{ id: 'M1', state: 'PASS' }, { id: 'M4', state: 'FAIL' }, { id: 'M2', state: 'NOT BUILT' }, { id: 'WALK', state: 'NOT GREEN' }], words);
    expect(red.code).toBe(1);
    expect(red.line).toContain('FAIL (3 red of 4 lines); fail: M4; not built: M2; not green: WALK; pass: M1');
    expect(g.summary2([{ id: 'M2', state: 'NOT BUILT' }], words).line).toContain(': NOT BUILT (1 red');
    expect(g.summary2([{ id: 'WALK', state: 'NOT GREEN' }], words).code).toBe(1);
    // A line not run (PLAY, whose proof another makes) is red and is named apart.
    // A line this host could not measure truthfully is red and is named apart (the lead, Dec 6, 2026, 3:48 AM MT).
    const unfit = g.summary2([{ id: 'M1', state: 'NOT MEASURED ON THIS HOST' }, { id: 'M3', state: 'PASS' }], words);
    expect(unfit.code).toBe(1);
    expect(unfit.line).toContain(': NOT GREEN (1 red of 2 lines); fail: none; not built: none; not green: none; not measured on this host: M1; pass: M3;');
    expect(g.summary2([{ id: 'M1', state: 'NOT MEASURED ON THIS HOST' }, { id: 'M3', state: 'FAIL' }], words).line).toContain(': FAIL (2 red of 2 lines); fail: M3;');
    expect(g.summary2([{ id: 'M1', state: 'PASS' }], words).line).not.toContain('not measured on this host');
    const notRun = g.summary2([{ id: 'M1', state: 'PASS' }, { id: 'PLAY', state: 'NOT RUN' }, { id: 'WALK', state: 'NOT GREEN' }], words);
    expect(notRun.code).toBe(1);
    expect(notRun.line).toContain('NOT GREEN (2 red of 3 lines); fail: none; not built: none; not green: WALK; not run: PLAY; pass: M1');
    expect(red.line).not.toContain('not run');
  });
  it('holds phase 2 among the phases, with its words', () => {
    expect(gate.PHASES).toContain('2');
    expect(gate.PHASE_WORDS[2].checks).toContain('JUDGED');
    expect(gate.playRecord('2')).toBe(gate.PLAY_RECORD.replace('phase-1', 'phase-2'));
    expect(gate.neverFailsIn('2')).toBe(true);
  });
});

describe('npm run packs, its verdict', () => {
  it('lists the test files of a folder', () => {
    expect(testFiles(['b.test.ts', 'a.test.ts', 'README.md', 'helper.ts'], PACKS.tests)).toEqual([`${PACKS.tests}/a.test.ts`, `${PACKS.tests}/b.test.ts`]);
  });
  it('is not built without pack code or tests, fails on the build or a test, passes else', () => {
    expect(verdict({ code: false, files: [], build: null, vitest: null, tests: [] })).toMatchObject({ state: 'NOT BUILT', built: false });
    expect(verdict({ code: true, files: [], build: null, vitest: null, tests: [] }).state).toBe('NOT BUILT');
    expect(verdict({ code: true, files: ['a'], build: 1, vitest: null, tests: [] }).state).toBe('FAIL');
    expect(verdict({ code: true, files: ['a'], build: 0, vitest: 1, tests: [{ status: 'failed' }] }).state).toBe('FAIL');
    expect(verdict({ code: true, files: ['a'], build: 0, vitest: 0, tests: [{ status: 'skipped' }] }).state).toBe('FAIL');
    expect(verdict({ code: true, files: ['a'], build: 0, vitest: 0, tests: [{ status: 'passed' }] })).toMatchObject({ state: 'PASS', built: true });
  });
});

describe('the ledger of the known items', () => {
  const list = ['part\trow\tmodule\tpicture\tplace\twhat is wrong\tcure\truling', 'Words\tR1\ttitle\ta.webp\tp\tw\tc\tr', 'Words\tR1\ttitle\ta.webp\tp2\tw2\tc2\tr2', 'Store\tR2\tstore\tb.webp\tp\tw\tc\tr', ''].join('\n');
  const rows = listRows(list);
  it('lays one open line a row, keyed by the row\'s line in the list', () => {
    const lines = lay(rows, []);
    expect(lines.map((l) => l.line)).toEqual(['2', '3', '4']);
    expect(lines.every((l) => l.state === OPEN.state && l.reason === OPEN.reason)).toBe(true);
    expect(faultsOf(rows, ledgerLines(toTsv(lines)))).toEqual([]);
  });
  it('keeps a line that was cured and opens a line whose row moved', () => {
    const cured = lay(rows, []).map((l) => (l.line === '3' ? { ...l, state: 'cured', reason: '', commit: 'abc', still: 's.png' } : l));
    expect(lay(rows, cured)[1]).toMatchObject({ state: 'cured', commit: 'abc', still: 's.png' });
    expect(lay(rows, cured.map((l) => ({ ...l, module: 'other' })))[1]).toMatchObject(OPEN);
  });
  it('names a row without its line, a line without its row and a line with no whole state', () => {
    const lines = lay(rows, []);
    expect(faultsOf(rows, lines.slice(1))[0]).toContain('row 2 of the list (title) has no line');
    expect(faultsOf(rows.slice(0, 2), lines)[0]).toContain('line 4 of the ledger has no row');
    expect(faultsOf(rows, lines.map((l) => (l.line === '2' ? { ...l, state: 'cured' } : l)))[0]).toContain('no whole state');
  });
});

describe('what the plan gives the readers today', () => {
  it('says so when the copy for the plan\'s check of record cannot be laid', () => {
    const none = mkdtempSync(join(tmpdir(), 'dk-m7-'));
    try {
      const run = gate.textCheckRun(none);
      expect(run.fault).toContain('git ls-tree HEAD of 5 named paths exit code 128');
      expect(run.code).toBeNull();
      expect(g.readTextCheck({ ...run, lastLine: '', copy: g.TEXT_CHECK.copy, keptPath: g.TEXT_CHECK.kept, planPath: g.TEXT_CHECK.report }).faults).toHaveLength(1);
    } finally {
      rmSync(none, { recursive: true, force: true });
    }
  });
  it('gives seams, each with a row of the ledger that opens as the plan does', () => {
    const seams = g.storeSeams(read(gate.PHASE2.seams.plan));
    const ledger = g.seamsLedger(read(gate.PHASE2.seams.ledger));
    expect(seams.length).toBeGreaterThan(0);
    // Every seam has a row or more (a seam with several proofs has a row for each), in the plan's order, and no row is of another seam.
    expect([...new Set(ledger.map((r) => Number(r.n)))]).toEqual(seams.map((s) => s.n));
    for (const r of ledger) expect(seams[Number(r.n) - 1].opens.startsWith(r.opens), `seam ${r.n}`).toBe(true);
    // A command of the ledger is `hostcheck` or the words of a command the gate can run.
    const commands = ledger.filter((r) => r.how === 'command' && r.proof !== 'hostcheck');
    expect(gate.ledgerCommands(ledger).map((c) => c.proof)).toEqual([...new Set(commands.map((r) => r.proof))]);
  });
  it('gives the names of the packs\' tests, the showcase build\'s among them', () => {
    const plan = read(gate.PHASE2.packsPlan);
    const names = g.packTests(plan);
    expect(names.length).toBeGreaterThan(0);
    expect(names).toContain(g.showcasePackTest(plan));
  });
  it('gives the caps of every row and kind, the levels, the lands and the cues', () => {
    const caps = g.capsOfData(JSON.parse(read(gate.PHASE2.settings)));
    for (const row of g.CAP_ROWS) for (const kind of g.CAP_KINDS) expect(caps[row][kind], g.capSetting(row, kind)).toBeGreaterThan(0);
    const data = g.levelsOfData(JSON.parse(read(gate.PHASE2.levels)));
    expect(data.lands.length).toBeGreaterThan(0);
    expect(data.levels.length).toBeGreaterThanOrEqual(data.lands.length);
    expect(new Set(data.levels).size).toBe(data.levels.length);
    expect(JSON.parse(read(gate.PHASE2.cues)).cueOrder.length).toBeGreaterThan(0);
  });
});
