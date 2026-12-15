// THE LIGHT IN MOTION: the pictures of a run of steps of a stored ride, one picture a step of the rules, laid
// one after the other by ONE light as a game in play lays them (rule 28 of the light's tests is about time, and
// a still cannot show it). Three ways, each on a page of its own: the game as it is; the look settings' own; and
// the same look with its line `ease` taken out (the light as it was before rule 28). The page is tests/world/light/dev/light.html,
// served from the source (no built site); the packs are the page's own folder's (public/assets/).
//   node tests/world/light/dev/light-film.mjs --ride replays/la1-1-death.json --from 13240 --steps 180 --window wide
//   --from <step>      the first step filmed; --steps <n> how many, one picture each
//   --lead <n>         steps before the first that are laid with the light and not kept, so that the first
//                      picture kept is a picture of a game in play (30 where none is named; the tool's own)
//   --ways today,plain,eased  which ways (all three where none is named): `today` is the game as it is, no light
//                      (`none`: the offers alone); `fallback`, named alone, is the plan's named fallback as the
//                      light's code lays it (kit/03-METHOD.md l.154: no light map; the grade and the coded shadows)
//   --offers <a.json,b.json>  after the ways named, one way more for each offer: the look settings' own with the
//                      lines of that file laid over it, a line's own parts one by one (an OFFER of this seat for a
//                      leaf, in no land's look); the way is named by the file's name
//   --png              each picture a PNG in place of a JPEG (the one method of measuring flashes reads PNGs,
//                      assets-src/fx-flare/flash_guide.py; a PNG a step fills the disk: one way at a time, and
//                      its pictures removed once they are read)
//   --out <dir>        under out/ (never committed): <way>/f-<step>.jpg and FACTS.json (a run of some ways of
//                      the same steps is laid into the FACTS.json that is there)
//   --flashing reduced|off  the word of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36) handed to the
//                      scene and to the light before the ride, as the app hands it (light.ts, `words`); none named:
//                      the setting's own start. FACTS.json says the word and what the scene took (the keeper's LOT
//                      SN (2) of Dec 12, 2026, row O2983: the Bridge measured at Reduced and at Off)
// It reads no clock. FACTS.json says what was laid: STATED by the page until read from the pictures.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename } from 'node:path';
import { createServer } from 'vite';
import { overlay, overlayFacts } from '../../floors/dev/overlay.mjs';
import { args, at, config } from '../../../../tools/lib.mjs';
import { launch } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const name = typeof a.window === 'string' ? a.window : 'wide';
if (!cfg.windows[name] || typeof cfg.windows[name] !== 'object') { console.error(`light film: there is no window "${name}" in config/showcase.json`); process.exit(1); }
if (typeof a.ride !== 'string' || typeof a.from !== 'string' || typeof a.steps !== 'string') { console.error('light film: --ride <file> --from <step> --steps <n> are needed'); process.exit(1); }
const RIDE = JSON.parse(readFileSync(at(a.ride), 'utf8'));
const FROM = Number(a.from), STEPS = Number(a.steps);
const LEAD = typeof a.lead === 'string' ? Number(a.lead) : 30;
const WAYS = a.ways === 'none' ? [] : typeof a.ways === 'string' ? a.ways.split(',') : ['today', 'plain', 'eased'];
const KNOWN = ['today', 'plain', 'eased', 'fallback'];
for (const w of WAYS) if (!KNOWN.includes(w)) { console.error(`light film: no such way: ${w}`); process.exit(1); }
/** The offers: the way's name is the file's, the lines are laid over the land's own look. */
const OFFERS = new Map((typeof a.offers === 'string' ? a.offers.split(',') : []).map((f) => [basename(f, '.json'), JSON.parse(readFileSync(at(f), 'utf8'))]));
for (const w of OFFERS.keys()) { if (WAYS.includes(w) || KNOWN.includes(w)) { console.error(`light film: an offer may not be named as a way is: ${w}`); process.exit(1); } WAYS.push(w); }
const BASE = typeof a.base === 'string' ? a.base : '/assets/';
const OUT = typeof a.out === 'string' ? a.out : 'out/work/light/film';
/** The browser's own word for a JPEG's quality; of no rule of the game. */
const QUALITY = 0.92;
const PNG = Boolean(a.png);
const PAGE = '/tests/world/light/dev/light.html';
/** --share <0 to 1>: the share of the tick each step is drawn at (the scene eases what moves between two ticks by
 *  it). A half as these films always were; the effects painter's page draws the one method's pictures at 0
 *  (src/world/effects/dev/still.mjs, his mail of Dec 11, 2026, 5:50 AM MT), so a measure beside his is ridden at 0. */
const SHARE = typeof a.share === 'string' ? Number(a.share) : 0.5;
/** --flashing <word>: the player's word, handed on as it is typed; the scene's door says whether it took one. */
const FLASHING = typeof a.flashing === 'string' ? a.flashing : null;
if (!(SHARE >= 0 && SHARE <= 1)) throw new Error(`--share ${a.share}: a share of the tick, 0 to 1`);

/** --overlay <folder>: another's head's src/ served over this tree's (tests/world/floors/dev/overlay.mjs). */
const OVERLAY = typeof a.overlay === 'string' ? a.overlay : undefined;
/** --public <folder>: the packed pictures served from that folder in the place of public/ (another tree's pack
 *  beside this one's: which of the two a figure is of is then said by the film's own facts). */
const PUBLIC = typeof a.public === 'string' ? at(a.public) : undefined;
const server = await createServer({
  configFile: false, root: at('.'), logLevel: 'error', ...(PUBLIC ? { publicDir: PUBLIC } : {}),
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['tests/world/light/dev/light.html'] },
  cacheDir: at('out/work/light/.vite'),
  plugins: overlay(OVERLAY),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
const { width, height } = cfg.windows[name];
const facts = { made: `node tests/world/light/dev/light-film.mjs ${process.argv.slice(2).join(' ')}`, browser: version, drawing, ride: a.ride, overlay: overlayFacts(OVERLAY), public: a.public ?? null, share: SHARE, window: name, width, height, from: FROM, steps: STEPS, lead: LEAD, flashing: FLASHING, ways: {} };
try {
  for (const way of WAYS) {
    mkdirSync(at(`${OUT}/${way}`), { recursive: true });
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const errors = [];
    await page.route('**/*', (route) => {
      const url = route.request().url();
      return url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:') ? route.continue() : route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.lightDev), null, { timeout: 120000 });
    await page.evaluate((f) => window.lightDev.startRide(f), RIDE);
    const world = await page.evaluate((b) => window.lightDev.world(b), BASE);
    if (!world.stood) throw new Error(`the pack of ${world.level} did not stand: ${world.faults.join('; ')}`);
    // --no-walls: no wall of the map is painted (the keeper's row O3094: where a mark's paint lies under it)
    if (a['no-walls']) facts.noWalls = await page.evaluate(() => window.lightDev.noWalls(true));
    if (FLASHING !== null) {
      const took = await page.evaluate((f) => window.lightDev.words({ flashing: f }), FLASHING);
      if (!took.sceneTook.includes('flashing')) throw new Error(`--flashing ${FLASHING}: this scene takes no word of flashing`);
      facts.sceneTook = took.sceneTook;
    }
    await page.evaluate((t) => window.lightDev.rideTo(t, 0), FROM - LEAD - 1);
    const own = await page.evaluate(() => window.lightDev.look());
    if (way === 'plain') {
      // the light as it was before rule 28: the land's own look with its times taken out, and nothing else
      const { ease: _none, ...rest } = own;
      await page.evaluate((l) => window.lightDev.offer(l), rest);
    }
    if (OFFERS.has(way)) {
      const over = OFFERS.get(way), laid = { ...own };
      for (const [k, v] of Object.entries(over)) laid[k] = v !== null && typeof v === 'object' && !Array.isArray(v) && own[k] !== null && typeof own[k] === 'object' ? { ...own[k], ...v } : v;
      await page.evaluate((l) => window.lightDev.offer(l), laid);
    }
    const look = await page.evaluate(() => window.lightDev.look());
    const frames = [];
    for (let step = FROM - LEAD; step < FROM + STEPS; step++) {
      const held = await page.evaluate((t) => window.lightDev.rideTo(t, 0), step);
      if (held.end !== null) throw new Error(`the run had ended before step ${step}`);
      const got = await page.evaluate(([m, q, png, share]) => {
        if (!png) return window.lightDev.jpg(m, share, q);
        const g = window.lightDev.png(m, share);
        return { url: g.url, lights: g.facts.lights, tick: null };
      }, [way === 'today' ? 'today' : way === 'fallback' ? 'fallback' : 'light', QUALITY, PNG, SHARE]);
      if (step < FROM) continue;
      const file = `${way}/f-${String(step).padStart(6, '0')}.${PNG ? 'png' : 'jpg'}`;
      writeFileSync(at(`${OUT}/${file}`), Buffer.from(got.url.slice(got.url.indexOf(',') + 1), 'base64'));
      frames.push({ step, tick: got.tick, lights: got.lights, shapes: held.shapes.filter((s) => s.includes(' live ')), overlay: held.overlay, file });
    }
    facts.ways[way] = { look, frames, pageSaid: errors };
    console.log(`light film: ${way}: ${frames.length} pictures, steps ${FROM} to ${FROM + STEPS - 1}${errors.length ? `; the page said: ${errors.join('; ')}` : ''}`);
    await context.close();
  }
  const file = at(`${OUT}/FACTS.json`);
  if (existsSync(file)) {
    const was = JSON.parse(readFileSync(file, 'utf8'));
    if (was.ride === facts.ride && was.window === facts.window && was.from === facts.from && was.steps === facts.steps) { facts.ways = { ...was.ways, ...facts.ways }; facts.made = `${was.made}; ${facts.made}`; }
  }
  writeFileSync(file, `${JSON.stringify(facts, null, 1)}\n`);
} finally {
  await browser.close();
  await server.close();
}
