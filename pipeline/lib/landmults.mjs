// The per-land factors of game-plan/BALANCE.md by all the lands, in a view of their own (views.landMults).
// The plan's table gives each factor a column for the later lands only; the sentence above it says what the
// earlier lands are ("Lands <a> to <b> are <n> in every row"), and a row's last cell may except one land
// ("(land <n>: <value>, LR<n>)"). The view lays the three together, land by land; the settings stand as they
// were. No number is typed here: a sentence or a row that no longer reads so stops the build by name.
export class LandMultError extends Error {}

const RULE = /\bLands (\d+) to (\d+) are (\d+(?:\.\d+)?) in every row\. Each is a named per-land tuple\b/;
const EXCEPT = /\(land (\d+): (\d+(?:\.\d+)?), (LR\d+)\)/g;

/**
 * @param {Map<string, {lines: string[]}>} byPath the plan's files
 * @param {Record<string, any>} settings
 * @param {Record<string, any>} settingsProv
 * @param {number} landCount the lands of the plan
 */
export function readLandMults(byPath, settings, settingsProv, landCount) {
  const hits = [];
  for (const [file, md] of byPath) md.lines.forEach((l, i) => { const m = RULE.exec(l); if (m) hits.push({ file, line: i + 1, m }); });
  if (hits.length !== 1) throw new LandMultError(`view landMults: ${hits.length} lines of the plan say "Lands <a> to <b> are <n> in every row. Each is a named per-land tuple"; one is needed`);
  const { file, line, m } = hits[0], at = `${file}:${line}`;
  const from = Number(m[1]), to = Number(m[2]), early = Number(m[3]);
  if (from !== 1 || to < from || to >= landCount) throw new LandMultError(`${at}: "Lands ${from} to ${to}" is not a run of the first lands of ${landCount}`);
  // the table that follows the sentence: its rows are the factors
  const lines = byPath.get(file).lines;
  let tableLine = 0;
  for (let i = line; i < lines.length; i++) { if (lines[i].startsWith('|')) { tableLine = i + 1; break; } if (lines[i].startsWith('#')) break; }
  if (!tableLine) throw new LandMultError(`${at}: no table follows the sentence`);
  const names = Object.keys(settings).filter((n) => settingsProv[n]?.file === file && settingsProv[n]?.tableLine === tableLine).sort((a, b) => settingsProv[a].line - settingsProv[b].line);
  if (!names.length) throw new LandMultError(`${file}:${tableLine}: the table after the sentence holds no setting`);
  const lands = Array.from({ length: landCount }, (_, i) => i + 1);
  const mults = {}, provenance = {};
  for (const name of names) {
    const s = settings[name], p = settingsProv[name], where = `${p.file}:${p.line}`;
    if (s.kind !== 'columns') throw new LandMultError(`${where}: ${name} is no row of columns`);
    const stated = {};
    for (const [col, v] of Object.entries(s.value)) {
      const c = /^Land (\d+)$/.exec(col);
      if (!c || typeof v !== 'number') throw new LandMultError(`${where}: the column "${col}" of ${name} is no number of a land`);
      stated[Number(c[1])] = v;
    }
    const excepted = {}, rulings = {};
    for (const e of lines[p.line - 1].matchAll(EXCEPT)) {
      const land = Number(e[1]);
      if (land < from || land > to) throw new LandMultError(`${where}: ${name} excepts land ${land}, which is not one of lands ${from} to ${to}`);
      if (Object.hasOwn(excepted, land)) throw new LandMultError(`${where}: ${name} excepts land ${land} twice`);
      excepted[land] = Number(e[2]); rulings[land] = e[3];
    }
    const byLand = lands.map((land) => {
      if (Object.hasOwn(stated, land)) return stated[land];
      if (land >= from && land <= to) return Object.hasOwn(excepted, land) ? excepted[land] : early;
      throw new LandMultError(`${where}: ${name} has no column for land ${land} and the sentence of ${at} speaks of lands ${from} to ${to} only`);
    });
    if (Object.keys(stated).length + (to - from + 1) !== landCount) throw new LandMultError(`${where}: ${name} has ${Object.keys(stated).length} columns of lands and the sentence gives ${to - from + 1}; the plan has ${landCount} lands`);
    mults[name] = { name, byLand, excepted };
    provenance[name] = { file: p.file, line: p.line, how: `lands ${from} to ${to} by the sentence of line ${line}${Object.keys(excepted).length ? `, but ${Object.entries(excepted).map(([l]) => `land ${l} by the row's own words "(land ${l}: <value>, ${rulings[l]})"`).join(', ')}` : ''}; the other lands by the row's columns` };
  }
  return {
    value: { lands, order: names, earlyLands: { from, to, value: early }, mults },
    provenance: { file, line, tableLine, how: 'the sentence "Lands <a> to <b> are <n> in every row" and the rows of the table that follows it: a land with a column has the column\'s number; an earlier land has the sentence\'s, or the number the row\'s last cell excepts it with ("(land <n>: <value>, LR<n>)")', mults: provenance },
    counts: { mults: names.length, lands: landCount, excepted: Object.values(mults).reduce((n, x) => n + Object.keys(x.excepted).length, 0) },
  };
}
