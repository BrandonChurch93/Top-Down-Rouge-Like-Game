// THE SHARE OF A FIGHT A BOSS STANDS WHITE, MEASURED (the lead's row of Dec 6, 2026, 2:14 PM MT: "A BOSS WHEN HIT IS A
// FLAT WHITE CUTOUT in 3 of 4 sampled frames of a thick fight: measure the share of frames a boss stands white through
// one fight with Flashing on"). The page of the bodies plays a stored ride of the repo step for step in the game's own
// level (its painted floor, marks, effects, knight and great bodies, the real rules, the scene of the build).
//
//   node src/world/bodies/dev/boss-flash.mjs [--ride judged/la1-5-none-seed-20261202-phone-upright.json] [--window phoneUpright] [--out out/work/bodies/boss-flash]
//
// NOTHING IS TYPED AS FOUND: the boss, his fight and its thickest second are found by the rules alone at each run
// (the body of form `boss` that is hit most; the fight from his first hit to his last; the second, of the rules' own
// step rate, that holds the most hits).
//  1. THE FLAG: after every step of the fight the scene is asked its list (dev.ts, flagsThrough) and the item it hands
//     the boss's painter is read: whether it carries the flag of a hit (FLAG.flash). The flag is the scene's
//     (src/scenes/level/model.ts, case enemyHit; kinds.ts hitFlashS, hitFlashMostPerS): a painter of a body lays
//     the hit's look while the item carries it, and at no other time: with Flashing on the whole white shape on a
//     regular and an elite, the capped pulse on a boss (plan.ts, HIT_CAPPED_FORM; the lead's ruling of Dec 6, 2026,
//     3:36 PM MT).
//  2. THE PICTURE: every step of the thickest second is drawn and the box round the boss kept as a PNG, the game's
//     own way and the whole white as it stood before the cap (the page's lever: dev.ts, bossHit), so that the flag
//     is checked against pixels by the sheet's script (assets-src/body-common/boss-flash-proof.py).
// Facts to <out>/BOSS-FLASH.json. The page is served by Vite's dev server (not the built site).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { openRules, readReplay } from '../../../../tools/lib/replay-run.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies/boss-flash';
const RIDE = typeof a.ride === 'string' ? a.ride : 'judged/la1-5-none-seed-20261202-phone-upright.json';
const WINDOW = typeof a.window === 'string' ? a.window : 'phoneUpright';
/** The form of a boss in the rules. */
const BOSS = 'boss';
/** The box kept round the boss, in his body's radii each way. The page's own, no number of the game. */
const BOX_RADII = 3;
/**
 * The ways drawn, each with the word of Flashing the scene is handed (dev.ts, flashingIs) and the page's lever
 * (dev.ts, bossHit): the game's own under on (the capped pulse on a boss), the whole white as it stood before
 * (the lever, under on), and the game's own under reduced and under off.
 */
const WAYS = [{ way: 'built', word: 'on', lever: 'built' }, { way: 'white', word: 'on', lever: 'white' }, { way: 'reduced', word: 'reduced', lever: 'built' }, { way: 'off', word: 'off', lever: 'built' }];
const setting = (name) => JSON.parse(readFileSync(at('src/data/settings.json'), 'utf8'))[name].value;
const HZ = setting('sim_step_hz');

// THE FIGHT, FOUND (the rules alone, before any page is opened)
const fight = await (async () => {
  const rules = await openRules();
  try {
    const { sim, data } = rules;
    const file = readReplay(RIDE).replay;
    const inputs = new Map();
    for (const i of file.inputs) { const { tick, ...body } = i; if (!inputs.has(tick)) inputs.set(tick, []); inputs.get(tick).push(body); }
    const run = sim.createSim(file.start, file.seed, file.capRow, sim.buildModules(), { data, buildCommit: file.buildCommit ?? '' });
    const bosses = new Map();
    for (let s = 0; s < file.steps; s++) {
      const report = run.step(inputs.get(s) ?? []);
      for (const e of run.state.enemies) if (e.form === BOSS && !bosses.has(e.id)) bosses.set(e.id, { id: e.id, body: e.body, hits: [], guarded: 0 });
      for (const ev of report.events) {
        if (ev.type !== 'enemyHit' || !bosses.has(ev.id)) continue;
        if (ev.guarded === true) bosses.get(ev.id).guarded += 1;
        else bosses.get(ev.id).hits.push(s + 1);
      }
    }
    const boss = [...bosses.values()].sort((x, y) => y.hits.length - x.hits.length)[0];
    if (!boss || boss.hits.length === 0) throw new Error(`no body of form "${BOSS}" is hit in ${RIDE}: the row needs another ride`);
    const first = boss.hits[0], last = boss.hits[boss.hits.length - 1];
    // the thickest second: the HZ steps from a hit on that hold the most hits
    let thick = { from: first, hits: 0 };
    for (let i = 0; i < boss.hits.length; i++) {
      let n = 0;
      for (let j = i; j < boss.hits.length && boss.hits[j] < boss.hits[i] + HZ; j++) n++;
      if (n > thick.hits) thick = { from: boss.hits[i], hits: n };
    }
    return { ride: RIDE, steps: file.steps, id: boss.id, body: boss.body, hits: boss.hits, guardedHits: boss.guarded, first, last, thick };
  } finally { await rules.close(); }
})();
console.log(`bodies boss flash: FOUND by the rules alone in ${RIDE}: ${fight.body} (id ${fight.id}), ${fight.hits.length} hits not guarded from step ${fight.first} to ${fight.last} (${((fight.last - fight.first) / HZ).toFixed(1)} s, ${(fight.hits.length / ((fight.last - fight.first) / HZ)).toFixed(2)} hits a second); its thickest second from step ${fight.thick.from}, ${fight.thick.hits} hits`);

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }
const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
const facts = { tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, browser: version, drawing, page: 'Vite\'s dev server, not the built site', stepHz: HZ, window: WINDOW, fight: { ...fight, hits: fight.hits.length, hitSteps: fight.hits } };
let failed = false;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  const { width, height } = cfg.windows[WINDOW];
  const file = JSON.parse(readFileSync(at(RIDE), 'utf8'));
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
  await page.evaluate(() => window.bodiesDev.load());
  // the colour the game lays a hit's shape in, as the page's painters hand it (dev.ts, hitColours: the setting HitFlash_rgb, addendum 047)
  facts.pulse = await page.evaluate(() => window.bodiesDev.hitColours().pulse);
  facts.marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
  facts.game = await page.evaluate(() => window.bodiesDev.gameOn());
  Object.assign(facts, { width, height });

  // 1. THE FLAG, every step of the fight
  await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
  await page.evaluate((n) => window.bodiesDev.replayTo(n), fight.first - 1);
  const flags = await page.evaluate(([n, look, form]) => window.bodiesDev.flagsThrough(n, look, form), [fight.last, fight.body, BOSS]);
  const said = flags.said;
  const count = (ch) => [...said].filter((c) => c === ch).length;
  const runs = [];
  for (let i = 0; i < said.length;) { let j = i; while (j < said.length && said[j] === said[i]) j++; runs.push({ what: said[i], from: flags.from + 1 + i, steps: j - i }); i = j; }
  const white = runs.filter((r) => r.what === '1'), between = runs.filter((r) => r.what === '0');
  // A FLASH AT AN EDGE OF THE LISTED STEPS is seen in part: the fight is listed from its first hit to its last, and a
  // flash the last hit starts runs on past the list (MEASURED Dec 7, 2026 on the joined head 86ef8dca: one flash of one
  // step among 95 of three). Each flash shorter than the longest is named with where it stands, so that a flash cut
  // short INSIDE the fight is told apart from one the list's edge cuts.
  const end = flags.from + said.length;
  const where = (r) => (r.from + r.steps - 1 === end ? 'cut by the end of the listed steps' : r.from === flags.from + 1 ? 'begun before the listed steps' : 'inside the fight');
  const whole = white.filter((r) => where(r) === 'inside the fight');
  const starts = white.map((r) => r.from);
  const rests = starts.slice(1).map((s, i) => s - starts[i]);
  const most = (list) => list.reduce((m, x) => Math.max(m, x), 0), least = (list) => list.reduce((m, x) => Math.min(m, x), Infinity);
  // the fullest second of the flag: the HZ steps that hold the most flagged steps
  let fullest = { from: flags.from + 1, flagged: 0 };
  for (let i = 0; i + HZ <= said.length; i++) { const n = [...said.slice(i, i + HZ)].filter((c) => c === '1').length; if (n > fullest.flagged) fullest = { from: flags.from + 1 + i, flagged: n }; }
  facts.flag = {
    from: flags.from + 1, to: flags.to, steps: said.length, flagged: count('1'), plain: count('0'), notListed: count('-'),
    share: count('1') / (count('1') + count('0')), flashes: white.length, flashStepsLeast: least(white.map((r) => r.steps)), flashStepsMost: most(white.map((r) => r.steps)),
    wholeFlashStepsLeast: least(whole.map((r) => r.steps)), short: white.filter((r) => r.steps < most(white.map((x) => x.steps))).map((r) => ({ from: r.from, steps: r.steps, where: where(r) })),
    startToStartLeast: least(rests), plainRunLeast: least(between.map((r) => r.steps)), fullestSecond: { ...fullest, share: fullest.flagged / HZ }, said,
  };
  console.log(`bodies boss flash: THE FLAG, steps ${facts.flag.from} to ${facts.flag.to}: ${facts.flag.flagged} of ${facts.flag.flagged + facts.flag.plain} listed steps carry it (${(100 * facts.flag.share).toFixed(1)} percent; ${facts.flag.notListed} steps not listed); ${white.length} flashes of ${facts.flag.flashStepsLeast} to ${facts.flag.flashStepsMost} steps, start to start at least ${facts.flag.startToStartLeast} steps; shorter than the longest: ${facts.flag.short.length === 0 ? 'none' : facts.flag.short.map((r) => `step ${r.from}, ${r.steps} (${r.where})`).join('; ')}; the fullest second from step ${fullest.from}: ${fullest.flagged} of ${HZ}`);

  // 2. THE PICTURE, every step of the thickest second, the game's own way and the page's lever (dev.ts, bossHit)
  facts.ways = {};
  let box = null;
  for (const { way, word, lever: asked } of WAYS) {
    await page.evaluate((f) => window.bodiesDev.startReplay(f), file);
    if (!(await page.evaluate((w) => window.bodiesDev.flashingIs(w), word))) throw new Error('the page\'s scene takes no word of Flashing');
    await page.evaluate((n) => window.bodiesDev.replayTo(n), fight.first - 1);
    const lever = await page.evaluate(([look, form, w]) => window.bodiesDev.bossHit(look, form, w), [fight.body, BOSS, asked]);
    // the lever sees every step of the fight before the second
    await page.evaluate(([n, look, form]) => window.bodiesDev.flagsThrough(n, look, form).to, [fight.thick.from - 1, fight.body, BOSS]);
    const stills = [];
    for (let s = fight.thick.from; s < fight.thick.from + HZ; s++) {
      await page.evaluate((n) => window.bodiesDev.replayTo(n), s);
      const place = await page.evaluate((id) => window.bodiesDev.placeOf(id), fight.id);
      if (place === null) { failed = true; console.error(`bodies boss flash: the boss does not live at step ${s}`); break; }
      if (box === null) box = { side: Math.round(2 * BOX_RADII * place.radiusPx), radiusPx: place.radiusPx, pxPerL: place.pxPerL };
      const x = Math.max(0, Math.min(width - box.side, Math.round(place.px - box.side / 2))), y = Math.max(0, Math.min(height - box.side, Math.round(place.py - box.side / 2)));
      const url = await page.evaluate(([bx, by, side]) => window.bodiesDev.cut(0, bx, by, side, side), [x, y, box.side]);
      const bytes = pngBytes(url);
      const name = `${OUT}/boss-${way}-${s}.png`;
      writeFileSync(at(name), bytes);
      stills.push({ step: s, tick: place.tick, file: name, sha256: createHash('sha256').update(bytes).digest('hex'), x, y, flag: said[s - flags.from - 1] ?? '?', hit: fight.hits.includes(s) });
    }
    // and on to the fight's end with no picture rendered: the flag as the lever saw it, the whole fight
    await page.evaluate(([n, look, form]) => window.bodiesDev.flagsThrough(n, look, form).to, [fight.last, fight.body, BOSS]);
    const let_ = await page.evaluate(() => window.bodiesDev.bossHitSaid());
    const shown = [...let_].filter((c) => c === '1').length;
    let full = 0;
    for (let i = 0; i + HZ <= let_.length; i++) full = Math.max(full, [...let_.slice(i, i + HZ)].filter((c) => c === '1').length);
    const inSecond = let_.slice(fight.thick.from - fight.first, fight.thick.from - fight.first + HZ);
    facts.ways[way] = { lever, flashing: word, steps: let_.length, shown, share: shown / let_.length, fullestSecond: full, theSecond: inSecond, stills };
    console.log(`bodies boss flash: ${way}: the flag of a hit stands on ${shown} of ${let_.length} steps of the fight (${(100 * shown / let_.length).toFixed(1)} percent), at most ${full} of ${HZ} in a second; the thickest second: ${inSecond}`);
    await page.evaluate(([look, form]) => window.bodiesDev.bossHit(look, form, 'built'), [fight.body, BOSS]);
    await page.evaluate(() => window.bodiesDev.flashingIs('on'));
  }
  facts.box = box;
  if (errors.length) { failed = true; console.error(`bodies boss flash: the page said: ${errors.join(' | ')}`); }
  await context.close();
  writeFileSync(at(`${OUT}/BOSS-FLASH.json`), JSON.stringify(facts, null, 1) + '\n');
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
