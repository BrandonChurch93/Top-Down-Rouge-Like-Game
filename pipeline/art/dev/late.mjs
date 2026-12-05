// The bodies a stored ride shows that its level's list does not name (src/world/sheets/levels.ts, needsOf):
// each is asked for by the door at its first sight (src/world/index.ts, `sight`; PACK.md, The groups, "A body
// the list did not name"), on the stand-in until its sheet is decoded. This replays the judged rides under
// Node (no page, no picture) and counts, a ride: the looks and forms of every body that lived on any step,
// the groups of the land's pack they lie in, and those of them the level's list does not load.
// A builder's probe: its figures are STATED until a test holds them.
//
//   node pipeline/art/dev/late.mjs [judged/<ride>.json ...]      default: every ride of judged/
import { readdirSync, readFileSync } from 'node:fs';
import { at } from '../../../tools/lib.mjs';
import { openRules, readReplay, JUDGED_DIR } from '../../../tools/lib/replay-run.mjs';

const rides = process.argv.slice(2).length > 0 ? process.argv.slice(2) : readdirSync(at(JUDGED_DIR)).filter((f) => f.endsWith('.json')).sort().map((f) => `${JUDGED_DIR}/${f}`);
const rules = await openRules();
try {
  const { sim, data } = rules;
  const { groupsOf } = await rules.load('src/world/sheets/levels.ts');
  const { groupOfLine } = await rules.load('src/world/sheets/pack.ts');
  const { bodyLook } = await rules.load('src/scenes/level/kinds.ts');
  for (const ride of rides) {
    let file;
    try { ({ replay: file } = readReplay(ride)); } catch (e) { console.log(`late: ${ride}: not read (${e.message.slice(0, 120)})`); continue; }
    const by = new Map();
    for (const i of file.inputs) { const { tick, ...b } = i; (by.get(tick) ?? by.set(tick, []).get(tick)).push(b); }
    let run;
    try { run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' }); } catch (e) { console.log(`late: ${ride}: not played (${e.constructor.name}: ${e.message.slice(0, 120)})`); continue; }
    const seen = new Map();
    let level = null;
    for (let p = 0; p < file.steps; p++) {
      run.step(by.get(p) ?? []);
      const m = run.state.meta?.level;
      if (level === null && m) level = `LA${m.land}.${m.level}`;
      for (const e of run.state.enemies) { const k = `${e.body}\t${e.form}`; if (!seen.has(k)) seen.set(k, p + 1); }
    }
    const pack = level === null ? null : level.slice(0, level.indexOf('.')).toLowerCase();
    let json = null;
    try { json = JSON.parse(readFileSync(at('public/assets', pack, 'pack.json'), 'utf8')); } catch { /* no pack */ }
    if (json === null || !json.groups) { console.log(`late: ${ride}: level ${level}: its land has no pack with groups`); continue; }
    const loads = groupsOf(json, level) ?? Object.keys(json.groups);
    const rows = [...seen].map(([k, step]) => { const [body, form] = k.split('\t'); const look = bodyLook(body).id; return { body, form, look, step, group: groupOfLine(json, 'enemy', look, form) }; });
    const painted = rows.filter((r) => r.group !== null);
    const lateRows = painted.filter((r) => !loads.includes(r.group));
    const groups = [...new Set(lateRows.map((r) => r.group))];
    console.log(`late: ${ride}: level ${level}, ${file.steps} steps: ${rows.length} bodies by look and form lived, ${painted.length} of them painted in ${new Set(painted.map((r) => r.group)).size} groups; the level's list loads ${loads.length} groups; ASKED LATE ${groups.length} groups${groups.length ? `: ${lateRows.map((r) => `${r.group} (${r.look} ${r.form}, first at step ${r.step})`).join('; ')}` : ''}`);
    const unpainted = rows.filter((r) => r.group === null);
    if (unpainted.length) console.log(`late:   no painted group (stand-ins today): ${unpainted.map((r) => `${r.look} ${r.form}`).join(', ')}`);
  }
} finally { await rules.close(); }
