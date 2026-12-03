// pipeline/OVERRIDES.tsv: the settings the Builder changed, laid over the plan's values.
// One line a setting. A line fails the build when its setting is gone from the plan
// or when the plan's value is no longer the one the line was written against.
import { parseTsv } from './util.mjs';
import { parseValue } from './value.mjs';

export const OVERRIDES_HEADER = ['setting', 'plan_file', 'plan_line', 'plan_value', 'new_value', 'reason', 'date', 'who_asked'];

export class OverrideError extends Error {}

export function readOverrides(text, fileName = 'pipeline/OVERRIDES.tsv') {
  const { header, rows } = parseTsv(text);
  if (header.join('\t') !== OVERRIDES_HEADER.join('\t')) {
    throw new OverrideError(`${fileName}: the header must be exactly: ${OVERRIDES_HEADER.join(' <tab> ')}`);
  }
  const seen = new Set();
  return rows.map(({ line, cells }) => {
    if (cells.length !== OVERRIDES_HEADER.length) throw new OverrideError(`${fileName}:${line}: ${cells.length} columns, ${OVERRIDES_HEADER.length} wanted`);
    const o = Object.fromEntries(OVERRIDES_HEADER.map((h, i) => [h, cells[i]]));
    for (const h of OVERRIDES_HEADER) if (o[h] === '') throw new OverrideError(`${fileName}:${line}: the column ${h} is empty`);
    if (!/^\d+$/.test(o.plan_line)) throw new OverrideError(`${fileName}:${line}: plan_line is not a line number`);
    if (seen.has(o.setting)) throw new OverrideError(`${fileName}:${line}: the setting ${o.setting} has two lines`);
    seen.add(o.setting);
    return { ...o, plan_line: Number(o.plan_line), tsvLine: line };
  });
}

/**
 * Lays the lines over the plan's settings (changes `settings` and `provenance` in place).
 * A setting of a table with several value columns is named setting#Column, for example name#Rank 3.
 */
export function applyOverrides(settings, provenance, overrides, fileName = 'pipeline/OVERRIDES.tsv') {
  for (const o of overrides) {
    const [name, column] = o.setting.split('#');
    const at = `${fileName}:${o.tsvLine}`;
    const s = settings[name];
    if (!s) throw new OverrideError(`${at}: the setting ${name} is gone from the plan (no setting of that name is read from it)`);
    const p = provenance[name];
    let planRaw;
    if (s.kind === 'columns') {
      if (!column || !(column in s.raw)) throw new OverrideError(`${at}: ${name} has the columns ${Object.keys(s.raw).join(', ')}; name one as ${name}#Column`);
      planRaw = s.raw[column];
    } else {
      if (column) throw new OverrideError(`${at}: ${name} has no column ${column}`);
      planRaw = s.raw;
    }
    if (p.file !== o.plan_file || p.line !== o.plan_line || planRaw !== o.plan_value) {
      throw new OverrideError(`${at}: the plan value of ${name} has moved: the line says ${o.plan_file}:${o.plan_line} = ${JSON.stringify(o.plan_value)}, the plan holds ${p.file}:${p.line} = ${JSON.stringify(planRaw)}`);
    }
    const v = parseValue(o.new_value);
    if (!v.parsed) throw new OverrideError(`${at}: the new value ${JSON.stringify(o.new_value)} is not a shape this reader reads`);
    const record = { plan_value: o.plan_value, new_value: o.new_value, reason: o.reason, date: o.date, who_asked: o.who_asked, overridesLine: o.tsvLine };
    if (s.kind === 'columns') {
      s.raw[column] = v.raw;
      s.value[column] = v.value;
      (p.overridden ??= {})[column] = record;
    } else {
      const unit = s.unit;
      for (const k of Object.keys(s)) delete s[k];
      Object.assign(s, v, unit ? { unit } : {});
      p.overridden = record;
    }
    s.overridden = true;
  }
  return overrides.length;
}
