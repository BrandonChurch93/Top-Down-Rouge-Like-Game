// What a boss card sets in place of its kit card (views.cardOverrides): every pair of a name in code marks and a
// value that stands in the cell "Overrides" of a row of a boss card's table of attacks, by the boss's id of the
// catalogue's Bestiary, the row's kit card and the plan's own name. The name stays the plan's: where the kit
// gives that name a value of its own (a setting), the pair is the card's value for this boss alone and the
// setting keeps the kit's. The header words of the table and the word of an empty cell come from
// pipeline/card-overrides.where.tsv, none is typed here. The build stops by name when a cell neither opens with
// the empty word nor holds a pair, when it does both, when a value no longer reads, when a row's kit card has no code, when a boss
// with a pair is no body of its land's Bestiary, or when the row's line of the plan no longer holds the cell.
import { parseTsv } from './util.mjs';
import { parseValue } from './value.mjs';

export class CardOverrideError extends Error {}

const HEADER = 'what\twords';
const WHATS = ['overrides', 'attack', 'kit card', 'none'];
// A pair: the name between code marks, " = ", then the value up to a semicolon, a comma, a bracket or the end.
const PAIR = /`([^`]+)` = ([^;,()`]*)/g;
// The code of a kit card at the head of its cell ("M1", "Bo2"; words may follow it).
const KIT_CODE = /^([A-Z][a-z]?\d+)(?![A-Za-z0-9])/;

/**
 * @param where { path, text } of pipeline/card-overrides.where.tsv
 * @param cards the boss cards by land ({ LA1: [{ name, tables: [{ header, rows }] }] })
 * @param cardsProv their provenance ({ LA1: [{ file, tables: [{ rowLines }] }] })
 * @param plan a Map of the plan's files by their path ({ lines })
 * @param settings the settings by name
 * @param bodyId (shown name, number of the land) => the id of the catalogue's Bestiary, or undefined
 */
export function readCardOverrides(where, cards, cardsProv, plan, settings, bodyId) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new CardOverrideError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  const word = {};
  for (const r of rows) {
    const [what, words] = r.cells;
    if (r.cells.length !== header.length || !what || !words) throw new CardOverrideError(`${where.path}:${r.line}: a row needs ${header.join(', ')}`);
    if (!WHATS.includes(what)) throw new CardOverrideError(`${where.path}:${r.line}: "${what}" is none of ${WHATS.join(', ')}`);
    if (what in word) throw new CardOverrideError(`${where.path}:${r.line}: ${what} stands on two rows`);
    word[what] = words;
  }
  for (const what of WHATS) if (!(what in word)) throw new CardOverrideError(`${where.path}: no row says the words of ${what}`);
  const order = [], pairs = {}, byBody = {}, prov = {};
  const counts = { rows: 0, none: 0, cells: 0, pairs: 0, bodies: 0, ofSettings: 0, inPlaceOfSetting: 0 };
  for (const land of Object.keys(cards)) {
    const number = Number(/\d+$/.exec(land)?.[0]);
    cards[land].forEach((card, i) => {
      (card.tables ?? []).forEach((table, t) => {
        if (!table.header.includes(word.overrides)) return;
        const p = cardsProv[land]?.[i]?.tables?.[t], lines = p?.rowLines;
        const at = `the card of ${card.name} (${land})`;
        if (!p?.file || !plan.has(p.file)) throw new CardOverrideError(`${at}: its table names no file of the plan (${p?.file})`);
        if (!Array.isArray(lines) || lines.length !== table.rows.length) throw new CardOverrideError(`${at}: ${table.rows.length} rows stand on ${lines?.length ?? 0} lines of ${p.file}`);
        for (const w of ['attack', 'kit card']) if (!table.header.includes(word[w])) throw new CardOverrideError(`${p.file}: the table of ${card.name} has "${word.overrides}" and no "${word[w]}"`);
        table.rows.forEach((row, j) => {
          const line = lines[j], text = plan.get(p.file).lines[line - 1] ?? '';
          const raw = row[word.overrides]?.raw;
          if (typeof raw !== 'string') throw new CardOverrideError(`${p.file} line ${line}: the row holds no cell "${word.overrides}"`);
          counts.rows++;
          if (!text.includes(raw)) throw new CardOverrideError(`${p.file} line ${line}: the line no longer holds the cell "${word.overrides}" of ${card.name}`);
          const found = [...raw.matchAll(PAIR)];
          // The empty word opens the cell (a capital and words after it are the plan's: "None.", "none; ...").
          const saysNone = raw.slice(0, word.none.length).toLowerCase() === word.none.toLowerCase() && !/^[A-Za-z]/.test(raw.slice(word.none.length));
          if (saysNone && found.length > 0) throw new CardOverrideError(`${p.file} line ${line}: the cell "${word.overrides}" of ${card.name} says "${word.none}" and holds a \`name\` = value ("${raw}")`);
          if (saysNone) { counts.none++; return; }
          if (found.length === 0) throw new CardOverrideError(`${p.file} line ${line}: the cell "${word.overrides}" of ${card.name} is not "${word.none}" and holds no \`name\` = value ("${raw}")`);
          const kit = KIT_CODE.exec(row[word['kit card']].raw)?.[1];
          if (!kit) throw new CardOverrideError(`${p.file} line ${line}: the cell "${word['kit card']}" of ${card.name} opens with no code of a kit card ("${row[word['kit card']].raw}")`);
          const body = bodyId(card.name, number);
          if (!body) throw new CardOverrideError(`${p.file} line ${line}: "${card.name}" is not one body of the Bestiary of ${land}`);
          counts.cells++;
          for (const m of found) {
            const name = m[1], valueRaw = m[2].trim().replace(/\.$/, '');
            if (valueRaw === '') throw new CardOverrideError(`${p.file} line ${line}: \`${name}\` of ${card.name} is given no value ("${raw}")`);
            const read = parseValue(valueRaw);
            const value = read.parsed && read.kind === 'number'
              ? { raw: read.raw, kind: 'number', value: read.value, ...(read.unitInValue ? { unitInValue: read.unitInValue } : {}) }
              : { raw: valueRaw, kind: 'word', value: valueRaw };
            const key = `${body}|${kit}|${name}`;
            if (key in pairs) throw new CardOverrideError(`${p.file} line ${line}: ${key} stands twice`);
            const setting = Object.hasOwn(settings, name) ? settings[name] : null;
            const isSetting = setting !== null;
            // In place of the setting: the kit's name has a number of its own and the card's is another.
            const inPlaceOfSetting = isSetting && (setting.kind !== value.kind || setting.value !== value.value);
            order.push(key);
            pairs[key] = { body, land, shown: card.name, attack: row[word.attack].raw, kitCard: kit, name, value, isSetting, inPlaceOfSetting };
            prov[key] = { file: p.file, line };
            (byBody[body] ??= []).push(key);
            counts.pairs++;
            if (isSetting) counts.ofSettings++;
            if (inPlaceOfSetting) counts.inPlaceOfSetting++;
          }
        });
      });
    });
  }
  if (order.length === 0) throw new CardOverrideError(`no boss card holds a pair in a cell "${word.overrides}"`);
  counts.bodies = Object.keys(byBody).length;
  const first = prov[order[0]];
  return {
    value: { cell: word.overrides, noneWord: word.none, order, pairs, byBody },
    provenance: { file: first.file, line: first.line, where: where.path, how: `every \`name\` = value of the cell "${word.overrides}" of each row of a boss card's table of attacks (a cell that opens with "${word.none}" gives none); the value runs to a semicolon, a comma, a bracket or the cell's end; the kit card by the code that opens the cell "${word['kit card']}"; the boss by the card's heading as a body of its land's Bestiary; a pair is in place of a setting where the settings hold its name with another value; the header words and the empty word by the rows of ${where.path}`, pairs: prov },
    counts,
  };
}
