// A probe and no test: the order of a level's lessons by the director against the plan's table of first
// meetings (game-plan/ENEMIES-behaviours.md, "First meetings in the ten levels of each land"), every land.
//   node tests/lands/la4/probe/lessons.mjs
import { openTs } from '../../../../tools/load-ts.mjs';
const ts = await openTs();
try {
  const director = await ts.load('src/sim/director/index.ts');
  const { buildData } = await ts.load('src/sim/contract/data.ts');
  const tables = (await ts.load('src/data/plan-tables.ts')).planTable('ENEMIES-behaviours').tables;
  const table = tables.find((t) => t.header[0] === 'Land' && t.header.some((h) => /pursuit/.test(h)));
  const data = buildData();
  for (const row of table.rows) {
    const cells = Array.isArray(row) ? row : table.header.map((h) => row[h]?.raw ?? row[h]);
    const code = cells[0];
    for (let n = 1; n < cells.length; n += 1) {
      const level = data.level(`${code}.${n}`);
      const plan = String(cells[n]).split(',').map((s) => s.trim());
      const fresh = director.newRoles(data, level);
      const lessons = director.lessonRoles(data, level);
      const same = JSON.stringify(plan.filter((p) => fresh.includes(p))) === JSON.stringify(fresh.filter((f) => plan.includes(f)));
      console.log(`${code}.${n} plan [${plan.join(' | ')}] new [${fresh.join(' | ')}] lessons [${lessons.join(' | ')}] ${same ? '' : 'ORDER DIFFERS'}`);
    }
  }
} finally { await ts.close?.(); }
