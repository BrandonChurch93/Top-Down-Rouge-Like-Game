// The stills of THE RING'S WALL LAID BY THE GAME (the lead's rulings of Dec 5, 2026: 9:15 AM MT, the stakes'
// level foot and the rise by `cutFoot`; 10:27 AM MT, that use rides T49). The build's own scene on the dev page
// block.ts, shown a run of the REAL RULES started at a level of land 1 whose boss locks a ring, and ridden by the
// page's own rider, by inputs alone (no state set by hand, no committed replay; the knight kept alive by the
// rules' own test switch). What stands in the picture is what the rules locked, the scene listed (its item of the
// kind `arenaWall`, from the scene's T48 on) and the game's own painter laid (src/world/floors/ring-wall.ts): the
// page lays nothing and names no painter, but for `--bare`.
//   node tests/world/floors/dev/ring-game-still.mjs --windows wide,phoneUpright    --packed  the pack under out/ is kept
//   --subject boss|runner   which ring (the level is the rider's way, as ring-still.mjs has it)
//   --at top|bottom|middle  where in the ring the knight rides once it is seen     --out dir  where the stills go
//   --death    after the standing wall the knight rides at the boss until the fight ends: stills named
//              <window>-<subject>-<at>-break+<ticks since the fight's end>, over the band's fade (--every N: one every
//              N ticks). HOW the fight ended (the boss killed, or got away) is read from the rules' own list and
//              stands in each still's facts (`fight.ended`): a Runner's fight can end with the Runner gone.
//   --before T one still more, named <window>-<subject>-<at>-before1: THE TICK BEFORE THE FIGHT'S END. T is the tick
//              an earlier ride of the same seed said the fight ended at: from a little before T the ride goes tick by
//              tick and holds each tick's still, and writes the last one held when the fight ends (the knight is
//              steered once a call of the ride, so this ride may end some ticks off T: the still is the tick before
//              ITS OWN end, or none is written)
//   --gate     after the standing wall the knight waits until the rules open a gate (a Runner's time ran out):
//              stills named <window>-<subject>-<at>-gate+<ticks since it opened> and ...-gone+<ticks since the
//              fight's end>; --follow: once a gate is open the knight rides at a place just inside it
//   --bare     the same ride with the wall's painter switched off by the page (the sheet's script reads the wall
//              back as what differs)
//   --probe    no still: the ride alone, a line whenever the ring's state changes
// FACTS says the tree and the sha256 of the wall's painter's file as the ride served it.
// THE RIDE IS FOLLOWED TICK BY TICK from the tick the ring is seen: a still is made at the ticks after the
// warning's end that are the wanted shares of the wall's rise, and some after it. A still is named
// <window>-<subject>-<at>-rise+<ticks>.png; FACTS.json says the rules' state at each (STATED until read from the still).
// EVERY PICTURE IS DRAWN AT THE WHOLE TICK (alpha 1) by the page's own scene, after the scene was ticked with
// that state: not by window.game.draw(). It packs assets-src/ into out/work/floors/assets/; never
// public/assets/. The stills go under out/ (git ignores it). No number of the game is typed: what is typed
// here is the rider's way and which shares of the rise are drawn.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
const seed = typeof a.seed === 'string' ? Number(a.seed) : cfg.seed ?? 1;
const PACK_OUT = 'out/work/floors/assets';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/floors/ring-game';
const PAGE = '/tests/world/floors/dev/block.html';
/** The wall's painter as this tree's working files hold it (a sheet that sets two painters side by side says which file each ride served). */
const PAINTER = 'src/world/floors/ring-wall.ts';
const painterSha = createHash('sha256').update(readFileSync(at(PAINTER))).digest('hex');
const subject = typeof a.subject === 'string' ? a.subject : 'boss';
const where = typeof a.at === 'string' ? a.at : 'top';
/** The rider's way, no number of the game: the level of the first land whose first boss is the subject's (ring-still.mjs, SUBJECTS). */
const SUBJECTS = { boss: { level: 3 }, runner: { level: 6 } };
/**
 * The sheet's own way: how far from the boss's body and at which angle the knight rides before a ring is seen,
 * how far inside the ring's edge he waits (`top`, `bottom`), the most seconds of the rules' clock a ride may
 * take, the ticks between two lines of the probe, WHICH SHARES OF THE RISE ARE DRAWN and how many ticks after
 * its end the standing wall is drawn.
 */
const WAY = { awayL: 1.6, angle: Math.PI / 2, insideL: typeof a.inside === 'string' ? Number(a.inside) : 3.2, untilS: a.death || a.gate ? 1200 : 400, lineTicks: 600, shares: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1], after: [30, 90],
  // --death: the knight then rides at the boss until the fight ends (`fightTicks` at a time, tick by tick once the boss holds under `nearShare` of his health); a still every `breakEvery` ticks of the band's fade, and `breakAfter` ticks after its end.
  // --gate: a still every `gateFar` ticks from the tick a gate opens, every `gateEvery` while the Runner is within `gateNearL` of the gate's point, `goneAfter` ticks after the fight's end, `gateMost` stills at most; --follow: the knight then rides at a place `gateInsideL` inside the open gate.
  gateFar: 30, gateEvery: typeof a.every === 'string' ? Number(a.every) : 4, gateNearL: 3, gateLastL: 0.8, gateInsideL: typeof a.gateInside === 'string' ? Number(a.gateInside) : 3.2, goneAfter: [1, 12, 30], gateMost: 40,
  fightTicks: 20, nearShare: 0.04, breakEvery: typeof a.every === 'string' ? Number(a.every) : 3, breakAfter: [1, 30] };

function pack(extra) {
  const r = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), ...extra], { cwd: ROOT, encoding: 'utf8' });
  process.stdout.write(r.stdout.split('\n').slice(-2).join('\n'));
  if (r.status !== 0) { process.stderr.write(r.stdout + r.stderr); process.exit(1); }
}
if (!a.packed) pack(['--out', PACK_OUT]);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/floors/dev/block.html'] },
  cacheDir: at('out/work/floors/.vite-block'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const facts = [];
mkdirSync(at(OUT), { recursive: true });

try {
  for (const name of names) {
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
    await page.waitForFunction(() => Boolean(window.blockDev), null, { timeout: 90000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const started = await page.evaluate(([s, n]) => window.blockDev.startRun('computer', s, n), [seed, SUBJECTS[subject].level]);
    const door = await page.evaluate(([b]) => window.blockDev.world(b, '', true), [`/${PACK_OUT}/`]);
    if (!door.stood) throw new Error(`the pack did not stand: ${JSON.stringify(door)}`);
    const own = await page.evaluate(([off]) => window.blockDev.wallOff(off), [Boolean(a.bare)]);
    console.log(`ring game still: ${name}: ${started.level}, seed ${seed}, kept alive ${started.keptAlive}; the game's own painter answers for the wall: ${own}`);
    const ringNow = () => page.evaluate(() => window.blockDev.ringNow());
    const fight = () => page.evaluate(() => window.blockDev.fight());
    const ride = (n, to) => page.evaluate(([w, an, k, u, t]) => window.blockDev.rideFight(w, an, 'ticks', k, u, undefined, t ?? undefined), [WAY.awayL, WAY.angle, n, WAY.untilS, to]);
    const line = (r, f) => `tick ${f.tick}: ${f.stage ?? 'no fight'}${r ? `, ring ${r.x.toFixed(2)}, ${r.y.toFixed(2)} r ${r.r} ${r.locked ? 'LOCKED' : 'not locked'}, warning until ${r.warningUntil}, rise ${r.riseTicks} ticks, gates ${JSON.stringify(r.gates)}` : ''}; the knight ${f.rider.x.toFixed(2)}, ${f.rider.y.toFixed(2)}`;
    const more = { window: name, width, height, seed, subject, at: where, bare: Boolean(a.bare), level: started.level, keptAlive: started.keptAlive, door, painterOwn: own };
    // THE RIDE: until a ring is seen.
    let rode = { end: 'ticks' };
    let r = null;
    while (rode.end === 'ticks' && (r = await ringNow()) === null) {
      rode = await ride(a.probe ? WAY.lineTicks : 30, null);
      if (a.probe) console.log(`ring game still: ${line(null, await fight())}`);
    }
    if (r === null) throw new Error(`no ring was seen: ${JSON.stringify(rode)}`);
    console.log(`ring game still: a ring is seen: ${line(r, await fight())}`);
    // THE RING, tick by tick: the knight steered at his place in it; a still at each wanted tick after the warning's end.
    const toOf = (ring) => (where === 'top' ? { x: 0, y: -(ring.r - WAY.insideL) } : where === 'bottom' ? { x: 0, y: ring.r - WAY.insideL } : { x: 0, y: 0 });
    let said = '';
    for (;;) {
      r = await ringNow();
      const f = await fight();
      if (r === null) break;
      const now = `${r.stage} ${r.locked} ${r.warningUntil}`;
      if (now !== said) { said = now; console.log(`ring game still: ${line(r, f)}`); }
      const wanted = [...WAY.shares.map((s) => Math.round(s * r.riseTicks)), ...WAY.after.map((k) => r.riseTicks + k)];
      const since = r.tick - r.warningUntil;
      if (r.locked && wanted.includes(since)) {
        const view = await page.evaluate(() => window.blockDev.viewNow());
        const url = await page.evaluate(() => window.blockDev.png(1));
        const counts = await page.evaluate(() => window.blockDev.show(1));
        const file = `${OUT}/${name}-${subject}-${where}-rise+${since}.png`;
        // --gate: of the rise only the standing wall is kept (the rise has its own sheets; the disk is short).
        const kept = !a.probe && (!a.gate || since === Math.max(...wanted));
        if (kept) writeFileSync(at(file), pngBytes(url));
        if (kept || !a.gate) facts.push({ file, since, share: since / r.riseTicks, ring: r, view, counts, fight: f, ...more });
        console.log(`ring game still: ${name}-${subject}-${where}-rise+${since}  pictures ${counts.pictures}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}, shake ${counts.shake.x.toFixed(4)}, ${counts.shake.y.toFixed(4)}, ${counts.shake.roll.toFixed(5)}`);
      }
      if (r.locked && since >= Math.max(...wanted)) break;
      const q = await ride(1, toOf(r));
      if (q.end !== 'ticks') break;
    }
    // THE GATE THAT UNBARS (--gate; game-plan/ENEMIES-bosses.md l.542: when a Runner's time runs out "The gate
    // farthest from the knight unbars ... and the Runner rides for it"): after the standing wall the knight waits
    // at his place, tick by tick, until the rules say a gate is open; with --follow he then rides at a place just
    // inside that gate, so that a window too low to hold the whole ring holds the gate. A still at the tick a gate
    // first reads open, one every `gateFar` ticks on the way, one every `gateEvery` ticks while the Runner's body
    // is within `gateNearL` of the gate's point, EVERY tick while it is within `gateLastL` of it (the last ticks
    // before it is gone), and some after the fight's end; `gateMost` stills at most.
    // Stills named <window>-<subject>-<at>-gate+<ticks since the gate opened> and ...-gone+<ticks since the end>.
    if (a.gate && r !== null) {
      let openAt = -1, endAt = -1, gate = null, ring = r, n = 0;
      const took = new Set();
      const still = async (name2, extra, f) => {
        if (took.has(name2) || n >= WAY.gateMost) return;
        took.add(name2); n++;
        const view = await page.evaluate(() => window.blockDev.viewNow());
        const url = await page.evaluate(() => window.blockDev.png(1));
        const counts = await page.evaluate(() => window.blockDev.show(1));
        const file = `${OUT}/${name}-${subject}-${where}-${name2}.png`;
        if (!a.probe) writeFileSync(at(file), pngBytes(url));
        facts.push({ file, ...extra, ring, gate, openAt, view, counts, fight: f, ...more, follow: Boolean(a.follow) });
        console.log(`ring game still: ${name}-${subject}-${where}-${name2}  ${JSON.stringify(extra)}  pictures ${counts.pictures}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}, view ${view.x.toFixed(2)}, ${view.y.toFixed(2)} ${view.w.toFixed(2)} x ${view.h.toFixed(2)}, shake ${counts.shake.x.toFixed(4)}, ${counts.shake.y.toFixed(4)}, ${counts.shake.roll.toFixed(5)}`);
      };
      for (;;) {
        r = await ringNow();
        const f = await fight();
        if (r !== null) ring = r;
        const open = r === null ? null : r.gates.find((g) => g.open) ?? null;
        if (openAt < 0 && open !== null) { openAt = f.tick; gate = open; console.log(`ring game still: a gate reads open at tick ${openAt}: ${line(r, f)}; the Runner ${f.lord ? `${f.lord.x.toFixed(2)}, ${f.lord.y.toFixed(2)}` : 'has no body'}`); }
        if (endAt < 0 && (r === null || r.stage === 'dead' || f.lord === null)) { endAt = f.tick; console.log(`ring game still: the fight ended at tick ${endAt} (the Runner ${f.ended.at(-1) ?? 'UNKNOWN'}, the rules' own list)${openAt < 0 ? '; NO GATE EVER READ OPEN' : `, ${endAt - openAt} ticks after the gate opened`}`); }
        if (openAt >= 0 && endAt < 0) {
          const since = f.tick - openAt;
          const gx = ring.x + Math.cos(gate.dir) * ring.r, gy = ring.y + Math.sin(gate.dir) * ring.r;
          const farL = f.lord ? Math.hypot(f.lord.x - gx, f.lord.y - gy) : null;
          const near = farL !== null && farL <= WAY.gateNearL;
          if (since === 0 || since % WAY.gateFar === 0 || (near && since % WAY.gateEvery === 0) || (farL !== null && farL <= WAY.gateLastL)) await still(`gate+${since}`, { opened: since, runnerFromGateL: farL }, f);
        }
        if (endAt >= 0) {
          const since = f.tick - endAt;
          if (WAY.goneAfter.includes(since)) await still(`gone+${since}`, { gone: since, endAt, how: f.ended.at(-1) ?? null }, f);
          if (since >= Math.max(...WAY.goneAfter)) break;
        }
        const to = gate !== null && a.follow ? { x: Math.cos(gate.dir) * (ring.r - WAY.gateInsideL), y: Math.sin(gate.dir) * (ring.r - WAY.gateInsideL) } : toOf(ring);
        const q = await ride(1, to);
        if (q.end !== 'ticks') { console.log(`ring game still: the ride ended (${q.end}) at tick ${f.tick}`); break; }
        if (a.probe && f.tick % WAY.lineTicks === 0) console.log(`ring game still: ${line(r, f)}; the Runner ${f.lord ? `${f.lord.x.toFixed(2)}, ${f.lord.y.toFixed(2)} hp ${f.lord.hp}/${f.lord.maxHp}` : 'has no body'}`);
      }
      if (openAt < 0) console.log('ring game still: NO GATE READ OPEN in this ride');
    }
    // THE FIGHT'S END (--death): the knight rides at the boss until the rules hold no fight; at a boss killed the
    // scene breaks the wall over the band's fade. A still at the tick of the end and every `breakEvery` after.
    if (a.death && r !== null) {
      const fade = r.fadeTicks;
      let diedAt = -1;
      const took = new Set();
      const wanted = typeof a.before === 'string' ? Number(a.before) : -1;
      let held = null;
      for (;;) {
        r = await ringNow();
        const f = await fight();
        if (diedAt < 0 && (r === null || r.stage === 'dead')) { diedAt = f.tick; console.log(`ring game still: the fight ended at tick ${diedAt} (the boss ${f.ended.at(-1) ?? 'UNKNOWN'}, the rules' own list); the band fades in ${fade} ticks; ${line(r, f)}`); }
        if (held !== null && diedAt === f.tick && held.fight.tick === diedAt - 1) {
          const file = `${OUT}/${name}-${subject}-${where}-before1.png`;
          if (!a.probe) writeFileSync(at(file), pngBytes(held.url));
          facts.push({ file, before: 1, ring: held.ring, view: held.view, counts: held.counts, fight: held.fight, ...more });
          console.log(`ring game still: ${name}-${subject}-${where}-before1 at tick ${held.fight.tick}  pictures ${held.counts.pictures}, px/L ${held.view.pxPerL.toFixed(3)}`);
        }
        if (diedAt < 0 && wanted >= 0 && f.tick >= wanted - WAY.fightTicks) {
          held = { ring: r, fight: f, view: await page.evaluate(() => window.blockDev.viewNow()), url: await page.evaluate(() => window.blockDev.png(1)), counts: await page.evaluate(() => window.blockDev.show(1)) };
        } else held = null;
        if (diedAt >= 0) {
          const since = f.tick - diedAt;
          // One still a tick: the rules hold the clock still for some frames at a boss's death (the same tick is read again).
          if (!took.has(since) && (since % WAY.breakEvery === 0 && since <= fade || WAY.breakAfter.includes(since - fade))) {
            took.add(since);
            const view = await page.evaluate(() => window.blockDev.viewNow());
            const url = await page.evaluate(() => window.blockDev.png(1));
            const counts = await page.evaluate(() => window.blockDev.show(1));
            const file = `${OUT}/${name}-${subject}-${where}-break+${since}.png`;
            if (!a.probe) writeFileSync(at(file), pngBytes(url));
            facts.push({ file, broke: since, fade, diedAt, ring: r, view, counts, fight: f, ...more });
            console.log(`ring game still: ${name}-${subject}-${where}-break+${since} of ${fade}  pictures ${counts.pictures}, stand-ins ${counts.standIns.length}, px/L ${view.pxPerL.toFixed(3)}`);
          }
          if (since >= fade + Math.max(...WAY.breakAfter)) break;
        }
        const near = diedAt >= 0 || (f.lord !== null && f.lord.hp <= f.lord.maxHp * WAY.nearShare) || (wanted >= 0 && f.tick >= wanted - WAY.fightTicks);
        const q = await ride(near ? 1 : WAY.fightTicks, null);
        if (q.end !== 'ticks') { console.log(`ring game still: the ride ended (${q.end}) at tick ${f.tick}`); break; }
        if (diedAt < 0 && f.tick % 1200 < WAY.fightTicks) console.log(`ring game still: ${line(r, f)}`);
      }
      if (diedAt < 0) throw new Error('the fight did not end');
    }
    if (errors.length) { failed = true; console.error(`ring game still: errors of the page at ${name}: ${errors.join(' | ')}`); }
    await context.close();
  }
  const tree = spawnSync('git', ['-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  if (!a.probe) writeFileSync(at(`${OUT}/FACTS-${subject}-${where}.json`), JSON.stringify({ made: `node tests/world/floors/dev/ring-game-still.mjs ${process.argv.slice(2).join(' ')}`, tree, painter: { file: PAINTER, sha256: painterSha }, browser: version, drawing, alpha: 1, seed, way: WAY, ride: 'the page\'s own rider, by inputs alone; no committed replay', stills: facts }, null, 1));
  console.log(`ring game still: ${version}, ${drawing}; the tree ${tree}`);
} catch (e) {
  failed = true;
  console.error(`ring game still: ${e.stack ?? e.message}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
