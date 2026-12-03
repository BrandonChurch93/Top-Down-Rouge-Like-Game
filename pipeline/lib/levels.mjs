// The levels of every land (which boss stands on which level, at what time) and the boss cards of every land,
// read from the plan's order tables, its tables of roles and its boss card files. Nothing is guessed:
// a fight whose card is not found is listed, with its plan file and line.
import { cell, clock, sectionsOf, readSections, readCards, giantCard } from './firstrun.mjs';
import { cmp } from './util.mjs';

export function readLevels(byPath, planDir, rosterLands, settings) {
  const file = `${planDir}/ENEMIES-bosses.md`, md = byPath.get(file);
  const notParsed = [];
  const counts = { lands: 0, levels: 0, fights: 0, fightsWithACard: 0, lordFights: 0, lords: 0, bossBodies: 0, cards: 0, tables: 0, rows: 0, cells: 0, cellsWithAValue: 0, sections: 0 };
  const lands = [], prov = [], cardsOut = {}, cardsProv = {};
  for (const s of sectionsOf(md, (h) => /^Order for .+ \(land \d+\)$/.test(h.text))) {
    const hm = /^Order for (.+) \(land (\d+)\)$/.exec(s.heading);
    const number = Number(hm[2]);
    const code = rosterLands.find((l) => l.number === number)?.code;
    const land = { number, name: hm[1], ...(code ? { code } : {}), bosses: [], levels: [] };
    const lp = { file, order: s.line, levels: [] };
    // The six bodies of the land, by role.
    const roleTable = md.tables.find((t) => t.header[0] === 'Role' && t.section.some((x) => new RegExp(`^4\\.\\d+ .*\\(land ${number}\\)$`).test(x)));
    const roles = roleTable ? roleTable.rows.map((r) => r.cells[0]) : [];
    if (roleTable) {
      lp.roles = { headerLine: roleTable.line, rowLines: roleTable.rows.map((r) => r.line) };
      for (const r of roleTable.rows) { land.bosses.push(Object.fromEntries(roleTable.header.map((h, i) => [h, { raw: r.cells[i] ?? '' }]))); counts.bossBodies++; }
    } else notParsed.push({ what: 'levels', name: `land ${number}: the table of roles`, file, line: s.line, why: 'no table with the header Role under a heading "4.n ... (land n)"' });
    let cards = [];
    if (code) {
      cards = readCards(byPath, planDir, code, roles, settings, counts);
      cardsOut[code] = cards.map((c) => c.value); cardsProv[code] = cards.map((c) => c.prov);
      counts.cards += cards.length;
    }
    // "Giant S, Giant F and Giant C are the land's Giant Swarmer, ...": the plan's own sentence for the short names.
    const short = {};
    for (let n = s.line; n <= s.endLine; n++) {
      const m = /(Giant \w), (Giant \w) and (Giant \w) are the land's Giant ([A-Za-z ]+), Giant ([A-Za-z ]+) and its third giant \(([A-Za-z ]+), or ([A-Za-z ]+) where it has none\)/.exec(md.lines[n - 1]);
      if (m) { short[m[1]] = [m[4]]; short[m[2]] = [m[5]]; short[m[3]] = [m[6], m[7]]; lp.giantNames = n; break; }
    }
    const table = md.tables.find((t) => t.line >= s.line && t.line <= s.endLine && t.header[0] === 'Level');
    if (!table) { notParsed.push({ what: 'levels', name: `land ${number}: the order`, file, line: s.line, why: 'no table with the header Level' }); continue; }
    const levels = new Map();
    const level = (raw, line) => {
      const n = Number(raw);
      if (!Number.isInteger(n) || String(n) !== raw) { notParsed.push({ what: 'levels', name: `land ${number}: level`, file, line, raw, why: 'the level is not a whole number' }); return null; }
      if (!levels.has(n)) { levels.set(n, { level: n, fights: [] }); lp.levels.push({ level: n, lines: [] }); }
      const p = lp.levels.find((x) => x.level === n);
      if (!p.lines.includes(line)) p.lines.push(line);
      return levels.get(n);
    };
    const join = (fight, line, name) => {
      counts.fights++;
      let card = fight.body ? cards.find((c) => c.value.name === fight.body) : null;
      if (!card && fight.role) card = cards.find((c) => c.value.role === fight.role) ?? null;
      if (!card && fight.giantOf) for (const w of fight.giantOf) { card = giantCard(cards, w); if (card) break; }
      if (card) { fight.card = cards.indexOf(card); fight.cardName = card.value.name; counts.fightsWithACard++; }
      else if (fight.lord) counts.lordFights++;
      else notParsed.push({ what: 'levels', name, file, line, raw: fight.raw, why: 'no one card of the land for this fight' });
    };
    const isByColumns = table.header.some((h) => / boss$/.test(h));
    for (const r of table.rows) {
      const lv = level(r.cells[0], r.line);
      if (!lv) continue;
      if (isByColumns) {
        table.header.forEach((h, i) => {
          const raw = r.cells[i] ?? '';
          if (/ boss$/.test(h)) {
            if (!raw) return;
            const m = /^(\d+:[0-5]\d) (.+?)(\+?)$/.exec(raw);
            if (!m) { notParsed.push({ what: 'levels', name: `land ${number} level ${lv.level}, ${h}`, file, line: r.line, raw, why: 'not "<m:ss> <who>"' }); return; }
            const fight = { slot: h, raw, at_s: clock(m[1]), who: m[2], strongerForm: m[3] === '+' };
            if (roles.includes(m[2])) fight.role = m[2];
            else if (short[m[2]]) fight.giantOf = short[m[2]];
            else if (/\blord$/.test(m[2])) fight.lord = true;
            join(fight, r.line, `land ${number} level ${lv.level}, ${h}: ${m[2]}`);
            lv.fights.push(fight);
          } else if (i > 0) (lv.columns ??= {})[h] = cell(raw);
        });
      } else {
        const at = clock(r.cells[1] ?? '');
        const roleRaw = r.cells[3] ?? '';
        const rm = /^(.+?)(, stronger form)?$/.exec(roleRaw);
        const fight = { raw: r.cells.slice(1).join(' | '), at_s: at, body: r.cells[2] ?? '', who: roleRaw, strongerForm: Boolean(rm[2]) };
        if (at === null) notParsed.push({ what: 'levels', name: `land ${number} level ${lv.level}: clock time`, file, line: r.line, raw: r.cells[1], why: 'not "<m:ss>"' });
        if (roles.includes(rm[1])) fight.role = rm[1];
        else if (/^Giant /.test(rm[1])) fight.giantOf = [rm[1].slice(6)];
        else if (rm[1] === 'Lord') fight.lord = true;
        join(fight, r.line, `land ${number} level ${lv.level}: ${fight.body}`);
        lv.fights.push(fight);
      }
    }
    // The land's lord: the heading "<land>: <lord>" of the lords file, with its attack cards by their headings.
    const lordsFile = `${planDir}/ENEMIES-lords.md`, lordsMd = byPath.get(lordsFile);
    const lordSecs = sectionsOf(lordsMd, (h) => h.level === 2 && h.text.startsWith(`${land.name}: `));
    if (lordSecs.length === 1) {
      const ls = lordSecs[0];
      const r = readSections(lordsFile, lordsMd, [ls], settings, counts);
      const attacks = [], attackLines = [];
      for (const a of sectionsOf(lordsMd, (h) => h.level === 3 && h.line > ls.line && h.line <= ls.endLine)) {
        const am = /^([A-Z]+\d+)\. (.+)$/.exec(a.heading);
        if (am) { attacks.push({ code: am[1], heading: am[2] }); attackLines.push(a.line); }
      }
      land.lord = { name: ls.heading.slice(land.name.length + 2), attacks, settings: [...r.names].sort(cmp), tables: r.tables };
      lp.lord = { file: lordsFile, line: ls.line, endLine: ls.endLine, attackLines, tables: r.tableProv };
      counts.lords++;
    } else notParsed.push({ what: 'levels', name: `land ${number}: the lord`, file: lordsFile, line: 1, why: `${lordSecs.length} headings "${land.name}: <lord>"` });
    land.levels = [...levels.values()];
    counts.levels += land.levels.length; counts.lands++;
    lands.push(land); prov.push(lp);
  }
  return { values: { lands }, provenance: { lands: prov }, cards: { values: cardsOut, provenance: cardsProv }, counts, notParsed };
}
