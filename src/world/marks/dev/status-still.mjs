// The stills of the five status marks over foes, from the marks' dev page of a pack (dev/pack.html, the lay
// `status`: dev/status-lay.ts and dev/status-hand.ts; work/OWED.md O1755):
//   node src/world/marks/dev/status-still.mjs --windows wide,phoneUpright --floors LA1.1 [--shaded] [--pictures]
// For each floor (a level's id) and window two stills of the same bodies on the same tick, HELD (the page's
// `still`: the player's Screen shake handed as none), as <floor>-<window>-<shot>.png:
//   bare          the bodies with no word: the picture as the game draws them today
//   marks         each body with the rules' word of what it shows, written by hand, and its row laid by hand
//   shaded        with --shaded alone: as `marks`, the rows in the offer's way (dev/status-shaded.ts: a second
//                 tone, a shade and a light; dev alone)
//   pictures      with --pictures alone: as `marks`, each mark from its picture (the look B: status.ts,
//                 layStatusPicture), the cut entered by the page's hand-set door (pack.ts, statusCut)
// --pips: beside these, for each way of Chill's stack pips (status.ts, STATUS_PIP_WAYS: foot, corner, under)
//                 the still `marks-pips-<way>` (and with --pictures `pictures-pips-<way>`): the same bodies,
//                 the stacks of those that carry Chill written by hand (dev/status-lay.ts) and their pips laid
// --walk N [--walk-from F]: in place of the twelve bodies the walk of two foes with their marks on (dev/
// status-lay.ts, STATUS_WALK), N steps of the rules' clock from the step F (left out, 0), each step the stills
// `marks` (and `pictures`), named <floor>-<window>-walk-<step>-<shot>.png, for a film; no still `bare`.
// HAND-SET, every one: no weapon struck and no status runs; the scene lists no such mark. The page is served
// by the pinned Vite from the source, with no build: nothing here is in dist/. The PNGs go to
// out/work/marks/status/ (git ignores it), with FACTS.json beside them: for each still the window, the
// pixels to one L, the places on the screen of the grid's middle, the knight and every body, the words each
// body shows, and how many rows and marks the page laid.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
import { args, at, config, ROOT } from '../../../../tools/lib.mjs';
import { launch, pngBytes } from '../../../../tools/browser.mjs';

const a = args();
const cfg = config();
const names = typeof a.windows === 'string' ? a.windows.split(',') : ['wide'];
for (const n of names) if (!cfg.windows[n] || typeof cfg.windows[n] !== 'object') { console.error(`status still: there is no window "${n}" in config/showcase.json`); process.exit(1); }
const floors = (typeof a.floors === 'string' ? a.floors.split(',') : ['LA1.1']).map((id) => {
  const m = /^(LA\d+)\.(\d+)$/.exec(id);
  if (!m) { console.error(`status still: "${id}" is no level id (as in LA1.1)`); process.exit(1); }
  return { id, land: m[1], level: Number(m[2]) };
});
const PICTURES = a.pictures === true || a.pictures === 'true';
// --view closest|widest: the still's ride starts at the least or the greatest row of the data's list of the
// field zoom's start (dev/pack-state.ts, Asked.view); left out, at the setting. The word goes into the name.
const VIEW = a.view === 'closest' || a.view === 'widest' ? a.view : null;
if (a.view !== undefined && VIEW === null) { console.error('status still: --view is closest or widest'); process.exit(1); }
const WALK = Math.max(0, Math.round(Number(a.walk ?? 0)));
// --close: in place of the twelve bodies the foes that stand close (dev/status-lay.ts, STATUS_CLOSE; MARKS 161):
// the still `bare`, the still of the working pips in their working look with every body's row (the game's own
// row), and for each body the same with its row alone, named <floor>-<window>-[<view>-]close-<shot>[-only-<NN>].png.
// From the pictures with --pictures and by code without. Not with --walk; no other list of stills is made.
// --close same (MARKS 162): its groups of neighbours that carry the same words (STATUS_CLOSE.same); the stills named ...-close-same-<shot>.
// --close huddle (MARKS 163): its huddles of three and of twelve with the same words (STATUS_CLOSE.huddle); the stills named ...-close-huddle-<shot>,
// and beside the stills of --close two offers: <shot>-huddle, the rows that would lie on each other laid as one row (dev/status-huddle.ts), and
// <shot>-small[-only-<NN>], the marks over plain foes at the chip's size where that is the lesser (dev/status-hand.ts, statusFoeSizeL).
const CLOSE_SAME = a.close === 'same';
const CLOSE_HUDDLE = a.close === 'huddle';
const CLOSE = CLOSE_SAME || CLOSE_HUDDLE || a.close === true || a.close === 'true';
const CLOSE_LIST = CLOSE_SAME ? 'same' : CLOSE_HUDDLE ? 'huddle' : 'groups';
if (a.close !== undefined && !CLOSE) { console.error('status still: --close stands alone or with same or huddle'); process.exit(1); }
if (CLOSE && WALK > 0) { console.error('status still: --close is not for --walk'); process.exit(1); }
const WALK_FROM = Math.max(0, Math.round(Number(a['walk-from'] ?? 0)));
const STEPS = WALK > 0 ? Array.from({ length: WALK }, (_, k) => WALK_FROM + k) : [null];
// --walk-bare: the walk's stills also without marks (`bare`), for a read-back of the marks' own pixels.
const WALK_BARE = a['walk-bare'] === true || a['walk-bare'] === 'true';
const SHOTS = WALK > 0 ? [...(WALK_BARE ? ['bare'] : []), 'marks', ...(PICTURES ? ['pictures'] : [])] : ['bare', 'marks', ...(a.shaded === true || a.shaded === 'true' ? ['shaded'] : []), ...(PICTURES ? ['pictures'] : [])];
// --pips: the stills with Chill's stack pips, a way each (not with --walk: a walker carries no stack by hand).
const PIP_WAYS = ['foot', 'corner', 'under'];
if ((a.pips === true || a.pips === 'true') && WALK === 0) for (const way of PIP_WAYS) { SHOTS.push(`marks-pips-${way}`); if (PICTURES) SHOTS.push(`pictures-pips-${way}`); }
// --pip-looks: the stills of the working way's pips (corner) in each look of a pip (status.ts, STATUS_PIP_LOOKS;
// MARKS 136: plain, and the two offers for the pale ground), as `marks-pips-corner-look-<look>` (and with
// --pictures `pictures-pips-corner-look-<look>`); not with --walk.
const PIP_LOOKS = ['plain', 'wide', 'blue'];
if ((a['pip-looks'] === true || a['pip-looks'] === 'true') && WALK === 0) for (const look of PIP_LOOKS) { SHOTS.push(`marks-pips-corner-look-${look}`); if (PICTURES) SHOTS.push(`pictures-pips-corner-look-${look}`); }
// --foe-ways: a list of the ways of the row over a foe by hand (dev/status-foe-row.ts, FOE_ROW_WAYS: step, even,
// foot; MARKS 159; since MARKS 160 the game's own row is `even` and `step` is the row before): for each the still of the working pips in their working look (corner, blue) with the rows over
// the foes in that way, `<side>-pips-corner-look-blue-foe-<way>`, from the pictures with --pictures and by
// code without; the game's own row is the still without the last word (--pip-looks). Not with --walk.
const FOE_WAYS = typeof a['foe-ways'] === 'string' ? a['foe-ways'].split(',') : [];
for (const w of FOE_WAYS) if (!['step', 'even', 'foot'].includes(w)) { console.error(`status still: --foe-ways is a list of step, even and foot, not "${w}"`); process.exit(1); }
if (WALK === 0) for (const w of FOE_WAYS) SHOTS.push(`${PICTURES ? 'pictures' : 'marks'}-pips-corner-look-blue-foe-${w}`);
// --bar: the row under a boss's bar (MARKS 137; dev/status-bar.ts, a STAND-IN of the bar): for each count asked
// (--bar-rows, a list; left out 0,1,3,5) the still `marks-bar-<n>` (and with --pictures `pictures-bar-<n>`): one
// body of the lay is named a fight's by hand (dev/status-lay.ts, STATUS_BAR) and shows n words; Chill's pips in
// the working way. 0: the bar with no row, the picture a sheet's script proves the others against. Not with --walk.
const BAR_ROWS = String(a['bar-rows'] ?? '0,1,3,5').split(',').map((n) => Math.round(Number(n))).filter((n) => n >= 0 && n <= 5);
if ((a.bar === true || a.bar === 'true') && WALK === 0) for (const n of BAR_ROWS) { SHOTS.push(`marks-bar-${n}`); if (PICTURES) SHOTS.push(`pictures-bar-${n}`); }
// --bar-foes: beside these the same stills with the window looking at the grid's middle (`…-bar-<n>-foes`):
// bodies of the grid stand under the bar, their own rows beside the bar's.
if ((a.bar === true || a.bar === 'true') && (a['bar-foes'] === true || a['bar-foes'] === 'true') && WALK === 0) for (const n of BAR_ROWS) { SHOTS.push(`marks-bar-${n}-foes`); if (PICTURES) SHOTS.push(`pictures-bar-${n}-foes`); }
// --bar-chips: a list of the offers of a chip's size under the bar (dev/status-bar.ts, BAR_CHIPS: plan, between,
// foe; MARKS 139, a sheet Brandon chooses from): of the row of five alone, from the pictures where --pictures
// is asked and by code where not, the stills `<side>-bar-5-chip-<offer>` and, with --bar-foes, `…-bar-5-foes-chip-<offer>`.
// --bar-chips-rows: the same of every row of --bar-rows that bears a mark (MARKS 141), not of the row of five alone.
const BAR_CHIPS = typeof a['bar-chips'] === 'string' ? a['bar-chips'].split(',').filter((c) => ['plan', 'between', 'foe'].includes(c)) : [];
const CHIP_ROWS = a['bar-chips-rows'] === true || a['bar-chips-rows'] === 'true' ? BAR_ROWS.filter((n) => n > 0) : [5];
if ((a.bar === true || a.bar === 'true') && WALK === 0) for (const n of CHIP_ROWS) for (const c of BAR_CHIPS) for (const tail of ['', ...(a['bar-foes'] === true || a['bar-foes'] === 'true' ? ['-foes'] : [])]) SHOTS.push(`${PICTURES ? 'pictures' : 'marks'}-bar-${n}${tail}-chip-${c}`);
// --bar-shown: a list of rows of a counted fight (MARKS 146; dev/boss-row-count.mjs lists them), each the words
// the fight's body shows, joined by a plus (`shock,burn+shock,bleed+burn+rot`): for each, at each offer of
// --bar-chips (none: the plan's chip alone), the still `<side>-shown-<row>-bar-<n>[-chip-<offer>]`, n the words
// handed: the words go to the lay by hand (dev/pack-state.ts, Asked.barShown) in the place of the lay's own
// first n, with no stack. A word no body of the lay shows stops the tool. With --bar-kept each also `…-kept`.
const BAR_SHOWN = typeof a['bar-shown'] === 'string' ? a['bar-shown'].split(',').filter((r) => r.length > 0) : [];
for (const row of BAR_SHOWN) if (!/^[a-z]+(\+[a-z]+){0,4}$/.test(row) || new Set(row.split('+')).size !== row.split('+').length) { console.error(`status still: --bar-shown "${row}" is no row of one to five words, each once, joined by a plus`); process.exit(1); }
if ((a.bar === true || a.bar === 'true') && WALK === 0) for (const row of BAR_SHOWN) for (const c of BAR_CHIPS.length ? BAR_CHIPS : [null]) SHOTS.push(`${PICTURES ? 'pictures' : 'marks'}-shown-${row}-bar-${row.split('+').length}${c ? `-chip-${c}` : ''}`);
// --bar-pip: the pips' look in every still of the bar (status.ts, STATUS_PIP_LOOKS), the bodies' rows and the bar's; left out, the look the code lays where none is asked.
const BAR_PIP = typeof a['bar-pip'] === 'string' && ['plain', 'wide', 'blue'].includes(a['bar-pip']) ? a['bar-pip'] : null;
// --bar-strip: beside each still of the row of five under the bar, at the plan's chip and at each offer of
// --bar-chips, the same still with the offered dark strip under the row (dev/status-bar.ts, barStripBox;
// MARKS 140): `…-bar-5-strip`, `…-bar-5-foes-strip`, `…-bar-5-chip-<offer>-strip`, `…-bar-5-foes-chip-<offer>-strip`.
if ((a.bar === true || a.bar === 'true') && (a['bar-strip'] === true || a['bar-strip'] === 'true') && WALK === 0) for (const shot of SHOTS.filter((s) => /-bar-[1-5](-foes)?(-chip-[a-z]+)?$/.test(s))) SHOTS.push(`${shot}-strip`);
// --bar-strip-ring: beside each still with the strip the same still with the strip in its second tone
// (dev/status-bar.ts, BAR_STRIPS, `ring`; MARKS 141): `…-strip-ring`.
if ((a.bar === true || a.bar === 'true') && (a['bar-strip-ring'] === true || a['bar-strip-ring'] === 'true') && WALK === 0) for (const shot of SHOTS.filter((s) => /-strip$/.test(s))) SHOTS.push(`${shot}-ring`);
// --bar-low: beside each still of the bar the same still with the stand-in's bar at its named low share of
// health (dev/status-bar.ts, BAR_LOW; MARKS 141), the fill ending to the left of the row: `…-low`.
if ((a.bar === true || a.bar === 'true') && (a['bar-low'] === true || a['bar-low'] === 'true') && WALK === 0) for (const shot of SHOTS.filter((s) => /-bar-\d/.test(s))) SHOTS.push(`${shot}-low`);
// --bar-kept: beside each still of a row under the bar that bears a mark the same still with a place kept for
// each of the five (dev/status-bar.ts, BAR_ROW_WAYS, `kept`; MARKS 143, an offer): `…-kept`.
const ROWED = (a.bar === true || a.bar === 'true') && WALK === 0 ? SHOTS.filter((s) => /-bar-[1-5]/.test(s)) : [];
if (a['bar-kept'] === true || a['bar-kept'] === 'true') for (const shot of ROWED) SHOTS.push(`${shot}-kept`);
// --bar-left: beside each still of a row under the bar that bears a mark the same still with the row grown from
// the left end of the five places (dev/status-bar.ts, BAR_ROW_WAYS, `left`; MARKS 147, a third offer): `…-left`.
if (a['bar-left'] === true || a['bar-left'] === 'true') for (const shot of ROWED) SHOTS.push(`${shot}-left`);
// --bar-edge: beside each such still the same still with the row grown from the bar's own left end, the first
// chip's left edge at the bar's (dev/status-bar.ts, BAR_ROW_WAYS, `edge`; MARKS 148, a fourth offer): `…-edge`.
if (a['bar-edge'] === true || a['bar-edge'] === 'true') for (const shot of ROWED) SHOTS.push(`${shot}-edge`);
// --bar-flush: beside each such still the same still with the row at the bar's own left end, what is drawn of
// the first mark at the bar's left edge (dev/status-bar.ts, BAR_ROW_WAYS, `flush`; MARKS 149, a fifth offer): `…-flush`.
if (a['bar-flush'] === true || a['bar-flush'] === 'true') for (const shot of ROWED) SHOTS.push(`${shot}-flush`);
// --bar-even, --bar-level: beside each such still the same still with that row's gaps even (`…-even`), and with
// the gaps even and the tops level (`…-level`) (dev/status-bar.ts, BAR_ROW_WAYS; MARKS 151, two offers more).
if (a['bar-even'] === true || a['bar-even'] === 'true') for (const shot of ROWED) SHOTS.push(`${shot}-even`);
if (a['bar-level'] === true || a['bar-level'] === 'true') for (const shot of ROWED) SHOTS.push(`${shot}-level`);
// --bar-order <name>: beside each still with a way of the row (`…-kept`, `…-left`, `…-edge`, `…-flush`) the same
// still with the row's marks in an order of the drawer's own by name (dev/status-bar.ts, BAR_ROW_ORDERS, e.g.
// `calm`; MARKS 149, an offer): `…-order-<name>`.
if (typeof a['bar-order'] === 'string') for (const shot of SHOTS.filter((s) => /-bar-[1-5].*(-kept|-left|-edge|-flush|-even|-level)$/.test(s))) SHOTS.push(`${shot}-order-${a['bar-order']}`);
// --bar-whole: beside each still with a way of the row the same still with each mark a whole number of pixels
// from where it stands as a row of one (dev/status-bar.ts, barRowPlaces, `whole`; MARKS 153, an offer): `…-whole`.
{
  const wayed = SHOTS.filter((s) => /-bar-[1-5].*(-kept|-left|-edge|-flush|-even|-level)(-order-[a-z]+)?$/.test(s));
  if (a['bar-whole'] === true || a['bar-whole'] === 'true') for (const shot of wayed) SHOTS.push(`${shot}-whole`);
  // --bar-steps: the same with the step from each mark to the next a whole number of pixels (`steps`; MARKS 154, an offer): `…-steps`.
  if (a['bar-steps'] === true || a['bar-steps'] === 'true') for (const shot of wayed) SHOTS.push(`${shot}-steps`);
}
// With --bar-foes the stills of the same view with no fight and the same pips (`marks-pips-corner`, `pictures-pips-corner`) are made too, where --pips did not: a sheet's script proves the others against them.
if ((a.bar === true || a.bar === 'true') && (a['bar-foes'] === true || a['bar-foes'] === 'true') && WALK === 0) for (const shot of ['marks-pips-corner', ...(PICTURES ? ['pictures-pips-corner'] : [])]) if (!SHOTS.includes(shot)) SHOTS.push(shot);
const OUT = typeof a.out === 'string' ? a.out : 'out/work/marks/status';
// `--point-one`: the page at one pixel a point in every window, as it stood before MARKS 132 (pack.ts, `?point=one`), for a proof alone.
const PAGE = '/src/world/marks/dev/pack.html' + (a['point-one'] === true || a['point-one'] === 'true' ? '?point=one' : '');

const server = await createServer({
  configFile: false, root: ROOT, logLevel: 'error',
  server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
  optimizeDeps: { entries: ['src/world/marks/dev/pack.html'] },
  cacheDir: at('out/work/marks/.vite-pack'),
});
await server.listen();
const base = `http://127.0.0.1:${server.httpServer.address().port}`;
const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
let failed = false;

try {
  mkdirSync(at(OUT), { recursive: true });
  const facts = [];
  for (const name of names) {
    const { width, height } = cfg.windows[name];
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const outside = [];
    const errors = [];
    // Nothing is asked of another site: a request that is not to this server is refused and counted.
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (url.startsWith(base) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
      outside.push(url);
      return route.abort();
    });
    page.on('pageerror', (e) => errors.push(String(e.message ?? e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(base + PAGE);
    await page.waitForFunction(() => Boolean(window.packDev), null, { timeout: 120000 }).catch(() => { throw new Error(`the pack page did not start: ${errors.join(' | ') || 'no error was given'}`); });
    const world = await page.evaluate(() => ({ shared: window.packDev.shared, land: window.packDev.land, faults: window.packDev.faults() }));
    if (!world.shared || !world.land) throw new Error(`the packs do not stand (shared ${world.shared}, la1 ${world.land}): ${world.faults.join(' | ')}`);
    const lay = await page.evaluate(([walk, close, list]) => walk ? window.packDev.statusWalk() : close ? window.packDev.statusClose(list) : window.packDev.statusLay(), [WALK > 0, CLOSE, CLOSE_LIST]);
    const all = `${PICTURES ? 'pictures' : 'marks'}-pips-corner-look-blue`;
    const shots = CLOSE ? ['bare', all, ...lay.bodies.map((_, i) => `${all}-only-${String(i).padStart(2, '0')}`), ...(CLOSE_HUDDLE ? [`${all}-huddle`, `${all}-small`, ...lay.bodies.map((_, i) => `${all}-small-only-${String(i).padStart(2, '0')}`)] : [])] : SHOTS;
    // The pictures' hand-set door: the cut's list entered by the world's own loader, before a picture is asked of it.
    if (PICTURES && !(await page.evaluate(() => window.packDev.statusCut()))) throw new Error('the status marks\' cut (assets-src/marks/status/pack.json) did not stand: run node src/world/marks/dev/status-cut.mjs');
    // A row handed by --bar-shown holds words the lay's bodies show, no other: a word mistyped would be left out without a sound.
    const known = new Set(lay.bodies.flatMap((b) => b.shown));
    for (const row of BAR_SHOWN) for (const word of row.split('+')) if (!known.has(word)) throw new Error(`--bar-shown "${row}": no body of the lay shows "${word}" (${[...known].sort().join(', ')})`);
    for (const floor of floors) {
      for (const step of STEPS) for (const full of shots) {
        // --close: the last word of a still names the one body whose row it holds.
        const only = /-only-(\d+)$/.exec(full)?.[1] ?? null;
        // --close huddle: the word before it names the offer the still holds.
        const offer = /-(huddle|small)(-only-\d+)?$/.exec(full)?.[1] ?? null;
        const shot = full.replace(/-only-\d+$/, '').replace(/-(huddle|small)$/, '');
        const before = await page.evaluate(() => window.packDev.statusHanded());
        const pips = /-pips-([a-z]+)/.exec(shot)?.[1] ?? null;
        const pipLook = /-look-([a-z]+)(-foe-[a-z]+)?$/.exec(shot)?.[1] ?? (/-bar-\d/.test(shot) ? BAR_PIP : null);
        const barRow = /-bar-(\d)(-foes)?(-chip-[a-z]+)?(-strip(-ring)?)?(-low)?(-kept|-left|-edge|-flush|-even|-level)?(-order-[a-z]+)?(-whole|-steps)?$/.exec(shot)?.[1] ?? null;
        const barFoes = /-bar-\d-foes(-chip-[a-z]+)?(-strip(-ring)?)?(-low)?(-kept|-left|-edge|-flush|-even|-level)?(-order-[a-z]+)?(-whole|-steps)?$/.test(shot);
        const barChip = /-chip-([a-z]+)(-strip(-ring)?)?(-low)?(-kept|-left|-edge|-flush|-even|-level)?(-order-[a-z]+)?(-whole|-steps)?$/.exec(shot)?.[1] ?? null;
        const barStrip = /-bar-\d(-foes)?(-chip-[a-z]+)?-strip(-ring)?(-low)?(-kept|-left|-edge|-flush|-even|-level)?(-order-[a-z]+)?(-whole|-steps)?$/.test(shot);
        const barStripTone = !barStrip ? null : /-strip-ring(-low)?(-kept|-left|-edge|-flush|-even|-level)?(-order-[a-z]+)?(-whole|-steps)?$/.test(shot) ? 'ring' : 'track';
        const barLow = /-bar-\d.*-low(-kept|-left|-edge|-flush|-even|-level)?(-order-[a-z]+)?(-whole|-steps)?$/.test(shot);
        const barWay = /-bar-\d.*-(kept|left|edge|flush|even|level)(-order-[a-z]+)?(-whole|-steps)?$/.exec(shot)?.[1] ?? null;
        const barOrder = /-bar-\d.*-order-([a-z]+)(-whole|-steps)?$/.exec(shot)?.[1] ?? null;
        const barWhole = /-bar-\d.*-whole$/.test(shot) ? true : /-bar-\d.*-steps$/.test(shot) ? 'steps' : false;
        const barShown = /-shown-([a-z+]+)-bar-/.exec(shot)?.[1]?.split('+') ?? null;
        const foeWay = /-foe-([a-z]+)$/.exec(shot)?.[1] ?? null;
        const asked = { land: floor.land, level: floor.level, lay: 'status', pack: 'free', marks: shot === 'bare' ? 'none' : 'live', still: true, ...(VIEW ? { view: VIEW } : {}), ...(step === null ? {} : { walk: step }), ...(shot === 'shaded' ? { statusWay: 'shaded' } : shot.startsWith('pictures') ? { statusWay: 'picture' } : {}), ...(pips ? { pips } : {}), ...(pipLook ? { pipLook } : {}), ...(foeWay ? { foeWay } : {}), ...(CLOSE ? { close: CLOSE_LIST === 'groups' ? true : CLOSE_LIST } : {}), ...(offer === 'huddle' ? { huddle: true } : {}), ...(offer === 'small' ? { foeSize: 'chip' } : {}), ...(only === null ? {} : { only: Number(only) }), ...(barRow === null ? {} : { bar: Number(barRow), pips: 'corner', ...(barFoes ? { barFoes: true } : {}), ...(barChip ? { barChip } : {}), ...(barStrip ? { barStrip: barStripTone === 'ring' ? 'ring' : true } : {}), ...(barLow ? { barLow: true } : {}), ...(barWay ? { barWay } : {}), ...(barOrder ? { barOrder } : {}), ...(barWhole ? { barWhole } : {}), ...(barShown ? { barShown } : {}) }) };
        const loaded = await page.evaluate((q) => window.packDev.load(q), asked);
        const bytes = pngBytes(await page.evaluate(() => window.packDev.png()));
        const file = `${OUT}/${floor.id}-${name}-${VIEW ? `${VIEW}-` : ''}${step === null ? '' : `walk-${String(step).padStart(3, '0')}-`}${CLOSE ? (CLOSE_LIST === 'groups' ? 'close-' : `close-${CLOSE_LIST}-`) : ''}${full}.png`;
        writeFileSync(at(file), bytes);
        const sha = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
        const after = await page.evaluate(() => window.packDev.statusHanded());
        // --close: the box the view says of each body's picture (packDev.boxes, in L), in pixels of the still about the body's place, in the lay's order.
        const placesL = !CLOSE ? null : await page.evaluate(() => window.packDev.places());
        const laidPx = !CLOSE ? null : await page.evaluate(() => { const at = window.packDev.places(); const said = window.packDev.boxes().laid; return at.map((p) => { const b = said.find((k) => k.id === p.id); return b ? { x0: b.x0 - p.x, y0: b.y0 - p.y, x1: b.x1 - p.x, y1: b.y1 - p.y } : null; }); });
        const handed = { rows: after.rows - before.rows, marks: after.marks - before.marks, bars: after.bars - before.bars };
        // A fight was asked: the stand-in of its bar was laid in every picture drawn.
        if (barRow !== null && handed.bars < 1) throw new Error(`${file}: the page laid no stand-in of the bar`);
        if (barRow === null && handed.bars !== 0) throw new Error(`${file}: the page laid ${handed.bars} bars where none was asked`);
        // The page lays a row over every body with a word in each picture it draws (a load draws more than
        // one, and not every body stands in the first one's view), and none where no word stands.
        // A still of the bar on bare ground looks higher than the grid's middle: not every body stands in its view, so its rows are not counted.
        if (barRow !== null && !barFoes ? false : shot === 'bare' ? handed.rows !== 0 : only !== null || offer === 'huddle' ? handed.rows < 1 : handed.rows < lay.bodies.length - (barRow === null ? 0 : 1)) throw new Error(`${file}: the page laid ${handed.rows} rows`);
        facts.push({ file, floor: floor.id, window: name, width, height, shot: full, close: CLOSE, closeSame: CLOSE_SAME, closeList: CLOSE ? CLOSE_LIST : null, offer, huddles: offer !== 'huddle' ? null : after.huddles.map((h) => { const k = placesL.findIndex((q) => q.id === h.bearer); const q = placesL[k]; const px = loaded.packs[k + 2]; const x = (v) => px.x + (v - q.x) * loaded.pxPerL; return { bodies: h.ids.map((id) => placesL.findIndex((r) => r.id === id)), bearer: k, shown: h.shown, x: x(h.x), foot: px.y + (h.foot - q.y) * loaded.pxPerL, size: h.size * loaded.pxPerL, x0: x(h.x0), x1: x(h.x1) }; }), only: only === null ? null : Number(only), pips, pipLook, barRow: barRow === null ? null : Number(barRow), barFoes, barChip, barStrip, barStripTone, barLow, barWay, barOrder, barWhole, foeWay, barShown, barPlaces: barRow === null ? null : after.places, bar: loaded.bar, chipSizeL: loaded.chipSizeL, step, view: VIEW ?? 'start', held: true, enemies: loaded.enemies, handed, pxPerL: loaded.pxPerL, pxPerPt: loaded.pxPerPt, middle: loaded.packs[0], knight: loaded.packs[1], bodies: loaded.packs.slice(2), laid: laidPx === null ? null : laidPx.map((b, i) => b === null ? null : { x0: loaded.packs[i + 2].x + b.x0 * loaded.pxPerL, y0: loaded.packs[i + 2].y + b.y0 * loaded.pxPerL, x1: loaded.packs[i + 2].x + b.x1 * loaded.pxPerL, y1: loaded.packs[i + 2].y + b.y1 * loaded.pxPerL }), lay: { ...lay, sizeL: loaded.statusSizeL, sizeNoFloorL: lay.sizeL }, sha });
        console.log(`status still: ${file} ${width}x${height}, ${loaded.enemies} bodies, ${handed.rows} rows and ${handed.marks} marks by hand, ${bytes.length} bytes, sha256 ${sha}`);
      }
    }
    const faults = await page.evaluate(() => window.packDev.faults());
    if (faults.length) { failed = true; console.error(`status still: faults of the world's door: ${faults.join(' | ')}`); }
    if (outside.length) { failed = true; console.error(`status still: ${outside.length} requests to another site were refused: ${outside.slice(0, 3).join(', ')}`); }
    if (errors.length) { failed = true; console.error(`status still: errors of the page: ${errors.join(' | ')}`); }
    await context.close();
  }
  writeFileSync(at(`${OUT}/FACTS.json`), JSON.stringify({ browser: version, drawing, stills: facts }, null, 1) + '\n');
  console.log(`status still: browser ${version}, drawn in ${drawing}; ${facts.length} stills in ${OUT}/`);
} catch (e) {
  failed = true;
  console.error(`status still: ${e.message ?? e}`);
} finally {
  await browser.close();
  await server.close();
}
process.exit(failed ? 1 : 0);
