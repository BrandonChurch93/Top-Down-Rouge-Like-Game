// npm run seams: the commands of the store seams (M12 of the gate), and nothing else, on dist/ as it lies.
//   - the rows of the seams' ledger tools/store-seams.tsv whose `how` is `command`, each command run once:
//     `hostcheck` (run as `node tools/hostcheck.mjs --no-build`) and the words `node <file> ...`;
//   - one line a command, PASS (exit code 0), FAIL (any other) or NOT BUILT (its file is not in the tree),
//     with the seams it proves (M12.<n>), its seconds and, on a FAIL, its own last line;
//   - no build, no npm test: the tests titled "M12.<n>: ..." are npm test's, and the whole of M12 is the
//     gate's (npm run gate -- --phase 2), which runs these same commands by the same ledger.
// Output: lines on the console, out/work/seams/seams.json with a record and out/work/seams/seams.log with
// every command's own output. Exit code 1 on a FAIL, 2 when there is no built site to run them on.
//
//   npm run build && npm run seams
//
// PICK (the lead's mail of Dec 3, 2026, 7:38 AM MT: "one command that runs only the seams' commands of M12
// on a built tree (the rows of the seams' ledger, each PASS or FAIL in one line, exit 1 on a FAIL)";
// kit/07-QUALITY-BAR.md l.44; no file says what a command whose file is not in the tree reads): it reads
// NOT BUILT and does not fail the command, as the gate reads it. Easy to undo: `failed` below.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { at, mt, writeJson } from './lib.mjs';
import { seamsLedger } from './lib/game-data.mjs';

export const SEAMS = { ledger: 'tools/store-seams.tsv', site: 'dist/index.html', record: 'out/work/seams/seams.json', log: 'out/work/seams/seams.log' };
/** The words the ledger's proof `hostcheck` stands for, on dist/ as it lies. */
export const HOSTCHECK = ['node', 'tools/hostcheck.mjs', '--no-build'];

// ---------------------------------------------------------------------------------------------
// Pure parts (tests/tools/seams.test.ts).

/**
 * The commands the ledger names, each once, in the ledger's order, with the seams each proves.
 * A proof that is neither `hostcheck` nor `node <file> ...` is a fault of the ledger, never run.
 * @param {Record<string, string>[]} ledger
 * @returns {{ commands: { proof: string, argv: string[], file: string, seams: string[], owner: string }[], faults: string[] }}
 */
export function seamCommands(ledger) {
  const out = new Map();
  const faults = [];
  for (const r of ledger) {
    if (r.how !== 'command') continue;
    const proof = (r.proof ?? '').split(/\s+/).filter(Boolean).join(' ');
    const id = `M12.${r.n}`;
    const words = proof === 'hostcheck' ? HOSTCHECK : proof.split(' ');
    if (words[0] !== 'node' || typeof words[1] !== 'string' || words[1] === '') { faults.push(`${id}: the ledger's command "${proof}" is neither hostcheck nor the words node <file> ...`); continue; }
    const held = out.get(proof);
    if (held) { if (!held.seams.includes(id)) held.seams.push(id); continue; }
    out.set(proof, { proof, argv: [...words], file: words[1], seams: [id], owner: r.owner ?? '' });
  }
  return { commands: [...out.values()], faults };
}

/**
 * The seams a test file is titled for: the numbers after `M12.` where a title opens with it ("M12.<n>: ..."),
 * as the gate finds a seam's tests (tools/lib/game-data.mjs, testsOfMeasure). Read from the file's words, in any
 * of the three quotes; each number once, in order.
 * @param {string} text @returns {number[]}
 */
export function seamsTitled(text) {
  const found = new Set();
  for (const m of String(text).matchAll(/['"`]M12\.(\d+):/g)) found.add(Number(m[1]));
  return [...found].sort((a, b) => a - b);
}

/**
 * The faults of the ledger's notes against the tree (row O328 of work/OWED.md: two notes said "no test is
 * titled ... yet" long after the tests stood on main). The gate reads a seam's tests by their titles and never
 * by a note, so a stale note reddens no line of it: tests/tools/seams-ledger.test.ts holds the notes.
 * PICK (work/OWED.md, row O328, names the two lines and no rule for a note; the ledger's own head says "A seam
 * whose proof is a test needs no row here"): three rules, each on what the ledger itself says and none on what
 * another owner must write. (1) A row with no proof of its own (`none`), whose seam has tests in the tree,
 * names at least one of their files: one, not each, so a second file of an owner reddens nothing here. (2) A
 * test file a note names holds a title of that seam. (3) No note says "no test is titled": the tree says it.
 * @param {Record<string, string>[]} ledger the rows of tools/store-seams.tsv (seamsLedger)
 * @param {{ file: string, seams: number[] }[]} tests the test files of the tree with the seams each is titled for
 * @returns {string[]}
 */
export function noteFaults(ledger, tests) {
  const faults = [];
  for (const r of ledger) {
    const n = Number(r.n);
    const note = r.note ?? '';
    const own = tests.filter((t) => t.seams.includes(n)).map((t) => t.file).sort();
    const named = [...new Set(note.match(/tests\/[A-Za-z0-9_./-]+\.test\.ts/g) ?? [])];
    const proof = r.proof && r.proof !== 'none' ? r.proof : null;
    if (!proof && own.length > 0 && !named.some((f) => own.includes(f))) {
      faults.push(`seam ${n}: its row names no proof and its note names none of the files whose tests are titled M12.${n}: (${own.join(', ')})`);
    }
    for (const f of named) if (!own.includes(f)) faults.push(`seam ${n}: its note names ${f}, which holds no test titled M12.${n}:`);
    if (/no test is titled/i.test(note)) faults.push(`seam ${n}: its note says "no test is titled": a note says where a proof is and never that there is none`);
  }
  return faults;
}

/** The last line of a command's output that says something. @param {string} text */
export const lastLine = (text) => String(text).replace(/\u001b\[[0-9;]*m/g, '').split('\n').map((l) => l.trim()).filter(Boolean).pop() ?? '';

/**
 * One line a command. @param {{ proof: string, argv: string[], file: string, seams: string[], owner: string }} c
 * @param {{ code: number | null, seconds: number, out: string } | null} ran null: its file is not in the tree.
 * @returns {{ state: 'PASS' | 'FAIL' | 'NOT BUILT', line: string }}
 */
export function seamLine(c, ran) {
  const of = `${c.seams.join(', ')}: ${c.argv.join(' ')}`;
  if (ran === null) return { state: 'NOT BUILT', line: `seams: NOT BUILT  ${of}: ${c.file} is not in the tree${c.owner ? `; the proof is kept by ${c.owner}` : ''}` };
  const state = ran.code === 0 ? 'PASS' : 'FAIL';
  const last = lastLine(ran.out);
  return { state, line: `seams: ${state.padEnd(9)} ${of}: exit code ${ran.code} (${ran.seconds.toFixed(1)} s)${state === 'FAIL' ? `${last ? `; its last line: ${last.replace(/\.+$/, '')}` : ''}${c.owner ? `; the proof is kept by ${c.owner}` : ''}` : ''}` };
}

/** The last line and the exit code. @param {{ state: string }[]} lines @param {string[]} faults @param {number} seconds */
export function seamsEnd(lines, faults, seconds) {
  const n = (state) => lines.filter((l) => l.state === state).length;
  const failed = n('FAIL') > 0 || faults.length > 0;
  return {
    code: failed ? 1 : 0,
    line: `seams: ${failed ? 'FAIL' : 'PASS'}  ${lines.length} command${lines.length === 1 ? '' : 's'} of ${SEAMS.ledger}: ${n('PASS')} passed, ${n('FAIL')} failed, ${n('NOT BUILT')} not built${faults.length ? `; ${faults.length} fault${faults.length === 1 ? '' : 's'} of the ledger` : ''}; ${seconds.toFixed(1)} s; the tests titled M12.<n> are npm test's and are not run here; record: ${SEAMS.record}`,
  };
}

// ---------------------------------------------------------------------------------------------

function main() {
  if (!existsSync(at(SEAMS.site))) {
    console.error(`seams: there is no ${SEAMS.site}: the seams' commands run on a built site (npm run build first)`);
    return 2;
  }
  const { commands, faults } = seamCommands(seamsLedger(readFileSync(at(SEAMS.ledger), 'utf8')));
  const log = [];
  const lines = [];
  const t0 = process.hrtime.bigint();
  for (const c of commands) {
    let ran = null;
    if (existsSync(at(c.file))) {
      const t = process.hrtime.bigint();
      const r = spawnSync(c.argv[0], c.argv.slice(1), { cwd: at('.'), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' } });
      const seconds = Number(process.hrtime.bigint() - t) / 1e9;
      ran = { code: r.status, seconds, out: `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? `\n${r.error.message}` : ''}` };
      log.push(`===== ${c.argv.join(' ')}: exit code ${r.status}, ${seconds.toFixed(2)} s, ${mt()}`, ran.out);
    }
    const l = seamLine(c, ran);
    lines.push({ ...c, state: l.state, code: ran ? ran.code : null, seconds: ran ? ran.seconds : null, last: ran ? lastLine(ran.out) : null });
    console.log(l.line);
  }
  for (const f of faults) console.log(`seams: FAULT ${f}`);
  const end = seamsEnd(lines, faults, Number(process.hrtime.bigint() - t0) / 1e9);
  mkdirSync(at('out/work/seams'), { recursive: true });
  writeFileSync(at(SEAMS.log), `${log.join('\n')}\n`);
  writeJson(SEAMS.record, { made: mt(), ledger: SEAMS.ledger, commands: lines, faults, state: end.code === 0 ? 'PASS' : 'FAIL' });
  console.log(end.line);
  return end.code;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/seams.mjs')) process.exit(main());
