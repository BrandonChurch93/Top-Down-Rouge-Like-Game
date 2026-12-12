// node tests/app/import-paste-page-check.mjs [--window=<name>]
// ON THE BUILT PAGE THE BOX OF IMPORT SAVE TAKES A CODE: BY THE BROWSER'S OWN PASTE, AND BY A PRESS OF THE BOX
// (the lead's row of Dec 10, 2026, 7:00 PM MT, on floor reader 7's finding: "Settings, Import save code takes no
// code: the box opens, nothing can enter, CONTINUE never lights").
//
// MEASURED BY ITS WRITER, Dec 10, 2026 (the built page, a browser without a head drawing by software, the two
// windows below): on the commit before the cure (the hands as stand-ins, no listener) 9 FAIL of 24 lines, each
// "the box holds the clipboard's words", "CONTINUE takes a press" or "the preview stands" of a KEYS or a PRESS
// round; on the cure 24 PASS of 24.
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.69, Import save code: "Opens paste box, validates ... then shows
// Import preview ... before Confirm or Cancel (Exact Rules H8)". game-plan/SCREENS-menus.md l.547: "a paste
// box"; "`CONTINUE`, dimmed while the box is empty".
//
// WHY A CHECK OF THE PAGE: the core's door (`Core.paste`) and the page's hands (src/app/code-hand.ts) are held
// under Node (tests/app/import-save-takes-a-code.test.ts, tests/app/import-paste-hand.test.ts) with a made
// clipboard. That the page HEARS the browser's paste, leaves Ctrl+V to the browser, and asks the browser's own
// clipboard at a press of the box is src/app/game.ts's, and no test under Node holds it.
//
// THE ROAD: the built page driven by its doors (mode=capture, a save of the page), in the window as its device
// opens it (tests/app/true-window.mjs). The Settings are opened from the Title and their Save group shown, by
// the doors. `Export save code` is pressed by the door: the page itself lays its code on the clipboard (the
// browser is told to allow it). `Import save code` is pressed by the door. Then, each in a page of its own:
//   KEYS    the browser's own paste chord, and nothing else;
//   PRESS   the mouse on the middle of the box (the computer), a finger on it (the phone), and nothing else;
//   REFUSED the same press in a browser that was NOT told to allow the reading.
//
// THE PROOF HOLDS WHEN:
//   1. before: Import Save stands, the box empty, CONTINUE takes no press;
//   2. KEYS and PRESS: after it the box holds the clipboard's words (without what stood about them), CONTINUE
//      takes a press, and after CONTINUE (by the door) the preview stands;
//   3. REFUSED: after the press the box is empty still, CONTINUE takes no press, Import Save stands;
//   4. the page threw nothing.
// NOT HELD: typed letters (not built: a fork the app's builder carries to the lead); the controller; Safari and
// Firefox (their own askings of a reading); a player who has laid V on a key of the page.
//
// WHAT THE RIDE SHOWED OF THIS BROWSER (MEASURED by the rounds above passing): without a head it sends a paste
// to a page whose focus is on no box of words, and a page opened this way holds the focus the clipboard asks.
// NOT KNOWN: whether a browser not told to allow the reading refuses it at once or leaves it unanswered; either
// way the box must stand as it was, and that alone is asked. The REFUSED round passes on the commit before the
// cure too (nothing asks the clipboard there): it guards the cure, it is no red of its own.
// NOT MEASURED BY THIS FILE: that a phone's browser gives the clipboard to a finger's lift (src/app/code-hand.ts
// `asksAtLift`): this browser reads the clipboard wherever it was told to allow it.
// No number of the game is typed: the boxes are read from the page's doors.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { trueWindow } from './true-window.mjs';

/** The check's own patience (no number of the game): the pause after a press, in ms, and how often a group is tried. */
const SETTLE_MS = 400;
const HALF = 2;
/** The windows and how each presses the box. */
const WINDOWS = { wide: 'mouse', phoneUpright: 'finger' };
const ROUNDS = ['keys', 'press', 'refused'];
const ALLOWED = ['clipboard-read', 'clipboard-write'];
const GEAR = 'settings', IMPORT = 'menu.settings.import', EXPORT = 'menu.settings.export';
const TAB = 'menu.settings.group_';
const SCREEN = 'import_save', BOX = 'paste_box', CONTINUE = 'menu.common.continue';
const CHORD = 'ControlOrMeta+V';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.keys(WINDOWS) : [arg('window')];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, line) => { if (!ok) bad += 1; console.log(`import-paste: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };
console.log(`import-paste: drawing with ${drawing}`);

try {
  for (const name of windows) {
    const how = WINDOWS[name] ?? 'mouse';
    for (const round of ROUNDS) {
      // The keys' round is the computer's: a phone has no paste chord.
      if (round === 'keys' && how !== 'mouse') continue;
      const context = await browser.newContext(trueWindow(name).context);
      // The page's own Export needs the writing in every round; the reading is told allowed in all but the refused.
      await context.grantPermissions(round === 'refused' ? ['clipboard-write'] : ALLOWED, { origin: new URL(site.url).origin });
      const page = await context.newPage();
      const thrown = [];
      page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
      await page.goto(`${site.url}?mode=capture&window=${name}&scene=game&save=page`);
      await page.evaluate(async () => { await window.showcase.ready; });
      await page.bringToFront();

      // The Settings from the Title, the Save group, Export (the code on the clipboard), Import: by the doors.
      const opened = await page.evaluate(async ({ settle, gear, tab, exp, imp, canRead }) => {
        const g = window.game;
        const wait = () => new Promise((next) => setTimeout(next, settle));
        g.core.act(gear); await wait(); await g.draw();
        for (const id of g.controls().map((c) => c.id).filter((id) => id.startsWith(tab))) {
          if (g.controls().some((c) => c.id === exp)) break;
          g.core.act(id); await wait(); await g.draw();
        }
        g.core.act(exp); await wait(); await g.draw();
        const code = canRead ? await navigator.clipboard.readText().catch(() => '') : null;
        g.core.act(imp); await wait(); await g.draw();
        return { code };
      }, { settle: SETTLE_MS, gear: GEAR, tab: TAB, exp: EXPORT, imp: IMPORT, canRead: round !== 'refused' });
      const read = () => page.evaluate(async ({ settle, box, go }) => {
        const g = window.game;
        await new Promise((next) => setTimeout(next, settle));
        await g.draw();
        const c = document.querySelector('canvas'); const r = c.getBoundingClientRect();
        const view = g.core.view() ?? {};
        return {
          id: g.screen().id, moment: g.screen().moment, pasted: view.pasted ?? null, preview: (view.facts ?? null) !== null,
          box: g.controls().find((k) => k.id === box) ?? null, go: g.controls().find((k) => k.id === go) ?? null,
          canvas: { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height },
        };
      }, { settle: SETTLE_MS, box: BOX, go: CONTINUE });
      /** The middle of a box of the canvas's own dots, in the page's points. */
      const middle = (box, canvas) => ({
        x: canvas.x + ((box.x + box.width / HALF) * canvas.width) / canvas.dotsWide,
        y: canvas.y + ((box.y + box.height / HALF) * canvas.height) / canvas.dotsHigh,
      });

      const before = await read();
      const empty = (at) => at.id === SCREEN && at.pasted === '' && at.go !== null && at.go.enabled === false;
      say(empty(before) && before.box !== null && before.box.enabled === true, `${name}, ${round}: Import Save stands (${before.id}/${before.moment}), the box empty, CONTINUE dim`);
      if (round !== 'refused') say(typeof opened.code === 'string' && opened.code.trim().length > 0, `${name}, ${round}: the page's Export laid a code on the clipboard (${opened.code === null ? 'not read' : `${opened.code.length} letters`})`);
      if (!empty(before) || before.box === null) { await context.close(); continue; }

      if (round === 'keys') await page.keyboard.press(CHORD);
      else {
        const at = middle(before.box, before.canvas);
        if (how === 'finger') await page.touchscreen.tap(at.x, at.y); else await page.mouse.click(at.x, at.y);
      }
      const after = await read();
      if (round === 'refused') {
        say(empty(after), `${name}, refused: after the press the box stands as it was (${after.id}/${after.moment}, ${after.pasted === '' ? 'empty' : 'NOT empty'}, CONTINUE ${after.go?.enabled ? 'LIT' : 'dim'})`);
      } else {
        const code = (opened.code ?? '').trim();
        say(after.id === SCREEN && code.length > 0 && after.pasted === code, `${name}, ${round}: the box holds the clipboard's words (${after.pasted === null ? 'no view' : `${after.pasted.length} letters of ${code.length}`})`);
        say(after.go !== null && after.go.enabled === true, `${name}, ${round}: CONTINUE takes a press`);
        await page.evaluate((go) => { window.game.core.act(go); }, CONTINUE);
        const shown = await read();
        say(shown.id === SCREEN && shown.preview, `${name}, ${round}: after CONTINUE the preview stands (${shown.id}/${shown.moment})`);
      }
      say(thrown.length === 0, `${name}, ${round}: the page threw nothing${thrown.length ? `: ${thrown.slice(0, HALF).join(' | ')}` : ''}`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'import-paste: PASS' : `import-paste: FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
