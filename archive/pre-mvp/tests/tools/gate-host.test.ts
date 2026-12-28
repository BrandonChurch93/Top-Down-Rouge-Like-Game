// The gate's notes of its host and of the kind of a red (tools/lib/gate-host.mjs).
// Dec 6, 2026: three rules of the lead were held by hand alone, and each had cost a gate: a whole run is
// alone; the disk keeps 3 GB free before a long run; a red by a time limit alone is named as such and run
// again alone, and a red with a full disk in its words is not its builder's. The gate now says in notes what
// its host was and of what kind a red is. A note changes no line: these tests hold the words and the kinds.
import { describe, expect, it, vi } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import * as host from '../../tools/lib/gate-host.mjs';

// This file reads a folder's free space, git's config and the list of processes, and decodes nothing: 60 s.
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = resolve(__dirname, '../..');

// The words as vitest 5.1.2 writes them into its JSON report (MEASURED Dec 6, 2026, on a file of five tests
// made for it: a test over its limit, a wrong value, a thrown ENOSPC, a hook over its limit, a file that
// throws while it is read): a test's `failureMessages` are its errors' stacks; a file that could not be read
// has `status: 'failed'`, its words in `message` and no test; a hook over its limit leaves its tests
// skipped, the file failed, and its words in the print alone.
const limit = (ms: number, what = 'Test'): string => `${what}TimeoutError: ${what} timed out in ${ms}ms.\nIf this is a long-running ${what.toLowerCase()}, pass a timeout value as the last argument or configure it globally with "${what.toLowerCase()}Timeout".\n    at task (file:///x/node_modules/vitest/dist/chunks/run.js:1:1)`;
const wrong = 'AssertionError: expected 1 to be 2 // Object.is equality\n    at /repo/tests/a.test.ts:4:31';
const full = 'Error: ENOSPC: no space left on device, write\n    at /repo/tests/a.test.ts:5:35';
const test = (title: string, status: string, failureMessages: string[] = [], ancestorTitles: string[] = []): object => ({ title, status, failureMessages, ancestorTitles });
const report = (files: { name: string, status?: string, message?: string, tests?: object[] }[]): object => ({
  testResults: files.map((f) => ({ name: f.name, status: f.status ?? 'failed', message: f.message ?? '', assertionResults: f.tests ?? [] })),
});

describe('the kind of a red', () => {
  it('names a red by a time limit alone, with its milliseconds', () => {
    expect(host.kindOf([limit(240000)])).toEqual({ kind: 'limit', ms: 240000 });
    expect(host.kindOf([limit(10000, 'Hook')])).toEqual({ kind: 'limit', ms: 10000 });
    // Two errors of one test, one of them no time limit: it is no red by a time limit ALONE.
    expect(host.kindOf([limit(5000), wrong]).kind).toBe('other');
    expect(host.kindOf([wrong]).kind).toBe('other');
  });

  it('names a red with a full disk in its words, with the line that says so', () => {
    expect(host.kindOf([full])).toEqual({ kind: 'disk', line: 'Error: ENOSPC: no space left on device, write' });
    expect(host.kindOf(['Error: write failed\nNo space left on device'])).toEqual({ kind: 'disk', line: 'No space left on device' });
    // A full disk outranks the time limit beside it: the test may have waited on a file that never came.
    expect(host.kindOf([limit(60000), full]).kind).toBe('disk');
  });

  it('calls a red with no words silent, and guesses nothing of it', () => {
    expect(host.kindOf([])).toEqual({ kind: 'silent' });
    expect(host.kindOf(['', '  '])).toEqual({ kind: 'silent' });
  });
});

describe('the reds of a report', () => {
  const r = report([
    { name: '/repo/tests/a.test.ts', tests: [
      test('slow', 'failed', [limit(240000)], ['the loop']),
      test('wrong', 'failed', [wrong]),
      test('disk', 'failed', [full]),
      test('fine', 'passed'),
      test('under a slow hook', 'skipped', [], ['hooked']),
    ] },
    { name: '/repo/tests/b.test.ts', message: 'ENOSPC: no space left on device, open x' },
    { name: '/repo/tests/c.test.ts', message: '', tests: [test('left by its hook', 'skipped')] },
    { name: '/repo/tests/d.test.ts', status: 'passed', tests: [test('fine', 'passed')] },
  ]);

  it('reads every failed test, and every failed file that holds no failed test', () => {
    expect(host.redsOf(r, '/repo')).toEqual([
      { file: 'tests/a.test.ts', titles: ['the loop', 'slow'], kind: 'limit', ms: 240000 },
      { file: 'tests/a.test.ts', titles: ['wrong'], kind: 'other' },
      { file: 'tests/a.test.ts', titles: ['disk'], kind: 'disk', line: 'Error: ENOSPC: no space left on device, write' },
      { file: 'tests/b.test.ts', titles: [], kind: 'disk', line: 'ENOSPC: no space left on device, open x' },
      { file: 'tests/c.test.ts', titles: [], kind: 'silent' },
    ]);
    expect(host.redsOf(null)).toEqual([]);
    expect(host.redsOf({})).toEqual([]);
  });

  it('reads the print for the words a report does not hold: a hook over its limit, a full disk', () => {
    const out = ['stdout | tests/x.test.ts', ' FAIL  tests/c.test.ts > hooked', 'Error: Hook timed out in 10000ms.', 'If this is a long-running hook, pass a timeout value', 'Error: Test timed out in 240000ms.', 'Error: Test timed out in 240000ms.', 'npm ERR! ENOSPC: no space left on device, write', 'fine'].join('\n');
    expect(host.printOf(out)).toEqual({
      limits: [{ what: 'Hook', ms: 10000, times: 1 }, { what: 'Test', ms: 240000, times: 2 }],
      disk: { times: 1, first: 'npm ERR! ENOSPC: no space left on device, write' },
    });
    expect(host.printOf('')).toEqual({ limits: [], disk: { times: 0, first: null } });
    // The test's own code under its error is no word of the run (MEASURED Dec 6, 2026: a test that threw a
    // made-up ENOSPC gave seven such lines in the print of one run).
    const frame = ['Error: ENOSPC: no space left on device, write', ' \u276f tests/tiny/a.test.ts:5:35', "      5| it('disk', () => { throw new Error('ENOSPC: no space left on device'); });", "  12|   await limit; // Test timed out in 100ms"].join('\n');
    expect(host.printOf(frame)).toEqual({ limits: [], disk: { times: 1, first: 'Error: ENOSPC: no space left on device, write' } });
  });

  it('says a red run in one note: how many by a time limit alone, with a full disk, otherwise', () => {
    const out = 'Error: Hook timed out in 10000ms.\n';
    const words = host.redWords({ of: 'npm test', code: 1, report: r, root: '/repo', out, freeMb: 5000 });
    expect(words).toBe(
      'npm test, exit code 1: 5 reds in its report: ' +
      '1 by a time limit alone (tests/a.test.ts > the loop > slow, 240000 ms); ' +
      '2 with a full disk in their words (tests/a.test.ts > disk; tests/b.test.ts, the file itself: "ENOSPC: no space left on device, open x"); ' +
      '1 otherwise (tests/a.test.ts > wrong); ' +
      '1 with no words in the report (tests/c.test.ts, the file itself). ' +
      'Its print holds 1 line of a time limit (Hook 10000 ms, 1) and 0 of a full disk. ' +
      'Free disk now 5000 MB. ' +
      'NOT ALL BY A TIME LIMIT: this is no red by a time limit alone. ' +
      'A full disk is in the words: by the lead\'s rule such a red is not its builder\'s; it is named with its log line and its file is run again alone when the run has ended. ' +
      'This note changes no line',
    );
  });

  it('says a red by time limits alone as such, and never passes it', () => {
    const only = report([{ name: '/repo/tests/a.test.ts', tests: [test('slow', 'failed', [limit(240000)]), test('slower', 'failed', [limit(60000)]), test('fine', 'passed')] }]);
    const words = host.redWords({ of: 'SOUND_DEEP=1 npx vitest run tests/sound/deaf.test.ts', code: 1, report: only, root: '/repo', out: '', freeMb: 5000 });
    expect(words).toContain('2 reds in its report: 2 by a time limit alone (tests/a.test.ts > slow, 240000 ms; tests/a.test.ts > slower, 60000 ms); 0 with a full disk in their words; 0 otherwise; 0 with no words in the report.');
    expect(words).toContain('A RED BY A TIME LIMIT ALONE: by the lead\'s rule it is named as such and run again alone, with both times named, before it is called a fault; it is never passed by hand, and the line stands as it reads');
    expect(words).not.toContain('NOT ALL BY A TIME LIMIT');
    expect(words).not.toContain('not its builder\'s');
  });

  it('names a few reds of a kind and counts the rest', () => {
    const many = report([{ name: '/repo/tests/a.test.ts', tests: Array.from({ length: host.NAMED + 4 }, (_, i) => test(`t${i}`, 'failed', [wrong])) }]);
    const words = host.redWords({ of: 'npm test', code: 1, report: many, root: '/repo', out: '', freeMb: 5000 });
    expect(words).toContain(`${host.NAMED + 4} otherwise (tests/a.test.ts > t0; `);
    expect(words).toContain(`tests/a.test.ts > t${host.NAMED - 1} and 4 more)`);
    expect(words).not.toContain(`> t${host.NAMED};`);
  });

  it('reads the print alone where there is no report, and says a red run with nothing to read', () => {
    const noReport = host.redWords({ of: 'npm test', code: 1, report: null, root: '/repo', out: 'Error: Test timed out in 5000ms.\nENOSPC\n', freeMb: null });
    expect(noReport).toBe('npm test, exit code 1: no report of its tests was read, so no red is named by its kind. Its print holds 1 line of a time limit (Test 5000 ms, 1) and 1 of a full disk (the first: "ENOSPC"). Free disk now not read. A full disk is in the words: by the lead\'s rule such a red is not its builder\'s; it is named with its log line and its file is run again alone when the run has ended. This note changes no line');
    // A run that is red and whose report holds no red: said, with nothing guessed.
    const none = host.redWords({ of: 'npm test', code: 1, report: report([]), root: '/repo', out: '', freeMb: 4000 });
    expect(none).toContain('0 reds in its report');
    expect(none).toContain('The report names no red and the run is red: read the log');
  });
});

describe('the gate calls them', () => {
  // The gate itself is ridden by no test (hours, and never on a tree with a rev that is not landed): what is
  // held here is that its file still asks for the notes where they belong. How they read on a run is held above.
  const gate = readFileSync(resolve(ROOT, 'tools/gate.mjs'), 'utf8');
  const at = (words: string): number => { const i = gate.indexOf(words); expect(i, words).toBeGreaterThan(-1); return i; };

  it('reads the host before the build, each step\'s disk after it, and the end before the record', () => {
    expect(at('for (const line of hostWords(hostNotes.first)) note(line);')).toBeLessThan(at("const build = run('build');"));
    expect(at('hostNotes.least = { mb, after: shown };')).toBeGreaterThan(at('function runWords('));
    expect(at('endWords({ first: hostNotes.first?.freeMb ?? null, least: hostNotes.least, end: hostNotes.end })')).toBeLessThan(at('host: { ...hostNotes, words: tail } }'));
  });

  it('says the kind of a red run under the line of the run, and of no run that was not ridden', () => {
    const m1 = at("say('M1', bound.state,");
    const note = at("if (typeof test.code === 'number' && test.code !== 0) redNote('npm test', test.code, testReport, testRoot, test.out);");
    const deep = at("say('DEEP', bound.state,");
    const deepNote = at("if (ran && typeof ran.code === 'number' && ran.code !== 0) redNote(D.command, ran.code, readRecord(D.report)");
    expect(m1).toBeLessThan(note);
    expect(note).toBeLessThan(deep);
    expect(deep).toBeLessThan(deepNote);
    // A note is said and logged, and is never a line: it calls no `say`.
    const body = gate.slice(at('const redNote = '), at('const redNote = ') + 700);
    expect(body).toContain("console.log(`gate: (a red's kind, ${mt()}) ${text}`)");
    expect(body.slice(0, body.indexOf('};'))).not.toMatch(/\bsay\(/);
  });
});

// Pure checks of the command and its result. Never run a listing to test which fields it would read.
function checkHostPrivacy() {
  const source = readFileSync(resolve(ROOT, 'tools/lib/gate-host.mjs'), 'utf8');
  assert.deepEqual(source.match(/spawnSync\('ps'.*/g), [
    "spawnSync('ps', ['-e', '-o', 'pid=,ppid=,pcpu=,etimes=,comm='], {",
  ]);
  assert.ok(source.includes('beside = workOf(r, process.pid);'));

  const base = '1 0 0.0 900 init\n20 1 0.5 90 npm\n30 20 1.0 80 node\n';
  const ok = { status: 0, stdout: base, stderr: '', signal: null };
  assert.deepEqual(host.workOf({ ...ok, stdout: base + '31 1 0.0 1 sleep\n' }, 30), []);
  const rows = [
    '50 40 95.0 20 git', '40 30 96.0 21 node', '60 20 88.5 22 node (vitest 2)',
    '61 60 0.0 11 npm run PRIVATE', '62 1 112.5 4 chrome-PRIVATE', '63 1 0.1 7 PRIVATE',
  ];
  const beside = host.workOf({ ...ok, stdout: rows.join('\n') + '\n' + base }, 30);
  assert.deepEqual(beside, [
    { pid: 60, pcpu: 88.5, seconds: 22, args: 'vitest' },
    { pid: 61, pcpu: 0, seconds: 11, args: 'npm' },
    { pid: 62, pcpu: 112.5, seconds: 4, args: 'browser' },
  ]);
  const first = { root: '/repo', freeMb: 6012, gcAuto: '0', load: 3.2, cores: 4, beside };
  const lines = [{ id: 'M1', state: host.NOT_MEASURED }, { id: 'DEEP', state: 'FAIL' }];
  const tail = host.tailOf({ first, least: null, end: null, reds: [] }, lines);
  assert.deepEqual(tail.slice(0, 3), host.hostWords(first));
  assert.match(tail[2], /NOT ALONE: 3 processes.*pid 60, 88\.5% of a core, 22 s old: vitest/);
  assert.doesNotMatch(JSON.stringify({ first, tail }), /PRIVATE|chrome|vitest 2|npm run/);
  assert.deepEqual(lines.map((line) => line.state), ['NOT MEASURED ON THIS HOST', 'FAIL']);

  for (const [label, names] of Object.entries({
    node: ['node', 'nodejs'], npm: ['npm', 'npm run', 'npm exec vite', 'npm test', 'npm install'],
    npx: ['npx', 'npx PRIVATE'], vitest: ['vitest', 'vitest 3', 'node (vitest 12'],
    vite: ['vite'], tsc: ['tsc'], esbuild: ['esbuild'], git: ['git', 'git-remote-http'],
    browser: ['chrome', 'chromium', 'google-chrome', 'chrome-headless', 'headless_shell',
      'firefox', 'firefox-esr', 'WebKitWebProces', 'WebKitNetworkPr'],
  })) {
    for (const name of names) {
      const stdout = base + '  99    20  2.0    7 ' + name + '\n';
      assert.deepEqual(host.workOf({ ...ok, stdout }, 30), [{ pid: 99, pcpu: 2, seconds: 7, args: label }]);
    }
  }

  for (const stdout of ['', '1 0 0.0 10 init\n', '30 20 1.0 3 node\n', base + 'broken\n',
    base + '31 1 0.0 2 node', base + '31 1 0.0 2 /PRIVATE/node\n', base + '31 1 0.0 2 notchrome\n',
    base + '31 1 0.0 2 gitish\n', base + '31 1 0.0 2 node\tPRIVATE\n', base + '31 1 1..2 2 git\n',
    base + '31 1 0.0 9007199254740992 git\n', base + '30 1 0.0 2 git\n', base + '31 99 0.0 2 git\n',
    base + '31 32 1.0 2 git\n32 31 0.0 1 node\n', '1 0 0.0 9 init\n30 30 0.0 3 node\n']) {
    assert.equal(host.workOf({ ...ok, stdout }, 30), null);
  }
  for (const failure of [{ status: 1 }, { status: null }, { signal: 'SIGTERM' }, { stderr: 'PRIVATE' },
    { error: new Error('PRIVATE') }]) {
    const unknown = host.workOf({ ...ok, ...failure }, 30);
    assert.equal(unknown, null);
    assert.match(host.hostWords({ ...first, beside: unknown })[2], /NOT READ/);
  }
}

describe('the privacy of the host notes', () => {
  it('reads only fixed fields, keeps sibling work under fixed labels and never guesses alone', checkHostPrivacy);
});

describe('the host of a gate', () => {
  it('holds the free space the lead\'s rule keeps before a long run as megabytes', () => {
    expect(host.FREE_FLOOR_MB).toBe(3 * 1024);
  });

  it('reads the free space of a folder, and null for a folder that is not there', () => {
    const mb = host.freeMbOf(tmpdir());
    expect(Number.isInteger(mb)).toBe(true);
    expect(mb).toBeGreaterThan(0);
    expect(host.freeMbOf('/no/such/folder/of/the/gate')).toBeNull();
  });

  // A listing as `ps -eo pid,ppid,pcpu,etimes,args` prints it.
  const ps = [
    '    1     0  0.0  288997 /sbin/init',
    '  100     1  0.0    9000 /bin/bash -lc npm run gate -- --phase 2',
    '  110   100  0.5     300 npm run gate',
    '  120   110  1.0     299 node tools/gate.mjs --phase 2',
    '  130   120 95.0      20 node /repo/node_modules/.bin/vitest run',
    '  131   130 99.0      19 node (vitest 1)',
    '  140   120  0.0       0 ps -eo pid,ppid,pcpu,etimes,args',
    '  200     1 88.5    4000 node /repo/node_modules/.bin/vitest run tests/levels',
    '  201   200 97.2    3999 node (vitest 2)',
    '  210     1  0.0     500 sleep 15',
    '  220     1  3.0     100 /usr/bin/git fetch origin',
    '  230     1  0.0   90000 /opt/CrowdStrike/falcond',
    '  240     1 40.0      50 /opt/chrome/chrome-headless-shell --no-sandbox',
    '  250     1  0.1     900 /bin/bash -lc until test -f x; do sleep 20; done',
  ].join('\n');

  it('names the work that rides beside the gate, and never the gate\'s own family', () => {
    expect(host.besideOf(ps, 120)).toEqual([
      { pid: 200, pcpu: 88.5, seconds: 4000, args: 'node /repo/node_modules/.bin/vitest run tests/levels' },
      { pid: 201, pcpu: 97.2, seconds: 3999, args: 'node (vitest 2)' },
      { pid: 220, pcpu: 3, seconds: 100, args: '/usr/bin/git fetch origin' },
      { pid: 240, pcpu: 40, seconds: 50, args: '/opt/chrome/chrome-headless-shell --no-sandbox' },
    ]);
    // Alone: the gate's parents and children are its own, a shell that sleeps is no work.
    const alone = ps.split('\n').filter((l) => !/^\s*(200|201|220|240)\s/.test(l)).join('\n');
    expect(host.besideOf(alone, 120)).toEqual([]);
    expect(host.besideOf('', 120)).toEqual([]);
  });

  it('says a fit host in three quiet notes', () => {
    expect(host.hostWords({ root: '/repo', freeMb: 6976, gcAuto: '0', load: 0.37, cores: 4, beside: [] })).toEqual([
      'the host: free disk 6976 MB at /repo (the lead\'s rule keeps 3072 MB free before a long run)',
      'the host: gc.auto 0 in this clone',
      'the host: nothing of node, npm, npx, vitest, vite, tsc, esbuild, git or a browser rides beside this gate; the load of the last minute 0.37 on 4 cores',
    ]);
  });

  it('says loudly a disk under the rule, a gc left on and a run that is not alone', () => {
    const beside = host.besideOf(ps, 120);
    const words = host.hostWords({ root: '/repo', freeMb: 2100, gcAuto: null, load: 5.5, cores: 4, beside });
    expect(words[0]).toBe('the host: free disk 2100 MB at /repo: UNDER the 3072 MB the lead\'s rule keeps free before a long run. A red of this gate with a full disk in its words is the host\'s, and is run again alone');
    expect(words[1]).toBe('the host: gc.auto is not set in this clone: the lead\'s rule (3) asks it off (git config gc.auto 0)');
    expect(words[2]).toBe(
      'the host: NOT ALONE: 4 processes of work ride beside this gate (pid 200, 88.5% of a core, 4000 s old: node /repo/node_modules/.bin/vitest run tests/levels; pid 201, 97.2%, 3999 s: node (vitest 2); ' +
      'pid 220, 3%, 100 s: /usr/bin/git fetch origin; pid 240, 40%, 50 s: /opt/chrome/chrome-headless-shell --no-sandbox); the load of the last minute 5.50 on 4 cores. ' +
      'By the lead\'s rule (2) a whole run is alone: a time limit of this gate that goes red is named with this note',
    );
    expect(host.hostWords({ root: '/repo', freeMb: null, gcAuto: '6700', load: null, cores: 4, beside: null })).toEqual([
      'the host: free disk NOT READ at /repo',
      'the host: gc.auto is 6700 in this clone: the lead\'s rule (3) asks it off (git config gc.auto 0)',
      'the host: what rides beside this gate was NOT READ (no listing of the processes)',
    ]);
  });

  it('reads this host: its free space, its gc and its processes, and fails on none of them', () => {
    const h = host.hostOf(ROOT);
    expect(h.root).toBe(ROOT);
    expect(h.freeMb).toBeGreaterThan(0);
    expect(h.cores).toBeGreaterThan(0);
    expect(h.gcAuto === null || typeof h.gcAuto === 'string').toBe(true);
    expect(h.beside === null || Array.isArray(h.beside)).toBe(true);
    // The test's own runner is its family: vitest rides this file and is not named as beside it.
    if (h.beside) expect(h.beside.some((p: { pid: number }) => p.pid === process.pid || p.pid === process.ppid)).toBe(false);
    expect(host.hostWords(h)).toHaveLength(3);
  });

  it('says the disk at the end beside the first minutes and the least it saw', () => {
    expect(host.endWords({ first: 6976, least: { mb: 3500, after: 'npm test' }, end: 6100 })).toBe(
      'the host at the end: free disk 6100 MB; 6976 MB in the first minutes; the least seen after a step 3500 MB (after npm test)');
    expect(host.endWords({ first: 6976, least: { mb: 2900, after: 'npm run build' }, end: 2950 })).toBe(
      'the host at the end: free disk 2950 MB; 6976 MB in the first minutes; the least seen after a step 2900 MB (after npm run build): UNDER the 3072 MB of the lead\'s rule');
    expect(host.endWords({ first: null, least: null, end: null })).toBe('the host at the end: free disk NOT READ; NOT READ in the first minutes; no step was measured');
  });
});

// The lead's ruling of Dec 6, 2026, 3:48 AM MT, on the notes: "NOTES ONLY, with ONE BOUND: an unfit host never
// turns a step green. A step the host cannot measure truthfully is printed NOT MEASURED ON THIS HOST and
// counts as not passed in a closing gate; nothing is skipped silently; the host notes stand in the record's
// last lines." THE STEP NAMED: M1 (and DEEP, by the same reading) read PASS over tests that did not run
// because the clone does not hold what they read: both gates of 06f459f6 passed M1 with two tests of
// tests/ui/carry.test.ts skipped, "(skipped where research/ is not checked out)".
describe('the bound of the notes: an unfit host never turns a step green', () => {
  const t = (file: string, title: string, status: string, above: string[] = []): { file: string, titles: string[], status: string } => ({ file, titles: [...above, title], status });
  const carry = t('tests/ui/carry.test.ts', 'every copy equals its source (skipped where research/ is not checked out)', 'skipped', ['the carried layouts']);
  const kit = t('tests/tools/review.test.ts', 'reads the cut of the repo\'s own kit pieces (needs references/kit/ in the clone; skipped without it)', 'pending');
  const off = t('tests/sim/boss/ringspot.test.ts', 'with the switch off, in the fight the ring locks round the knight where he is', 'skipped');
  const owed = t('tests/sim/boss/beat.test.ts', 'staggers, what it takes from the guards', 'todo');
  // A test that ran and whose words speak of a thing skipped in the game is no test that did not run.
  const ran = t('tests/sim/boss/warlord.test.ts', 'brings no more guards than the cap leaves room for, and is skipped when the cap is full', 'passed');
  const red = t('tests/a.test.ts', 'is red (skipped where nothing is)', 'failed');

  it('holds the words of the state as the lead ruled them', () => {
    expect(host.NOT_MEASURED).toBe('NOT MEASURED ON THIS HOST');
  });

  it('names the tests that did not run, and of them those that say the host could not ride them', () => {
    const n = host.notRunOf([carry, kit, off, owed, ran, red]);
    expect(n.skipped).toEqual([carry, kit, off]);
    expect(n.todo).toEqual([owed]);
    expect(n.host).toEqual([carry, kit]);
    expect(host.notRunOf([ran, red])).toEqual({ skipped: [], todo: [], host: [] });
    expect(host.notRunOf(null)).toEqual({ skipped: [], todo: [], host: [] });
  });

  it('turns a PASS into NOT MEASURED ON THIS HOST where a test says the host could not ride it, by name', () => {
    const b = host.boundOf('PASS', [carry, off, owed, ran]);
    expect(b.state).toBe(host.NOT_MEASURED);
    expect(b.words).toBe('3 tests did not run (2 skipped, 1 todo); 1 of the skipped says that this host could not ride it (tests/ui/carry.test.ts > the carried layouts > every copy equals its source (skipped where research/ is not checked out)): ' +
      'NOT MEASURED ON THIS HOST, which is no pass; the gate cannot read why the others did not run: the log names each');
    expect(host.boundOf('PASS', [carry, off]).words).toContain('which is no pass; the gate cannot read why the other did not run: the log names each');
  });

  it('leaves a red as it reads and a green whose tests name no host, and says what did not run all the same', () => {
    expect(host.boundOf('FAIL', [carry, kit]).state).toBe('FAIL');
    expect(host.boundOf('FAIL', [carry, kit]).words).toContain('2 of the skipped say that this host could not ride them (');
    expect(host.boundOf('NOT BUILT', [carry]).state).toBe('NOT BUILT');
    const quiet = host.boundOf('PASS', [off, owed, ran]);
    expect(quiet.state).toBe('PASS');
    expect(quiet.words).toBe('2 tests did not run (1 skipped, 1 todo); none of the skipped says that this host could not ride it; the gate cannot read why they did not run: the log names each');
    expect(host.boundOf('PASS', [ran])).toEqual({ state: 'PASS', words: 'every test of the report ran' });
    // No report, no names: nothing is judged and that is said.
    expect(host.boundOf('PASS', null)).toEqual({ state: 'PASS', words: 'no report of the tests by name was read: the tests that did not run are not named here' });
  });

  it('names a few of the host\'s and counts the rest', () => {
    const many = Array.from({ length: host.NAMED + 3 }, (_, i) => t(`tests/b${i}.test.ts`, `reads a file (skipped where research/ is not checked out)`, 'skipped'));
    const b = host.boundOf('PASS', many);
    expect(b.state).toBe(host.NOT_MEASURED);
    expect(b.words).toContain(`${host.NAMED + 3} of the skipped say that this host could not ride them (`);
    expect(b.words).toContain(' and 3 more): NOT MEASURED ON THIS HOST, which is no pass');
    expect(b.words).not.toContain('the gate cannot read why');
  });

  it('reads the count of a run\'s print where there is no report by name', () => {
    expect(host.printCounts(' Test Files  2 passed | 1 skipped (3)\n      Tests  10 passed | 4 skipped | 2 todo (16)\n')).toEqual({ skipped: 4, todo: 2, asMarked: 0 });
    expect(host.printCounts(' Test Files  2 passed (2)\n      Tests  10 passed (10)\n')).toEqual({ skipped: 0, todo: 0, asMarked: 0 });
    expect(host.printCounts('no such line')).toBeNull();
  });

  // Dec 6, 2026, 11:19 PM MT, the lead's order: the gate on main 6315bbcc said "30630 tests passed" in M1
  // where its own report by name held 30,665 passed. No test was lost: the runner's print leaves out of
  // "passed" each test marked it.fails that failed as marked and names it apart ("35 expected fail"); its
  // report by name counts each as passed. The line now says both, each by its own words.
  it('says the counts of a run\'s print: the passed, the failed as marked apart from them, the failed', () => {
    const marked = `failed as marked (${host.AS_MARKED})`;
    expect(host.AS_MARKED).toBe('it.fails; the report by name counts them passed');
    // The print of the order: the passed and the failed as marked are the report's passed, 30,665.
    expect(host.printWords(' Test Files  1882 passed (1882)\n      Tests  30630 passed | 35 expected fail | 143 skipped | 16 todo (30824)\n'))
      .toBe(`, 30630 tests passed, 35 ${marked}`);
    // A print with none marked reads as it always did, to the letter.
    expect(host.printWords(' Test Files  2 passed (2)\n      Tests  10 passed (10)\n')).toBe(', 10 tests passed');
    expect(host.printWords(' Test Files  2 passed | 1 skipped (3)\n      Tests  10 passed | 4 skipped | 2 todo (16)\n')).toBe(', 10 tests passed');
    // A red print, the failed first: as it always read, and the failed as marked before the failed.
    expect(host.printWords(' Test Files  1 failed | 2 passed (3)\n      Tests  2 failed | 10 passed (12)\n')).toBe(', 2 failed');
    expect(host.printWords(' Test Files  1 failed | 2 passed (3)\n      Tests  2 failed | 10 passed | 1 expected fail (13)\n')).toBe(`, 1 ${marked}, 2 failed`);
    // A file's line of the print is never read for a test's: "Test Files  3 passed" holds no count of tests.
    expect(host.printWords(' Test Files  3 passed (3)\n')).toBe('');
    expect(host.printWords('no such line')).toBe('');
    expect(host.printWords(undefined)).toBe('');
  });

  it('counts the failed as marked beside the skipped and the todo of a print', () => {
    expect(host.printCounts('      Tests  10 passed | 3 expected fail | 4 skipped | 2 todo (19)\n')).toEqual({ skipped: 4, todo: 2, asMarked: 3 });
  });

  it('is laid in the line M1 by the gate: no count of the print is read in the gate\'s own file', () => {
    const gate = readFileSync(resolve(ROOT, 'tools/gate.mjs'), 'utf8');
    expect(gate).toContain('npm test exit code ${test.code} (${test.seconds.toFixed(1)} s${printWords(test.out)}); at commit ${head}');
    expect(gate).not.toMatch(/tests passed/);
  });

  it('lays the host\'s notes at the record\'s end: the first minutes, each red\'s kind, the end, and the lines it could not measure', () => {
    const first = { root: '/repo', freeMb: 2000, gcAuto: '0', load: 0.5, cores: 4, beside: [] };
    const notes = { first, least: { mb: 1500, after: 'npm test' }, end: 1800, reds: ['npm test, exit code 1: 1 red in its report'] };
    const lines = [{ id: 'M1', state: host.NOT_MEASURED }, { id: 'DEEP', state: 'PASS' }, { id: 'M3', state: 'FAIL' }];
    const tail = host.tailOf(notes, lines);
    expect(tail.slice(0, 3)).toEqual(host.hostWords(first));
    expect(tail[3]).toBe('a red\'s kind: npm test, exit code 1: 1 red in its report');
    expect(tail[4]).toBe(host.endWords({ first: 2000, least: notes.least, end: 1800 }));
    expect(tail[5]).toBe('the bound: 1 line reads NOT MEASURED ON THIS HOST (M1): this host could not measure it truthfully, it is red, and this gate closes no phase');
    expect(tail).toHaveLength(6);
    const fit = host.tailOf({ first: null, least: null, end: null, reds: [] }, [{ id: 'M1', state: 'PASS' }]);
    expect(fit[0]).toBe('the host: NOT READ in the first minutes');
    expect(fit[fit.length - 1]).toBe('the bound: no line reads NOT MEASURED ON THIS HOST');
  });

  it('is called by the gate: M1 and DEEP are bound, and the record and the log end with the host', () => {
    const gate = readFileSync(resolve(ROOT, 'tools/gate.mjs'), 'utf8');
    const at = (words: string): number => { const i = gate.indexOf(words); expect(i, words).toBeGreaterThan(-1); return i; };
    expect(at('const bound = boundOf(m1State(')).toBeLessThan(at("say('M1', bound.state,"));
    expect(at('const bound = boundOf(read.state, steps.flatMap((s) => s.tests));')).toBeLessThan(at("say('DEEP', bound.state,"));
    // The record's last key is the host, with its words; the log's last lines are the same words.
    expect(gate).toContain('host: { ...hostNotes, words: tail } }), null, 2)');
    expect(at("'', '===== the host\\'s notes, the record\\'s last lines:', ...tail].join('\\n')")).toBeGreaterThan(at('const tail = tailOf(hostNotes, lines);'));
  });
});
