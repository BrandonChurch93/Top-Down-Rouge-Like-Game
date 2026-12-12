// node tests/ui/settings-save-status-page-check.mjs [--window=<name>] [--text=<pct>] [--road=<opened|exported>]
// IN THE SETTINGS, AS A PLAYER MEETS THEM, THE SAVE'S STATUS STANDS IN THE MIDDLE OF ITS ROW, BEFORE AND AFTER
// EXPORT SAVE CODE IS PRESSED (OWED O2908, the keeper's row of Dec 10, 2026, 8:27 PM MT: "sideways phone, the
// save's status in the Settings, look `settings/save_export_done`, low of its middle at the first Text size";
// found by the data's builder on his read of O2487, STATED by him on the FIXED look).
//
// MEASURED BY ITS WRITER, Dec 10, 2026, on a page of main caf5e0f3 (a browser without a head drawing by software),
// the phone held sideways, ON THE ROAD (the two roads below), the label of the status and its value read together
// on their row (plate.row), by the body of their capitals, AS THE CHECK FIRST STOOD (every word of the page drawn):
//   OPENED,   Text 100: 0 px (not off);
//   EXPORTED, Text 100: 6.5 px too LOW (off): the fixed look's own figure, met by a player;
//   EXPORTED, Text 125 and 150: 0 px and 1 px high (not off).
//
// TURNED, Dec 11, 2026 (the lead's order as the second screens' helper gives it, his mail of 12:10 AM MT: "O2908
// turned or dropped on the word of floor reader 6"; the lead ruled that the tip stays). WHAT THE 6.5 PX WERE,
// MEASURED on the same page: after Export the tip (the data's `menu.save.export_done`) stands with its plate over
// the left of the value's room, and the first rows of the tip's capitals lie inside that room, under the value's
// line; the measure read them as the value's own ink, so the value's foot stood 13 rows lower (y 591 against 578
// of 1179) and the row read low. The label and the value themselves stand where they stood before Export (their
// capitals' top and their line are the same rows on both roads). So the tip's own words are LEFT OUT of the row's
// reading: they are drawn in neither of the two pictures (the canvas's fillText and strokeText are held back for
// that one line of words, in this check's pages alone, and counted), and what the measure says of them is not
// given to the judge. With that the check is GREEN on main: 30 PASS of 30 lines; EXPORTED, Text 100: 0 px.
// Where the tip itself may lie is not this check's: the second screens' helper's row O2999 holds it.
//
// WHY A CHECK OF THE PAGE: the ink of a word is the browser's; the words' judge (tests/ui/words-middle.mjs) reads
// it from two pictures of the built page, one with its words and one without (tests/ui/words-middle-inpage.js).
// tests/ui/words-middle-page-check.mjs judges the same words in the FIXED look, and its table holds no look of
// the road for this moment ("where a player meets it is NOT READ"). This file walks the road itself.
//
// THE ROADS, by the page's doors alone (mode=capture, a page that saves; nothing is opened from outside), each in
// two pages that are driven alike (the second draws no words):
//   OPENED    the Title's gear, the tab of the Save group;
//   EXPORTED  the same, then Export save code, and the page given its time until its moment is another.
// The Text size is set by the page's door before the walk, each size of src/data/ui/rules.json `text_scales`.
//
// THE PROOF HOLDS, for each road and each Text size, WHEN:
//   1. the road ends on the Settings, the two pages on one moment and composed alike;
//   2. the row that holds the label of the save's status (the word of `menu.settings.save_status`, read from
//      src/data/text.json) is judged up and down;
//   3. it does not stand more than the judge's mark (tests/ui/words-middle.mjs `OFF`) over or under the middle of
//      its row's face;
//   4. the page threw nothing;
//   5. where the tip stands on the page, its words were held back from the picture (were they drawn otherwise than
//      as one line of words, the row would be read with them: the check says so and fails).
// NOT HELD: the other windows unless asked by --window (MEASURED by its writer on the sideways phone alone); the
// other values of the status (a browser's scope, a save that cannot be written, a read-only tab); the Settings
// opened from Pause; across (the row's words are set at its ends).
// No number and no word of the game is typed: the sizes are the rules' own, the mark the judge's, the label the
// data's.
// It is a command, not a test of `npm test`: that has neither a built page nor a browser.
// Last line: `settings-save-status: PASS` or `settings-save-status: FAIL`; exit code 0 only on PASS.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at } from '../../tools/lib.mjs';
import { OFF, judge } from './words-middle.mjs';

const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
/** The check's own limit for one road in one page, in ms (it reads the built page and its packs; no loop is ridden), and its patience: a pause for the page's own work, in ms, and how often it is given. */
const ROAD_MS = 120_000;
const SETTLE_MS = 300;
const WAITS_MOST = 60;
/** The browser's own window (the page draws the judged window whole on its canvas, whatever this is). */
const VIEW = { width: 1280, height: 720 };
const PCT = 100;

const WINDOW = arg('window', 'phoneSideways');
const J = (...path) => JSON.parse(readFileSync(at(...path), 'utf8'));
const SIZES = arg('text', null) === null ? J('src', 'data', 'ui', 'rules.json').text_scales.map((s) => Math.round(s * PCT)) : [Number(arg('text', null))];
const SETTINGS = 'settings';
/** The label of the save's status, as the data words it. */
const LABEL = J('src', 'data', 'text.json').strings['menu.settings.save_status'];
if (typeof LABEL !== 'string' || LABEL === '') throw new Error('src/data/text.json holds no word of menu.settings.save_status');
/** The words of the tip that stands after an Export whose copy is made, as the data words them: left out of the row's reading (see the head of this file). */
const TIP = J('src', 'data', 'text.json').strings['menu.save.export_done'];
if (typeof TIP !== 'string' || TIP === '') throw new Error('src/data/text.json holds no word of menu.save.export_done');
/** The roads: the page's query, and the doors in their order. `!` gives the page its time until its moment is another than before the door before it (the code is laid on the clipboard, the screen laid anew). */
const SAVES = '&save=page';
const OPEN = ['settings', 'menu.settings.group_save'];
const ROADS = {
  opened: { query: SAVES, doors: OPEN },
  exported: { query: SAVES, doors: [...OPEN, 'menu.settings.export', '!'] },
};
const roads = Object.keys(ROADS).filter((name) => arg('road', name) === name);

const register = J('public', 'assets', 'ui', 'kit', 'register.json').parts, edges = J('src', 'ui', 'part-edges.json').parts, faces = J('src', 'ui', 'face-ink.json').weights;
const frames = J('src', 'ui', 'frame-faces.json').parts, groups = J('src', 'ui', 'tail-plates.json').groups, together = J('tests', 'ui', 'words-middle-groups.json').groups;

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`settings-save-status: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const within = (ms, work, what) => { let timer; return Promise.race([work, new Promise((_, no) => { timer = setTimeout(() => no(new Error(`${what}: not done in ${ms} ms`)), ms); })]).finally(() => clearTimeout(timer)); };

/** One page ridden down a road: the page, what it threw, and the road as it went. */
async function ride(road, pct, noWords) {
  const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
  await context.addInitScript(readFileSync(at('tests', 'ui', 'words-middle-inpage.js'), 'utf8'));
  if (noWords) await context.addInitScript(() => { globalThis.__noWords = true; });
  // The tip's own words are drawn in neither picture: the canvas's fillText and strokeText are held back for that one line of words, and counted.
  await context.addInitScript((tip) => {
    globalThis.__tipHeld = 0;
    for (const proto of [CanvasRenderingContext2D.prototype, typeof OffscreenCanvasRenderingContext2D === 'undefined' ? null : OffscreenCanvasRenderingContext2D.prototype]) {
      if (proto === null) continue;
      for (const name of ['fillText', 'strokeText']) { const was = proto[name]; proto[name] = function (...given) { if (given[0] === tip) { globalThis.__tipHeld += 1; return undefined; } return was.apply(this, given); }; }
    }
  }, TIP);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`${site.url}?mode=capture&window=${WINDOW}&scene=game${road.query}`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const went = await page.evaluate(async ([size, doors, settle, waits]) => {
    const g = window.game;
    const pause = () => new Promise((next) => setTimeout(next, settle));
    const went = [];
    g.setTextSize(size);
    let before = null;
    for (const door of doors) {
      if (door === '!') {
        let rests = 0;
        for (; g.screen().moment === before && rests < waits; rests += 1) { await pause(); g.advance(1); }
        went.push(`${door} ${g.screen().moment === before ? 'NOT after' : 'after'} ${rests} rests`);
        if (g.screen().moment === before) { went.push('the moment is the same'); return { went, screen: { id: 'the moment did not change', moment: before }, hash: null }; }
      } else { before = g.screen().moment; went.push(`${door} ${String(g.core.act(door))}`); await pause(); g.advance(1); }
    }
    await g.draw();
    return { went, screen: g.screen(), hash: g.stateHash() };
  }, [pct, road.doors, SETTLE_MS, WAITS_MOST]);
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
      const alike = a.screen.id === SETTINGS && b.screen.id === SETTINGS && a.screen.moment === b.screen.moment && a.hash === b.hash && got.fault === undefined && got.same === true;
      say(alike, `${title}: (1) the road ends on the Settings (${a.screen.id}/${a.screen.moment}), the two pages on one moment and composed alike${alike ? '' : `: ${a.went.join('; ')} | ${b.went.join('; ')} | ${got.fault ?? `same ${got.same}`}`}`);
      if (!alike) continue;
      // The tip's own words are no word of the row: they were drawn in neither picture (so no word beside them reads their ink as its own), and what the measure
      // says of them is taken out of what the judge is given (the items stand as composed, so every other word keeps its place in the list).
      const tips = got.items.filter((it) => it.kind === 'text' && it.text === TIP).length;
      const heldBack = await a.page.evaluate(() => globalThis.__tipHeld);
      const { rows } = judge({ ...got, inks: got.inks.filter((k) => got.items[k.n]?.text !== TIP) }, register, edges, faces, groups[SETTINGS] ?? [], together.filter((row) => row.screen === SETTINGS), frames);
      // The row of the status: the judged row that holds the label, read with what stands beside it.
      const held = rows.filter((row) => row.text.split(/ [+/] /).includes(LABEL));
      const words = held.filter((row) => row.judged);
      say(words.length > 0, `${title}: (2) the row of "${LABEL}" is judged up and down${words.length > 0 ? `: "${words.map((row) => row.text).join('", "')}" on ${words[0].part}` : ` (${held.length} rows hold the label, none judged)`}; the tip "${TIP}" stands ${tips === 0 ? 'nowhere on the page' : `on the page (${tips}) and its words are left out of the reading (${heldBack} drawings held back)`}`);
      say(tips === 0 || heldBack > 0, `${title}: (5) ${tips === 0 ? 'no tip to leave out' : heldBack > 0 ? 'the tip\'s words were held back from the picture' : 'THE TIP STANDS ON THE PAGE AND ITS WORDS WERE NOT HELD BACK (drawn otherwise than as one line): the row is read with them'}`);
      if (words.length === 0) continue;
      const off = words.filter((row) => row.off);
      say(off.length === 0, `${title}: (3) ${off.length === 0 ? `it stands ${words.map((row) => row.down).join(', ')} px of the middle of its row's face` : `it stands more than ${OFF} px off the middle of its row's face`}`);
      for (const row of off) console.log(`settings-save-status:        "${row.text}" on ${row.part} (${row.size} px): ${Math.abs(row.down)} px too ${row.down < 0 ? 'HIGH' : 'LOW'} (the readings ${row.readings.join(', ')})`);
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
console.log(`settings-save-status: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
