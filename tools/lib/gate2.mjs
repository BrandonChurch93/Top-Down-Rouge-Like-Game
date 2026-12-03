// The Phase 2 gate's own readers (npm run gate -- --phase 2; kit/08-BUILD-ORDER.md l.120; the lead's ruling
// of Dec 3, 2026, 12:27 AM MT). Pure: each takes what was run or read and gives { state, text }. The run is
// in tools/gate.mjs; what each line reads, and from whom, is written out in tools/GATE-2.md.
//
// A line reads PASS, FAIL, NOT GREEN (the proof is built and was not made on this build: run the command),
// NOT BUILT (the proof does not exist yet: red, never skipped) or NOT DUE (a later phase owns it: not red).
//
// No number of the game is typed here: the caps, the levels, the cues, the seams, the names of the packs'
// tests and the units are read from src/data/, game-plan/ and config/showcase.json by the run.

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

/** The lines a measure's tests printed for the gate: every line of the output that begins with the id and a colon. */
export function printedBy(output, id) {
  const seen = new Set();
  for (const line of String(output ?? '').split('\n')) {
    const l = line.trimEnd();
    if (l.startsWith(`${id}: `)) seen.add(l);
  }
  return [...seen];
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
 * today: the mapper's mail of Dec 3, 2026, 12:46 AM MT), no id twice, every state one the phase allows, and the record of the check gives the data's count by
 * kind equal to the register's as the gate counts it, with nothing missing and nothing extra.
 * PICKS (kit/07-QUALITY-BAR.md l.34, row M2: "the register's count beside the data's count, equal";
 * kit/05-ARCHITECTURE.md l.106; kit/08-BUILD-ORDER.md l.109, "At this gate every part is `stand-in`"): the
 * data's count by kind is taken from the record the parts' own check writes (what counts as a part is the
 * register's maker's to say, from src/data/ and research/round7/compose/STAND-INS.md), and the register's
 * count is counted here; no register and no check command reads NOT BUILT.
 * @param {{ built: boolean, command: { shown: string, code: number | null } | null, path: string, register: any, recordPath: string, record: any, allowed: string[] }} m
 */
export function readM2(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: there is no ${m.path} and no command that makes and checks it (npm run parts). Owner: the parts register (R1)` };
  const parts = partsOf(m.register);
  const faults = [];
  if (m.command && m.command.code !== 0) faults.push(`${m.command.shown} exit code ${m.command.code ?? 'none'}`);
  if (parts === null) {
    return { state: 'FAIL', text: `${m.path} ${m.register === null || m.register === undefined ? 'does not exist' : m.register.fault ? `cannot be read (${m.register.fault})` : 'holds no list of parts'}${faults.length ? `; ${faults.join('; ')}` : ''}` };
  }
  const byKind = new Map();
  const ids = new Set();
  let twice = 0;
  const lacking = [];
  const otherState = [];
  for (const p of parts) {
    const lacks = ['id', 'kind', 'unit', 'state'].filter((k) => typeof p?.[k] !== 'string' || p[k] === '');
    // A part that names a file carries the file's hash; a part with no file carries the field, empty.
    const names = typeof p?.file === 'string' && p.file !== '';
    if (!p || !('hash' in p) || (names ? typeof p.hash !== 'string' || p.hash === '' : p.hash !== null && typeof p.hash !== 'string')) lacks.push('hash');
    if (lacks.length) { lacking.push(`${p?.id ?? 'a part with no id'} (${lacks.join(', ')})`); continue; }
    if (ids.has(p.id)) twice++;
    ids.add(p.id);
    byKind.set(p.kind, (byKind.get(p.kind) ?? 0) + 1);
    if (!m.allowed.includes(p.state)) otherState.push(`${p.id} (${p.state})`);
  }
  if (parts.length === 0) faults.push('the register holds no part');
  if (lacking.length) faults.push(`${plural(lacking.length, 'part')} without one of id, kind, unit, state, hash: ${list(lacking, 4)}`);
  if (twice) faults.push(`${plural(twice, 'id')} stand twice`);
  if (otherState.length) faults.push(`${plural(otherState.length, 'part')} not ${m.allowed.join(' or ')}: ${list(otherState, 4)}`);
  const data = m.record?.data;
  let beside = 'the data\'s count is not said';
  if (m.record === null || m.record === undefined) faults.push(`there is no record ${m.recordPath} of the check`);
  else if (m.record.fault) faults.push(`${m.recordPath} cannot be read (${m.record.fault})`);
  else if (!data || !isCount(data.total) || data.byKind === null || typeof data.byKind !== 'object') faults.push(`${m.recordPath} does not give the data's count (data.total, data.byKind)`);
  else {
    const kinds = [...new Set([...byKind.keys(), ...Object.keys(data.byKind)])].sort();
    const differ = kinds.filter((k) => (byKind.get(k) ?? 0) !== (data.byKind[k] ?? 0));
    beside = `the data's ${data.total} (by kind, register beside data: ${kinds.map((k) => `${k} ${byKind.get(k) ?? 0}/${data.byKind[k] ?? 0}`).join(', ')})`;
    if (data.total !== parts.length) faults.push(`the register's count ${parts.length} is not the data's ${data.total}`);
    if (differ.length) faults.push(`the counts differ in ${plural(differ.length, 'kind')}: ${list(differ)}`);
    const lists = { missing: 'named by the data and missing in the register', extra: 'in the register and not named by the data', gone: 'removed from the register (nothing is removed from it: kit/05-ARCHITECTURE.md l.106)', badState: 'with a state that is none of the three' };
    for (const key of Object.keys(lists)) {
      const v = m.record[key];
      if (Array.isArray(v) && v.length) faults.push(`${v.length} ${lists[key]}: ${list(v.map(String), 4)}`);
    }
  }
  const text = `${m.command ? `${m.command.shown} exit code ${m.command.code ?? 'none'}; ` : ''}${m.path}: ${plural(parts.length, 'part')} beside ${beside}` +
    `; states: ${otherState.length ? `${otherState.length} not ${m.allowed.join(' or ')}` : `every part ${m.allowed.join(' or ')}`}` +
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
  for (const c of Array.isArray(record?.caps) ? record.caps : []) out.push({ row: c?.row, kind: c?.kind, highest: c?.highest, cap: c?.cap, level: c?.level ?? null, from });
  return out;
}

/**
 * M6 at Phase 2: the test scene as before, and for each row and each kind of cap the highest count of
 * enemies alive that the riders saw, beside the cap.
 * PICKS (kit/07-QUALITY-BAR.md l.38, row M6, "the highest count seen in each window beside its cap"; the lead's
 * ruling of Dec 3, 2026, 12:27 AM MT, M6: "for the rows computer, ipad and phone, ordinary and event"): the
 * counts are read from the field `caps` of the riders' records of this run (the run of M5 and the probe);
 * the cap a record names must be the data's setting of that name; a row and kind no record measured reads
 * NOT BUILT while no record carries the field at all, and FAIL once one does.
 * @param {{ scene: { ok: boolean, text: string }, caps: Record<string, Record<string, number | null>>, seen: { row: string, kind: string, highest: number | null, cap: number, level: string | null, from: string }[] }} m
 */
export function readM6(m) {
  const faults = [];
  const parts = [];
  const unmeasured = [];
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
      if (top.highest > cap) faults.push(`${row} ${kind}: ${top.highest} alive passes ${name} ${cap}${top.level ? ` (level ${top.level})` : ''}`);
      parts.push(`${row} ${kind} ${top.highest} of ${cap}${top.level ? ` (${top.level})` : ''}`);
    }
  }
  const text = `${m.scene.text}; the riders, highest count of enemies alive beside the cap of the row: ${parts.length ? parts.join('; ') : 'none measured'}` +
    `${unmeasured.length ? `; not measured: ${unmeasured.join(', ')}` : ''}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 8)}` : ''}`;
  if (faults.length) return { state: 'FAIL', text };
  if (unmeasured.length) {
    return m.seen.length === 0
      ? { state: 'NOT BUILT', text: `not built: no record of the riders carries the counts by row (the field \`caps\`); ${text}. Owner: the riders (H2)` }
      : { state: 'FAIL', text };
  }
  return { state: 'PASS', text };
}

// ===================================================================================================
// M10: the cues fired across the probe's rides.
// ===================================================================================================

/**
 * M10 at Phase 2: the code fires. Every cue of the list fired at least once across the probe's rides or is
 * named as not reached (in the log); no cue fired that the list does not name.
 * PICKS (kit/07-QUALITY-BAR.md l.42, row M10; kit/08-BUILD-ORDER.md l.117, "Sound never holds a gate", read by
 * the lead on Dec 3, 2026, 12:27 AM MT as: by a missing FILE): the list is the cue ids of src/data/sound.json;
 * the counts are the field `cues` of the probe's record, an id to its count; a record without the field reads
 * NOT BUILT; a run in which no cue of the list fired reads FAIL (then the code does not fire); a cue not
 * reached is named and fails nothing.
 * @param {{ list: string[], fired: Record<string, number> | null, from: string, rides: number | null }} m
 */
export function readM10(m) {
  if (m.fired === null || m.fired === undefined || typeof m.fired !== 'object') {
    return { state: 'NOT BUILT', text: `not built: ${m.from} gives no count of the cues fired (the field \`cues\`). Owners: the sound events (S1) for the map from the rules' and the screens' events to the cues, the riders (H2) for the count across the probe`, notReached: [], notNamed: [] };
  }
  const named = new Set(m.list);
  const firedIds = Object.keys(m.fired).filter((id) => m.fired[id] > 0);
  const notNamed = firedIds.filter((id) => !named.has(id)).sort();
  const reached = m.list.filter((id) => m.fired[id] > 0);
  const notReached = m.list.filter((id) => !(m.fired[id] > 0));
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

/** The rows of the seams' ledger (tools/store-seams.tsv): tab-separated, a header line, `#` lines are words. */
export function seamsLedger(tsv) {
  const lines = String(tsv).split('\n').filter((l) => l.trim() !== '' && !l.startsWith('#'));
  if (lines.length === 0) return [];
  const head = lines[0].split('\t').map((c) => c.trim());
  return lines.slice(1).map((l) => Object.fromEntries(l.split('\t').map((c, i) => [head[i] ?? `col${i}`, c.trim()])));
}

/**
 * M12: one line a seam, with its proof's path or `none`.
 * PICKS (kit/07-QUALITY-BAR.md l.44, row M12: "one line for each line of the list, with its proof's path";
 * game-plan/STORES.md l.164: "The build chat ticks a line only when its proof exists"; the kit names no place
 * where a seam's proof is written down): a seam's proof is, first, the tests of npm test whose title begins
 * with its id ("M12.3: ..."), all passed; else the row of its number in the ledger tools/store-seams.tsv,
 * which names a file that must exist (how `file`), a command of the gate that must exit 0 (how `command`) or
 * another line of this gate whose state it takes (how `line`); else `none`, which reads NOT BUILT. A row
 * whose `opens` is not how the plan's line opens reads FAIL (the plan's list moved under the ledger). A seam
 * the ledger gives to a later phase reads NOT DUE.
 * @param {{
 *   seams: { n: number, line: number, opens: string, provedBy: string | null }[], ledger: Record<string, string>[], file: string,
 *   tests: { file: string, titles: string[], status: string }[], exists: (path: string) => boolean,
 *   commands: Record<string, { shown: string, code: number | null }>, lines: Record<string, string>, phase: number,
 * }} m
 * @returns {{ id: string, state: string, text: string }[]}
 */
export function readM12(m) {
  if (m.seams.length === 0) return [{ id: 'M12', state: 'FAIL', text: `${m.file} holds no list of seams in its section 4` }];
  const out = [];
  for (const s of m.seams) {
    const id = `M12.${s.n}`;
    const row = m.ledger.find((r) => Number(r.n) === s.n);
    const where = `seam ${s.n} (${m.file} l.${s.line}: "${s.opens}")`;
    const asks = s.provedBy ? `; the plan asks: ${s.provedBy}` : '';
    if (row && row.opens && !s.opens.startsWith(row.opens)) {
      out.push({ id, state: 'FAIL', text: `${where}: the ledger's row ${s.n} opens "${row.opens}": the plan's list moved under the ledger` });
      continue;
    }
    const due = row && /^\d+$/.test(row.due ?? '') ? Number(row.due) : m.phase;
    if (due > m.phase) { out.push({ id, state: 'NOT DUE', text: `${where}: proof none yet; it is Phase ${due}'s${asks}` }); continue; }
    const own = testsOfMeasure(m.tests, id);
    if (own.length) {
      const files = [...new Set(own.map((t) => t.file))].sort();
      const bad = own.filter((t) => t.status !== 'passed');
      out.push({ id, state: bad.length ? 'FAIL' : 'PASS', text: `${where}: proof ${files.join(', ')} (${plural(own.length, 'test')} of npm test, ${own.length - bad.length} passed${bad.length ? `; not passed: ${list(bad.map((t) => `${t.titles.join(' > ')} (${t.status})`), 3)}` : ''})${asks}` });
      continue;
    }
    const proof = row?.proof && row.proof !== 'none' ? row.proof : null;
    if (!proof) { out.push({ id, state: 'NOT BUILT', text: `not built: ${where}: proof none${row?.owner ? `. Owner: ${row.owner}` : ''}${asks}` }); continue; }
    const note = row.note ? ` (${row.note})` : '';
    if (row.how === 'command') {
      const c = m.commands[proof];
      out.push({ id, state: c && c.code === 0 ? 'PASS' : 'FAIL', text: `${where}: proof ${c ? `${c.shown} exit code ${c.code ?? 'none'}` : `the command ${proof}, which this gate did not run`}${note}${asks}` });
    } else if (row.how === 'line') {
      const state = m.lines[proof];
      out.push({ id, state: state === 'PASS' ? 'PASS' : state === 'NOT GREEN' || state === 'NOT BUILT' ? state : 'FAIL', text: `${state === 'NOT BUILT' ? 'not built: ' : ''}${where}: proof the line ${proof} of this gate, which reads ${state ?? 'nothing'}${note}${asks}` });
    } else {
      out.push({ id, state: m.exists(proof) ? 'PASS' : 'FAIL', text: `${where}: proof ${proof}${m.exists(proof) ? '' : ', which does not exist'}${note}${asks}` });
    }
  }
  return out;
}

// ===================================================================================================
// M13: the packs' tests by name, on the showcase build and on the proof build.
// ===================================================================================================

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
 * exits 0.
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
  if (lacking.length) faults.push(`not built: ${plural(lacking.length, 'name')} with no test: ${list(lacking, 4)}`);
  const text = `${m.names.length} tests named by game-plan/PACKS.md, section 12: on the showcase build (npm test) ${onShowcase} green${m.showcaseName ? ` (${m.showcaseName})` : ''}` +
    `; on the proof build (${m.packs.shown}, exit code ${m.packs.code ?? 'none'}) ${onProof} green of ${m.names.length - (m.showcaseName ? 1 : 0)}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 6)}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

// ===================================================================================================
// The blockout proof: the probe, the walk, a ride a land.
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

/**
 * The blockout proof, (a): each level of the data ridden once by the headless rules to an end with no throw.
 * PICKS (kit/08-BUILD-ORDER.md l.120, "the blockout plays"; the lead's ruling of Dec 3, 2026, 12:27 AM MT,
 * (2)(a), his pick until the manager answers): the probe is the riders' command `node bots/probe.mjs` (their mail of Dec 3, 2026, 1:11 AM MT),
 * which writes out/work/bots/probe.json with `levels`, one { level, end, error } a level; no such option in
 * the riders' command reads NOT BUILT; a level of the data that the record lacks, that has no end or that
 * names an error reads FAIL, and so does a record of another commit or a command that exits other than 0.
 * @param {{ built: boolean, command: { shown: string, code: number | null } | null, path: string, record: any, levels: string[], head: string }} m
 */
export function readProbe(m) {
  if (!m.built) return { state: 'NOT BUILT', text: `not built: the riders have no probe over every level yet (node bots/probe.mjs, which writes ${m.path}). Owner: the riders (H2)` };
  const faults = [];
  if (m.command && m.command.code !== 0) faults.push(`${m.command.shown} exit code ${m.command.code ?? 'none'}`);
  if (m.record === null || m.record === undefined) return { state: 'FAIL', text: `${m.command ? `${m.command.shown} exit code ${m.command.code ?? 'none'}; ` : ''}there is no record ${m.path}: no level was ridden` };
  if (m.record.fault) return { state: 'FAIL', text: `${m.path} cannot be read (${m.record.fault})` };
  if (typeof m.record.commit === 'string' && m.head && m.record.commit !== m.head && !m.head.startsWith(m.record.commit) && !m.record.commit.startsWith(m.head)) faults.push(`the record is of commit ${m.record.commit}, not of ${m.head}`);
  const rides = new Map();
  const twice = [];
  for (const r of Array.isArray(m.record.levels) ? m.record.levels : []) {
    if (rides.has(r.level)) twice.push(r.level);
    rides.set(r.level, r);
  }
  const ends = new Map();
  const threw = [];
  const noEnd = [];
  const lacking = [];
  for (const level of m.levels) {
    const r = rides.get(level);
    if (!r) { lacking.push(level); continue; }
    if (r.error !== null && r.error !== undefined && r.error !== '') { threw.push(`${level} (${String(r.error).split('\n')[0].slice(0, 80)})`); continue; }
    const end = endOf(r.end);
    if (end === null) { noEnd.push(level); continue; }
    ends.set(end, (ends.get(end) ?? 0) + 1);
  }
  const known = new Set(m.levels);
  const strangers = [...rides.keys()].filter((l) => !known.has(l));
  const ridden = m.levels.length - lacking.length - threw.length - noEnd.length;
  if (m.levels.length === 0) faults.push('the data names no level');
  if (threw.length) faults.push(`${plural(threw.length, 'level')} threw: ${list(threw, 4)}`);
  if (noEnd.length) faults.push(`${plural(noEnd.length, 'level')} reached no end: ${list(noEnd)}`);
  if (lacking.length) faults.push(`${plural(lacking.length, 'level')} of the data not in the record: ${list(lacking)}`);
  if (twice.length) faults.push(`${plural(twice.length, 'level')} stand twice: ${list(twice)}`);
  if (strangers.length) faults.push(`${plural(strangers.length, 'level')} of the record not in the data: ${list(strangers)}`);
  const text = `${m.command ? `${m.command.shown} exit code ${m.command.code ?? 'none'}; ` : ''}${ridden} of the ${m.levels.length} levels of the data ridden to an end with no throw` +
    `${ends.size ? ` (${[...ends].sort().map(([e, n]) => `${e} ${n}`).join(', ')})` : ''}; record ${m.path}` +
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
 * @param {{ built: boolean, path: string, record: any, command: string, screens: string[], windows: string[], exists: (p: string) => boolean, fresh: any, freshNote?: string }} m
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
  let kept = 0;
  for (const screen of m.screens) {
    for (const window of m.windows) {
      const of = have.get(`${screen} ${window}`) ?? [];
      const bad = of.find((s) => typeof s.still !== 'string' || s.fault);
      if (of.length === 0 || bad) { lacking.push(`${screen} in ${window}${bad?.fault ? ` (${String(bad.fault).slice(0, 60)})` : ''}`); continue; }
      const lost = of.filter((s) => !there(s.still));
      if (lost.length) gone.push(...lost.map((s) => s.still));
      else kept++;
    }
  }
  const faults = [];
  if (m.record.pass === false) faults.push('the walk\'s own record says it did not pass');
  if (m.record.whole === false) faults.push('the record is of a part of the walk');
  if (m.screens.length === 0) faults.push('src/ui/layouts/ holds no composed screen');
  if (lacking.length) faults.push(`${plural(lacking.length, 'screen and window')} with no still: ${list(lacking, 5)}`);
  if (gone.length) faults.push(`${plural(gone.length, 'still')} named and gone: ${list(gone, 3)}`);
  const text = `${kept} of ${m.screens.length * m.windows.length} screens and windows with every still kept: the ${plural(m.screens.length, 'composed screen')} of src/ui/layouts/ in the ${m.windows.length} windows (${m.windows.join(', ')}), on this build; record ${m.path}` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${faults.join('; ')}` : ''}`;
  return { state: faults.length ? 'FAIL' : 'PASS', text };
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
 * The judged list present: `## Judged list` of kit/PROGRESS.md is written, and every view of every unit other
 * than the film is set in config/showcase.json with its seed, level, second and window, its replay committed
 * and passing M4.
 * PICKS (kit/08-BUILD-ORDER.md l.120, "judged list written"; the lead's ruling of Dec 3, 2026, 12:27 AM MT,
 * (3); config/showcase.json, unitsNote): the film's unit is the one with the id `film`; a view's replay is its
 * own field `replay` where it has one (a clip), else the committed replay of its seed and its level; a view
 * is set when its seed is a whole number, its level a level of the data, its second a number of zero or more
 * and its window a window of the config; nothing written and no view set reads NOT BUILT, a part FAIL.
 * The committed replays are the list the replay tools give (committedReplays of tools/lib/replay-run.mjs):
 * replays/, and the top folder judged/ of the judged views once that list holds it (the lead's mail of
 * Dec 3, 2026, 2:08 AM MT, 3: judged/ is allowed, written by tools/judged.mjs alone).
 * @param {{
 *   progress: string, units: Record<string, any>, film: string, windows: string[], levels: string[],
 *   replays: { file: string, seed: number, level: string }[], passes: Map<string, boolean> | null,
 * }} m
 */
export function readJudged(m) {
  const body = progressSection(m.progress, 'Judged list');
  const written = body !== null && body !== '' && !/^none\b/i.test(body);
  const faults = [];
  if (body === null) faults.push('kit/PROGRESS.md has no section "## Judged list"');
  else if (!written) faults.push('kit/PROGRESS.md, Judged list, reads none');
  const units = Object.keys(m.units).filter((id) => id !== m.film);
  let views = 0;
  let set = 0;
  let withReplay = 0;
  const notSet = [];
  const noReplay = [];
  const committed = new Set(m.replays.map((r) => r.file));
  for (const id of units) {
    const vs = m.units[id]?.views;
    if (vs === null || typeof vs !== 'object') { faults.push(`${id} has no views`); continue; }
    for (const [name, v] of Object.entries(vs)) {
      views++;
      const lacks = [];
      if (v === null || typeof v !== 'object') { notSet.push(`${id}.${name} (the view)`); continue; }
      if (!Number.isInteger(v.seed)) lacks.push('seed');
      if (typeof v.level !== 'string' || !m.levels.includes(v.level)) lacks.push('level');
      if (typeof v.second !== 'number' || !(v.second >= 0)) lacks.push('second');
      if (typeof v.window !== 'string' || !m.windows.includes(v.window)) lacks.push('window');
      if (lacks.length) { notSet.push(`${id}.${name} (${lacks.join(', ')})`); continue; }
      set++;
      const file = typeof v.replay === 'string' && v.replay !== '' ? v.replay : m.replays.find((r) => r.seed === v.seed && r.level === v.level)?.file ?? null;
      if (file === null) noReplay.push(`${id}.${name} (no committed replay of seed ${v.seed} and level ${v.level})`);
      else if (!committed.has(file)) noReplay.push(`${id}.${name} (${file} is not among the committed replays: replays/ and, for a judged view, judged/)`);
      else if (!m.passes || m.passes.get(file) !== true) noReplay.push(`${id}.${name} (${file} does not pass M4)`);
      else withReplay++;
    }
  }
  if (notSet.length) faults.push(`${plural(notSet.length, 'view')} not set: ${list(notSet, 4)}`);
  if (noReplay.length) faults.push(`${plural(noReplay.length, 'view')} without a committed replay that passes M4: ${list(noReplay, 3)}`);
  const text = `kit/PROGRESS.md, Judged list: ${written ? 'written' : 'none'}; config/showcase.json: ${plural(views, 'view')} of the ${plural(units.length, 'unit')} other than the film, ${set} set with seed, level, second and window, ${withReplay} with a committed replay that passes M4` +
    `${faults.length ? `; ${plural(faults.length, 'fault')}: ${list(faults, 6)}` : ''}`;
  if (!written && set === 0) return { state: 'NOT BUILT', text: `not built: ${text}. Owner: the lead (the list), the builders of each unit (the views), the riders (the replays)` };
  return { state: faults.length ? 'FAIL' : 'PASS', text };
}

// ===================================================================================================
// The last line.
// ===================================================================================================

/**
 * The last line of the Phase 2 gate and its exit code: 0 only when no line is red. PASS and NOT DUE are not
 * red; FAIL, NOT BUILT, NOT GREEN and NOT CHECKED are, and each kind is listed by name.
 * @param {{ id: string, state: string }[]} lines @param {{ checks: string, rest: string }} words
 */
export function summary2(lines, words) {
  const ids = (state) => lines.filter((l) => l.state === state).map((l) => l.id);
  const failed = ids('FAIL');
  const notBuilt = ids('NOT BUILT');
  const notGreen = [...ids('NOT GREEN'), ...ids('NOT CHECKED')];
  const notDue = ids('NOT DUE');
  const red = failed.length + notBuilt.length + notGreen.length;
  const line = `gate: phase 2, ${words.checks}: ${failed.length ? 'FAIL' : notBuilt.length ? 'NOT BUILT' : notGreen.length ? 'NOT GREEN' : 'PASS'}` +
    ` (${red} red of ${lines.length} lines)` +
    `; fail: ${failed.join(', ') || 'none'}; not built: ${notBuilt.join(', ') || 'none'}; not green: ${notGreen.join(', ') || 'none'}` +
    `; pass: ${ids('PASS').join(', ') || 'none'}${notDue.length ? `; not due: ${notDue.join(', ')}` : ''}; ${words.rest}`;
  return { line, code: red ? 1 : 0 };
}
