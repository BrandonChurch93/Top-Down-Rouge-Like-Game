// The stills of THE RING'S WALL AND ITS GATES, a working look (the dev page ring-wall.ts; the lead's order of
// Dec 5, 2026, 3:44 AM MT; O1225). A run of the real rules by the page's own rider (no committed replay),
// the knight kept alive by the rules' own test switch, to the minute of a boss of the first land.
//   node tests/world/floors/dev/ring-still.mjs --map                       the floor of each level, whole, for places.py
//   node tests/world/floors/dev/ring-still.mjs --windows wide,phoneUpright  the stills, from out/work/floors/ring/places.json
//   --looks   the three looks of the wall side by side (to out/work/floors/ring-looks/)
//   --built   THE BUILD'S OWN PAINTER (src/world/floors/ring-wall.ts) behind the seam: standing, the rise and the
//             break at shares the page lays into its copy of the arena's item (to out/work/floors/ring-built/)
//   --only boss|runner   one subject        --floors pale,dark        --packed   the packs under out/ are kept as they are
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with
// that tick: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/ and the working cut
// (assets-src/walls-la1/ring.py, under out/) into out/work/floors/assets-ring/; never public/assets/.
// The stills go to out/work/floors/ring/ (git ignores it), with FACTS.json. No number of the game is typed:
// the levels and the boss's minute are the plan's own, read by the rules; what is typed here is the rider's way.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const PACK_OUT = 'out/work/floors/assets';
const RING_SRC = 'out/work/floors/ring-src';
const RING_OUT = 'out/work/floors/assets-ring';
const OUT = a.built ? 'out/work/floors/ring-built' : a.looks ? 'out/work/floors/ring-looks' : 'out/work/floors/ring';
/** The shares of the rise and of the break the build's stills show (the rider's way: which pictures, not a number of the game). */
const SHARES = { rise: [0.15, 0.35, 0.55, 0.75], fall: [0.15, 0.35, 0.6, 0.85] };
const PAGE = '/tests/world/floors/dev/ring-wall.html';
/**
 * THE SUBJECTS, the rider's way (no number of the game): the level of the first land whose first boss is the
 * subject's (game-plan: LA1.3 the Siege-Breaker Ogre, LA1.6 the Fox Plunder-Rider, the land's Runner), the
 * most seconds of the rules' clock the ride may take, and the body's data id the page lays its stand-in for.
 */
const SUBJECTS = {
  boss: { level: 3, untilS: 260 },
  runner: { level: 6, untilS: 260, body: 'enemy_la1_fox_plunder_rider' },
};
const RUNNER_BODY = SUBJECTS.runner.body;
const only = typeof a.only === 'string' ? a.only.split(',') : Object.keys(SUBJECTS);
const floors = typeof a.floors === 'string' ? a.floors.split(',') : ['pale', 'dark'];
/** The rider's way: how near his goal he stops, how far under a gate he waits, the map's width, the most ticks waited for a still picture. */
const WAY = { nearL: 0.25, underGateL: 3.2, mapL: 44, stillTicks: 600, afterLockTicks: 90, farL: 400 };

function pack(extra) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), ...extra], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
}
if (!a.packed) {
  pack(['--out', PACK_OUT]);
  if (!existsSync(at(`${RING_SRC}/ring-la1/part.json`))) { console.error('ring still: run python3 assets-src/walls-la1/ring.py out/work/floors/ring-src first'); process.exit(1); }
  pack(['--src', RING_SRC, '--out', RING_OUT]);
}

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/ring-wall.html'] },
  cacheDir: at('out/work/floors/.vite-ring'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
mkdirSync(at(OUT), { recursive: true });

async function open(name) {
  const { width, height } = cfg.windows[name];
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    errors.push(`a request to another site: ${url}`);
    return route.abort();
  });
  page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(base + PAGE);
  await page.waitForFunction(() => Boolean(window.ringDev), null, { timeout: 90000 }).catch(() => { throw new Error(`the ring page did not start: ${errors.join(' | ') || 'no error was given'}`); });
  return { context, page, errors, width, height };
}
async function still(page, file, more) {
  const view = await page.evaluate(() => window.ringDev.viewNow());
  const url = await page.evaluate(() => window.ringDev.png(1));
  const counts = await page.evaluate(() => window.ringDev.show(1));
  writeFileSync(at(`${OUT}/${file}.png`), pngBytes(url));
  facts.push({ file: `${OUT}/${file}.png`, view, counts, ...more });
  console.log(`ring still: ${file}  wall pictures ${counts.wallPictures}, gates ${counts.gates}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}, shake ${counts.shake.x.toFixed(4)}, ${counts.shake.y.toFixed(4)}, ${counts.shake.roll.toFixed(5)}`);
}
/** Ticks on, the knight steered to `goal`, until the scene's shake is nothing (so a place can be read from the still). */
async function calm(page, goal) {
  for (let i = 0; i < WAY.stillTicks; i++) {
    const s = (await page.evaluate(() => window.ringDev.show(1))).shake;
    if (s.x === 0 && s.y === 0 && s.roll === 0) return i;
    await page.evaluate(([g, n]) => window.ringDev.ticks(1, g, n), [goal, WAY.nearL]);
  }
  return -1;
}

try {
  if (a.map) {
    for (const subject of only) {
      const { context, page, errors } = await open('wide');
      const started = await page.evaluate(([s, n]) => window.ringDev.startRun('computer', s, n), [seed, SUBJECTS[subject].level]);
      const door = await page.evaluate(([b, r, body]) => window.ringDev.world(b, r, body), [`/${PACK_OUT}/`, `/${RING_OUT}/`, RUNNER_BODY]);
      const b = started.bounds;
      const mid = { x: (b.x0 + b.x1) / 2, y: (b.y0 + b.y1) / 2 };
      // The ground is wider than a wide window is tall: its upper and its lower half, one picture each.
      for (const [half, y] of [['upper', (b.y0 + mid.y) / 2], ['lower', (mid.y + b.y1) / 2]]) {
        const laid = await page.evaluate(([at2, w]) => window.ringDev.map({ at: at2, wL: w }), [{ x: mid.x, y }, WAY.mapL]);
        await still(page, `map-${subject}-${half}`, { map: true, subject, half, level: started.level, bounds: b, laid, door });
      }
      if (errors.length) { failed = true; console.error(`ring still: errors of the page: ${errors.join(' | ')}`); }
      await context.close();
    }
  } else {
    const places = JSON.parse(readFileSync(at('out/work/floors/ring/places.json'), 'utf8'));
    for (const name of names) for (const subject of only) for (const floor of floors) {
      const place = places[subject][floor];
      const { context, page, errors, width, height } = await open(name);
      const started = await page.evaluate(([s, n]) => window.ringDev.startRun('computer', s, n), [seed, SUBJECTS[subject].level]);
      const door = await page.evaluate(([b, r, body]) => window.ringDev.world(b, r, body), [`/${PACK_OUT}/`, `/${RING_OUT}/`, RUNNER_BODY]);
      if (!door.stood || !door.ring || !door.stake) throw new Error(`the packs did not stand: ${JSON.stringify(door)}`);
      const goal = { x: place.x, y: place.y };
      const rode = await page.evaluate(([g, n, s]) => window.ringDev.rideTo(g, n, s, 'fight'), [goal, WAY.nearL, SUBJECTS[subject].untilS]);
      const tag = `${name}-${subject}-${floor}`;
      console.log(`ring still: ${tag}: ${started.level}, seed ${seed}, kept alive ${started.keptAlive}; the ride ended by ${rode.end} at ${rode.clockS.toFixed(2)} s, rider ${rode.x.toFixed(2)}, ${rode.y.toFixed(2)}; fight ${JSON.stringify(rode.fight)}`);
      if (rode.end !== 'fight') { failed = true; console.error(`ring still: ${tag}: no locked fight was reached (${rode.end})`); await context.close(); continue; }
      const ring = rode.fight.ring;
      const more = { window: name, width, height, subject, floor, seed, level: started.level, keptAlive: started.keptAlive, place, door };
      if (a.built) {
        // THE BUILD'S PAINTER (the lead's word of Dec 5, 2026, 4:59 AM MT: "the rise and the break"): one tick, one
        // view; the wall as the arena's item has it, then the rise and the break at shares laid by the page (said
        // on each still), then no wall. The same ride, tick and view as --looks, so C lies beside it.
        let under = null, lay = null;
        if (subject === 'boss') await page.evaluate(([n]) => window.ringDev.ticks(n), [WAY.afterLockTicks]);
        else {
          under = { x: ring.x, y: ring.y - ring.r + WAY.underGateL };
          await page.evaluate(([g, n, s]) => window.ringDev.rideTo(g, n, s), [under, WAY.nearL, rode.clockS + 12]);
        }
        const waited = await calm(page, under);
        const fight = await page.evaluate(() => window.ringDev.fightNow());
        const at2 = await page.evaluate(() => window.ringDev.ticks(0));
        const bodies = await page.evaluate(() => window.ringDev.bodiesNow());
        const f = { ...more, fight, rider: { x: at2.x, y: at2.y }, tick: at2.tick, clockS: at2.clockS, bodies, waitedTicks: waited };
        await page.evaluate(() => window.ringDev.wall(true));
        const states = subject === 'runner' ? [['barred', 'none'], ['open-top', 'top'], ['open-bottom', 'bottom']] : [['standing', null]];
        for (const [state, open2] of states) {
          if (open2 !== null) {
            const where = open2 === 'top' ? { x: fight.ring.x, y: fight.ring.y - fight.ring.r } : { x: fight.ring.x, y: fight.ring.y - fight.ring.r + fight.boss.radius * 2.5 };
            lay = { gates: open2, runnerAt: where, laid: await page.evaluate(([o, w]) => window.ringDev.gate({ open: o, at: w, others: true }), [open2, where]) };
          }
          await page.evaluate(() => window.ringDev.built({}));
          await still(page, `${tag}-built-${state}`, { ...f, state, built: { form: null, t: null }, ...(lay ? { standIn: lay } : {}) });
        }
        // the Runner's ring: the rise and the break with both gates barred
        if (lay) lay = { gates: 'none', runnerAt: lay.runnerAt, laid: await page.evaluate(([w]) => window.ringDev.gate({ open: 'none', at: w, others: true }), [{ x: fight.ring.x, y: fight.ring.y - fight.ring.r + fight.boss.radius * 2.5 }]) };
        for (const t of SHARES.rise) {
          await page.evaluate(([t2]) => window.ringDev.built({ t: t2 }), [t]);
          await still(page, `${tag}-built-rise-${String(t).replace('.', '_')}`, { ...f, state: 'rise', built: { form: null, t }, ...(lay ? { standIn: lay } : {}) });
        }
        for (const t of SHARES.fall) {
          await page.evaluate(([t2]) => window.ringDev.built({ form: 'dead', t: t2 }), [t]);
          await still(page, `${tag}-built-fall-${String(t).replace('.', '_')}`, { ...f, state: 'fall', built: { form: 'dead', t }, ...(lay ? { standIn: lay } : {}) });
        }
        await page.evaluate(() => window.ringDev.wall(false));
        await still(page, `${tag}-bare`, { ...f, state: 'bare', ...(lay ? { standIn: lay } : {}) });
        await page.evaluate(() => window.ringDev.built(false));
        if (subject === 'runner') await page.evaluate(() => window.ringDev.gate(false));
      } else if (a.looks) {
        // THE LOOKS SIDE BY SIDE (the lead's word of Dec 5, 2026, 4:39 AM MT): the twenty-seventh sheet's wall,
        // the same with take 10's banners, and the uneven picket with them (and each picket without a banner, for the
        // script that reads the banners back from the picture); one tick, one view, the wall alone differs.
        let under = null, state = 'wall', lay = null;
        if (subject === 'boss') await page.evaluate(([n]) => window.ringDev.ticks(n), [WAY.afterLockTicks]);
        else {
          under = { x: ring.x, y: ring.y - ring.r + WAY.underGateL };
          await page.evaluate(([g, n, s]) => window.ringDev.rideTo(g, n, s), [under, WAY.nearL, rode.clockS + 12]);
        }
        const waited = await calm(page, under);
        const fight = await page.evaluate(() => window.ringDev.fightNow());
        const at2 = await page.evaluate(() => window.ringDev.ticks(0));
        const bodies = await page.evaluate(() => window.ringDev.bodiesNow());
        const f = { ...more, fight, rider: { x: at2.x, y: at2.y }, tick: at2.tick, clockS: at2.clockS, bodies, waitedTicks: waited };
        if (subject === 'runner') {
          const where = { x: fight.ring.x, y: fight.ring.y - fight.ring.r + fight.boss.radius * 2.5 };
          lay = { gates: 'none', runnerAt: where, laid: await page.evaluate(([w]) => window.ringDev.gate({ open: 'none', at: w, others: true }), [where]) };
          state = 'barred';
        }
        await page.evaluate(() => window.ringDev.wall(true));
        for (const [look, banners, picket] of [['grey-neat', 'grey', 'neat'], ['blue-neat', 'blue', 'neat'], ['blue-uneven', 'blue', 'uneven'], ['none-neat', 'none', 'neat'], ['none-uneven', 'none', 'uneven']]) {
          await page.evaluate(([b, p]) => window.ringDev.look(b, p), [banners, picket]);
          await still(page, `${tag}-${look}`, { ...f, state, look, ...(lay ? { standIn: lay } : {}) });
        }
        await page.evaluate(() => window.ringDev.wall(false));
        await still(page, `${tag}-bare`, { ...f, state: 'bare', look: 'bare', ...(lay ? { standIn: lay } : {}) });
        if (subject === 'runner') await page.evaluate(() => window.ringDev.gate(false));
      } else if (subject === 'boss') {
        await page.evaluate(([n]) => window.ringDev.ticks(n), [WAY.afterLockTicks]);
        const waited = await calm(page, null);
        const fight = await page.evaluate(() => window.ringDev.fightNow());
        const at2 = await page.evaluate(() => window.ringDev.ticks(0));
        const bodies = await page.evaluate(() => window.ringDev.bodiesNow());
        const f = { ...more, fight, rider: { x: at2.x, y: at2.y }, tick: at2.tick, clockS: at2.clockS, bodies, waitedTicks: waited };
        await page.evaluate(() => window.ringDev.wall(true));
        await still(page, `${tag}-wall`, { ...f, state: 'wall' });
        await page.evaluate(() => window.ringDev.wall(false));
        await still(page, `${tag}-bare`, { ...f, state: 'bare' });
      } else {
        // To the upper gate: the knight waits under it, inside the ring.
        const under = { x: ring.x, y: ring.y - ring.r + WAY.underGateL };
        await page.evaluate(([g, n, s]) => window.ringDev.rideTo(g, n, s), [under, WAY.nearL, rode.clockS + 12]);
        const waited = await calm(page, under);
        const fight = await page.evaluate(() => window.ringDev.fightNow());
        const at2 = await page.evaluate(() => window.ringDev.ticks(0));
        const bodies = await page.evaluate(() => window.ringDev.bodiesNow());
        const f = { ...more, fight, rider: { x: at2.x, y: at2.y }, tick: at2.tick, clockS: at2.clockS, bodies, waitedTicks: waited };
        const far = { x: ring.x + WAY.farL, y: ring.y };
        const inGate = { x: fight.ring.x, y: fight.ring.y - fight.ring.r };
        const atGate = { x: fight.ring.x, y: fight.ring.y - fight.ring.r + fight.boss.radius * 2.5 };
        // Each state once with the Runner and once with him far off, the wall on and off: the script reads the gate and the Runner back as what differs.
        for (const [state, open2, where] of [['barred', 'none', atGate], ['barred-alone', 'none', far], ['open', 'top', inGate], ['open-alone', 'top', far]]) {
          const laid = await page.evaluate(([o, w]) => window.ringDev.gate({ open: o, at: w, others: true }), [open2, where]);
          await page.evaluate(() => window.ringDev.wall(true));
          await still(page, `${tag}-${state}`, { ...f, state, standIn: { gates: open2, runnerAt: where, laid } });
        }
        await page.evaluate(([o, w]) => window.ringDev.gate({ open: o, at: w, others: true }), ['none', far]);
        await page.evaluate(() => window.ringDev.wall(false));
        await still(page, `${tag}-bare`, { ...f, state: 'bare', standIn: { gates: 'none', runnerAt: far } });
        await page.evaluate(() => window.ringDev.gate(false));
      }
      if (errors.length) { failed = true; console.error(`ring still: errors of the page at ${tag}: ${errors.join(' | ')}`); }
      await context.close();
    }
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const file = a.map ? 'MAP.json' : `FACTS${typeof a.tag === 'string' ? `-${a.tag}` : ''}.json`;
  writeFileSync(at(`${OUT}/${file}`), JSON.stringify({ made: `node tests/world/floors/dev/ring-still.mjs ${process.argv.slice(2).join(' ')}`, tree, browser: version, drawing, alpha: 1, seed, way: WAY, subjects: SUBJECTS, shares: SHARES, facts }, null, 1));
  console.log(`ring still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`ring still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
