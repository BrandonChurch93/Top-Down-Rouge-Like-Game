// THE MEASURE OF A FLASH MADE BY THE RENDERER FROM THE KEY (the lead's order of Dec 4, 2026, 9:21 AM MT; the
// manager's BUILD-55 point 8a). A measure: nothing of it is in the game. The page is
// src/world/sheets/dev/flash.html (the level page with flash.ts over it); this driver stands outside src/
// because it reads the machine's clock to time the page's pictures (src/ reads none: tests/no-clock.test.ts).
//   node pipeline/art/flash-measure.mjs [--windows wide,ipad,phoneUpright,phoneSideways] [--frames 30] [--rounds 5]
// For each window: the judged ride of seed 20261202 is played once with no picture for the tick at which the
// most bodies are struck together; the page rides there and draws that tick six ways (as the ride has it and
// with every watched body struck on that tick; the packed flash frame and the flash made from the key in two ways), counts
// the pictures, the draw calls and the time a picture, and keeps the stills as working files. In the wide
// window single frames are drawn alone both ways and read back from the canvas: equal to the pixel or not.
// Record: pipeline/art/proof/flash-from-the-key.json. The sheet: src/world/sheets/dev/flash.py.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../tools/lib.mjs';
import { launch, pngBytes } from '../../tools/browser.mjs';

const a = args();
const cfg = config();
const RIDE = { wide: 'judged/la1-1-none-seed-20261202-wide.json', ipad: 'judged/la1-1-none-seed-20261202-ipad.json', phoneUpright: 'judged/la1-1-none-seed-20261202-phone-upright.json', phoneSideways: 'judged/la1-1-none-seed-20261202-phone-sideways.json' };
const windows = (typeof a.windows === 'string' ? a.windows : 'wide,ipad,phoneUpright,phoneSideways').split(',');
const FRAMES = typeof a.frames === 'string' ? Number(a.frames) : 30, ROUNDS = typeof a.rounds === 'string' ? Number(a.rounds) : 5;
const ALPHA = 0.5, PAGE = '/src/world/sheets/dev/flash.html', WORK = 'out/work/sheets/flash', OUT = 'pipeline/art/proof';
const git = (...c) => spawnSync('git', c, { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const median = (v) => [...v].sort((x, y) => x - y)[Math.floor(v.length / 2)];
const pack = JSON.parse(readFileSync(at('public/assets/la1/pack.json'), 'utf8'));
const names = Object.keys(pack.frames);

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error', appType: 'mpa',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/sheets/dev/flash.html'] },
  cacheDir: at('out/work/sheets/.vite-flash'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const record = { made: `node pipeline/art/flash-measure.mjs --windows ${windows.join(',')} --frames ${FRAMES} --rounds ${ROUNDS}`, tree: git('rev-parse', 'HEAD'), browser: version, drawing, alpha: ALPHA, frames: FRAMES, rounds: ROUNDS, windows: {}, single: null };
try {
  mkdirSync(at(WORK), { recursive: true });
  const { buildModules, createSim } = await server.ssrLoadModule('/src/sim/index.ts');
  for (const name of windows) {
    const { width, height } = cfg.windows[name];
    const text = readFileSync(at(RIDE[name]));
    const file = JSON.parse(text.toString('utf8'));
    // the ride with no picture: the bodies struck (not guarded) tick by tick, and every (body, form) of the ride
    const sim = createSim(file.start, file.seed, file.capRow, buildModules(), { buildCommit: file.buildCommit ?? '' });
    const inputs = new Map();
    for (const { tick, ...body } of file.inputs) inputs.set(tick, [...(inputs.get(tick) ?? []), body]);
    const struck = [], lines = new Set();
    for (let played = 0; played < file.steps && sim.state.run.end === null; played++) {
      const report = sim.step(inputs.get(played) ?? []);
      const ids = new Set();
      for (const e of report.events) if (e.type === 'enemyHit' && e.guarded !== true) ids.add(e.id);
      if (ids.size) struck.push({ tick: sim.state.clock.tick, n: ids.size });
      for (const e of sim.state.enemies) lines.add(`${e.body}\t${e.form}`);
    }
    const best = [...struck].sort((x, y) => y.n - x.n || x.tick - y.tick).slice(0, 3);
    console.log(`flash: ${name}: ${RIDE[name]}: ${struck.length} ticks with a body struck; the most at one tick: ${best.map((b) => `${b.n} at tick ${b.tick}`).join(', ')}`);

    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.setDefaultTimeout(0);
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.sheetsLevel) && Boolean(window.sheetsFlash), null, { timeout: 60000 }).catch(() => { throw new Error(`the page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    await page.evaluate(([f]) => window.sheetsLevel.startReplay(f), [file]);
    const door = await page.evaluate(() => window.sheetsLevel.world('/assets/'));
    if (!door.ready || !door.stood || door.faults.length) throw new Error(`the door did not stand: ${JSON.stringify(door)}`);
    const pairs = await page.evaluate(([n]) => window.sheetsFlash.pair(n), [names]);
    const watched = await page.evaluate(([l]) => window.sheetsFlash.watch(l), [[...lines].map((l) => l.split('\t'))]);
    const hz = await page.evaluate(() => window.sheetsTell?.hz?.() ?? null).catch(() => null) ?? file.start.hz ?? null;
    // the tick: the picture is of the state after the step, so the page rides to the struck tick itself
    const went = await page.evaluate(([t]) => { const s = window.sheetsLevel; let r = s.rideTo(1); const perS = r.tick / r.clockS; r = s.rideTo(t / perS); return { ...r, perS }; }, [best[0].tick]);
    if (went.end !== 'reached' || went.tick !== best[0].tick) throw new Error(`the ride did not stop at tick ${best[0].tick}: ${JSON.stringify(went)}`);
    const held = await page.evaluate(() => window.sheetsLevel.held());
    if (held !== null && held.equal !== held.passed) throw new Error(`the ride is not the replay's: ${held.equal} of ${held.passed}`);
    const win = { window: name, width, height, ride: RIDE[name], rideSha256: createHash('sha256').update(text).digest('hex'), tick: went.tick, struckAtTheTick: best[0].n, checkpoints: held, pairs, watched: watched.length, states: {}, ms: {}, stills: {} };
    // `made` 1: a batcher of its own (each whitened picture ends two batches); `word` 2: a word more in the engine's batch shader (no batch ends)
    const STATES = [['ride-packed', 0, false], ['ride-made', 1, false], ['ride-word', 2, false], ['all-packed', 0, true], ['all-made', 1, true], ['all-word', 2, true]];
    for (const [key, made, forced] of STATES) {
      const got = await page.evaluate(([m, f, al]) => { window.sheetsFlash.mode(m, f); const c = window.sheetsFlash.show(al); return { c, url: window.sheetsFlash.png(al) }; }, [made, forced, ALPHA]);
      const bytes = pngBytes(got.url);
      const path = `${WORK}/${name}-${key}.png`;
      writeFileSync(at(path), bytes);
      win.states[key] = got.c;
      win.stills[key] = { file: path, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), kept: false };
      console.log(`flash: ${name}: ${key}: ${got.c.bodies} bodies watched, ${got.c.flagged} carry the ride's flash, ${got.c.flashed} are laid a flash picture${forced && got.c.none.length ? ` (none over: ${got.c.none.join(', ')})` : ''}; ${got.c.flashSprites} flash pictures, ${got.c.swapped} made from the key; ${got.c.pictures} pictures, ${got.c.calls} draw calls`);
    }
    // the time a picture: the four ways in turn, ROUNDS times, FRAMES pictures each; the middle value of each
    const times = Object.fromEntries(STATES.map(([k]) => [k, []]));
    for (let round = 0; round < ROUNDS; round++) {
      for (const [key, made, forced] of STATES) {
        await page.evaluate(([m, f, al]) => { window.sheetsFlash.mode(m, f); window.sheetsFlash.draw(2, al); }, [made, forced, ALPHA]);
        const t0 = process.hrtime.bigint();
        await page.evaluate(([n, al]) => window.sheetsFlash.draw(n, al), [FRAMES, ALPHA]);
        times[key].push(Number(process.hrtime.bigint() - t0) / 1e6 / FRAMES);
      }
    }
    for (const [key] of STATES) win.ms[key] = { median: Number(median(times[key]).toFixed(2)), least: Number(Math.min(...times[key]).toFixed(2)), most: Number(Math.max(...times[key]).toFixed(2)) };
    console.log(`flash: ${name}: ms a picture (middle of ${ROUNDS} rounds of ${FRAMES}): ${STATES.map(([k]) => `${k} ${win.ms[k].median} (${win.ms[k].least} to ${win.ms[k].most})`).join('; ')}`);
    if (name === 'wide') {
      // single frames alone on the canvas, both ways, read back: three of each kind, in four settings each
      const whole = names.filter((n) => /\/flash-/.test(n) && !/\/flash-(head|nohead)-/.test(n));
      const pick = (part) => { const l = whole.filter((n) => n.startsWith(`${part}/`)); return [l[0], l[Math.floor(l.length / 2)], l[l.length - 1]]; };
      const kinds = { regular: 'body-la1-boar-raider', 'regular 2': 'body-la1-gargoyle-hound', elite: 'body-la1-boar-raider-elite', 'named elite': 'body-la1-ironclad-captain', boss: 'body-la1-siege-breaker-ogre', giant: 'body-la1-giant-gargoyle-hound', 'giant 2': 'body-la1-giant-battering-rammer' };
      const tint = JSON.parse(readFileSync(at('src/world/bodies/plan-lines.json'), 'utf8'));
      const dark = Number.parseInt(String((tint.values ?? tint).edge_dark_rgb?.value ?? (tint.values ?? tint).edge_dark_rgb ?? '#1a1410').replace('#', ''), 16);
      const SETTINGS = [
        { say: 'its own size, on whole pixels, white', x: 960, y: 900, scale: 1, mirror: false, tint: 0xffffff, alpha: 1 },
        { say: 'smaller, between pixels, mirrored, white', x: 960.37, y: 700.61, scale: 0.4375, mirror: true, tint: 0xffffff, alpha: 1 },
        { say: 'larger, between pixels, white, part clear', x: 801.13, y: 990.27, scale: 1.3125, mirror: false, tint: 0xffffff, alpha: 0.5 },
        { say: 'the tint of the reduced flashing (the dark edge colour, part clear)', x: 960.37, y: 900.61, scale: 0.8125, mirror: true, tint: dark, alpha: 0.25 },
      ];
      const rows = [];
      for (const [kind, part] of Object.entries(kinds)) for (const f of pick(part)) for (const s of SETTINGS) {
        const k = f.replace('/flash-', '/');
        const r = await page.evaluate(([fn, kn, st]) => window.sheetsFlash.equal(fn, kn, st.x, st.y, st.scale, st.mirror, st.tint, st.alpha, 0x5a7a46), [f, k, s]);
        rows.push({ kind, flash: f, key: k, setting: s.say, ...r });
      }
      // the two layers of an elite's travelling head: the key holds its outline, the flash frame does not
      for (const f of names.filter((n) => /boar-raider-elite\/flash-(head|nohead)-/.test(n)).slice(0, 2)) {
        const k = f.replace('/flash-', '/');
        const r = await page.evaluate(([fn, kn, st]) => window.sheetsFlash.equal(fn, kn, st.x, st.y, st.scale, st.mirror, st.tint, st.alpha, 0x5a7a46), [f, k, SETTINGS[0]]);
        rows.push({ kind: 'elite, a layer of the travelling head', flash: f, key: k, setting: SETTINGS[0].say, ...r });
      }
      const whole9 = rows.filter((r) => !r.kind.includes('layer'));
      record.single = { ground: '#5a7a46', tintRgb: dark, rows, frames: new Set(whole9.map((r) => r.flash)).size, pictures: whole9.length, equal: whole9.filter((r) => r.differ === 0 && r.drawn > 0).length, equalWord: whole9.filter((r) => r.differ2 === 0 && r.drawn > 0).length, mostPixels: Math.max(...whole9.map((r) => Math.max(r.differ, r.differ2))), mostStep: Math.max(...whole9.map((r) => Math.max(r.most, r.most2))), empty: whole9.filter((r) => !(r.drawn > 0)).length };
      console.log(`flash: single frames: ${record.single.frames} frames in ${SETTINGS.length} settings, ${record.single.pictures} pictures: ${record.single.equal} equal to the pixel by a batcher of its own, ${record.single.equalWord} by a word in the batch shader; where they differ, at most ${record.single.mostPixels} pixels by at most ${record.single.mostStep} of 255; ${record.single.empty} empty; the layers of a travelling head: ${rows.filter((r) => r.kind.includes('layer')).map((r) => `${r.flash} ${r.differ} pixels differ`).join(', ')}`);
    }
    win.errors = errors;
    if (errors.length) { failed = true; console.error(`flash: FAULT ${name}: ${errors.join(' | ')}`); }
    record.windows[name] = win;
    await context.close();
  }
  writeFileSync(at(`${OUT}/flash-from-the-key.json`), JSON.stringify(record, null, 2) + '\n');
} catch (e) {
  failed = true;
  console.error(`flash: ${e.stack ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
