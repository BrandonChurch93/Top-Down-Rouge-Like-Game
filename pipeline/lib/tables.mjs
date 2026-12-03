// Every table of the plan's catalogue files, as the plan's own cells, each row with its line.
// These are not interpreted: a cell is the plan's text. They are the ground the typed views are made from.
const LEFT_OUT = [/\/README\.md$/, /\/LEAD-RULINGS\.md$/, /\/rulings\//, /\/LEAD-NOTES-ROUND2\.md$/, /\/SPINE\.md$/, /\/BOSS-CARD-FORMAT\.md$/, /\/SOUND\.md$/, /\/sound\//, /\/GAME-PLAN-text\.md$/];

export function readPlanTables(mds, planDir) {
  const values = {}, provenance = {};
  let count = 0, rows = 0;
  const leftOut = [];
  for (const { path, md } of mds) {
    if (LEFT_OUT.some((re) => re.test(path))) { leftOut.push(path); continue; }
    if (!md.tables.length) continue;
    const slug = path.slice(planDir.length + 1).replace(/\.md$/, '').replace(/\//g, '--');
    values[slug] = { file: path, tables: md.tables.map((t) => ({ id: `L${t.line}`, section: t.section, header: t.header, rows: t.rows.map((r) => r.cells) })) };
    provenance[slug] = { file: path, tables: Object.fromEntries(md.tables.map((t) => [`L${t.line}`, { headerLine: t.line, rowLines: t.rows.map((r) => r.line) }])) };
    count += md.tables.length;
    rows += md.tables.reduce((n, t) => n + t.rows.length, 0);
  }
  return { values, provenance, count, rows, leftOut };
}
