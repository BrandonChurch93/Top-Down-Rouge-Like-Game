// Does `npm run view` show the painted world? `npm run view` (tools/view.mjs) opens the game's own page of the
// build and reads its canvas; the painted world comes into that page by the app's door alone (R8: the app calls
// `install()` of src/world/index.ts at boot and the door's `enter` at a level's start). This script asks the
// page what its door did, and then runs `npm run view` itself and keeps its still as the proof.
//   node src/world/sheets/dev/view-door.mjs [--replay <file>] [--seed <the config's>] [--second 30] [--out out/work/sheets/proof]
//   --joined "<words>"   the tree it ran in when that is not a pushed rev (a scratch join of two branches), kept in the record
// The replay: the one named, or the first of replays/. When the rules refuse it (it is of another data set), a
// run is started in the page from that file's `start` on the seed given, with no input, stepped until the
// second asked for or until a screen opens over the level, and kept under out/work/ as the replay of the view
// (said as NOT committed, by `npm run view` too). Exit 0 only when the page's door says painted and the still
// was written.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { args, at, config, readJson, writeJson } from '../../../../tools/lib.mjs';
import { ensureBuilt, launch, record, serveDist } from '../../../../tools/browser.mjs';
import { call, openGamePage, windowsAsked } from '../../../../tools/lib/game-page.mjs';
import { committedReplayFiles } from '../../../../tools/lib/views-read.mjs';
import { isRefusal, openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

const a = args();
const cfg = config();
// no folder typed: under out/work/ (git leaves it out); the committed proofs are made again only by a typed `--out pipeline/art/proof`
const OUT = typeof a.out === 'string' ? a.out : 'out/work/sheets/proof';
const WORK = 'out/work/sheets/view-door';
const WINDOW = 'wide';
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed;
const second = typeof a.second === 'string' ? Number(a.second) : 30;

/** What the app's door says in the page: null where the app has none (WORLD BOOT is not in this tree). */
const doorOf = (page) => page.evaluate(() => (typeof window.game?.world === 'function' ? window.game.world() : null));

let code = 1;
const rules = await openRules();
try {
  const hz = rules.data.stepHz;
  const first = typeof a.replay === 'string' ? readReplay(a.replay) : committedReplayFiles()[0];
  if (!first) throw new Error('There is no replay under replays/ to take a start from: name one with --replay.');
  let refused = null;
  try { rules.sim.refuseReplay(first.replay, rules.data); } catch (e) { if (!isRefusal(e)) throw e; refused = `${e.name}: ${e.message}`; }

  ensureBuilt();
  mkdirSync(at(WORK), { recursive: true });
  mkdirSync(at(OUT), { recursive: true });
  const site = await serveDist();
  const launched = await launch({ gpu: Boolean(a.gpu) });
  let door = null;
  let asked = [];
  let replayFile = first.path;
  let step = Math.min(Math.round(second * hz), first.replay.steps ?? 0);
  let faults = [];
  try {
    const [window] = windowsAsked([WINDOW], cfg);
    const opened = await openGamePage(launched.browser, site.url, window, { needs: ['startRun', 'advanceUntil', 'gameReplay', 'loadReplay', 'toTick'] });
    opened.page.on('response', (r) => { if (r.url().includes('/assets/') && /pack\.json$|\.webp$/.test(r.url())) asked.push(`${r.status()} ${r.url().slice(site.url.length)}`); });
    if (refused === null) {
      await call(opened.page, 'loadReplay', first.replay);
      await call(opened.page, 'toTick', step);
    } else {
      await call(opened.page, 'startRun', first.replay.start, seed, first.replay.capRow);
      // Step by step until the second asked for; a screen that opens over the level (a hand) ends the ride one step before it.
      let taken = 0;
      const most = Math.round(second * hz);
      while (taken < most) {
        const went = await call(opened.page, 'advanceUntil', most - taken);
        taken += went.taken;
        if (went.clock === null || went.clock.ended || went.clock.overlay !== null) break;
      }
      step = Math.max(0, taken - 1);
      replayFile = `${WORK}/replay.json`;
      writeFileSync(at(replayFile), JSON.stringify(await call(opened.page, 'gameReplay')));
    }
    if ((await doorOf(opened.page)) !== null) await opened.page.waitForFunction(() => !window.game.world().entering, null, { timeout: 60000 });
    door = await doorOf(opened.page);
    faults = opened.faults;
    await opened.close();
  } finally {
    await launched.browser.close();
    await site.close();
  }

  const view = spawnSync(process.execPath, [at('tools/view.mjs'), '--replay', replayFile, '--tick', String(step), '--window', WINDOW, '--interface', 'off', '--out', WORK], { cwd: at('.'), encoding: 'utf8' });
  process.stdout.write(view.stdout);
  process.stderr.write(view.stderr);
  const made = view.status === 0 ? readJson(`${WORK}/view.json`).files.find((f) => f.kind === 'still' && !f.fault) : null;
  let still = null;
  if (made) {
    still = `${OUT}/Dusk Knight - npm run view through the app's door, seed ${refused === null ? first.replay.seed : seed} step ${step} - ${made.width}x${made.height}.png`;
    copyFileSync(at(made.file), at(still));
  }
  const painted = door !== null && door.painted === true;
  writeJson(`${OUT}/view-door.json`, record({
    made: 'node src/world/sheets/dev/view-door.mjs', joined: typeof a.joined === 'string' ? a.joined : null, window: WINDOW, replayOfReplays: first.path.startsWith('/') ? first.path.slice(at('.').length + 1) : first.path, refused,
    replay: replayFile, seed: refused === null ? first.replay.seed : seed, step, door, packsAsked: asked, pageFaults: faults,
    view: made ? { file: still, bytes: made.bytes, sha256: made.sha256, width: made.width, height: made.height, tick: made.run?.tick ?? null } : null, painted,
  }));
  console.log(`view-door: the app's door in the game's page: ${door === null ? 'NONE (the app of this tree does not call install(): WORLD BOOT is not merged)' : JSON.stringify(door)}`);
  console.log(`view-door: packs asked by the page: ${asked.length ? asked.join(', ') : 'none'}`);
  console.log(`view-door: ${painted && still ? 'PASS' : 'FAIL'}  ${still ?? 'no still'}${refused ? `; the replay of replays/ was refused (${refused.split(':')[0]}), the run was made in the page, NOT committed` : ''}`);
  code = painted && still ? 0 : 1;
} catch (e) {
  console.error(`view-door: ${e.message ?? e}`);
} finally {
  await rules.close();
}
process.exit(code);
