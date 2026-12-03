// The names of the bosses' signatures (views.bossSignatures): for every boss of every land, by its id of the
// catalogue's Bestiary, the name the plan gives its signature and the words that follow it. The plan writes
// them in the cell "Signature" of the land's table of bosses as "<name>: <words>"; the header words of that
// table come from pipeline/boss-signatures.where.tsv, none is typed here. The build stops by name when a cell
// no longer reads so, when a boss is no body of its land's Bestiary, or when the row's line of the plan no
// longer holds the cell.
import { parseTsv } from './util.mjs';

export class BossSignatureError extends Error {}

const HEADER = 'what\twords';
const WHATS = ['signature', 'name', 'role'];
// A mark the plan sets after a name in the cell, in capitals between brackets ("Briar Huntmistress (WN)").
const MARKED = /^(.*?)(?: \(([A-Z]+)\))?$/;

/**
 * @param where { path, text } of pipeline/boss-signatures.where.tsv
 * @param lands the lands of the levels (code, bosses: rows of cells { raw })
 * @param landsProv their provenance (file, roles: { rowLines })
 * @param plan a Map of the plan's files by their path ({ lines })
 * @param bodyId (shown name, number of the land) => the id of the catalogue's Bestiary, or undefined
 */
export function readBossSignatures(where, lands, landsProv, plan, bodyId) {
  const { header, rows } = parseTsv(where.text);
  if (header.join('\t') !== HEADER) throw new BossSignatureError(`${where.path}: the header must be ${HEADER.split('\t').join(', ')}`);
  const cell = {};
  for (const r of rows) {
    const [what, words] = r.cells;
    if (r.cells.length !== header.length || !what || !words) throw new BossSignatureError(`${where.path}:${r.line}: a row needs ${header.join(', ')}`);
    if (!WHATS.includes(what)) throw new BossSignatureError(`${where.path}:${r.line}: "${what}" is none of ${WHATS.join(', ')}`);
    if (what in cell) throw new BossSignatureError(`${where.path}:${r.line}: ${what} stands on two rows`);
    cell[what] = words;
  }
  for (const what of WHATS) if (!(what in cell)) throw new BossSignatureError(`${where.path}: no row says the header of the ${what}`);
  const order = [], bosses = {}, prov = {};
  lands.forEach((land, i) => {
    const p = landsProv[i], lines = p?.roles?.rowLines;
    const at = `the bosses of ${land.code}`;
    if (!p?.file || !plan.has(p.file)) throw new BossSignatureError(`${at}: the levels name no file of the plan for them (${p?.file})`);
    if (!Array.isArray(land.bosses) || land.bosses.length === 0) throw new BossSignatureError(`${at}: the levels hold none`);
    if (!Array.isArray(lines) || lines.length !== land.bosses.length) throw new BossSignatureError(`${at}: ${land.bosses.length} bosses stand on ${lines?.length ?? 0} lines of ${p.file}`);
    const number = Number(/\d+$/.exec(land.code)?.[0]);
    land.bosses.forEach((boss, j) => {
      const line = lines[j], text = plan.get(p.file).lines[line - 1] ?? '';
      for (const what of WHATS) if (typeof boss[cell[what]]?.raw !== 'string') throw new BossSignatureError(`${p.file} line ${line}: the row of a boss of ${land.code} holds no cell "${cell[what]}"`);
      const [, shown, mark] = MARKED.exec(boss[cell.name].raw);
      const raw = boss[cell.signature].raw, cut = raw.indexOf(': ');
      if (cut <= 0 || cut + 2 >= raw.length) throw new BossSignatureError(`${p.file} line ${line}: the cell "${cell.signature}" of ${shown} no longer reads "<name>: <words>" ("${raw}")`);
      if (!text.includes(raw)) throw new BossSignatureError(`${p.file} line ${line}: the line no longer holds the cell "${cell.signature}" of ${shown}`);
      const id = bodyId(shown, number);
      if (!id) throw new BossSignatureError(`${p.file} line ${line}: "${shown}" is not one body of the Bestiary of ${land.code}`);
      if (id in bosses) throw new BossSignatureError(`${p.file} line ${line}: the body ${id} stands on two rows of bosses`);
      order.push(id);
      bosses[id] = { land: land.code, role: boss[cell.role].raw, shown, mark: mark ?? null, name: raw.slice(0, cut), words: raw.slice(cut + 2) };
      prov[id] = { file: p.file, line };
    });
  });
  const first = prov[order[0]];
  return {
    value: { order, bosses },
    provenance: { file: first.file, line: first.line, where: where.path, how: `the cell "${cell.signature}" of each row of a land's table of bosses, parted at its first colon into the signature's name and the words after it; the boss by the cell "${cell.name}" (a mark in capitals between brackets after it set apart) as a body of its land's Bestiary; the header words by the rows of ${where.path}`, bosses: prov },
    counts: { bosses: order.length, lands: lands.length },
  };
}
