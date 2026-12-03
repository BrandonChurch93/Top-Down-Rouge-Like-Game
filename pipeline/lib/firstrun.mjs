// What the first playable run needs, and the rosters of every land, read from the plan by heading.
// pipeline/first-run.where.tsv says where each need stands in the plan (a file and the start of a heading);
// it holds no value of the game. A heading that is gone from the plan fails the build.
// A table cell keeps the plan's own text; a value stands beside it only when the whole cell is one
// (a number, a number with its unit, a list of numbers, a range, clock times). Nothing is guessed.
import { parseValue } from './value.mjs';
import { parseTsv, cmp } from './util.mjs';

export class FirstRunError extends Error {}

const VALUE_KINDS = new Set(['number', 'list', 'range', 'boolean', 'colour', 'map']);
const CLOCK = /^(\d+):([0-5]\d)$/;
export const clock = (s) => { const m = CLOCK.exec(s); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };

export function cell(raw) {
  const out = { raw };
  if (raw === '') return out;
  const times = raw.split(', ').map(clock);
  if (times.every((t) => t !== null)) return { raw, kind: times.length === 1 ? 'clock' : 'clocks', unit: 's', value: times.length === 1 ? times[0] : times };
  const v = parseValue(raw);
  if (v.parsed && VALUE_KINDS.has(v.kind)) {
    out.kind = v.kind; out.value = v.value;
    for (const k of ['unit', 'unitInValue', 'unitsInValue', 'of', 'shape']) if (v[k] !== undefined) out[k] = v[k];
  }
  return out;
}

export function sectionsOf(md, test) {
  const out = [];
  md.headings.forEach((h, i) => {
    if (!test(h)) return;
    let end = md.lines.length;
    for (let j = i + 1; j < md.headings.length; j++) if (md.headings[j].level <= h.level) { end = md.headings[j].line - 1; break; }
    out.push({ heading: h.text, level: h.level, line: h.line, endLine: end });
  });
  return out;
}

export function readSections(file, md, sections, settings, counts) {
  const names = new Set();
  const tables = [], tableProv = [];
  for (const s of sections) {
    for (let n = s.line; n <= s.endLine; n++) {
      for (const m of md.lines[n - 1].matchAll(/`([^`]+)`/g)) if (Object.hasOwn(settings, m[1])) names.add(m[1]);
    }
    for (const t of md.tables) {
      if (t.line < s.line || t.line > s.endLine) continue;
      const rows = t.rows.map((r) => {
        const o = {};
        t.header.forEach((h, i) => {
          const c = cell(r.cells[i] ?? '');
          counts.cells++; if ('value' in c) counts.cellsWithAValue++;
          const key = h === '' || Object.hasOwn(o, h) ? `${h} (column ${i + 1})`.trim() : h;
          o[key] = c;
        });
        return o;
      });
      tables.push({ file, heading: t.section[t.section.length - 1] ?? '', header: t.header, rows });
      tableProv.push({ file, headerLine: t.line, rowLines: t.rows.map((r) => r.line) });
      counts.tables++; counts.rows += rows.length;
    }
  }
  return { names, tables, tableProv };
}

function readRoster(file, md, notParsed) {
  const lands = [], prov = [];
  for (const s of sectionsOf(md, (h) => h.level === 2 && /^Land \d+: /.test(h.text))) {
    const m = /^Land (\d+): (.+?) \(([A-Z]+\d+)(?:, [^)]*)?\)$/.exec(s.heading);
    if (!m) { notParsed.push({ what: 'roster', name: s.heading, file, line: s.line, why: 'the land heading is not "Land <n>: <name> (<code>)"' }); continue; }
    const land = { number: Number(m[1]), name: m[2], code: m[3], bodies: [] };
    const landProv = { file, line: s.line, bodies: [] };
    for (const b of sectionsOf(md, (h) => h.level === 4 && h.line > s.line && h.line <= s.endLine)) {
      const hm = /^(\d+)\. (.+?)(?: \((.+)\))?$/.exec(b.heading);
      if (!hm) { notParsed.push({ what: 'roster', name: b.heading, file, line: b.line, why: 'the body heading is not "<n>. <name>"' }); continue; }
      const body = { number: Number(hm[1]), name: hm[2], ...(hm[3] ? { note: hm[3] } : {}), fields: {}, lines: {} };
      const bp = { name: body.name, line: b.line, fields: 0, lines: {} };
      for (let n = b.line + 1; n <= b.endLine; n++) {
        const line = md.lines[n - 1];
        if (!line.startsWith('- ')) continue;
        if (line.startsWith('- Land: ') && !bp.fields) {
          bp.fields = n;
          for (const part of line.slice(2).split(' | ')) {
            const i = part.indexOf(': ');
            if (i < 0) { notParsed.push({ what: 'roster', name: `${body.name}: ${part}`, file, line: n, why: 'a field with no "<label>: <value>"' }); continue; }
            body.fields[part.slice(0, i)] = { raw: part.slice(i + 2).trim() };
          }
          continue;
        }
        const lm = /^- ([^:(]+?)(?: \(([^)]*)\))?: (.*)$/.exec(line);
        if (lm) { body.lines[lm[1]] = { ...(lm[2] ? { note: lm[2] } : {}), raw: lm[3] }; bp.lines[lm[1]] = n; }
      }
      const f = body.fields;
      if (f['First met']) {
        const fm = /^Level (\d+)$/.exec(f['First met'].raw);
        if (fm) f['First met'].level = Number(fm[1]);
        else notParsed.push({ what: 'roster', name: `${body.name}: First met`, file, line: bp.fields, raw: f['First met'].raw, why: 'not "Level <n>"' });
      }
      if (f.Size) {
        const sm = /^(\d+(?:\.\d+)?)x(?: (.+))?$/.exec(f.Size.raw);
        if (sm) { f.Size.times = Number(sm[1]); if (sm[2]) f.Size.note = sm[2]; }
        else notParsed.push({ what: 'roster', name: `${body.name}: Size`, file, line: bp.fields, raw: f.Size.raw, why: 'not "<number>x"' });
      }
      if (f.Stats) {
        const classes = {};
        let ok = true;
        for (const piece of f.Stats.raw.split(', ')) {
          const pm = /^([A-Z][a-z]+) (health|damage|speed|gait)(?: (.+))?$/.exec(piece);
          if (!pm) { ok = false; break; }
          classes[pm[2]] = { class: pm[1], ...(pm[3] ? { note: pm[3] } : {}) };
        }
        if (ok) f.Stats.classes = classes;
        else notParsed.push({ what: 'roster', name: `${body.name}: Stats`, file, line: bp.fields, raw: f.Stats.raw, why: 'not a list of "<Class> health|damage|speed|gait"' });
      }
      land.bodies.push(body); landProv.bodies.push(bp);
    }
    lands.push(land); prov.push(landProv);
  }
  return { lands, prov };
}

/** The boss and giant cards of one land: every heading "<name> (<role>)" or "<name> (giant of <behaviour>)" of its card file. */
export function readCards(byPath, planDir, code, roles, settings, counts) {
  const cardPath = [...byPath.keys()].filter((p) => p.startsWith(`${planDir}/boss-cards/${code}-`));
  if (cardPath.length !== 1) throw new FirstRunError(`${cardPath.length} boss card files for ${code}`);
  const cardMd = byPath.get(cardPath[0]);
  const out = [];
  for (const s of sectionsOf(cardMd, (h) => (h.level === 2 || h.level === 3) && / \([^)]+\)$/.test(h.text))) {
    const m = /^(.+) \(([^)]+)\)$/.exec(s.heading);
    const giant = /^giant of (?:the )?(.+?)(?:, LR\d+)?$/.exec(m[2]);
    if (!giant && !roles.includes(m[2])) continue;
    const r = readSections(cardPath[0], cardMd, [s], settings, counts);
    out.push({ value: { name: m[1], ...(giant ? { giantOf: giant[1] } : { role: m[2] }), settings: [...r.names].sort(cmp), tables: r.tables }, prov: { file: cardPath[0], heading: s.heading, line: s.line, endLine: s.endLine, tables: r.tableProv } });
  }
  return out;
}

/** The card of the land for a giant named by a behaviour word ("Swarmer", "Heavy", "Charger"): the one card whose behaviour is it or holds it as a word. */
export function giantCard(cards, word) {
  const hit = cards.filter((c) => c.value.giantOf && (c.value.giantOf === word || c.value.giantOf.split(' ').includes(word)));
  return hit.length === 1 ? hit[0] : null;
}

export function readFirstRun(mds, planDir, settings, where, opt = { land: 1, level: 1 }) {
  const notParsed = [];
  const counts = { needs: 0, sections: 0, tables: 0, rows: 0, cells: 0, cellsWithAValue: 0, settingsNamed: 0 };
  const byPath = new Map(mds.map((x) => [x.path, x.md]));
  const get = (rel) => {
    const md = byPath.get(`${planDir}/${rel}`);
    if (!md) throw new FirstRunError(`first run: the plan file ${planDir}/${rel} is not read`);
    return md;
  };
  const needs = {}, prov = {};
  const add = (need, rel, test, label) => {
    const md = get(rel), file = `${planDir}/${rel}`;
    const secs = sectionsOf(md, test);
    if (!secs.length) throw new FirstRunError(`first run: no heading ${label} in ${file}`);
    const r = readSections(file, md, secs, settings, counts);
    const n = (needs[need] ??= { where: [], settings: new Set(), tables: [] });
    const p = (prov[need] ??= { sections: [], tables: [] });
    for (const s of secs) { n.where.push({ file, heading: s.heading }); p.sections.push({ file, heading: s.heading, line: s.line, endLine: s.endLine }); counts.sections++; }
    for (const x of r.names) n.settings.add(x);
    n.tables.push(...r.tables); p.tables.push(...r.tableProv);
    return secs;
  };
  const rows = parseTsv(where.text);
  if (rows.header.join('\t') !== 'need\tplan_file\theading_starts') throw new FirstRunError(`${where.path}: the header must be need, plan_file, heading_starts`);
  for (const r of rows.rows) {
    const [need, planFile, starts] = r.cells;
    if (!need || !planFile || !starts) throw new FirstRunError(`${where.path} line ${r.line}: three columns are needed`);
    add(need, planFile, (h) => h.text.startsWith(starts), `starting "${starts}" (${where.path} line ${r.line})`);
  }

  // The rosters of every land, then the asked land and level.
  const rosterFile = `${planDir}/ENEMIES-rosters.md`;
  const roster = readRoster(rosterFile, get('ENEMIES-rosters.md'), notParsed);
  const land = roster.lands.find((l) => l.number === opt.land);
  if (!land) throw new FirstRunError(`first run: no land ${opt.land} in ${rosterFile}`);
  const landProv = roster.prov[roster.lands.indexOf(land)];
  const landHead = (h) => h.level === 2 && h.text.startsWith(`Land ${opt.land}: `);
  add('levelEnemies', 'ENEMIES-rosters.md', (h) => h.level === 2 && /^Shared roster rules/.test(h.text), 'starting "Shared roster rules"');
  add('levelEnemies', 'ENEMIES-elites.md', (h) => h.level === 2 && /^Shared rules for all/.test(h.text), 'starting "Shared rules for all"');
  add('levelEnemies', 'ENEMIES-elites.md', landHead, `"Land ${opt.land}: "`);
  const met = land.bodies.map((b, i) => [b, landProv.bodies[i]]).filter(([b]) => b.fields['First met']?.level <= opt.level);
  needs.levelEnemies.land = { number: land.number, name: land.name, code: land.code };
  needs.levelEnemies.level = opt.level;
  needs.levelEnemies.bodies = met.map(([b]) => b);
  prov.levelEnemies.land = { file: rosterFile, line: landProv.line };
  prov.levelEnemies.bodies = met.map(([, p]) => p);

  // The bosses of that level: the land's order, its six bodies, and their cards.
  const bossFile = `${planDir}/ENEMIES-bosses.md`, bossMd = get('ENEMIES-bosses.md');
  const inLand = new RegExp(`\\(land ${opt.land}\\)$`);
  const orderSecs = add('levelBosses', 'ENEMIES-bosses.md', (h) => /^Order for /.test(h.text) && inLand.test(h.text), `"Order for ... (land ${opt.land})"`);
  add('levelBosses', 'ENEMIES-bosses.md', (h) => /^4\.\d+ /.test(h.text) && inLand.test(h.text), `"4.n ... (land ${opt.land})"`);
  const roleTable = bossMd.tables.find((t) => t.header[0] === 'Role' && t.section.some((x) => /^4\.\d+ /.test(x) && inLand.test(x)));
  if (!roleTable) throw new FirstRunError(`first run: no table of roles for land ${opt.land} in ${bossFile}`);
  const cards = readCards(byPath, planDir, land.code, roleTable.rows.map((r) => r.cells[0]), settings, counts);
  // "Giant S, Giant F and Giant C are the land's Giant Swarmer, ..." : the plan's own sentence says which giant a short name is.
  const giants = {};
  let giantLine = 0;
  for (const s of orderSecs) for (let n = s.line; n <= s.endLine && !giantLine; n++) {
    const m = /(Giant \w), (Giant \w) and (Giant \w) are the land's Giant ([A-Za-z ]+), Giant ([A-Za-z ]+) and its third giant \(([A-Za-z ]+), or ([A-Za-z ]+) where it has none\)/.exec(bossMd.lines[n - 1]);
    if (m) { giants[m[1]] = [m[4]]; giants[m[2]] = [m[5]]; giants[m[3]] = [m[6], m[7]]; giantLine = n; }
  }
  const orderTable = bossMd.tables.find((t) => orderSecs.some((s) => t.line >= s.line && t.line <= s.endLine) && t.header[0] === 'Level');
  const row = orderTable?.rows.find((r) => r.cells[0] === String(opt.level));
  if (!row) throw new FirstRunError(`first run: no row of level ${opt.level} in the order of land ${opt.land} (${bossFile})`);
  const fights = [];
  orderTable.header.forEach((h, i) => {
    if (!/ boss$/.test(h) || !row.cells[i]) return;
    const raw = row.cells[i];
    const m = /^(\d+:[0-5]\d) (.+?)(\+?)$/.exec(raw);
    if (!m) { notParsed.push({ what: 'first run', name: `level ${opt.level}, ${h}`, file: bossFile, line: row.line, raw, why: 'not "<m:ss> <who>"' }); return; }
    const fight = { slot: h, raw, at_s: clock(m[1]), who: m[2], strongerForm: m[3] === '+' };
    let card = cards.find((c) => c.value.role === m[2]);
    if (!card && giants[m[2]]) {
      for (const cand of giants[m[2]]) {
        const hit = giantCard(cards, cand);
        if (hit) { card = hit; fight.whoInFull = `Giant ${cand}`; break; }
      }
    }
    if (card) { fight.body = card.value.name; fight.card = cards.indexOf(card); }
    else notParsed.push({ what: 'first run', name: `level ${opt.level}, ${h}: ${m[2]}`, file: bossFile, line: row.line, raw, why: 'no one card of the land for this fight' });
    fights.push(fight);
  });
  Object.assign(needs.levelBosses, {
    land: needs.levelEnemies.land, level: opt.level,
    order: Object.fromEntries(orderTable.header.map((h, i) => [h, cell(row.cells[i] ?? '')])),
    fights, giantNames: giants, cards: cards.map((c) => c.value),
  });
  Object.assign(prov.levelBosses, { order: { file: bossFile, line: row.line }, giantNames: { file: bossFile, line: giantLine }, cards: cards.map((c) => c.prov) });

  const values = {};
  for (const [k, n] of Object.entries(needs)) { values[k] = { ...n, settings: [...n.settings].sort(cmp) }; counts.settingsNamed += n.settings.size; }
  counts.needs = Object.keys(values).length;
  counts.levelBodies = met.length; counts.levelFights = fights.length; counts.bossCards = cards.length;
  counts.rosterLands = roster.lands.length; counts.rosterBodies = roster.lands.reduce((n, l) => n + l.bodies.length, 0);
  return { values, provenance: prov, counts, notParsed, byPath, rosterLands: roster.lands, rosters: { values: { lands: roster.lands }, provenance: { lands: roster.prov } } };
}
