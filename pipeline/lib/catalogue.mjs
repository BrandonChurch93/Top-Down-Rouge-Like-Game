// The catalogue by ID (store, stable, achievements, armoury, bestiary) and the weapons one by one:
// every table of the catalogue file whose first column is an ID, keyed by that ID, and each weapon of the
// armoury table with its own section of the weapons file. A cell keeps the plan's own text.
import { cell, sectionsOf, readSections } from './firstrun.mjs';
import { cmp } from './util.mjs';

export function readCatalogue(byPath, planDir, settings) {
  const notParsed = [];
  const counts = { groups: 0, items: 0, weapons: 0, weaponsWithASection: 0, fusions: 0, fusionsWithASection: 0, tables: 0, rows: 0, cells: 0, cellsWithAValue: 0 };
  const file = `${planDir}/GAME-PLAN-catalogue.md`, md = byPath.get(file);
  const groups = {}, prov = {};
  for (const t of md.tables) {
    if (!/(^| )ID$/.test(t.header[0])) continue;
    let key = t.section.slice(1).join(' / ');
    if (Object.hasOwn(groups, key)) key = `${key} (${t.header[0]})`;
    const items = {}, lines = {}, order = [];
    for (const r of t.rows) {
      const id = r.cells[0];
      if (!id || Object.hasOwn(items, id)) { notParsed.push({ what: 'catalogue', name: `${key}: ${id || '(no ID)'}`, file, line: r.line, why: id ? 'the ID stands twice in its table; the first stands' : 'a row with no ID' }); continue; }
      items[id] = Object.fromEntries(t.header.slice(1).map((h, i) => [h, cell(r.cells[i + 1] ?? '')]));
      lines[id] = r.line; order.push(id); counts.items++;
    }
    groups[key] = { idColumn: t.header[0], header: t.header, order, items };
    prov[key] = { file, headerLine: t.line, lines };
    counts.groups++;
  }

  // The weapons, one by one: the armoury's table of base IDs, each with its section "Weapon <n>. <shown name>".
  const wFile = `${planDir}/BALANCE-weapons.md`, wMd = byPath.get(wFile);
  const sec = { tables: 0, rows: 0, cells: 0, cellsWithAValue: 0 };
  const section = (test) => {
    const secs = sectionsOf(wMd, test);
    if (!secs.length) return null;
    const r = readSections(wFile, wMd, secs, settings, sec);
    return { value: { headings: secs.map((s) => s.heading), settings: [...r.names].sort(cmp), tables: r.tables }, prov: { file: wFile, sections: secs.map((s) => ({ heading: s.heading, line: s.line, endLine: s.endLine })), tables: r.tableProv } };
  };
  const weapons = {}, fusions = {}, wProv = { weapons: {}, fusions: {} };
  const base = md.tables.find((t) => t.header[0] === 'Base ID');
  const fusion = md.tables.find((t) => t.header[0] === 'Fusion ID');
  const store = Object.entries(groups).find(([, g]) => g.idColumn === 'ID' && base && base.rows.some((r) => Object.hasOwn(g.items, r.cells[0])));
  if (!base) notParsed.push({ what: 'catalogue', name: 'the table of base IDs', file, line: 1, why: 'no table whose first column is Base ID' });
  for (const r of base?.rows ?? []) {
    const row = Object.fromEntries(base.header.map((h, i) => [h, r.cells[i] ?? '']));
    const id = r.cells[0], name = r.cells[1];
    const s = section((h) => h.level === 2 && new RegExp(`^Weapon (\\d+)\\. `).test(h.text) && h.text.replace(/^Weapon \d+\. /, '') === name);
    const n = s ? Number(/^Weapon (\d+)\. /.exec(s.value.headings[0])[1]) : null;
    weapons[id] = { armoury: row, ...(n ? { number: n } : {}), ...(store && Object.hasOwn(store[1].items, id) ? { store: store[1].items[id] } : {}), ...(s ? s.value : {}) };
    wProv.weapons[id] = { armoury: { file, line: r.line }, ...(s ? s.prov : {}) };
    counts.weapons++;
    if (s) counts.weaponsWithASection++;
    else notParsed.push({ what: 'catalogue', name: `weapon ${id}`, file, line: r.line, raw: name, why: `no heading "Weapon <n>. ${name}" in ${wFile}` });
  }
  for (const r of fusion?.rows ?? []) {
    const row = Object.fromEntries(fusion.header.map((h, i) => [h, r.cells[i] ?? '']));
    const id = r.cells[0], name = r.cells[1];
    const parents = (r.cells[2] ?? '').split(', ');
    const s = section((h) => h.level === 3 && (h.text === `${name} row` || h.text.startsWith(`${name} (`)));
    fusions[id] = { armoury: row, parents, ...(s ? s.value : {}) };
    wProv.fusions[id] = { armoury: { file, line: r.line }, ...(s ? s.prov : {}) };
    counts.fusions++;
    if (s) counts.fusionsWithASection++;
    else notParsed.push({ what: 'catalogue', name: `fusion ${id}`, file, line: r.line, raw: name, why: `no heading "${name} row" in ${wFile}` });
    for (const p of parents) if (!Object.hasOwn(weapons, p)) notParsed.push({ what: 'catalogue', name: `fusion ${id}: parent ${p}`, file, line: r.line, why: 'the parent is not a base ID of the armoury table' });
  }
  Object.assign(counts, sec);
  return { values: { groups }, provenance: prov, weapons: { values: { weapons, fusions }, provenance: wProv }, counts, notParsed };
}
