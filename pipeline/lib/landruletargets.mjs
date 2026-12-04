// What the plan's table of the land rules gives beside each rule's cap (views.landRuleTargets): the share of
// the carriers' attacks and the visible starts a minute that play is reviewed against, the levels the table
// holds for, the cap of the levels below them, and the three numbers of the sentences under the table that the
// review reads (the first Hooks of a body that came in a file, the length of a drought, the levels sampled).
//
// The table stands under the heading "Land rule caps and frequency (D36)" of game-plan/ENEMIES-behaviours.md.
// Every number is the plan's own figure, as written: a share stays in percent ("65 to 85%" is 65 and 85), a
// span keeps its two ends, and nothing is derived from them. The cap of a rule is named, not copied: it is
// the setting the cell gives in code marks, and the cell's number is held against the setting's.
// A heading, a column, a cell or a sentence that no longer reads so stops the build by name; no number is
// typed here and none is fallen back to.
export class LandRuleTargetError extends Error {}

export const HEADING = 'Land rule caps and frequency (D36)';
const COLUMNS = ['Land rule', /^Concurrent setting, levels (\d+) to (\d+)$/, 'Target share in normal crowds', 'Visible starts per active crowd minute'];
const COUNT_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const CAP = /^`([A-Za-z][\w.]*)` = (\d+)$/;
// "<a> to <b>% of <words>", the words up to the end of the clause.
const SHARE = /(?<![\d.])(\d+) to (\d+)% of ([^;.]+)/g;
// "<a> to <b>" alone, or with the words of what is counted ("4 to 8 copy starts").
const STARTS = /^(\d+) to (\d+)(?: ([^;.]+))?$/;
const LOW = new RegExp(`\\bLevels (\\d+) to (\\d+) use a cap of (${COUNT_WORDS.join('|')}) across the land\\b`);
const LEVELS = /\bThe table gives starting settings for levels (\d+) to (\d+)\./;
const REVIEW_OPENS = 'These are play-review targets';
const FIRST_HOOK = /\bcrediting only that member's first Hook \(starting target (\d+) to (\d+)%\)/;
const DROUGHT = /\brepeated droughts over (\d+) s while carriers are present\b/;
const SAMPLED = /\bfull portrait runs on levels (\d+), (\d+) and (\d+)\b/;

/**
 * @param {{file: string, lines: string[], headings: {line: number, text: string}[], tables: {line: number, sectionLine: number, header: string[], rows: {line: number, cells: string[]}[]}[]}} md the plan's file of the behaviours
 * @param {Record<string, {value: unknown}>} settings
 */
export function readLandRuleTargets(md, settings) {
  const file = md.file;
  const heads = md.headings.filter((h) => h.text === HEADING);
  if (heads.length !== 1) throw new LandRuleTargetError(`${file}: ${heads.length} headings read "${HEADING}"; the table of the land rules' targets stands under one`);
  const head = heads[0];
  const next = md.headings.find((h) => h.line > head.line)?.line ?? md.lines.length + 1;
  const tables = md.tables.filter((t) => t.sectionLine === head.line);
  if (tables.length !== 1) throw new LandRuleTargetError(`${file}:${head.line}: ${tables.length} tables stand under "${HEADING}"; one is read`);
  const table = tables[0];
  if (table.header.length !== COLUMNS.length) throw new LandRuleTargetError(`${file}:${table.line}: the table has ${table.header.length} columns; ${COLUMNS.length} are read`);
  let span = null;
  COLUMNS.forEach((c, i) => {
    const m = typeof c === 'string' ? (table.header[i] === c ? [] : null) : c.exec(table.header[i]);
    if (!m) throw new LandRuleTargetError(`${file}:${table.line}: column ${i + 1} reads "${table.header[i]}" and no longer "${typeof c === 'string' ? c : 'Concurrent setting, levels <n> to <n>'}"`);
    if (typeof c !== 'string') span = { from: Number(m[1]), to: Number(m[2]) };
  });

  // The sentence of a line under the heading, found once, with its line.
  const sentence = (re, what, from, to) => {
    const hits = [];
    for (let n = from; n < to; n++) { const m = re.exec(md.lines[n - 1] ?? ''); if (m) hits.push({ line: n, m }); }
    if (hits.length !== 1) throw new LandRuleTargetError(`${file}:${head.line}: ${hits.length} lines under "${HEADING}" say ${what}; one is read`);
    return hits[0];
  };
  const lv = sentence(LEVELS, '"The table gives starting settings for levels <n> to <n>."', head.line + 1, table.line);
  const levels = { from: Number(lv.m[1]), to: Number(lv.m[2]), raw: lv.m[0] };
  if (levels.from !== span.from || levels.to !== span.to) throw new LandRuleTargetError(`${file}:${lv.line}: the sentence gives levels ${levels.from} to ${levels.to}, the table's column (line ${table.line}) levels ${span.from} to ${span.to}; the two differ`);
  const low = sentence(LOW, '"Levels <n> to <n> use a cap of <word> across the land"', head.line + 1, table.line);
  const lowLevels = { from: Number(low.m[1]), to: Number(low.m[2]), cap: COUNT_WORDS.indexOf(low.m[3]), raw: low.m[0] };
  if (lowLevels.to + 1 !== levels.from) throw new LandRuleTargetError(`${file}:${low.line}: the cap of the low levels ends at level ${lowLevels.to} and the table starts at level ${levels.from}; a level between them has no cap`);

  const rules = {}, order = [], prov = {};
  for (const row of table.rows) {
    const [rule, capCell, shareCell, startsCell] = row.cells, at = `${file}:${row.line} (${rule})`;
    if (row.cells.length !== COLUMNS.length || !rule) throw new LandRuleTargetError(`${file}:${row.line}: the row has ${row.cells.length} cells; ${COLUMNS.length} are read`);
    if (Object.hasOwn(rules, rule)) throw new LandRuleTargetError(`${at}: the rule stands in two rows`);
    const cap = CAP.exec(capCell);
    if (!cap) throw new LandRuleTargetError(`${at}: the cell "${capCell}" does not read "\`<setting>\` = <n>"`);
    if (!Object.hasOwn(settings, cap[1])) throw new LandRuleTargetError(`${at}: the data holds no setting ${cap[1]}`);
    if (settings[cap[1]].value !== Number(cap[2])) throw new LandRuleTargetError(`${at}: the cell gives ${cap[1]} = ${cap[2]}, the setting stands at ${settings[cap[1]].value}; the two differ`);
    const shares = [...shareCell.matchAll(SHARE)].map((m) => ({ min: Number(m[1]), max: Number(m[2]), of: m[3].trim(), raw: m[0].trim() }));
    const percents = (shareCell.match(/%/g) ?? []).length;
    if (shares.length === 0 || shares.length !== percents) throw new LandRuleTargetError(`${at}: the cell "${shareCell}" holds ${percents} percent signs and ${shares.length} shares of the words "<a> to <b>% of <words>"; a share would be lost`);
    const starts = startsCell.split(';').map((part) => {
      const raw = part.trim(), m = STARTS.exec(raw);
      if (!m) throw new LandRuleTargetError(`${at}: "${raw}" of the cell "${startsCell}" does not read "<a> to <b>" or "<a> to <b> <words>"`);
      return { min: Number(m[1]), max: Number(m[2]), of: m[3] ?? null, raw };
    });
    for (const r of [...shares, ...starts]) if (!(r.min <= r.max)) throw new LandRuleTargetError(`${at}: "${r.raw}" runs from ${r.min} down to ${r.max}`);
    if (starts.length > 1 && starts.some((s) => s.of === null)) throw new LandRuleTargetError(`${at}: the cell "${startsCell}" gives ${starts.length} counts and one of them without the words of what it counts`);
    rules[rule] = { rule, cap: cap[1], shares, starts };
    prov[rule] = { file, line: row.line };
    order.push(rule);
  }
  if (!order.length) throw new LandRuleTargetError(`${file}:${table.line}: the table under "${HEADING}" has no row`);

  // The sentences of the review, in the one paragraph under the table.
  const opens = [];
  for (let n = table.line; n < next; n++) if ((md.lines[n - 1] ?? '').startsWith(REVIEW_OPENS)) opens.push(n);
  if (opens.length !== 1) throw new LandRuleTargetError(`${file}:${table.line}: ${opens.length} lines under the table open with "${REVIEW_OPENS}"; one is read`);
  const reviewLine = opens[0];
  const one = (re, what) => sentence(re, what, reviewLine, reviewLine + 1).m;
  const hook = one(FIRST_HOOK, '"crediting only that member\'s first Hook (starting target <n> to <n>%)"');
  const drought = one(DROUGHT, '"repeated droughts over <n> s while carriers are present"');
  const sampled = one(SAMPLED, '"full portrait runs on levels <n>, <n> and <n>"');
  const sampleLevels = sampled.slice(1).map(Number);
  for (const l of sampleLevels) if (l < levels.from || l > levels.to) throw new LandRuleTargetError(`${file}:${reviewLine}: the sampled level ${l} lies outside the table's levels ${levels.from} to ${levels.to}`);
  const review = {
    acolyteFirstHookShare: { min: Number(hook[1]), max: Number(hook[2]), raw: hook[0] },
    droughtS: { value: Number(drought[1]), raw: drought[0] },
    sampleLevels: { levels: sampleLevels, raw: sampled[0] },
  };
  return {
    value: { levels, lowLevels, order, review, rules },
    provenance: {
      file, line: table.line, headingLine: head.line, levelsLine: lv.line, lowLevelsLine: low.line, reviewLine, rules: prov,
      how: `the table under the heading "${HEADING}": a rule by its row; cap, the setting the cell names in code marks, its number held against the setting's; shares, every "<a> to <b>% of <words>" of the cell "${COLUMNS[2]}", in percent as written; starts, every "<a> to <b>" of the cell "${COLUMNS[3]}", with the words of what is counted where the cell gives them; levels, the sentence "The table gives starting settings for levels <n> to <n>." held against the table's second column; lowLevels, the sentence "Levels <n> to <n> use a cap of <word> across the land"; review, three sentences of the paragraph under the table that opens "${REVIEW_OPENS}". No number is derived`,
    },
  };
}
