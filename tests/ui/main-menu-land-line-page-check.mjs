// node tests/ui/main-menu-land-line-page-check.mjs [--window=<name>] [--text=<pct>] [--road=<first|saved>]
// ON THE MAIN MENU, AS A PLAYER MEETS IT, THE LINE OF THE LAND AND ITS LEVEL STANDS UNDER THE WORD OF ITS BUTTON
// (OWED O2902, the keeper's row of Dec 10, 2026, 8:27 PM MT: "sideways phone, a larger Text size, the words of the
// main menu's button of the land and its level stand off to the left, two looks"; found by the data's builder on
// his read of O2487, STATED by him on the FIXED looks: `main_menu/early_locked` 6 px left on button.gold,
// `main_menu/saved` 7.5 px left on button.second2, at Text 150; "whether the live menu shows it so is UNKNOWN").
//
// MEASURED BY ITS WRITER, Dec 10, 2026, on a page of main caf5e0f3 (a browser without a head drawing by software),
// the phone held sideways, ON THE ROAD (the two roads below):
//   FIRST, Text 150: the line of the land on button.gold stands 6 px LEFT of the word over it (off);
//   SAVED, Text 150: the line of the land on button.second2 stands 8 px LEFT of the word over it (off);
//   FIRST, Text 100 and 125: 0.5 px and 1 px (not off).
// So a player meets what the fixed looks show: on main 2 of the 24 lines are red (clause 3 at the largest Text
// size, on both roads), 22 PASS.
//
// THOSE TWO LINES ARE OWED, AND MARKED SO (the lead's order as the second screens' helper gives it, his mail of
// Dec 11, 2026, 12:10 AM MT: the check "must not ride into a landing unmarked: O2902 as an expected fail with its
// row"). The table OWED below names them with their row. A line named there that is red prints `OWED` with its
// row and is not counted; a line named there that is GREEN is counted as a FAIL and says that the row is met, so
// that the mark cannot outlive its fault (as the runner's `it.fails` does). The cure is the painter's (the room
// after a word, by the second screens' helper's reading of Dec 10, 10:09 PM MT), not this file's.
//
// WHY A CHECK OF THE PAGE: the ink of a word is the browser's; the words' judge (tests/ui/words-middle.mjs) reads
// it from two pictures of the built page, one with its words and one without (tests/ui/words-middle-inpage.js).
// tests/ui/words-middle-page-check.mjs judges the same words in the FIXED looks, and its table holds no look of
// the road for these moments ("where a player meets it is NOT READ"). This file rides the road itself.
//
// THE ROADS, by the page's doors alone (mode=capture; nothing is opened from outside), each in two pages that are
// driven alike (the second draws no words):
//   FIRST   a new player: the Title's ride, every hand answered by its first card, no key held, to Defeat;
//           MAIN MENU of the results.
//   SAVED   a page that saves: the Title's ride to the first step of the ride, Pause, Leave, Save and leave.
// The Text size is set by the page's door before the ride, each size of src/data/ui/rules.json `text_scales`.
//
// THE PROOF HOLDS, for each road and each Text size, WHEN:
//   1. the road ends on the Main menu, the two pages in one state and composed alike;
//   2. on the button that opens the Level Select (the control `level_select`) at least two words are judged
//      across, one of its row each (the button's word and the line of the land under it);
//   3. none of them stands more than the judge's mark (tests/ui/words-middle.mjs `OFF`) off across in every
//      place such a word may stand (its face's middle, the room pictures leave, under the line over it);
//   4. the page threw nothing.
// NOT HELD: the other windows unless asked by --window (MEASURED by its writer on the sideways phone alone); a
// land other than the first; a save further than its first ride; up and down (clause (3) of the page check).
// No number of the game is typed: the sizes are the rules' own, the mark the judge's, the boxes the page's.
// It is a command, not a test of `npm test`: that has neither a built page nor a browser.
// Last line: `main-menu-land-line: PASS` or `main-menu-land-line: FAIL`; exit code 0 only on PASS. The line before
// it counts the lines that stand OWED.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at } from '../../tools/lib.mjs';
import { OFF, judge } from './words-middle.mjs';

const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
/** The check's own limit for one road in one page, in ms (it rides the real loop), and its patience: a pause for the page's own work, in ms, and how often it is given. */
const ROAD_MS = 240_000;
const SETTLE_MS = 300;
const WAITS_MOST = 60;
/** How many times the limit of a hand a road may ride before it is said not to arrive (the check's own patience, in hands). */
const HANDS_MOST = 8;
/** The browser's own window (the page draws the judged window whole on its canvas, whatever this is). */
const VIEW = { width: 1280, height: 720 };
const PCT = 100;
const HALF = 2;
/** The least words judged across on the button: its own word and the line under it. */
const WORDS_LEAST = 2;

const WINDOW = arg('window', 'phoneSideways');
const J = (...path) => JSON.parse(readFileSync(at(...path), 'utf8'));
const RULES_SIZES = J('src', 'data', 'ui', 'rules.json').text_scales.map((s) => Math.round(s * PCT));
const SIZES = arg('text', null) === null ? RULES_SIZES : [Number(arg('text', null))];
const MENU = 'main_menu', BUTTON = 'level_select';
/** The roads: the page's query, and the doors in their order. `>x` rides until the screen x stands; `?x` rides until the control x takes a press; `~x` gives the page its time until the screen x stands (a save is written, a screen is laid: no step of a ride brings it). */
const ROADS = {
  first: { query: '', doors: ['menu.title.ride', '>defeat', '?run.result.main_menu', 'run.result.main_menu', `~${MENU}`] },
  saved: { query: '&save=page', doors: ['menu.title.ride', '>hud', 'pause', '>pause', 'run.pause.leave', '?run.pause.leave_save_btn', 'run.pause.leave_save_btn', `~${MENU}`] },
};
const roads = Object.keys(ROADS).filter((name) => arg('road', name) === name);
/**
 * THE LINES OWED: each stands red on main and is held by a row of work/OWED.md until its owner's cure lands.
 * PICK (no line of the plan names how a command that is in no list of the runner marks an expected fail; the
 * order is the lead's, see the head of this file): a table here, read by `say`. Easy to undo: strike a line.
 * O2902: clause 3, the sideways phone, the largest Text size of the rules, on both roads.
 */
const OWED = [{ row: 'O2902', window: 'phoneSideways', clause: 3, text: Math.max(...RULES_SIZES), roads: Object.keys(ROADS) }];
const owedAt = (road, pct, clause) => OWED.find((o) => o.window === WINDOW && o.clause === clause && o.text === pct && o.roads.includes(road)) ?? null;

const register = J('public', 'assets', 'ui', 'kit', 'register.json').parts, edges = J('src', 'ui', 'part-edges.json').parts, faces = J('src', 'ui', 'face-ink.json').weights;
const frames = J('src', 'ui', 'frame-faces.json').parts, groups = J('src', 'ui', 'tail-plates.json').groups, together = J('tests', 'ui', 'words-middle-groups.json').groups;

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const owedSeen = [];
/** One line of the proof. A line that the table OWED names is turned about: red is said OWED and not counted, green is a FAIL (the row is met). */
const say = (ok, text, owed = null) => {
  if (owed === null) { if (!ok) bad += 1; console.log(`main-menu-land-line: ${ok ? 'PASS' : 'FAIL'}  ${text}`); return; }
  if (!ok) { owedSeen.push(owed.row); console.log(`main-menu-land-line: OWED  (${owed.row}) ${text}`); return; }
  bad += 1;
  console.log(`main-menu-land-line: FAIL  ${text}: THE ROW ${owed.row} IS MET HERE; strike this line from the table OWED of this file`);
};
const within = (ms, work, what) => { let timer; return Promise.race([work, new Promise((_, no) => { timer = setTimeout(() => no(new Error(`${what}: not done in ${ms} ms`)), ms); })]).finally(() => clearTimeout(timer)); };

/** One page ridden down a road: the page, what it threw, and the road as it went. */
async function ride(road, pct, noWords) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
  await context.addInitScript(readFileSync(at('tests', 'ui', 'words-middle-inpage.js'), 'utf8'));
  if (noWords) await context.addInitScript(() => { globalThis.__noWords = true; });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${site.url}?mode=capture&window=${WINDOW}&scene=game${road.query}`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const went = await page.evaluate(async ([size, doors, settle, waits, hands, button]) => {
    const g = window.game;
    const pause = () => new Promise((next) => setTimeout(next, settle));
    const went = [];
    g.setTextSize(size);
    for (const door of doors) {
      const mark = door[0], name = door.slice(1);
      if (mark === '~') {
        let rests = 0;
        for (; g.screen().id !== name && rests < waits; rests += 1) { await pause(); g.advance(1); }
        went.push(`${door} ${g.screen().id === name ? 'after' : 'NOT after'} ${rests} rests`);
        if (g.screen().id !== name) break;
      } else if (mark === '>' || mark === '?') {
        const most = g.handLimitSteps() * hands;
        const there = async () => (mark === '>' ? g.screen().id === name : (await g.draw(), g.controls().some((c) => c.id === name && c.enabled)));
        let steps = 0, rests = 0, answered = -1;
        while (!(await there()) && steps < most && rests < waits) {
          // No ride yet (the page makes it), or a screen with no clock of the ride: the page is given its time.
          if (g.state() === null) { rests += 1; await pause(); }
          // A hand stops the ride: its first card is taken, once.
          if (g.screen().id === 'level_up' && answered !== steps - 1) { g.core.act('card:0'); answered = steps; }
          g.advance(1); steps += 1;
        }
        went.push(`${door} ${(await there()) ? 'after' : 'NOT after'} ${steps}`);
        if (!(await there())) break;
      } else went.push(`${door} ${String(g.core.act(door))}`);
    }
    await g.draw();
    const control = g.controls().find((c) => c.id === button) ?? null;
    return { went, screen: g.screen(), hash: g.stateHash(), control };
  }, [pct, road.doors, SETTLE_MS, WAITS_MOST, HANDS_MOST, BUTTON]);
  return { page, errors, ...went, close: () => context.close() };
}

for (const name of roads) {
  for (const pct of SIZES) {
    const title = `${WINDOW}, the road ${name.toUpperCase()}, Text ${pct}`;
    let a = null, b = null;
    try {
      [a, b] = await within(ROAD_MS, Promise.all([ride(ROADS[name], pct, false), ride(ROADS[name], pct, true)]), title);
      const look = await a.page.evaluate(() => globalThis.__lookNow());
      const got = await b.page.evaluate(([png, sig]) => globalThis.__measureGiven(png, sig), [look.png, JSON.stringify(look.items)]);
      const alike = a.screen.id === MENU && b.screen.id === MENU && a.screen.moment === b.screen.moment && a.hash === b.hash && got.fault === undefined && got.same === true;
      say(alike, `${title}: (1) the road ends on the Main menu (${a.screen.id}/${a.screen.moment}), the two pages in one state and composed alike${alike ? '' : `: ${a.went.join('; ')} | ${b.went.join('; ')} | ${got.fault ?? `same ${got.same}`}`}`);
      if (!alike) continue;
      const { rows } = judge(got, register, edges, faces, groups[MENU] ?? [], together.filter((row) => row.screen === MENU), frames);
      // The words of the button: the judged rows whose container has its middle on the control's own box.
      const on = (row) => { const c = a.control; const [x, y] = [row.box[0] + row.box[2] / HALF, row.box[1] + row.box[3] / HALF]; return c !== null && x >= c.x && x <= c.x + c.width && y >= c.y && y <= c.y + c.height; };
      const words = rows.filter((row) => row.judgedAcross && on(row));
      say(words.length >= WORDS_LEAST, `${title}: (2) ${words.length} words judged across on the button of the Level Select${words.length >= WORDS_LEAST ? '' : ` (at least ${WORDS_LEAST} asked; its box ${JSON.stringify(a.control)})`}`);
      const off = words.filter((row) => row.offAcross);
      say(off.length === 0, `${title}: (3) ${off.length} of them stand more than ${OFF} px off across${off.length === 0 ? `: ${words.map((row) => `"${row.text}" ${row.across}`).join(', ')}` : ''}`, owedAt(name, pct, 3));
      for (const row of off) console.log(`main-menu-land-line:        "${row.text}" on ${row.part} (${row.size} px): ${Math.abs(row.across)} px too far ${row.across < 0 ? 'LEFT' : 'RIGHT'} (${Object.entries(row.places).map(([k, v]) => `${k} ${Math.round(v * 10) / 10}`).join(', ')})`);
      say(a.errors.length + b.errors.length === 0, `${title}: (4) the page threw nothing${a.errors.length + b.errors.length === 0 ? '' : `: ${[...a.errors, ...b.errors].join(' | ').slice(0, 300)}`}`);
    } catch (e) {
      say(false, `${title}: ${String(e.message ?? e).slice(0, 300)}`);
    } finally {
      await a?.close(); await b?.close();
    }
  }
}
await browser.close();
await site.close();
console.log(`main-menu-land-line: OWED  ${owedSeen.length} ${owedSeen.length === 1 ? 'line stands' : 'lines stand'} red with a row and ${owedSeen.length === 1 ? 'is' : 'are'} not counted${owedSeen.length === 0 ? '' : ` (${[...new Set(owedSeen)].join(', ')})`}`);
console.log(`main-menu-land-line: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
