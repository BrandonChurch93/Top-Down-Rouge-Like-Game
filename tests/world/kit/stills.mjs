// Stills of the kit's screens (the HUD, the Level up screen, the chest opening; Victory and Defeat since
// KIT 5) in the four judged windows (config/showcase.json), at the Text size the page opens at:
//   node tests/world/kit/stills.mjs            (or some of: hud level_up chest victory defeat; or `<screen>/<moment>`)
//   node tests/world/kit/stills.mjs --wordless <screen>/<moment> ...   (the same with no word drawn, see below)
// Copied from tests/ui/stills/screens3.mjs (the screens' painter's, as it told Q8 to), with the three screens
// in its list and one Text size. Each moment of a screen's folder that the window's family has is opened from
// outside (window.showcase.openScreen) and drawn to out/work/stills/kit/<screen>/<moment>_<window>.png. The
// build is made first if it is not there, so public/assets/ui/ must be written (node pipeline/art/ui_kit.mjs).
// Nothing is typed of the game: the windows are the config's, the moments are the files of src/ui/layouts/.
// Not a test: the proof sheets of assets-src/ui-kit/proof/ are composed from these (proof_screens.py).
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';
import { at, config, ROOT } from '../../../tools/lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, serveDist } from '../../../tools/browser.mjs';
import { windowsOf } from '../../../src/core/config.mjs';
import { SCREENS } from '../../../pipeline/art/ui_kit.mjs';
import { takeTurn } from './stills_turn.mjs';

// An asking of `<screen>/<moment>` draws that moment alone of that screen (more than one may be asked of a screen).
// `--wordless` draws the same moments with no word on them, into out/work/stills/kit-wordless/: the page's
// canvases are told to draw no text (fillText and strokeText of the 2D context answer nothing), so the plates
// stand bare and a proof finds the words as what differs between the two stills (proof_dead_live.py).
const WORDLESS = process.argv.includes('--wordless');
// `--whole <part>` draws the same moments with every piece of that part at its whole amount (a fill's `amount`
// is its share of its well: SHARE_WHOLE), into out/work/stills/kit-whole/. No layout of the screens holds a
// bar at its whole, and a ride's bar is whole for no step (the level is given at once), so the end of a
// whole fill against its well can be seen this way alone. The page is then the game's served from the source
// by the pinned Vite, and the layout's file is answered with that one field changed as it is read: it is the
// tool's trial of the painter, NOT a moment of the game, and its stills are named so.
const WHOLE_AT = process.argv.indexOf('--whole');
const WHOLE = WHOLE_AT < 0 ? null : process.argv[WHOLE_AT + 1];
const SHARE_WHOLE = 1;
// `--without <word>[,<word>...]` draws the same moments with some elements left out, into out/work/stills/kit-without/:
// an element whose `part` is one of the words, or whose `name` holds one, is not drawn, nor what it holds. Served
// from the source as `--whole` is. It is the ground a look sheet lays an offered picture on (proof_looks.py), so
// that the sheet need not rub out what the game draws there today: the tool's trial, NOT a moment of the game.
const WITHOUT_AT = process.argv.indexOf('--without');
const WITHOUT = WITHOUT_AT < 0 ? null : process.argv[WITHOUT_AT + 1].split(',');
// `--as <word>=<part>[,<word>=<part>...]` draws the same moments with some elements drawn as a part of the kit, into
// out/work/stills/kit-as/: an element whose `name` holds the word is answered with that `part`, without the fill
// and the line it draws by code today, and with a `slice_pt` of its own where the part is a frame: its own line
// times what the part's `slice_pt` is to the line it was picked by (AS_LINE; binds.json says why), so the rim
// is as thick as the element's line. May stand with `--without` (a child that draws the state by code is left
// out). Served from the source. It shows what the game's own painter makes of a part offered ahead of the
// layouts (ui_kit.mjs, OFFERED): the tool's trial, NOT a moment of the game.
const AS_AT = process.argv.indexOf('--as');
const AS = AS_AT < 0 ? null : process.argv[AS_AT + 1].split(',').map((pair) => { const at = pair.lastIndexOf('='); return [pair.slice(0, at), pair.slice(at + 1)]; });
// `--line-of <word>` (with `--as`): an element drawn as a frame takes its line from its own child whose `name`
// holds the word, where it has one with a line (a chosen tile: the gold line by code that `--without` leaves out),
// into out/work/stills/kit-as-line/. So a state is seen both ways: its rim where the plain tile's is, and its rim
// as thick as the line that stands in for it today.
const LINE_OF_AT = process.argv.indexOf('--line-of');
const LINE_OF = LINE_OF_AT < 0 ? null : process.argv[LINE_OF_AT + 1];
// `--trial <file>` (with `--as`): rows of a part bound in NO row of the game are read beside the register for
// this trial alone, so that the game's own painter draws a working picture before it is bound (the lead's ruling
// of Dec 4, 2026, 11:29 PM MT, on the Title's painting: "the four files are bound in NO row of the game: the
// working sheet first [...] drawn by the games own painter through your tools trial, nothing of src touched").
// The file gives `parts`: a name, and a row as the register's with `from`, the picture's place in the tree. The
// register the page is built with is answered with these rows added, and a row's `file` is answered with the
// bytes of its `from`. Nothing is written under public/ and nothing of src/ is read otherwise than the page does.
const TRIAL_AT = process.argv.indexOf('--trial');
const TRIAL = TRIAL_AT < 0 ? null : JSON.parse(readFileSync(at(process.argv[TRIAL_AT + 1]), 'utf8')).parts;
// `--rows <file>` (KIT 180): rows the register HOLDS are answered in another form for this trial alone, so that the
// game's own painter draws a row's new form before the kit binds it (a picture written as the strips of its band,
// kit/REQUESTS.md R210 line 1: the row with `strips`, its `file` answered with the bytes of the pack at `from`). The
// file gives `parts` as `--trial` does; a name the register does not hold is refused. Served from the source, into
// out/work/stills/kit-rows/. Nothing is written under public/: the tool's trial, NOT a moment of the game.
const ROWS_AT = process.argv.indexOf('--rows');
const ROWS = ROWS_AT < 0 ? null : JSON.parse(readFileSync(at(process.argv[ROWS_AT + 1]), 'utf8')).parts;
const AS_LINE = { layout: 'src/ui/layouts/teach_captions/teach_first_chest_summary_computer.json', element: 'Greatsword picture tile' };
const BY_CODE = ['fill', 'stroke', 'stroke_w', 'cut'];
// `--window <W>x<H>`: the same moments in ONE window more, of that size and of no name: the page is told no window
// and lays itself by its own size, as it does for a player (src/app/game.ts: with no window asked it follows the
// page), at a device scale of 1. It is how a window that is none of the four judged is seen: the film's wide
// window, the computer's doubled (pipeline/art/ui_kit.base_draws.mjs, `FILM_TIMES`). With `--only-window` the four
// judged are not drawn again. The still is named by the size: `<moment>_<W>x<H>.png`.
const WINDOW_AT = process.argv.indexOf('--window');
const WINDOW = WINDOW_AT < 0 ? null : process.argv[WINDOW_AT + 1].split('x').map(Number);
const ONLY_WINDOW = process.argv.includes('--only-window');
// `--out <folder>`: the stills go under that folder of the tree instead (a proof that sets two trees' stills side by side).
const OUT_AT = process.argv.indexOf('--out');
const OUT_ASKED = OUT_AT < 0 ? null : process.argv[OUT_AT + 1];
// `--text <pct>[,<pct>...]`: the same moments at those Text sizes too (the setting text_size_pct: 125, 150), each from
// the files its folder holds for that size (`_t125`); the still's name ends `_t125`. A proof that needs a picture where
// a larger Text size draws it largest asks it (proof_enlarged.py).
const TEXT_AT = process.argv.indexOf('--text');
const TEXT = TEXT_AT < 0 ? [] : process.argv[TEXT_AT + 1].split(',').map((pct) => `t${Number(pct)}`);
// `--lay <file>`: a moment is drawn with the ELEMENTS THE FILE GIVES in the place of its own, into
// out/work/stills/kit-lay/: the file is an object whose keys are layouts' file names without `.json`
// (`hud_chest_arrow_computer`) and whose values are lists of elements as a layout writes them; a layout the file
// does not name is answered as it is. Served from the source. With `--trial` an element may name a part bound in
// no row of the game. It is how the game's own composer and painter are made to draw a look that no layout holds
// yet, on a ground of one colour, so that a proof can lift what was painted from two stills on two grounds
// (assets-src/ui-kit/proof_elite_marker.py, KIT 45): the tool's trial, NOT a moment of the game.
const LAY_AT = process.argv.indexOf('--lay');
const LAY = LAY_AT < 0 ? null : JSON.parse(readFileSync(at(process.argv[LAY_AT + 1]), 'utf8'));
// `--windows <name>[,<name>...]`: of the four judged windows, those alone (the names of config/showcase.json).
const WINDOWS_AT = process.argv.indexOf('--windows');
const WINDOWS = WINDOWS_AT < 0 ? null : process.argv[WINDOWS_AT + 1].split(',');
// `--source`: the page is served from the source as it stands (as `--lay` and `--whole` serve it), so that no build
// is asked for and none is read: a test that measures the painted still (tests/world/kit/ui_kit.lay.test.ts, KIT 53)
// asks it, and may ask `--wordless` with it for the same still with no letter drawn.
const SOURCE = process.argv.includes('--source');
// `--other <dir>` (with `--source`): a file of src/ that <dir> holds at the same path (`<dir>/src/ui/compose.ts`) is
// answered with <dir>'s text in the place of the tree's, so that the composer of ANOTHER HEAD draws this tree's
// layouts and kit before it is merged (its files read with no pack: gh api, Accept: application/vnd.github.raw).
// Nothing of src/ is written. It is the tool's trial, NOT a moment of the game, and what it draws is named so.
const OTHER_AT = process.argv.indexOf('--other');
const OTHER = OTHER_AT < 0 ? null : process.argv[OTHER_AT + 1];
let otherRead = 0;
// `--cells <file>` (KIT 144): of the asked moments, each window draws those alone that the file names for it: an
// object whose keys are the judged windows' names and whose values are lists of `<screen>/<moment>`. A window the
// file does not name draws none. So a test that reads some moments in some windows only has no still drawn that
// it does not read (tests/world/kit/ui_kit.lay.test.ts, whose stills filled a reader's disk).
const CELLS_AT = process.argv.indexOf('--cells');
const CELLS = CELLS_AT < 0 ? null : JSON.parse(readFileSync(at(process.argv[CELLS_AT + 1]), 'utf8'));
// `--text-only` (with `--text`): the asked Text sizes alone, not the size the page opens at before them.
const TEXT_ONLY = process.argv.includes('--text-only');
if (TEXT_ONLY && TEXT.length === 0) throw new Error('--text-only is asked with no --text');
const FLAGS = ['--source', '--wordless', '--whole', '--without', '--as', '--line-of', '--trial', '--window', '--only-window', '--out', '--text', '--lay', '--windows', '--other', '--cells', '--text-only', '--rows'];
const asked = process.argv.slice(2).filter((a, i) => !FLAGS.includes(a) && !(WHOLE !== null && i === WHOLE_AT - 1) && !(WITHOUT !== null && i === WITHOUT_AT - 1) && !(AS !== null && i === AS_AT - 1) && !(LINE_OF !== null && i === LINE_OF_AT - 1) && !(TRIAL !== null && i === TRIAL_AT - 1) && !(ROWS !== null && i === ROWS_AT - 1) && !(WINDOW !== null && i === WINDOW_AT - 1) && !(OUT_ASKED !== null && i === OUT_AT - 1) && !(TEXT_AT >= 0 && i === TEXT_AT - 1) && !(LAY !== null && i === LAY_AT - 1) && !(WINDOWS !== null && i === WINDOWS_AT - 1) && !(OTHER !== null && i === OTHER_AT - 1) && !(CELLS !== null && i === CELLS_AT - 1));
const only = new Map();
for (const a of asked) { const [screen, moment] = a.split('/'); if (moment !== undefined) only.set(screen, [...(only.get(screen) ?? []), moment]); }
const screens = asked.length > 0 ? [...new Set(asked.map((a) => a.split('/')[0]))] : SCREENS;
const judged = ONLY_WINDOW ? {} : windowsOf(config());
if (WINDOWS !== null) for (const name of WINDOWS) if (judged[name] === undefined) throw new Error(`--windows names ${name}, no judged window of the config`);
const windows = { ...(WINDOWS === null ? judged : Object.fromEntries(Object.entries(judged).filter(([name]) => WINDOWS.includes(name)))), ...(WINDOW === null ? {} : { [`${WINDOW[0]}x${WINDOW[1]}`]: { width: WINDOW[0], height: WINDOW[1], unnamed: true } }) };
const OUT = OUT_ASKED !== null ? OUT_ASKED : ROWS !== null ? 'out/work/stills/kit-rows' : LAY !== null ? 'out/work/stills/kit-lay' : AS !== null ? (LINE_OF !== null ? 'out/work/stills/kit-as-line' : 'out/work/stills/kit-as') : WITHOUT !== null ? 'out/work/stills/kit-without' : WHOLE !== null ? 'out/work/stills/kit-whole' : WORDLESS ? 'out/work/stills/kit-wordless' : 'out/work/stills/kit';
const FROM_SOURCE = SOURCE || WHOLE !== null || WITHOUT !== null || AS !== null || LAY !== null || OTHER !== null || ROWS !== null;

// The kit's files, as the register names them: a still is drawn only after the page has been answered for
// every one (the painter loads them after its first use, each on its own, and draws a part's stand-in until
// its picture is there). A file that fails is said, never passed over.
const REGISTER = 'public/assets/ui/kit/register.json';
const hasRegister = existsSync(at(REGISTER));
const register = hasRegister ? JSON.parse(readFileSync(at(REGISTER), 'utf8')) : { parts: {}, fonts: {} };
if (TRIAL !== null) for (const [name, row] of Object.entries(TRIAL)) {
  if (register.parts[name] !== undefined) throw new Error(`--trial names ${name}, a part the register holds already`);
  if (!existsSync(at(row.from))) throw new Error(`--trial names ${row.from} for ${name}, no file of the tree`);
  register.parts[name] = row;
}
if (ROWS !== null) for (const [name, row] of Object.entries(ROWS)) {
  if (register.parts[name] === undefined) throw new Error(`--rows names ${name}, no part of the register`);
  if (!existsSync(at(row.from))) throw new Error(`--rows names ${row.from} for ${name}, no file of the tree`);
  register.parts[name] = row;
}
const TRIAL_FILES = new Map([...Object.values(TRIAL ?? {}), ...Object.values(ROWS ?? {})].map((row) => [`/assets/ui/${row.file}`, row.from]));
const KINDS = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
/** The files a window's family is answered for: a part cut for another family (`window` in its row) is never asked
 *  of this page, and a wait for it is the whole wait at every page (KIT 52: 200 draws before the first still). */
const kitFilesOf = (family) => new Set([...Object.values(register.parts).filter((row) => row.window === undefined || row.window === family), ...Object.values(register.fonts)].map((row) => row.file));
const WAIT_MS = 20000;
const STEP_MS = 100;

/** The layout's file with every piece of the part at its whole amount; the count of the pieces changed. */
function wholeOf(text) {
  const layout = JSON.parse(text);
  let changed = 0;
  const walk = (o) => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o === null || typeof o !== 'object') return;
    if (o.part === WHOLE && typeof o.amount === 'number') { o.amount = SHARE_WHOLE; changed += 1; }
    Object.values(o).forEach(walk);
  };
  walk(layout);
  return { text: JSON.stringify(layout), changed };
}
/** The layout's file without the elements `--without` names; the count of the elements left out. */
function withoutOf(text) {
  const layout = JSON.parse(text);
  let left = 0;
  const out = (el) => el !== null && typeof el === 'object' && (WITHOUT.includes(el.part) || (typeof el.name === 'string' && WITHOUT.some((w) => el.name.includes(w))));
  const walk = (o) => {
    if (Array.isArray(o)) {
      for (let i = o.length - 1; i >= 0; i -= 1) { if (out(o[i])) { o.splice(i, 1); left += 1; } else walk(o[i]); }
      return;
    }
    if (o === null || typeof o !== 'object') return;
    Object.values(o).forEach(walk);
  };
  walk(layout);
  return { text: JSON.stringify(layout), changed: left };
}
/** The line the kit's field was picked by (AS_LINE): the `stroke_w` of that element of that layout. */
function lineOf() {
  let found;
  const walk = (o) => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o === null || typeof o !== 'object') return;
    if (found === undefined && o.name === AS_LINE.element && typeof o.stroke_w === 'number') found = o.stroke_w;
    Object.values(o).forEach(walk);
  };
  walk(JSON.parse(readFileSync(at(AS_LINE.layout), 'utf8')));
  if (found === undefined) throw new Error(`${AS_LINE.layout} holds no ${AS_LINE.element} with a line`);
  return found;
}
/** The layout's file with the elements `--as` names drawn as their parts; the count of the elements changed. */
function asOf(text) {
  const layout = JSON.parse(text);
  const line = lineOf();
  let changed = 0;
  const walk = (o) => {
    if (Array.isArray(o)) { o.forEach(walk); return; }
    if (o === null || typeof o !== 'object') return;
    const to = typeof o.name === 'string' && Array.isArray(o.box) ? AS.find(([word]) => o.name.includes(word)) : undefined;
    if (to !== undefined) {
      const row = register.parts[to[1]];
      if (row === undefined) throw new Error(`--as names ${to[1]}, no part of ${REGISTER}`);
      const child = LINE_OF === null ? undefined : (o.children ?? []).find((c) => typeof c.name === 'string' && c.name.includes(LINE_OF) && typeof c.stroke_w === 'number');
      const own = child?.stroke_w ?? o.stroke_w;
      if (row.kind === 'frame' && typeof own === 'number') o.slice_pt = (own * row.slice_pt) / line;
      for (const key of BY_CODE) delete o[key];
      o.part = to[1];
      changed += 1;
    }
    Object.values(o).forEach(walk);
  };
  walk(layout);
  return { text: JSON.stringify(layout), changed };
}
let wholeChanged = 0;
/** (`--trial`, `--rows`) How often the page was answered a row's file from the trial's own bytes. */
let rowsAnswered = 0;
/** The game's page from the source, a layout's file answered through `wholeOf`. */
async function serveWhole() {
  const server = await createServer({
    configFile: at('vite.config.ts'), root: ROOT, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, strictPort: false, hmr: false, watch: null },
    cacheDir: at(`${OUT}/.vite`),
    plugins: [{
      name: 'kit-whole-amount',
      enforce: 'pre',
      // (`--trial`: a trial row's file, answered with the bytes of its picture in the tree, ahead of the page's own files.)
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          const from = TRIAL_FILES.get(decodeURIComponent((req.url ?? '').split('?')[0]));
          if (from === undefined) { next(); return; }
          rowsAnswered += 1;
          res.setHeader('Content-Type', KINDS[from.slice(from.lastIndexOf('.'))] ?? 'application/octet-stream');
          res.end(readFileSync(at(from)));
        });
      },
      // (`--other`: a file of src/ that the other head's folder holds AND THIS TREE DOES NOT (a table the other head
      // adds) is found by the name it would have in this tree, so that `load` below answers it.)
      resolveId(source, importer) {
        if (OTHER === null || !importer || !source.startsWith('.')) return null;
        const file = join(dirname(importer.split('?')[0]), source);
        const src = `${at('src')}/`;
        if (!file.startsWith(src) || existsSync(file) || existsSync(`${file}.ts`)) return null;
        // (a module the other head adds is asked for without its ending, as the page's own are)
        for (const named of [file, `${file}.ts`]) if (existsSync(join(OTHER, 'src', named.slice(src.length)))) return named;
        return null;
      },
      // (`--other`: a file of src/ that the other head's folder holds is read from there.)
      load(id) {
        if (OTHER === null) return null;
        const file = id.split('?')[0];
        const src = `${at('src')}/`;
        if (!file.startsWith(src)) return null;
        const theirs = join(OTHER, 'src', file.slice(src.length));
        if (!existsSync(theirs)) return null;
        otherRead++;
        return readFileSync(theirs, 'utf8');
      },
      transform(code, id) {
        const file = id.split('?')[0];
        // (`--trial`: the register the page is built with, with the trial's rows beside its own.)
        if ((TRIAL !== null || ROWS !== null) && file.endsWith(`/${REGISTER}`)) { const own = JSON.parse(code); return { code: JSON.stringify({ ...own, parts: { ...own.parts, ...(TRIAL ?? {}), ...(ROWS ?? {}) } }), map: null }; }
        if (!file.endsWith('.json') || !file.includes('/src/ui/layouts/')) return null;
        // (`--lay`: the layout's own elements answered as the file's, where it names the layout.)
        const laid = LAY === null ? undefined : LAY[file.slice(file.lastIndexOf('/') + 1, -'.json'.length)];
        if (laid !== undefined) { wholeChanged += laid.length; return { code: JSON.stringify({ ...JSON.parse(code), elements: laid }), map: null }; }
        // (`--as` first: it may read the line of a child that `--without` leaves out.)
        let whole = AS !== null ? asOf(code) : { text: code, changed: 0 };
        if (WITHOUT !== null) { const less = withoutOf(whole.text); whole = { text: less.text, changed: whole.changed + less.changed }; }
        else if (WHOLE !== null) { const full = wholeOf(whole.text); whole = { text: full.text, changed: whole.changed + full.changed }; }
        wholeChanged += whole.changed;
        return { code: whole.text, map: null };
      },
    }],
  });
  try {
    await server.listen();
    return { url: `http://127.0.0.1:${server.httpServer.address().port}/`, close: () => server.close() };
  } catch (error) {
    await finish('source server', () => server.close());
    throw error;
  }
}

/**
 * Another screen to open between two moments of one screen: the first folder of the layouts, by name, that is not
 * that screen, holds a file that ends as the moment's does (the family and the Text size), and is not the Title
 * (opened from outside at its two moments the Title writes whether a save stands: src/app/core.ts `openScreen`).
 */
function between(screen, end) {
  for (const d of readdirSync(at('src/ui/layouts'), { withFileTypes: true }).filter((x) => x.isDirectory() && x.name !== screen && x.name !== 'title').map((x) => x.name).sort()) {
    const first = readdirSync(at(`src/ui/layouts/${d}`)).filter((f) => f.endsWith(end)).sort()[0];
    if (first !== undefined) return [d, first.slice(0, -end.length)];
  }
  return null;
}

if (!FROM_SOURCE) ensureBuilt();
// THE TURN (KIT 150, stills_turn.mjs): a run is a server and a browser of its own, and no more than a named number
// of runs draw at one time on a seat. It waits here, before the page is served, and gives its turn back when it
// ends, however it ends; a run that is told to stop ends by its own `exit`, so that the turn goes with it.
for (const sign of ['SIGINT', 'SIGTERM']) process.once(sign, () => process.exit(1));
const turn = await takeTurn();
let site, browser;
let made = 0;
const missed = [];
// A layout absent in this family is a note, not a broken draw. Keep faults separate, and last:
// drawn.mjs carries the last lines to each test. No failed closer may prevent the next one.
const faults = [];
async function finish(what, close) {
  try { await close(); } catch (error) { faults.push(`${what}: ${error}`); }
}

async function drawWindow(name, { width, height, unnamed }) {
  let p;
  try {
    p = await openPage(browser, site.url, { width, height, mode: 'capture', window: unnamed === true ? null : name });
    if (WORDLESS) await p.page.addInitScript(() => {
      for (const kind of [globalThis.CanvasRenderingContext2D, globalThis.OffscreenCanvasRenderingContext2D]) {
        if (kind === undefined) continue;
        kind.prototype.fillText = () => {};
        kind.prototype.strokeText = () => {};
      }
    });
    const answered = new Set();
    const failed = new Set();
    const fileOf = (request) => { const i = request.url().indexOf('/assets/ui/'); return i < 0 ? null : decodeURIComponent(request.url().slice(i + '/assets/ui/'.length).split('?')[0]); };
    // Playwright also finishes a request with a 404. Only a successful answer counts, even on a retry.
    const refused = new WeakSet();
    p.page.on('response', (r) => { if (r.status() >= 400) refused.add(r.request()); });
    p.page.on('requestfinished', (r) => { const f = fileOf(r); if (f !== null) (refused.has(r) ? failed : answered).add(f); });
    p.page.on('requestfailed', (r) => { const f = fileOf(r); if (f !== null) failed.add(f); });
    let kitIn = false;
    /** Waits, once a page, until every file of the kit has been answered and two draws in a row are equal. */
    const kitLoaded = async () => {
      if (kitIn) return;
      kitIn = true;
      if (!hasRegister) faults.push(`${name}: missing ${REGISTER}`);
      let last = null;
      const mine = kitFilesOf(family);
      for (let waited = 0; waited < WAIT_MS; waited += STEP_MS) {
        const all = [...mine].every((f) => answered.has(f) || failed.has(f));
        await p.page.evaluate(() => window.showcase.renderGame());
        const now = await p.page.evaluate(() => window.showcase.gamePng());
        if (all && now === last) break;
        last = all ? now : null;
        await p.page.waitForTimeout(STEP_MS);
      }
      const lacking = [...mine].filter((f) => !answered.has(f));
      if (lacking.length > 0) faults.push(`${name}: ${lacking.length} of the kit's ${mine.size} files not answered (${lacking.filter((f) => failed.has(f)).length} failed): ${lacking.slice(0, 5).join(', ')}`);
      else console.log(`stills: ${name}: the kit's ${mine.size} files of the family ${family} answered`);
    };
    await p.page.goto(unnamed === true ? `${site.url}?mode=capture&scene=game` : `${site.url}?mode=capture&window=${encodeURIComponent(name)}&scene=game`, { waitUntil: 'load' });
    await p.page.evaluate(() => window.showcase.ready);
    const family = (await p.page.evaluate(() => window.showcase.layout())).family;
    // The Text sizes: the size the page opens at (no suffix), then each size the folders hold files for
    // (`_t125`: the setting text_size_pct of 125), read from the files' own names.
    const sizes = TEXT_ONLY ? TEXT : ['', ...TEXT];
    /** The screen of the moment drawn last on this page; none yet. */
    let before = null;
    for (const size of sizes) {
      if (size !== '') await p.page.evaluate((pct) => window.showcase.setTextSize(pct), Number(size.slice(1)));
      const tail = size === '' ? '' : `_${size}`;
      for (const screen of screens) {
        const end = `_${family}${tail}.json`;
        const moments = [...new Set(readdirSync(at(`src/ui/layouts/${screen}`)).filter((f) => f.endsWith(end)).map((f) => f.slice(0, -end.length)))].filter((m) => !only.has(screen) || only.get(screen).includes(m)).filter((m) => CELLS === null || (CELLS[name] ?? []).includes(`${screen}/${m}`));
        if (moments.length === 0 && size === '' && !only.has(screen)) missed.push(`${screen}: no file of the family ${family} (${name})`);
        for (const moment of moments) {
          // EACH MOMENT AS IF ASKED ALONE (KIT 141; tests/world/kit/ui_kit.stills_alone.test.ts). The page keeps a
          // place that moves by its file's own word where it stands through the moments of its screen, and brings it
          // to its picked land once a screen, as the screen comes (src/app/game.ts, `sameScreen` and `openedOn`: the
          // World Map of the phones): the game's rule. Opened one after another here, a moment of such a screen was
          // drawn at the place of the moment before it. So where the moment before on this page was of the same
          // screen, another screen is opened and drawn once between the two, and the moment comes as to a fresh screen.
          if (before === screen) {
            const other = between(screen, end);
            if (other === null) throw new Error(`stills: no other screen of the family ${family} to open between two moments of ${screen}`);
            await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), other);
            await p.page.evaluate(() => window.showcase.renderGame());
          }
          before = screen;
          await p.page.evaluate(([s, m]) => window.showcase.openScreen(s, m), [screen, moment]);
          await p.page.evaluate(() => window.showcase.renderGame());
          await kitLoaded();
          await p.page.evaluate(() => window.showcase.renderGame());
          const bytes = pngBytes(await p.page.evaluate(() => window.showcase.gamePng()));
          mkdirSync(at(`${OUT}/${screen}`), { recursive: true });
          writeFileSync(at(`${OUT}/${screen}/${moment}_${name}${tail}.png`), bytes);
          // the controls of the moment as the page holds them (window.showcase.controls(): id, box in the still's
          // pixels, live or not) and the window's family of layouts, beside the still: a proof finds a button on
          // the still by these, not by a typed place
          const controls = await p.page.evaluate(() => window.showcase.controls());
          writeFileSync(at(`${OUT}/${screen}/${moment}_${name}${tail}.controls.json`), `${JSON.stringify({ family, controls }, null, 1)}\n`);
          made += 1;
        }
      }
    }
    // A finished transfer need not decode. Only the kit's own failures, not the game's other stand-ins.
    if (kitIn) {
      const rows = await p.page.evaluate(() => window.showcase.info().standIns.screens);
      for (const row of rows) if (row.id === 'ui.kit.file' || row.id === 'ui.kit') faults.push(`${name}: ${row.what}`);
    }
  } finally {
    if (p) {
      await finish(name, () => p.close());
      if (p.faults.length > 0) faults.push(`${name}: ${p.faults.join(' | ')}`);
      if (p.outside.length > 0) faults.push(`${name}: outside requests: ${p.outside.join(' | ')}`);
    } else {
      // openPage may fail after creating a context but before handing it back. This browser is ours alone.
      for (const context of browser.contexts()) await finish(name, () => context.close());
    }
  }
}

try {
  site = !FROM_SOURCE ? await serveDist() : await serveWhole();
  ({ browser } = await launch());
  for (const [name, size] of Object.entries(windows)) await drawWindow(name, size);
} catch (error) {
  faults.unshift(String(error));
} finally {
  if (browser) await finish('browser', () => browser.close());
  if (site) await finish('server', () => site.close());
  await finish('turn', () => turn.release());
}
console.log(`stills: ${made} made in ${OUT}/`);
if (OTHER !== null) console.log(`stills: ${otherRead} readings of a file of src/ answered from ${OTHER} (${otherRead === 0 ? 'NONE: these stills are the tree\'s own' : 'the tool\'s trial, not a moment of the game'})`);
if (AS !== null) console.log(`stills: ${wholeChanged} elements drawn as ${AS.map(([w, p]) => `${w} = ${p}`).join(', ')}${WITHOUT !== null ? `, or left out (${WITHOUT.join(', ')})` : ''} (${wholeChanged === 0 ? 'NONE: these stills change nothing' : 'the tool\'s trial, not a moment of the game'})`);
else if (LAY !== null) console.log(`stills: ${wholeChanged} elements laid by ${process.argv[LAY_AT + 1]} in the place of the layouts' own (${wholeChanged === 0 ? 'NONE: these stills change nothing' : 'the tool\'s trial, not a moment of the game'})`);
else if (WITHOUT !== null) console.log(`stills: ${wholeChanged} elements of ${WITHOUT.join(', ')} left out (${wholeChanged === 0 ? 'NONE: these stills leave nothing out' : 'the tool\'s trial, not a moment of the game'})`);
else if (WHOLE !== null) console.log(`stills: ${wholeChanged} pieces of ${WHOLE} answered at their whole amount (${wholeChanged === 0 ? 'NONE: these are not stills of a whole fill' : 'the tool\'s trial, not a moment of the game'})`);
if (ROWS !== null) console.log(`stills: ${Object.keys(ROWS).length} rows of the register answered in the form of ${process.argv[ROWS_AT + 1]} (${Object.keys(ROWS).join(', ')}), their files answered ${rowsAnswered} times from the trial's own bytes (${rowsAnswered === 0 ? 'NONE: these stills are the register\'s own' : 'the tool\'s trial, not a moment of the game'})`);
for (const m of missed) console.log(`stills: ${m}`);
for (const fault of faults) console.log(`stills: ${fault}`);
// THE END (KIT 174): the tool ends by an exit of its own when its last line is said. Until then it ended by
// letting its loop run empty, so any handle that anything left open (a watcher of files in the server of the
// source, in a plugin, in a library) kept it alive after its work was done: STATED by the second screens helper
// on his seat, twice, a run alive about 30 minutes after its stills, "an inotify handle open" (Dec 11, 2026);
// MEASURED here with a watcher held open on purpose (ui_kit.stills_end.test.ts; the red in assets-src/ui-kit/red/,
// KIT 174). Everything it had to close is closed above, and its turn is given back. The exit waits for the lines
// to be written out, whatever they are written to.
process.stdout.write('', () => process.exit(faults.length > 0 ? 1 : 0));
