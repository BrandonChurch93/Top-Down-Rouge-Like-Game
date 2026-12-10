// node tests/app/tool-door-press-page-check.mjs [--window=<name>] [--text=<pct>]
// A PRESS MADE BY THE TOOLS' DOOR BRINGS THE CONTROL PRESSED WHOLE INTO ITS LIST'S VIEW, AS A PRESS OF THE
// POINTER DOES (row O2834 of work/OWED.md). A FAILING CHECK ALONE, asked by the screens app builder, Dec 10,
// 2026, 3:07 PM MT: "the third helper's find, the tools' door `pressControl` of src/app/game.ts calls no
// `pressedOn`, so a press made by that door brings no list after it where the pointer's and the keys' roads do
// (seen on the Armoury's chips); a page check under tests/app". Written by floor reader 4; no file of src is
// touched by it.
//
// THE PLAN'S LINES:
//   game-plan/LEAD-RULINGS.md l.334, LR247 (19): "the chosen chip is brought into view".
//   game-plan/rulings/LR489.md l.454, (107) (b): "The lit chip is brought whole into view and clear of the fade."
// THE PAGE'S OWN WORD (src/app/game.ts, over the block that asks `pressedAt`): "AFTER A PRESS, whichever device
//   pressed: the control pressed is brought whole into its list's view, once, on the screen as it stands after
//   the press (rows O65 and O2663 ...)".
//
// WHY IT MATTERS THOUGH NO PLAYER PRESSES BY THE DOOR: every check and every tool of stills that presses by
// `pressControl` (tests/app/page-check.mjs, the dev pages of src/world) reads or pictures the page after the
// press; where the door leaves the list as it stood, what they read is a screen no player meets after the
// same press.
//
// THE ROAD (that of tests/app/codex-chips-page-check.mjs, whose ways are copied here; nothing is imported from
// it): the built page by its own clock (mode=live, a fresh save), in the window as its device opens it
// (tests/app/true-window.mjs), at each Text size of the rule (src/data/ui/rules.json `text_scales`; the door
// `setTextSize`). Each screen of the Codex is opened by the page's door at the first of its moments at which a
// row that moves sideways stands longer than its sight and holds controls: the ROWS ARE FOUND, none is named.
// For each chip of the row and each side at which the row can cut it, the mouse's wheel stands the row where a
// share of the chip lies out of sight at that side and the chip still takes a press. Then the chip is pressed,
// once by each road, each from the same place made anew:
//   the mouse: a click on the part of the chip that shows (THE WITNESS: the place is a case, and the page's
//     road of a press brings the chip);
//   the door: `window.game.pressControl(<the chip's id>)`.
// The page is read when the chip stands uncut, or when as many pictures as the check waits have passed.
//
// THE PROOF HOLDS WHEN, for each window:
//   1. the page has the doors read here and some row of the Codex is longer than its sight;
//   2. THE WITNESS, the mouse: after every click of a cut chip the chip stands whole in its row's sight (cut at
//      no side, its row asked to move no more) and clear of the fade told there;
//   3. BROUGHT, the door: the door takes every press of a cut chip the mouse's click was taken at, and after
//      each the chip stands whole in its row's sight and clear of the fade told there;
//   4. the page threw nothing.
// SAID AND HELD BY NO LINE: how many rows, chips and presses were walked; the places the row's ends do not
// reach and those where the chip stood uncut or took no press; the windows and sizes with no row longer than
// its sight.
//
// PICKS of this check (its own, no number of the game):
//   PICK: the share out of sight is one part in THIRD of the chip's own width, under the half past which a
//     control takes no pointer (src/ui/compose.ts `IN_SIGHT`), as the check of the Codex's chips has it.
//   PICK: the wheel moves the row for both roads, so the place a press is made at is made the same way for
//     each; the row is stood anew from its start before each press.
//   The patience and the bounds below are the check's own.
// No number of the game is typed: the sizes are the rule's, the rows, chips, boxes and fades are read from the
// page's doors.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience (no number of the game): each wait's far limit in ms, and how many pictures a press
// is waited on.
const PATIENCE_MS = 240000;
const WAITS = 60;
/** The most turns of the wheel made to stand a row at a place (the check's own bound). */
const TURNS = 12;
/** Less than this of a pixel is the arithmetic's own. */
const NEAR = 0.5;
/** How many faults a red line shows of all it found. */
const SHOWN = 4;
const HALF = 2;
/** The share of a chip stood out of sight: one part in this many of its width. */
const THIRD = 3;
const PER_CENT = 100;
/** The screens asked: every screen of the page whose name begins so. */
const CODEX = 'codex_';
const DOORS = ['controls', 'lists', 'placed', 'fades', 'moments', 'openLive', 'pressControl', 'setTextSize'];
/** The two roads of a press: the witness first. */
const ROADS = ['mouse', 'door'];
const TAG = 'tool-door-press';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.keys(config().windows).filter((name) => typeof config().windows[name] === 'object') : [arg('window')];
const sizes = arg('text') === null ? readJson('src/data/ui/rules.json').text_scales.map((scale) => Math.round(scale * PER_CENT)) : [Number(arg('text'))];

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${TAG}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`${TAG}: NOTE  ${text}`);
console.log(`${TAG}: drawing with ${drawing}`);

try {
  for (const name of windows) {
    const win = config().windows[name];
    if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
    const context = await browser.newContext(trueWindow(name).context);
    const page = await context.newPage();
    const thrown = [];
    page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
    await page.goto(`${site.url}?mode=live&window=${name}`);
    await page.evaluate(async () => { await window.showcase.ready; });

    const missing = await page.evaluate((doors) => doors.filter((door) => typeof window.game[door] !== 'function'), DOORS);
    if (missing.length > 0) {
      say(false, `${name}: the page has the doors read here (missing: ${missing.join(', ')})`);
      await context.close();
      continue;
    }
    const pictures = (count) => page.evaluate(async (count) => { for (let i = 0; i < count; i += 1) await new Promise((next) => requestAnimationFrame(next)); }, count);
    const canvas = await page.evaluate(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height }; });
    /** A place of the canvas, in its own dots, as a place of the page. */
    const onPage = (p) => ({ x: canvas.x + (p.x * canvas.width) / canvas.dotsWide, y: canvas.y + (p.y * canvas.height) / canvas.dotsHigh });
    const middle = (r) => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
    /** The rows that move sideways and are longer than their sight, each with the controls it holds, as the page stands. */
    const rowsNow = () => page.evaluate(() => {
      const boxes = window.game.controls();
      return window.game.lists().filter((l) => l.axis === 'x' && l.over >= 1).map((l) => ({
        ...l,
        chips: boxes.flatMap((box) => { const p = window.game.placed(box.id); return p !== null && p.list === l.name ? [{ id: box.id, hit: box, ...p }] : []; }),
      }));
    });
    const rowNow = async (rowName) => (await rowsNow()).find((r) => r.name === rowName) ?? null;
    /** The fade told for a row's window: the one whose box is the row's. */
    const fadeOf = (row) => page.evaluate((row) => {
      const near = (a, b) => Math.abs(a - b) < 1;
      const f = window.game.fades().find((f) => near(f.x, row.x) && near(f.y, row.y) && near(f.width, row.width) && near(f.height, row.height));
      return f === undefined ? { left: 0, right: 0, told: false } : { left: f.left, right: f.right, told: true };
    }, { x: row.x, y: row.y, width: row.width, height: row.height });
    /** A screen's moment opened by the door, and stood: its controls are laid. */
    const open = async (id, moment) => {
      const stands = await page.evaluate(([id, moment]) => { try { window.game.openLive(id, moment); return window.game.screen().id === id; } catch { return false; } }, [id, moment]);
      if (!stands) return false;
      await page.waitForFunction((id) => window.game.screen().id === id && window.game.controls().length > 0, id, { timeout: PATIENCE_MS }).catch(() => undefined);
      await pictures(HALF);
      return true;
    };
    /**
     * The wheel over the row, until the row stands at a place (in the canvas's dots); the row as it then stands.
     * How far a turn of the wheel moves the row is the browser's and the page's; it is measured from the first
     * turn that ended at neither end of the row, and the next turn is asked by it.
     */
    let gain = canvas.dotsHigh / canvas.height;
    const wheelTo = async (rowName, to) => {
      let row = await rowNow(rowName);
      for (let turn = 0; turn < TURNS && row !== null && Math.abs(row.at - to) >= NEAR; turn += 1) {
        const over = onPage(middle(row));
        await page.mouse.move(over.x, over.y);
        const asked = (to - row.at) / gain;
        await page.mouse.wheel(0, asked);
        await pictures(HALF);
        const now = await rowNow(rowName);
        if (now !== null && now.at !== row.at && now.at > 0 && now.at < now.over) gain = (now.at - row.at) / asked;
        row = now;
      }
      return row;
    };
    /** Waited on, a picture at a time, within the check's pictures: a control lit (`whole` false), or standing whole in its row's sight. */
    const until = (id, whole) => page.evaluate(async ([id, whole, waits]) => {
      const holds = () => { const p = window.game.placed(id); return p !== null && (whole ? !p.cut && !p.unseen && p.reach === null : p.picked); };
      for (let i = 0; i < waits && !holds(); i += 1) await new Promise((next) => requestAnimationFrame(next));
      return holds();
    }, [id, whole, WAITS]);
    /** The two roads of a press: each answers whether the press was made (the door's own answer; a click is made). */
    const press = {
      mouse: async (cut) => { const at = onPage(middle(cut.hit)); await page.mouse.click(at.x, at.y); return true; },
      door: (cut) => page.evaluate((id) => window.game.pressControl(id) === true, cut.id),
    };

    let rows = 0;
    const none = [];
    for (const pct of sizes) {
      await page.evaluate((pct) => { window.game.setTextSize(pct); }, pct);
      const moments = (await page.evaluate(() => window.game.moments())).filter((m) => m.startsWith(CODEX));
      const screens = [...new Set(moments.map((m) => m.slice(0, m.indexOf('/'))))];
      for (const screen of screens) {
        // The first moment of the screen at which a row longer than its sight holds controls.
        let found = null;
        for (const m of moments.filter((m) => m.startsWith(`${screen}/`))) {
          const moment = m.slice(m.indexOf('/') + 1);
          if (!(await open(screen, moment))) continue;
          const row = (await rowsNow()).find((r) => r.chips.length > 1);
          if (row !== undefined) { found = { moment, row: row.name }; break; }
        }
        if (found === null) { none.push(`${screen} at ${pct}`); continue; }
        rows += 1;
        const where = `${name}, Text ${pct}, ${screen}/${found.moment}, "${found.row}"`;
        const chips = (await wheelTo(found.row, 0)).chips.map((c) => c.id);
        /** The places the mouse's click was taken at: the door is judged at these. */
        const cases = new Set();
        for (const road of ROADS) {
          let asked = 0;
          let ends = 0;
          let unmade = 0;
          let refused = 0;
          const made = [];
          const lost = [];
          for (const id of chips) {
            for (const side of ['left', 'right']) {
              // The chip stands unpicked first: another chip is picked by the door, on the moment found.
              await open(screen, found.moment);
              let row = await wheelTo(found.row, 0);
              if (row === null) { unmade += 1; continue; }
              if (row.chips.find((c) => c.id === id)?.picked === true) {
                const other = row.chips.find((c) => c.id !== id);
                await page.evaluate((other) => { window.game.pressControl(other); }, other.id);
                await until(other.id, false);
                await pictures(HALF);
                row = await wheelTo(found.row, 0);
              }
              const chip = row?.chips.find((c) => c.id === id);
              if (chip === undefined) { unmade += 1; continue; }
              // Where the row stands with a share of the chip out of sight at that side, by the chip's own place in the row.
              const from = chip.x - row.x + row.at;
              const to = side === 'left' ? from + chip.width / THIRD : from + chip.width - row.width - chip.width / THIRD;
              if (to < NEAR || to > row.over - NEAR) { ends += 1; continue; }
              row = await wheelTo(found.row, to);
              const cut = row?.chips.find((c) => c.id === id);
              if (cut === undefined || !cut.cut || cut.unseen || !cut.hit.enabled) { unmade += 1; continue; }
              const place = `${id} ${side}`;
              if (road === 'door' && !cases.has(place)) { unmade += 1; continue; }
              if (!(await press[road](cut))) { refused += 1; lost.push(`${id}, cut at its ${side}: the door took no press where the mouse's click was taken`); asked += 1; continue; }
              if (road === 'mouse') cases.add(place);
              asked += 1;
              made.push(place);
              await until(id, true);
              await pictures(HALF);
              const after = await rowNow(found.row);
              const stands = after?.chips.find((c) => c.id === id) ?? null;
              const fade = after === null ? null : await fadeOf(after);
              const whole = stands !== null && !stands.cut && !stands.unseen && stands.reach === null;
              const clear = whole && fade !== null && stands.x >= after.x + fade.left - NEAR && stands.x + stands.width <= after.x + after.width - fade.right + NEAR;
              if (!whole || !clear) {
                lost.push(`${id}, cut at its ${side} with the row at ${row.at} of ${row.over}: ${stands === null ? 'gone' : `it stands ${stands.x} to ${stands.x + stands.width}${stands.cut ? ', CUT' : ''}${stands.unseen ? ', OUT OF SIGHT' : ''}${stands.reach === null ? '' : `, its row asked to ${stands.reach}`}`}, the row ${after === null ? 'gone' : `at ${after.at}, ${after.x} to ${after.x + after.width}, its fade ${fade.left} at the left and ${fade.right} at the right`}`);
              }
            }
          }
          const word = road === 'mouse' ? 'THE WITNESS, the mouse' : 'BROUGHT, the door';
          say(asked > 0 && lost.length === 0,
            `${where}: ${word}: after each of ${asked} presses of a cut chip the chip stands whole in its row's sight and clear of the fade told (${chips.length} chips; ${ends} places the row's ends do not reach, ${unmade} where the chip stood uncut or took no press${road === 'door' ? `, ${refused} the door refused` : ''})${lost.length === 0 ? '' : `: ${lost.length} LOST: ${lost.slice(0, SHOWN).join(' | ')}${lost.length > SHOWN ? ` | and ${lost.length - SHOWN} more` : ''}`}`);
          note(`${where}: the ${road} pressed: ${made.join(', ')}`);
        }
      }
    }
    say(rows > 0, `${name}: the page has its doors and ${rows} rows of the Codex are longer than their sight, over ${sizes.length} Text sizes (${sizes.join(', ')})`);
    if (none.length > 0) note(`${name}: no row longer than its sight on ${none.join('; ')}`);
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`${TAG}: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
