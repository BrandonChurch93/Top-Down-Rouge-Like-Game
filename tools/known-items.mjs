// The ledger of the known items of the composed screens, pipeline/KNOWN-ITEMS.tsv (paths.knownItemsLedger;
// kit/07-QUALITY-BAR.md l.46, row M14; kit/05-ARCHITECTURE.md l.14 and l.241): one line for each row of
// research/round7/compose/KNOWN.tsv, `cured` with the commit and the still that shows it, or `logged` with
// the reason.
//
//   node tools/known-items.mjs            lays the ledger: a row the ledger does not hold yet gets `logged`
//                                         with the reason `open`; a line the ledger holds is kept as it is
//   node tools/known-items.mjs --check    exit 1 unless the rows of the list and the lines of the ledger are equal
//
// The list is read from the work tree, or, in a clone that did not check it out, from git: the commit of
// HEAD, and no other. (Row O2899: it fell back on origin/main, a ref that a seat fetching main by its full sha
// never moves, so an OLD list was read as if it were main's; tests/tools/old-main-ref.test.ts.) A list HEAD
// does not give ends the tool with its one line. M14 itself is Phase 4 and is not this tool: this lays the
// ledger so that Phase 4 only cures (the lead's ruling of Dec 3, 2026, 12:27 AM MT).
//
// PICK (kit/07-QUALITY-BAR.md l.46: "holds one line for each row: `cured` with the commit and the still that
// shows it, or `logged` with the reason"; the kit names no columns, and four rows of the list share part, row,
// module and picture with another): a line is keyed by its row's line number in KNOWN.tsv and carries the
// row's part, row, module and picture as the list writes them, then state, reason, commit and still. A row
// laid today reads `logged`, reason `open`: seen, not cured yet, no reason to leave it given.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at, config } from './lib.mjs';

export const SOURCE = 'research/round7/compose/KNOWN.tsv';
export const COLUMNS = ['line', 'part', 'row', 'module', 'picture', 'state', 'reason', 'commit', 'still'];
export const OPEN = { state: 'logged', reason: 'open' };
const CARRIED = ['part', 'row', 'module', 'picture'];

/**
 * The rows of the list: each with its line number in the file (the header is line 1) and its cells by the header's names.
 * @param {string} tsv @returns {Record<string, any>[]}
 */
export function listRows(tsv) {
  const lines = String(tsv).split('\n');
  const head = (lines[0] ?? '').split('\t');
  const out = [];
  for (let i = 1; i < lines.length; i++) {
    if (lines[i] === '') continue;
    const cells = lines[i].split('\t');
    out.push({ line: i + 1, ...Object.fromEntries(head.map((h, c) => [h, cells[c] ?? ''])) });
  }
  return out;
}

/** The lines of the ledger by their header. @param {string} tsv @returns {Record<string, string>[]} */
export function ledgerLines(tsv) {
  const lines = String(tsv).split('\n').filter((l) => l !== '');
  const head = (lines[0] ?? '').split('\t');
  return lines.slice(1).map((l) => { const cells = l.split('\t'); return Object.fromEntries(head.map((h, c) => [h, cells[c] ?? ''])); });
}

/**
 * The ledger for a list: every row of the list in the list's order, a line the ledger holds kept, a new one open.
 * @param {Record<string, any>[]} rows @param {Record<string, string>[]} held @returns {Record<string, string>[]}
 */
export function lay(rows, held) {
  const byLine = new Map(held.map((l) => [String(l.line), l]));
  return rows.map((r) => {
    const old = byLine.get(String(r.line));
    const same = old && CARRIED.every((k) => old[k] === r[k]);
    return { line: String(r.line), ...Object.fromEntries(CARRIED.map((k) => [k, r[k]])), state: same ? old.state : OPEN.state, reason: same ? old.reason : OPEN.reason, commit: same ? old.commit ?? '' : '', still: same ? old.still ?? '' : '' };
  });
}

/**
 * The faults of a ledger against the list: a row without its line, a line without its row, a line that says another row, a line with no state.
 * @param {Record<string, any>[]} rows @param {Record<string, string>[]} held @returns {string[]}
 */
export function faultsOf(rows, held) {
  const faults = [];
  const byLine = new Map(held.map((l) => [String(l.line), l]));
  for (const r of rows) {
    const l = byLine.get(String(r.line));
    if (!l) { faults.push(`row ${r.line} of the list (${r.module}) has no line in the ledger`); continue; }
    const differ = CARRIED.filter((k) => l[k] !== r[k]);
    if (differ.length) faults.push(`line ${r.line} of the ledger says another ${differ.join(', ')} than the list's row`);
    if (l.state === 'cured' ? !l.commit || !l.still : l.state === 'logged' ? !l.reason : true) faults.push(`line ${r.line} of the ledger has no whole state (cured with commit and still, or logged with a reason)`);
  }
  const lines = new Set(rows.map((r) => String(r.line)));
  for (const l of held) if (!lines.has(String(l.line))) faults.push(`line ${l.line} of the ledger has no row in the list`);
  if (held.length !== new Set(held.map((l) => String(l.line))).size) faults.push('a line stands twice in the ledger');
  return faults;
}

/** @param {Record<string, string>[]} lines */
export const toTsv = (lines) => [COLUMNS.join('\t'), ...lines.map((l) => COLUMNS.map((c) => l[c] ?? '').join('\t'))].join('\n') + '\n';

function readSource() {
  if (existsSync(at(SOURCE))) return { text: readFileSync(at(SOURCE), 'utf8'), from: SOURCE };
  const rev = 'HEAD';
  const r = spawnSync('git', ['show', `${rev}:${SOURCE}`], { cwd: at('.'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.status === 0) return { text: r.stdout, from: `${rev}:${SOURCE} (this clone did not check the file out)` };
  return null;
}

function main() {
  const a = args();
  const path = config().paths.knownItemsLedger;
  const src = readSource();
  if (!src) { console.error(`known-items: FAIL. ${SOURCE} is neither in the work tree nor in git here.`); return 1; }
  const rows = listRows(src.text);
  const held = existsSync(at(path)) ? ledgerLines(readFileSync(at(path), 'utf8')) : [];
  if (a.check) {
    const faults = faultsOf(rows, held);
    for (const f of faults.slice(0, 20)) console.log(`known-items: ${f}`);
    console.log(`known-items: ${faults.length ? 'FAIL' : 'PASS'}. ${rows.length} rows in ${src.from} beside ${held.length} lines in ${path}; ${faults.length} faults`);
    return faults.length ? 1 : 0;
  }
  const lines = lay(rows, held);
  writeFileSync(at(path), toTsv(lines));
  const count = (s) => lines.filter((l) => l.state === s).length;
  console.log(`known-items: ${path} laid, ${lines.length} lines for ${rows.length} rows of ${src.from}: ${count('cured')} cured, ${count('logged')} logged (${lines.filter((l) => l.state === OPEN.state && l.reason === OPEN.reason).length} open)`);
  return 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/known-items.mjs')) process.exit(main());
