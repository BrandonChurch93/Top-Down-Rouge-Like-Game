// What a stat tag of a relic's card is filled with (views.relicTagFills).
// The plan says it in the column "Fills" of each tag's row of "13. Relic cards" of game-plan/GAME-PLAN-text.md.
// A cell opens with the setting in code marks and reads one of three ways:
//   "`<setting>` step, <blank> = <figure> at start values"            the step of the setting from the rank
//   "`<setting>` step, <blank> = <figure> at ranks 1, 3 and 5 at start values"   before (the whole value at
//                                                                      rank 1); at the ranks named alone;
//   "`<setting>` change from the rank before (new / old - 1): <blank> = <figure> at rank 2, <figure> at rank 4 (...)"
//                                                                      new / old - 1 of a list, in whole hundredths;
//   "`<setting>`"                                                      a tag with no blank.
// A relic's setting may hold several values a rank ("12 / 1"). The part a tag takes is FOUND, not picked: it is
// the one part whose steps are the plan's own figure at the ranks the cell names (every rank where it names
// none) and nothing at the others. No part or two parts that fit, a figure the settings do not give, a cell of
// another shape, a blank the tag's string does not hold: each stops the build by name.

export class RelicTagFillsError extends Error {}

/** The column of the text table that says what fills a row. */
export const COLUMN = 'Fills';
/** The three ways a cell reads. */
export const HOW = { step: 'step', change: 'change', named: 'named' };
/** A share written as a whole percentage: hundredths. */
const HUNDREDTHS = 100;
const FIGURE = '\\d+(?:\\.\\d+)?';
const STEP = new RegExp(`^\`([a-z][a-z0-9_]*)\` step, ([a-z]+) = (${FIGURE}) (?:at ranks ((?:\\d+, )*\\d+ and \\d+) )?at start values(?:\\. .*)?$`);
const CHANGE = new RegExp(`^\`([a-z][a-z0-9_]*)\` change from the rank before \\(new / old - 1\\): ([a-z]+) = ((?:${FIGURE} at rank \\d+, )*${FIGURE} at rank \\d+) \\(\`[^\`]+\`\\)$`);
const NAMED = /^`([a-z][a-z0-9_]*)`$/;
const cellsOf = (line) => line.split('|').slice(1, -1).map((c) => c.trim());
const decimals = (raw) => { const dot = raw.indexOf('.'); return dot < 0 ? 0 : raw.trim().length - dot - 1; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);
const blanksOf = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]);

/**
 * @param {{order: string[], relics: Record<string, {lines: string[]}>}} cardLines the made view relicCardLines
 * @param {Record<string, string>} strings the strings of the text file
 * @param {Record<string, {file: string, line: number, fills?: string}>} textProv
 * @param {string[]} lines the lines of the text file
 * @param {Record<string, {kind: string, raw: unknown, value: unknown}>} settings
 */
export function readRelicTagFills(cardLines, strings, textProv, lines, settings) {
  const tags = {}, prov = {};
  let file = null, headerLine = 0, ranks = 0;
  for (const relic of cardLines.order) {
    for (const key of cardLines.relics[relic].lines) {
      const p = textProv[key];
      if (!p?.file || !(p.line > 0)) throw new RelicTagFillsError(`view relicTagFills: the key ${key} has no plan file and line`);
      const at = `${p.file}:${p.line}`;
      file ??= p.file;
      if (p.file !== file) throw new RelicTagFillsError(`view relicTagFills: ${at}: the tags of the relics stand in two files (${file} and ${p.file})`);
      // the header of the row's own table: the first line of the unbroken run of table lines the row stands in
      let top = p.line;
      while (top > 1 && (lines[top - 2] ?? '').startsWith('|')) top--;
      const header = cellsOf(lines[top - 1] ?? ''), col = header.indexOf(COLUMN);
      if (col < 0 || header.lastIndexOf(COLUMN) !== col) throw new RelicTagFillsError(`view relicTagFills: ${p.file}:${top}: the header of the table of ${key} holds ${col < 0 ? 'no' : 'more than one'} column "${COLUMN}"`);
      headerLine ||= top;
      if (top !== headerLine) throw new RelicTagFillsError(`view relicTagFills: ${at}: the tags of the relics stand in two tables (headers at l.${headerLine} and l.${top})`);
      const cells = cellsOf(lines[p.line - 1] ?? '');
      if (cells[0] !== `\`${key}\``) throw new RelicTagFillsError(`view relicTagFills: ${at}: the line does not open with the key \`${key}\``);
      const raw = cells[col] ?? '';
      if (p.fills !== undefined && p.fills !== raw) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell "${COLUMN}" reads "${raw}", the text's own record of it "${p.fills}"; the two differ`);
      const text = strings[key];
      if (typeof text !== 'string') throw new RelicTagFillsError(`view relicTagFills: ${at}: the text file holds no string for ${key}`);
      const blanks = blanksOf(text);
      const step = STEP.exec(raw), change = step ? null : CHANGE.exec(raw), named = step || change ? null : NAMED.exec(raw);
      const m = step ?? change ?? named;
      if (!m) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell "${COLUMN}" reads "${raw}"; it is none of "\`<setting>\` step, <blank> = <figure> [at ranks ...] at start values", "\`<setting>\` change from the rank before (new / old - 1): <blank> = <figure> at rank <n>, ... (\`<file>\`)" and "\`<setting>\`"`);
      const name = m[1];
      if (!Object.hasOwn(settings, name)) throw new RelicTagFillsError(`view relicTagFills: ${at}: the data holds no setting ${name}`);
      const setting = settings[name];
      if (named) {
        if (blanks.length !== 0) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell names a setting alone and the string of ${key} holds the blank {${blanks[0]}}`);
        tags[key] = { relic, setting: name, how: HOW.named, blank: null, part: null, steps: null, raw };
        prov[key] = { line: p.line };
        continue;
      }
      const blank = m[2];
      if (!same(blanks, [blank])) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell fills the blank {${blank}}, the string of ${key} holds ${blanks.length === 0 ? 'no blank' : blanks.map((b) => `{${b}}`).join(', ')}`);
      let steps, part = null;
      if (step) {
        if (setting.kind !== 'columns' || setting.raw === null || typeof setting.raw !== 'object') throw new RelicTagFillsError(`view relicTagFills: ${at}: the setting ${name} is no value a rank (kind ${setting.kind}); a step is read from rank to rank`);
        const columns = Object.keys(setting.raw);
        const parts = columns.map((c) => String(setting.raw[c]).split('/').map((s) => s.trim()));
        const count = parts[0].length;
        if (parts.some((r) => r.length !== count)) throw new RelicTagFillsError(`view relicTagFills: ${at}: the ranks of ${name} do not hold the same count of values`);
        const rankList = step[4] === undefined ? null : [...step[4].matchAll(/\d+/g)].map((d) => Number(d[0]));
        if (rankList && rankList.some((r) => r < 1 || r > columns.length)) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell names a rank ${name} does not hold (${columns.length} ranks)`);
        const figure = Number(step[3]);
        const want = columns.map((_, i) => (rankList === null || rankList.includes(i + 1) ? figure : 0));
        const stepsOf = (i) => parts.map((r, n) => {
          const now = r[i], old = n === 0 ? '0' : parts[n - 1][i];
          return Number((Number(now) - Number(old)).toFixed(Math.max(decimals(now), decimals(old))));
        });
        const all = Array.from({ length: count }, (_, i) => stepsOf(i));
        const fit = all.map((s, i) => (same(s, want) ? i : -1)).filter((i) => i >= 0);
        if (fit.length !== 1) throw new RelicTagFillsError(`view relicTagFills: ${at}: ${fit.length} parts of ${name} step as the cell says (${want.join(', ')}); its parts step ${all.map((s) => `(${s.join(', ')})`).join(' and ')}`);
        part = fit[0];
        steps = want;
      } else {
        if (setting.kind !== 'list' || !Array.isArray(setting.value) || setting.value.some((v) => typeof v !== 'number')) throw new RelicTagFillsError(`view relicTagFills: ${at}: the setting ${name} is no list of numbers (kind ${setting.kind}); a change is read from one entry to the next`);
        const list = setting.value;
        const said = [...change[3].matchAll(new RegExp(`(${FIGURE}) at rank (\\d+)`, 'g'))].map((s) => ({ figure: Number(s[1]), rank: Number(s[2]) }));
        if (new Set(said.map((s) => s.rank)).size !== said.length) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell names one rank twice`);
        if (said.some((s) => s.rank < 2 || s.rank > list.length)) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell names a rank ${name} holds no change for (${list.length} entries)`);
        const want = list.map((_, i) => said.find((s) => s.rank === i + 1)?.figure ?? 0);
        const reckoned = list.map((v, i) => (i === 0 ? 0 : Math.round((v / list[i - 1] - 1) * HUNDREDTHS)));
        if (!same(reckoned, want)) throw new RelicTagFillsError(`view relicTagFills: ${at}: the cell says the change is (${want.join(', ')}) rank by rank, ${name} gives (${reckoned.join(', ')}); the two differ`);
        steps = want;
      }
      ranks ||= steps.length;
      if (steps.length !== ranks) throw new RelicTagFillsError(`view relicTagFills: ${at}: ${name} holds ${steps.length} ranks, the tags before it ${ranks}`);
      tags[key] = { relic, setting: name, how: step ? HOW.step : HOW.change, blank, part, steps, raw };
      prov[key] = { line: p.line };
    }
  }
  if (Object.keys(tags).length === 0) throw new RelicTagFillsError('view relicTagFills: the relics have no tag line');
  return {
    value: { textFile: file, order: [...cardLines.order], ranks, tags },
    provenance: {
      file, line: headerLine, column: COLUMN, tags: prov,
      how: `the cell "${COLUMN}" of each tag's row: the setting in code marks, then "step" (the part of the setting whose steps from rank to rank are the cell's figure at the ranks it names, every rank where it names none), "change from the rank before (new / old - 1)" (whole hundredths, held equal to the cell's figures) or the setting alone (a tag with no blank)`,
    },
  };
}
