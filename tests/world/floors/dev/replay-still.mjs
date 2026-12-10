// Stills of the REAL game, its interface ON and OFF, at the steps of a kept ride where a boss's Runner flees, rides
// for his ring's gate and gets away: the game's own page (the source served, or the built site), read through
// window.showcase alone (src/capture/game-interface.ts: loadReplay, toTick, gameState, gamePng, layout). No dev
// page, no stand-in and no second drawing path: what is written is the game's own picture of a ride a rider made.
//   node tools/judged.mjs --ride LA1.6 --rider all --window wide,phoneUpright --seed 20261202 --out out/work/floors/runner-ride
//   node tests/world/floors/dev/replay-still.mjs --rides out/work/floors/runner-ride --level LA1.6 --source --pack out/work/floors/assets
//   --rides <dir>    the folder of the kept rides (rides.json and each window's replay): NOT committed, not stored
//   --level LA1.6    --windows wide,phoneUpright   each window plays the ride kept IN THAT WINDOW
//   --out out/work/floors/runner-gate
//   --after 1        the last still lies so many seconds of the rules' clock after the step he got away
//   --source, --pack <dir>   as game-still.mjs: the page from the source, its packs from a folder of out/
// THE STEPS ARE FOUND IN THE PAGE, by the rules' own state at each step of the ride (state.boss: the fight's stage,
// its ring, and the Runner's own phase, src/sim/boss/runner.ts RunnerPhase): the middle of his first flight (`run`),
// the first, the middle and the last step of `gate`, the step he is gone, and --after seconds on. At each a still
// with the interface and one without it; and, for a reading of the scene's shake FROM THE PICTURE, the still without
// the interface of the step before (the sheet's script sets the two against the view's own move).
// A step is the count of the replay's steps (the page's toTick, clock `step`). It reads no clock of the machine but
// to say how long it took. FACTS.json says what the rules hold at each still: STATED, until read from the still.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { args, at } from '../../../../tools/lib.mjs';
import { ensureBuilt, launch, pngBytes, serveDist } from '../../../../tools/browser.mjs';
import { call, loadRide, openGamePage, sha256, windowsAsked } from '../../../../tools/lib/game-page.mjs';
import { serveSource } from './source-site.mjs';

const a = args();
const RIDES = typeof a.rides === 'string' ? a.rides : null;
const level = typeof a.level === 'string' ? a.level : null;
if (RIDES === null || level === null) { console.error('replay still: name the folder of the kept rides and the level, --rides <dir> --level <id>'); process.exit(1); }
const windows = windowsAsked(typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright']);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/runner-gate';
const afterS = typeof a.after === 'string' ? Number(a.after) : 1;
const FROM_SOURCE = Boolean(a.source);
const PACK_DIR = typeof a.pack === 'string' ? a.pack : null;
if (PACK_DIR !== null && !FROM_SOURCE) { console.error('replay still: --pack goes with --source (a built site holds its own packs)'); process.exit(1); }
const NEEDS = ['loadReplay', 'toTick', 'gameState', 'gamePng', 'layout', 'run'];
const record = JSON.parse(readFileSync(at(`${RIDES}/rides.json`), 'utf8'));

/** In the page: the ride stepped from where it stands to `last` at the most, a step at a time; each change of the fight's words is kept. */
const SCAN = ([last]) => {
  const show = window.showcase;
  const words = (s) => {
    const f = s.boss;
    if (f === null) return 'none';
    // The role's own bag in the fight's (src/sim/boss/index.ts: fight.own[role.key]; a Runner's is RunnerOwn): its phase.
    const bag = Object.values(f.own ?? {}).find((v) => v !== null && typeof v === 'object' && !Array.isArray(v) && typeof v.phase === 'string');
    return `${f.card}|${f.stage}|${bag ? bag.phase : ''}|${f.ring === null ? 'no ring' : 'ring'}`;
  };
  const changes = [];
  let was = null;
  let now = show.run();
  for (let step = now.step; step <= last; step++) {
    if (step > now.step) now = show.toTick(step);
    const s = show.gameState();
    if (s === null || s.run.end !== null) { changes.push({ step, words: 'the ride ended' }); break; }
    const w = words(s);
    if (w !== was) {
      changes.push({ step, tick: s.clock.tick, words: w });
      // The scan ends at the first change after a phase `gate`: the Runner is gone, or he was felled in the gate.
      if (was !== null && was.split('|')[2] === 'gate') break;
      was = w;
    }
  }
  return changes;
};

/** In the page: what the rules hold now, for a still's record. */
const READ = () => {
  const s = window.showcase.gameState();
  const f = s.boss;
  const he = f === null ? null : s.enemies.find((e) => e.id === f.enemyId) ?? null;
  const bag = f === null ? undefined : Object.values(f.own ?? {}).find((v) => v !== null && typeof v === 'object' && !Array.isArray(v) && typeof v.phase === 'string');
  return {
    step: s.run.gateTick, tick: s.clock.tick,
    overlay: s.run.overlay === null ? null : s.run.overlay.kind, paused: s.run.pause !== null,
    rider: { x: s.rider.pos.x, y: s.rider.pos.y, hp: s.rider.hp, maxHp: s.rider.maxHp },
    view: { x: s.view.x, y: s.view.y, w: s.view.w, h: s.view.h, zoom: s.view.zoom, hudTop: s.view.base.hudTop },
    fight: f === null ? null : {
      card: f.card, stage: f.stage, framePhase: typeof f.own.phase === 'string' ? f.own.phase : null, phase: bag ? bag.phase : null, pose: f.pose ?? null,
      ring: f.ring === null ? null : { ...f.ring }, gate: bag && bag.gate ? { ...bag.gate } : null,
      body: he === null ? null : { id: he.id, body: he.body, x: he.pos.x, y: he.pos.y, radius: he.radius, hp: he.hp, maxHp: he.maxHp },
    },
    gates: (s.field.solids ?? []).filter((q) => q.class === 'gate').map((q) => ({ id: q.id, shape: { ...q.shape } })),
    enemies: s.enemies.length,
  };
};

if (!FROM_SOURCE) ensureBuilt();
const site = FROM_SOURCE ? await serveSource({ root: at('.'), configFile: at('vite.config.ts'), cacheDir: at(`${OUT}/.vite`), packs: PACK_DIR === null ? null : at(PACK_DIR) }) : await serveDist();
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const facts = { made: `node tests/world/floors/dev/replay-still.mjs ${process.argv.slice(2).join(' ')}`, level, rides: RIDES, browser: version, drawing, windows: {} };
try {
  mkdirSync(at(OUT), { recursive: true });
  for (const win of windows) {
    const began = process.hrtime.bigint();
    const kept = record.rides.find((r) => r.level === level && r.window === win.name);
    if (!kept) throw new Error(`${RIDES}/rides.json holds no ride of ${level} in ${win.name}`);
    const replay = JSON.parse(readFileSync(at(`${RIDES}/${kept.file}`), 'utf8'));
    const hz = Math.round(kept.steps / kept.lengthSeconds);
    const p = await openGamePage(browser, site.url, win, { needs: NEEDS });
    try {
      await loadRide(p.page, replay);
      // THE FIRST FIGHT OF A RUNNER THAT ENDS BY HIS GETTING AWAY: found by the fight's words at each step.
      const changes = await p.page.evaluate(SCAN, [kept.steps - 1]);
      const phaseOf = (c) => c.words.split('|')[2] ?? '';
      const stageOf = (c) => c.words.split('|')[1] ?? '';
      const gateAt = changes.findIndex((c) => phaseOf(c) === 'gate');
      if (gateAt < 0) throw new Error(`${win.name}: no step of the ride holds a fight whose phase is \`gate\`: ${JSON.stringify(changes.slice(0, 40))}`);
      const goneAt = changes.findIndex((c, i) => i > gateAt && (c.words === 'none' || phaseOf(c) !== 'gate'));
      if (goneAt < 0) throw new Error(`${win.name}: the phase \`gate\` never ends in the ride`);
      // His first flight: the first `run` of this fight (the fight is the stretch of changes back to the last `none`).
      let fightFrom = gateAt;
      while (fightFrom > 0 && changes[fightFrom - 1].words !== 'none') fightFrom -= 1;
      const runAt = changes.findIndex((c, i) => i >= fightFrom && i < gateAt && phaseOf(c) === 'run' && stageOf(c) === 'fight');
      const gateFirst = changes[gateAt].step;
      const gone = changes[goneAt].step;
      const steps = [];
      if (runAt >= 0) steps.push({ name: 'flight', step: Math.floor((changes[runAt].step + changes[runAt + 1].step) / 2), what: `the middle of his first flight (the phase \`run\`, steps ${changes[runAt].step} to ${changes[runAt + 1].step - 1})` });
      steps.push({ name: 'gate-first', step: gateFirst, what: `the first step of the phase \`gate\` (steps ${gateFirst} to ${gone - 1})` });
      steps.push({ name: 'gate-middle', step: Math.floor((gateFirst + gone - 1) / 2), what: 'the middle step of the phase `gate`' });
      steps.push({ name: 'gate-last', step: gone - 1, what: 'the last step of the phase `gate`: the step before he is gone' });
      steps.push({ name: 'gone', step: gone, what: `the step he is gone (the fight's words there: ${changes[goneAt].words})` });
      steps.push({ name: 'after', step: Math.min(kept.steps - 1, gone + Math.round(afterS * hz)), what: `${afterS} s of the rules' clock after the step he is gone` });
      const stills = [];
      for (const st of steps) {
        // The step before, without the interface: for the reading of the shake from the picture.
        await call(p.page, 'toTick', st.step - 1);
        const before = await p.page.evaluate(READ);
        const beforeBytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng({ interface: false })));
        const beforeName = `runner-${level}-${win.name}-${st.name}-before-plain.png`;
        writeFileSync(at(`${OUT}/${beforeName}`), beforeBytes);
        await call(p.page, 'toTick', st.step);
        const now = await p.page.evaluate(READ);
        const files = {};
        for (const on of [true, false]) {
          const bytes = pngBytes(await p.page.evaluate((o) => window.showcase.gamePng({ interface: o }), on));
          const name = `runner-${level}-${win.name}-${st.name}${on ? '' : '-plain'}.png`;
          writeFileSync(at(`${OUT}/${name}`), bytes);
          files[on ? 'interface' : 'plain'] = { file: name, sha256: sha256(bytes) };
        }
        stills.push({ ...st, ...files, before: { file: beforeName, sha256: sha256(beforeBytes), view: before.view, step: before.step }, state: now, layout: await call(p.page, 'layout') });
        console.log(`replay still: ${win.name} ${st.name}: step ${st.step} (world tick ${now.tick}), ${now.fight === null ? 'no fight' : `${now.fight.card} ${now.fight.stage} ${now.fight.phase ?? ''}`}${now.overlay ? `, the ${now.overlay} open` : ''}`);
      }
      facts.windows[win.name] = {
        width: win.width, height: win.height, replay: kept.file, replaySha256: sha256(readFileSync(at(`${RIDES}/${kept.file}`))), rider: kept.rider, seed: kept.seed, capRow: kept.capRow,
        dataHash: kept.dataHash, rideSteps: kept.steps, rideEnd: kept.end, rideHash: kept.hash, hz, changes: changes.slice(Math.max(0, fightFrom - 1), goneAt + 2), stills,
        pageSaid: p.faults, seconds: Number(process.hrtime.bigint() - began) / 1e9,
      };
      if (p.faults.length) console.log(`replay still: the page said: ${p.faults.join('; ')}`);
    } finally { await p.close(); }
  }
  if (FROM_SOURCE) facts.site = { from: 'the source (tests/world/floors/dev/source-site.mjs): no built site', packsFolder: PACK_DIR, packsFromTheFolder: site.said.fromFolder, packsOfThePagesOwnFolder: site.said.own, missing: site.said.missing };
  else facts.site = { from: 'the built site (dist/)' };
  writeFileSync(at(`${OUT}/FACTS.json`), `${JSON.stringify(facts, null, 1)}\n`);
} finally {
  await browser.close();
  await site.close();
}
