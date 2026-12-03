// The relics as a group keyed by their setting names, in the order of the plan's own table.
// The table is found by what it holds, not by a typed heading: the one table of the plan's tables whose every
// row's first cell, written as a setting name under the header's first word ("Relic" -> relic_<name>), is a
// setting of the data. Each row keeps its cells as the plan writes them.
import { cmp } from './util.mjs';
import { ViewError } from './views.mjs';

const idOf = (head, name) => `${head}_${name}`.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

export function readRelics(planTables, slug, settings) {
  const file = planTables.values[slug];
  if (!file) throw new ViewError(`the relics: the tables of ${slug} are not read`);
  const found = file.tables.filter((t) => t.rows.length && t.header[0] && t.rows.every((r) => Object.hasOwn(settings, idOf(t.header[0], r[0]))));
  if (found.length !== 1) throw new ViewError(`the relics: ${found.length} tables of ${file.file} hold only rows named as settings; one is needed`);
  const t = found[0], lines = planTables.provenance[slug].tables[t.id];
  const order = [], items = {}, prov = {};
  t.rows.forEach((r, i) => {
    const id = idOf(t.header[0], r[0]);
    if (Object.hasOwn(items, id)) throw new ViewError(`the relics: ${id} stands twice in ${file.file}`);
    order.push(id);
    items[id] = { setting: id, name: r[0], cells: Object.fromEntries(t.header.map((h, c) => [h, r[c] ?? ''])) };
    prov[id] = { file: file.file, line: lines.rowLines[i] };
  });
  const absent = Object.keys(settings).filter((k) => k.startsWith(`${idOf(t.header[0], '')}_`) && !Object.hasOwn(items, k)).sort(cmp);
  return {
    values: { file: file.file, section: t.section, header: t.header, order, items },
    provenance: { file: file.file, line: lines.headerLine, how: 'the one table whose every row, named as a setting under its header\'s first word, is a setting of the data', items: prov },
    counts: { relics: order.length },
    notParsed: absent.map((k) => ({ what: 'relics', name: k, file: file.file, line: lines.headerLine, why: 'a setting with the relics\' first word that the table of the relics holds no row for' })),
  };
}
