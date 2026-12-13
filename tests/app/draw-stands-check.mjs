// node tests/app/draw-stands-check.mjs [--window=<name>|all] [--looks=<screen>|all] [--between=<screen>/<moment>] [--told=<count>] [--text=<100|125|150>] [--one-page]
// ONE draw() DRAWS THE SCREEN THAT STANDS (row O2984). On the BUILT PAGE, in the driven drive, a look is opened as the
// road shows it (window.game.openLive) and `await window.game.draw()` is called ONCE. The door's own word for that
// call (src/app/game.ts, in `draw`): "A layout asked for is waited for, so the picture drawn is the screen that
// stands." So after that one call:
//   (1) the items the page has composed (`globalThis.__composed`, the door of the driven page) are the items it holds
//       after a second draw() with nothing opened between; and
//   (2) the picture on the stage is the picture after that second draw(), pixel for pixel.
// A still, a sheet or a check that takes one draw() of a look reads the screen BEFORE it where either fails.
// HOW IT WAS FOUND (floor reader 9, Dec 10, 2026, the 282 looks of row O2487 over 319048f1): the check of the words'
// middles (tests/ui/words-middle-page-check.mjs) could not read one look in each window, "the look with its words and
// the look without were not composed alike": a look of the chest's peak opened as the road shows it
// (`chest/chest_peak_one`, or `chest/chest_peak_five` where that came first). MEASURED on main caf5e0f3, four
// windows: in that one draw() the page waits twice in a row on one thing each, where every look that holds waits
// once; the items are still those of the screen shown before, and nearly every pixel of the picture is that
// screen's. A second draw() lays the look. Whether it shows hangs on what the page opened before: after the fixed
// moment of the same name, or after `chest/chest_lands` as the road shows it, the look waits once and holds.
// SO EVERY LOOK IS OPENED IN A PAGE OF ITS OWN, loaded anew, after one fixed moment of another screen: a look is
// judged as the first the page opens as the road shows it, and no look hides behind the ones before it. With
// `--one-page` the looks of a window are opened one after another in one page, in the page's own order (quicker;
// MEASURED on main: all 13 looks of the chest hold so, the fault hidden by the order).
// RED ON MAIN caf5e0f3 (MEASURED Dec 10, 2026, 11:41 to 11:45 PM MT, software drawing): in each of the four windows
// 10 of the chest's 13 looks hold and three do not, `chest_peak_five`, `chest_peak_one`, `chest_peak_three`. GREEN ON
// THE WIDE WINDOW, 13 of 13, in a scratch that was never committed (the same night): the loop of `draw` that lays
// the screen and waits, l.2003, given a fixed count of turns in the place of `i <= pending.size + 1`, a bound read
// when the wait has just emptied `pending`, so that after a second wait in a row the screen is not laid again. The
// cure is its owner's to choose; that scratch is only how the line was told.
// WHAT THIS CHECK DOES NOT DO: it names no cure and reads nothing inner; it does not say which two things the page
// waited for. A look whose picture moves from one draw() to the next by the page's own design would fail clause (2)
// with clause (1) held: none was met among the chest's looks (MEASURED, four windows).
// EVERY SCREEN, MEASURED on main caf5e0f3 (Dec 11, 2026, 12:34 to 1:53 AM MT, software drawing, `--looks=all`, Text 100,
// each look in a page of its own after the fixed moment `abandon_confirm/abandon`, or after the first moment of another
// screen for that screen's own looks): wide 282 of 285 looks hold, iPad 284 of 287, upright phone 283 of 286, sideways
// phone 284 of 287; the three that do not are the chest's three peaks above, in every window, and no other look of the
// 45 to 47 screens. Seven moments in each window show another screen as the road shows them and are not judged.
// AT TEXT 125 AND 150, the chest's 13 looks (`--looks=chest --text=<size>`, MEASURED 1:55 to 2:02 AM MT the same night): the
// looks that do not hold are again peaks of the chest and no other, but not the same in every window: at 125 wide and iPad
// five, one and three, upright phone one, sideways phone five and three; at 150 wide five, one and three, iPad one and three,
// upright phone one, sideways phone five and three.
// EVERY SCREEN AT TEXT 125 AND 150 (`--looks=all --text=<size>`, MEASURED on main caf5e0f3 Dec 11, 2026, 2:21 to 5:25 AM MT,
// software drawing, a window at a time, exit 1 each; the ride stood still from 3:04 to 3:20 AM for a ride lent to the landing
// builder): at 125 wide 282 of 285 looks hold, iPad 284 of 287, upright phone 285 of 286, sideways phone 285 of 287; at 150
// wide 282 of 285, iPad 285 of 287, upright phone 285 of 286, sideways phone 285 of 287. The looks that do not hold are the
// chest's peaks named above for that size and window, the same ones, and no other look of any screen; the page threw nothing.
// NOT RUN: another screen shown before the look (whether a look holds hangs on it, above).
// The looks: by default every moment of the screen `chest` the page has a layout for; `--looks=<screen>` another
// screen's; `--looks=all` every moment of every screen (a page a look: long).
// It reads the game through window.game (src/contracts/game.ts) and the driven page's door `__composed`, nothing inner.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';

const arg = (name, none) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? none;
const WINDOW = arg('window', 'all');
const LOOKS = arg('looks', 'chest');
const BETWEEN = arg('between', null);
const ONE_PAGE = process.argv.includes('--one-page');
// The Text size the page is set to before a look is opened (the page's own when not asked).
const TEXT = arg('text', null);
// The page's picture is the browser's own at one device pixel a pixel, as the other checks of the built page take it.
const VIEW = { width: 1280, height: 720 };
// How many looks that fail are told line by line in a window; the rest are counted (`--told=<count>` tells more).
const TOLD_MOST = Number(arg('told', '12'));

const judged = Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name);
const windows = WINDOW === 'all' ? judged : [WINDOW];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`draw-stands: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** In the page: open `look` as the road shows it after the screen `between`, draw ONCE, read; draw again, read. */
const once = ([between, look]) => (async () => {
  const stage = document.getElementById('stage');
  const pad = document.createElement('canvas');
  const picture = () => {
    pad.width = stage.width; pad.height = stage.height;
    const c = pad.getContext('2d', { willReadFrequently: true });
    c.drawImage(stage, 0, 0);
    return c.getImageData(0, 0, pad.width, pad.height).data;
  };
  const items = () => JSON.stringify(globalThis.__composed?.items ?? null);
  const words = () => (globalThis.__composed?.items ?? []).filter((it) => it.kind === 'text').map((it) => it.text);
  window.game.openScreen(between[0], between[1]);
  await window.game.draw();
  const before = items();
  window.game.openLive(look[0], look[1]);
  await window.game.draw();
  const shows = window.game.screen();
  const one = items(), oneCount = globalThis.__composed?.items.length ?? 0, oneWords = words().slice(0, 3), onePicture = picture();
  await window.game.draw();
  const two = items(), twoCount = globalThis.__composed?.items.length ?? 0, twoWords = words().slice(0, 3), twoPicture = picture();
  let differ = onePicture.length === twoPicture.length ? 0 : -1;
  if (differ === 0) for (let p = 0; p < onePicture.length; p += 4) if (onePicture[p] !== twoPicture[p] || onePicture[p + 1] !== twoPicture[p + 1] || onePicture[p + 2] !== twoPicture[p + 2] || onePicture[p + 3] !== twoPicture[p + 3]) differ += 1;
  return { shows: `${shows.id}/${shows.moment}`, alike: one === two, stillBefore: one === before, oneCount, twoCount, oneWords, twoWords, differ, pixels: onePicture.length / 4 };
})();

try {
  for (const name of windows) {
    const errors = [];
    /** A page of the built game in this window, loaded anew. */
    const fresh = async () => {
      const context = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 1 });
      const page = await context.newPage();
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
      await page.evaluate(async () => { await window.showcase.ready; });
      if (TEXT !== null) await page.evaluate((pct) => { window.game.setTextSize(pct); }, Number(TEXT));
      return { context, page };
    };
    let at = await fresh();
    const moments = (await at.page.evaluate(() => window.game.moments())).map((m) => m.split('/'));
    const looks = moments.filter(([id]) => LOOKS === 'all' || id === LOOKS);
    if (looks.length === 0) { say(false, `${name}: the page has no moment of the screen ${LOOKS}`); await at.context.close(); continue; }
    let opened = 0, held = 0;
    const other = [], failed = [];
    for (const look of looks) {
      // The screen shown between: a fixed moment of ANOTHER screen (the first the page names, or the one asked for).
      const between = BETWEEN !== null && BETWEEN.split('/')[0] !== look[0] ? BETWEEN.split('/') : moments.find(([id]) => id !== look[0]);
      if (!ONE_PAGE && look !== looks[0]) { await at.context.close(); at = await fresh(); }
      let got;
      try { got = await at.page.evaluate(once, [between, look]); } catch (e) { got = { fault: String(e.message ?? e).slice(0, 160) }; }
      if (got.fault !== undefined) { failed.push(`${look.join('/')}: not drawn: ${got.fault}`); continue; }
      // A moment the road does not show as asked (it shows another screen) is named and not judged: no look of this check.
      if (got.shows !== look.join('/')) { other.push(`${look.join('/')} shows ${got.shows}`); continue; }
      opened += 1;
      if (got.alike && got.differ === 0) { held += 1; continue; }
      const composedLine = got.alike ? 'the items composed are alike' : `after ONE draw() ${got.oneCount} items composed (first words ${JSON.stringify(got.oneWords)})${got.stillBefore ? ', THE ITEMS OF THE SCREEN SHOWN BEFORE' : ''}; after a second ${got.twoCount} (${JSON.stringify(got.twoWords)})`;
      const pictureLine = got.differ < 0 ? 'the two pictures are not of one size' : `${got.differ} of ${got.pixels} pixels of the picture differ between the two`;
      failed.push(`${look.join('/')} (as the road shows it, after ${between.join('/')}): ${composedLine}; ${pictureLine}`);
    }
    say(opened > 0, `${name}${TEXT === null ? '' : ` at Text ${TEXT}`}: ${opened} of ${looks.length} looks of ${LOOKS === 'all' ? 'every screen' : `the screen ${LOOKS}`} opened as the road shows them, ${ONE_PAGE ? 'one after another in one page' : 'each in a page of its own'}, each drawn once and once more (${other.length} show another screen and are not judged${other.length > 0 ? `: ${other.slice(0, 4).join('; ')}${other.length > 4 ? '; ...' : ''}` : ''})`);
    say(failed.length === 0, `${name}: (1) (2) after ONE draw() the items composed and the picture are those after a second: ${held} of ${opened} looks${failed.length === 0 ? '' : `; ${failed.length} do not hold`}`);
    for (const line of failed.slice(0, TOLD_MOST)) console.log(`draw-stands:        ${name}: ${line}`);
    if (failed.length > TOLD_MOST) console.log(`draw-stands:        ${name}: and ${failed.length - TOLD_MOST} more`);
    say(errors.length === 0, `${name}: the page threw nothing${errors.length === 0 ? '' : `: ${errors.slice(0, 3).join(' | ')}`}`);
    await at.context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`draw-stands: drawn by ${drawing}`);
console.log(bad === 0 ? 'draw-stands: PASS' : 'draw-stands: FAIL');
process.exit(bad === 0 ? 0 : 1);
