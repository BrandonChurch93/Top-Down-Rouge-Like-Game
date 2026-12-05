// The Siege-Breaker Ogre's ENTRY in the iPad and the two phones (the mapper's row O392: "On the upright phone the
// Ogre's entry is off the screen"), measured on rides of the painter's own, each begun in its window's own shape:
// the rides src/world/bodies/big/dev/window-moments.mjs keeps under out/work/giants/window/ (it must be run first).
//   node assets-src/body-la1-siege-breaker-ogre/entry-measure.mjs
// It plays each ride in the rules alone and reads, from the first step at which the fight's body is the Ogre: where
// he stands from the view's middle, how far the body AS PAINTED (src/world/bodies/big/tops.json: the farthest side
// and top of any of his frames, so the measure is of his widest frame, not of the frame drawn at that step) passes
// the window's side and the top strip, and the first step at which he is whole inside. It writes
// proof/entry-measures.json and, of the upright phone, two stills by tools/view.mjs (unedited) under
// out/work/giants/entry/: the first step and the first step whole inside. entry-proof.py lays the sheet.
// Reads no clock and no random number. No number of the game is typed.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { at } from '../../tools/lib.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';

const PART = 'body-la1-siege-breaker-ogre';
const RIDES = 'out/work/giants/window';
const OUT = 'out/work/giants/entry';
const WINDOWS = { ipad: 'la1-1-none-seed-0-ipad.json', phoneUpright: 'la1-1-none-seed-0-phone-upright.json', phoneSideways: 'la1-1-none-seed-0-phone-sideways.json' };
const STILLS_OF = 'phoneUpright';
const look = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts[PART].look;
const top = JSON.parse(readFileSync(at('src/world/bodies/big/tops.json'), 'utf8')).parts[PART];
const r2 = (n) => Math.round(n * 100) / 100;
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');

const rules = await openRules();
const facts = { part: PART, look, painted: { sideL: top.sideL, topL: top.topL }, windows: {} };
try {
  const { sim, data } = rules;
  for (const [window, name] of Object.entries(WINDOWS)) {
    const path = `${RIDES}/${name}`;
    if (!existsSync(at(path))) throw new Error(`entry measure: ${path} is not there: run src/world/bodies/big/dev/window-moments.mjs first`);
    const bytes = readFileSync(at(path));
    const replay = JSON.parse(bytes.toString('utf8'));
    if (replay.dataHash !== data.hash) throw new Error(`entry measure: ${path} is of data ${String(replay.dataHash).slice(0, 8)}, this tree's is ${data.hash.slice(0, 8)}`);
    const by = new Map();
    for (const i of replay.inputs) { if (!by.has(i.tick)) by.set(i.tick, []); by.get(i.tick).push(i); }
    const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit });
    const strip = replay.start.view.hudTop / replay.start.view.h;
    let first = null, whole = null;
    for (let s = 1; s <= replay.steps && whole === null; s++) {
      run.step(by.get(s - 1) ?? []);
      const st = run.state;
      const e = st.boss ? st.enemies.find((x) => x.id === st.boss.enemyId && x.body === look) : null;
      if (!e) continue;
      const v = st.view, hud = strip * v.h, dx = e.pos.x - v.x, dy = e.pos.y - v.y;
      const side = Math.abs(dx) + top.sideL - v.w / 2, up = (-v.h / 2 + hud) - (dy - top.topL), down = dy - v.h / 2;
      const row = { step: s, tick: st.clock.tick, stage: st.boss.stage, view: { w: r2(v.w), h: r2(v.h), hudTop: r2(hud) }, fromMiddleL: { x: r2(dx), y: r2(dy) }, pastSideL: r2(side), pastStripL: r2(up), pastBottomL: r2(down), whole: side <= 0 && up <= 0 && down <= 0 };
      if (first === null) first = row;
      if (row.whole) whole = row;
    }
    if (first === null) throw new Error(`entry measure: ${window}: the Ogre is the fight's body at no step of ${path}`);
    facts.windows[window] = { ride: path, rideSha256: sha(bytes), seed: replay.seed, steps: replay.steps, first, whole, stepsToWhole: whole ? whole.step - first.step : null };
    console.log(`entry measure: ${window}: first step ${first.step} (tick ${first.tick}): ${first.fromMiddleL.x} L, ${first.fromMiddleL.y} L from the view's middle of ${first.view.w} x ${first.view.h} L; his widest frame ${first.pastSideL > 0 ? `passes the side by ${first.pastSideL} L` : `stands ${-first.pastSideL} L inside the side`}; ${whole ? `whole inside from step ${whole.step}, ${whole.step - first.step} steps on` : 'NEVER whole inside in this ride'}`);
  }
} finally { await rules.close?.(); }

mkdirSync(at(OUT), { recursive: true });
const w = facts.windows[STILLS_OF];
facts.stills = [];
for (const [what, row] of [['first', w.first], ['whole', w.whole]]) {
  if (!row) continue;
  const made = spawnSync(process.execPath, [at('tools/view.mjs'), '--replay', w.ride, '--tick', String(row.step), '--window', STILLS_OF, '--out', OUT], { cwd: at('.'), encoding: 'utf8', maxBuffer: 1 << 26 });
  const file = `${OUT}/${WINDOWS[STILLS_OF].replace('.json', '')}-s${row.step}-${STILLS_OF}.png`;
  if (made.status !== 0 || !existsSync(at(file))) { console.error(`entry measure: tools/view.mjs wrote no still of step ${row.step} (exit ${made.status}): ${(made.stderr || made.stdout).trim().split('\n').slice(-3).join(' | ')}`); process.exit(1); }
  facts.stills.push({ what, window: STILLS_OF, step: row.step, file, sha256: sha(readFileSync(at(file))) });
  console.log(`entry measure: ${STILLS_OF}: the still of step ${row.step} (${what}): ${file}`);
}
mkdirSync(at(`assets-src/${PART}/proof`), { recursive: true });
writeFileSync(at(`assets-src/${PART}/proof/entry-measures.json`), `${JSON.stringify(facts, null, 2)}\n`);
console.log(`entry measure: assets-src/${PART}/proof/entry-measures.json written`);
