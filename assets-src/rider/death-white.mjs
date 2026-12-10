// THE WHITE OF THE LETHAL HIT AND THE FIRST PICTURES OF THE DEATH MOMENT (the lead's row O1801 of Dec 6, 2026,
// 5:56 PM MT: "ONE sheet of the first eight pictures of the death moment under Flashing on, reduced and off, on
// the palest and the darkest floor of land 1, computer at true size"). Nothing of the game is written.
//
//   node assets-src/rider/death-white.mjs ride --place "<dx>,<dy>" --out out/work/rider/death-white/<name>.json
//        A RIDE OF MY OWN ON THE RULES ALONE (the start of replays/la1-1-death.json: the first level, a first run,
//        no Revive bought, so a death ends the run with no prompt; the app's own view of the wide window handed, as
//        landed-ride.mjs hands it): the stick is held toward the place <dx>,<dy> L from where he starts (one of the
//        eight ways, the stick's whole throw) and let go for good once he is within DEAD_L of it on both axes; then
//        he stands until he is felled. Made twice, the two replays equal byte for byte, or it stops. Beside the
//        replay: <name>.ride.json (the ending step, where he stood, how far from the place asked).
//   node assets-src/rider/death-white.mjs pictures --replay <ride>.json --out <dir>
//        THE GAME'S OWN PAGE (the build of this tree, as `npm run view` opens it: tools/browser.mjs,
//        tools/lib/game-page.mjs), the wide window, once under each word of the setting Flashing, set as a player
//        sets it (window.showcase.setFlashing): the replay stepped to the step before its last, the last step
//        taken by one call of the loop (picture 1, the ending step's own), then one call of the loop a picture,
//        PICTURES in all. `npm run view --after-end` is not used: it refuses a picture equal to the ending step's,
//        and the white's pictures are equal. Writes <dir>/<ride>-<word>-<n>.png and <dir>/<ride>.pictures.json
//        (each picture's sha256, the run's step, the screen that stands, the word the scene was told).
//        THE LOOP'S SHARE (SHARE): the page's still is drawn at a share of the way to the next call
//        (src/capture/game-interface.ts, gamePng: `options.alpha ?? 1`), and the scene adds that share to its
//        count since the end (src/scenes/level/view.ts, `sinceEnd = ... + alpha`). At the still's own share the
//        count of picture 1 is one whole call, not zero; at SHARE it is zero, "0 on the picture of the ending
//        step itself" (src/scenes/level/view.ts, setSinceEnd), as a page drawn at the call shows it.
//   node assets-src/rider/death-white.mjs defeat --replay <ride>.json --out <dir>
//        The same page under Flashing on and off: the first picture at which Defeat stands and one REST calls
//        later, and Defeat's first picture again with the interface not drawn (what the scene lays under the
//        panel). Writes <dir>/<ride>-<word>-defeat-first.png, -defeat-field.png, -defeat-rest.png and
//        <dir>/<ride>.defeat.json.
//   node assets-src/rider/death-white.mjs floor --replay <ride>.json [--step <n>] --out <dir>
//        The same page at the ride's FLOOR_STEP (or at step <n>), Flashing off, the interface not drawn: the
//        floor the ride begins on, for the sheet's pick and its measure of the piece he was felled on; with
//        the step at which the stick was let go, the second picture from which death-white-sheet.py measures
//        the pixels of an L. Writes <dir>/<ride>.floor.png, .floor.json (or .floor-<n>.png, .floor-<n>.json).
// The named values are this tool's own picks, in L or in counts, no number of the game.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { args, at, readJson } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';
import { rideViewOf } from '../../src/world/rider/dev/ride-view.mjs';

const a = args();
const mode = a._[0];
const DEAD_L = 0.2;              // PICK: the stick is let go for good once he is this near the place on both axes
const LIMIT = 20000;             // PICK: a ride that has not ended by this many steps is no ride of this tool
const PICTURES = 8;              // the lead's count: the first eight pictures of the death moment
const WINDOW = 'wide';           // the computer
const FROM = 'replays/la1-1-death.json';
const FLOOR_STEP = 2;             // PICK: the step whose picture is the floor's (no body has come yet; the sheet's script looks)
const DEFEAT_MOST = 600;         // PICK: Defeat stands within this many calls of the loop after the ending step, or it stops
const REST = 120;                // PICK: the calls after Defeat's first picture at which the screen is taken as it stays
const SHARE = 0;                 // PICK: the loop's share a still is drawn at: the call itself (see above); to undo, drop it from keepStill
const WORDS = ['on', 'reduced', 'off'];

if (mode === 'ride') {
  if (typeof a.place !== 'string' || typeof a.out !== 'string') { console.error('death-white ride: --place "<dx>,<dy>" and --out <file> are needed'); process.exit(1); }
  const [dx, dy] = a.place.split(',').map(Number);
  const ts = await openTs();
  try {
    const levels = await ts.load('bots/levels-ride.ts');
    const sim = await ts.load('src/sim/index.ts');
    const hudTop = await ts.load('src/ui/hud-top.ts');
    const rule = await ts.load('src/ui/window-rule.ts');
    const bar = await ts.load('bots/bar-view.ts');
    const io = { read: (file) => fs.readFileSync(at(file), 'utf8') };
    const file = JSON.parse(io.read(FROM));
    const data = sim.buildData();
    const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: at('.'), encoding: 'utf8' }).trim();
    const whole = sim.STEER_GRID;
    if (typeof whole !== 'number') throw new Error('the rules name no STEER_GRID: the stick cannot be held');
    const rideOnce = () => {
      const { window, start: view, teller: tell } = rideViewOf({ levels, bar, sim, hudTop, rule }, io, data, file.start.level, WINDOW);
      const made = sim.createSim({ ...structuredClone(file.start), view }, file.seed, window.capRow, sim.buildModules(), { data, buildCommit: commit });
      const state = made.state;
      const from = { x: state.rider.pos.x, y: state.rider.pos.y };
      const to = { x: from.x + dx, y: from.y + dy };
      let played = 0, way = [0, 0], there = null;
      while (played < LIMIT && state.run.end === null) {
        const told = tell?.(state) ?? null;
        const given = told === null ? [] : [told];
        const overlay = state.run.overlay;
        const due = overlay !== null && state.run.gateTick >= overlay.inputFrom;
        if (overlay === null) {
          const r = state.rider.pos;
          const axis = (d) => (Math.abs(d) <= DEAD_L ? 0 : Math.sign(d));
          const next = there !== null ? [0, 0] : [axis(to.x - r.x), axis(to.y - r.y)];
          if (there === null && next[0] === 0 && next[1] === 0) there = played;
          if (next[0] !== way[0] || next[1] !== way[1]) { way = next; given.push({ type: 'steer', x: way[0] * whole, y: way[1] * whole }); }
        }
        if (due && overlay.kind === 'hand') given.push({ type: 'pick', position: 0 });
        else if (due && overlay.kind === 'chest') given.push({ type: 'prompt', prompt: 'chestCollect' });
        made.step(given);
        played += 1;
      }
      const r = state.rider.pos;
      return { text: `${JSON.stringify(made.replay())}\n`, facts: { from: FROM, level: file.start.level, seed: file.seed, window: WINDOW, capRow: window.capRow, place: { dx, dy }, deadL: DEAD_L,
        letGoStep: there, steps: played, endTick: state.clock.tick, end: state.run.end, stood: { dx: r.x - from.x, dy: r.y - from.y }, offPlaceL: Math.hypot(r.x - to.x, r.y - to.y), view: { w: view.w, h: view.h } } };
    };
    const first = rideOnce(), second = rideOnce();
    if (first.text !== second.text) throw new Error('the second ride is not the first: the replays differ');
    const facts = first.facts;
    if (facts.end === null || facts.end.route !== 'death') throw new Error(`the ride did not end by a death in ${LIMIT} steps: ${JSON.stringify(facts.end)}`);
    if (facts.letGoStep === null) throw new Error('he was felled before he reached the place');
    facts.secondRideEqual = true;
    facts.replaySha256 = createHash('sha256').update(first.text).digest('hex');
    fs.mkdirSync(path.dirname(at(a.out)), { recursive: true });
    fs.writeFileSync(at(a.out), first.text);
    fs.writeFileSync(at(a.out.replace(/\.json$/, '.ride.json')), `${JSON.stringify(facts, null, 1)}\n`);
    console.log(`death-white ride: to ${dx},${dy} L, let go on step ${facts.letGoStep}, felled on step ${facts.steps} (world tick ${facts.endTick}), ${facts.offPlaceL.toFixed(2)} L off the place; the second ride equal; ${a.out}`);
  } finally {
    await ts.close();
  }
} else if (mode === 'pictures') {
  if (typeof a.replay !== 'string' || typeof a.out !== 'string') { console.error('death-white pictures: --replay <file> and --out <dir> are needed'); process.exit(1); }
  const { ensureBuilt, launch, serveDist } = await import('../../tools/browser.mjs');
  const { call, keepStill, openGamePage, windowsAsked } = await import('../../tools/lib/game-page.mjs');
  const replay = JSON.parse(fs.readFileSync(at(a.replay), 'utf8'));
  if (replay.end?.route !== 'death') throw new Error(`${a.replay} ends by ${replay.end?.route ?? 'no end'}, not by a death`);
  const name = path.basename(a.replay, '.json');
  ensureBuilt();
  const site = await serveDist();
  const launched = await launch({ gpu: false });
  const record = { replay: a.replay, replaySha256: createHash('sha256').update(fs.readFileSync(at(a.replay))).digest('hex'), window: WINDOW, step: replay.steps, share: SHARE, pictures: {} };
  try {
    const [window] = windowsAsked([WINDOW], readJson('config/showcase.json'));
    for (const word of WORDS) {
      const opened = await openGamePage(launched.browser, site.url, window, { needs: ['loadReplay', 'toTick', 'advance', 'gamePng', 'screen', 'setFlashing'] });
      try {
        await call(opened.page, 'setFlashing', word);
        await call(opened.page, 'loadReplay', replay);
        await call(opened.page, 'toTick', replay.steps - 1);
        const list = [];
        for (let n = 1; n <= PICTURES; n++) {
          const now = await call(opened.page, 'advance', 1);
          if (now === null || now.step !== replay.steps || now.end === null || now.end.route !== 'death') throw new Error(`${word}, picture ${n}: the run stands at ${now === null ? 'no run' : `step ${now.step}, ${now.end === null ? 'not ended' : `ended by ${now.end.route}`}`}`);
          const screen = await call(opened.page, 'screen');
          const still = await keepStill(opened.page, `${a.out}/${name}-${word}-${n}.png`, { alpha: SHARE });
          const told = await opened.page.evaluate(() => (typeof window.showcase.flashing === 'function' ? window.showcase.flashing().told : null));
          if (told !== null && told !== word) throw new Error(`${word}, picture ${n}: the scene was told the Flashing "${told}"`);
          list.push({ n, file: still.file, sha256: still.sha256, bytes: still.bytes, width: still.width, height: still.height, screen: `${screen.id}/${screen.moment}`, told });
        }
        record.pictures[word] = list;
        if (opened.faults.length) record.faults = [...(record.faults ?? []), ...opened.faults.map((f) => `${word}: ${f}`)];
      } finally {
        await opened.close();
      }
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }
  fs.writeFileSync(at(`${a.out}/${name}.pictures.json`), `${JSON.stringify(record, null, 1)}\n`);
  console.log(`death-white pictures: ${name}: ${WORDS.map((w) => `${w} ${record.pictures[w].length}`).join(', ')} pictures in ${a.out}${record.faults ? `; the page's faults: ${record.faults.length}` : ''}`);
} else if (mode === 'defeat' || mode === 'floor') {
  if (typeof a.replay !== 'string' || typeof a.out !== 'string') { console.error(`death-white ${mode}: --replay <file> and --out <dir> are needed`); process.exit(1); }
  const { ensureBuilt, launch, serveDist } = await import('../../tools/browser.mjs');
  const { call, keepStill, openGamePage, windowsAsked } = await import('../../tools/lib/game-page.mjs');
  const replay = JSON.parse(fs.readFileSync(at(a.replay), 'utf8'));
  if (replay.end?.route !== 'death') throw new Error(`${a.replay} ends by ${replay.end?.route ?? 'no end'}, not by a death`);
  const name = path.basename(a.replay, '.json');
  ensureBuilt();
  const site = await serveDist();
  const launched = await launch({ gpu: false });
  const record = { replay: a.replay, replaySha256: createHash('sha256').update(fs.readFileSync(at(a.replay))).digest('hex'), window: WINDOW, step: replay.steps, share: SHARE };
  try {
    const [window] = windowsAsked([WINDOW], readJson('config/showcase.json'));
    const open = async (word) => {
      const opened = await openGamePage(launched.browser, site.url, window, { needs: ['loadReplay', 'toTick', 'advance', 'gamePng', 'screen', 'setFlashing'] });
      await call(opened.page, 'setFlashing', word);
      await call(opened.page, 'loadReplay', replay);
      return opened;
    };
    if (mode === 'floor') {
      // THE FLOOR ALONE: the ride at FLOOR_STEP under Flashing off, the interface not drawn.
      const opened = await open('off');
      try {
        const step = a.step === undefined ? FLOOR_STEP : Number(a.step);
        const now = await call(opened.page, 'toTick', step);
        const still = await keepStill(opened.page, `${a.out}/${name}.floor${a.step === undefined ? '' : `-${step}`}.png`, { alpha: SHARE, interface: false });
        record.floor = { step: now.step, tick: now.tick, file: still.file, sha256: still.sha256, width: still.width, height: still.height, viewW: replay.start.view.w, viewH: replay.start.view.h };
      } finally { await opened.close(); }
      fs.writeFileSync(at(`${a.out}/${name}.floor${a.step === undefined ? '' : `-${Number(a.step)}`}.json`), `${JSON.stringify(record, null, 1)}\n`);
      console.log(`death-white floor: ${name}: step ${record.floor.step}, ${record.floor.file}`);
    } else {
      // UNDER DEFEAT (the lead's word of Dec 6, 2026, 6:08 PM MT: "one still under Defeat with Flashing on, so that we
      // see whether the white of the enemies lasts there"): the loop called on from the ending step until the
      // screen that stands is Defeat (its first picture), and REST calls more (the screen as it stays). Under
      // on and under off, so that what differs can be counted.
      record.defeat = {};
      for (const word of ['on', 'off']) {
        const opened = await open(word);
        try {
          await call(opened.page, 'toTick', replay.steps - 1);
          await call(opened.page, 'advance', 1);
          let calls = 0, screen = await call(opened.page, 'screen');
          while (screen.id !== 'defeat') {
            if (++calls > DEFEAT_MOST) throw new Error(`${word}: Defeat does not stand ${DEFEAT_MOST} calls after the ending step (${screen.id}/${screen.moment})`);
            await call(opened.page, 'advance', 1);
            screen = await call(opened.page, 'screen');
          }
          const first = await keepStill(opened.page, `${a.out}/${name}-${word}-defeat-first.png`, { alpha: SHARE });
          // the same picture with the interface not drawn: what the scene lays under Defeat's panel
          const field = await keepStill(opened.page, `${a.out}/${name}-${word}-defeat-field.png`, { alpha: SHARE, interface: false });
          await call(opened.page, 'advance', REST);
          const after = await call(opened.page, 'screen');
          const rest = await keepStill(opened.page, `${a.out}/${name}-${word}-defeat-rest.png`, { alpha: SHARE });
          record.defeat[word] = { callsToDefeat: calls, first: { file: first.file, sha256: first.sha256, screen: `${screen.id}/${screen.moment}` }, field: { file: field.file, sha256: field.sha256 }, restCalls: REST, rest: { file: rest.file, sha256: rest.sha256, screen: `${after.id}/${after.moment}` } };
        } finally { await opened.close(); }
      }
      fs.writeFileSync(at(`${a.out}/${name}.defeat.json`), `${JSON.stringify(record, null, 1)}\n`);
      console.log(`death-white defeat: ${name}: Defeat stands ${record.defeat.on.callsToDefeat} calls after the ending step (off: ${record.defeat.off.callsToDefeat}); stills in ${a.out}`);
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }
} else {
  console.error('death-white: ride | pictures | defeat | floor');
  process.exit(1);
}
