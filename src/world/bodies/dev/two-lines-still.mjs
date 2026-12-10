// The stills of THE BRIGAND CROSSBOWMAN AND THE WARHORN HERALD IN THE REAL LEVEL (the lead's word of Dec 5, 2026,
// 12:18 AM MT: both lines of src/world/bodies/index.ts; the mapper's row O1183: "both bodies' lines and their keys
// seen in the game's painter"). The real level of land 1 where the roster first sends each (game-plan/ENEMIES-rosters.md,
// Land 1: 4. Brigand Crossbowman, `First met: Level 2`; 6. Warhorn Herald, `First met: Level 4`), the game's own
// painted floor and marks, the real rules riding the seed, the knight kept alive (RunStart.keptAlive). For each
// window and each body the rules are ridden to the first card such a body plays whole and well inside the view
// (dev.ts, rideToAct); the same seed is then ridden again from its start, and drawn:
//   walk       BEFORE ticks before its tell begins (the page's own count, no number of the game), painter on: a key of
//              its walk or its idle, or of its hit where the knight has just struck it;
//   tell       the tell's last tick, painter on, and the same tick with the painter OFF (the scene's stand-in: what
//              main showed before the lines);
//   strike     the strike's first tick, painter on;
//   recover    the recovery's middle tick, painter on.
// The painter must be handed the state the rules are in and lay a key of that state's clip, or the run fails.
//   node src/world/bodies/dev/two-lines-still.mjs --seed <seed> [--from 5] [--within 600] [--starter <id>] [--rider round]
//        [--windows wide,ipad,phoneUpright,phoneSideways] [--out out/work/bodies/twolines]
// Writes <out>/twolines-<window>-<body>-<moment>-<on|off>.png and <out>/TWOLINES.json.
// assets-src/body-common/two-lines-proof.py proves the stills differ and lays the sheets.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/twolines';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 5;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
const starter = typeof a.starter === 'string' ? a.starter : null;
const rider = typeof a.rider === 'string' ? a.rider : 'round';
const WINDOWS = typeof a.windows === 'string' ? a.windows.split(',') : ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
/** How many ticks before its tell the walking still is taken: the page's own count, no number of the game. */
const BEFORE = 6;
/** The two bodies by their parts, each in the level the roster first sends it in. */
const BODIES = [
  { part: 'body-la1-brigand-crossbowman', short: 'crossbowman', name: 'the Brigand Crossbowman', level: 'LA1.2' },
  { part: 'body-la1-warhorn-herald', short: 'herald', name: 'the Warhorn Herald', level: 'LA1.4' },
  // the regular Battering Rammer (the lead's order of Dec 5, 2026, 3:44 AM MT; ENEMIES-rosters.md, Land 1, 7. Battering Rammer, `First met: Level 3`): asked by --body rammer alone
  { part: 'body-la1-battering-rammer', short: 'rammer', name: 'the Battering Rammer', level: 'LA1.3', asked: true },
].filter((b) => (typeof a.body === 'string' ? a.body === b.short : !b.asked));

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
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
    await page.evaluate(() => { window.bodiesDev.floorOn(); window.bodiesDev.marksOn(); });
    for (const body of BODIES) {
      const start = (lv) => page.evaluate(([s, r, st, rd, l]) => { const dev = window.bodiesDev; dev.ride(rd); dev.startRun(r, s, true, st, l); dev.paint('on'); }, [seed, row, starter, rider, lv]);
      await start(body.level);
      const first = await page.evaluate((sec) => window.bodiesDev.rideTo(sec), from);
      const hz = Math.round(first.tick / first.clockS);
      const rode = await page.evaluate(([w, p]) => window.bodiesDev.rideToAct(w, 1, p), [within, body.part]);
      const onTheWay = `cards of painted bodies that ended on the way, by part and cut: ${Object.entries(rode.seen).map(([k, n]) => `${k} x${n}`).join(', ') || 'none'}; of this body, out of the frame ${rode.missed.outOfFrame}, not whole ${rode.missed.notWhole}`;
      if (!rode.found) { failed = true; console.error(`bodies two lines: ${name}: ${body.name} played no card whole and well inside the view within ${within} s of second ${from} of ${body.level} (the ride stood at tick ${rode.tick}${rode.end ? `, the run ended: ${rode.end}` : ''}); ${onTheWay}`); continue; }
      const found = rode.found;
      console.log(`bodies two lines: ${name}: ${found.part} (${found.form}, id ${found.id}) played "${found.card}" in ${body.level}: ${found.stages.map((g) => `${g.state} ${g.since} to ${g.until}`).join(', ')}; ${onTheWay}`);
      const stage = (state) => found.stages.find((g) => g.state === state);
      const tell = stage('tell'), strike = stage('strike'), recover = stage('recover');
      const moments = [
        { moment: 'walk', state: 'move', clip: 'move', tick: tell.since - BEFORE, modes: ['on'] },
        { moment: 'tell', state: 'tell', clip: 'windup', tick: tell.until - 1, modes: ['off', 'on'] },
        { moment: 'strike', state: 'strike', clip: 'strike', tick: strike.since, modes: ['on'] },
        { moment: 'recover', state: 'recover', clip: 'recovery', tick: Math.floor((recover.since + recover.until) / 2), modes: ['on'] },
      ];
      // the same run again from its start: the rules are seeded, so the same body plays the same card on the same ticks
      await start(body.level);
      for (const m of moments) {
        for (const mode of m.modes) {
          const shot = await page.evaluate(([t, h, mo, id]) => {
            const dev = window.bodiesDev;
            const there = dev.rideTo((t - 0.5) / h);
            dev.paint('on'); dev.show(0);
            const where = dev.where(id);
            const laid = dev.laid();
            dev.paint(mo);
            const counts = dev.show(0);
            const url = dev.png(0);
            dev.paint('on'); dev.show(0);
            return { url, tick: there.tick, at: where, counts, bodies: laid.bodies, inView: there.painted };
          }, [m.tick, hz, mode, found.id]);
          const file = `${OUT}/twolines-${name}-${body.short}-${m.moment}-${mode}.png`;
          if (shot.tick !== m.tick || !shot.at) { failed = true; console.error(`bodies two lines: ${name}: ${body.name}: tick ${m.tick} was not shown (the run stood at ${shot.tick}; the body ${shot.at ? 'was' : 'was not'} handed to its painter)`); }
          // the painter is handed the state the rules are in, and lays a key of that state's clip
          else if (m.state !== 'move' && (shot.at.state !== m.state || !shot.at.key.includes(`${m.clip}-`))) { failed = true; console.error(`bodies two lines: ${name}: ${body.name}: tick ${m.tick}: the rules say ${m.state}, the scene handed "${shot.at.state}", the painter laid "${shot.at.key}"`); }
          else if (m.state === 'move' && !['move-', 'idle-', 'hit-'].some((c) => shot.at.key.includes(c))) { failed = true; console.error(`bodies two lines: ${name}: ${body.name}: tick ${m.tick}: before its tell the painter laid "${shot.at.key}"`); }
          const bytes = pngBytes(shot.url);
          writeFileSync(at(file), bytes);
          stills.push({ file, window: name, width, height, capRow: row, seed, starter, rider, keptAlive: true, level: body.level, body: body.part, short: body.short, name: body.name, id: found.id, form: found.form, card: found.card, stages: found.stages, moment: m.moment, state: m.state, painter: mode, tick: m.tick, clockS: m.tick / hz, handed: shot.at, pxPerL: shot.at ? shot.at.pxPerL : null, basePxPerL: shot.at ? shot.at.basePxPerL : null, zoom: shot.at ? shot.at.zoom : null, bodiesHanded: shot.bodies, inView: shot.inView[body.part] ?? null, standIns: shot.counts.standIns, sha256: createHash('sha256').update(bytes).digest('hex') });
          console.log(`bodies two lines: ${file}  ${width}x${height}  tick ${m.tick}: painter ${mode}; laid "${shot.at ? shot.at.key : 'nothing'}" (${shot.at ? shot.at.state : '-'}); ${shot.at ? shot.at.pxPerL.toFixed(2) : '-'} px a L; ${shot.bodies} bodies handed, stand-ins flagged ${shot.counts.standIns}`);
        }
      }
    }
    if (errors.length) { failed = true; console.error(`bodies two lines: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/TWOLINES.json`), JSON.stringify({ browser: version, drawing, seed, starter, rider, from, within, before: BEFORE, windows: WINDOWS, bodies: BODIES, stills }, null, 2) + '\n');
  console.log(`bodies two lines: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
