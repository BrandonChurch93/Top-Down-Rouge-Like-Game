// The stills of THE ICE IN THE LEVEL (the lead's mail of Dec 4, 2026, 7:39 AM MT: "a frozen body's health mark
// and a danger mark under it are not hidden: say what the crystal does over a mark"): the real level of land
// 1, the game's own painted floor, its own marks of danger and of health, the real rules riding the seed with
// the page's rider towards an elite (dev.ts, ride 'meet').
// THE FREEZE IS A STAND-IN, and every sheet of these stills says so: MEASURED Dec 4, 2026, 8:30 AM MT, seed
// 20261202, wide window and upright phone: with the starter that chills (the Longbow) the rules froze no elite
// and no body whose own mark of danger still warned, well inside the view, within 600 s of second 60. So the
// page rides to a tick the rules give (dev.ts, rideToTell): `elite`, an elite well inside the view, who wears
// a health mark; `danger`, a painted body whose place lies in a mark of danger on the ground that still warns;
// and draws that tick with the body shown frozen in a COPY of the state (dev.ts, standIn; the rules stop a
// frozen body's marks where they stand: game-plan/BALANCE-build.md l.94, LR80). The run's state is not touched.
//   node src/world/bodies/dev/ice-level.mjs --seed <seed> [--from 30] [--within 600] [--out out/work/bodies] [--parts <part>,<part>] [--wants elite,danger,line] [--game]
// `--wants line`: a body the border of a warning mark crosses (dev.ts, rideToTell), for the baked edge's proof.
// `--parts`: the body ridden to is of one of these parts alone (the baked edge's proof: a body whose edge is baked).
// The tick is drawn as the game would draw it (`game`), with no Freeze at all (`thawed`), and with one thing
// held back by the page (dev.ts, hold): `no-ice`, `no-health`, `no-danger`. What the ice, the health mark and
// the danger mark ARE on the drawn picture is the difference of two of those stills:
// assets-src/body-common/ice-built-proof.py reads them so, never from the state.
// Writes <out>/ice-level-<window>-<elite or danger>-<what>.png and <out>/ICE-LEVEL.json.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = typeof a.out === 'string' ? a.out : 'out/work/bodies';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
const from = typeof a.from === 'string' ? Number(a.from) : 30;
const within = typeof a.within === 'string' ? Number(a.within) : 600;
const ONLY = typeof a.parts === 'string' ? a.parts.split(',') : null;
/** The two windows the strip is asked in, by their names in config/showcase.json. */
const WINDOWS = ['wide', 'phoneUpright'];
/** The stills of one tick: the game's own picture of the staged Freeze, and one thing held back in each of the others (dev.ts, hold); `thawed`: no Freeze staged. */
const HELD = { game: [], 'no-ice': ['ice'], 'no-health': ['health'], 'no-danger': ['danger'], 'no-ice-no-danger': ['ice', 'danger'], thawed: null };
/** What the page rides to (dev.ts, rideToTell). */
const WANTS = typeof a.wants === 'string' ? a.wants.split(',') : ['elite', 'danger'];
/** Ticks its mark of danger has warned, so that the mark stands plain under the body. The page's own, no number of the game. */
const INTO = 6;

const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', `${OUT}/pack`, '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at(`${OUT}/.vite`),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const stills = [];
let failed = false;
let marks = null;
let game = null;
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
    // THE PAGE LOADS THE PACK THIS SCRIPT MADE (`${OUT}/pack`), not the page's own folder: with `--out` the two were not
    // the same folder, and the page read whatever pack the last still-maker had left there (found Dec 6, 2026, 5:28 AM MT
    // on the baked edge's proof: the baked run drew a two-layered pack under the word baked, so its bodies had no edge).
    await page.evaluate((base) => window.bodiesDev.load(base), `/${OUT}/pack/`);
    // the game's own floor and its own marks, as the app's `install` names them
    marks = await page.evaluate(() => { window.bodiesDev.floorOn(); return window.bodiesDev.marksOn(); });
    // `--game`: the knight, his weapons, the effects and the great bodies by the game's own painters too (dev.ts, gameOn)
    if (a.game) game = await page.evaluate(() => window.bodiesDev.gameOn());
    for (const want of WANTS) {
      await page.evaluate(([s, r]) => { window.bodiesDev.ride('meet'); window.bodiesDev.startRun(r, s, true); }, [seed, row]);
      await page.evaluate((sec) => { window.bodiesDev.rideTo(sec); window.bodiesDev.paint('on'); }, from);
      const found = await page.evaluate(([w, i, wnt, only]) => window.bodiesDev.rideToTell(w, i, wnt, only ?? undefined), [within, INTO, want, ONLY]);
      if (!found) { failed = true; console.error(`bodies ice level: ${name}: ${want}: the rules gave no such tick well inside the view within ${within} s of second ${from}`); continue; }
      for (const [what, held] of Object.entries(HELD)) {
        const shot = await page.evaluate(([h, id]) => { window.bodiesDev.hold([]); window.bodiesDev.standIn(h === null ? null : id); window.bodiesDev.show(0); const at = window.bodiesDev.where(id); const off = window.bodiesDev.hold(h ?? []); const url = window.bodiesDev.png(0); window.bodiesDev.hold([]); window.bodiesDev.standIn(null); return { url, at, off }; }, [held, found.id]);
        const file = `${OUT}/ice-level-${name}-${want}-${what}.png`;
        const bytes = pngBytes(shot.url);
        writeFileSync(at(file), bytes);
        stills.push({ file, window: name, width, height, capRow: row, seed, rider: 'meet', keptAlive: true, want, what, freeze: held === null ? 'none' : 'a stand-in of the page, in a copy of the state', heldBack: shot.off, tick: found.tick, clockS: found.clockS, body: found.look, form: found.form, part: found.part, id: found.id, tells: found.tells, at: shot.at, pxPerL: shot.at ? shot.at.pxPerL : null, basePxPerL: shot.at ? shot.at.basePxPerL : null, zoom: shot.at ? shot.at.zoom : null, sha256: createHash('sha256').update(bytes).digest('hex') });
      }
      console.log(`bodies ice level: ${name}: ${want}: ${found.part} (${found.form}, id ${found.id}) at tick ${found.tick}; marks that warn under it: ${found.tells.map((t) => t.attack).join(', ') || 'none asked'}; ${found.pxPerL.toFixed(2)} px a L`);
    }
    if (errors.length) { failed = true; console.error(`bodies ice level: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  // which tree drew these, and which parts of it hold their dark edge baked into their keys (part.json's word): the
  // baked edge's proof sets two such runs side by side and asks that the body shown is baked in one and not in the other
  const tree = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const dirty = spawnSync('git', ['status', '--porcelain', '--', 'src', 'assets-src', 'pipeline/art/pack.mjs'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim();
  const bakedParts = readdirSync(at('assets-src')).filter((p) => existsSync(at(`assets-src/${p}/part.json`)) && JSON.parse(readFileSync(at(`assets-src/${p}/part.json`), 'utf8')).edge === 'baked').sort();
  writeFileSync(at(`${OUT}/ICE-LEVEL.json`), JSON.stringify({ tree: `${tree}${dirty ? `, with these files not of that tree: ${dirty.split('\n').map((l) => l.slice(3)).join(', ')}` : ', no uncommitted file of src/ or assets-src/'}`, bakedParts, wants: WANTS, only: ONLY, game, browser: version, drawing, seed, from, within, windows: WINDOWS, freeze: 'a stand-in of the page, in a copy of the state handed to the scene for the picture; the run is not touched', marks, stills }, null, 2) + '\n');
  console.log(`bodies ice level: ${version}, ${drawing}; marks: ${JSON.stringify(marks)}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
