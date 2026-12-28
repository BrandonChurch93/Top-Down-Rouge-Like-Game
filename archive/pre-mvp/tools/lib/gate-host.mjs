// The gate's notes of its host and of the kind of a red (tests/tools/gate-host.test.ts; tools/GATE-2.md,
// "The host and the kind of a red").
//
// Three standing rules of the lead to the builders were held by hand alone on Dec 6, 2026, and each had cost
// a gate: (2) "A WHOLE RUN IS ALONE: nothing beside it on your machine"; (3) "YOUR DISK: gc off in your clone
// (git config gc.auto 0)", with "keep 3 GB free before any long run"; and "a red by a time limit alone is
// named as such and run again alone, never passed by hand", beside "a red of your run that shows ENOSPC or
// a file not written is NOT yours: name it with its log line, run that file again alone when your run has
// ended". The gate says what it can read of each, in NOTES: in its first minutes the free disk, gc.auto and
// the work that rides beside it; after a run of tests that is red, how many reds are by a time limit alone,
// how many carry a full disk in their words, how many otherwise; at its end the free disk again and the
// least it saw. A note is no line and changes none: PASS and FAIL are read as before, by the plan's words.
// ONE BOUND, at the foot of this file (the lead, Dec 6, 2026, 3:48 AM MT): an unfit host never turns a step
// green. A PASS of M1 or DEEP over a test that says this host could not ride it reads NOT MEASURED ON THIS
// HOST, which is red; and the notes stand again in the record's last lines.
import { spawnSync } from 'node:child_process';
import { statfsSync } from 'node:fs';
import { cpus, loadavg } from 'node:os';

/**
 * The free space a long run starts with, in megabytes as `df -m` counts them.
 * PICK (the lead's standing rule by mail, "keep 3 GB free before any long run", in force on Dec 6, 2026, 1:24
 * AM MT; it names no finer unit): 3 times 1024 megabytes, the larger of the two readings of a GB, so the
 * note is loud a little sooner. A working value of this tool, read by a note alone; no number of the game.
 * Easy to undo: this one constant.
 */
export const FREE_FLOOR_MB = 3 * 1024;

/** How many reds of a kind, and how many processes beside the gate, a note names before it counts the rest. */
export const NAMED = 6;

/** A test or a hook over its time limit, as vitest words it ("Test timed out in 5000ms."). */
const LIMIT = /\b(Test|Hook) timed out in (\d+) ?ms/;
/** A full disk, as node and the shell word it. A file that was not written and says no more is not read here. */
const DISK = /ENOSPC|no space left on device/i;

/** A line of code as vitest shows it under an error: its number, a bar, the code. */
const FRAME = /^\s*\d+\|/;

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const cut = (s, most = 160) => (s.length > most ? `${s.slice(0, most)}...` : s);
const few = (items) => (items.length > NAMED ? `${items.slice(0, NAMED).join('; ')} and ${items.length - NAMED} more` : items.join('; '));

/**
 * The kind of one red by the words of its errors: `disk` where any of them names a full disk (it outranks a
 * time limit beside it: a test may have waited on a file that never came), with the line that says so;
 * `limit` where every one of them is a time limit and nothing else, with the milliseconds; `silent` where
 * there are no words; `other` for the rest.
 * @param {string[]} messages
 * @returns {{ kind: 'disk', line: string } | { kind: 'limit', ms: number } | { kind: 'silent' } | { kind: 'other' }}
 */
export function kindOf(messages) {
  const words = (Array.isArray(messages) ? messages : []).map((m) => String(m ?? '')).filter((m) => m.trim() !== '');
  if (words.length === 0) return { kind: 'silent' };
  for (const m of words) {
    const line = m.split('\n').find((l) => DISK.test(l));
    if (line !== undefined) return { kind: 'disk', line: cut(line.trim()) };
  }
  // The first line of an error's stack is its words; a time limit ALONE is an error that says nothing else.
  if (words.every((m) => LIMIT.test(m.split('\n')[0]))) return { kind: 'limit', ms: Number(LIMIT.exec(words[0])[2]) };
  return { kind: 'other' };
}

/**
 * The reds of a vitest JSON report: every failed test, and every failed file that holds no failed test (a
 * file that could not be read has its words in `message`; one whose hook went red has none in the report).
 * @param {any} report @param {string} [root] the repo's folder, cut from the front of each file's path
 * @returns {({ file: string, titles: string[] } & ReturnType<typeof kindOf>)[]} a file itself has no titles
 */
export function redsOf(report, root = '') {
  const out = [];
  const front = root && !root.endsWith('/') ? `${root}/` : root;
  for (const f of Array.isArray(report?.testResults) ? report.testResults : []) {
    const file = front && String(f.name).startsWith(front) ? String(f.name).slice(front.length) : String(f.name);
    const failed = (Array.isArray(f.assertionResults) ? f.assertionResults : []).filter((t) => t.status === 'failed');
    for (const t of failed) out.push({ file, titles: [...(t.ancestorTitles ?? []), t.title].map(String), ...kindOf(t.failureMessages) });
    if (failed.length === 0 && f.status === 'failed') out.push({ file, titles: [], ...kindOf([f.message]) });
  }
  return out;
}

/**
 * What a run's print holds of the two kinds: its lines of a time limit, by what timed out and its
 * milliseconds, in the order they first stand; and its lines of a full disk, counted, with the first. The
 * lines of code shown under an error are left out: a test that names the word in its code names no fault.
 * @param {string} out
 * @returns {{ limits: { what: string, ms: number, times: number }[], disk: { times: number, first: string | null } }}
 */
export function printOf(out) {
  const limits = new Map();
  const disk = { times: 0, first: /** @type {string | null} */ (null) };
  for (const line of String(out ?? '').split('\n')) {
    // A line of the test's own code, shown under its error ("  5| const e = ..."), is no word of the run.
    if (FRAME.test(line)) continue;
    const m = LIMIT.exec(line);
    if (m) {
      const key = `${m[1]} ${m[2]}`;
      if (!limits.has(key)) limits.set(key, { what: m[1], ms: Number(m[2]), times: 0 });
      limits.get(key).times += 1;
    }
    if (DISK.test(line)) {
      disk.times += 1;
      disk.first ??= cut(line.trim());
    }
  }
  return { limits: [...limits.values()], disk };
}

/**
 * The note of a run of tests that is red: its reds by kind, by name, what its print holds, the free disk
 * now, and what the lead's rules say of the kind. It judges nothing: the line of the run stands as it reads.
 * @param {{ of: string, code: number | null, report: any, root?: string, out: string, freeMb: number | null }} m
 *   `report` is the parsed vitest JSON report of the run, or null where none was read
 * @returns {string}
 */
export function redWords(m) {
  const print = printOf(m.out);
  const lines = print.limits.reduce((n, l) => n + l.times, 0);
  const printed = `Its print holds ${plural(lines, 'line')} of a time limit${lines ? ` (${print.limits.map((l) => `${l.what} ${l.ms} ms, ${l.times}`).join('; ')})` : ''} ` +
    `and ${print.disk.times} of a full disk${print.disk.times ? ` (the first: "${print.disk.first}")` : ''}. `;
  const free = `Free disk now ${m.freeMb === null || m.freeMb === undefined ? 'not read' : `${m.freeMb} MB`}. `;
  const diskRule = 'A full disk is in the words: by the lead\'s rule such a red is not its builder\'s; it is named with its log line and its file is run again alone when the run has ended. ';
  const head = `${m.of}, exit code ${m.code ?? 'none'}: `;
  if (!m.report || m.report.fault) {
    return `${head}no report of its tests was read, so no red is named by its kind. ${printed}${free}${print.disk.times ? diskRule : ''}This note changes no line`;
  }
  const reds = redsOf(m.report, m.root ?? '');
  const name = (r) => (r.titles.length ? `${r.file} > ${r.titles.join(' > ')}` : `${r.file}, the file itself${r.line ? `: "${r.line}"` : ''}`);
  const of = (kind, words = name) => {
    const list = reds.filter((r) => r.kind === kind);
    return { n: list.length, text: `${list.length}`, names: list.length ? ` (${few(list.map(words))})` : '' };
  };
  const limit = of('limit', (r) => `${name(r)}, ${r.ms} ms`);
  const disk = of('disk');
  const other = of('other');
  const silent = of('silent');
  const kinds = `${plural(reds.length, 'red')} in its report: ${limit.text} by a time limit alone${limit.names}; ${disk.text} with a full disk in their words${disk.names}; ` +
    `${other.text} otherwise${other.names}; ${silent.text} with no words in the report${silent.names}. `;
  const rule = reds.length === 0
    ? 'The report names no red and the run is red: read the log. '
    : limit.n === reds.length
      ? 'A RED BY A TIME LIMIT ALONE: by the lead\'s rule it is named as such and run again alone, with both times named, before it is called a fault; it is never passed by hand, and the line stands as it reads. '
      : 'NOT ALL BY A TIME LIMIT: this is no red by a time limit alone. ';
  return `${head}${kinds}${printed}${free}${rule}${disk.n || print.disk.times ? diskRule : ''}This note changes no line`;
}

// ---------------------------------------------------------------------------------------------------
// The host.

/** The free space of the disk that holds a folder, in whole megabytes, as `df -m` says it; null where it cannot be read. */
export function freeMbOf(path) {
  try {
    const s = statfsSync(path);
    return Math.floor((Number(s.bavail) * Number(s.bsize)) / (1024 * 1024));
  } catch {
    return null;
  }
}

/** The programs whose run is work on the machine: the build's tools and a browser. A shell that waits is none. */
const WORK = new Set(['node', 'npm', 'npx', 'vitest', 'vite', 'tsc', 'esbuild', 'git']);
const BROWSER = /chrome|chromium|headless_shell|firefox|webkit/i;
const WORK_WORDS = 'node, npm, npx, vitest, vite, tsc, esbuild, git or a browser';

/**
 * Compatibility parser for supplied argument fixtures only. Never feed it a live listing. It finds
 * every process of the programs above that is neither the process itself, nor one above it (the shell and
 * the npm that launched it), nor one under it (what it rides itself).
 * @param {string} listing @param {number} own the pid of the gate
 * @returns {{ pid: number, pcpu: number, seconds: number, args: string }[]}
 */
export function besideOf(listing, own) {
  const all = [];
  for (const line of String(listing ?? '').split('\n')) {
    const m = /^\s*(\d+)\s+(\d+)\s+([\d.]+)\s+(\d+)\s+(.*)$/.exec(line);
    if (m) all.push({ pid: Number(m[1]), ppid: Number(m[2]), pcpu: Number(m[3]), seconds: Number(m[4]), args: m[5].trim() });
  }
  const isWork = (args) => {
    const first = args.split(/\s+/)[0].split('/').pop() ?? '';
    return WORK.has(first) || BROWSER.test(first);
  };
  return outsideFamily(all, own).filter((p) => isWork(p.args)).map(({ pid, pcpu, seconds, args }) => ({ pid, pcpu, seconds, args: cut(args, 120) }));
}

/** Exclude ancestors, but not their other children.
 * @template {{ pid: number, ppid: number }} T
 * @param {T[]} all @param {number} own
 */
function outsideFamily(all, own) {
  const by = new Map(all.map((p) => [p.pid, p]));
  const family = new Set([own]);
  for (let p = by.get(own); p && !family.has(p.ppid); p = by.get(p.ppid)) family.add(p.ppid);
  const under = new Set([own]);
  // A child stands after its parent in no sure order: go round until no process joins.
  for (let grew = true; grew;) {
    grew = false;
    for (const p of all) if (under.has(p.ppid) && !under.has(p.pid)) { under.add(p.pid); grew = true; }
  }
  return all.filter((p) => !family.has(p.pid) && !under.has(p.pid));
}

// comm can be renamed and truncated. Return a fixed label, never the matched text.
function workLabel(name) {
  for (const tool of WORK) if (name === tool) return tool;
  if (/^nodejs$/.test(name)) return 'node';
  if (/^(?:node \(vitest|vitest)(?: \d+)?\)?$/.test(name)) return 'vitest';
  if (/^npm /.test(name)) return 'npm';
  if (/^npx /.test(name)) return 'npx';
  if (/^git-[a-z0-9-]+$/.test(name)) return 'git';
  if (/^(?:(?:google-)?chrome|chromium|headless_shell|firefox|webkit)/i.test(name)) return 'browser';
  if (/^(?:init|systemd|sh|bash|dash|zsh|sleep)$/.test(name)) return '';
  return null;
}

/**
 * Convert the single fixed-field read to notes. 'args' is the existing display slot, not a command line.
 * @param {{status: number | null, stdout: string, stderr: string, signal: string | null, error?: Error}} r
 * @param {number} own
 * @returns {ReturnType<typeof besideOf> | null}
 */
export function workOf(r, own) {
  if (r.status !== 0 || r.error || r.signal || r.stderr || !r.stdout?.endsWith('\n')) return null;
  const all = [];
  const parents = new Map();
  for (const line of r.stdout.slice(0, -1).split('\n')) {
    const m = /^ *(\d+) +(\d+) +(\d+(?:\.\d+)?) +(\d+) +([ -~]+)$/.exec(line);
    if (!m) return null;
    const [pid, ppid, pcpu, seconds] = m.slice(1, 5).map(Number);
    if (!pid || ![pid, ppid, seconds].every(Number.isSafeInteger) || !Number.isFinite(pcpu) || parents.has(pid)) return null;
    parents.set(pid, ppid);
    all.push({ pid, ppid, pcpu, seconds, label: workLabel(m[5]) });
  }
  // A broken chain or a cycle makes family membership uncertain, even in an otherwise quiet sample.
  if (parents.get(1) !== 0 || !parents.has(own)) return null;
  const checked = new Set([0]);
  for (const { pid } of all) {
    const seen = new Set();
    for (let p = pid; !checked.has(p); p = parents.get(p)) {
      if (!parents.has(p) || seen.has(p)) return null;
      seen.add(p);
    }
    for (const p of seen) checked.add(p);
  }
  const work = [];
  let uncertain = false;
  for (const { pid, pcpu, seconds, label } of outsideFamily(all, own)) {
    if (label === null) uncertain = true;
    else if (label) work.push({ pid, pcpu, seconds, args: label });
  }
  return uncertain && !work.length ? null : work;
}

/**
 * The host as the gate reads it. Nothing here throws: what cannot be read is null and is said as NOT READ.
 * @param {string} root the repo's folder
 */
export function hostOf(root) {
  let gcAuto = null;
  try {
    const r = spawnSync('git', ['config', '--get', 'gc.auto'], { cwd: root, encoding: 'utf8' });
    if (r.status === 0 && r.stdout.trim() !== '') gcAuto = r.stdout.trim();
  } catch { /* said as not set */ }
  let beside = null;
  try {
    const r = spawnSync('ps', ['-e', '-o', 'pid=,ppid=,pcpu=,etimes=,comm='], {
      encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, env: { LC_ALL: 'C' },
    });
    beside = workOf(r, process.pid);
  } catch { /* said as NOT READ */ }
  let load = null;
  try { load = loadavg()[0]; } catch { /* said as not read */ }
  return { root, freeMb: freeMbOf(root), gcAuto, load, cores: cpus().length, beside };
}

/**
 * The three notes of the host in the gate's first minutes: the disk, gc.auto, and what rides beside.
 * @param {{ root: string, freeMb: number | null, gcAuto: string | null, load: number | null, cores: number, beside: ReturnType<typeof besideOf> | null }} h
 * @returns {string[]}
 */
export function hostWords(h) {
  const disk = h.freeMb === null
    ? `the host: free disk NOT READ at ${h.root}`
    : h.freeMb < FREE_FLOOR_MB
      ? `the host: free disk ${h.freeMb} MB at ${h.root}: UNDER the ${FREE_FLOOR_MB} MB the lead's rule keeps free before a long run. A red of this gate with a full disk in its words is the host's, and is run again alone`
      : `the host: free disk ${h.freeMb} MB at ${h.root} (the lead's rule keeps ${FREE_FLOOR_MB} MB free before a long run)`;
  const gc = h.gcAuto === '0'
    ? 'the host: gc.auto 0 in this clone'
    : `the host: gc.auto is ${h.gcAuto ?? 'not set'} in this clone: the lead's rule (3) asks it off (git config gc.auto 0)`;
  const load = `the load of the last minute ${h.load === null || h.load === undefined ? 'not read' : h.load.toFixed(2)} on ${plural(h.cores, 'core')}`;
  let beside;
  if (!h.beside) beside = 'the host: what rides beside this gate was NOT READ (no listing of the processes)';
  else if (h.beside.length === 0) beside = `the host: nothing of ${WORK_WORDS} rides beside this gate; ${load}`;
  else {
    const names = h.beside.map((p, i) => (i === 0 ? `pid ${p.pid}, ${p.pcpu}% of a core, ${p.seconds} s old: ${p.args}` : `pid ${p.pid}, ${p.pcpu}%, ${p.seconds} s: ${p.args}`));
    beside = `the host: NOT ALONE: ${h.beside.length === 1 ? '1 process of work rides' : `${h.beside.length} processes of work ride`} beside this gate (${few(names)}); ${load}. ` +
      'By the lead\'s rule (2) a whole run is alone: a time limit of this gate that goes red is named with this note';
  }
  return [disk, gc, beside];
}

/**
 * The note of the disk at the gate's end: now, in the first minutes, and the least seen after a step.
 * @param {{ first: number | null, least: { mb: number, after: string } | null, end: number | null }} d
 */
export function endWords(d) {
  const mb = (v) => (v === null || v === undefined ? 'NOT READ' : `${v} MB`);
  const least = d.least
    ? `the least seen after a step ${d.least.mb} MB (after ${d.least.after})${d.least.mb < FREE_FLOOR_MB ? `: UNDER the ${FREE_FLOOR_MB} MB of the lead's rule` : ''}`
    : 'no step was measured';
  return `the host at the end: free disk ${mb(d.end)}; ${mb(d.first)} in the first minutes; ${least}`;
}

// ---------------------------------------------------------------------------------------------------
// The bound of the notes (the lead's ruling by mail, Dec 6, 2026, 3:48 AM MT: "NOTES ONLY, with ONE BOUND: an
// unfit host never turns a step green. A step the host cannot measure truthfully is printed NOT MEASURED ON
// THIS HOST and counts as not passed in a closing gate; nothing is skipped silently; the host notes stand in
// the record's last lines. If today's code can pass a step BECAUSE the host is unfit, name the step and mend
// it").
// THE STEP: M1, and DEEP by the same reading. A test that does not run where the clone does not hold what it
// reads is `skipped` in the report, the run's exit code stays 0, and the line read PASS: both gates of
// 06f459f6 passed M1 over two tests of tests/ui/carry.test.ts, "(skipped where research/ is not checked
// out)". The other notes (the disk, gc.auto, the work beside, the kind of a red) can only make a step red:
// they stay notes.

/** The state of a line this host could not measure truthfully: red in every gate, and named apart. */
export const NOT_MEASURED = 'NOT MEASURED ON THIS HOST';

/**
 * The words by which a skipped test says that the host did not hold what it reads.
 * PICK (the ruling above names no way to tell such a test, and vitest's report gives a skipped test no
 * reason): the test's own words, as the tree's tests of this kind are named today: "(skipped where research/
 * is not checked out)" (tests/ui/carry.test.ts), "(skipped where neither research/ nor the commit is on
 * hand)" (tests/ui/carry-screen.test.ts), "skipped without it" (tests/tools/review.test.ts). A test that
 * skips for the host and does not say so is not found: the count of all that did not run is said beside it.
 * Easy to undo: this one pattern.
 */
const HOST_SKIP = /\bskipped (?:where|without)\b|\bnot checked out\b/i;

/**
 * The tests of a report that did not run (neither passed nor failed): those to do, those skipped, and of
 * the skipped those whose own words say the host could not ride them.
 * @param {{ file: string, titles: string[], status: string }[] | null | undefined} tests as testsOf gives them
 */
export function notRunOf(tests) {
  const all = (Array.isArray(tests) ? tests : []).filter((t) => t.status !== 'passed' && t.status !== 'failed');
  const todo = all.filter((t) => t.status === 'todo');
  const skipped = all.filter((t) => t.status !== 'todo');
  return { skipped, todo, host: skipped.filter((t) => (t.titles ?? []).some((title) => HOST_SKIP.test(String(title)))) };
}

/**
 * The bound on a line read from a run of tests: a PASS over a test that says the host could not ride it is
 * NOT MEASURED ON THIS HOST; a line that is red already stands as it reads. The words say what did not run
 * whatever the state, so that nothing is skipped silently.
 * @param {string} state the line's state as its reader gave it
 * @param {{ file: string, titles: string[], status: string }[] | null | undefined} tests null: no report by name
 * @returns {{ state: string, words: string }}
 */
export function boundOf(state, tests) {
  if (!Array.isArray(tests)) return { state, words: 'no report of the tests by name was read: the tests that did not run are not named here' };
  const n = notRunOf(tests);
  const all = n.skipped.length + n.todo.length;
  if (all === 0) return { state, words: 'every test of the report ran' };
  const head = `${plural(all, 'test')} did not run (${n.skipped.length} skipped, ${n.todo.length} todo)`;
  const rest = all - n.host.length;
  const why = (many, one) => (rest === 0 ? '' : `; the gate cannot read why ${rest === 1 ? one : many} did not run: the log names each`);
  if (n.host.length === 0) return { state, words: `${head}; none of the skipped says that this host could not ride it${why('they', 'it')}` };
  const names = few(n.host.map((t) => `${t.file} > ${t.titles.join(' > ')}`));
  return {
    state: state === 'PASS' ? NOT_MEASURED : state,
    words: `${head}; ${n.host.length} of the skipped ${n.host.length === 1 ? 'says' : 'say'} that this host could not ride ${n.host.length === 1 ? 'it' : 'them'} (${names}): ${NOT_MEASURED}, which is no pass${why('the others', 'the other')}`,
  };
}

/** The print's line of the tests ("Tests  10 passed | 4 skipped | 2 todo (16)"), or undefined. @param {unknown} out */
const testsLine = (out) => String(out ?? '').split('\n').find((l) => /^\s*Tests\s+\d/.test(l) || /^\s*Tests\s+.*\(\d+\)\s*$/.test(l));
/** How many of a word the print's line of the tests counts ("4 skipped"), 0 where it names none. */
const ofThePrint = (line, word) => { const m = new RegExp(`(\\d+) ${word}\\b`).exec(line); return m ? Number(m[1]) : 0; };

/**
 * What a run's print counts of the tests that did not run ("Tests  10 passed | 4 skipped | 2 todo (16)"),
 * for a phase whose run writes no report by name, and of the tests that failed as marked (below); null
 * where the print holds no such line.
 * @param {string} out @returns {{ skipped: number, todo: number, asMarked: number } | null}
 */
export function printCounts(out) {
  const line = testsLine(out);
  if (line === undefined) return null;
  return { skipped: ofThePrint(line, 'skipped'), todo: ofThePrint(line, 'todo'), asMarked: ofThePrint(line, 'expected fail') };
}

/**
 * Why a count of the print and a count of the report by name differ (the lead's order of Dec 6, 2026,
 * 11:19 PM MT: M1 said 30630 passed where the gate's own report held 30,665). The runner's print leaves out
 * of its "passed" each test marked it.fails that failed as marked and names it apart ("35 expected fail");
 * its report by name counts each as passed. No test is lost between the two: the line says both.
 */
export const AS_MARKED = 'it.fails; the report by name counts them passed';

/**
 * The counts of a run's print as the line M1 says them, after the seconds: ", 30630 tests passed, 35 failed
 * as marked (...)" and, of a red run, ", 2 failed". The passed are read where the print names them first
 * and the failed wherever it names them, as the line always read; empty where the print holds no such line.
 * @param {unknown} out the run's print @returns {string}
 */
export function printWords(out) {
  const text = String(out ?? '');
  const passed = text.match(/Tests\s+(\d+) passed/);
  const failed = text.match(/Tests\s+.*?(\d+) failed/);
  const marked = printCounts(text)?.asMarked ?? 0;
  return `${passed ? `, ${passed[1]} tests passed` : ''}${marked ? `, ${marked} failed as marked (${AS_MARKED})` : ''}${failed ? `, ${failed[1]} failed` : ''}`;
}

/**
 * The host's notes as the record's last lines: the three of the first minutes, the kind of each red run,
 * the disk at the end, and the lines of the gate this host could not measure.
 * @param {{ first: Parameters<typeof hostWords>[0] | null, least: { mb: number, after: string } | null, end: number | null, reds: string[] }} h
 * @param {{ id: string, state: string }[]} lines the gate's lines
 * @returns {string[]}
 */
export function tailOf(h, lines) {
  const unfit = (Array.isArray(lines) ? lines : []).filter((l) => l.state === NOT_MEASURED).map((l) => l.id);
  return [
    ...(h.first ? hostWords(h.first) : ['the host: NOT READ in the first minutes']),
    ...(h.reds ?? []).map((r) => `a red's kind: ${r}`),
    endWords({ first: h.first?.freeMb ?? null, least: h.least, end: h.end }),
    unfit.length
      ? `the bound: ${plural(unfit.length, 'line')} ${unfit.length === 1 ? 'reads' : 'read'} ${NOT_MEASURED} (${unfit.join(', ')}): this host could not measure ${unfit.length === 1 ? 'it' : 'them'} truthfully, ${unfit.length === 1 ? 'it is' : 'they are'} red, and this gate closes no phase`
      : `the bound: no line reads ${NOT_MEASURED}`,
  ];
}
