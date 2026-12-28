// The Phase 2 gate's own readers (npm run gate -- --phase 2; kit/08-BUILD-ORDER.md l.120; the lead's ruling
// of Dec 3, 2026, 12:27 AM MT). Pure: each takes what was run or read and gives { state, text }. The run is
// in tools/gate.mjs; what each line reads, and from whom, is written out in tools/GATE-2.md.
//
// A line reads PASS, FAIL, NOT GREEN (the proof is built and was not made on this build: run the command),
// NOT BUILT (the proof does not exist yet: red, never skipped) or NOT DUE (a later phase owns it: not red).
//
// No number of the game is typed here: the caps, the levels, the cues, the seams, the names of the packs'
// tests and the units are read from src/data/, game-plan/ and config/showcase.json by the run.
import { NOT_MEASURED } from './gate-host.mjs';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const list = (items, most = 6) => (items.length > most ? `${items.slice(0, most).join(', ')} and ${items.length - most} more` : items.join(', '));
const isCount = (v) => Number.isInteger(v) && v >= 0;

// ===================================================================================================
// The tests of a measure, read from the report of `npm test`.
// ===================================================================================================

/**
 * Every test of a vitest JSON report (`--reporter=json`): its file from the repo's root, its titles from
 * the outermost describe to its own, and its state as the report says it (passed, failed, skipped, pending, todo).
 * @param {any} report @param {string} [root] the repo's folder, cut from the front of each file's path
 */
export function testsOf(report, root = '') {
  const out = [];
  const cut = root && !root.endsWith('/') ? `${root}/` : root;
  for (const f of Array.isArray(report?.testResults) ? report.testResults : []) {
    const file = cut && String(f.name).startsWith(cut) ? String(f.name).slice(cut.length) : String(f.name);
    for (const t of Array.isArray(f.assertionResults) ? f.assertionResults : []) {
      out.push({ file, titles: [...(t.ancestorTitles ?? []), t.title].map(String), status: String(t.status) });
    }
  }
  return out;
}

/**
 * The tests that are a measure's own.
 * PICK (kit/07-QUALITY-BAR.md l.39 to l.45, rows M7 to M13, whose command is `npm test` and whose evidence is
 * "the tests by name"; the kit names no way to tell a measure's tests from the rest): a test is a measure's
 * when one of its titles, its own or a describe above it, begins with the measure's id and a colon ("M7: ...").
 * @template {{ titles: string[] }} T
 * @param {T[]} tests @param {string} id @returns {T[]}
 */
export function testsOfMeasure(tests, id) {
  return tests.filter((t) => t.titles.some((title) => title.startsWith(`${id}:`)));
}

/** The tests that carry a name as a whole word in one of their titles (the packs' tests: game-plan/PACKS.md, section 12). */
export function testsNamed(tests, name) {
  const re = new RegExp(`(^|[^A-Za-z0-9_])${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^A-Za-z0-9_])`);
  return tests.filter((t) => t.titles.some((title) => re.test(title)));
}

/**
 * The lines a measure's tests printed for the gate: every line of the output that begins with the id and a colon,
 * each once, in the order of their letters (by code unit: the same on every machine) and not in the order they
 * were printed. The test files of npm test end in the order the workers end, which is of the run and not of the
 * tree: on Dec 5, 2026 two gates of one tree (1fe21cdc) gave M9 the same seven sentences in two orders, and the
 * proof of the gate by records read one difference by it.
 */
export function printedBy(output, id) {
  const seen = new Set();
  for (const line of String(output ?? '').split('\n')) {
    const l = line.trimEnd();
    if (l.startsWith(`${id}: `)) seen.add(l);
  }
  return [...seen].sort();
}

/**
 * A measure proved by tests of `npm test` (M7, M8, M9, M11).
 * PICKS (kit/07-QUALITY-BAR.md l.39, l.40, l.41, l.43): no test of the measure reads NOT BUILT; a test of the
 * measure that failed, or that did not run (skipped, todo), reads FAIL, since a proof that does not run proves
 * nothing; where the kit's evidence is a count (M7, M8, M9) the tests print it on a line that begins with the
 * id and a colon, and green tests with no such line read FAIL: the gate types and derives no count itself.
 * @param {{ id: string, tests: { file: string, titles: string[], status: string }[], printed: string[], needsCounts: boolean, what: string, owner: string }} m
 */
export function readTests(m) {
  const n = m.tests.length;
  if (n === 0) return { state: 'NOT BUILT', text: `not built: no test of npm test is this measure's (a title that begins "${m.id}:"). ${m.what}. Owner: ${m.owner}` };
  const files = [...new Set(m.tests.map((t) => t.file))].sort();
  const failed = m.tests.filter((t) => t.status === 'failed');
  const notRun = m.tests.filter((t) => t.status !== 'failed' && t.status !== 'passed');
  const faults = [];
  if (failed.length) faults.push(`${plural(failed.length, 'test')} failed: ${list(failed.map((t) => `${t.file} > ${t.titles.join(' > ')}`), 3)}`);
  if (notRun.length) faults.push(`${plural(notRun.length, 'test')} did not run (${list([...new Set(notRun.map((t) => t.status))])}): ${list(notRun.map((t) => `${t.file} > ${t.titles.join(' > ')}`), 3)}`);
  if (m.needsCounts && m.printed.length === 0) faults.push(`the tests print no count (a line that begins "${m.id}: ")`);
  const text = `${plural(n, 'test')} of npm test in ${list(files, 4)}: ${n - failed.length - notRun.length} passed` +
    `${m.printed.length ? `; ${m.printed.join(' | ')}` : ''}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${faults.join('; ')}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

// ===================================================================================================
// M7: the plan's check of record, run on a copy. M9: the list of ground marks, card by card.
// ===================================================================================================

/** Where the plan's check of record lies, what it is run by and what it needs: each as the check's own head says. */
export const TEXT_CHECK = {
  folder: 'research/round7/compose',
  words: ['python3', '-m', 'dk.tests.check_text_real'],
  // What a copy must hold (the head of research/round7/compose/dk/tests/check_text_real.py, "What it needs").
  needs: ['research/round7/compose/dk', 'research/round7/compose/styles.json', 'research/round7/compose/fonts/Vollkorn-wght.ttf', 'research/round7/compose/fonts/NotoSans-var.ttf', 'game-plan'],
  // The two files of the planning record it writes when it runs (its l.255 and l.289). Neither is the build's to
  // edit: no file under research/ is (AGENTS.md; the lead's mail of Dec 3, 2026, 2:35 AM MT).
  report: 'research/round7/compose/list/check_text_real_output.txt',
  diff: 'research/round7/compose/list/check_text_diff.md',
  copy: 'out/work/gate/m7',
  // The build's own kept report: the fresh report of the gate's M7 step, committed (the same mail, 2). The
  // check's second file carries a clock and the path of the machine that ran it, and is kept by nobody (3).
  kept: 'work/gate/m7-check_text_real_output.txt',
};

/** The lines of two texts that are not the same, by their number from 1: the first few and the count. */
export function linesThatDiffer(a, b) {
  const [x, y] = [String(a).split('\n'), String(b).split('\n')];
  const out = [];
  for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) out.push(i + 1);
  return out;
}

/**
 * M7's second half: the plan's check of record, `python3 -m dk.tests.check_text_real`, exits 0.
 * PICKS (kit/07-QUALITY-BAR.md l.39, row M7: "The plan's check of record stays green ... exits 0"; the
 * manager's answer of Dec 3, 2026, 1:16 AM MT, BUILD-19, C, and the lead's pick beside it: "a copy under
 * out/work/, never a write in research/"; the lead's mail of 2:35 AM MT, 2: "The gate's line then reads two
 * things: fresh against the build's kept one (a difference is said), and how the plan's kept one in research/
 * differs from fresh (said, fails nothing)"): the check is run on a copy of what it needs, laid under
 * out/work/ from the commit, since it writes two files of the planning record where it runs; an exit code
 * other than 0 reads FAIL and so does a copy that could not be laid. The fresh report is read beside two kept
 * ones, and neither difference is a failure by itself: the build's (work/gate/, committed) and the plan's
 * (research/, which the build never edits). The gate writes no tracked folder (kit/05-ARCHITECTURE.md l.139),
 * so it does not lay the build's kept report itself: the line names the copy that renews it.
 * @param {{ shown: string, code: number | null, lastLine: string, copy: string, fault: string | null, fresh: string | null, freshPath?: string, kept: string | null, keptPath: string, plan?: string | null, planFault?: string | null, planPath?: string }} m
 * @returns {{ faults: string[], text: string }}
 */
export function readTextCheck(m) {
  if (m.fault) return { faults: [`the plan's check of record was not run: ${m.fault}`], text: `the plan's check of record (${m.shown}) was not run: ${m.fault}` };
  const faults = [];
  if (m.code !== 0) faults.push(`${m.shown} exit code ${m.code ?? 'none'}${m.lastLine ? ` (${m.lastLine})` : ''}`);
  const renew = m.freshPath ? `; to renew it: cp ${m.freshPath} ${m.keptPath}` : '';
  // How a kept report stands beside the fresh one: the lines that differ by their number, and the first two both ways.
  const beside = (kept, path, whose) => {
    if (kept === m.fresh) return `the fresh report equals ${whose} (${path})`;
    const lines = linesThatDiffer(kept, m.fresh);
    const [was, now] = [String(kept).split('\n'), String(m.fresh).split('\n')];
    const shown = lines.slice(0, 2).map((n) => `l.${n} fresh "${(now[n - 1] ?? '').slice(0, 90)}", kept "${(was[n - 1] ?? '').slice(0, 90)}"`).join('; ');
    return `the fresh report differs from ${whose} (${path}) in ${plural(lines.length, 'line')}: ${shown}${lines.length > 2 ? ` and ${lines.length - 2} more` : ''} (said, no failure by itself)`;
  };
  const parts = [];
  if (m.fresh === null) parts.push('it wrote no report');
  else {
    parts.push(m.kept === null ? `the build's kept report ${m.keptPath} is not there, so the fresh one stands beside nothing of the build's${renew}` : `${beside(m.kept, m.keptPath, "the build's kept one")}${m.kept === m.fresh ? '' : renew}`);
    if (m.planPath) parts.push(m.plan === null || m.plan === undefined ? (m.planFault ? `the plan's kept report ${m.planPath} could not be read (${m.planFault})` : `the plan's kept report ${m.planPath} is not in the commit`) : `${beside(m.plan, m.planPath, "the plan's kept one, which the build does not edit")}`);
  }
  return { faults, text: `the plan's check of record, on a copy under ${m.copy} (nothing is written in research/): ${m.shown} exit code ${m.code ?? 'none'}; ${parts.join('; ')}` };
}

/**
 * The list of ground marks (pipeline/GROUND-MARKS.tsv): tab-separated, a header line, `#` lines are words;
 * one row a card, with the plan file and line of the card and the lines that name its mark or say none.
 * PICK (kit/07-QUALITY-BAR.md l.41, row M9; the manager's answer of Dec 3, 2026, 1:16 AM MT, BUILD-19, E: "equal
 * to the list made card by card, each card beside the plan line that names its mark or says none"): a card
 * has no mark when its cell `mark` is the one word `none`; every other card has one. Null when the text
 * holds no column `mark`.
 * @param {string} tsv @returns {{ cards: number, withMark: number, without: number, sets?: { set: string, cards: number, withMark: number, without: number }[] } | null}
 */
export function groundMarks(tsv) {
  const lines = String(tsv).split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
  if (lines.length === 0) return null;
  const at = lines[0].split('\t').map((c) => c.trim()).indexOf('mark');
  if (at === -1) return null;
  const head = lines[0].split('\t').map((c) => c.trim());
  const setAt = head.indexOf('set');
  const marks = lines.slice(1).map((l) => (l.split('\t')[at] ?? '').trim());
  const without = marks.filter((m) => m === 'none').length;
  const out = { cards: marks.length, withMark: marks.length - without, without };
  if (setAt === -1) return out;
  // The list's own column `set`, in the list's order: shown beside the counts so that each owner finds his cards.
  const sets = new Map();
  for (const l of lines.slice(1)) {
    const cells = l.split('\t');
    const name = (cells[setAt] ?? '').trim();
    const s = sets.get(name) ?? { set: name, cards: 0, withMark: 0, without: 0 };
    s.cards++;
    if ((cells[at] ?? '').trim() === 'none') s.without++; else s.withMark++;
    sets.set(name, s);
  }
  return { ...out, sets: [...sets.values()] };
}

/** Whether a printed line holds a count as a whole number of its own ("203", not the 203 of "1203" or "2,203"). */
export const holdsCount = (text, n) => new RegExp(`(^|[^0-9,.])${n}([^0-9,]|$)`).test(String(text).replace(/\.(\s|$)/g, ' $1'));

/** The two phrases a printed line of M9 gives its counts by: the words of the enemies' line, the first on main. */
export const MARK_PHRASES = { withMark: 'with a ground mark', without: 'without' };

/**
 * The counts the M9 tests print, summed over their lines. A line gives its two counts by the two phrases,
 * each followed by a whole number: "M9: <whose cards>: with a ground mark 17 ..., without 13 ...". A line
 * that holds one of the phrases and no such pair is listed in `unread` and counts nothing. A line that holds
 * neither phrase counts no card at all (it says something else of M9, as the bosses' line of the marks laid in
 * pieces does): it is listed in `beside` and counts nothing.
 * @param {string[]} printed @returns {{ withMark: number, without: number, read: number, unread: string[], beside: string[] }}
 */
export function countsPrinted(printed, phrases = MARK_PHRASES) {
  const numberAfter = (line, phrase) => { const m = new RegExp(`(^|[^A-Za-z])${phrase} (\\d+)(?![\\d,.]*\\d)`).exec(line); return m ? Number(m[2]) : null; };
  const holds = (line, phrase) => new RegExp(`(^|[^A-Za-z])${phrase}([^A-Za-z]|$)`).test(line);
  const out = { withMark: 0, without: 0, read: 0, unread: [], beside: [] };
  for (const line of printed) {
    if (!holds(line, phrases.withMark) && !holds(line, phrases.without)) { out.beside.push(line); continue; }
    const withMark = numberAfter(line, phrases.withMark);
    const without = numberAfter(line, phrases.without);
    if (withMark === null || without === null) { out.unread.push(line); continue; }
    out.withMark += withMark;
    out.without += without;
    out.read++;
  }
  return out;
}

/**
 * M9's second half: the list's two counts beside the tests'.
 * PICKS (as groundMarks; the lead's mail of Dec 3, 2026, 1:28 AM MT, E: "the gate's M9 line reads the test
 * and the list's two counts"; his mail of 6:11 AM MT: "how the gate counts a ground mark as played (the printed
 * counts against pipeline/GROUND-MARKS.tsv)"): no list reads as a fault. The cards are six owners' (the
 * enemies, the elites, the lords, the bosses), so no one test can print the list's two counts: each owner's
 * test prints one line that begins "M9: " for the cards it plays, with its two counts after the two phrases
 * of `MARK_PHRASES`, and the gate sums the lines. The sums must be the list's two counts, no more and no less;
 * a line with no such pair is a fault by itself. What the gate cannot see from counts is a card counted by
 * two owners: the mapper's rows say whose each card is.
 * PICK (tools/GATE-2.md, the row M9, says no more than "a line with no such pair is a fault"; the gate of
 * Dec 3, 2026, on main fc03d98d read FAIL on M9 with 228 of 228 cards played, by the bosses' new line "M9: marks
 * laid in pieces ...: 2 casts, 220 pieces that hurt ..., 0 untold", which counts no card): a line that holds
 * neither phrase is beside the count: it is named in the line and fails nothing, since the two sums are held
 * against the list in any case. A line that holds one of the phrases and gives no pair stays a fault.
 * @param {{ path: string, list: { cards: number, withMark: number, without: number } | null, exists: boolean, printed: string[] }} m
 * @returns {{ faults: string[], text: string }}
 */
export function readGroundMarks(m) {
  if (!m.exists) return { faults: [`there is no list ${m.path}`], text: `the list ${m.path} is not in the tree. Owner of the list: the data (DV)` };
  if (m.list === null) return { faults: [`${m.path} holds no column \`mark\``], text: `the list ${m.path} cannot be read (no column \`mark\`)` };
  const sets = (m.list.sets ?? []).map((s) => `${s.set} ${s.cards} (${s.withMark} and ${s.without})`);
  let text = `the list ${m.path}: ${plural(m.list.cards, 'card')}, ${m.list.withMark} with a mark, ${m.list.without} with none${sets.length > 1 ? `, by set: ${sets.join(', ')}` : ''}`;
  const faults = [];
  if (m.list.cards === 0) faults.push(`${m.path} holds no card`);
  if (m.printed.length) {
    const sum = countsPrinted(m.printed);
    text += `; the tests' printed lines (${sum.read} read) sum to ${sum.withMark} with a mark and ${sum.without} with none: ${sum.withMark + sum.without} of the ${plural(m.list.cards, 'card')} played`;
    const cut = (line) => (line.length > 80 ? `${line.slice(0, 80)}...` : line);
    if (sum.beside.length) text += `; ${plural(sum.beside.length, 'printed line')} beside the count, with neither phrase, counting no card: ${sum.beside.map(cut).join('; ')}`;
    for (const line of sum.unread) faults.push(`a printed line gives no pair of counts ("${MARK_PHRASES.withMark} <n>" and "${MARK_PHRASES.without} <n>"): ${line.length > 80 ? `${line.slice(0, 80)}...` : line}`);
    if (sum.withMark !== m.list.withMark || sum.without !== m.list.without) faults.push(`the count the tests print is not the list's (${m.list.withMark} with a mark, ${m.list.without} with none)`);
  }
  return { faults, text };
}

/**
 * A line proved by tests of npm test and by one thing more (M7: the check of record; M9: the list): the
 * tests' reading with the other's words after it and its faults counted in.
 * @param {{ state: string, text: string }} tests @param {{ faults: string[], text: string }} more
 */
export function withMore(tests, more) {
  const text = `${tests.text}; ${more.text}${more.faults.length ? `; ${plural(more.faults.length, 'fault')}: ${more.faults.join('; ')}` : ''}`;
  if (tests.state === 'NOT BUILT') return { state: 'NOT BUILT', text };
  return { state: tests.state === 'PASS' && more.faults.length === 0 ? 'PASS' : 'FAIL', text };
}

// ===================================================================================================
// M2: the parts register against the data.
// ===================================================================================================

/** The parts of a register: a list at the top, or under `parts`. Null when it is neither. */
export function partsOf(register) {
  if (Array.isArray(register)) return register;
  if (register && Array.isArray(register.parts)) return register.parts;
  return null;
}

/**
 * M2. PASS only if the check command exits 0, the register holds parts, each with id, kind, unit and state
 * and the field `hash` (the hash of its file; null while the part names no file, as every stand-in does
 * today: the mapper's mail of Dec 3, 2026, 12:46 AM MT), no id twice, and the record of the check gives the
 * data's count by kind equal to the register's as the gate counts it, with nothing missing and nothing extra.
 * PICKS (kit/07-QUALITY-BAR.md l.34, row M2: "the register's count beside the data's count, equal";
 * kit/05-ARCHITECTURE.md l.106; the manager's answer of Dec 3, 2026, 1:16 AM MT, BUILD-19, D: "M2 at Phase 2
 * asks only that the register's count equals the data's", a part the quality team has built by then is
 * built, and passes): the data's count by kind is taken from the record the parts' own check writes (what
 * counts as a part is the register's maker's to say, from src/data/ and references/kit/kit_parts.json, held
 * against the table of kit/03-METHOD.md l.47 to l.59), and the register's count is counted here; the states
 * are counted and shown and fail nothing, but for a state the check's record lists as none of the kit's
 * (`badState`); a list `allowed`, where one is given, is held as before; no register and no check command
 * reads NOT BUILT.
 * The register's own rules are read as it keeps them (pipeline/parts.mjs, the three rules at its head, STATED):
 * a part is its kind and its id, so an id that stands in two kinds stands once in each; and a line marked
 * `gone: true` is the line of a part the sources no longer name, kept because nothing is removed from the
 * register (kit/05-ARCHITECTURE.md l.106): it is counted apart, is no part of the count beside the data's, and
 * fails nothing. The first whole gate on main (Dec 3, 2026, 2:57 AM MT) read both wrongly, and its M2 was red
 * on the gate's reading alone.
 * @param {{ built: boolean, command: { shown: string, code: number | null } | null, path: string, register: any, recordPath: string, record: any, allowed?: string[] | null }} m
 */
export function readM2(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: there is no ${m.path} and no command that makes and checks it (npm run parts). Owner: the parts register (R1)` };
  const parts = partsOf(m.register);
  const faults = [];
  if (m.command && m.command.code !== 0) faults.push(`${m.command.shown} exit code ${m.command.code ?? 'none'}`);
  if (parts === null) {
    return { state: 'FAIL', text: `${m.path} ${m.register === null || m.register === undefined ? 'does not exist' : m.register.fault ? `cannot be read (${m.register.fault})` : 'holds no list of parts'}${faults.length ? `; ${faults.join('; ')}` : ''}` };
  }
  const allowed = Array.isArray(m.allowed) ? m.allowed : null;
  const byKind = new Map();
  const byState = new Map();
  const keys = new Set();
  let twice = 0;
  let gone = 0;
  const lacking = [];
  const otherState = [];
  for (const p of parts) {
    const lacks = ['id', 'kind', 'unit', 'state'].filter((k) => typeof p?.[k] !== 'string' || p[k] === '');
    // A part that names a file carries the file's hash; a part with no file carries the field, empty.
    const names = typeof p?.file === 'string' && p.file !== '';
    if (!p || !('hash' in p) || (names ? typeof p.hash !== 'string' || p.hash === '' : p.hash !== null && typeof p.hash !== 'string')) lacks.push('hash');
    if (lacks.length) { lacking.push(`${p?.id ?? 'a part with no id'} (${lacks.join(', ')})`); continue; }
    // A part is its kind and its id: the weapon `greatsword` and the weapon effect `greatsword` are two parts.
    const key = `${p.kind}:${p.id}`;
    if (keys.has(key)) twice++;
    keys.add(key);
    // A line marked gone is kept by the register's rule and is no part of today: counted apart.
    if (p.gone === true) { gone++; continue; }
    byKind.set(p.kind, (byKind.get(p.kind) ?? 0) + 1);
    byState.set(p.state, (byState.get(p.state) ?? 0) + 1);
    if (allowed && !allowed.includes(p.state)) otherState.push(`${p.id} (${p.state})`);
  }
  if (parts.length === 0) faults.push('the register holds no part');
  if (lacking.length) faults.push(`${plural(lacking.length, 'part')} without one of id, kind, unit, state, hash: ${list(lacking, 4)}`);
  const live = parts.length - gone - lacking.length;
  if (twice) faults.push(`${plural(twice, 'part')} stand twice (a part is its kind and its id)`);
  if (allowed && otherState.length) faults.push(`${plural(otherState.length, 'part')} not ${allowed.join(' or ')}: ${list(otherState, 4)}`);
  const data = m.record?.data;
  let beside = 'the data\'s count is not said';
  if (m.record === null || m.record === undefined) faults.push(`there is no record ${m.recordPath} of the check`);
  else if (m.record.fault) faults.push(`${m.recordPath} cannot be read (${m.record.fault})`);
  else if (!data || !isCount(data.total) || data.byKind === null || typeof data.byKind !== 'object') faults.push(`${m.recordPath} does not give the data's count (data.total, data.byKind)`);
  else {
    const kinds = [...new Set([...byKind.keys(), ...Object.keys(data.byKind)])].sort();
    const differ = kinds.filter((k) => (byKind.get(k) ?? 0) !== (data.byKind[k] ?? 0));
    beside = `the data's ${data.total} (by kind, register beside data: ${kinds.map((k) => `${k} ${byKind.get(k) ?? 0}/${data.byKind[k] ?? 0}`).join(', ')})`;
    if (data.total !== live) faults.push(`the register's count ${live} is not the data's ${data.total}`);
    if (differ.length) faults.push(`the counts differ in ${plural(differ.length, 'kind')}: ${list(differ)}`);
    const lists = { missing: 'named by the data and missing in the register', extra: 'in the register and not named by the data', badState: 'with a state that is none of the three' };
    for (const key of Object.keys(lists)) {
      const v = m.record[key];
      if (Array.isArray(v) && v.length) faults.push(`${v.length} ${lists[key]}: ${list(v.map(String), 4)}`);
    }
    // The check's record lists the lines marked gone: the two counts are one count.
    if (Array.isArray(m.record.gone) && m.record.gone.length !== gone) faults.push(`the record lists ${plural(m.record.gone.length, 'line')} marked gone and the register marks ${gone}`);
  }
  const kept = gone ? `, and ${plural(gone, 'line')} kept of parts the data no longer names (marked gone, counted apart)` : '';
  const text = `${m.command ? `${m.command.shown} exit code ${m.command.code ?? 'none'}; ` : ''}${m.path}: ${plural(live, 'part')}${kept} beside ${beside}` +
    `; states: ${[...byState].sort().map(([k, n]) => `${k} ${n}`).join(', ') || 'none'}${allowed ? (otherState.length ? ` (${otherState.length} not ${allowed.join(' or ')})` : ` (every part ${allowed.join(' or ')})`) : ''}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : '; equal'}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

// ===================================================================================================
// M6: the highest count beside the cap, a row and a kind.
// ===================================================================================================

/** The rows of the caps (the contract's CapRowName) and the two kinds of cap a row has. */
export const CAP_ROWS = ['computer', 'ipad', 'phone'];
export const CAP_KINDS = ['ordinary', 'event'];
/** The setting that holds a cap, by its name in the plan (kit/07-QUALITY-BAR.md l.38; src/sim/contract/data.ts, capRow). */
export const capSetting = (row, kind) => (kind === 'event' ? `cap_event_${row}` : `cap_${row}`);

/**
 * The caps of the data, a row and a kind, read by name from src/data/settings.json. Null where the setting holds no number.
 * @param {any} settings @param {string[]} [rows] @param {string[]} [kinds] @returns {Record<string, Record<string, number | null>>}
 */
export function capsOfData(settings, rows = CAP_ROWS, kinds = CAP_KINDS) {
  /** @type {Record<string, Record<string, number | null>>} */
  const out = {};
  for (const row of rows) {
    out[row] = {};
    for (const kind of kinds) {
      const v = settings?.[capSetting(row, kind)]?.value;
      out[row][kind] = typeof v === 'number' && Number.isFinite(v) ? v : null;
    }
  }
  return out;
}

/**
 * The counts a record of the riders gives: `caps`, a list of { row, kind, highest, cap } (and what it likes
 * beside: level, rider, seed). A record without the field gives none.
 */
export function capsSeen(record, from) {
  const out = [];
  for (const c of Array.isArray(record?.caps) ? record.caps : []) {
    /** @type {{ row: any, kind: any, highest: any, cap: any, level: any, from: any, laid?: any, laidLevel?: any, ofBoss?: any, parts?: any }} */
    const seen = { row: c?.row, kind: c?.kind, highest: c?.highest, cap: c?.cap, level: c?.level ?? null, from };
    // The bodies the director lays: carried only by a record that has the field (null there: no step of the kind).
    // PICK (the riders' mail of Dec 4, 2026, 1:45 AM MT: the record of main 43ae4af6 holds the same count as
    // `director`, with `directorLevel`, and their rev for t39 names it `laid`; "a reader of laid ?? director
    // reads both records"): `director` is read where the row has no `laid`, until the riders' rev lands.
    if (c && Object.hasOwn(c, 'laid')) Object.assign(seen, { laid: c.laid, laidLevel: c.laidLevel ?? null });
    else if (c && Object.hasOwn(c, 'director')) Object.assign(seen, { laid: c.director, laidLevel: c.directorLevel ?? null });
    // Of `highest`, the bodies of the boss and the parts, where the record says them (addendum 017, rules 2 and 3).
    if (c && Object.hasOwn(c, 'ofBoss')) seen.ofBoss = c.ofBoss;
    if (c && Object.hasOwn(c, 'parts')) seen.parts = c.parts;
    out.push(seen);
  }
  return out;
}

/**
 * M6 at Phase 2: the test scene as before, and for each row and each kind of cap two counts the riders saw:
 * the highest count of the bodies the director lays, which is judged against the cap, and the highest count of
 * all bodies alive, which is printed beside it and judged by nothing.
 * PICKS (kit/07-QUALITY-BAR.md l.38, row M6, "the highest count seen in each window beside its cap"; the lead's
 * ruling of Dec 3, 2026, 12:27 AM MT, M6: "for the rows computer, ipad and phone, ordinary and event"): the
 * counts are read from the field `caps` of the riders' records of this run (the run of M5 and the ride of the levels);
 * the cap a record names must be the data's setting of that name; a row and kind no record measured reads
 * NOT BUILT while no record carries the field at all, and FAIL once one does.
 * PICKS (the manager's BUILD-41B of Dec 4, 2026, 1:08 AM MT, 2 (b), as the lead mailed it at 1:12 AM MT: "THE
 * GATE prints BOTH counts (all bodies alive; the bodies the director lays) and JUDGES THE DIRECTORS against the
 * cap of the row the window takes; the verdict by the letter is dropped"): the director's count is the field
 * `laid` of the same row of `caps` (its level `laidLevel`, else the row's `level`), a name of this reader's
 * until the riders say theirs; while no record carries `laid` the line reads NOT BUILT, owed by the riders,
 * with all bodies printed and nothing judged by them; once one record carries it, a row and kind without it is
 * not measured and red. A `laid` over the `highest` of its own record is a fault of the record.
 * kit/addenda/017-the-bodies-a-cap-counts.md, rule 4, says the same: "M6 is read of the director's count. The
 * gate and the riders' table print both counts, the director's and every body alive, and judge the director's."
 * PICK (the same addendum, rule 4: all bodies over the cap are "no fault of M6 where rules 2 and 3 account for
 * all of what is over"; the record names of its highest count the bodies of the boss, `ofBoss`, and the parts,
 * `parts`, and no helper apart): where all bodies pass the cap the line says by how many and prints the two
 * numbers the record gives; the reader judges nothing by them, the account is read by a person.
 * @param {{ scene: { ok: boolean, text: string }, caps: Record<string, Record<string, number | null>>, seen: { row: string, kind: string, highest: number | null, laid?: number | null, laidLevel?: string | null, ofBoss?: number | null, parts?: number | null, cap: number, level: string | null, from: string }[] }} m
 */
export function readM6(m) {
  const faults = [];
  const parts = [];
  const unmeasured = [];
  const at = (level) => (level ? ` (${level})` : '');
  const carried = m.seen.some((s) => s.laid !== undefined);
  // All bodies over the cap: by how many, and what the record says of them (the boss's bodies, the parts).
  const over = (top, cap) => (top.highest > cap
    ? `, ${top.highest - cap} over the cap${isCount(top.ofBoss) && isCount(top.parts) ? `, of them the boss's ${top.ofBoss} and parts ${top.parts}` : ''}`
    : '');
  if (!m.scene.ok) faults.push('the test scene does not hold its cap');
  for (const row of Object.keys(m.caps)) {
    for (const kind of Object.keys(m.caps[row])) {
      const cap = m.caps[row][kind];
      const name = capSetting(row, kind);
      if (cap === null) { faults.push(`the data holds no number for ${name}`); continue; }
      // A record that names the row and kind with `highest: null` saw no step of that kind: not measured, not 0.
      const of = m.seen.filter((s) => s.row === row && s.kind === kind && s.highest !== null && s.highest !== undefined);
      if (of.length === 0) { unmeasured.push(`${row} ${kind}`); continue; }
      const bad = of.filter((s) => !isCount(s.highest));
      if (bad.length) { faults.push(`${row} ${kind}: ${bad[0].from} gives no whole count`); continue; }
      const top = of.reduce((a, b) => (b.highest > a.highest ? b : a));
      const otherCap = of.find((s) => s.cap !== cap);
      if (otherCap) faults.push(`${row} ${kind}: ${otherCap.from} holds the cap ${otherCap.cap} where ${name} is ${cap}`);
      // All bodies alive are printed and judged by nothing; the director's are judged against the cap.
      if (!carried) { parts.push(`${row} ${kind}: the director's not in the record; all bodies ${top.highest}${at(top.level)}, the cap ${cap}`); continue; }
      const lays = of.filter((s) => s.laid !== null && s.laid !== undefined);
      if (lays.length === 0) { unmeasured.push(`${row} ${kind}, the director's`); continue; }
      const badLaid = lays.find((s) => !isCount(s.laid));
      if (badLaid) { faults.push(`${row} ${kind}: ${badLaid.from} gives no whole count of the director's`); continue; }
      const more = lays.find((s) => s.laid > s.highest);
      if (more) faults.push(`${row} ${kind}: ${more.from} says ${more.laid} laid by the director where ${more.highest} bodies are alive`);
      const topLaid = lays.reduce((a, b) => (b.laid > a.laid ? b : a));
      const laidAt = topLaid.laidLevel ?? topLaid.level;
      if (topLaid.laid > cap) faults.push(`${row} ${kind}: ${topLaid.laid} laid by the director passes ${name} ${cap}${laidAt ? ` (level ${laidAt})` : ''}`);
      parts.push(`${row} ${kind}: the director's ${topLaid.laid} of ${cap}${at(laidAt)}; all bodies ${top.highest}${at(top.level)}${over(top, cap)}`);
    }
  }
  const text = `${m.scene.text}; the riders, a row and a kind of cap: the highest count of the bodies the director lays beside the cap, which is judged, and of all bodies alive, which is judged by nothing: ${parts.length ? parts.join(' | ') : 'none measured'}` +
    `${unmeasured.length ? `; not measured: ${unmeasured.join(', ')}` : ''}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : ''}`;
  if (faults.length) return { state: 'FAIL', text };
  if (unmeasured.length) {
    return m.seen.length === 0
      ? { state: 'NOT BUILT', text: `not built: no record of the riders carries the counts by row (the field \`caps\`); ${text}. Owner: the riders (H2)` }
      : { state: 'FAIL', text };
  }
  if (!carried) return { state: 'NOT BUILT', text: `not built: no record of the riders carries the count of the bodies the director lays (the field \`laid\` of \`caps\`); ${text}. Owner: the riders (H2)` };
  return { state: 'PASS', text };
}

// ===================================================================================================
// M10: the cues fired across the rides of the levels.
// ===================================================================================================

/**
 * M10 at Phase 2: the code fires. Every cue of the list fired at least once across the rides of the levels
 * or is named as not reached (in the log); no cue fired that the list does not name.
 * PICKS (kit/07-QUALITY-BAR.md l.42, row M10; kit/08-BUILD-ORDER.md l.117, "Sound never holds a gate", read by
 * the lead on Dec 3, 2026, 12:27 AM MT as: by a missing FILE; the manager's answer of Dec 3, 2026, 1:16 AM MT,
 * BUILD-19, B: "The count is the one npm run bots prints (kit/07 l.42), over the rides of (2); an event not
 * reached is named, and no event fires that the list does not name"): the list is the cue ids of
 * src/data/sound.json; the counts are the field `cues` of the record of the ride of the levels, an id to its
 * count, and the record's own `cuesOutside` is read beside them; a record without the field `cues` reads
 * NOT BUILT; a run in which no cue of the list fired reads FAIL (then the code does not fire); a cue not
 * reached is named and fails nothing.
 * @param {{ list: string[], fired: Record<string, number> | null, outside?: string[] | null, from: string, rides: number | null }} m
 */
export function readM10(m) {
  if (m.fired === null || m.fired === undefined || typeof m.fired !== 'object') {
    return { state: 'NOT BUILT', text: `not built: ${m.from} gives no count of the cues fired (the field \`cues\`). Owners: the sound events (S1) for the map from the rules' and the screens' events to the cues, the riders (H2) for the count across the rides of the levels`, notReached: [], notNamed: [] };
  }
  const fired = m.fired;
  const named = new Set(m.list);
  const firedIds = Object.keys(fired).filter((id) => fired[id] > 0);
  const notNamed = [...new Set([...firedIds.filter((id) => !named.has(id)), ...(Array.isArray(m.outside) ? m.outside.map(String) : [])])].sort();
  const reached = m.list.filter((id) => fired[id] > 0);
  const notReached = m.list.filter((id) => !(fired[id] > 0));
  const faults = [];
  if (notNamed.length) faults.push(`${plural(notNamed.length, 'cue')} fired that the list does not name: ${list(notNamed)}`);
  if (m.list.length === 0) faults.push('the data names no cue');
  else if (reached.length === 0) faults.push('no cue of the list fired in any ride');
  const text = `${reached.length} of the ${m.list.length} cues of the list fired at least once${m.rides === null ? '' : ` across ${plural(m.rides, 'ride')}`} (${m.from})` +
    `; ${notReached.length} not reached${notReached.length ? `, named in the log (the first: ${list(notReached, 4)})` : ''}; ${notNamed.length} fired that the list does not name` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${faults.join('; ')}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text, notReached, notNamed };
}

// ===================================================================================================
// M12: the store seams, one line a seam.
// ===================================================================================================

/** The lines of a numbered section of a plan file (`## N. ...` to the next `## `), each with its line number in the file. */
export function sectionLines(text, number) {
  const lines = String(text).split('\n');
  const start = lines.findIndex((l) => new RegExp(`^## ${number}\\. `).test(l));
  if (start === -1) return [];
  const out = [];
  for (let i = start + 1; i < lines.length && !/^## /.test(lines[i]); i++) out.push({ line: i + 1, text: lines[i] });
  return out;
}

/**
 * The seams of game-plan/STORES.md, section 4: each ticked or unticked line of the list, in order, with its
 * number in the list, its line in the file, its opening sentence and what its own `Proved by` names.
 */
export function storeSeams(text, section = 4) {
  const seams = [];
  for (const l of sectionLines(text, section)) {
    const m = l.text.match(/^- \[[ xX]\] (.*)$/);
    if (!m) continue;
    const body = m[1];
    const stop = body.search(/[.:](\s|$)/);
    const proved = body.match(/Proved by: (.*)$/);
    seams.push({ n: seams.length + 1, line: l.line, opens: (stop === -1 ? body : body.slice(0, stop)).trim(), text: body, provedBy: proved ? proved[1].trim() : null });
  }
  return seams;
}

/** The rows of the walk's list of what is not owed (tools/walk-not-owed.tsv): read as the seams' ledger is. */
export const walkList = (tsv) => seamsLedger(tsv);

/** The rows of the seams' ledger (tools/store-seams.tsv): tab-separated, a header line, `#` lines are words. */
export function seamsLedger(tsv) {
  const lines = String(tsv).split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
  if (lines.length === 0) return [];
  const head = lines[0].split('\t').map((c) => c.trim());
  return lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((c, i) => [head[i] ?? `col${i}`, c.trim()])));
}

/** The size a line of the plan asks of a square picture ("at 1024 px square"): the number, or null where it names none. */
export function squareOf(text) {
  const m = /(\d+) px square/.exec(String(text));
  return m ? Number(m[1]) : null;
}

/**
 * A seam proved by a picture (how `picture` of the ledger: seam 14, the app icon, "The icon exists at 1024 px
 * square with no transparency", game-plan/STORES.md l.181, "Proved by: the file").
 * PICKS (the lead's order of Dec 3, 2026, 9:17 PM MT, (5): "your M12.14 row reads the 1024 px file (opaque,
 * sRGB, no transparent pixel)"): the size is read from the plan's own line (`squareOf`) and is typed nowhere; a
 * picture that is not in the tree reads NOT BUILT; one that cannot be read, is of another size, holds a pixel
 * that is not opaque, or does not name sRGB reads FAIL. PICK (the order says "opaque" beside "no transparent
 * pixel", and names no rule for a file whose alpha channel is full everywhere): such a file reads FAIL too,
 * since a store reads the file's kind and not its pixels; the line says which of the two it is.
 * @param {{ path: string, asked: number | null, picture: any, note?: string }} m @returns {{ state: string, words: string }}
 */
export function readPicture(m) {
  const note = m.note ? ` (${m.note})` : '';
  const p = m.picture;
  if (p === null || p === undefined || p.missing) return { state: 'NOT BUILT', words: `the picture ${m.path}, which is not in the tree${note}` };
  if (p.fault) return { state: 'FAIL', words: `the picture ${m.path} cannot be read (${p.fault})${note}` };
  const faults = [];
  if (m.asked === null) faults.push('the plan\'s line names no size ("<n> px square") to hold it against');
  else if (p.width !== m.asked || p.height !== m.asked) faults.push(`it is not ${m.asked} px square`);
  if (p.alpha) faults.push(`it holds ${p.alpha}`);
  if (p.notOpaque > 0) faults.push(`${plural(p.notOpaque, 'pixel')} ${p.notOpaque === 1 ? 'is' : 'are'} not opaque`);
  if (p.space === null) faults.push('it names no colour space, so it is not said to be sRGB');
  else if (!p.srgb) faults.push('its colour space is not sRGB');
  const words = `the picture ${m.path}: ${p.width} by ${p.height} px (${m.asked === null ? 'the plan\'s line asks no size' : `the plan's line asks ${m.asked} px square`}), ` +
    `${p.alpha ? p.alpha : 'no alpha channel and no clear colour'}, ${plural(p.notOpaque, 'pixel')} that ${p.notOpaque === 1 ? 'is' : 'are'} not opaque, colour space ${p.space ?? 'not named'}${note}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${faults.join('; ')}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', words };
}

// STORES.md l.184, l.621 and store-seams.tsv row 17: both owners tag other tests too.
// Match the outcome at the start of the leaf, not just the file or the enclosing suite.
const EXTRA_TRY_PROOFS = [
  { file: 'tests/app/save/saves.test.ts', leaf: 'M12.17: a Ride just started is saved with the flag there and false' },
  { file: 'tests/sim/rider/rise.test.ts', leaf: 'the two sources give the same rise:' },
];

/**
 * M12: one line a seam, with its proof's path or `none`.
 * PICKS (kit/07-QUALITY-BAR.md l.44, row M12: "one line for each line of the list, with its proof's path";
 * game-plan/STORES.md l.164: "The build chat ticks a line only when its proof exists"; the kit names no place
 * where a seam's proof is written down): a seam's proofs are the tests of npm test whose title begins with
 * its id ("M12.3: ..."), all passed, and every row of its number in the ledger tools/store-seams.tsv that
 * names a proof: a file that must exist (how `file`), a command that must exit 0 (how `command`: `hostcheck`,
 * or the words of a command, `node <file> ...`, which the gate runs on the fresh dist/) or another line of
 * this gate whose state it takes (how `line`). A seam with several proofs holds when each holds (seam 8: a
 * file, a test and a command, its owner's mail of Dec 3, 2026, 1:46 AM MT). No proof reads NOT BUILT, and so
 * does a command whose file is not in the tree, and a seam of several proofs none of which is in the tree. A row whose `opens` is not how the plan's line opens reads
 * FAIL (the plan's list moved under the ledger). A seam the ledger gives to a later phase reads NOT DUE.
 * @param {{
 *   seams: { n: number, line: number, opens: string, provedBy: string | null }[], ledger: Record<string, string>[], file: string,
 *   pictures?: Record<string, any>,
 *   tests: { file: string, titles: string[], status: string }[], exists: (path: string) => boolean,
 *   commands: Record<string, { shown: string, code: number | null, missing?: string }>, lines: Record<string, string>, phase: number,
 * }} m
 * @returns {{ id: string, state: string, text: string, reads?: { tests: boolean, lines: string[] } }[]}
 */
export function readM12(m) {
  if (m.seams.length === 0) return [{ id: 'M12', state: 'FAIL', text: `${m.file} holds no list of seams in its section 4` }];
  const out = [];
  for (const s of m.seams) {
    const id = `M12.${s.n}`;
    const rows = m.ledger.filter((r) => Number(r.n) === s.n);
    const row = rows[0];
    const where = `seam ${s.n} (${m.file} l.${s.line}: "${s.opens}")`;
    const asks = s.provedBy ? `; the plan asks: ${s.provedBy}` : '';
    const moved = rows.find((r) => r.opens && !s.opens.startsWith(r.opens));
    // What the line read of the tests of npm test and of another line of this gate (a gate by records marks by it).
    const reads = { tests: false, lines: /** @type {string[]} */ ([]) };
    if (moved) {
      out.push({ id, state: 'FAIL', text: `${where}: the ledger's row ${s.n} opens "${moved.opens}": the plan's list moved under the ledger`, reads });
      continue;
    }
    const due = row && /^\d+$/.test(row.due ?? '') ? Number(row.due) : m.phase;
    if (due > m.phase) { out.push({ id, state: 'NOT DUE', text: `${where}: proof none yet; it is Phase ${due}'s${asks}`, reads }); continue; }
    /** @type {{ state: string, words: string }[]} */
    const proofs = [];
    const own = testsOfMeasure(m.tests, id);
    if (own.length) {
      reads.tests = true;
      const files = [...new Set(own.map((t) => t.file))].sort();
      const bad = own.filter((t) => t.status !== 'passed');
      proofs.push({ state: bad.length ? 'FAIL' : 'PASS', words: `${files.join(', ')} (${plural(own.length, 'test')} of npm test, ${own.length - bad.length} passed${bad.length ? `; not passed: ${list(bad.map((t) => `${t.titles.join(' > ')} (${t.status})`), 3)}` : ''})` });
      if (id === 'M12.17') {
        for (const { file, leaf } of EXTRA_TRY_PROOFS) {
          if (!own.some((t) => t.file === file && t.titles.at(-1)?.startsWith(leaf))) {
            proofs.push({ state: 'NOT BUILT', words: `missing test in ${file} beginning "${leaf}"` });
          }
        }
      }
    }
    for (const r of rows) {
      const proof = r.proof && r.proof !== 'none' ? r.proof : null;
      if (!proof) continue;
      const note = r.note ? ` (${r.note})` : '';
      if (r.how === 'command') {
        const c = m.commands[proof];
        if (c?.missing) proofs.push({ state: 'NOT BUILT', words: `the command ${proof}, whose file ${c.missing} is not in the tree${note}` });
        else proofs.push({ state: c && c.code === 0 ? 'PASS' : 'FAIL', words: `${c ? `${c.shown} exit code ${c.code ?? 'none'}` : `the command ${proof}, which this gate did not run`}${note}` });
      } else if (r.how === 'picture') {
        proofs.push(readPicture({ path: proof, asked: squareOf(s.text), picture: m.pictures?.[proof], note: r.note }));
      } else if (r.how === 'line') {
        reads.lines.push(proof);
        const state = m.lines[proof];
        proofs.push({ state: state === 'PASS' ? 'PASS' : state === 'NOT GREEN' || state === 'NOT BUILT' ? state : 'FAIL', words: `the line ${proof} of this gate, which reads ${state ?? 'nothing'}${note}` });
      } else {
        proofs.push({ state: m.exists(proof) ? 'PASS' : 'MISSING', words: `${proof}${m.exists(proof) ? '' : ', which does not exist'}${note}` });
      }
    }
    if (proofs.length === 0) { out.push({ id, state: 'NOT BUILT', text: `not built: ${where}: proof none${row?.owner ? `. Owner: ${row.owner}` : ''}${asks}`, reads }); continue; }
    // A file that does not exist fails its seam; where a seam has several proofs and none of them is in the tree yet, it is not built.
    const nothingYet = proofs.length > 1 && proofs.every((p) => p.state === 'MISSING' || p.state === 'NOT BUILT');
    for (const p of proofs) if (p.state === 'MISSING') p.state = nothingYet ? 'NOT BUILT' : 'FAIL';
    const state = ['FAIL', 'NOT BUILT', 'NOT GREEN'].find((k) => proofs.some((p) => p.state === k)) ?? 'PASS';
    const owner = state === 'NOT BUILT' && row?.owner ? `. Owner: ${row.owner}` : '';
    out.push({ id, state, text: `${state === 'NOT BUILT' ? 'not built: ' : ''}${where}: proof ${proofs.map((p) => p.words).join('; and ')}${owner}${asks}`, reads });
  }
  return out;
}

// ===================================================================================================
// M13: the packs' tests by name, on the showcase build and on the proof build.
// ===================================================================================================

export const PACKS_PROOF_DIST = 'out/work/packs/dist';

/** Check the output summary recorded by tools/packs.mjs, not the files on disk. @param {any} dist */
function hasProofDist(dist) {
  return dist?.path === PACKS_PROOF_DIST &&
    Number.isSafeInteger(dist.files) && dist.files > 0 &&
    Number.isSafeInteger(dist.bytes) && dist.bytes > 0 &&
    typeof dist.sha256 === 'string' && /^[0-9a-f]{64}$/.test(dist.sha256);
}

/** The names of the tests game-plan/PACKS.md, section 12, names: the first cell of each row of its table. */
export function packTests(text, section = 12) {
  const names = [];
  for (const l of sectionLines(text, section)) {
    const m = l.text.match(/^\| `([A-Za-z0-9_]+)` \|/);
    if (m && !names.includes(m[1])) names.push(m[1]);
  }
  return names;
}

/** The test the plan names as the proof that the showcase build holds no purchase code (game-plan/PACKS.md, section 2). */
export function showcasePackTest(text) {
  const m = String(text).match(/The test that proves the showcase build holds no purchase code, `([A-Za-z0-9_]+)`/);
  return m ? m[1] : null;
}

/**
 * M13. PASS only if every test the plan names stands green by its name: the one of the showcase build among
 * the tests of npm test, the others among the tests `npm run packs` ran on the proof build, and that command
 * exits 0 with a nonempty proof build recorded.
 * PICKS (kit/07-QUALITY-BAR.md l.45, row M13: "the tests by name, green, on the showcase build and on the proof
 * build"; game-plan/PACKS.md l.324: "a builder may rename a test and must keep what it proves"): a test is a
 * name's when a title of it holds the plan's name as a whole word, so a renamed test keeps the plan's name
 * beside its own; the test the plan gives to the showcase build is looked for in npm test, every other name in
 * the record of `npm run packs`; no test of any name and no packs command reads NOT BUILT, a part of them FAIL.
 * @param {{
 *   names: string[], showcaseName: string | null, showcase: { file: string, titles: string[], status: string }[],
 *   packs: { built: boolean, shown: string, code: number | null, recordPath: string, record: any } ,
 * }} m
 */
export function readM13(m) {
  if (m.names.length === 0) return { state: 'FAIL', text: 'game-plan/PACKS.md, section 12, names no test' };
  const proofTests = Array.isArray(m.packs.record?.tests) ? m.packs.record.tests : [];
  const faults = [];
  const lacking = [];
  let onShowcase = 0;
  let onProof = 0;
  let any = false;
  for (const name of m.names) {
    const isShowcase = name === m.showcaseName;
    const found = testsNamed(isShowcase ? m.showcase : proofTests, name);
    if (found.length === 0) { lacking.push(name); continue; }
    any = true;
    const bad = found.filter((t) => t.status !== 'passed');
    if (bad.length) faults.push(`${name}: ${bad.length} of its ${plural(found.length, 'test')} not passed (${list([...new Set(bad.map((t) => t.status))])})`);
    else if (isShowcase) onShowcase++;
    else onProof++;
  }
  if (!any && !m.packs.built) {
    return { state: 'NOT BUILT', text: `not built: none of the ${m.names.length} tests game-plan/PACKS.md, section 12, names stands in npm test, and there is no proof build (npm run packs: no pack code under src/ and no test of the packs yet). Owner: the store seams and the packs (K1), with tools for the command` };
  }
  if (m.showcaseName === null) faults.push('game-plan/PACKS.md no longer names the test of the showcase build in its section 2');
  if (m.packs.code !== 0) faults.push(`${m.packs.shown} exit code ${m.packs.code ?? 'none'}`);
  if (m.packs.record === null || m.packs.record === undefined) faults.push(`there is no record ${m.packs.recordPath} of the proof build`);
  else if (m.packs.record.fault) faults.push(`${m.packs.recordPath} cannot be read (${m.packs.record.fault})`);
  else if (!hasProofDist(m.packs.record.dist)) faults.push(`${m.packs.recordPath} lacks a valid output summary for ${PACKS_PROOF_DIST}`);
  if (lacking.length) faults.push(`not built: ${plural(lacking.length, 'name')} with no test: ${list(lacking, 4)}`);
  const text = `${m.names.length} tests named by game-plan/PACKS.md, section 12: on the showcase build (npm test) ${onShowcase} green${m.showcaseName ? ` (${m.showcaseName})` : ''}` +
    `; on the proof build (${m.packs.shown}, exit code ${m.packs.code ?? 'none'}) ${onProof} green of ${m.names.length - (m.showcaseName ? 1 : 0)}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 6)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

// ===================================================================================================
// The blockout proof: the ride of the levels, the walk, a ride a land.
// ===================================================================================================

/** The words of a ride's end: a text as it is, an object by its route. Null when the ride has none. */
function endOf(end) {
  if (end === null || end === undefined || end === '') return null;
  if (typeof end === 'string') return end;
  if (typeof end === 'object' && typeof end.route === 'string') return end.route;
  return JSON.stringify(end);
}

/**
 * The lands of src/data/levels.json by their code, and every level by its id, in the data's order. A level's
 * id is its land's code, a full stop and its number in the land ("LA1.1": src/sim/contract/data.ts, levelId).
 * @param {any} levels @returns {{ lands: string[], levels: string[] }}
 */
export function levelsOfData(levels) {
  const lands = Array.isArray(levels?.lands) ? levels.lands : [];
  return {
    lands: lands.map((/** @type {any} */ l) => String(l.code)),
    levels: lands.flatMap((/** @type {any} */ l) => (Array.isArray(l.levels) ? l.levels : []).map((/** @type {any} */ v) => `${l.code}.${v.level}`)),
  };
}

/** The words of the cells of the committed table of the ride of the levels (bots/out/levels.md), as the riders write them. */
export const LEVELS_TABLE = { level: 'Level', end: 'The end', own: "the level's own", other: 'another end', notBuilt: 'not built' };

/**
 * The committed table's line of each level: the cell `The end` of the row that begins `| <level> |`, in the
 * first table whose header row holds the columns Level and The end. The table is its header and the rows that
 * follow it without a break: the file's other tables (the throws, the caps, the cues) are not read. A level
 * with two rows is given in `twice`.
 * @param {string} text @returns {{ ends: Map<string, string>, twice: string[] } | null} null when no table holds the two columns
 */
export function levelsTable(text) {
  const cellsOf = (l) => l.split('|').slice(1, -1).map((c) => c.trim());
  const lines = String(text).split('\n');
  let at = null;
  let from = -1;
  for (let i = 0; i < lines.length && at === null; i++) {
    if (!lines[i].startsWith('|')) continue;
    const cells = cellsOf(lines[i]);
    const [level, end] = [cells.indexOf(LEVELS_TABLE.level), cells.indexOf(LEVELS_TABLE.end)];
    if (level !== -1 && end !== -1) { at = { level, end }; from = i + 1; }
  }
  if (at === null) return null;
  const ends = new Map();
  const twice = [];
  for (let i = from; i < lines.length && lines[i].startsWith('|'); i++) {
    const cells = cellsOf(lines[i]);
    if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
    const id = cells[at.level];
    if (!id || cells[at.end] === undefined) continue;
    if (ends.has(id)) twice.push(id);
    ends.set(id, cells[at.end]);
  }
  return { ends, twice };
}

/** How a level ended, of three: `own` (the level's own end), `other` (another end, named), `none` (a throw, or no end, or an end with no name). */
const endKind = (cell) => (cell.startsWith(LEVELS_TABLE.own) ? 'own' : cell.startsWith(LEVELS_TABLE.other) ? 'other' : 'none');

/**
 * The blockout proof, (a): every level of the data ridden to its own end by a rider who lives.
 * PICKS (kit/08-BUILD-ORDER.md l.120, "the blockout plays"; the manager's answer of Dec 3, 2026, 1:16 AM MT,
 * BUILD-19, B: "An end is the level's own end, not an early death ... a level that ends another way is named
 * ... one line a level, printed and committed"; the lead's mail of 1:28 AM MT, B: "The gate reads the
 * committed table of `npm run levels`: a level missing, or ended another way without its name, is red"; the
 * riders' mail of 1:46 AM MT for the shapes): the ride is the riders' `node bots/levels.mjs`, which writes
 * out/work/bots/levels.json with `levels`, one line a level, and the table bots/out/levels.md. Red: no such
 * command (NOT BUILT); a level of the data with no line in the committed table or none in the record; a level
 * whose ride threw (`not built` in the table: it reached no end); a level that ended another way with no
 * name; a level the committed table gives another kind of end than this run's record (the table is then not
 * this tree's); a record of another commit; a command that exits other than 0 while its record shows nothing
 * red. A level that ended another way and is named is counted and named and is not red. The riders'
 * command exits 1 on such a level; the gate reads the record, not that exit, where the record explains it.
 * @param {{ built: boolean, command: { shown: string, code: number | null } | null, path: string, record: any, levels: string[], head: string, tablePath: string, table: string | null }} m
 */
export function readLevels(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: the riders have no ride of every level yet (node bots/levels.mjs, which writes ${m.path} and the table ${m.tablePath}). Owner: the riders (H2)` };
  const ran = m.command ? `${m.command.shown} exit code ${m.command.code ?? 'none'}; ` : '';
  if (m.record === null || m.record === undefined) return { state: 'FAIL', text: `${ran}there is no record ${m.path}: no level was ridden` };
  if (m.record.fault) return { state: 'FAIL', text: `${ran}${m.path} cannot be read (${m.record.fault})` };
  const faults = [];
  if (typeof m.record.commit === 'string' && m.head && m.record.commit !== m.head && !m.head.startsWith(m.record.commit) && !m.record.commit.startsWith(m.head)) faults.push(`the record is of commit ${m.record.commit}, not of ${m.head}`);
  const rides = new Map();
  const twice = [];
  for (const r of Array.isArray(m.record.levels) ? m.record.levels : []) {
    if (rides.has(r.level)) twice.push(r.level);
    rides.set(r.level, r);
  }
  const table = m.table === null ? null : levelsTable(m.table);
  if (m.table === null) faults.push(`the table ${m.tablePath} is not committed`);
  else if (table === null) faults.push(`${m.tablePath} holds no table with the columns ${LEVELS_TABLE.level} and ${LEVELS_TABLE.end}`);
  else if (table.twice.length) faults.push(`${plural(table.twice.length, 'level')} stand twice in ${m.tablePath}: ${list(table.twice)}`);
  const own = [];
  const other = [];
  const threw = [];
  const unnamed = [];
  const noEnd = [];
  const lacking = [];
  const noLine = [];
  const differ = [];
  for (const level of m.levels) {
    const r = rides.get(level);
    let kind = null;
    if (!r) lacking.push(level);
    else if ((r.error !== null && r.error !== undefined && r.error !== '') || r.throws > 0) { kind = 'none'; threw.push(`${level} (${String(r.error ?? r.named ?? 'a ride threw').split('\n')[0].slice(0, 80)})`); }
    else if (r.ownEnd === true) {
      kind = 'own';
      // The line is the level's first ride; where another ride of it ended another way the record names it in `others`.
      if (typeof r.others === 'string' && r.others.trim() !== '') other.push(`${level} (${r.others.trim().slice(0, 60)})`);
      else own.push(level);
    }
    // Another end is an end: a level with no end at all (not ridden) is not one, whatever words stand in `named`.
    else if (r.end !== null && r.end !== undefined && typeof r.named === 'string' && r.named.trim() !== '') { kind = 'other'; other.push(`${level} (${r.named.slice(0, 60)})`); }
    else if (r.end === null || r.end === undefined) { kind = 'none'; noEnd.push(`${level}${typeof r.named === 'string' && r.named ? ` (${r.named.slice(0, 60)})` : ''}`); }
    else { kind = 'none'; unnamed.push(`${level} (${endOf(r.end) ?? 'no end'})`); }
    if (table) {
      const cell = table.ends.get(level);
      if (cell === undefined) noLine.push(level);
      else if (kind !== null && endKind(cell) !== kind) differ.push(`${level} (the table: "${cell.slice(0, 50)}"; this run: ${kind === 'own' ? LEVELS_TABLE.own : kind === 'other' ? 'another end, named' : 'no end of its own, or a throw'})`);
    }
  }
  const known = new Set(m.levels);
  const strangers = [...rides.keys()].filter((l) => !known.has(l));
  if (m.levels.length === 0) faults.push('the data names no level');
  if (threw.length) faults.push(`${plural(threw.length, 'level')} not built, the ride throws: ${list(threw, 3)}`);
  if (noEnd.length) faults.push(`${plural(noEnd.length, 'level')} reached no end and threw nothing: ${list(noEnd)}`);
  if (unnamed.length) faults.push(`${plural(unnamed.length, 'level')} ended another way with no name: ${list(unnamed)}`);
  if (lacking.length) faults.push(`${plural(lacking.length, 'level')} of the data not in the record: ${list(lacking)}`);
  if (noLine.length) faults.push(`${plural(noLine.length, 'level')} of the data with no line in ${m.tablePath}: ${list(noLine)}`);
  if (differ.length) faults.push(`${plural(differ.length, 'level')} whose committed line is not this run's: ${list(differ, 3)}`);
  if (twice.length) faults.push(`${plural(twice.length, 'level')} stand twice in the record: ${list(twice)}`);
  if (strangers.length) faults.push(`${plural(strangers.length, 'level')} of the record not in the data: ${list(strangers)}`);
  // The riders' command exits 1 for a named other end too: its exit is a fault only where the record names nothing red.
  if (m.command && m.command.code !== 0 && faults.length === 0 && other.length === 0 && !(Array.isArray(m.record.cuesOutside) && m.record.cuesOutside.length)) faults.push(`${m.command.shown} exit code ${m.command.code ?? 'none'} and the record names no cause`);
  const text = `${ran}${own.length} of the ${m.levels.length} levels of the data ridden to the level's own end in every ride` +
    `; ${other.length} ended another way, named${other.length ? `: ${list(other, 4)}` : ''}; record ${m.path}, committed table ${m.tablePath}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

/**
 * The blockout proof, (a2): the riders' second table, a rider who holds a weapon that lays a status, each
 * such weapon on the levels where each state of an enemy is met.
 * PICKS (kit/08-BUILD-ORDER.md l.120, "the blockout plays"; the lead's ruling passed on by the riders' mails
 * of Dec 4, 2026, 8:59 AM and 1:38 PM MT: "the gate reads it as it reads levels.* (every ride reaches an
 * end, none throws)"; bots/README.md, "The second table", for the shapes): the ride is the riders'
 * `node bots/levels.mjs --holds status`, which writes out/work/bots/held.json with `rides`, one a weapon, a
 * level, a window and a seed, each with `well` (it held its weapon and reached the level's own end), and
 * `notWell`, the rides that are not, each with its `why`. Red: no such command (NOT BUILT); no record; a
 * record of another commit; no ride; a ride that is not well, named with the record's why; a weapon, a level
 * and a window of the record's own lists with no ride; a count that is not the rides'; a record that does not
 * say pass and names no ride; a command that exits other than 0 while the record shows nothing red.
 * The committed table (bots/out/held.md, made by path by the capture) is said as there or not committed and
 * is not red either way, and is not held against this run: no ruling asks it, and the table's shape is the
 * riders' to change. To undo: a fault where `m.table` is null, as readLevels has it.
 * @param {{ built: boolean, command: { shown: string, code: number | null } | null, path: string, record: any, head: string, tablePath: string, table: string | null }} m
 */
export function readHeld(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: the riders have no second table yet (node bots/levels.mjs --holds status, which writes ${m.path} and the table ${m.tablePath}). Owner: the riders (H)` };
  const ran = m.command ? `${m.command.shown} exit code ${m.command.code ?? 'none'}; ` : '';
  if (m.record === null || m.record === undefined) return { state: 'FAIL', text: `${ran}there is no record ${m.path}: no ride was ridden` };
  if (m.record.fault) return { state: 'FAIL', text: `${ran}${m.path} cannot be read (${m.record.fault})` };
  const faults = [];
  if (typeof m.record.commit === 'string' && m.head && m.record.commit !== m.head && !m.head.startsWith(m.record.commit) && !m.record.commit.startsWith(m.head)) faults.push(`the record is of commit ${m.record.commit}, not of ${m.head}`);
  const rides = Array.isArray(m.record.rides) ? m.record.rides : [];
  const names = (key) => (Array.isArray(m.record[key]) ? m.record[key].map(String) : []);
  const weapons = names('weapons');
  const levels = names('levels');
  const windows = names('windows');
  const place = (r) => `${r.weapon} on ${r.level} in ${r.window}`;
  const same = (a, b) => a.weapon === b.weapon && a.level === b.level && a.window === b.window && a.seed === b.seed;
  const listed = Array.isArray(m.record.notWell) ? m.record.notWell : [];
  // Why a ride is not well: the record's own word where its list names the ride, else read of the ride itself.
  const why = (r) => listed.find((n) => same(n, r))?.why ?? (r.thrown ? 'throws' : r.noEnd || r.end === null || r.end === undefined ? 'no end' : `its end: ${r.end}; the record's list does not name the ride`);
  const notWell = rides.filter((r) => r.well !== true).map((r) => `${place(r)}, seed ${r.seed} (${String(why(r)).split('\n')[0].slice(0, 80)})`);
  const ridden = new Set(rides.map(place));
  const lacking = weapons.flatMap((weapon) => levels.flatMap((level) => windows.map((window) => place({ weapon, level, window })))).filter((p) => !ridden.has(p));
  if (rides.length === 0) faults.push('the record holds no ride');
  if (notWell.length) faults.push(`${plural(notWell.length, 'ride')} not well: ${list(notWell, 4)}`);
  if (lacking.length) faults.push(`${lacking.length} ${lacking.length === 1 ? 'weapon and level' : 'weapons and levels'} of the record with no ride: ${list(lacking, 4)}`);
  if (isCount(m.record.ridesCount) && m.record.ridesCount !== rides.length) faults.push(`the record counts ${plural(m.record.ridesCount, 'ride')} and holds ${rides.length}`);
  if (m.record.pass !== true && rides.length > 0 && notWell.length === 0) faults.push('the record does not say pass and names no ride');
  if (m.command && m.command.code !== 0 && faults.length === 0) faults.push(`${m.command.shown} exit code ${m.command.code ?? 'none'} and the record names no cause`);
  const text = `${ran}${rides.length - notWell.length} of the ${rides.length} rides held their weapon and reached the level's own end` +
    ` (${plural(weapons.length, 'weapon')}, ${plural(levels.length, 'level')}, the ${windows.length === 1 ? 'window' : 'windows'} ${windows.join(', ') || 'none'})` +
    `; record ${m.path}; ${m.table === null ? `the table ${m.tablePath} is not committed (said, not red)` : `the committed table ${m.tablePath} is there (not held against this run)`}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

/**
 * Whether a record of the headless browser is of this build: null when it is, else the words why not.
 * The same holding as the play proof's: the sum of dist/ of the fresh build (tools/lib/dist-sum.mjs).
 * @param {any} record @param {{ files: number, bytes: number, sha256: string } | null} fresh @param {string} [freshNote]
 */
export function otherBuild(record, fresh, freshNote = '') {
  if (!fresh) return `there is no fresh build to hold it against${freshNote ? ` (${freshNote})` : ''}, so the record is of no known build`;
  const d = record?.dist;
  if (!d || typeof d.sha256 !== 'string') return 'it does not say the sum of the dist/ it was made on';
  if (d.sha256 !== fresh.sha256 || d.files !== fresh.files || d.bytes !== fresh.bytes) return `it is of another build: its dist is ${d.files} files, ${d.bytes} bytes, sha256 ${d.sha256}; the fresh build is ${fresh.files} files, ${fresh.bytes} bytes, sha256 ${fresh.sha256}`;
  return null;
}

/**
 * The blockout proof, (b), the walk: every composed screen opened in each window of the config in the
 * headless browser, a still of each kept.
 * PICKS (the lead's ruling of Dec 3, 2026, 12:27 AM MT, (2)(b); work/PHASE-2-MAP.md, 4.3, CAPTURE: "written so
 * that a new screen joins by its folder alone"): the composed screens are the folders of src/ui/layouts/; the
 * walk is the capture's `node tools/walk.mjs`, which writes out/work/walk/walk.json with `dist` (the sum of
 * the site it walked) and `stills`, one { screen, window, still } or more a screen and window; no such tool reads
 * NOT BUILT; no record, or a record of another build, reads NOT GREEN with the command (the gate does not
 * open a browser itself); a screen and window with no still, or whose still is gone, reads FAIL.
 * PICK (the same ruling and line of the map; the walk's own record, which counts "moments not composed
 * for it" a window and passes; no file says that every screen is composed for every window): a screen is
 * owed in a window only where its folder holds a layout of that window's family (a file that ends
 * `_<family>.json` or `_<family>_t<pct>.json`, the family as the walk's record names it for the window): the
 * key remap has no phone layout, the app icon and the kit's swatch are the computer's alone. Such a screen
 * and window is said and counted apart, never as a still that lacks. With no family in the record, or no
 * reader of the folders, every screen is owed in every window as before. Easy to undo: `composedFor`.
 * The list (the manager's BUILD-33A of Dec 3, 2026, 1:19 PM MT, point 6 (d): "The eight are a list by name.
 * A ninth pair of screen and window with no layout turns the walk red until it is on the list with its
 * ground; the rule alone excuses nothing"): a screen and window with no layout of the family and no still
 * is not owed only where a row of `notOwed` (tools/walk-not-owed.tsv) names the pair with a ground; any
 * other reads FAIL, named. The rows are said by how long they stand (point 6 (c): the key remap's two
 * "stand until that layout exists, and say so").
 * PICK (BUILD-33A, 6 (c) and (d), which say when a row stands and not what a row past its time does): a row
 * whose pair holds a layout now, or that names no composed screen or no window of the config, excuses
 * nothing and is named in the line as past; it does not turn the line red by itself, so that the hand
 * that composes the layout is not held by this list (the pair is then owed its still as every composed one).
 * Easy to undo: `past`.
 * @param {{ built: boolean, path: string, record: any, command: string, screens: string[], windows: string[], exists: (p: string) => boolean, fresh: any, freshNote?: string, layouts?: (screen: string) => string[], notOwed?: Record<string, string>[], listPath?: string }} m
 */
export function readWalk(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: there is no walk of every composed screen yet (${m.command}, which writes ${m.path}). Owner: the capture (I1)` };
  const run = `Run: ${m.command}`;
  if (m.record === null || m.record === undefined) return { state: 'NOT GREEN', text: `there is no record ${m.path}: the ${plural(m.screens.length, 'composed screen')} were not walked on this build. ${run}` };
  if (m.record.fault) return { state: 'NOT GREEN', text: `${m.path} cannot be read (${m.record.fault}). ${run}` };
  const other = otherBuild(m.record, m.fresh, m.freshNote);
  if (other) return { state: 'NOT GREEN', text: `${m.path}: ${other}. ${run}` };
  // A screen and window may hold more than one still (a moment, a text size): each named still must be
  // there; a still's path is the repo's or stands under the record's folder (the capture's mail of Dec 3,
  // 2026, 1:26 AM MT).
  const dir = m.path.slice(0, m.path.lastIndexOf('/'));
  const there = (still) => m.exists(still) || m.exists(`${dir}/${still}`);
  const have = new Map();
  for (const s of Array.isArray(m.record.stills) ? m.record.stills : []) {
    const key = `${s.screen} ${s.window}`;
    have.set(key, [...(have.get(key) ?? []), s]);
  }
  const lacking = [];
  const gone = [];
  const notComposed = [];
  let kept = 0;
  const unlisted = [];
  const stands = new Map();
  const used = new Set();
  const listPath = m.listPath ?? 'the list of what is not owed';
  const listed = Array.isArray(m.notOwed) ? m.notOwed : [];
  const rows = new Map(listed.filter((r) => r && r.screen && r.window && String(r.ground ?? '').trim() !== '').map((r) => [`${r.screen} ${r.window}`, r]));
  const noGround = listed.filter((r) => r && r.screen && r.window && String(r.ground ?? '').trim() === '').map((r) => `${r.screen} in ${r.window}`);
  const families = new Map((Array.isArray(m.record.windows) ? m.record.windows : []).filter((w) => w && typeof w.family === 'string' && w.family !== '').map((w) => [w.window, w.family]));
  const composedFor = (screen, window) => {
    const family = families.get(window);
    if (!m.layouts || family === undefined) return true;
    return m.layouts(screen).some((f) => f.endsWith(`_${family}.json`) || new RegExp(`_${family.replace(/[^A-Za-z0-9_]/g, '\\$&')}_t\\d+\\.json$`).test(f));
  };
  for (const screen of m.screens) {
    for (const window of m.windows) {
      const of = have.get(`${screen} ${window}`) ?? [];
      if (of.length === 0 && !composedFor(screen, window)) {
        const row = rows.get(`${screen} ${window}`);
        if (row) { notComposed.push(`${screen} in ${window}`); stands.set(row.stands || 'always', [...(stands.get(row.stands || 'always') ?? []), `${screen} in ${window}`]); used.add(row); }
        else unlisted.push(`${screen} in ${window}`);
        continue;
      }
      const bad = of.find((s) => typeof s.still !== 'string' || s.fault);
      if (of.length === 0 || bad) { lacking.push(`${screen} in ${window}${bad?.fault ? ` (${String(bad.fault).slice(0, 60)})` : ''}`); continue; }
      const lost = of.filter((s) => !there(s.still));
      if (lost.length) gone.push(...lost.map((s) => s.still));
      else kept++;
    }
  }
  const faults = [];
  const pairs = (n) => `${n} ${n === 1 ? 'screen and window' : 'screens and windows'}`;
  if (m.record.pass === false) faults.push('the walk\'s own record says it did not pass');
  if (m.record.whole === false) faults.push('the record is of a part of the walk');
  if (m.screens.length === 0) faults.push('src/ui/layouts/ holds no composed screen');
  if (lacking.length) faults.push(`${pairs(lacking.length)} with no still: ${list(lacking, 5)}`);
  if (unlisted.length) faults.push(`${pairs(unlisted.length)} with no layout of the window's family and no row with its ground in ${listPath}: ${list(unlisted, 8)} (the rule alone excuses nothing: a layout in the screen's folder, or a row of the list with its ground, and the manager told)`);
  // A row is past only where the folders and the families were read: with neither, no row is asked at all.
  const past = m.layouts && families.size ? [...rows.values()].filter((r) => !used.has(r)).map((r) => `${r.screen} in ${r.window}`) : [];
  if (gone.length) faults.push(`${plural(gone.length, 'still')} named and gone: ${list(gone, 3)}`);
  const text = `${kept} of ${m.screens.length * m.windows.length - notComposed.length} screens and windows with every still kept: the ${plural(m.screens.length, 'composed screen')} of src/ui/layouts/ in the ${m.windows.length} windows (${m.windows.join(', ')}), on this build` +
    `${notComposed.length ? `; ${notComposed.length} not composed for the window, no layout of its family in the screen's folder, and not owed, each by its row of ${listPath}: ${[...stands].map(([word, names]) => `${word}, ${names.length} (${list(names, 8)})`).join('; ')}` : ''}` +
    `${past.length ? `; ${plural(past.length, 'row')} of the list past and excusing nothing (the pair holds a layout or a still now, or is no composed screen and window of the config): ${list(past, 8)}` : ''}` +
    `${noGround.length ? `; ${plural(noGround.length, 'row')} of the list with no ground, excusing nothing: ${list(noGround, 8)}` : ''}; record ${m.path}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${faults.join('; ')}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

/**
 * The pictures' marks: `npm run marks` (tools/marks.mjs) run by the gate, read by its exit code, its last
 * line and its record.
 * PICKS (the lead's mail of Dec 3, 2026, 2:13 AM MT: marks "stays its own command until the first pack is on
 * main; then a gate line"; the first pack landed with main d8ad8b5b; kit/07 names no such line): its name
 * is MARKS; the gate runs the command itself, since it takes seconds and writes its one record under
 * out/work/; a tree on which no file ships passes with that said (there is nothing to trace yet); any fault
 * of the command, an exit code other than 0, a last line that is not its PASS, or no record fails the line.
 * A fault's owner is the painter of the part the file lies in; a shipped file's is the packs' keeper.
 * @param {{ code: number | null, lastLine: string, path: string, record: any, command: string }} m
 */
export function readMarks(m) {
  const run = `Run: ${m.command}`;
  if (m.record === null || m.record === undefined) return { state: 'FAIL', text: `${m.command} exit code ${m.code ?? 'none'} and wrote no record ${m.path}${m.lastLine ? ` (its last line: ${m.lastLine})` : ''}. ${run}` };
  if (m.record.fault) return { state: 'FAIL', text: `${m.path} cannot be read (${m.record.fault}). ${run}` };
  const pictures = (Array.isArray(m.record.pictures) ? m.record.pictures : []).filter((p) => p && p.there === true);
  const shipped = Array.isArray(m.record.shipped) ? m.record.shipped : [];
  const faults = (Array.isArray(m.record.faults) ? m.record.faults : []).map(String);
  const own = [];
  if (m.code !== 0) own.push(`${m.command} exit code ${m.code ?? 'none'}`);
  if (!/^marks: PASS\b/.test(m.lastLine) && faults.length === 0) own.push(`the last line of ${m.command} does not begin "marks: PASS": ${m.lastLine || 'no line'}`);
  const blocks = pictures.filter((p) => p.block === true);
  const hold = blocks.filter((p) => p.proof && p.proof.assertions === true && p.proof.bound === true && p.proof.signed === true && p.proof.chain === true);
  const traced = shipped.filter((f) => Array.isArray(f.faults) && f.faults.length === 0);
  const text = `${plural(pictures.length, 'picture')} read (${pictures.filter((p) => p.row !== null && p.row !== undefined).length} named by a row of ASSETS.md); ${blocks.length} with a block, ${hold.length} of them whole, of their file and signed under the certificate they carry (no root is held: who holds the certificate is not checked)` +
    `; ${shipped.length === 0 ? 'no file ships yet, so none is traced' : `${traced.length} of ${plural(shipped.length, 'shipped file')} traced to marked originals or to code`}; the refused model: ${m.record.refused?.model ?? 'not named'}; record ${m.path}` +
    `${faults.length + own.length ? `; ${plural(faults.length + own.length, 'fault')}: ${list([...own, ...faults].map((f) => (f.length > 220 ? `${f.slice(0, 220)}...` : f)), 4)}. Owner of a fault: the painter of the part the file lies in, the packs' keeper (Q1) for a file that ships` : ''}`;
  return { state: faults.length + own.length ? 'FAIL' : 'PASS', text };
}

/**
 * The deep rides: the steps of the gate's own after `npm test` (PHASE2.deep of tools/gate.mjs), each a run of
 * vitest on one file with a variable set, which rides what `npm test` no longer rides whole (the lead's orders
 * of Dec 5, 2026, 3:19 AM MT, the sound: "the gate must still ride them", and 4:14 AM MT, the lords: "the
 * gate's deep step runs LORD_RIDE=all beside SOUND_DEEP=1").
 * PICK (the same orders, which name the steps and no line, and no file of the plan names either): they are one
 * line of their own, DEEP, each step read by its exit code and by the report of its tests by name; a step
 * fails on an exit code other than 0, on a failed test, on no report and on a report with no test; a test that
 * did not run is counted and named and fails nothing (the orders do not say that none may be skipped); a step
 * whose file is not in the tree is named with its owner and fails nothing, and the line then reads NOT BUILT,
 * never PASS, as FLOOR does for a land that is not painted yet; a red step reads FAIL whatever the others are.
 * @param {{ steps: { built: boolean, file: string, of: string, owner: string, command: string, code: number | null, seconds?: number | null, report: string, tests: { titles: string[], status: string }[], fault?: string | null }[] }} m
 */
export function readDeep(m) {
  const name = (t) => t.titles.join(' > ');
  const named = (list) => (list.length ? ` (${list.map(name).join('; ')})` : '');
  const read = m.steps.map((s) => {
    if (!s.built) return { built: false, why: null, said: `not built: there is no ${s.file} in this tree (${s.of}). Owner: ${s.owner}` };
    const passed = s.tests.filter((t) => t.status === 'passed');
    const failed = s.tests.filter((t) => t.status === 'failed');
    const notRun = s.tests.filter((t) => t.status !== 'passed' && t.status !== 'failed');
    const said = `${s.command} exit code ${s.code ?? 'none'}${typeof s.seconds === 'number' ? ` (${s.seconds.toFixed(1)} s)` : ''}; ` +
      (s.fault ? `its report ${s.report}: ${s.fault}` : `${s.tests.length} test${s.tests.length === 1 ? '' : 's'} in ${s.report}: ${passed.length} passed, ${failed.length} failed${named(failed)}, ${notRun.length} not run${named(notRun)}`);
    const why = s.code !== 0 ? 'the step did not end with exit code 0' : s.fault ? 'the step left no report of its tests' : failed.length ? 'a test of the step failed' : s.tests.length === 0 ? 'the report names no test' : null;
    return { built: true, why, said: why ? `${why}: ${said}. Run: ${s.command}` : `${s.of}: ${said}` };
  });
  const all = read.map((r) => r.said).join('; ');
  if (read.some((r) => r.why !== null)) return { state: 'FAIL', text: all };
  if (read.some((r) => !r.built)) return { state: 'NOT BUILT', text: all };
  return { state: 'PASS', text: `the deep rides, each a step of its own: ${all}` };
}

/**
 * No program is made inside a ride: the third screens helper's guard, on the built page in a browser, in
 * every judged window (tests/ui/programs-page-check.mjs; the lead's mails of Dec 5, 2026, 1:36 and 1:43 AM
 * MT: "the closing gate carries it as one line ... red closes no phase").
 * PICK (the same mails; no file of the plan names the line): it is read by its exit code and its last line
 * alone, `programs: PASS` or `programs: FAIL`, as the command's head says it ends; it reads NOT BUILT where
 * the command's file is not in the tree; an exit code and a last line that do not agree read FAIL.
 * @param {{ built: boolean, tool: string, command: string, code: number | null, lastLine: string, seconds?: number | null }} m
 */
export function readPrograms(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: there is no ${m.tool} in this tree (the guard of the programs the page asks the card to link inside a ride). Owner: the screens' third helper` };
  const said = `${m.command} exit code ${m.code ?? 'none'}${typeof m.seconds === 'number' ? ` (${m.seconds.toFixed(1)} s)` : ''}; its last line: ${m.lastLine || 'no line'}`;
  const pass = m.code === 0 && m.lastLine === 'programs: PASS';
  if (pass) return { state: 'PASS', text: `no program was made inside a ride, in every judged window, on the built page: ${said}` };
  const why = m.lastLine === 'programs: FAIL' && m.code !== 0 ? 'the guard reads FAIL: its own lines name each program and the step it was made at'
    : m.code === 0 ? 'the exit code is 0 and the last line is not `programs: PASS`' : 'the command did not end with a line of its own';
  return { state: 'FAIL', text: `${why}: ${said}. Run: ${m.command}` };
}

/**
 * The danger marks against their floors: the plan's contrast screen (game-plan/GAME-PLAN-settings.md, `Paint
 * dimensions and checks`), measured by tools/mark-floor.mjs on the pairs of stills of the marks' painter's list.
 * PICKS (R37 of kit/REQUESTS.md, the lead's order of Dec 3, 2026, 4:31 AM MT: "the same measure in Node as a
 * check of npm run marks or of the gate ... on a still of each land's floor as the lands come"; no file names
 * the list or the line): it is a line of the gate of its own, FLOOR, because `npm run marks` reads where a
 * picture comes from and this reads what a mark looks like on the ground; no list reads NOT BUILT; a pair whose
 * stills are not there (git ignores them: they are made in a browser) reads NOT GREEN with the words that make
 * them; a pair measured under the plan's numbers, a land twice or a pair that cannot be read reads FAIL; the
 * lands the plan asks the screen on that the list does not hold yet fail nothing, as the lands come, and the
 * line then reads NOT BUILT for those lands by name, never PASS (the lead's answer of Dec 3, 2026, 4:49 AM
 * MT: "named only, until that land's painted floor is on main; the line then says NOT BUILT for the land by
 * name, never PASS").
 * @param {{ built: boolean, list: string, code: number | null, path: string, record: any, command: string }} m
 */
export function readMarkFloor(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: there is no list ${m.list} of the stills to measure (a land a pair: the still with the marks painted and the same still with no mark). Owner: the marks' painter (Q6)` };
  const run = `Run: ${m.command}`;
  if (m.record === null || m.record === undefined) return { state: 'FAIL', text: `${m.command} exit code ${m.code ?? 'none'} and wrote no record ${m.path}. ${run}` };
  if (m.record.fault) return { state: 'FAIL', text: `${m.path} cannot be read (${m.record.fault}). ${run}` };
  const screens = Array.isArray(m.record.screens) ? m.record.screens : [];
  const faults = (Array.isArray(m.record.faults) ? m.record.faults : []).map(String);
  const measured = screens.filter((s) => s && s.there === true);
  const passed = measured.filter((s) => s.passed === true);
  // A pair is not there when it names its two stills and one of them is not in the tree.
  const absent = screens.filter((s) => s && s.there !== true && typeof s.marked === 'string' && typeof s.bare === 'string' && /\bthere\b/.test(String(s.fault ?? '')));
  const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v.toFixed(2) : 'none');
  const law = m.record.law ?? {};
  // A row that names `over`: its stills with a thing over the mark, counted by the marks' painter's reader.
  const through = (s) => {
    const counts = Array.isArray(s.readThrough) ? s.readThrough : [];
    if (!Array.isArray(s.over) || s.over.length === 0) return '';
    const shares = counts.map((c) => c?.share).filter((v) => typeof v === 'number' && Number.isFinite(v));
    if (shares.length === 0 || shares.length !== s.over.length) return `, its ${plural(s.over.length, 'still')} with a thing over the mark not all counted`;
    return `, read through ${(Math.min(...shares) * 100).toFixed(1)}% of the edge's pairs at the least over ${plural(s.over.length, 'still')}`;
  };
  const said = measured.map((s) => `${s.land} ${num(s.colour)}:1 in colour, ${num(s.grey)}:1 in grey, ${typeof s.paired === 'number' ? (s.paired * 100).toFixed(1) : 'none'}% paired${through(s)} (edge #${s.edge})`);
  const owed = Array.isArray(m.record.owed) && m.record.owed.length ? `; of the plan's lands not in the list yet: ${list(m.record.owed.map(String))}` : '';
  const text = `${plural(screens.length, 'pair')} of ${m.list}, ${measured.length} measured, ${passed.length} passed (the plan's screen, ${m.record.plan ?? 'its line not said'}: the ${law.percentile ?? '?'}th percentile at least ${law.least ?? '?'}:1 in colour and in grey, at least ${typeof law.paired === 'number' ? law.paired * 100 : '?'}% paired within ${law.near ?? '?'} px)` +
    `${said.length ? `: ${list(said, 8)}` : ''}${owed}; record ${m.path}`;
  const own = [];
  if (faults.length === 0 && m.code !== 0) own.push(`${m.command} exit code ${m.code ?? 'none'} with no fault in its record`);
  if (faults.length === 0 && screens.length === 0) own.push('the record holds no pair');
  const all = [...own, ...faults];
  const lands = Array.isArray(m.record.owed) ? m.record.owed.map(String) : [];
  // Every pair of the list passes and a land of the plan's has none: not built for that land by name, never PASS.
  if (all.length === 0) return lands.length ? { state: 'NOT BUILT', text: `not built for ${list(lands)}: the plan asks the screen on ${lands.length === 1 ? 'it' : 'them'} and the list holds no pair of ${lands.length === 1 ? 'its' : 'theirs'} (a land comes into the list when its painted floor is on main); ${text}. Owner: the marks' painter (Q6)` } : { state: 'PASS', text };
  const tail = `; ${plural(all.length, 'fault')}: ${list(all.map((f) => (f.length > 260 ? `${f.slice(0, 260)}...` : f)), 4)}`;
  // Only stills that are not there, and nothing measured failed: the proof was not made on this tree.
  if (own.length === 0 && absent.length === faults.length) return { state: 'NOT GREEN', text: `${text}${tail}. Owner of the stills: the marks' painter (Q6). ${run}` };
  return { state: 'FAIL', text: `${text}${tail}. Owner: the marks' painter (Q6). ${run}` };
}

/**
 * The blockout proof, (b), a ride a land: one whole ride in each land of the data, in the headless browser on
 * the built site, from the save that opens everything.
 * PICKS (the lead's ruling of Dec 3, 2026, 12:27 AM MT, (2)(b): "one whole ride a land from the save that
 * opens everything"; no file names its tool or its record): it is the play proof's `node tools/playproof.mjs
 * --lands`, which writes out/work/playproof/lands.json with `dist` and `lands`, one { land, level, end,
 * passed } a land; no such option reads NOT BUILT; no record or a record of another build reads NOT GREEN
 * with the command; a land of the data with no ride, no end or a ride not passed reads FAIL.
 * @param {{ built: boolean, path: string, record: any, command: string, lands: string[], fresh: any, freshNote?: string }} m
 */
export function readLands(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: there is no ride a land from the save that opens everything yet (${m.command}, which writes ${m.path}). Owner: not named by a file; the capture's play proof with the saves (V1) is the gate's reading` };
  const run = `Run: ${m.command}`;
  if (m.record === null || m.record === undefined) return { state: 'NOT GREEN', text: `there is no record ${m.path}: no land was ridden on this build. ${run}` };
  if (m.record.fault) return { state: 'NOT GREEN', text: `${m.path} cannot be read (${m.record.fault}). ${run}` };
  const other = otherBuild(m.record, m.fresh, m.freshNote);
  if (other) return { state: 'NOT GREEN', text: `${m.path}: ${other}. ${run}` };
  const rides = new Map((Array.isArray(m.record.lands) ? m.record.lands : []).map((r) => [String(r.land), r]));
  const faults = [];
  const said = [];
  for (const land of m.lands) {
    const r = rides.get(land);
    if (!r) { faults.push(`${land}: no ride`); continue; }
    const end = endOf(r.end);
    if (r.passed !== true || end === null) faults.push(`${land}: ${end === null ? 'no end' : `not passed (${end})`}${r.fault ? ` (${String(r.fault).slice(0, 60)})` : ''}`);
    else said.push(`${land} ${r.level ?? ''} ${end}`.replace(/\s+/g, ' '));
  }
  if (m.lands.length === 0) faults.push('the data names no land');
  const text = `${said.length} of the ${plural(m.lands.length, 'land')} of the data ridden whole on this build${said.length ? ` (${said.join('; ')})` : ''}; record ${m.path}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

// ===================================================================================================
// The judged list present.
// ===================================================================================================

/** The body of a `## ` section of kit/PROGRESS.md, trimmed. Null when the heading is not there. */
export function progressSection(text, heading) {
  const lines = String(text).split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start === -1) return null;
  const out = [];
  for (let i = start + 1; i < lines.length && !/^## /.test(lines[i]); i++) out.push(lines[i]);
  return out.join('\n').trim();
}

/**
 * How a view of the judged list stands in the config: of a ride or of a screen, set, set in part, or not set.
 * A view of a ride is set by a whole seed, a level of the data, a second of zero or more and a window of the
 * config; a view with no seed that holds a window of the config, a screen and a moment is set too, a view of a
 * screen with no ride (the lead's rule of Dec 4, 2026, 3:27 PM and 3:33 PM MT, (c)).
 * PICK (the same rule, which says when a view is set and when it is not, and nothing of one between): a view
 * that names a seed or a screen and lacks another of its words is set in part, `part: true`, and the reader
 * holds it a fault at every gate, so that a level misspelled does not turn a set view into one not due yet.
 * To undo: read `part` as not set.
 * @param {any} v the view @param {{ windows: string[], levels: string[] | null }} m `levels` null: not held against the data
 * @returns {{ kind: 'ride' | 'screen' | null, set: boolean, part: boolean, lacks: string[] }}
 */
export function viewStands(v, m) {
  if (v === null || typeof v !== 'object') return { kind: null, set: false, part: false, lacks: ['the view'] };
  const has = (x) => x !== null && x !== undefined;
  const windowLacks = typeof v.window !== 'string' || !m.windows.includes(v.window);
  if (!has(v.seed) && has(v.screen)) {
    const lacks = [];
    if (typeof v.screen !== 'string' || v.screen === '') lacks.push('screen');
    if (typeof v.moment !== 'string' || v.moment === '') lacks.push('moment');
    if (windowLacks) lacks.push('window');
    return { kind: 'screen', set: lacks.length === 0, part: lacks.length > 0, lacks };
  }
  const lacks = [];
  if (!Number.isInteger(v.seed)) lacks.push('seed');
  if (typeof v.level !== 'string' || (m.levels !== null && !m.levels.includes(v.level))) lacks.push('level');
  if (typeof v.second !== 'number' || !(v.second >= 0)) lacks.push('second');
  if (windowLacks) lacks.push('window');
  return { kind: has(v.seed) ? 'ride' : null, set: lacks.length === 0, part: lacks.length > 0 && has(v.seed), lacks };
}

/**
 * The views of a screen that are set, in the config's order, for the gate to open each on the built page.
 * @param {{ units: Record<string, any>, film: string, windows: string[] }} m
 * @returns {{ unit: string, view: string, screen: string, moment: string }[]}
 */
export function screenViews(m) {
  const out = [];
  for (const [unit, u] of Object.entries(m.units)) {
    if (unit === m.film || u?.views === null || typeof u?.views !== 'object') continue;
    for (const [view, v] of Object.entries(u.views)) {
      const stands = viewStands(v, { windows: m.windows, levels: null });
      if (stands.kind === 'screen' && stands.set) out.push({ unit, view, screen: v.screen, moment: v.moment });
    }
  }
  return out;
}

/**
 * The names the judged list gives its rows: a row is a line of a table, or an item of a list, that begins with
 * `unit.view`, in code marks or bare.
 * PICK (the lead's mail of Dec 4, 2026, 3:27 PM MT: "each row beginning with unit.view, so that (a) can be read
 * by name"; 3:33 PM: "70 rows, each beginning unit.view in code marks"): a name in the words of a row or of a
 * paragraph names no view. To undo: search the whole section for the name.
 */
const JUDGED_ROW = /^\s*(?:\|\s*|[-*]\s+|\d+\.\s+)`?([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)`?(?=\s|\||$)/;
export function judgedNames(section) {
  return String(section ?? '').split('\n').map((l) => JUDGED_ROW.exec(l)?.[1]).filter((n) => typeof n === 'string');
}

/** Why a view of a screen is not proved by the run of the views tool for it, or null when it is. */
function screenFault(view, v, proof, head) {
  if (!proof) return 'not opened: no run of the views tool for it';
  if (proof.command.code !== 0) return `${proof.command.shown} exit code ${proof.command.code ?? 'none'}`;
  const rec = proof.record;
  if (rec === null || rec === undefined) return `no record ${proof.path}`;
  if (rec.fault) return `${proof.path} cannot be read (${rec.fault})`;
  if (typeof rec.commit === 'string' && head && rec.commit !== head) return `the record is of commit ${rec.commit}`;
  if (rec.pass !== true) return 'the record does not say pass';
  const found = (Array.isArray(rec.views) ? rec.views : []).find((x) => x?.name === view);
  if (!found) return `the record holds no view ${view}`;
  if (found.fault) return String(found.fault).split('\n')[0].slice(0, 160);
  if (found.screen?.id !== v.screen || found.screen?.moment !== v.moment) return `"${found.screen?.id}/${found.screen?.moment}" stood, not ${v.screen}/${v.moment}`;
  return null;
}

/**
 * The judged list present, for the gate of phase N (the lead's rule of Dec 4, 2026, 3:27 PM and 3:33 PM MT,
 * Decision 266 of kit/PROGRESS.md, which changes the lead's own Decision 125; kit/08-BUILD-ORDER.md l.120,
 * "judged list written"; kit/07-QUALITY-BAR.md l.97, "The Builder sets the seed, the level, the second and the
 * window of every view in the phase that first builds the unit"):
 *  (a) WRITTEN: `## Judged list` of kit/PROGRESS.md does not read none and names every view of every unit other
 *      than the film as `unit.view`; a name missing is a fault, and so is a name that is no view of the config.
 *  (b) DUE: every view of a unit whose `builtInPhase` is N or less is set and proved.
 *  (c) SET EARLY IS HELD ALL THE SAME: a view that is set, of whatever phase, has its proof. A view of a ride:
 *      its replay (its own field `replay`, else the committed replay of its seed and its level) among the
 *      committed replays (committedReplays of tools/lib/replay-run.mjs: replays/ and judged/) and passing M4.
 *      A view of a screen: `node tools/views.mjs <unit> --only <view>` on the built page exits 0 and its record
 *      says pass with the same screen and moment (the capture's line, as the lead took it at 3:33 PM).
 *  (d) NOT DUE YET: a view of a later phase that is not set is no fault; it is printed with the phase that sets
 *      it and what it waits on (its `waitsOn`).
 * PICKS (the rule names no shape for these): the film's unit is the one with the id `film`; nothing written and
 * no view set reads NOT BUILT, a part FAIL; a unit that names no `builtInPhase` is a fault and its views are
 * read as due; the record of a view of a screen is of this commit; the line counts the views not due by their
 * phase and names the first of each, and every one of them, a view a line, is `notDue` for the gate's log.
 * @param {{
 *   progress: string, units: Record<string, any>, film: string, windows: string[], levels: string[], phase: number, head?: string,
 *   replays: { file: string, seed: number, level: string }[], passes: Map<string, boolean> | null,
 *   screens?: Record<string, { command: { shown: string, code: number | null }, path: string, record: any } | null>,
 * }} m
 */
export function readJudged(m) {
  const body = progressSection(m.progress, 'Judged list');
  const written = body !== null && body !== '' && !/^none\b/i.test(body);
  const faults = [];
  if (body === null) faults.push('kit/PROGRESS.md has no section "## Judged list"');
  else if (!written) faults.push('kit/PROGRESS.md, Judged list, reads none');
  const units = Object.keys(m.units).filter((id) => id !== m.film);
  const committed = new Set(m.replays.map((r) => r.file));
  const all = [];
  const count = { views: 0, set: 0, ride: 0, screen: 0, proved: 0, due: 0, dueSet: 0, dueProved: 0 };
  const dueNotSet = [];
  const inPart = [];
  const noProof = [];
  const notDue = [];
  for (const id of units) {
    const vs = m.units[id]?.views;
    if (vs === null || typeof vs !== 'object') { faults.push(`${id} has no views`); continue; }
    const built = m.units[id].builtInPhase;
    if (!isCount(built)) faults.push(`${id} names no builtInPhase: its views are read as due`);
    const due = !isCount(built) || built <= m.phase;
    for (const [name, v] of Object.entries(vs)) {
      const full = `${id}.${name}`;
      all.push(full);
      count.views++;
      if (due) count.due++;
      const stands = viewStands(v, { windows: m.windows, levels: m.levels });
      if (!stands.set) {
        // The brackets say what the view lacks, by that word (Dec 7, 2026: "(level, second)" was read as what it holds).
        if (stands.part) inPart.push(`${full} (lacks ${stands.lacks.join(', ')})`);
        else if (due) dueNotSet.push(`${full} (${stands.lacks.filter((w) => w !== 'window').join(', ') || stands.lacks.join(', ')})`);
        else notDue.push({ name: full, phase: built, waitsOn: typeof v?.waitsOn === 'string' && v.waitsOn !== '' ? v.waitsOn : null });
        continue;
      }
      count.set++;
      count[stands.kind]++;
      if (due) count.dueSet++;
      let fault = null;
      if (stands.kind === 'screen') fault = screenFault(name, v, m.screens?.[full] ?? null, m.head);
      else {
        const file = typeof v.replay === 'string' && v.replay !== '' ? v.replay : m.replays.find((r) => r.seed === v.seed && r.level === v.level)?.file ?? null;
        if (file === null) fault = `no committed replay of seed ${v.seed} and level ${v.level}`;
        else if (!committed.has(file)) fault = `${file} is not among the committed replays: replays/ and, for a judged view, judged/`;
        else if (!m.passes || m.passes.get(file) !== true) fault = `${file} does not pass M4`;
      }
      if (fault !== null) { noProof.push(`${full} (${fault})`); continue; }
      count.proved++;
      if (due) count.dueProved++;
    }
  }
  // (a) The names of the list against the views of the config.
  const named = written ? new Set(judgedNames(body)) : new Set();
  const everyView = new Set([...all, ...Object.entries(m.units).flatMap(([id, u]) => Object.keys(u?.views ?? {}).map((n) => `${id}.${n}`))]);
  const missing = all.filter((n) => !named.has(n));
  const over = [...named].filter((n) => !everyView.has(n));
  if (written && missing.length) faults.push(`${plural(missing.length, 'view')} the list does not name: ${list(missing, 4)}`);
  if (over.length) faults.push(`${plural(over.length, 'name')} of the list that ${over.length === 1 ? 'is no view' : 'are no views'} of the config: ${list(over, 4)}`);
  if (dueNotSet.length) faults.push(`${plural(dueNotSet.length, 'view')} due at this gate and not set: ${list(dueNotSet, 4)}`);
  if (inPart.length) faults.push(`${plural(inPart.length, 'view')} set in part: ${list(inPart, 4)}`);
  if (noProof.length) faults.push(`${plural(noProof.length, 'view')} set without their proof: ${list(noProof, 3)}`);
  // (d) The views not due yet, by the phase that sets them.
  const phases = [...new Set(notDue.map((n) => n.phase))].sort((x, y) => x - y);
  const waiting = phases.map((p) => {
    const of = notDue.filter((n) => n.phase === p);
    return `Phase ${p}: ${of.length} (${of[0].name} waits on: ${of[0].waitsOn ?? 'nothing named'}${of.length > 1 ? `, and ${of.length - 1} more` : ''})`;
  });
  const text = `kit/PROGRESS.md, Judged list: ${written ? `written, ${all.length - missing.length} of the ${plural(all.length, 'view')} named` : 'none'}` +
    `; config/showcase.json: ${plural(count.views, 'view')} of the ${plural(units.length, 'unit')} other than the film, ${count.set} set (${count.ride} of a ride, ${count.screen} of a screen), ${count.proved} with their proof` +
    ` (a ride's: a committed replay that passes M4; a screen's: the views tool draws it on the built page)` +
    `; due at this gate (the units built in phase ${m.phase} or before): ${plural(count.due, 'view')}, ${count.dueSet} set, ${count.dueProved} proved` +
    `${notDue.length ? `; ${plural(notDue.length, 'view')} not set and not due yet: ${waiting.join('; ')}` : ''}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : ''}`;
  if (!written && count.set === 0) return { state: 'NOT BUILT', text: `not built: ${text}. Owner: the lead (the list), the builders of each unit (the views), the riders and the capture (the proofs)`, notDue };
  return { state: faults.length ? 'FAIL' : 'PASS', text, notDue };
}

// ===================================================================================================
// M15: the search for a key or a password in one tracked text.
// ===================================================================================================

/** The kind of the last pattern: a name that reads as a secret's, set to a quoted value. */
export const KEY_SET_TO_VALUE = 'a password, secret, token or key set to a value';

/**
 * The kinds of secret the gate searches a tracked text for, each with its pattern. Each pattern is written so
 * that its own source text does not match it. The last one keeps the quoted value as its group 1.
 */
export const KEY_PATTERNS = [
  ['a private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['a GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
  ['an API key of the sk- kind', /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{32,}\b/],
  ['an AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
  ['a Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ['a Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
  ['a Perplexity API key', /\bpplx-[A-Za-z0-9]{40,}\b/],
  ['an address with a password in it', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]{3,}@[A-Za-z0-9.-]+/],
  [KEY_SET_TO_VALUE, /\b(?:pass(?:word|wd)?|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)["']?\s*[:=]\s*["']([A-Za-z0-9+/_\-.=]{12,})["']/i],
];

/**
 * The first secret of each kind in one text: its kind and its line.
 *
 * PICK (kit/07-QUALITY-BAR.md l.47, M15: "No key or password is tracked"; the line does not say what reads as
 * one). The search stays as wide as it was: a name that reads as a secret's (pass, secret, token, a key) set
 * to a quoted value of twelve letters or more. A hit of that last kind is dropped only where the quoted value
 * is a name of the data (a key of src/data/settings.json, given here as `names`): the name of a setting is
 * public and is no secret, and the search goes on past it to the next. MEASURED on main 20f1bbd5, Dec 4, 2026:
 * the constant PASS of the boss's file src/sim/boss/marksman-la7.ts, set to the data's name
 * courtier.arch_pass_s, read as a password and M15 was red by it. The other way, a bare `pass` no longer read
 * as a secret's name, narrows the search and is not taken.
 * @param {string} text
 * @param {Set<string> | null} [names] the names of the data's settings
 * @returns {{ what: string, line: number }[]}
 */
export function keysIn(text, names = null) {
  const hits = [];
  const lineOf = (index) => text.slice(0, index).split('\n').length;
  for (const [what, re] of KEY_PATTERNS) {
    if (what !== KEY_SET_TO_VALUE) {
      const m = re.exec(text);
      if (m) hits.push({ what, line: lineOf(m.index) });
      continue;
    }
    for (const m of text.matchAll(new RegExp(re.source, `${re.flags.replace('g', '')}g`))) {
      if (names && names.has(m[1])) continue;
      hits.push({ what, line: lineOf(m.index) });
      break;
    }
  }
  return hits;
}

// ===================================================================================================
// The last line.
// ===================================================================================================

/**
 * The last line of the Phase 2 gate and its exit code: 0 only when no line is red. PASS and NOT DUE are not
 * red; FAIL, NOT BUILT, NOT GREEN, NOT CHECKED and NOT MEASURED ON THIS HOST are, and each kind is listed by name.
 * @param {{ id: string, state: string }[]} lines @param {{ checks: string, rest: string }} words
 */
export function summary2(lines, words) {
  const ids = (state) => lines.filter((l) => l.state === state).map((l) => l.id);
  const failed = ids('FAIL');
  const notBuilt = ids('NOT BUILT');
  const notGreen = [...ids('NOT GREEN'), ...ids('NOT CHECKED')];
  const notDue = ids('NOT DUE');
  // Not run on this main (PLAY, whose proof another makes): red, and named apart.
  const notRun = ids('NOT RUN');
  // A line this host could not measure truthfully (tools/lib/gate-host.mjs, the lead's ruling of Dec 6, 2026,
  // 3:48 AM MT): red, and named apart.
  const unfit = ids(NOT_MEASURED);
  const red = failed.length + notBuilt.length + notGreen.length + notRun.length + unfit.length;
  const line = `gate: phase 2, ${words.checks}: ${failed.length ? 'FAIL' : notBuilt.length ? 'NOT BUILT' : notGreen.length || notRun.length || unfit.length ? 'NOT GREEN' : 'PASS'}` +
    ` (${red} red of ${lines.length} lines)` +
    `; fail: ${failed.join(', ') || 'none'}; not built: ${notBuilt.join(', ') || 'none'}; not green: ${notGreen.join(', ') || 'none'}${unfit.length ? `; not measured on this host: ${unfit.join(', ')}` : ''}${notRun.length ? `; not run: ${notRun.join(', ')}` : ''}` +
    `; pass: ${ids('PASS').join(', ') || 'none'}${notDue.length ? `; not due: ${notDue.join(', ')}` : ''}; ${words.rest}`;
  return { line, code: red ? 1 : 0 };
}
