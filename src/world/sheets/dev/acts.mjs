// Which body says which act on the committed rides: every ride under judged/ and replays/ is played by the
// real rules (no page, no picture), and each act a body's `Enemy.act` names is counted once (one body, one
// act's first tick), by form, body, state and card. It answers "does this body ever tell on a ride we hold":
// the tell tool (tell.mjs) can only picture an act that a committed ride plays.
//   node src/world/sheets/dev/acts.mjs                       every ride, every form
//   --body enemy_la1_boar_raider --form elite --state tell   the rows that hold these words alone
//   --ride la1-5-none-seed-20261205-wide                     the rides alone whose path holds the word
//   --out <file.json>                                        the table as a record (its folder is made first)
// It reads no clock and no random number of its own: a ride is its file's seed, start and inputs.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { createServer } from 'vite';
import { args, at, ROOT } from '../../../../tools/lib.mjs';

const a = args();
const rides = ['judged', 'replays'].flatMap((d) => readdirSync(at(d)).filter((n) => n.endsWith('.json')).sort().map((n) => `${d}/${n}`)).filter((p) => typeof a.ride !== 'string' || p.includes(a.ride));
// the record's folder before the first ride: a run of many minutes must not fall at its last line (Dec 12, 2026)
if (typeof a.out === 'string') mkdirSync(dirname(at(a.out)), { recursive: true });
const server = await createServer({ configFile: false, root: ROOT, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true }, cacheDir: at('out/work/sheets/.vite-acts') });
let failed = false;
try {
  const { buildModules, createSim } = await server.ssrLoadModule('/src/sim/index.ts');
  const table = [];
  for (const path of rides) {
    const file = JSON.parse(readFileSync(at(path), 'utf8'));
    const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { buildCommit: file.buildCommit ?? '' });
    const inputs = new Map();
    for (const { tick, ...body } of file.inputs) inputs.set(tick, [...(inputs.get(tick) ?? []), body]);
    const told = new Set(), rows = new Map(), bodies = new Map();
    let played = 0;
    for (; played < file.steps && sim.state.run.end === null; played++) {
      sim.step(inputs.get(played) ?? []);
      for (const e of sim.state.enemies) {
        const who = `${e.form}\t${e.body}`;
        if (!bodies.has(who)) bodies.set(who, new Set());
        bodies.get(who).add(e.id);
        if (!e.act) continue;
        const key = `${e.id}:${e.act.state}:${e.act.since}`;
        if (told.has(key)) continue;
        told.add(key);
        const row = `${who}\t${e.act.state}\t${e.act.card}`;
        const r = rows.get(row) ?? { n: 0, first: e.act.since };
        r.n++;
        rows.set(row, r);
      }
    }
    // the ride is the file's own where its last checkpoint is the run's
    const mine = sim.state.log.checkpoints, last = file.checkpoints[file.checkpoints.length - 1];
    const held = mine.filter((c) => file.checkpoints.some((f) => f.tick === c.tick && f.hash === c.hash)).length;
    console.log(`acts: ${path}: ${played} steps of ${file.steps} played, end ${JSON.stringify(sim.state.run.end)}; ${held} of the run's ${mine.length} checkpoints are the file's (the file holds ${file.checkpoints.length}, its last at tick ${last?.tick})`);
    if (held !== mine.length || mine.length !== file.checkpoints.length) { failed = true; console.error(`acts: FAULT ${path}: the run is not the file's ride`); }
    for (const [who, ids] of [...bodies].sort()) {
      const [form, body] = who.split('\t');
      const acts = [...rows].filter(([k]) => k.startsWith(`${who}\t`)).map(([k, r]) => ({ state: k.split('\t')[2], card: k.split('\t')[3], acts: r.n, first: r.first }));
      table.push({ ride: path, form, body, bodies: ids.size, acts });
    }
  }
  const want = (row) => (typeof a.body !== 'string' || row.body === a.body) && (typeof a.form !== 'string' || row.form === a.form);
  for (const row of table.filter(want)) {
    const acts = row.acts.filter((x) => typeof a.state !== 'string' || x.state === a.state);
    console.log(`acts: ${row.ride}: ${row.bodies} of ${row.body}, form ${row.form}: ${acts.length ? acts.map((x) => `${x.acts} "${x.state}" of "${x.card}" (first tick ${x.first})`).join('; ') : `no act${typeof a.state === 'string' ? ` "${a.state}"` : ''}`}`);
  }
  if (typeof a.out === 'string') writeFileSync(at(a.out), JSON.stringify({ made: `node src/world/sheets/dev/acts.mjs${typeof a.ride === 'string' ? ` --ride ${a.ride}` : ''}${typeof a.body === 'string' ? ` --body ${a.body}` : ''}${typeof a.form === 'string' ? ` --form ${a.form}` : ''}${typeof a.state === 'string' ? ` --state ${a.state}` : ''} --out ${a.out}`, head: spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim(), rides, table: table.filter(want) }, null, 2) + '\n');
} catch (e) {
  failed = true;
  console.error(`acts: ${e.stack ?? e}`);
} finally {
  await server.close();
}
process.exit(failed ? 1 : 0);
