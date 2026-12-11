// node tests/app/codex-chips-page-check.mjs [--window=<name>] [--text=<pct>] [--stills=<folder>]
// THE CODEX'S CHIPS ON THE BUILT PAGE: A CHIP PRESSED WHILE ITS ROW'S EDGE CUTS IT STANDS WHOLE AFTER THE PRESS
// (row O2663, its second half), AND THE ROW FADES AT THE SIDES WHERE MORE OF IT LIES (row O2662). Asked by the
// screens app builder, Dec 10, 2026, 10:04 AM MT: "A PAGE CHECK OF THE CODEX'S CHIPS ... in each window where the
// chips' row is longer than its sight: (1) O2663 (b): a chip that stands partly out of sight is pressed and
// stands whole in sight after (pressedAt's rule), by the mouse, by a finger's tap ... and by the keys' Confirm;
// (2) O2662: the fade stands at the side where the row has more and at no side where it has none, at the row's
// start, middle and end (read from window.game's composed items, and one still each looked at)".
//
// THE PLAN'S LINES:
//   game-plan/LEAD-RULINGS.md l.334, LR247 (19): "the chosen chip is brought into view".
//   game-plan/rulings/LR489.md l.453, (107) (a): "Every row of controls that scrolls sideways (chips, tabs) fades
//     out at each side where more of it lies", "A side whose end is reached has no fade".
//   game-plan/rulings/LR489.md l.454, (107) (b): "The lit chip is brought whole into view and clear of the fade."
//   game-plan/GAME-PLAN-settings.md l.272: "Every screen ... is operable by touch alone, keyboard alone, mouse
//     alone".
//
// WHY A CHECK OF THE PAGE: under Node the two are held by what the composer tells and by the word the page asks
// after a press (tests/app/row-fade-follows-owed.test.ts, tests/app/pressed-brought.test.ts). Where a row stands
// is the page's own (src/app/game.ts `scrollAt`), and whether the page asks that word after a press of each
// device, of the screen composed AFTER the press, no test under Node can say.
//
// THE ROAD: the built page by its own clock (mode=live, a fresh save), in the window as its device opens it
// (tests/app/true-window.mjs), at each Text size of the rule (src/data/ui/rules.json `text_scales`; the door
// `setTextSize`). Each screen of the Codex is opened by the page's door at the first of its moments
// (`moments`, `openLive`) at which a row that moves sideways stands longer than its sight and holds controls: the
// ROWS ARE FOUND, none is named. Then, for each row:
//   THE FADE, at the row's start, its middle and its end (the mouse's wheel over the row brings it there): the
//     fade the composer told for the row's window is read (the door `fades`).
//   THE CHIPS, by each device: for each chip of the row and each side at which the row can cut it, the wheel
//     stands the row where a share of the chip lies out of sight at that side and the chip still takes a press;
//     the chip is pressed on the part of it that shows; the page is read when the chip stands uncut, or when
//     as many pictures as the check waits have passed.
//       the mouse: a click.
//       a finger: a touch laid and lifted where it landed (the browser's own touch, as tests/app/page-check.mjs
//         lays a finger: `Input.dispatchTouchEvent`), in the windows a device touches.
//       the keys: Tab until the focus stands on the chip; the wheel then stands the row as above; Enter.
//
// THE PROOF HOLDS WHEN, for each window:
//   1. the page has the doors read here (`controls`, `lists`, `placed`, `fades`, `moments`, `openLive`,
//      `pressControl`, `setTextSize`, `focus`) and some row of the Codex is longer than its sight;
//   2. THE FADE FOLLOWS: at the row's start no fade is told at its left and one at its right; at its middle the
//      same width is told at both sides; at its end that width at its left and none at its right;
//   3. BROUGHT, each device: after every press of a cut chip the chip stands whole in its row's sight (cut at
//      no side, its row asked to move no more) and clear of the fade told there;
//   4. the page threw nothing.
// SAID AND HELD BY NO LINE: at how many of the presses the chip pressed was the one lit after (the Bestiary's
// lands light the land pressed; the Armoury's sections stood lit as their file wrote them whatever was pressed,
// MEASURED Dec 10, 2026 on 8599b26c, and whether a section pressed is to light is no line of this check); how
// many rows, chips and presses were walked; the windows and sizes with no row
// longer than its sight; the chips pressed and at which side; the places the row's ends do not reach (a chip at
// the row's start cannot be cut at its left) and those where the chip stood uncut or took no press.
//
// PICKS of this check (its own, no number of the game):
//   PICK (the builder's word names "a chip that stands partly out of sight"): the share out of sight is one
//     part in THIRD of the chip's own width, under the half past which a control takes no pointer
//     (src/ui/compose.ts `IN_SIGHT`), so the chip takes its press.
//   PICK (the keys): the focus is followed as it comes to a control (src/app/game.ts, the list is moved to it),
//     so a chip under the keys' focus is cut only after the row is moved by another device. The wheel moves it
//     here, and what is held is what a player then meets at Enter: the chip whole and clear of the fade.
//     Which of the page's two rules brought it (the focus followed anew, or the word of a press) the check does
//     not tell apart.
//   PICK (the finger): walked in the windows whose device touches (true-window's `hasTouch`); the computer's
//     window is opened untouched, as its family is laid, and no finger is laid on it.
//   PICK (the stills): `--stills=<folder>` writes the page's own picture at each of the three places of each
//     row; none is read by the check, they are for eyes.
//   The patience and the bounds below are the check's own.
// THE VIEW: no ride is opened here (the Codex alone), so the field's first view (`field_zoom_start`) is read by
// nothing of this check and it holds the same at each.
// No number of the game is typed: the sizes are the rule's, the rows, chips, boxes and fades are read from the
// page's doors.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience (no number of the game): each wait's far limit in ms, and how many pictures a press
// is waited on.
const PATIENCE_MS = 240000;
const WAITS = 60;
/** The most turns of the wheel made to stand a row at a place, and the most Tabs made to bring the focus to a chip (the check's own bounds). */
const TURNS = 12;
const TABS = 200;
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
const DOORS = ['controls', 'lists', 'placed', 'fades', 'moments', 'openLive', 'pressControl', 'setTextSize', 'focus'];
const DEVICES = ['mouse', 'finger', 'keys'];

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.keys(config().windows).filter((name) => typeof config().windows[name] === 'object') : [arg('window')];
const sizes = arg('text') === null ? readJson('src/data/ui/rules.json').text_scales.map((scale) => Math.round(scale * PER_CENT)) : [Number(arg('text'))];
const stills = arg('stills');

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`codex-chips: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`codex-chips: NOTE  ${text}`);
console.log(`codex-chips: drawing with ${drawing}`);

try {
  for (const name of windows) {
    const win = config().windows[name];
    if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
    const opened = trueWindow(name).context;
    const context = await browser.newContext(opened);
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
    const touch = opened.hasTouch === true ? await context.newCDPSession(page) : null;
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
     * How far a turn of the wheel moves the row is the browser's and the page's (the device's dots a px); it is
     * measured from the first turn that ended at neither end of the row, and the next turn is asked by it.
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
    const still = async (word) => {
      if (stills === null) return;
      const url = await page.evaluate(() => window.showcase.gamePng()).catch(() => '');
      if (!url.startsWith('data:')) return;
      mkdirSync(stills, { recursive: true });
      writeFileSync(join(stills, `${word}.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
    };
    const press = {
      mouse: async (at) => { await page.mouse.click(at.x, at.y); return true; },
      finger: async (at) => {
        const points = [{ x: Math.round(at.x), y: Math.round(at.y) }];
        await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: points });
        await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        return true;
      },
      keys: async () => { await page.keyboard.press('Enter'); return true; },
    };
    /** The keys' focus brought to a control by Tab; false where it never came. */
    const focusTo = async (id) => {
      for (let tab = 0; tab < TABS; tab += 1) {
        if ((await page.evaluate(() => window.game.focus())) === id) return true;
        await page.keyboard.press('Tab');
        await pictures(1);
      }
      return (await page.evaluate(() => window.game.focus())) === id;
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

        // THE FADE, at the row's start, middle and end.
        const first = await wheelTo(found.row, 0);
        const places = [['start', 0], ['middle', first.over / HALF], ['end', first.over]];
        const told = [];
        for (const [word, to] of places) {
          const row = await wheelTo(found.row, to);
          const fade = await fadeOf(row);
          told.push({ word, at: row.at, over: row.over, stood: Math.abs(row.at - to) < NEAR, ...fade });
          await still(`${name}-t${pct}-${screen}-${word}`);
        }
        const [start, mid, end] = told;
        const wide = start.right;
        const follows = told.every((t) => t.stood && t.told) && start.left === 0 && wide > 0 && Math.abs(mid.left - wide) < NEAR && Math.abs(mid.right - wide) < NEAR && Math.abs(end.left - wide) < NEAR && end.right === 0;
        say(follows, `${where}: THE FADE FOLLOWS: ${told.map((t) => `at its ${t.word} (${t.at} of ${t.over}${t.stood ? '' : ', NOT BROUGHT THERE'}) ${t.told ? `${t.left} at the left, ${t.right} at the right` : 'no fade is told'}`).join('; ')}`);

        // THE CHIPS, by each device.
        const chips = (await wheelTo(found.row, 0)).chips.map((c) => c.id);
        for (const device of DEVICES) {
          if (device === 'finger' && touch === null) { note(`${where}: no finger is laid on this window (its device does not touch)`); continue; }
          let asked = 0;
          let ends = 0;
          let unmade = 0;
          let lit = 0;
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
              if (device === 'keys' && !(await focusTo(id))) { asked += 1; lost.push(`${id}, cut at its ${side}: the keys' focus never came to it in ${TABS} Tabs`); continue; }
              row = await wheelTo(found.row, to);
              const cut = row?.chips.find((c) => c.id === id);
              if (cut === undefined || !cut.cut || cut.unseen || !cut.hit.enabled) { unmade += 1; continue; }
              asked += 1;
              made.push(`${id} ${side}`);
              if (device === 'keys' && (await page.evaluate(() => window.game.focus())) !== id) { lost.push(`${id}, cut at its ${side}: the keys' focus left it when the wheel moved its row`); continue; }
              await press[device](onPage(middle(cut.hit)));
              await until(id, true);
              await pictures(HALF);
              const after = await rowNow(found.row);
              const stands = after?.chips.find((c) => c.id === id) ?? null;
              const fade = after === null ? null : await fadeOf(after);
              const whole = stands !== null && !stands.cut && !stands.unseen && stands.reach === null;
              const clear = whole && fade !== null && stands.x >= after.x + fade.left - NEAR && stands.x + stands.width <= after.x + after.width - fade.right + NEAR;
              if (stands !== null && stands.picked) lit += 1;
              if (!whole || !clear) {
                lost.push(`${id}, cut at its ${side} with the row at ${row.at} of ${row.over}: ${stands === null ? 'gone' : `it stands ${stands.x} to ${stands.x + stands.width}${stands.cut ? ', CUT' : ''}${stands.unseen ? ', OUT OF SIGHT' : ''}${stands.reach === null ? '' : `, its row asked to ${stands.reach}`}`}, the row ${after === null ? 'gone' : `${after.x} to ${after.x + after.width} at ${after.at}`}, the fade ${fade === null ? 'unread' : `${fade.left} and ${fade.right}`}`);
              }
            }
          }
          say(asked > 0 && lost.length === 0,
            `${where}: BROUGHT, the ${device}: after each of ${asked} presses of a cut chip the chip stands whole in its row's sight and clear of the fade told (${chips.length} chips; the chip pressed is the one lit after at ${lit}; ${ends} places the row's ends do not reach, ${unmade} where the chip stood uncut or took no press)${lost.length ? `; ${lost.length} not: ${lost.slice(0, SHOWN).join(' | ')}` : ''}`);
          note(`${where}: the ${device} pressed: ${made.join(', ')}`);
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
console.log(`codex-chips: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
