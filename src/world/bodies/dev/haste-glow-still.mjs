// The stills of THE HASTE OF THE RALLYING ROAR ON A GUARD, A WORKING LOOK FOR A SHEET, NOTHING BUILT (the lead's pr289 of Dec 13, 2026,
// 4:59 AM MT: "that sheet needs no word of the contract and may be made NOW by a script; a WORKING look, shown, not approved";
// kit/REQUESTS.md l.158, R142: "a sheet first, a hasted guard beside an elite with its gold rim and a plain guard, a soft glow that
// breathes and not a crisp line"; game-plan/ENEMIES-bosses.md l.502: "a pale gold rim glow (an on-body buff cue, to be drawn; never
// the danger colour)").
//   node src/world/bodies/dev/haste-glow-still.mjs --seed <seed> --floors <folder of floors.json>
// The glow is a lever of the page (dev.ts, outlineStill, a body's `glow`): NOT BUILT, nothing of the game. Writes, under
// out/work/bodies/haste-glow/:
//   trio-<window>-<floor>-<way>-<breath>.png  a plain guard, the same guard hasted, the same body's elite with its gold rim, on land 1's painted floor
//   trio-<window>-<floor>-none.png            the same three with no glow (what the measure sets a still against)
//   alone-<window>-<who>-<ground>.png         a measure's stills on flat black and flat white: the guard plain and with each way's glow at
//                                             the breath's highest, the elite with its rim and with the rim held back by the page
//   HASTE-GLOW.json                           what was laid and where
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';
import { pageRowOf } from './rows.mjs';

const a = args();
const cfg = config();
const OUT = 'out/work/bodies/haste-glow';
const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
if (typeof a.floors !== 'string') { console.error('bodies haste glow: --floors <folder of floors.json> is asked'); process.exit(1); }
const FLOORS_FILE = `${a.floors}/floors.json`;
const FLOORS = JSON.parse(readFileSync(at(FLOORS_FILE), 'utf8'));
const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
const PLACES = ['palest', 'darkest'];
/**
 * PICK (the lead's pr289: "a hasted guard beside an elite with its gold rim and a plain guard"; src/sim/boss/warlord.ts l.107 to l.115,
 * the Warlord's guards are the land's Swarmer, Pack Flanker and Heavy): the Boar Raider, land 1's Swarmer, as a guard (the form
 * `helper`: ../index.ts l.43), and the same body's elite (l.53), so that the eye tells glow from rim like for like.
 * Undo: another body of ../index.ts that rides as a helper. NOT SHOWN: the Gargoyle Hound and the Ogre-Knight as guards.
 */
const GUARD = { look: 'body-la1-boar-raider', form: 'helper' };
const ELITE = { look: 'body-la1-boar-raider-elite', form: 'elite' };
/**
 * PICK, the sheet's own (ENEMIES-bosses.md l.502, "pale gold"): the rim's gold (`elite_rim_gold_rgb`) and the plan's warm pale
 * (`veteran_ring_light_rgb`), half of each; both are read by name on the page (dev.ts, hasteGlow). Undo: another share here.
 */
const SHARE = 0.5;
/**
 * PICK, the sheet's own (kit/REQUESTS.md l.158, "a soft glow ... not a crisp line"; game-plan/LEAD-RULINGS.md l.415, LR328 (3): "Glow
 * and light sit on a thing or a body, never on the bare floor"): TWO WAYS OFFERED, the glow's reach past the body's dark edge in whole
 * widths of the elite's rim (its gold and its dark line together, in device px as the rim). Undo: other widths here.
 */
const WAYS = { narrow: 2, wide: 4 };
/**
 * PICK, the sheet's own ("a soft glow that breathes"): whole breaths in one haste (`warlord.roar_haste_s`), so that the glow is at its
 * lowest as the haste begins and as it ends; the strength goes between LOW of the whole and the whole, as a cosine. Three breaths: a
 * breath's quarter and half are whole ticks. Undo: another count, another low.
 */
const BREATHS_A_HASTE = 3, LOW = 0.5;
/**
 * The page's own: how the glow is made of shapes (dev.ts, outlineStill). STEPS shapes round in each of ROUNDS rounds; PEAK is the
 * strength aimed at hard at the body's edge at the breath's highest. A shape's own strength follows from it: COVER of the shapes
 * lie over a pixel just outside the edge, and strengths laid over one another multiply what they leave through.
 * PICK, the sheet's own (kit/REQUESTS.md l.158, R142, gives the look, "a soft glow", and is silent on any reckoning of it): COVER
 * is a fifth. STATED (the first run of these stills, Dec 13, 2026, with a half in its place: on flat black, one pixel outside the
 * body, the strength came to 0.34 to 0.37 in the narrow way and 0.48 to 0.49 in the wide one, not to PEAK: about a sixth and a
 * quarter of the shapes lay over such a pixel of this small, round body); a fifth lies between the two. Undo: another share here.
 */
const STEPS = 12, ROUNDS = 4, PEAK = 0.75, COVER = 1 / 5;
/** The page's own: how far apart the three stand, as a share of the two neighbours' stills alone (each stands clear of the other). */
const APART = 0.9;
/** The three ticks of one breath the sheet shows, as shares of the breath. */
const BREATHS = [['lowest', 0], ['middle', 1 / 4], ['highest', 1 / 2]];
const GROUNDS = ['black', 'white'];

// the page reads its packs from out/work/bodies/pack alone
const packed = spawnSync(process.execPath, [at('pipeline/art/pack.mjs'), '--src', 'assets-src', '--out', 'out/work/bodies/pack', '--format', 'png'], { cwd: ROOT, encoding: 'utf8' });
if (packed.status !== 0) { process.stderr.write(packed.stderr); process.exit(1); }

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/bodies/dev/index.html'] }, cacheDir: at('out/work/bodies/.vite'),
});
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;
const windows = {};
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
let named = null, breath = null, ways = null, glowOf = null;
try {
  mkdirSync(at(OUT), { recursive: true });
  await server.listen();
  const base = `http://127.0.0.1:${server.httpServer.address().port}`;
  for (const name of WINDOWS) {
    const { width, height } = cfg.windows[name];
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
    const cam = await page.evaluate(([s, row]) => { window.bodiesDev.ride('round'); window.bodiesDev.startRun(row, s, false); return window.bodiesDev.rideTo(0); }, [seed, pageRowOf(name)]);
    const win = { widthPx: width, heightPx: height, capRow: pageRowOf(name) };
    if (named === null) {
      named = await page.evaluate((share) => window.bodiesDev.hasteGlow(share), SHARE);
      const rimPx = named.rim.goldPx + named.rim.darkPx, period = named.hasteTicks / BREATHS_A_HASTE;
      ways = Object.fromEntries(Object.entries(WAYS).map(([way, rimWidths]) => [way, { rimWidths, reachPx: rimWidths * rimPx }]));
      breath = {
        hasteS: named.hasteS, hasteTicks: named.hasteTicks, breathsAHaste: BREATHS_A_HASTE, periodTicks: period, low: LOW,
        // the strength's share of the whole at a tick of the breath: LOW at its start, the whole at its half
        shown: BREATHS.map(([word, part]) => ({ word, tick: period * part, share: LOW + (1 - LOW) * (1 - Math.cos(2 * Math.PI * part)) / 2 })),
      };
      if (breath.shown.some((s) => !Number.isSafeInteger(s.tick))) throw new Error(`a breath of ${period} ticks: its quarter and its half are not whole ticks`);
      // one shape's strength for a strength of PEAK * share hard at the body's edge (COVER of the shapes lie over such a pixel)
      glowOf = (way, share) => ({ rgb: named.rgb, alpha: 1 - (1 - PEAK * share) ** (1 / (STEPS * ROUNDS * COVER)), reachPx: ways[way].reachPx, rounds: ROUNDS, steps: STEPS });
    }
    for (const place of PLACES) {
      const f = FLOORS[name]?.[place];
      if (!f) throw new Error(`${FLOORS_FILE} names no ${place} floor of the ${name} window`);
      if (Math.abs(f.pxPerL - cam.pxPerL) > 1e-6 * cam.pxPerL) throw new Error(`${f.file} is cut at ${f.pxPerL} px a L, the ${name} window draws ${cam.pxPerL} at the run's first tick`);
    }
    // every body of every still keeps the room of the widest way, so that the stills of one list are of one size
    const roomPx = Math.max(...Object.values(ways).map((w) => w.reachPx));
    const still = (bodies, under, parts) => page.evaluate(([b, p, fl, w, pa]) => window.bodiesDev.outlineStill(b, p, fl, w, 'pair', pa), [bodies, cam.pxPerL, under, win, parts]);
    const kept = (file, s, more) => { const bytes = pngBytes(s.url); writeFileSync(at(file), bytes); return { file, width: s.width, height: s.height, place: s.place, glowLays: s.glowLays, rimHeld: s.rimHeld, frames: s.frames, sha256: sha(bytes), ...more }; };

    // THE MEASURE'S STILLS: each alone on a flat ground, the body and its edge without its shadow
    const alone = [];
    const whos = [
      ['guard-plain', { ...GUARD, x: 0, y: 0, roomPx }],
      ...Object.keys(WAYS).map((way) => [`guard-${way}`, { ...GUARD, x: 0, y: 0, roomPx, glow: glowOf(way, 1) }]),
      ['elite-rim', { ...ELITE, x: 0, y: 0, roomPx }],
      ['elite-norim', { ...ELITE, x: 0, y: 0, roomPx, noRim: true }],
    ];
    const one = {};
    for (const [who, body] of whos) for (const ground of GROUNDS) {
      const s = await still([body], ground, 'be');
      one[who] = s;
      alone.push(kept(`${OUT}/alone-${name}-${who}-${ground}.png`, s, { who, ground }));
    }
    if (one['guard-plain'].glowLays !== 0 || one['guard-narrow'].glowLays !== STEPS * ROUNDS || one['guard-wide'].glowLays !== STEPS * ROUNDS) throw new Error(`${name}: the glow's shapes are not ${STEPS * ROUNDS} a guard`);
    if (one['elite-rim'].rimHeld !== 0 || one['elite-norim'].rimHeld === 0) throw new Error(`${name}: the page held back ${one['elite-norim'].rimHeld} shapes of the rim, and ${one['elite-rim'].rimHeld} where none was asked`);

    // THE SHEET'S STILLS: the plain guard, the hasted guard, the elite, in that order from the left, all facing as the game faces a body by default
    const gap1 = Math.round(one['guard-plain'].width * APART), gap2 = Math.round(((one['guard-plain'].width + one['elite-rim'].width) / 2) * APART);
    const trio = (glow) => [
      { ...GUARD, x: 0, y: 0, id: 0, roomPx },
      { ...GUARD, x: gap1 / cam.pxPerL, y: 0, id: 1, roomPx, ...(glow ? { glow } : {}) },
      { ...ELITE, x: (gap1 + gap2) / cam.pxPerL, y: 0, id: 2, roomPx },
    ];
    const stills = [];
    for (const place of PLACES) {
      const f = FLOORS[name][place];
      const floorBytes = readFileSync(at(f.file));
      const under = `data:image/png;base64,${floorBytes.toString('base64')}`;
      const more = { floor: place, floorFile: f.file, floorSha256: sha(floorBytes) };
      stills.push(kept(`${OUT}/trio-${name}-${place}-none.png`, await still(trio(null), under, 'sbe'), { ...more, way: 'none', breath: 'none' }));
      for (const way of Object.keys(WAYS)) for (const b of breath.shown) {
        const s = await still(trio(glowOf(way, b.share)), under, 'sbe');
        if (s.glowLays !== STEPS * ROUNDS) throw new Error(`${name} ${place} ${way} ${b.word}: ${s.glowLays} shapes of the glow, not ${STEPS * ROUNDS}`);
        stills.push(kept(`${OUT}/trio-${name}-${place}-${way}-${b.word}.png`, s, { ...more, way, breath: b.word }));
      }
    }
    // the hasted guard's own side of a trio's still: between the middles of the gaps, in px of the still
    const x = stills[0].place.x;
    windows[name] = { width, height, pxPerL: cam.pxPerL, zoom: cam.zoom, gapsPx: [gap1, gap2], itsSidePx: [Math.round(x + gap1 / 2), Math.round(x + gap1 + gap2 / 2)], stills, alone };
    console.log(`bodies haste glow: ${name}  ${stills.length} stills of the sheet, ${alone.length} of the measure; ${cam.pxPerL.toFixed(2)} px a L`);
    if (errors.length) { failed = true; console.error(`bodies haste glow: the page said: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/HASTE-GLOW.json`), JSON.stringify({
    browser: version, drawing, seed, floors: { file: FLOORS_FILE, sha256: sha(readFileSync(at(FLOORS_FILE))) },
    bodies: { plain: GUARD, hasted: GUARD, elite: ELITE },
    glow: { rgb: named.rgb, goldRgb: named.goldRgb, paleRgb: named.paleRgb, share: named.share, steps: STEPS, rounds: ROUNDS, peak: PEAK, cover: COVER, shapesAGuard: STEPS * ROUNDS, ways },
    rim: named.rim, breath, apart: APART, windows,
  }, null, 1));
  console.log(`bodies haste glow: ${version}, ${drawing}`);
} finally {
  await browser.close();
  await server.close();
}
if (failed) process.exit(1);
