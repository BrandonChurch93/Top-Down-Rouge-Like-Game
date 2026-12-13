// node tests/ui/programs-page-check.mjs [--ride=<name>|--file=<path>] [--window=<name>|all] [--side=<px>] [--steps=<n>] [--every=<n>] [--net=told|judged] [--gpu]
// NO WAIT INSIDE A RIDE, the card's programs, BY DISCOVERY (the lead's order of Dec 5, 2026, 12:51 AM MT): on
// the BUILT PAGE, with the browser's own card, a stored ride is ridden in the driven drive, one picture drawn
// after every step of the rules, and every program the page asks the card to link is kept with the step it was
// made at. A program made at the ride's first step or after it, before the ride's end, is a FAULT: the page
// stands still while the card makes it (measured Dec 5, 2026 on main f66c178e: 591 to 690 ms of one picture,
// 2 to 4 s into a ride, the test machine's card). Each is told by the lengths of its texts and by the words no
// program before it holds, so whose it is can be read from the line.
// REV 2 (the lead's ruling of Dec 5, 2026, 1:47 AM MT, point (4)): the guard is not red on textures as such.
// Two more clauses over the same ride: NO TEXTURE FROM A PICTURE FILE IS SENT to the card inside the ride (a
// decoded picture, an image of the page, a packed texture: all of them go before the ride's first step), and
// NO FILE IS ASKED OF THE NET inside the ride (measured on the page Dec 5, 2026, 1:53 AM MT: a ride's screen
// asks its layout of the net at its first showing; with the net gone the level up hand is never laid). The
// WORDS of each showing of a screen (textures sent from a canvas) are told with their bytes and NOT judged.
// The clause of the net is TOLD AND NOT JUDGED until the app's cure lands (the lead's ruling of Dec 5, 2026,
// 2:05 AM MT: "every layout a ride can show for the window's family and the widths' table are loaded before
// the ride's first step ... TOLD and NOT JUDGED until the app's cure lands; then judged"): each file is named
// in a line either way, and `--net=judged` makes each a fault (the cure's own red and green).
// THE CONSOLE (the lead's order of Dec 5, 2026, 2:18 AM MT: "on the page 0 console warnings at the first
// drawing"): a warning or an error of the page's console, before the ride, inside it or after it, is a fault
// and is told with its text.
// THE TIME OF THE PICTURES, TOLD AND NEVER JUDGED (the lead's yes of Dec 5, 2026, 2:47 AM MT: "the guard gains
// --gpu, names the card as the browser says it in its first line and TELLS by screen the median and the
// longest driven picture; told, never judged, since a time on a card is not a rule of the plan"): each screen
// the ride shows is told with the count of its pictures, their median, its longest picture with its step and
// the median of the pictures around that one; a picture a program was made at is told the same way. A figure
// of a real card, the window's own size, the first hand of the stored ride:
//   node tests/ui/programs-page-check.mjs --gpu --window=phoneUpright --side=2556 --steps=440
//   --gpu     the browser draws with the machine's own card where it has one (tools/browser.mjs, launch); without
//             it the software card, as every gate. The card's name as the browser says it is in the first line.
//   --ride    a ride of the built page's replays/ by its name without the ending; without it the first of the folder, by name
//   --file    a ride's file by its path from the tree's root (a judged ride of judged/, which the built page does not
//             hold: the lead's yes of Dec 5, 2026, 2:24 AM MT, "the fusion by --file= on the judged upright ride");
//             it is read here and given to the page as the file's object; it goes before --ride
//   --window  a judged window of config/showcase.config.json, or `all`; without it the first of the list
//   --side    the longer side, in pixels, of the small copy of the window the ride is drawn in; where the game's
//             rule does not name the window's family at that side (the iPad), the copy is the smallest of the
//             window's shape that the rule does, at one pixel a point (which programs
//             are made, which picture files are sent and which files are asked do not hang on the size; the time
//             of a picture on a card of software does, and so do the bytes of the words: for the words' bytes
//             of the window itself give its own longer side, with --steps)
//   --steps   how many steps of the ride; without it the whole ride
//   --every   a picture every so many steps; without it every step, as a player's page draws
//   --net     `judged`: a file asked of the net inside the ride is a fault; without it, or `told`, it is told
//             (the files of the next level's groups, fetched ahead, are told either way and are no fault)
//   --firsts  `judged`: a test of the card turned on for the first time inside the ride, and a question of the card
//             asked for the first time inside it (how it tests a dot against the stencil and the depth, which
//             bits of the stencil it writes: the first telling mark of a page), is a fault; without it, or `told`,
//             it is told with its picture's time (the time is told, never judged). The stores built and the
//             frames made inside the ride are told either way, a step a line
// It is a command, not a test of `npm test`: that has neither a built page nor a browser. What needs no page
// (the recorder, the judge, the naming) is tests/ui/programs-made.mjs, held by tests/ui/programs-made.test.ts.
// Last line: `programs: PASS` or `programs: FAIL`; exit code 0 only on PASS.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { openTs } from '../../tools/load-ts.mjs';
import { FILE, KEEP, judge, lineOf, lineOfAsk, lineOfSend, lineOfShowing, megabytes, recorder, said, lineOfSaid, smallOf, sortOf, wordsShown, timesByScreen, timeAt, lineOfTimes, lineOfTimeAt, driverNote, softwareCard, leastOf, SMALL_SIDE, ASSETS_DIR, aheadFiles, aheadOf, packOfLevel, lineOfFirst, lineOfAsks, judgeFirsts, TEST, ASK, STORE } from './programs-made.mjs';

// The command's own numbers (none of the game's).
const arg = (name, otherwise) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? otherwise;
const SIDE = Number(arg('side', String(SMALL_SIDE)));
const EVERY = Math.max(1, Number(arg('every', '1')));
const STEPS = arg('steps', null) === null ? null : Number(arg('steps', '0'));
const NET_JUDGED = arg('net', 'told') === 'judged';
const FIRSTS_JUDGED = arg('firsts', 'told') === 'judged';
const GPU = process.argv.includes('--gpu');
const CHUNK = 1000;
const AFTER_END = 3;
const REPLAYS = 'replays';
const ENDING = '.json';
const PACK_LIST = 'pack.json';

const windows = Object.entries(config().windows).filter(([, w]) => typeof w === 'object');
const asked = arg('window', windows[0][0]);
const names = asked === 'all' ? windows.map(([name]) => name) : [asked];

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`programs: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const tell = (text) => console.log(`programs: told  ${text}`);

ensureBuilt();
// The rides the built page itself holds.
const rides = readdirSync(at('dist', REPLAYS)).filter((f) => f.endsWith(ENDING)).map((f) => f.slice(0, -ENDING.length)).sort();
const PATH = arg('file', null);
const RIDE = PATH ?? arg('ride', rides[0]);
// The page takes a ride by its name under its own replays/, or as the file's object.
const GIVEN = PATH === null ? RIDE : JSON.parse(readFileSync(at(PATH), 'utf8'));
// THE FILES FETCHED AHEAD (the lead's ruling of Dec 10, 2026, 9:53 AM MT): inside a level the door asks the net for the
// sheets of the groups the next level shows and this one does not (src/world/index.ts `ahead`); those files, by the
// ride's own level and the built page's own pack, are told inside a ride and are no fault. Every other file is.
const LEVEL = (PATH === null ? JSON.parse(readFileSync(at('dist', REPLAYS, `${RIDE}${ENDING}`), 'utf8')) : GIVEN).start?.level ?? null;
const AHEAD = await (async () => {
  if (typeof LEVEL !== 'string') return [];
  const pack = packOfLevel(LEVEL);
  if (!existsSync(at('dist', ASSETS_DIR, pack, PACK_LIST))) return [];
  const json = JSON.parse(readFileSync(at('dist', ASSETS_DIR, pack, PACK_LIST), 'utf8'));
  const ts = await openTs();
  try {
    const { groupsOf, levelAfter } = await ts.load('src/world/sheets/levels.ts');
    const next = levelAfter(LEVEL);
    return aheadFiles(pack, json.sheets, groupsOf(json, LEVEL), next === null ? null : groupsOf(json, next));
  } finally { await ts.close(); }
})();
const site = await serveDist();
const { browser, version, drawing } = await launch({ gpu: GPU });
// The card as the browser itself names it, asked on an empty page of its own (no context of the game's is touched).
const card = await (async () => {
  const page = await browser.newPage();
  try {
    return await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return null;
      const names = gl.getExtension('WEBGL_debug_renderer_info');
      return String(gl.getParameter(names ? names.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    });
  } finally { await page.close(); }
})();
tell(`the card as the browser names it: ${card ?? 'none (the browser gave no drawing context)'}; drawing asked for: ${drawing}`);
if (GPU && softwareCard(card)) tell('--gpu was asked for and the browser gave a SOFTWARE card: this machine has no other; every time below is the software card\'s');
tell(`the ride's own level ${LEVEL ?? 'unnamed'}: ${AHEAD.length} file${AHEAD.length === 1 ? '' : 's'} of the next level's groups may be fetched ahead inside it`);
tell(`the built page of dist/, ${version ?? 'the machine\'s browser'}; the ride ${RIDE}; a picture every ${EVERY === 1 ? 'step' : `${EVERY} steps`}; the window's small copy ${SIDE} px the longer side`);

async function ride(name) {
  const win = windows.find(([n]) => n === name)?.[1];
  if (!win) { say(false, `${name}: no judged window of that name (${windows.map(([n]) => n).join(', ')})`); return; }
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  await context.addInitScript(`(${String(recorder)})(window, ${JSON.stringify(KEEP)});`);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  // What the console says, with when: before the ride's first step, inside the ride, after its end.
  const lines = [];
  let when = 'before the ride\'s first step';
  // The library warns in a group: its head says of what, the warning under it is where. The heads are kept open in their order.
  const heads = [];
  page.on('console', (m) => {
    const type = m.type();
    if (type === 'endGroup') { heads.pop(); return; }
    lines.push({ type, text: m.text(), when, under: heads.at(-1) });
    if (type.startsWith('startGroup')) heads.push(m.text().replace(/%c/g, ''));
  });
  const from = Date.now();
  try {
    await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
    // The window's family as the game tells it, then the SMALLEST copy of the window's shape that the game's own
    // rule tells the same family of, at one pixel a point as a player's window is (the lead's order of Dec 5,
    // 2026, 2:04 PM MT; programs-made.mjs `leastOf`). No family is forced: the page's rule is asked, copy by copy.
    const own = await page.evaluate(async () => {
      await window.showcase.ready;
      return window.showcase.layout().family;
    });
    const laid = { touch: null };
    const named = (copy) => page.evaluate(({ copy, own }) => {
      for (const touch of [false, true]) {
        window.showcase.setWindow({ ...copy, touch, deviceScale: 1 });
        if (window.showcase.layout().family === own) return touch;
      }
      return null;
    }, { copy, own }).then((touch) => { laid.touch = touch; return touch !== null; });
    const asked = smallOf(win, SIDE);
    const small = await leastOf(win, SIDE, named);
    if (small === null) { say(false, `${name}: no copy of its shape up to the window itself is of the family ${own} at one pixel a point: nothing was ridden`); return; }
    // The last copy asked may not be the one kept: the kept one is laid again.
    if (!(await named(small))) { say(false, `${name}: its small copy of ${small.width} by ${small.height} is not of the family ${own} when laid again: nothing was ridden`); return; }
    if (small.width !== asked.width || small.height !== asked.height) tell(`${name}: its small copy is ${small.width} by ${small.height}, the smallest of its shape that the rule names ${own} at one pixel a point (${asked.width} by ${asked.height} is another family's): ${((small.width * small.height) / (asked.width * asked.height)).toFixed(1)} times the pixels`);
    const family = { own, touch: laid.touch };
    const info = await page.evaluate(async ({ ride, keep }) => {
      const replay = await window.showcase.loadReplay(ride);
      window[keep].screen = window.showcase.screen().id;
      await window.showcase.renderGame();
      window[keep].look();
      return { steps: replay.steps, at: window.showcase.run().step, layout: window.showcase.layout() };
    }, { ride: GIVEN, keep: KEEP });
    const want = STEPS === null ? info.steps : Math.min(STEPS, info.steps);
    let now = { step: info.at, ended: false, pictures: 1 };
    // The console's lines come to the command a turn after the page said them: one turn is waited before the word changes.
    await page.evaluate(() => new Promise((done) => { setTimeout(done, 0); }));
    when = 'inside the ride';
    while (now.step < want && !now.ended) {
      const chunk = await page.evaluate(async ({ keep, to, every, afterEnd }) => {
        const seen = window[keep];
        // The screen told before a picture; a screen other than the one told last is another showing.
        const tellScreen = () => { const id = window.showcase.screen().id; if (id !== seen.screen) seen.showing += 1; seen.screen = id; };
        let pictures = 0;
        let run = window.showcase.run();
        while (run.step < to && run.end === null) {
          run = window.showcase.advance(1);
          seen.step = run.step;
          seen.ended = run.end !== null;
          if (run.step % every !== 0 && run.end === null) continue;
          tellScreen();
          // The picture's time by the page's own clock, drawing and the card's end of it (told, never judged).
          const from = performance.now();
          await window.showcase.renderGame();
          (seen.times ??= []).push({ step: run.step, ms: Math.round(performance.now() - from), screen: seen.screen });
          seen.look();
          pictures += 1;
        }
        // The ride's end: the pictures of the screen that follows are told apart, and are no fault of the ride.
        if (run.end !== null) for (let n = 0; n < afterEnd; n += 1) { tellScreen(); await window.showcase.renderGame(); seen.look(); pictures += 1; }
        return { step: run.step, ended: run.end !== null, pictures };
      }, { keep: KEEP, to: Math.min(want, now.step + CHUNK), every: EVERY, afterEnd: AFTER_END });
      now = { step: chunk.step, ended: chunk.ended, pictures: now.pictures + chunk.pictures };
      tell(`${name}: step ${now.step} of ${want}, ${now.pictures} pictures, ${Math.round((Date.now() - from) / 1000)} s`);
    }
    when = 'at the ride\'s end or after it';
    const { list, sends, asks, firsts, times } = await page.evaluate((keep) => ({ list: window[keep].list, sends: window[keep].sends, asks: window[keep].asks, firsts: window[keep].firsts, times: window[keep].times ?? [] }), KEEP);
    const judged = judge(list);
    const files = sortOf(sends.filter((row) => row.kind === FILE));
    const net = sortOf(asks);
    const bytesOf = (rows) => rows.reduce((sum, row) => sum + row.bytes, 0);
    const where = `${name} (${family.own}, ${info.layout.widthPx} by ${info.layout.heightPx}), ${now.step} steps of ${info.steps}${now.ended ? ', to the ride\'s end' : ''}, ${now.pictures} pictures, ${Math.round((Date.now() - from) / 1000)} s`;
    for (const p of judged.before) tell(`${name}: before the ride: ${lineOf(list, list.indexOf(p))}`);
    for (const p of judged.after) tell(`${name}: after the ride's end: ${lineOf(list, list.indexOf(p))}`);
    say(faults.length === 0, `${name}: the page threw nothing${faults.length ? `: ${faults.slice(0, 3).join(' | ')}` : ''}`);
    const notes = lines.filter(driverNote);
    if (notes.length > 0) tell(`${name}: ${notes.length} note${notes.length === 1 ? '' : 's'} of the card's driver on its own speed (no fault of the page), the first: ${lineOfSaid(notes[0])}`);
    for (const row of said(lines)) say(false, `${name}: ${lineOfSaid(row)}`);
    say(said(lines).length === 0, `${name}: the page's console warned of nothing and told of no error (${lines.length} line${lines.length === 1 ? '' : 's'} said in all)`);
    say(!judged.blind, `${name}: the recorder saw the card: ${judged.before.length} program${judged.before.length === 1 ? '' : 's'} made before the ride's first step${judged.blind ? ' (none: the count below proves nothing)' : ''}`);
    say(now.step >= want, `${name}: the ride was ridden as far as asked (${now.step} of ${want} steps)`);
    // The words of each showing: told, not judged (the lead's ruling of Dec 5, 2026, 1:47 AM MT).
    const shown = wordsShown(sends);
    // The bytes of words are those of the window the ride is drawn in: the small copy's, unless --side is the window's own.
    const sized = `in the window as drawn, ${info.layout.widthPx} by ${info.layout.heightPx}`;
    for (const one of shown) tell(`${name}: words (${sized}): ${lineOfShowing(one)}`);
    for (const screen of [...new Set(shown.map((one) => one.screen))]) {
      const own = shown.filter((one) => one.screen === screen);
      tell(`${name}: words of ${screen} in all (${sized}): ${own.length} showing${own.length === 1 ? '' : 's'}, ${own.reduce((sum, one) => sum + one.sends, 0)} textures sent, ${megabytes(bytesOf(own))}; the most of one showing ${megabytes(Math.max(...own.map((one) => one.bytes)))}`);
    }
    for (const row of files.after) tell(`${name}: after the ride's end: ${lineOfSend(row)}`);
    for (const row of net.after) tell(`${name}: after the ride's end: ${lineOfAsk(row)}`);
    say(files.before.length > 0, `${name}: the recorder saw the pictures: ${files.before.length} texture${files.before.length === 1 ? '' : 's'} from picture files, ${megabytes(bytesOf(files.before))}, sent before the ride's first step${files.before.length === 0 ? ' (none: the count below proves nothing)' : ''}`);
    say(net.before.length > 0, `${name}: the recorder saw the net: ${net.before.length} file${net.before.length === 1 ? '' : 's'} asked before the ride's first step${net.before.length === 0 ? ' (none: the count below proves nothing)' : ''}`);
    for (const row of files.inside) say(false, `${name}: A PICTURE FILE SENT INSIDE THE RIDE: ${lineOfSend(row)}`);
    say(files.inside.length === 0, `${name}: ${files.inside.length === 0 ? 'no texture from a picture file is sent to the card inside the ride' : `${files.inside.length} texture${files.inside.length === 1 ? '' : 's'} from picture files, ${megabytes(bytesOf(files.inside))}, sent to the card inside the ride`}`);
    // Told, and a fault only where the net is judged (--net=judged).
    const sayNet = (ok, text) => (NET_JUDGED ? say(ok, text) : tell(`${text}${ok ? '' : ' (TOLD, NOT JUDGED: --net=judged makes it a fault)'}`));
    const { ahead, faults: strays } = aheadOf(net.inside, AHEAD);
    for (const row of ahead) tell(`${name}: fetched ahead of the next level inside the ride (allowed): ${lineOfAsk(row)}`);
    for (const row of strays) sayNet(false, `${name}: ASKED OF THE NET INSIDE THE RIDE: ${lineOfAsk(row)}`);
    const letBy = ahead.length === 0 ? '' : ` but the ${ahead.length} of the next level's groups fetched ahead, ${bytesOf(ahead)} bytes`;
    sayNet(strays.length === 0, `${name}: ${strays.length === 0 ? `no file is asked of the net inside the ride${letBy}` : `${strays.length} file${strays.length === 1 ? '' : 's'}, ${bytesOf(strays)} bytes, asked of the net inside the ride${letBy}`}`);
    // THE FIRST TELLING MARK OF A PAGE (the lead's order of Dec 10, 2026, 9:50 AM MT; floor reader 10's reading of 11:33 AM MT):
    // what the card does for the first time inside the ride, with the picture that did it. Told, and a fault only
    // where the firsts are judged (--firsts=judged): the scene's cure (its warming before the first step) is not on main.
    const first = judgeFirsts(firsts);
    const sayFirst = (ok, text) => (FIRSTS_JUDGED ? say(ok, text) : tell(`${text}${ok ? '' : ' (TOLD, NOT JUDGED: --firsts=judged makes it a fault)'}`));
    say(!first.blind, `${name}: the recorder saw the card's firsts: ${first.before.length} before the ride's first step${first.blind ? ' (none: the count below proves nothing)' : ''}`);
    const turnedOn = first.faults.filter((row) => row.kind === TEST);
    const firstAsked = first.faults.filter((row) => row.kind === ASK);
    for (const row of turnedOn) {
      sayFirst(false, `${name}: A TEST OF THE CARD FIRST TURNED ON INSIDE THE RIDE: ${lineOfFirst(row)}`);
      const timed = timeAt(times, row.step);
      if (timed !== null) tell(`${name}: the picture of that first: ${lineOfTimeAt(timed)}`);
    }
    // The questions first asked inside the ride, a step a line (a picture that writes the dim's bit or opens the
    // wash's gate for the first time asks a handful at once): the cause is the fault, the picture's time is told.
    const askedAt = [...new Set(firstAsked.map((row) => row.step))];
    for (const step of askedAt) {
      sayFirst(false, `${name}: A QUESTION OF THE CARD FIRST ASKED INSIDE THE RIDE: ${lineOfAsks(firstAsked.filter((row) => row.step === step))}`);
      const timed = timeAt(times, step);
      if (timed !== null) tell(`${name}: the picture of those questions: ${lineOfTimeAt(timed)}`);
    }
    // What was built inside the ride, a step a line: how many frames and stores, and the picture that built them.
    for (const step of [...new Set(first.built.map((row) => row.step))]) {
      const rows = first.built.filter((row) => row.step === step);
      const stores = rows.filter((row) => row.kind === STORE);
      const timed = timeAt(times, step);
      tell(`${name}: built inside the ride at step ${step}, screen ${rows[0].screen}: ${rows.length - stores.length} frame${rows.length - stores.length === 1 ? '' : 's'}, ${stores.length} store${stores.length === 1 ? '' : 's'}${stores.length === 0 ? '' : ` (${stores.map((row) => row.what).join('; ')})`}${timed === null ? '' : `; ${lineOfTimeAt(timed)}`}`);
    }
    for (const row of first.after) tell(`${name}: after the ride's end: ${lineOfFirst(row)}`);
    sayFirst(turnedOn.length === 0, `${name}: ${turnedOn.length === 0 ? 'no test of the card is turned on for the first time inside the ride' : `${turnedOn.length} test${turnedOn.length === 1 ? '' : 's'} of the card first turned on inside the ride`}`);
    sayFirst(firstAsked.length === 0, `${name}: ${firstAsked.length === 0 ? 'no question of the card is asked for the first time inside the ride' : `${firstAsked.length} question${firstAsked.length === 1 ? '' : 's'} of the card first asked inside the ride, in ${askedAt.length} picture${askedAt.length === 1 ? '' : 's'}`}`);
    for (const p of judged.inside) {
      say(false, `${name}: MADE INSIDE THE RIDE: ${lineOf(list, list.indexOf(p))}`);
      const timed = timeAt(times, p.step);
      if (timed !== null) tell(`${name}: the picture that made it: ${lineOfTimeAt(timed)}`);
    }
    for (const row of timesByScreen(times)) tell(`${name}: ${lineOfTimes(row)}`);
    say(judged.inside.length === 0, `${where}: ${judged.inside.length === 0 ? 'no program of the card is made inside the ride' : `${judged.inside.length} program${judged.inside.length === 1 ? '' : 's'} of the card made inside the ride`}`);
  } finally {
    await context.close();
  }
}

try {
  for (const name of names) await ride(name);
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'programs: PASS' : 'programs: FAIL');
process.exit(bad === 0 ? 0 : 1);
