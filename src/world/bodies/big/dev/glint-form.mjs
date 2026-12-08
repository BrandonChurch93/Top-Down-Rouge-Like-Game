// The Quarrelmaster's crank glint ON THE STRIPS: his plain form and his STRONGER FORM, a level aim and a steep aim
// down, each under the three words of the player's `flashing` (on, reduced, off), with the glint and without it:
//   node src/world/bodies/big/dev/glint-form.mjs --strips out/work/giants/crank,out/work/giants/crank-phone
//   --out out/work/giants/glint-form   another folder under out/ for what it writes
//   --card fan                         the attack whose recovery the rules begin the Crank Wind on, by a name of it
// WHY A STRIP AND NOT THE GAME: the stronger form's frames stand in further.json and in no pack (the lead's ruling of
// Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS PACKED"), so the game cannot show him. Here a pack is made
// under <out>/ of a folder of links to assets-src/ in which his part alone is read WHOLE (whole-part.mjs: part.json
// and further.json as one); the dev page enters it and draws him alone on a flat ground by his own painter
// (layeredPainter) and what his body lays over its own item (the effects painter's glint, src/world/effects/crank.ts)
// through a sink of the page's own that carries the word of `flashing` (dev.ts, strip, wind). NO RULES AND NO SCENE
// ARE IN IT: it shows the two painters, and is no claim of what the game shows at play. The plain form is drawn the
// same way beside him, so that the strip can be held against the game's own stills of the plain form.
// READ, NOT TYPED: the pixels a L and the two aims are those of the rides of dev/crank-strip.mjs (a folder a window:
// the first row of the first window of the Crank Wind in which every picture of the level layer's turn shows, and
// of the first in which every picture of the aim-down layer's turn shows); the ticks drawn are the first of the
// window on which the page's own sink was handed each picture of the turn (a strip of every tick of the window is
// drawn first and its names read). It writes glint-<window>-<form>-<layer>-glint.png, the same -bare.png and FACTS-glint-form.json;
// glint-form-sheet.py lays them as sheets. Reads no clock and no random number.
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { createServer } from 'vite';
import { standingPacks } from './standing.mjs';
import { wholePart } from '../whole-part.mjs';
import { args, at, config, ROOT } from '../../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/giants/glint-form';
const STRIPS = typeof a.strips === 'string' ? a.strips.split(',').filter(Boolean) : [];
const CARD = typeof a.card === 'string' ? a.card : 'fan';
if (!OUT.startsWith('out/') || STRIPS.length === 0) { console.error('glint form: --strips <folders of dev/crank-strip.mjs> and an --out under out/'); process.exit(2); }
const PAGE = '/src/world/bodies/big/dev/index.html';
/** The ground of the strips, as still.mjs has it. */
const GROUND = 0x626e24;
/** The words of `flashing`, in the order drawn (game-plan/GAME-PLAN-settings.md l.36). */
const WORDS = ['on', 'reduced', 'off'];
const SRC = 'assets-src';
/** The cells a row of the strip of every tick: the page's own, so that no canvas is wider than a browser draws. */
const SCAN_ROW = 10;

// ---- the picks of the rides: the window, its pixels a L, the two aims ----
const picks = [];
let PART = null;
for (const folder of STRIPS) {
  const strip = JSON.parse(readFileSync(at(join(folder, 'CRANK-STRIP.json')), 'utf8'));
  if (PART !== null && PART !== strip.part) throw new Error(`${folder} is of another part (${strip.part}) than ${PART}`);
  PART = strip.part;
  const book = JSON.parse(readFileSync(at('src/world/bodies/big/layers.json'), 'utf8')).parts[PART];
  const firstRow = (down) => {
    const turn = [...new Set(down ? book.downTurn : book.crankTurn)];
    for (const ride of strip.rides) for (const w of ride.windows) {
      const seen = new Map();
      for (const r of [...w.rows].sort((p, q) => p.at - q.at)) if (r.told.down === down && r.untold.down === down && r.told.bow === r.untold.bow && !seen.has(r.told.bow)) seen.set(r.told.bow, r);
      if (turn.every((n) => seen.has(n))) return { ride: ride.replay, from: w.from, row: seen.get(turn[0]) };
    }
    throw new Error(`${folder}: no window of the Crank Wind shows every picture of the ${down ? 'aim-down' : 'level'} layer's turn`);
  };
  const level = firstRow(false), down = firstRow(true);
  picks.push({
    folder, window: strip.window, pxPerL: cfg.windows[strip.window].width / level.row.view.w,
    aims: { level: { deg: level.row.aimDeg, ride: level.ride, from: level.from }, down: { deg: down.row.aimDeg, ride: down.ride, from: down.from } },
  });
}
const BOOK = JSON.parse(readFileSync(at('src/world/bodies/big/layers.json'), 'utf8')).parts[PART];
const LOOK = JSON.parse(readFileSync(at('src/world/bodies/big/keys.json'), 'utf8')).parts[PART]?.look;
if (!LOOK || !BOOK.stronger) throw new Error(`${PART}: keys.json names no look of it, or layers.json no stronger form`);
/** The forms and the layers drawn: whether the item asks the stronger form's picture, and the turn's pictures by the layers' book. */
const FORMS = [
  { form: 'plain', stronger: false, turns: { level: BOOK.crankTurn, down: BOOK.downTurn } },
  { form: 'stronger', stronger: true, turns: { level: BOOK.stronger.crankTurn, down: BOOK.stronger.downTurn } },
];

// ---- the pack: assets-src/ by links, his part alone read whole ----
mkdirSync(at(OUT), { recursive: true });
const farm = at(`${OUT}/src`);
rmSync(farm, { recursive: true, force: true });
mkdirSync(farm, { recursive: true });
for (const n of readdirSync(at(SRC)).sort()) {
  const from = at(join(SRC, n));
  if (!statSync(from).isDirectory()) continue;
  if (n !== PART) { symlinkSync(from, join(farm, n)); continue; }
  mkdirSync(join(farm, n));
  for (const f of readdirSync(from)) if (f !== 'part.json') symlinkSync(join(from, f), join(farm, n, f));
  const whole = wholePart(PART);
  writeFileSync(join(farm, n, 'part.json'), JSON.stringify(whole));
  console.log(`glint form: ${OUT}/src/${n}/part.json: ${whole.frames.length} frames (part.json and further.json as one); every other part a link`);
}
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', `${OUT}/src`, '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
process.stdout.write(packed.stdout.split('\n').slice(-3).join('\n'));
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/big/dev/index.html'] },
  cacheDir: at(`${OUT}/.vite`),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
try {
  const out = [];
  for (const p of picks) {
    const { width, height } = cfg.windows[p.window];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.bigDev), null, { timeout: 120000 });
    await page.evaluate(([u, standing]) => window.bigDev.load(u, [], standing), [`/${OUT}/pack/`, standingPacks(at(`${OUT}/pack`))]);
    const info = await page.evaluate(([id]) => window.bigDev.pick(id), [LOOK]);
    const attack = info.attacks.find((x) => x.names.some((n) => n.toLowerCase().includes(CARD.toLowerCase())));
    if (!attack) throw new Error(`the body has no attack named like "${CARD}" (${info.attacks.map((x) => x.names.join('/')).join(', ')})`);
    for (const f of FORMS) for (const layer of ['level', 'down']) {
      const angle = (p.aims[layer].deg * Math.PI) / 180;
      const all = (await page.evaluate(([card, stronger]) => window.bigDev.wind(card, stronger), [attack.names[0], f.stronger])).map((m) => ({ ...m, angle }));
      // every tick of the window once, the names the page's sink was handed read: the first tick of each picture of the turn
      const scan = await page.evaluate(([m, px, g, n]) => window.bigDev.strip(m.map((x) => ({ ...x, flashing: 'on' })), px, 1, g, n).then((s) => s.cells), [all, p.pxPerL, GROUND, SCAN_ROW]);
      const turn = [...new Set(f.turns[layer])], first = new Map();
      scan.forEach((names, i) => { for (const n of turn) if (names.includes(`${PART}/${n}`) && !first.has(n)) first.set(n, i); });
      if (!turn.every((n) => first.has(n))) { failed = true; console.error(`glint form: ${p.window}, ${f.form}, ${layer}: the window shows ${[...first.keys()].join(' ')} of ${turn.join(' ')}`); continue; }
      const ticks = turn.map((n) => first.get(n));
      // TWO STRIPS OF ONE LAYOUT, a row a word of `flashing`, a cell a tick: with the glint, and the same without it
      // (the body's painter alone), so that a cell of the one and the same cell of the other differ by the glint alone
      for (const bare of [false, true]) {
        const list = [];
        for (const w of WORDS) for (const t of ticks) list.push({ ...all[t], flashing: w, bare, label: `${all[t].label}, flashing ${w}${bare ? ', no glint' : ''}` });
        const s = await page.evaluate(([m, px, g, n]) => window.bigDev.strip(m, px, 1, g, n), [list, p.pxPerL, GROUND, ticks.length]);
        // what was laid over the body: every name that is no frame of his part and no shadow (the shadow lies
        // on the ground under every body, the bare one too)
        const over = s.cells.map((names) => names.filter((n) => !n.startsWith(`${PART}/`) && !n.includes('shadow')));
        const wrong = list.filter((m, i) => (bare ? over[i].length !== 0 : over[i].length === 0));
        if (wrong.length > 0) { failed = true; console.error(`glint form: ${p.window}, ${f.form}, ${layer}: ${wrong.length} cells whose glint is not as asked (${wrong.map((m) => m.label).join('; ')})`); }
        const file = `${OUT}/glint-${p.window}-${f.form}-${layer}-${bare ? 'bare' : 'glint'}.png`;
        const bytes = pngBytes(s.url);
        writeFileSync(at(file), bytes);
        out.push({
          file, window: p.window, form: f.form, picture: all[0].at.picture ?? null, layer, glint: !bare, aimDeg: p.aims[layer].deg, aimOf: p.aims[layer], pxPerL: p.pxPerL, ticks, turn,
          rows: WORDS, perRow: ticks.length, cellW: s.cellW, cellH: s.cellH, width: s.width, height: s.height,
          spins: ticks.map((t) => all[t].at.spin), words: ticks.map((t) => all[t].at.state), laid: s.cells.slice(0, ticks.length), over: [...new Set(over.flat())],
          // THE SEAT: where each picture laid over the body stands in its own cell, in the strip's pixels (the point
          // its anchor stands on, as the page's sink was handed it), a list a cell in the strip's own order
          seats: s.cells.map((names, i) => names.map((n, j) => ({ n, j })).filter(({ n }) => !n.startsWith(`${PART}/`) && !n.includes('shadow'))
            .map(({ n, j }) => [n, s.places[i][j][0] - (i % ticks.length) * s.cellW, s.places[i][j][1] - Math.floor(i / ticks.length) * s.cellH])),
          sha256: createHash('sha256').update(bytes).digest('hex'),
        });
        console.log(`glint form: ${file}  ${s.width}x${s.height}  ${p.window}, ${f.form} form, ${layer} aim ${p.aims[layer].deg.toFixed(1)} deg; ticks ${ticks.join(' ')} (${turn.join(' ')}); over the body: ${[...new Set(over.flat())].join(' ') || 'nothing'}; ${p.pxPerL.toFixed(2)} px a L`);
      }
    }
    if (errors.length > 0) { failed = true; console.error(`glint form: ${p.window}: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS-glint-form.json`), JSON.stringify({ browser: version, drawing, part: PART, look: LOOK, card: CARD, ground: GROUND, pack: `${OUT}/pack, made of ${OUT}/src: assets-src/ by links, ${PART} read whole (part.json and further.json)`, strips: out }, null, 2));
  console.log(`glint form: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
rmSync(farm, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
