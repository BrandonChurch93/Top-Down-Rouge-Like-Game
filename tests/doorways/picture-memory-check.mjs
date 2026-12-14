// node tests/doorways/picture-memory-check.mjs            the check
// node tests/doorways/picture-memory-check.mjs --write    the same, and writes what the page makes itself into
//                                                         pipeline/PICTURE-MEMORY.page.json (then make the
//                                                         ledger again: node src/app/doorways/picture-memory.mjs)
// The measured half of game-plan/STORES.md section 4, the eighth line ("Sprite sheets are ... px a side at
// most, loaded per land and released. A written ledger of picture memory, with a danger line at about ... MB.
// ... Proved by: the ledger file, and the peak shown on the measurement's results screen."). The written half
// is pipeline/PICTURE-MEMORY.tsv and tests/doorways/picture-memory.test.ts.
//
// The built page rides a run at each of the four judged windows with a count laid under it before its own
// scripts run (TALLY_SCRIPT of src/app/doorways/picture-memory.mjs): every texture and render buffer the page
// asks of WebGL 2 and every one it gives back. The proof holds when the count sees the page's pictures at all,
// the peak stands under the plan's danger line, no texture is wider than the plan's sheet side, and every
// picture file of the build stands in the ledger. The two numbers are read from the plan's sentence.
// "Loaded per land and released": the run is then left and ridden again, and the proof holds when the bytes of
// the ledger's group of the level's land are loaded with the run, given back when the run is left (the count of
// textures given back is the group's files at least) and loaded again by the next ride with no second copy held.
// Given back and loaded again are judged by the land's own files (tests/doorways/land-held.mjs): the textures
// the page holds in the sizes that are the land's sheets' and no other picture's, all of them in the run, none
// when it is left, as many as the files in the next ride, and their bytes the group's to the byte.
// The menus' hold (the lead's ruling of Dec 3, 2026, 12:03 PM MT: a picture whose pack marks it `hold: "menus"`
// is released when a land is loaded and loaded again when the menus stand): the same proof by the page's own
// count, on a second page of each window. The count keeps the sizes of the textures held, and the pictures of
// the menus are told by the sizes no other picture has. The page shows only what a screen asks, so every moment
// that has a layout is shown first (window.game.moments(): each screen's first moment, then all of them, in
// every window); the menus' pictures are then held, are not held in the run, the peak of that page stands
// under the danger line, and they are held again when the screens are shown after the run: as many of them as
// the same showing held before it. The kit releases and loads them in its own time, so the ride is drawn until
// none is held and that showing is made again after a rest until it holds them: each wait a condition under a
// far limit of the clock (PATIENCE_MS), never a count of rests. While no pack marks a picture so, the check says it in a NOTE line
// and proves nothing of the menus.
// What a ride holds that it never draws (row O619; the lead's ruling of Dec 4, 2026, 12:37 PM MT: "What is let
// go is what is never drawn while a ride goes"), on that second page, by the same count: the page never holds
// more than the ledger's peak says (the kept bytes left out: they are no textures), on either page of a window.
// L2, THE PICTURES MARKED OVER (`hold: "over"`; the lead's ruling of Dec 4, 2026, 12:37 PM MT: "what is let go
// is what is never drawn while a ride goes"; RULED 5:04 PM MT: "the loader frees at the ride's telling the
// card's copy of the kit's rows of over and of every single picture"). Three lines for the pictures the ledger
// groups under that word, told by the sizes no other picture has: held while the screens that stand over a
// ride are shown; NONE held once the ride has begun, BY THE KIT; held again when the screens are shown after
// it. The kit's letting go is told from the library's BY EACH PICTURE'S OWN CLOCK (the lead's ruling of Dec 5,
// 2026, 2:16 AM MT; tests/doorways/over-let-go.mjs): just before the ride the check shows every moment of the
// screens the kit's register names over a ride, whole, and then a short showing of them again that closes
// itself at a quarter of the library's idle time; the page's count notes of every texture given back how
// long before that the page last bound it, and a picture given back young cannot be the library's. Red if
// one is held when the wait ended; red if none can be told. No machine's speed is in it: until Dec 5 the
// line asked that the WHOLE showing and the wait end within the idle time, and was red on a slower machine
// with nothing held (Decision 285). (The lines of 4:12 PM MT, Dec 4, waited for the count alone and were
// green by the library's freeing after 61 to 68 s: no proof of the kit.)
// TWO NUMBERS A WINDOW (the lead's mail of Dec 4, 2026, 4:38 PM MT: "your measure names both numbers a window,
// the peak at the ride's start and the held after 60 s"; found by the third screens' agent: "the canvas library
// frees the card's copy of a picture 60 s after its last draw"). What a ride holds at its start is the kit's
// own letting go; what it holds later is the library's too, which frees the card's copy of whatever it has not
// drawn for its idle time, looked for at its own interval. Both times are the library's defaults, read from it
// by name here (GCSystem.defaultOptions: gcMaxUnusedTime, gcFrequency; the game sets neither). So the ride
// stands (no step more) and is drawn for the idle time and one interval more, and the line names what is held
// at the first count and the least it holds in that time, with the moment of the first fall. The second number
// is THE LOWEST HELD, REACHED ONCE (the lead's mail of 5:04 PM MT; found by the third screens' agent and not
// proved: "a picture the library freed once and that was drawn again is not freed again, so the held of a long
// ride climbs after the first minute"): it is no promise of a long ride, and the peak judges. The line judges
// that neither stands at the danger line and that the lowest is no more than the first; it proves no letting
// go of the kit.
// The ledger's row of those textures (the same ruling: they "belong under the 300 MB line, as a row of the
// ledger measured by the played check"): of each window, the most bytes the page holds beyond the files'
// pictures while the menus stand (the screens shown, before the ride and after it) and in the ride begun after
// them. With --write they are written into the record the ledger reads; without it, a window that makes more
// than the record says is red: the ledger's row is then too low and the record is to be written again.
// THE PLAYED ROW (RULED, the lead's mail of Dec 4, 2026, 8:33 PM MT: "the played check rides the heavy moments
// (a level up, a chest, Pause and Settings, Defeat) in each of the four windows and writes what stands BESIDE
// THE LAND at its highest count into the ledger as a measured row, as the row of the page is, judged against
// 290 MB on the iPad; the sum stays the ceiling and nothing is taken out of it by hand"). PICK (that ruling,
// which names no place in the check for the ride): last on that second page, right after the screens were
// shown again, the heaviest start the check has: the ride of tests/doorways/heavy-ride.mjs, the knight kept
// alive, stepped and never waited for, each of its moments drawn and counted. The lines of a window: the ride
// stood on every moment the ruling names; what it held beside the land's own sheets at its highest count,
// with the most it held in all under the danger line, within the ledger's peak and, in the tripwire's window,
// under the tripwire; and the row: written with --write, held to the page without it (a tenth of a MB more
// than the record says is red, as the page's row). The canvas's own buffers are the browser's: no count of
// the page's textures sees them, and the line and the row name their size.
// THE HIGHEST, NOT A LUCKY LOW. PICK (the same ruling, "at its highest count"; it says nothing of a count the
// library may have lowered; to undo: write whatever was counted): the canvas library frees the card's copy of a picture its idle time after the
// picture's last draw, so a ride that outlasts that time since the showing before it began may have had
// pictures of that showing freed under it, and its count is then no highest. The line says how long the ride
// took since that showing began. With --write a ride that outlasted the idle time is red and nothing is
// written (run it again, alone); without it, it is a NOTE: such a count can only be lower, and only more is a
// fault.
// THE MENUS' PLAYED ROW (the lead's rulings of Dec 10, 2026, 2:39 PM and 2:48 PM MT; game-plan/STORES.md l.175):
// the menus' side is judged as the lands' side is, by a played row, and its judge is THE BOUND, by window: the
// most the page held in all with every moment of every screen shown, plus the bytes of every row of the menus
// of which the showing never made a picture, against the tripwire. "Made a picture of" is: the file was asked
// of the site by the window's pages AND a texture of its own picture was laid on the card
// (tests/doorways/menus-shown.mjs: told by its OWN FILE alone, never by a texture of its size); a fetch alone
// does not pass. A row never made does not fail by itself: its bytes count against the line as if held, so no
// row passes by a screen not shown. The lines of a window: what it held at the most and at which moment, how
// many of its rows were made and never made; EVERY ROW NEVER MADE, by name with its bytes and why (lines
// `picture-memory: NEVER MADE`), in each run; the bound under the tripwire; and the row: written with --write
// (`menus` of the record, with the files made and never made), held to the page without it (a tenth of a MB
// more held than the record says is red, and so is a file the record says made that this showing did not make).
// THE ROW IS THE SAME ON EVERY MACHINE (the lead's ruling of Dec 10, 2026, 5:43 PM MT; MEASURED 5:09 to 5:54 PM:
// the canvas library looks every half minute and frees a picture not drawn for a minute, so the most held in a
// showing of a minute and a half turned with the machine's speed: the wide window read two numbers). The row is
// read on a page where the library frees nothing during the showing: its own switch is turned off before the
// first moment and given back after the last (FREEING_SCRIPT of tests/doorways/menus-shown.mjs, on the check's
// pages alone; the play copy frees as it does). A showing whose freeing did not stay stopped is red and its
// row is not measured. THE PROOF is a machine made slower: `--slow <ms>` rests after every moment of that
// showing too, and its reading is held to the row to the byte and to its moment.
//
// Last line: `picture-memory: PASS` or `picture-memory: FAIL`; exit code 0 only on PASS. The measures are kept
// in out/work/picture-memory/peak.json.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { BOTS, recordRide, windowStart } from '../../tools/lib/judged-ride.mjs';
import { openRules } from '../../tools/lib/replay-run.mjs';
import { BASE, CHANNELS, CLOCK_DOOR, PACK_FILE, HOLD_FIELD, LEDGER, LEFT_OUT, MENUS, MENUS_ROW, MENUS_STATE, OVER, PAGE_GRAIN_BYTES, PAGE_RECORD, PAGE_STATES, PLAYED, PLAYED_STATE, SHIPS, TALLY_SCRIPT, TRIPWIRE, browsersOwn, holdsOf, mb, measure, menusJudged, menusOfWindow, readMenusRow, pageRecordText, pictureFiles, planLine, readPageRow, readPlayedRow, treeNamed } from '../../src/app/doorways/picture-memory.mjs';
import { DOORS, HEAVY, besideTheLand, heavyRide } from './heavy-ride.mjs';
import { heldOfFiles, toldSizes } from './land-held.mjs';
import { CHANGE, DRAWS, RIDE_MS, SECONDS_AFTER, changeRide, levelRide } from './level-change.mjs';
import { GROUP_FIELD, LEVELS, changeFaults, changeTold, leaveFaults, levelFiles, levelsOf, lordLevels } from './level-held.mjs';
import { liveScreens } from './live-screens.mjs';
import { familyLine } from './window-opened.mjs';
import { SEEN_SHARE, clockScript, givenBack, overLetGo, shortShowing, youngUnder } from './over-let-go.mjs';
import { madeByThePage, overTheRow } from './page-made.mjs';
import { FREEING_DOOR, FREEING_SCRIPT, LAID_DOOR, LAID_SCRIPT, freeingStopped, menusMade, mostHeld, sameReading } from './menus-shown.mjs';

ensureBuilt();
const plan = planLine();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`picture-memory: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const cfg = config();
const windows = Object.entries(cfg.windows).filter(([, w]) => typeof w === 'object');
// A second of the run for each stop; the rate is the plan's, read by its name.
const STEPS = JSON.parse(readFileSync(at('src', 'data', 'settings.json'), 'utf8'))[cfg.simulation?.simStepSetting ?? 'sim_step_hz'].value;
const measures = [];
// A left-out picture's line holds more cells than the line of their sum (the word, the file, two sides, the bytes, where it is named).
const LEFT_OUT_CELLS = 4;
// The kind of a request the browser makes for itself (its own word for it).
const BROWSERS_KIND = 'other';
// The hold each picture's pack names (the ledger's own reading of the packs).
const holds = holdsOf(at(SHIPS));
// What the page makes itself, a window a row: the bytes while the menus stand and in the ride after them.
const made = [];
// The menus' played row, by window measured: what it held at the most with every moment shown, the files made and never made.
const menusShown = [];
const WRITE = process.argv.includes('--write');
// A MACHINE MADE SLOW (a check of the check; the lead's ruling of Dec 5, 2026, 2:16 AM MT: "red first by a
// showing made slow"; "the same slow flag is run once on the HEAVY RIDE's own note"): `--slow <ms>` rests so
// long after every moment of the showing of the screens over a ride and after every count of the heavy ride,
// so the lines of a slow machine are read on a fast one; and after every moment of the menus' showing (the
// ruling of Dec 10, 2026, 5:43 PM MT), whose reading it holds to the row to the byte. No row is written from
// a ride made slow.
const SLOW_AT = process.argv.indexOf('--slow');
const SLOW_MS = SLOW_AT < 0 ? 0 : Number(process.argv[SLOW_AT + 1]);
if (!(SLOW_MS >= 0)) throw new Error(`--slow asks for a number of ms after it: ${process.argv[SLOW_AT + 1]}`);
if (WRITE && SLOW_MS > 0) throw new Error('--slow and --write do not go together: a row is never written from a ride made slow.');
// The windows where under 1 of SEEN_SHARE of the pictures marked over could be told the kit's, and those where
// the heavy ride's count could read low: said again in the last lines (the same ruling, condition 1).
const lastNotes = [];
// The check's own patience (no number of the game). The kit releases and loads in its own time (src/ui/paint.ts,
// `Kit.hold`: a promise, and the page gives no word of its end), so each wait of this check is a condition,
// the very count its line asks, asked again after a rest until it holds. No count of rests ends a wait. A
// wait is given up only when an asking begun after the far limit below (the machine's clock) came no nearer
// to the condition than the asking before it, so a slow machine waits longer and outruns nothing; the limit is
// reached only where the condition never comes, and the line is then red and says so. One wait given up
// spends the patience of every wait after it (the check is red already, and is not made to wait again).
const PATIENCE_MS = 900000;
const REST_MS = 250;
// The canvas library's own two times (see the head of this file): read from it by name, typed nowhere.
const LIBRARY = (await import(pathToFileURL(at('node_modules', 'pixi.js', 'lib', 'rendering', 'renderers', 'shared', 'GCSystem.mjs')).href)).GCSystem.defaultOptions;
const IDLE = { idleMs: LIBRARY.gcMaxUnusedTime, everyMs: LIBRARY.gcFrequency };
if (!(IDLE.idleMs > 0) || !(IDLE.everyMs > 0)) throw new Error(`The canvas library names no idle time and interval of its freeing: ${JSON.stringify(LIBRARY)}`);
let patienceLeft = PATIENCE_MS;
// The heavy ride (tests/doorways/heavy-ride.mjs), the check's own two numbers of it, none of the game's: the
// seconds of live play between two drawn counts, and how many times the app's own limit of a hand
// (`handLimitSteps`) the ride is stepped at most before it is given up for want of a chest.
const STOP_SECONDS = 10;
const FAR_HANDS = 2;
const LIVE = liveScreens();
// What a level loads of its land's pack (tests/doorways/level-held.mjs): the tree's table, where it holds one,
// and the group a sheet's row of its pack names (a sheet without the word is the base).
const LEVELS_TABLE = existsSync(at(LEVELS)) ? levelsOf(readFileSync(at(LEVELS), 'utf8')) : null;
const packsRead = new Map();
const sheetGroup = (file) => {
  const pack = join(dirname(file), PACK_FILE);
  if (!packsRead.has(pack)) packsRead.set(pack, existsSync(at('public', pack)) ? JSON.parse(readFileSync(at('public', pack), 'utf8')) : {});
  return (packsRead.get(pack).sheets ?? []).find((s) => join(dirname(file), s.file) === file)?.[GROUP_FIELD] ?? null;
};
// What the heavy ride held beside its land, a window a row.
const heavy = [];
// A stored ride that ends won, for the change of level by the game's own road (tests/doorways/level-change.mjs):
// the first of the judged rides (judged/, by name) that ends so, one of the tripwire's window's cap row before
// another. Named by no level and no seed here.
const STORED = 'judged';
const WON = (existsSync(at(STORED)) ? readdirSync(at(STORED)).filter((n) => n.endsWith('.json')).sort() : [])
  .map((n) => ({ name: `${STORED}/${n}`, file: JSON.parse(readFileSync(at(STORED, n), 'utf8')) }))
  .filter((r) => r.file?.end?.route === CHANGE.won && Number.isInteger(r.file.steps))
  .sort((a, b) => Number(b.file.capRow === TRIPWIRE.window) - Number(a.file.capRow === TRIPWIRE.window))[0] ?? null;
// A LORD'S VICTORY (the lead's ruling of Dec 5, 2026, 9:52 AM MT: "a lord's Victory is a second test AFTER T48").
// The plan's road (game-plan/GAME-PLAN-exact-rules.md l.89, F6): the main button of a lord's Victory reads
// CONTINUE and "never opens a level"; "Victory Retry opens Loadout on the same level". RULED (the lead's mail
// of Dec 5, 2026, 2:04 PM MT): "the played row is not moved ... the check tells the Victory of a lord as lines
// and judges it against the peak of the card and the tripwire"; "the ride made in the iPads own start; Retry
// and Continue on the window of the tripwire".
// The tree stores no won ride of a lord's level, so the check makes one: the land's lord's level by the data's
// own word among the levels the table names (tests/doorways/level-held.mjs, `lordLevels`), ridden under the
// rules by the riders' own hands (tools/lib/judged-ride.mjs, `recordRide`), in the window asked, as a screen
// starts a run (the knight is not kept alive: a ride that does not end won is said, and nothing is ridden).
// PICK (the ruling names no rider and no seed): the rider is the one the riders' own test rider thinks as
// (bots/levels-ride.ts, `TEST_RIDER_AS`: "who lives longest of the three"), the seed the stored won ride's own.
// No level, no rider and no seed is typed here.
async function lordRideOf(land, window, seed) {
  let rules = null;
  try {
    rules = await openRules();
    const bots = await rules.load(BOTS);
    const levels = lordLevels(LEVELS_TABLE, land, (level) => bots.levelFactsOf(level, rules.data).lord === true);
    if (levels.length === 0) return { level: null, fault: `${LEVELS} names no lord's level of ${land}` };
    const start = await windowStart(rules, cfg, window);
    const file = await recordRide(rules, { read: (name) => readFileSync(at(name), 'utf8') }, { level: levels[0], rider: bots.TEST_RIDER_AS, seed, start });
    return { level: levels[0], rider: bots.TEST_RIDER_AS, seed, file };
  } catch (e) { return { level: null, fault: String(e.message ?? e) }; } finally { await rules?.close(); }
}
// A ride of the real loop asked of a page, under its own time limit (RIDE_MS): a ride that outruns it is a fault, by name.
const within = (ride, what) => { let timer; return Promise.race([ride, new Promise((_, no) => { timer = setTimeout(() => no(new Error(`${what} did not end in ${RIDE_MS} ms`)), RIDE_MS); })]).finally(() => clearTimeout(timer)); };

try {
  // The files: every picture of the build stands in the ledger.
  const rows = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).slice(1).map((l) => l.split('\t')).map(([group, file, width, height, bytes]) => ({ group, file, size: `${width}x${height}`, bytes: Number(bytes) }));
  // The browser's own pictures are left out of every count and keep a line each (`# left out`): a shipped
  // picture has a row or such a line.
  const leftOut = readFileSync(at(LEDGER), 'utf8').split('\n').filter((l) => l.startsWith(`# ${LEFT_OUT}\t`)).map((l) => l.split('\t')).filter((cells) => cells.length > LEFT_OUT_CELLS).map((cells) => cells[1]);
  const ledger = [...rows.map((r) => r.file), ...leftOut];
  // The menus' hold (a pack's field `hold`, read by the ledger): its pictures, and those of them a count of
  // textures can tell from every other picture, by a size no picture of the base or of a land has.
  const menus = rows.filter((r) => r.group === MENUS);
  const others = new Set(rows.filter((r) => r.group !== MENUS).map((r) => r.size));
  const menusOwn = [...new Set(menus.map((r) => r.size))].filter((size) => !others.has(size));
  const ofMenus = (held) => menusOwn.reduce((n, size) => n + (held?.[size] ?? 0), 0);
  // L2: the pictures marked over, told the same way, and the screens the kit's register names over a ride.
  const over = rows.filter((r) => r.group === OVER);
  const notOver = new Set(rows.filter((r) => r.group !== OVER).map((r) => r.size));
  const overOwn = [...new Set(over.map((r) => r.size))].filter((size) => !notOver.has(size));
  const ofOver = (held) => overOwn.reduce((n, size) => n + (held?.[size] ?? 0), 0);
  const OVER_SCREENS = JSON.parse(readFileSync(at('public', 'assets', 'ui', 'kit', 'register.json'), 'utf8')).over_screens ?? [];
  if (over.length === 0) console.log(`picture-memory: NOTE  no picture of ${LEDGER} is marked ${OVER}: the letting go of the pictures of a ride that is over has nothing to count and is not proved here`);
  else say(overOwn.length > 0 && OVER_SCREENS.length > 0, `the ledger holds ${over.length} pictures marked ${OVER}, ${mb(over.reduce((n, r) => n + r.bytes, 0))} MB; ${overOwn.length} of their sizes are no other picture's, and by these the page's count tells them; the kit's register names ${OVER_SCREENS.length} screens over a ride`);
  if (menus.length === 0) console.log(`picture-memory: NOTE  no picture of ${LEDGER} is marked ${MENUS} (no pack names the hold yet): the release of the menus has nothing to count and is not proved here`);
  else say(menusOwn.length > 0, `the ledger holds ${menus.length} pictures of the ${MENUS}, ${mb(menus.reduce((n, r) => n + r.bytes, 0))} MB; ${menusOwn.length} of their sizes are no other picture's, and by these the page's count tells them`);
  const shipped = pictureFiles(at('dist'));
  const lacking = shipped.filter((f) => !ledger.includes(f));
  // The ledger's own peak, as it reckons it; on the graphics card it holds less the kept bytes (files, no textures).
  const written = measure();
  const cardPeak = written.peakBytes - written.keptBytes;
  say(lacking.length === 0, `the build ships ${shipped.length} picture files, each with its row in ${LEDGER}${leftOut.length ? ` (${rows.length} counted, ${leftOut.length} left out as the browser's own, each with its line)` : ''}${lacking.length ? ': lacking ' + lacking.slice(0, 5).join(', ') : ''}`);

  for (const [name, win] of windows) {
    const context = await browser.newContext({ viewport: { width: win.width, height: win.height }, deviceScaleFactor: 1 });
    await context.addInitScript(clockScript(CLOCK_DOOR));
    await context.addInitScript(TALLY_SCRIPT);
    // Which file's picture a texture is laid from (tests/doorways/menus-shown.mjs): what the menus' played row is told by.
    await context.addInitScript(LAID_SCRIPT);
    // The canvas library's freeing, stopped through the showing by its own switch (tests/doorways/menus-shown.mjs):
    // the menus' played row is then the most the page can hold, the same on every machine.
    await context.addInitScript(FREEING_SCRIPT);
    // Every file the window's pages ask of the site, by its path, each to its count; and, apart, what the
    // browser asks for itself: a request of the kind BROWSERS_KIND, which no script and no tag of the page
    // began and whose bytes no script reads (the tab's icon, fetched once as a page loads: MEASURED Dec 5,
    // 2026, 2:55 AM MT, the browser's own word of who began it, `other`, with no script named; the kit's
    // pictures are of the kind `fetch`, begun by the game's script).
    const askedOf = new Map();
    const browserAsked = new Map();
    context.on('request', (request) => { const path = decodeURIComponent(new URL(request.url()).pathname).replace(/^\//, ''); const into = request.resourceType() === BROWSERS_KIND ? browserAsked : askedOf; into.set(path, (into.get(path) ?? 0) + 1); });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    const m = await page.evaluate(async (steps) => {
      try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      const snap = () => ({ ...window.__pictureMemory, held: { ...window.__pictureMemory.held }, gone: undefined });
      const title = snap();
      g.pressControl('menu.title.ride');
      if (g.state() === null) return { fault: 'Ride started no run.' };
      for (let i = 0; i < 3; i++) { g.advance(steps); await g.draw(); }
      const canvas = document.getElementById('stage');
      const run = snap();
      const screen = g.screen().id;
      const level = g.replay()?.start?.level ?? null;
      // The run is left (the contract's own call; no run stands after it) and the page draws: the land is left.
      g.openScreen('title', 'first_ride');
      await g.draw(); await g.draw();
      const left = { ...snap(), runStands: g.state() !== null };
      // And ridden again: the land is entered again.
      g.pressControl('menu.title.ride');
      const rides = g.state() !== null;
      if (rides) for (let i = 0; i < 3; i++) { g.advance(steps); await g.draw(); }
      const again = { ...snap(), runStands: rides };
      return { title, run, left, again, level, canvas: { width: canvas.width, height: canvas.height }, screen, family: (() => { try { return g.layout().family; } catch { return null; } })() };
    }, STEPS);
    if (m.fault || faults.length) { say(false, `${name}: ${m.fault ?? faults.join(' | ').slice(0, 300)}`); await context.close(); continue; }
    measures.push({ window: name, ...m });
    // The driven drive lays the window by its name, whatever the browser's window is: that it lays the window's
    // own family is said (row O2087; tests/doorways/window-opened.mjs has the measure).
    { const line = familyLine(name, m.family); say(line.ok, line.text); }
    say(m.run.peakBytes > 0 && m.run.made > 0, `${name}: the count sees the page's pictures (${m.run.made} made, ${m.run.released} released, ${m.run.textures} textures and ${m.run.buffers} render buffers held on ${m.screen})`);
    say(m.run.peakBytes < plan.dangerBytes, `${name}: the peak is ${mb(m.run.peakBytes)} MB (${mb(m.title.peakBytes)} MB on the Title), under the danger line of ${plan.dangerMb} MB; the canvas itself, ${m.canvas.width} by ${m.canvas.height}, is not in the count`);
    say(m.run.largestSide <= plan.sideMax, `${name}: the widest texture is ${m.run.largestSide} px a side, of ${plan.sideMax} px at most`);
    // Loaded per land and released: the ledger's group of the level's land (its code opens the level's id) is
    // loaded with the run, given back when the run is left, and loaded again, never twice, by the next ride.
    const landWhole = rows.filter((r) => r.group !== BASE && m.level !== null && m.level.toLowerCase().startsWith(r.group.toLowerCase()));
    // BY THE LEVEL (tests/doorways/level-held.mjs; the lead's yes of Dec 5, 2026, 6:08 AM MT): where the land's
    // pack names groups and the tree holds the table of what a level loads, the land's files of this ride are
    // the base and the groups the table names for its level, and the land's other sheets are held by no run.
    // In a tree without them a level loads its land whole and every line reads as it did.
    let loads;
    try { loads = levelFiles({ land: landWhole, level: m.level, levels: LEVELS_TABLE, groupOf: sheetGroup }); } catch (e) { say(false, `${name}: ${String(e.message ?? e)}`); await context.close(); continue; }
    const land = loads.files;
    const landBytes = land.reduce((n, r) => n + r.bytes, 0);
    const of = loads.whole
      ? `the ledger's group ${land[0]?.group ?? 'none'} of level ${m.level}: ${land.length} files, ${mb(landBytes)} MB`
      : `of the ledger's group ${landWhole[0]?.group ?? 'none'} what level ${m.level} loads, the base and its ${loads.groups.length} groups (${LEVELS}): ${land.length} of ${landWhole.length} files, ${mb(landBytes)} MB of ${mb(landWhole.reduce((n, r) => n + r.bytes, 0))}`;
    if (!loads.whole) {
      say(loads.tableBytes === landBytes, `${name}: the files level ${m.level} loads weigh in the ledger what ${LEVELS} says (${landBytes} bytes; the table says ${loads.tableBytes})`);
      const others = [m.run, m.again].map((snap) => heldOfFiles(snap, loads.rest, rows));
      say(others.every((o) => o.told === loads.rest.length && o.textures === 0), `${name}: of the land's sheets that are not the level's (${loads.rest.length} files, ${mb(loads.rest.reduce((n, r) => n + r.bytes, 0))} MB) none is held in the run or in the next (${others[0].textures} and ${others[1].textures} textures held of their own ${others[0].told} sizes)`);
    }
    say(land.length > 0 && m.run.liveBytes - m.title.liveBytes >= landBytes, `${name}: the land's sheets are loaded with the run (${mb(m.title.liveBytes)} MB held on the Title, ${mb(m.run.liveBytes)} MB in the run; ${of})`);
    // The land is judged by ITS OWN FILES (tests/doorways/land-held.mjs): the textures held in the sizes that are
    // the land's sheets' and no other picture's, each at its file's bytes. The page's whole held bytes do not
    // tell it: the page makes textures of its own (the words) and lets them go in its own time (the third
    // screens' agent's loader, Dec 4, 2026: the screen shown after the ride makes its lettering anew).
    const [inRun, whenLeft, inNext] = [m.run, m.left, m.again].map((snap) => heldOfFiles(snap, land, rows));
    const whole = land.length > 0 && inRun.told === land.length;
    const freed = inRun.bytes - whenLeft.bytes;
    say(whole && m.left.runStands === false && inRun.textures === land.length && whenLeft.textures === 0 && freed === landBytes && m.left.released - m.run.released >= land.length, `${name}: the land's sheets are released when the run is left (${m.left.released - m.run.released} textures given back; of the land's own ${inRun.told} sizes ${inRun.textures} textures held in the run and ${whenLeft.textures} after, ${mb(freed)} MB${freed === landBytes ? ', the group to the byte' : ''}; ${mb(m.left.liveBytes)} MB held after, of files and of the page's own)`);
    say(whole && m.again.runStands === true && inNext.textures === land.length && inNext.bytes === landBytes && m.again.liveBytes <= m.run.liveBytes && m.again.peakBytes < plan.dangerBytes, `${name}: the next ride loads the land again and holds no second copy (${inNext.textures} textures of the land's own sizes, ${mb(inNext.bytes)} MB; ${mb(m.again.liveBytes)} MB held in all, ${mb(m.run.liveBytes)} MB in the first ride; the peak of the whole ${mb(m.again.peakBytes)} MB)`);
    // The menus' hold, by the page's own count, on a page of its own (the lines above stay as they were). The
    // page shows only what a screen asks, so the menus are made to stand: every moment that has a layout
    // (window.game.moments(), no list typed here) is shown, each screen's first moment first and then every
    // moment, in EVERY window (the lead's ruling of Dec 10, 2026, 2:48 PM MT: "every moment is shown in each of
    // the four windows and not in the first alone"; until then the first window alone showed them all). After
    // each moment the page's count is read: THE MENUS' PLAYED ROW is the most held through that showing, and the
    // rows of the menus it made a picture of (tests/doorways/menus-shown.mjs). Then the run is ridden: no
    // texture of the menus' own sizes is held in it. Then the run is left and the screens are shown again: the
    // menus' pictures are held again.
    if (menusOwn.length > 0) {
      const second = await context.newPage();
      const faults2 = [];
      second.on('pageerror', (e) => faults2.push(String(e.message)));
      await second.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      const w = await second.evaluate(async ({ steps, laidDoor, freeingDoor, own, overScreens, overSizes, slowMs, shortMs, patienceMs, restMs, settleMs }) => {
        try { await window.showcase.ready; } catch (e) { return { fault: String(e.message ?? e) }; }
        const g = window.game;
        const snap = () => ({ ...window.__pictureMemory, held: { ...window.__pictureMemory.held }, gone: undefined });
        // The page's count after each moment drawn, in order: what the menus' played row is read from.
        const counts = [];
        const show = async (every, rest = 0) => {
          const seen = new Set();
          let shown = 0;
          for (const name of g.moments()) {
            const cut = name.indexOf('/');
            const id = name.slice(0, cut);
            if (!every && seen.has(id)) continue;
            seen.add(id);
            g.openScreen(id, name.slice(cut + 1));
            await g.draw();
            counts.push({ at: name, peakBytes: window.__pictureMemory.peakBytes, liveBytes: window.__pictureMemory.liveBytes });
            shown += 1;
            if (rest > 0) await new Promise((done) => setTimeout(done, rest));
          }
          return shown;
        };
        try {
          const count = (held) => own.reduce((n, size) => n + (held[size] ?? 0), 0);
          // THE LIBRARY FREES NOTHING THROUGH THIS SHOWING (the lead's ruling of Dec 10, 2026, 5:43 PM MT): its
          // own switch is turned off before the first moment and given back after the last, with one look of
          // its own, so the page goes on as it did (tests/doorways/menus-shown.mjs, FREEING_SCRIPT). A machine
          // made slower (--slow) rests after every moment here too: its reading is held to the row to the byte.
          const freeing = window[freeingDoor];
          const stopped = freeing ? freeing.stop() : null;
          g.openScreen('title', 'first_ride');
          await g.draw();
          // Each screen's first moment first: what the same showing must hold again after the run.
          let shown = await show(false, slowMs);
          const first = snap();
          shown = await show(true, slowMs);
          const stand = snap();
          // The menus' played row: the counts through this showing and the layings by file, as they are now.
          const through = counts.slice();
          const ended = freeing ? freeing.told() : null;
          if (freeing) freeing.go();
          const laid = { ...(window[laidDoor] ?? null) };
          const told = window[laidDoor] !== undefined;
          // L2: every moment of the screens over a ride, shown now: their pictures are drawn in this showing.
          const overFrom = performance.now();
          let overShown = 0;
          for (const name of g.moments()) {
            const cut = name.indexOf('/');
            if (!overScreens.includes(name.slice(0, cut))) continue;
            g.openScreen(name.slice(0, cut), name.slice(cut + 1));
            await g.draw();
            overShown += 1;
            if (slowMs > 0) await new Promise((done) => setTimeout(done, slowMs));
          }
          const overStand = snap();
          // THE SHORT SHOWING (the lead's ruling of Dec 5, 2026, 2:16 AM MT: "the second short showing before
          // the ride closing itself at a quarter of the idle time"): the same moments again, each screen's first
          // moment first, as the menus' showing has them, then the others, until its own clock has passed
          // `shortMs` (one moment is always shown). What it draws was bound within that time before the ride,
          // on any machine: the pictures of those moments are told the kit's however slowly the whole was drawn.
          const shortFrom = performance.now();
          let shortShown = 0;
          {
            const firsts = [], others = [], seen = new Set();
            for (const name of g.moments()) {
              const id = name.slice(0, name.indexOf('/'));
              if (!overScreens.includes(id)) continue;
              (seen.has(id) ? others : firsts).push(name);
              seen.add(id);
            }
            for (const name of [...firsts, ...others]) {
              if (shortShown > 0 && performance.now() - shortFrom >= shortMs) break;
              const cut = name.indexOf('/');
              g.openScreen(name.slice(0, cut), name.slice(cut + 1));
              await g.draw();
              shortShown += 1;
              if (slowMs > 0) await new Promise((done) => setTimeout(done, slowMs));
            }
          }
          const shortTookMs = Math.round(performance.now() - shortFrom);
          const shortStand = snap();
          // Each picture's own clock: what is given back from here to the wait's end, by its age (`gone`).
          window.__pictureMemory.gone = {};
          g.openScreen('title', 'first_ride');
          await g.draw();
          g.pressControl('menu.title.ride');
          if (g.state() === null) return { fault: 'Ride started no run after the menus were shown.' };
          for (let i = 0; i < 3; i++) { g.advance(steps); await g.draw(); }
          // A wait of the check. `ask` tells how far the page is from the condition (0: it holds). It is asked,
          // and asked again after a rest, until it holds. The wait gives up only on an asking that was begun
          // after the far limit had passed on the page's clock and came no nearer than the asking before it:
          // however long an asking takes and however slowly the pictures come, a machine that is still coming
          // nearer is waited for. A wait given up spends the patience of the waits after it.
          let patience = patienceMs;
          const until = async (ask) => {
            const from = performance.now();
            let before = Infinity;
            for (let asked = 1; ; asked++) {
              const late = performance.now() - from >= patience;
              const far = await ask();
              const ms = Math.round(performance.now() - from);
              if (far === 0) return { met: true, asked, ms };
              if (late && far >= before) { patience = 0; return { met: false, asked, ms }; }
              before = far;
              await new Promise((done) => setTimeout(done, restMs));
            }
          };
          // The kit gives the menus' pictures back in its own time once the ride has begun: the ride stands
          // (no step more) and is drawn until none of them is held. The peak below is the page's own since its
          // beginning, so whatever was held beside the land meanwhile is counted in it.
          const rideFrom = performance.now();
          const atOnce = snap();
          let run = atOnce;
          const releasedWait = await until(async () => { await g.draw(); run = snap(); return count(run.held); });
          const overGoneMs = Math.round(performance.now() - overFrom);
          const overGone = Object.fromEntries(Object.entries(window.__pictureMemory.gone ?? {}).filter(([size]) => overSizes.includes(size)).map(([size, list]) => [size, list.map((one) => [...one])]));
          // The two numbers of a window: the ride stands and is drawn for the library's idle time and one of its
          // intervals more; the least that is held at any count of that time, and when the held bytes first fell
          // under the ride's first count, timed from that count (the wait above may have seen it already).
          const settleFrom = performance.now();
          let settled = run, fellMs = run.liveBytes < atOnce.liveBytes ? Math.round(settleFrom - rideFrom) : null;
          while (performance.now() - settleFrom < settleMs) {
            await new Promise((done) => setTimeout(done, restMs));
            await g.draw();
            const now = snap();
            if (now.liveBytes < settled.liveBytes) settled = now;
            if (fellMs === null && now.liveBytes < atOnce.liveBytes) fellMs = Math.round(performance.now() - rideFrom);
          }
          const settledMs = Math.round(performance.now() - settleFrom);
          g.openScreen('title', 'first_ride');
          await g.draw(); await g.draw();
          // The kit loads the menus' pictures again in its own time once the ride is left (a part asked
          // meanwhile is its stand-in): the screens are shown, and shown again after a rest, until the first
          // showing's pictures stand.
          let shownAgain = 0, again = snap(), againFrom = performance.now();
          const againWait = await until(async () => { againFrom = performance.now(); shownAgain = await show(false); again = snap(); return Math.max(0, count(first.held) - count(again.held)); });
          return { shown, first, stand, through, stopped, ended, laid, told, overShown, overStand, overGoneMs, shortShown, shortTookMs, shortStand, overGone, atOnce, run, releasedWait, settled, settledMs, fellMs, shownAgain, again, againWait, againFrom };
        } catch (e) { return { fault: String(e.message ?? e) }; }
      }, { steps: STEPS, laidDoor: LAID_DOOR, freeingDoor: FREEING_DOOR, own: [...menusOwn, ...overOwn], overScreens: OVER_SCREENS, overSizes: overOwn, slowMs: SLOW_MS, shortMs: shortShowing(IDLE.idleMs), patienceMs: patienceLeft, restMs: REST_MS, settleMs: IDLE.idleMs + IDLE.everyMs });
      if (w.fault || faults2.length) say(false, `${name}: the menus shown: ${w.fault ?? faults2.join(' | ').slice(0, 300)}`);
      else {
        measures[measures.length - 1].menus = w;
        const given = (wait) => (wait.met ? '' : `: given up, the check's patience (${patienceLeft} ms) ended`);
        say(ofMenus(w.stand.held) > 0, `${name}: the menus' pictures are held while the menus stand (${w.shown} moments shown; ${ofMenus(w.stand.held)} textures of the menus' own sizes held, ${mb(w.stand.liveBytes)} MB held in all)`);
        say(ofMenus(w.run.held) === 0, `${name}: the menus' pictures are released when the land is loaded (${ofMenus(w.run.held)} textures of the menus' own sizes held in the run; ${mb(w.run.liveBytes)} MB held in the run; ${ofMenus(w.atOnce.held)} held at the first count, the ride drawn ${w.releasedWait.asked} time${w.releasedWait.asked === 1 ? '' : 's'} more in ${w.releasedWait.ms} ms${given(w.releasedWait)})`);
        say(w.run.peakBytes < plan.dangerBytes, `${name}: the peak with the menus shown and the land then loaded is ${mb(w.run.peakBytes)} MB, under the danger line of ${plan.dangerMb} MB`);
        say(ofMenus(w.first.held) > 0 && ofMenus(w.again.held) >= ofMenus(w.first.held), `${name}: the menus' pictures are loaded again when the menus stand again (${w.shownAgain} moments shown after the run, ${w.againWait.asked} time${w.againWait.asked === 1 ? '' : 's'} in ${w.againWait.ms} ms${given(w.againWait)}; ${ofMenus(w.again.held)} textures of the menus' own sizes held, ${ofMenus(w.first.held)} by the same showing before the run)`);
        if (overOwn.length > 0) {
          say(ofOver(w.overStand.held) > 0, `${name}: the pictures marked ${OVER} are held while the screens over a ride stand (${w.overShown} moments shown; ${ofOver(w.overStand.held)} textures of their own sizes held)`);
          // EACH PICTURE BY ITS OWN CLOCK (tests/doorways/over-let-go.mjs): red if any is held, red if none can be told.
          const told = overLetGo({ own: overOwn, stood: w.shortStand.held, first: w.atOnce.held, end: w.run.held, gone: w.overGone, idleMs: IDLE.idleMs });
          measures[measures.length - 1].over = { ...told, showingMs: w.overGoneMs, shortShown: w.shortShown, shortTookMs: w.shortTookMs };
          say(told.ok, `${name}: the pictures marked ${OVER} are let go by the kit when the ride begins (${told.end} textures of their own sizes held when the wait ended, ${told.first} at the ride's first count, ${told.stood} when the screens stood before it; ${told.told} of the ${told.stood} were given back younger than ${told.youngMs} ms since the page last bound them, and the canvas library frees none before ${IDLE.idleMs} ms from its last draw: those are the kit's${told.untold > 0 ? `; ${told.untold} were given back older, and this run cannot tell the kit's letting go of them from the library's` : ''}${told.told === 0 && told.end === 0 ? '; none could be told: run it again alone before it is called a fault' : ''}; the showing and the wait took ${w.overGoneMs} ms, the short showing before the ride ${w.shortShown} of the ${w.overShown} moments in ${w.shortTookMs} ms${SLOW_MS > 0 ? `, each moment made slow by ${SLOW_MS} ms` : ''}${given(w.releasedWait)})`);
          if (told.ok && !told.seen) lastNotes.push(`${name}: ${told.told} of the ${told.stood} pictures marked ${OVER} could be told the kit's, under 1 of ${SEEN_SHARE}: this machine drew the showing slowly (${w.overGoneMs} ms of the library's ${IDLE.idleMs}); a run alone or a faster machine tells more`);
          say(ofOver(w.first.held) > 0 && ofOver(w.again.held) >= ofOver(w.first.held), `${name}: the pictures marked ${OVER} are loaded again when the screens stand again (${ofOver(w.again.held)} textures of their own sizes held, ${ofOver(w.first.held)} by the same showing before the run${given(w.againWait)})`);
        }
        // The ledger tells the truth on the played page: neither page of this window ever held more.
        const played = Math.max(m.again.peakBytes, w.again.peakBytes);
        say(played <= cardPeak, `${name}: the page never holds more than the ledger's peak says (${mb(played)} MB at the most, with the menus shown and the land then loaded; the ledger's peak ${mb(written.peakBytes)} MB, of which ${mb(written.keptBytes)} MB kept bytes are no textures: ${mb(cardPeak)} MB)`);
        // The two numbers of a window: held at the ride's start (the kit's letting go alone) and after the library's idle time.
        say(w.atOnce.liveBytes < plan.dangerBytes && w.settled.liveBytes <= w.atOnce.liveBytes, `${name}: a ride begun after the screens were shown holds ${mb(w.atOnce.liveBytes)} MB at its start (the page's peak until then ${mb(w.atOnce.peakBytes)} MB) and ${mb(w.settled.liveBytes)} MB at the lowest, reached once, in ${w.settledMs} ms more of the ride drawn and not stepped, each under the danger line of ${plan.dangerMb} MB (the canvas library frees the card's copy of what it has not drawn for ${IDLE.idleMs} ms, looked for every ${IDLE.everyMs} ms, both read from it by name; the held bytes ${w.fellMs === null ? 'never fell under the first count' : `first stood under the first count ${w.fellMs} ms after it`})`);
        const fromTitle = madeByThePage(m.run, rows);
        // The ledger's row: the most the page makes itself while the menus stand, and in the ride after them.
        const most = (...snaps) => Math.max(...snaps.map((snap) => madeByThePage(snap, rows).bytes));
        made.push({ window: name, shown: most(w.first, w.stand, w.again), ride: most(w.atOnce, w.run, w.settled), fromTitle });
        // THE MENUS' PLAYED ROW (the lead's rulings of Dec 10, 2026, 2:39 PM and 2:48 PM MT): the most the page
        // held in all through the showing of every moment, and of this window's rows of the menus those the
        // showing made a picture of (asked of the site by this window's pages AND a texture of its own picture
        // laid on the card; a fetch alone does not pass). The rows never made are printed by name with their
        // bytes in each run: their bytes count against the tripwire as if held (THE BOUND, `menusJudged`).
        const still = freeingStopped({ stopped: w.stopped, ended: w.ended });
        say(still.ok, `${name}: the canvas library freed nothing through the showing: its own switch stood off on ${w.stopped?.renderers ?? 0} renderer${w.stopped?.renderers === 1 ? '' : 's'} from before the first moment to after the last, so what the page held at each moment is the most it can hold there, on any machine${still.ok ? '' : `: ${still.why}; the menus' played row is not measured`}`);
        if (!w.told) say(false, `${name}: the page tells no layings by file: the menus' played row is not measured`);
        else if (still.ok) {
          const mine = menusOfWindow(written.rows, m.family, written.families);
          const told = menusMade({ rows: mine, asked: askedOf.keys(), laid: w.laid });
          const top = mostHeld(w.through);
          menusShown.push({ window: name, family: m.family, [MENUS_STATE]: top.held, at: top.at, moments: top.moments, made: told.made, never: told.never });
          measures[measures.length - 1].menusShown = { ...top, files: mine.length, made: told.made.length, never: told.never };
          const neverBytes = told.never.reduce((n, r) => n + r.bytes, 0);
          say(top.moments >= w.shown && told.made.length > 0, `${name}: every moment of every screen is shown (${w.shown} moments; ${top.moments} counts read with each screen's first moment shown before them) and the page holds ${mb(top.held)} MB in all at the most, at ${top.at} (${top.held} bytes; ${mb(w.stand.liveBytes)} MB when the last was drawn; the library freeing nothing meanwhile); of this window's ${mine.length} rows of the ${MENUS} the showing made a picture of ${told.made.length} and never of ${told.never.length}, ${mb(neverBytes)} MB (${neverBytes} bytes), which count against the tripwire as if held`);
          for (const r of told.never) console.log(`picture-memory: NEVER MADE  ${name}\t${r.file}\t${r.bytes}\t${r.why}`);
        }
        if (!w.releasedWait.met || !w.againWait.met) patienceLeft = 0;
        // THE PLAYED ROW: the heavy ride, on this page, right after the screens were shown again.
        const heavyFrom = Date.now();
        const h = await second.evaluate(heavyRide, { steps: STEPS, live: LIVE, level: m.level, far: FAR_HANDS, stop: STOP_SECONDS, from: w.againFrom, rest: SLOW_MS, oldMs: youngUnder(IDLE.idleMs), ...DOORS });
        const tookMs = Date.now() - heavyFrom;
        let b = null;
        if (h.counts.length > 0) { try { b = besideTheLand(h.counts, land, rows, LIVE); } catch (e) { h.fault ??= String(e.message ?? e); } }
        const stood = !h.fault && faults2.length === 0 && b !== null && b.lacking.length === 0;
        say(stood, `${name}: the heavy ride stood on each of its moments (${HEAVY.join(', ')}): ${h.counts.length} counts in ${h.stepped} steps of ${m.level}, the knight kept alive until his fall by the check's own hand${h.tabs ? `, ${h.tabs.length} groups of the Settings shown over Pause` : ''}${h.end ? `, ended on ${h.end}` : ''}; the ride took ${tookMs} ms of this check${b && b.lacking.length ? `; never stood on ${b.lacking.join(', ')}` : ''}${h.fault ? `: ${h.fault}` : ''}${faults2.length ? `: ${faults2.join(' | ').slice(0, 300)}` : ''}`);
        if (b !== null) {
          const most = Math.max(...h.counts.map((c) => c.liveBytes));
          const trips = name === TRIPWIRE.window;
          const kinds = Object.entries(b.kinds).map(([kind, of]) => `${kind} ${mb(of.beside)}`).join(', ');
          const buffer = m.canvas.width * m.canvas.height * CHANNELS.length;
          say(most < plan.dangerBytes && most <= cardPeak && (!trips || most < TRIPWIRE.bytes), `${name}: beside its land a ride holds ${mb(b.highest.beside)} MB at the highest count of its heavy moments, on ${b.highest.at} (${mb(b.highest.held)} MB held in all, ${mb(b.highest.land)} MB of them the land's own sheets; by moment, in MB: ${kinds}); the most held in all, ${mb(most)} MB, stands under the danger line of ${plan.dangerMb} MB${trips ? `, under the tripwire of ${TRIPWIRE.mb} MB, which judges this window,` : ''} and within the ledger's peak of ${mb(cardPeak)} MB on the card; NOT COUNTED: the canvas's own buffers, the browser's, ${m.canvas.width} by ${m.canvas.height} px, ${mb(buffer)} MB a buffer`);
          // The highest, not a lucky low: the ride ended before the library could free a picture of the showing before it.
          const within = h.ms < IDLE.idleMs;
          // HOW LOW THE COUNT CAN READ (the lead's ruling of Dec 5, 2026, 2:16 AM MT: "say whether the played row
          // can be lower by it and by how much at the most; a tripwire that reads low on a slow machine is the
          // dangerous side"): each count carries the textures given back under the ride, since its first count,
          // that were not young (tests/doorways/over-let-go.mjs): the library's freeing is among them and
          // nothing of it is outside them. A machine that frees none of them holds at most so much more at that
          // count; the highest of those sums is the most the row could be.
          const olds = h.counts.map((c) => c.old ?? { textures: 0, bytes: 0 });
          const atMost = Math.max(...h.counts.map((c, i) => c.liveBytes - heldOfFiles(c, land, rows).bytes + olds[i].bytes));
          const mostAtMost = Math.max(...h.counts.map((c, i) => c.liveBytes + olds[i].bytes));
          const lowBy = atMost - b.highest.beside;
          const last = olds[olds.length - 1];
          const low = `; under the ride ${last.textures} textures, ${last.bytes} bytes, were given back older than ${youngUnder(IDLE.idleMs)} ms since the page last bound them (the library's freeing is among them): the highest count beside the land could read low by ${lowBy} bytes at the most (${mb(atMost)} MB at the most; held in all ${mb(mostAtMost)} MB at the most)${SLOW_MS > 0 ? `; each count made slow by ${SLOW_MS} ms` : ''}`;
          if (lowBy >= PAGE_GRAIN_BYTES) lastNotes.push(`${name}: the heavy ride's highest count beside the land could read low by ${mb(lowBy)} MB at the most (${lowBy} bytes; the ride ended ${h.ms} ms after the showing before it began)${trips && mostAtMost >= TRIPWIRE.bytes && most < TRIPWIRE.bytes ? `: THE TRIPWIRE of ${mb(TRIPWIRE.bytes)} MB could read low here: ${mb(most)} MB held in all, ${mb(mostAtMost)} MB at the most` : ''}`);
          const took = `${name}: the heavy ride ended ${h.ms} ms after the showing before it began; the canvas library frees no picture before ${IDLE.idleMs} ms from its last draw${low}`;
          // THE COUNT IS THE HIGHEST where the ride ended within the library's idle time, and also, on any
          // machine, where no count with what was given back old under the ride put back stands over it (PICK, the lead's ruling of
          // Dec 5, 2026, 2:16 AM MT, condition 2: the bytes are counted, not feared by the clock).
          const highest = within || lowBy === 0;
          if (highest || WRITE) say(highest, highest ? `${took}: ${within ? 'none of that showing was freed under the ride' : 'the ride outlasted the idle time, and nothing given back old under it could have raised a count over the highest'}, and the count is the highest` : `${took}: pictures of that showing may have been freed under the ride, the count is no highest and is not written (run the check again, alone)`);
          else console.log(`picture-memory: NOTE  ${took}: pictures of that showing may have been freed under the ride, and this count may be lower than the highest by so much; only more than the row says is a fault`);
          // THE TRIPWIRE CANNOT READ LOW (the same ruling: "a tripwire that reads low on a slow machine is the
          // dangerous side"): its window is judged again on the most the ride could have held in all, the count
          // with every byte given back old under the ride put back.
          if (trips) say(mostAtMost < TRIPWIRE.bytes, `${name}: the most the heavy ride could have held in all on a machine that frees nothing under it, ${mb(mostAtMost)} MB (${mostAtMost} bytes: the highest count of ${most} bytes with what was given back old under the ride put back), stands under the tripwire of ${TRIPWIRE.mb} MB`);
          if (stood) heavy.push({ window: name, [PLAYED_STATE]: b.highest.beside, at: b.highest.at, canvas: { width: m.canvas.width, height: m.canvas.height }, within: highest });
          measures[measures.length - 1].heavy = { stepped: h.stepped, ms: h.ms, tookMs, tabs: h.tabs ?? null, end: h.end ?? null, fault: h.fault ?? null, counts: h.counts.length, most, old: last, atMost, mostAtMost, lowBy, ...b };
        } else measures[measures.length - 1].heavy = { stepped: h.stepped ?? null, ms: h.ms ?? null, tookMs, fault: h.fault ?? null, counts: h.counts.length };
      }
    }
    // THE BROWSER'S OWN PICTURES (the lead's ruling of Dec 5, 2026, 1:53 AM MT: the icons the page's head and
    // its manifest name leave the base's count if "none of the six is sent to the card in the menus or in a
    // ride, in the four windows"): a picture reaches the card only from bytes a page asked for, so one that
    // no page of this window asked for, through every screen shown, the ride and the heavy ride, is on no card.
    {
      const own = browsersOwn().map((o) => ({ ...o, hold: holds.get(o.file) ?? null, asked: askedOf.get(o.file) ?? 0, browser: browserAsked.get(o.file) ?? 0 }));
      const held = own.filter((o) => o.hold !== null);
      const free = own.filter((o) => o.hold === null);
      const sent = free.filter((o) => o.asked > 0);
      const pictures = [...askedOf.keys()].filter((path) => rows.some((r) => r.file === path)).length;
      say(sent.length === 0, `${name}: the browser's own pictures that no pack holds are never asked for by the page (${free.length} files named by the page's head or its manifest and by no pack's ${HOLD_FIELD}: ${free.map((o) => `${o.file} ${o.asked}`).join(', ') || 'none'}, each with the times a page of this window asked for it through the menus, the screens over a ride, the rides and the heavy ride; the browser asked for itself, as a page loaded: ${free.filter((o) => o.browser > 0).map((o) => `${o.file} ${o.browser}`).join(', ') || 'none'}; ${held.length} named there and held by a pack: ${held.map((o) => `${o.file} (${o.hold}) ${o.asked}`).join(', ') || 'none'}; the pages asked for ${pictures} of the ledger's ${rows.length} picture files in all)${sent.length ? `: SENT: ${sent.map((o) => o.file).join(', ')}` : ''}`);
      measures[measures.length - 1].browsersOwn = own;
    }
    // THE LEDGER'S ROW OF A LAND IS ITS HEAVIEST LEVEL (the lead's ruling of Dec 5, 2026, 8:40 AM MT; the rule at
    // the head of src/app/doorways/picture-memory.mjs). Held here, each on a page of its own: (1) in every
    // window the level the ledger counts is ridden and holds of its land the table's bytes, no sheet more;
    // (2) in the tripwire's window ONE change of level is ridden by the game's own road, a stored ride's own
    // Victory and its Next press, and again by Retry: through it the land's own sheets never weigh more than
    // the heavier of the two levels', at any picture and at every texture made between two (the ride weighs
    // them at every change of the page's count: tests/doorways/level-change.mjs, `watch`; judged by
    // tests/doorways/level-held.mjs, `changeFaults`). MOVED on the trial of T64 (Dec 10, 2026): until then the
    // page's whole peak was held against the most held beside the land at a picture with the heavier list, an
    // inference that took a Victory's own lettering, made before the ride's was given back inside one picture,
    // for a second list. What the whole peak holds over the pictures is told in the same line and judges
    // nothing there; the peak itself is judged, as before, by the line after it (the card's peak and the
    // tripwire); (3) in the tripwire's window a lord's Victory is ridden too, on a ride the check makes
    // (`lordRideOf`): it offers no Next; by Retry the same list is loaded again and is never held twice, by
    // Continue the land is left and let go (`leaveFaults`). In a tree without the table nothing of this is
    // ridden and the land is counted whole.
    const counted = (written.levels ?? []).find((l) => l.land === landWhole[0]?.group) ?? null;
    if (counted !== null) {
      const fresh = async (ride, ask, what) => {
        const one = await context.newPage();
        const errors = [];
        // The files this very page asks for, as the ledger's rows name them (tests/doorways/land-held.mjs, `asked`).
        const asked = [];
        one.on('pageerror', (e) => errors.push(String(e.message)));
        one.on('request', (q) => { try { asked.push(decodeURIComponent(new URL(q.url()).pathname).replace(/^\//, '')); } catch { /* no address of a file */ } });
        try {
          await one.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
          const got = { ...(await within(one.evaluate(ride, ask), what)), asked };
          return errors.length > 0 ? { ...got, fault: got.fault ?? errors.join(' | ').slice(0, 300) } : got;
        } catch (e) { return { fault: String(e.message ?? e) }; } finally { await one.close(); }
      };
      const ofLand = (snap) => heldOfFiles(snap, landWhole, rows);
      // The land's own sheets at EVERY texture made through a change (the trial of T64, Dec 10, 2026): the sizes
      // `ofLand` counts, handed to the ride of the change, which weighs them at every change of the page's count.
      const watch = Object.fromEntries(toldSizes(landWhole, rows));
      const landRead = (c) => ({ landPeakBytes: c.landPeakBytes, landLeastBytes: c.landLeastBytes, landPeakAt: c.landPeakAt });
      const landSaid = (c) => `the land's own sheets at every texture made: at the most ${mb(c.landPeakBytes ?? Number.NaN)} MB, ${c.landPeakBytes} bytes, after ${c.landPeakAt}, at the least ${mb(c.landLeastBytes ?? Number.NaN)} MB`;
      // (1) The level the ledger counts.
      const r = await fresh(levelRide, { level: counted.level, steps: STEPS, seconds: SECONDS_AFTER, title: CHANGE.title, titleState: CHANGE.titleState }, `${name}: the ride of ${counted.level}`);
      if (r.fault) say(false, `${name}: the land's heaviest level ${counted.level} was not ridden: ${r.fault}`);
      else {
        let its = null;
        try { its = levelFiles({ land: landWhole, level: counted.level, levels: LEVELS_TABLE, groupOf: sheetGroup }); } catch (e) { say(false, `${name}: ${String(e.message ?? e)}`); }
        if (its !== null) {
          // A sheet of the list in the very size of a sheet of the land that is not of the list is told by the
          // files the page asked for (Dec 6, 2026: la1-15.webp of LA1.10's list and la1-7.webp are both 512x508).
          const [mine, all] = [heldOfFiles(r, its.files, rows, r.asked), ofLand(r)];
          const told = mine.told === its.files.length && all.told === landWhole.length;
          const fetched = new Set(r.asked);
          const [notAsked, beyond] = [its.files.filter((f) => !fetched.has(f.file)).map((f) => f.file), its.rest.filter((f) => fetched.has(f.file)).map((f) => f.file)];
          say(told && r.level === counted.level && mine.textures === its.files.length && mine.bytes === counted.bytes && all.bytes === counted.bytes, `${name}: the level the ledger counts of ${counted.land}, its heaviest by ${LEVELS} (${counted.level}), holds of its land what the ledger counts and no sheet more (${mine.textures} textures of its ${its.files.length} files, ${mine.bytes} bytes; of the land's ${landWhole.length} files ${all.bytes} bytes held; the ledger counts ${counted.bytes} bytes, ${mb(counted.bytes)} MB of the land's ${mb(counted.whole)} MB; the run names ${r.level} on ${r.screen}${told ? '' : `; the count tells ${mine.told} of the list's ${its.files.length} files and ${all.told} of the land's ${landWhole.length}`}${notAsked.length > 0 ? `; of its list the page did not ask for ${notAsked.join(', ')}` : ''}${beyond.length > 0 ? `; beyond its list the page asked for ${beyond.join(', ')}` : ''})`);
          say(r.peakBytes <= cardPeak && r.peakBytes < plan.dangerBytes, `${name}: the ride of ${counted.level} holds ${mb(r.liveBytes)} MB in all and ${mb(r.peakBytes)} MB at its peak, no more than the ledger's peak says (${mb(written.peakBytes)} MB, of which ${mb(written.keptBytes)} MB are kept files and no textures)`);
          measures[measures.length - 1].heaviest = { level: counted.level, bytes: counted.bytes, liveBytes: r.liveBytes, peakBytes: r.peakBytes, land: all.bytes, screen: r.screen };
        }
      }
      // (2) The change of level, by the game's own road.
      if (name === TRIPWIRE.window) {
        if (WON === null) say(false, `${name}: no stored ride of ${STORED}/ ends in ${CHANGE.won}: the change of level was not ridden`);
        else for (const [word, press] of [['Next', CHANGE.next], ['Retry', CHANGE.retry]]) {
          const c = await fresh(changeRide, { file: WON.file, back: STEPS * SECONDS_AFTER, press, rideOut: CHANGE.rideOut, steps: STEPS, seconds: SECONDS_AFTER, draws: DRAWS, watch }, `${name}: the change of level by ${word}`);
          if (c.fault || c.from === null || c.to === null) { say(false, `${name}: the change of level by ${word} (${WON.name}) was not ridden: ${c.fault ?? 'no ride on one side of it'}`); continue; }
          const side = (snap) => ({ level: snap.level ?? 'no level', heldBytes: snap.liveBytes, landBytes: ofLand(snap).bytes });
          const [from, to] = [side(c.from), side(c.to)];
          const samples = c.samples.map((x) => ({ at: `${x.at} (${x.screen})`, heldBytes: x.liveBytes, landBytes: ofLand(x).bytes }));
          const faults = changeFaults({ from, to, samples, peakBytes: c.peakBytes, grainBytes: PAGE_GRAIN_BYTES, ...landRead(c) });
          // The figures of the clause, and the told one: what the peak holds over the most a picture shows (no judge).
          const told = changeTold({ from, to, samples, peakBytes: c.peakBytes });
          const most = samples.reduce((a, b) => (b.heldBytes > a.heldBytes ? b : a));
          const least = samples.reduce((a, b) => (b.landBytes < a.landBytes ? b : a));
          const same = word === 'Retry';
          const road = c.pressed !== false && c.rode !== false && c.runStands && c.to.level !== null && (c.to.level === c.from.level) === same;
          say(road, `${name}: a change of level is ridden by the game's own road (${WON.name}, ${WON.file.steps} steps: ${c.from.level} to its end, on ${c.result}; ${press} pressed, then ${c.after}; ${CHANGE.rideOut} pressed, then a ride of ${c.to.level ?? 'no level'}${same ? ', the same level' : ', another level'})`);
          say(road && faults.length === 0, `${name}: through the change by ${word}, from ${from.level} to ${to.level}, the page never holds the lists of two levels (${samples.length} pictures and presses read; the land's own sheets ${mb(from.landBytes)} MB in the ride left, ${mb(least.landBytes)} MB at the least, on ${least.at}, ${mb(to.landBytes)} MB in the ride begun; held in all ${mb(from.heldBytes)} MB, then ${mb(to.heldBytes)} MB; the most at a picture ${mb(most.heldBytes)} MB, on ${most.at}; the most beside the land ${mb(told.besideBytes)} MB, on ${told.besideAt}, and with the heavier level's list ${mb(told.limitBytes)} MB, ${told.limitBytes} bytes; the page's own peak through it ${mb(c.peakBytes)} MB, ${c.peakBytes} bytes; ${landSaid(c)}; held between two pictures: ${told.betweenBytes} bytes, told and not judged)${faults.length ? `: ${faults.join('; ')}` : ''}`);
          // With the land's heaviest level in the place of the heavier of the two ridden: what the ledger's row stands for.
          const withHeaviest = c.peakBytes - Math.max(from.landBytes, to.landBytes) + counted.bytes;
          say(road && c.peakBytes <= cardPeak && withHeaviest <= cardPeak && withHeaviest < TRIPWIRE.bytes, `${name}: the peak through the change by ${word}, ${mb(c.peakBytes)} MB, stands under the ledger's peak (${mb(cardPeak)} MB on the card), and with the land's heaviest level ${counted.level} in the place of the heavier of the two ridden it is ${mb(withHeaviest)} MB, under the tripwire of ${TRIPWIRE.mb} MB`);
          (measures[measures.length - 1].changes ??= []).push({ by: word, ride: WON.name, from, to, peakBytes: c.peakBytes, ...landRead(c), most, least, told, withHeaviest, samples });
        }
        // (3) A lord's Victory: no Next is offered; by Retry the same list is loaded again, by Continue the land is left.
        if (WON !== null) {
          const lord = await lordRideOf(counted.land, name, WON.file.seed);
          const won = lord.file?.end?.route === CHANGE.won;
          say(won, lord.fault ? `${name}: a lord's Victory was not ridden: ${lord.fault}` : `${name}: a ride of ${lord.level}, the lord's level of ${counted.land} by the data's own word, is made by the riders' own hands (rider ${lord.rider}, the seed of ${WON.name}, the window's own start, the knight not kept alive) and ends ${lord.file.end?.route ?? 'nowhere'} after ${lord.file.steps} steps${won ? '' : `: not ${CHANGE.won}, so a lord's Victory was not ridden`}`);
          if (won) for (const [word, press, rideOut] of [['Retry', CHANGE.retry, CHANGE.rideOut], ['Continue', CHANGE.continue, null]]) {
            const c = await fresh(changeRide, { file: lord.file, back: STEPS * SECONDS_AFTER, press, rideOut, steps: STEPS, seconds: SECONDS_AFTER, draws: DRAWS, watch }, `${name}: the lord's Victory by ${word}`);
            const leaves = rideOut === null;
            if (c.fault || c.from === null || (!leaves && c.to === null)) { say(false, `${name}: the lord's Victory by ${word} (${lord.level}) was not ridden: ${c.fault ?? 'no ride on one side of it'}`); continue; }
            const side = (snap) => ({ level: snap.level ?? 'no level', heldBytes: snap.liveBytes, landBytes: ofLand(snap).bytes });
            const [from, to] = [side(c.from), leaves ? null : side(c.to)];
            const samples = c.samples.map((x) => ({ at: `${x.at} (${x.screen})`, heldBytes: x.liveBytes, landBytes: ofLand(x).bytes }));
            const faults = leaves ? leaveFaults({ from, samples, peakBytes: c.peakBytes, grainBytes: PAGE_GRAIN_BYTES, ...landRead(c) }) : changeFaults({ from, to, samples, peakBytes: c.peakBytes, grainBytes: PAGE_GRAIN_BYTES, ...landRead(c) });
            const told = changeTold({ from, to: to ?? from, samples, peakBytes: c.peakBytes });
            const most = samples.reduce((a, b) => (b.heldBytes > a.heldBytes ? b : a));
            const last = samples[samples.length - 1];
            const offered = c.offered ?? [];
            const road = c.pressed !== false && c.from.level === lord.level && offered.includes(press) && !offered.includes(CHANGE.next) && c.after !== c.result && (leaves || (c.rode !== false && c.runStands && c.to.level === lord.level));
            say(road, `${name}: a lord's Victory is ridden by the game's own road (${lord.level} to its end, on ${c.result}, which offers ${offered.length} controls${offered.includes(CHANGE.next) ? `, ${CHANGE.next} among them` : `, no ${CHANGE.next} among them`}; ${press} pressed, then ${c.after}${leaves ? ', and no ride after it' : `; ${CHANGE.rideOut} pressed, then a ride of ${c.to.level ?? 'no level'}, the same level`})`);
            say(road && faults.length === 0, leaves
              ? `${name}: through the lord's Victory by ${word}, out of ${from.level}, the land is let go and nothing of it is held twice (${samples.length} pictures and presses read; the land's own sheets ${mb(from.landBytes)} MB in the ride left, ${mb(last.landBytes)} MB at the last picture, on ${last.at}; held in all ${mb(from.heldBytes)} MB in the ride left, ${mb(last.heldBytes)} MB at the last; the most at a picture ${mb(most.heldBytes)} MB, on ${most.at}; the most beside the land ${mb(told.besideBytes)} MB, on ${told.besideAt}, and with the level's list ${mb(told.limitBytes)} MB, ${told.limitBytes} bytes; the page's own peak through it ${mb(c.peakBytes)} MB, ${c.peakBytes} bytes; ${landSaid(c)}; held between two pictures: ${told.betweenBytes} bytes, told and not judged)${faults.length > 0 ? `: ${faults.join('; ')}` : ''}`
              : `${name}: through the lord's Victory by ${word}, from ${from.level} to ${to.level}, the page never holds the level's list twice (${samples.length} pictures and presses read; the land's own sheets ${mb(from.landBytes)} MB in the ride left, ${mb(to.landBytes)} MB in the ride begun; held in all ${mb(from.heldBytes)} MB, then ${mb(to.heldBytes)} MB; the most at a picture ${mb(most.heldBytes)} MB, on ${most.at}; the most beside the land ${mb(told.besideBytes)} MB, on ${told.besideAt}, and with the level's list ${mb(told.limitBytes)} MB, ${told.limitBytes} bytes; the page's own peak through it ${mb(c.peakBytes)} MB, ${c.peakBytes} bytes; ${landSaid(c)}; held between two pictures: ${told.betweenBytes} bytes, told and not judged)${faults.length > 0 ? `: ${faults.join('; ')}` : ''}`);
            // With the land's heaviest level in the place of the lord's: what the ledger's row stands for.
            const withHeaviest = c.peakBytes - from.landBytes + counted.bytes;
            say(road && c.peakBytes <= cardPeak && withHeaviest <= cardPeak && withHeaviest < TRIPWIRE.bytes, `${name}: the peak through the lord's Victory by ${word}, ${mb(c.peakBytes)} MB, stands under the ledger's peak (${mb(cardPeak)} MB on the card), and with the land's heaviest level ${counted.level} in the place of ${from.level} it is ${mb(withHeaviest)} MB, under the tripwire of ${TRIPWIRE.mb} MB`);
            (measures[measures.length - 1].lord ??= []).push({ by: word, level: lord.level, rider: lord.rider, seed: lord.seed, steps: lord.file.steps, offered, from, to, peakBytes: c.peakBytes, ...landRead(c), most, last, told, withHeaviest, samples });
          }
        }
      }
    }
    await context.close();
  }
  // The ledger's row of the page's own textures: written, or held to the page.
  if (menusOwn.length > 0) {
    const all = made.length === windows.length;
    // The menus' played row as the record holds it, and THE BOUND of each window measured, judged as the ledger
    // judges it (`menusJudged`, on this run's own counts): under the tripwire, in every window.
    const menusRecord = Object.fromEntries(menusShown.map((w) => [w.window, { family: w.family, [MENUS_STATE]: w[MENUS_STATE], at: w.at, moments: w.moments, made: w.made, never: Object.fromEntries(w.never.map((r) => [r.file, r.bytes])) }]));
    if (menusShown.length > 0) {
      const judged = menusJudged({ ...written, menus: { windows: menusRecord } });
      for (const b of judged.windows) say(b.bytes < judged.tripBytes, `${b.window}: THE BOUND of the menus' side, ${mb(b.bytes)} MB, stands under the tripwire of ${TRIPWIRE.mb} MB (${mb(b[MENUS_STATE])} MB held in all at the most with every moment of every screen shown, at ${b.at}, and ${mb(b.neverBytes)} MB of the ${b.never.length} rows of the ${MENUS} the showing never made a picture of, counted as if held; ${b.bytes} bytes of ${judged.tripBytes})`);
    }
    say(menusShown.length === windows.length, `the menus' played row was measured in ${menusShown.length} of the ${windows.length} windows`);
    if (WRITE) {
      // The record holds both rows or is not written: the page's own textures and what the heavy ride held beside its land.
      const whole = all && heavy.length === windows.length && heavy.every((h) => h.within) && menusShown.length === windows.length;
      if (whole) writeFileSync(at(PAGE_RECORD), pageRecordText(Object.fromEntries(made.map((m) => [m.window, { shown: m.shown, ride: m.ride }])), Object.fromEntries(heavy.map((h) => [h.window, { [PLAYED_STATE]: h[PLAYED_STATE], at: h.at, canvas: h.canvas }])), menusRecord, treeNamed()));
      say(whole, `${PAGE_RECORD} is written from the ${made.length} of ${windows.length} windows measured (${made.map((m) => `${m.window}: ${mb(m.shown)} MB with the menus shown, ${mb(m.ride)} MB in a ride`).join('; ')}) and from the heavy ride of ${heavy.length} of them (\`${PLAYED}\`; ${heavy.map((h) => `${h.window}: ${mb(h[PLAYED_STATE])} MB beside the land at ${h.at}`).join('; ')})${whole ? '; make the ledger again (node src/app/doorways/picture-memory.mjs)' : ': NOT WRITTEN, a window was not measured, its heavy ride did not stand on every moment or outlasted the library\'s idle time'}`);
    } else {
      const record = readPageRow();
      for (const m of made) {
        // RULED (the lead's mail of Dec 4, 2026, 7:14 PM MT, QUESTION 2): "the row's line judges in tenths of
        // a MB, and prints the bytes beside." The mend of a red line is --write and the ledger made again,
        // never a hand's edit (the same ruling).
        const over = overTheRow([m], record, PAGE_GRAIN_BYTES);
        const says = record?.windows?.[m.window];
        const beside = (state) => `${m[state]} bytes measured${says ? `, ${says[state]} in the row, ${m[state] - says[state]} apart` : ''}`;
        const less = says ? PAGE_STATES.filter((state) => says[state] - m[state] >= PAGE_GRAIN_BYTES) : [];
        say(over.length === 0, `${m.window}: the page makes no tenth of a MB more of its own textures than the ledger's row says (${mb(m.shown)} MB with the menus shown, ${beside('shown')}; ${mb(m.ride)} MB in a ride begun after them, ${beside('ride')}; ${m.ride - m.fromTitle.bytes} bytes more than in a ride from the Title, ${mb(m.fromTitle.bytes)} MB in ${m.fromTitle.textures} textures; ${says ? `${PAGE_RECORD}: ${mb(says.shown)} and ${mb(says.ride)} MB; judged by ${PAGE_GRAIN_BYTES} bytes, a tenth of the ledger's MB${over.length > 0 ? `; over in ${over.map((o) => o.state).join(' and ')}: measure anew with --write and make the ledger again` : ''}${less.length > 0 ? `; the row says a tenth or more too much in ${less.join(' and ')}, no fault: --write would lower it` : ''}` : `${PAGE_RECORD} holds no row of this window: write it with --write`})`);
      }
      say(all, `the page's own textures were measured in ${made.length} of the ${windows.length} windows`);
      // The played row, held to the page as the page's row is: a tenth of a MB more than the record says is red.
      const playedRecord = readPlayedRow();
      for (const h of heavy) {
        const over = overTheRow([h], playedRecord, PAGE_GRAIN_BYTES, [PLAYED_STATE]);
        const says = playedRecord?.windows?.[h.window];
        say(over.length === 0, `${h.window}: the heavy ride holds no tenth of a MB more beside its land than the ledger's row says (${mb(h[PLAYED_STATE])} MB at ${h.at}, ${h[PLAYED_STATE]} bytes measured${says ? `, ${says[PLAYED_STATE]} in the row at ${says.at}, ${h[PLAYED_STATE] - says[PLAYED_STATE]} apart` : ''}; ${says ? `${PAGE_RECORD}, \`${PLAYED}\`` : `${PAGE_RECORD} holds no such row of this window: write it (--write) and make the ledger again`}${over.length ? '; the mend is --write and the ledger made again, never a hand\'s edit' : ''})`);
      }
      say(heavy.length === windows.length, `the heavy ride was measured in ${heavy.length} of the ${windows.length} windows`);
      // The menus' played row, held to the page the same way: a tenth of a MB more held than the record says is
      // red, and so is a file the record says made that this showing did not make (the ledger counts the rows
      // not in the record's `made` as if held; a row it wrongly leaves out would stand in no count).
      const menusSays = readMenusRow();
      for (const w of menusShown) {
        const says = menusSays?.windows?.[w.window];
        const over = overTheRow([w], menusSays, PAGE_GRAIN_BYTES, [MENUS_STATE]);
        const now = new Set(w.made);
        const mine = new Set([...w.made, ...w.never.map((r) => r.file)]);
        const unmade = says ? says.made.filter((f) => mine.has(f) && !now.has(f)) : [];
        say(over.length === 0 && unmade.length === 0, `${w.window}: with every moment shown the page holds no tenth of a MB more in all than the ledger's row says, and makes a picture of every file the row says made (${mb(w[MENUS_STATE])} MB at ${w.at}, ${w[MENUS_STATE]} bytes measured${says ? `, ${says[MENUS_STATE]} in the row at ${says.at}, ${w[MENUS_STATE] - says[MENUS_STATE]} apart; ${w.made.length} files made, ${says.made.length} in the row` : ''}${unmade.length > 0 ? `; NOT MADE now, made by the row: ${unmade.slice(0, 5).join(', ')}${unmade.length > 5 ? `, and ${unmade.length - 5} more` : ''}` : ''}; ${says ? `${PAGE_RECORD}, \`${MENUS_ROW}\`` : `${PAGE_RECORD} holds no such row of this window: write it (--write) and make the ledger again`}${over.length > 0 || unmade.length > 0 ? '; the mend is --write and the ledger made again, never a hand\'s edit' : ''})`);
        // THE SAME ON EVERY MACHINE, PROVED BY A MACHINE MADE SLOWER (the lead's ruling of Dec 10, 2026, 5:43 PM
        // MT, condition 2): under --slow the showing rested after every moment, and its reading is held to the
        // row TO THE BYTE and to its moment; no tenth forgives it.
        if (SLOW_MS > 0) {
          const told = says ? sameReading({ held: w[MENUS_STATE], at: w.at }, { held: says[MENUS_STATE], at: says.at }) : null;
          say(told !== null && told.same, `${w.window}: made slower by ${SLOW_MS} ms after every moment, the showing holds at the most what the row says, to the byte and at its moment (${w[MENUS_STATE]} bytes at ${w.at}${says ? `; the row ${says[MENUS_STATE]} at ${says.at}, ${told.apart} apart` : `; ${PAGE_RECORD} holds no such row of this window`})`);
        }
      }
    }
  }
  mkdirSync(at('out', 'work', 'picture-memory'), { recursive: true });
  writeFileSync(at('out', 'work', 'picture-memory', 'peak.json'), JSON.stringify({ plan, measures }, null, 2) + '\n');
} finally {
  await browser.close();
  await site.close();
}
// A slow machine is seen and not hidden: what it could not tell, and what it could read low.
for (const note of lastNotes) console.log(`picture-memory: NOTE  ${note}`);
console.log(`picture-memory: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
