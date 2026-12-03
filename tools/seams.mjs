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
import { seamsLedger } from './lib/gate2.mjs';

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
