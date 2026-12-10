// node tests/app/net-gone-press-check.mjs [window=<name>]      (after `npm run build`)
// THE NET GONE AT A PLAYER'S OWN PRESS OF A RIDE, ON A PAGE (work/OWED.md O1494, the lead's words of Dec 5, 2026,
// 6:08 AM MT: "the net gone at a players own press held in Node and not on a page"; O1522, the app's builder's
// own list: "NOT MEASURED ON A PAGE: the net gone AT THE PRESS of a ride by a player's own press (pick 3: the
// plate of the land)").
//
// THE RULE. R119 (the lead's ruling of Dec 4, 2026, 2:58 PM MT; src/app/core.ts, `atPress`): "(a) At the press
// that starts a level, every pack that level draws from ... must stand ... If it still does not stand the level
// does not start and nothing of a ride is written. (b) Then your plate of the kit's own parts stands over the
// screen before ... TRY AGAIN asks the door again, as often as pressed." src/app/forms.ts, PICK 3: "A RIDE WHOSE
// LAYOUTS DO NOT COME AT ITS PRESS does not begin: the page answers the core as for a land that did not load
// (... the plate's words: "This land could not be loaded. Nothing is lost.")".
//
// Held in Node: tests/app/forms.test.ts ("where they do not come the answer is false, the state owed, and a
// press asks at once"), tests/app/land-gate.test.ts, tests/ui/land-refused.test.ts. Held on a page for a device
// that takes no sheet, the net there: tests/app/page-check.mjs `only=refused` (1, 1b, 1c). NOT held anywhere:
// the net itself gone at the press, where the plate's own form is a file of the site like every layout
// (src/ui/land-refused.ts `PLATE_FORM`; src/app/game.ts asks it through the forms' door when the plate is to stand).
//
// WHAT IS HELD HERE, in each reference window (the page driven: it draws when asked), by a player's own press
// (a click of the mouse through the page's listeners; `pressControl` is a tool's door and waits for no land):
//  1. the Title stands, the net is cut and proved cut, RIDE is clicked: no ride stands, none is counted, and the
//     core's screen is the plate's (R119 (a));
//  2. THE PLATE STANDS, the net still gone: its two controls, TRY AGAIN and the way back, take a press, and no
//     third (R119 (b));
//  3. the net back, TRY AGAIN by a click: the ride begins.
// RED ON MAIN 57b00891 (runner 4, Dec 10, 2026, MEASURED on the built page in the four windows): 1 holds; at 2
// the plate is never laid while the net is gone: the Title's picture stays with the loading line under RIDE
// ("Loading the land 32%"), NO control takes a press, and the plate's form (`layouts-<family>-save_notices-*.js`)
// is asked again by the slowing clock; a key's Escape gives the Title back, a finger has no way. With the net
// back the plate comes when its clock next asks, and TRY AGAIN rides.
// How it is cured is the builder's (the plate's form held before a press can be made, or a plate that needs no
// file): nothing here asks which. The patience below is this check's own; no number of the game is typed.
import { existsSync } from 'node:fs';
import { launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';

const NAME = 'net-gone-press-check';
const want = process.argv.find((a) => a.startsWith('window='))?.slice('window='.length) ?? null;
if (!existsSync(at('dist', 'index.html'))) { console.log(`${NAME}: no built site: run npm run build first`); process.exit(1); }
const windows = Object.entries(config().windows).filter(([name, w]) => typeof w === 'object' && (want === null || name === want));
const site = await serveDist();
const { browser } = await launch();

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${NAME}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

const RIDE = 'menu.title.ride';
const PLATE = 'land_refused';
const AGAIN = 'land.try_again';
const BACK = 'back';
const PROBE = 'net-gone-press-probe';
/** The check's own patience, no number of the game: the pictures an answer is waited for, the pictures the plate is given to be laid, the wait for the Title. */
const ANSWER_PICTURES = 900;
const PLATE_PICTURES = 120;
const BACK_PICTURES = 1800;
const TITLE_MS = 20000;

for (const [name, size] of windows) {
  const context = await browser.newContext({ viewport: { width: size.width, height: size.height }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  /** The files asked of the site from the cut on, the probe apart. */
  const asks = [];
  let cutNow = false;
  page.on('request', (r) => { if (cutNow && !r.url().includes(PROBE)) asks.push(r.url().replace(site.url, '')); });
  const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
  await page.goto(`${site.url}?mode=capture&scene=game&window=${name}`);
  await run(async () => { await window.showcase.ready; await window.game.draw(); });
  await page.waitForFunction((id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled), RIDE, { timeout: TITLE_MS }).catch(() => null);
  // What the Title asks of itself has come before the net goes: the cut is of the press alone.
  await page.waitForLoadState('networkidle');
  await run(async () => { await window.game.draw(); });
  /** The net cut or given back, and proved: a file of the site asked by the page itself comes or does not. */
  const cut = async (off) => {
    await context.setOffline(off);
    cutNow = off;
    return run(async (probe) => { try { await fetch(`${location.pathname}?${probe}`, { cache: 'no-store' }); return true; } catch { return false; } }, PROBE);
  };
  /** A player's own press: a click in the middle of the control's box (tests/app/page-check.mjs, `only=refused`). */
  const click = async (id) => {
    const spot = await run((id) => {
      const c = document.getElementById('stage');
      const r = c.getBoundingClientRect();
      const k = window.game.controls().find((b) => b.id === id && b.enabled && !b.unseen);
      return k ? { x: r.left + ((k.x + k.width / 2) / c.width) * r.width, y: r.top + ((k.y + k.height / 2) / c.height) * r.height } : null;
    }, id);
    if (spot === null || spot.fault) return false;
    await page.mouse.click(spot.x, spot.y);
    return true;
  };
  /** Pictures until the door has answered the press. */
  const answered = () => run(async (most) => { const g = window.game; let n = 0; for (; n < most && g.core.asking(); n++) await g.draw(); await g.draw(); return n < most; }, ANSWER_PICTURES);
  /** Pictures until the plate's controls take a press, at the most `most`: how many were drawn, or null where they never did. */
  const plated = (most) => run(async ([most, id]) => {
    const g = window.game;
    for (let n = 0; n <= most; n++) { if (g.screen().id === id && g.controls().some((c) => c.enabled)) return n; await g.draw(); }
    return null;
  }, [most, PLATE]);
  const stands = () => run(async () => {
    const g = window.game;
    await g.draw();
    return { screen: g.screen().id, tick: g.state()?.clock.tick ?? null, runs: g.core.store.runsStarted(), refused: g.core.refused(), controls: g.controls().filter((c) => c.enabled).map((c) => c.id), texts: g.shownTexts().slice(-4) };
  });

  const before = await stands();
  const comes = await cut(true);
  const clicked = await click(RIDE);
  const answer = await answered();
  const at1 = await stands();
  say(comes === false && clicked && answer === true && at1.screen === PLATE && at1.tick === null && at1.runs === before.runs,
    `${name}: 1. the net gone, RIDE by a click: no ride stands, none is counted, and the screen is the plate's: ${JSON.stringify({ netComes: comes, clicked, answered: answer, screen: at1.screen, refused: at1.refused, tick: at1.tick, runs: [before.runs, at1.runs] })}`);
  const pictures = await plated(PLATE_PICTURES);
  const at2 = await stands();
  say(typeof pictures === 'number' && JSON.stringify(at2.controls) === JSON.stringify([AGAIN, BACK]),
    `${name}: 2. the plate stands with the net still gone, TRY AGAIN and the way back and no third (R119 (b)): ${JSON.stringify({ picturesUntilItsControls: pictures, of: PLATE_PICTURES, controls: at2.controls, shown: at2.texts, asked: asks.filter((url) => /save_notices/.test(url)).length, file: asks.find((url) => /save_notices/.test(url)) ?? null })}`);
  const back = await cut(false);
  const came = await plated(BACK_PICTURES);
  const again = await click(AGAIN);
  const second = await answered();
  const at3 = await stands();
  say(back === true && typeof came === 'number' && again && second === true && at3.tick !== null && at3.runs === before.runs + 1 && at3.refused === null,
    `${name}: 3. the net back, TRY AGAIN by a click: the ride begins: ${JSON.stringify({ netComes: back, picturesUntilThePlate: came, clicked: again, answered: second, screen: at3.screen, tick: at3.tick, runs: at3.runs })}`);
  say(faults.length === 0, `${name}: page faults: ${faults.length}${faults.length ? ` ${faults.join(' | ').slice(0, 300)}` : ''}`);
  await context.close();
}
await browser.close();
await site.close();
console.log(`${NAME}: ${bad === 0 ? 'ALL PASS' : bad + ' FAILED'}`);
process.exit(bad === 0 ? 0 : 1);
