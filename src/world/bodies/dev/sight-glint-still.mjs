// THE BRIGAND CROSSBOWMAN'S TELL IN THE REAL LEVEL, BEFORE AND AFTER HIS SIGHT'S GLINT WAS LAID (the lead's order bod166
// of Dec 10, 2026, 1:40 AM MT: "a sheet of his tell before and after at true size on the computer and the upright
// phone"; game-plan/ENEMIES-behaviours.md l.246, "W3 holds the straight aiming silhouette, sight glint at the origin").
// The real level of land 1 where the roster first sends him (game-plan/ENEMIES-rosters.md l.67, `First met: Level 2`)
// on the page of the bodies (dev.ts): the game's own painted floor, marks, effects, knight and bodies, the real rules
// riding the seed, the knight kept alive (RunStart.keptAlive). For each window the rules are ridden to the first Single
// Bolt such a body plays whole and well inside the view (dev.ts, rideToAct); the same seed is then ridden again from
// its start, and of his tell these steps are drawn, each a cut of the window round him at the window's own px:
//   w1, w2     the first step of his first and of his second key;
//   w3-first   the first step of his third key, the sight's key (the glint opens from nothing: none is seen yet);
//   w3-2 ...   steps of that key, to its last, the step before the release;
// each step twice: AFTER, as the game lays it (the glint's shapes counted by the page: dev.ts, glint 'count'), and
// BEFORE, the same step with the glint's shapes not laid (dev.ts, glint 'off': what main 817cc4b7 drew).
// No step, tick or id is typed: the keys' first steps are the body's own clip (bodiesDev.bodies, hook.keys.windup).
//   node src/world/bodies/dev/sight-glint-still.mjs --seed <seed> [--from 5] [--within 600] [--rider round]
//        [--part <his part> --name <his name> --level <LA1.n>] [--probe] [--nopack]
//        [--windows wide,phoneUpright] [--out out/work/bodies/sightglint]
// Writes <out>/glint-<window>-<step>-<before|after>.png and <out>/SIGHT-GLINT.json.
// assets-src/body-common/sight-glint-proof.py proves the stills and lays the sheet.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/sightglint';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 5;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
const rider = typeof a.rider === 'string' ? a.rider : 'round';
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'phoneUpright'];
/** Whose tell: the regular Brigand Crossbowman in the level the roster first sends him, or (--part, --name, --level) another part of his with a sight of its own. */
const BODY = {
  part: typeof a.part === 'string' ? a.part : 'body-la1-brigand-crossbowman',
  name: typeof a.name === 'string' ? a.name : 'the Brigand Crossbowman',
  level: typeof a.level === 'string' ? a.level : 'LA1.2',
};
/** --probe: ride and say who was found and which bodies played a card whole; no still. --nopack: the pack of a run before is read again. */
const PROBE = a.probe === true || a.probe === 'true', NOPACK = a.nopack === true || a.nopack === 'true';
/** The page's own, no number of the game: the cut round him in his own drawn lengths, wide and tall, and how far over his feet its middle lies; how many steps of the sight's key are shown at most. */
const CUT_WIDE = 4.2, CUT_TALL = 3, CUT_UP = 0.5, W3_SHOWN = 4;

const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const packed = NOPACK ? { status: 0, stdout: '', stderr: '' } : spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const cases = {};
let failed = false;
const fail = (why) => { failed = true; console.error(`bodies sight glint: ${why}`); };
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
    const row = pageRowOf(name);
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`${base}/src/world/bodies/dev/index.html`);
    await page.waitForFunction(() => Boolean(window.bodiesDev), null, { timeout: 120000 });
    await page.evaluate(() => window.bodiesDev.load('/out/work/bodies/pack/'));
    const game = await page.evaluate(() => { const dev = window.bodiesDev; dev.floorOn(); dev.marksOn(); return dev.gameOn(); });
    const start = () => page.evaluate(([s, r, rd, l]) => { const dev = window.bodiesDev; dev.ride(rd); dev.startRun(r, s, true, null, l); dev.paint('on'); }, [seed, row, rider, BODY.level]);
    await start();
    const first = await page.evaluate((sec) => window.bodiesDev.rideTo(sec), from);
    const hz = Math.round(first.tick / first.clockS);
    const rode = await page.evaluate(([w, p]) => window.bodiesDev.rideToAct(w, 1, p), [within, BODY.part]);
    if (PROBE) { console.log(`bodies sight glint: probe: ${name}: ${BODY.level}, seed ${seed}, ${within} s from second ${from}: ${rode.found ? `FOUND ${rode.found.part} (${rode.found.form}, id ${rode.found.id}) "${rode.found.card}" at tick ${rode.found.tick}` : `none of ${BODY.part} (the ride stood at tick ${rode.tick}${rode.end ? `, the run ended: ${rode.end}` : ''})`}; played whole: ${JSON.stringify(rode.seen)}; missed: ${JSON.stringify(rode.missed)}`); await context.close(); continue; }
    if (!rode.found) { fail(`${name}: ${BODY.name} played no card whole and well inside the view within ${within} s of second ${from} of ${BODY.level} (the ride stood at tick ${rode.tick}${rode.end ? `, the run ended: ${rode.end}` : ''})`); await context.close(); continue; }
    const found = rode.found;
    const tell = found.stages.find((g) => g.state === 'tell');
    const hook = await page.evaluate((p) => window.bodiesDev.bodies.find((b) => b.part === p), BODY.part);
    const starts = hook.hook.keys.windup;
    if (hook.hook.card !== found.card || starts.length < 3 || tell.until - tell.since !== hook.hook.tell) { fail(`${name}: the card played ("${found.card}", a tell of ${tell.until - tell.since} steps) is not the page's card of him ("${hook.hook.card}", ${hook.hook.tell} steps, ${starts.length} keys)`); await context.close(); continue; }
    // the steps of the tell shown: the first of W1 and of W2, then of W3 (the tell's steps from starts[2] to its last) its first, its second and the rest evenly to the last
    // a part with a fourth key (his elite: l.245, "Elite W4 reveals a forked charge at the muzzle") holds the sight's key to that key's first step
    // a key's first step is the first whole step at or after its start (an elite's keys begin between two steps)
    const firsts = starts.map((k) => Math.ceil(k));
    const w3 = firsts[2], ends = tell.until - tell.since, last = (firsts[3] ?? ends) - 1;
    const inner = [];
    for (let i = 0; i < W3_SHOWN; i++) inner.push(Math.round(w3 + 1 + (i * (last - w3 - 1)) / (W3_SHOWN - 1)));
    const steps = [
      { what: 'w1', key: 1, step: firsts[0] }, { what: 'w2', key: 2, step: firsts[1] }, { what: 'w3-first', key: 3, step: w3 },
      ...[...new Set(inner)].map((s) => ({ what: `w3-${s - w3 + 1}`, key: 3, step: s })),
      ...(firsts[3] !== undefined ? [{ what: 'w4-first', key: 4, step: firsts[3] }, { what: 'w4-last', key: 4, step: ends - 1 }] : []),
    ];
    console.log(`bodies sight glint: ${name}: ${found.part} (${found.form}, id ${found.id}) played "${found.card}" in ${BODY.level}: tell ${tell.since} to ${tell.until}; his keys begin at steps ${starts.map((k) => Number(k.toFixed(2))).join(', ')} of it, their first whole steps are ${firsts.join(', ')}`);
    // the same run again from its start: the rules are seeded, so the same body plays the same card on the same ticks
    await start();
    const shots = [];
    let box = null;
    for (const s of steps) {
      const tick = tell.since + s.step;
      const shot = await page.evaluate(([t, h, id, cw, ct, cu, W, H, fixed, part]) => {
        const dev = window.bodiesDev;
        const there = dev.rideTo((t - 0.5) / h);
        dev.paint('on'); dev.show(0);
        const where = dev.where(id);
        if (!where) return { tick: there.tick, at: null };
        const drawn = dev.bodies.find((b) => b.part === part).drawnL * where.pxPerL;
        // one box for the whole tell, round where he stands at its first step shown (he stands still in his tell; the camera follows the knight)
        const w = Math.round(cw * drawn), hh = Math.round(ct * drawn);
        const x = Math.min(Math.max(Math.round(where.px - w / 2), 0), W - w), y = Math.min(Math.max(Math.round(where.py - cu * drawn - hh / 2), 0), H - hh);
        const b = { x, y, w, h: hh };
        dev.glint('count');
        const after = dev.cut(0, b.x, b.y, b.w, b.h);
        const shapes = dev.glintSeen(id);
        dev.glint('off');
        const before = dev.cut(0, b.x, b.y, b.w, b.h);
        const dropped = dev.glintSeen(id);
        dev.glint('game'); dev.show(0);
        return { tick: there.tick, at: where, box: b, after, before, shapes, dropped, standIns: dev.standInsLeft ? dev.standInsLeft() : null };
      }, [tick, hz, found.id, CUT_WIDE, CUT_TALL, CUT_UP, width, height, box, BODY.part]);
      if (shot.tick !== tick || !shot.at) { fail(`${name}: tick ${tick} was not shown (the run stood at ${shot.tick}; the body ${shot.at ? 'was' : 'was not'} handed to its painter)`); continue; }
      if (shot.at.state !== 'tell' || !shot.at.key.endsWith(`windup-${s.key}`)) { fail(`${name}: tick ${tick}: the rules say tell and key ${s.key}, the scene handed "${shot.at.state}", the painter laid "${shot.at.key}"`); continue; }
      box = box ?? shot.box;
      const cuts = {};
      for (const way of ['before', 'after']) {
        const file = `${OUT}/glint-${name}-${s.what}-${way}.png`;
        const bytes = pngBytes(shot[way]);
        writeFileSync(at(file), bytes);
        cuts[way] = { file, sha256: createHash('sha256').update(bytes).digest('hex') };
      }
      shots.push({ what: s.what, key: s.key, step: s.step, tick, laid: shot.at.key, facing: shot.at.facing, px: [shot.at.px, shot.at.py], box: shot.box, shapes: shot.shapes, dropped: shot.dropped, cuts });
      console.log(`bodies sight glint: ${name}: ${s.what}: step ${s.step} of the tell (tick ${tick}): laid "${shot.at.key}", the glint's shapes ${shot.shapes} (dropped for the still before: ${shot.dropped}); ${shot.at.pxPerL.toFixed(2)} px a L; cut ${shot.box.w}x${shot.box.h}`);
    }
    const pxPerL = await page.evaluate((id) => { const w = window.bodiesDev.where(id); return w ? w.pxPerL : null; }, found.id);
    cases[name] = { window: name, width, height, capRow: row, seed, rider, keptAlive: true, level: BODY.level, body: BODY.part, name: BODY.name, id: found.id, form: found.form, card: found.card, tell: { since: tell.since, until: tell.until, steps: tell.until - tell.since }, keyStarts: starts, keyFirstSteps: firsts, pxPerL, game, shots };
    if (errors.length) fail(`${name}: the page said: ${errors.join(' | ')}`);
    await context.close();
  }
  writeFileSync(at(`${OUT}/SIGHT-GLINT.json`), JSON.stringify({ tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, browser: version, drawing, seed, rider, from, within, windows: WINDOWS, cases }, null, 2) + '\n');
  console.log(`bodies sight glint: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
