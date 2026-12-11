// node tests/app/prompt-place-check.mjs [--window=<name>] [--stills=<folder>]
// THE TILE THAT OPENED A BUY PROMPT STANDS IN VIEW WHEN THE PROMPT IS CANCELLED, ON THE REAL PAGE (row O3038,
// floor reader 6's find of Dec 11, 2026, 1:45 AM MT on the sideways phone; floor reader 1's check).
// The plan:
//   game-plan/GAME-PLAN-settings.md l.316, "Closing a modal restores focus to the exact button or grid tile
//   that opened it" (the Buy confirm is the first modal the line names);
//   game-plan/SCREENS-menus.md l.587, Buy: "The owning item or screen in Store, Loadout, Upgrades, the map or
//   Codex; Back or Cancel returns to that exact opener";
//   game-plan/rulings/LR511.md l.173, (ad): "Where a moment opens on a chosen or focused row, or the focus
//   moves to a row ... the list takes the shortest move from where it stood ... to a place at which (1) the row
//   in hand is whole in view"; "By touch, with no ring and no glow, the row itself whole is the place".
// So when a Buy prompt opened from a starter's tile of the Loadout is cancelled, that tile is whole in the
// window of its list and takes a press. Nothing more is held here: not that the list stands at the very place
// it stood (the place before and after is NOTED), not where the focus ring is drawn, not the prompt's BUY, not
// Back by a key.
// HOW: the built page by its own clock (the address without a mode), a fresh save, each judged window opened
// as its device opens it (tests/app/true-window.mjs). The Title of a returning player is opened by the core's
// own door and the Loadout is reached by real presses, as tests/app/page-check.mjs walks to it. A starter's
// tile that its list does not show whole is brought into view by the hand of the window: a finger's drag on a
// touched window, the wheel on the computer. The starters are pressed in their order until one opens the Buy
// prompt; CANCEL is pressed; the page is read through window.game (controls(), lists(), laid(), screen()).
// The proof holds when, for each window:
//   1. the Loadout was reached and a starter's tile opened the Buy prompt, the tile whole in view at its press;
//   2. after CANCEL the Loadout stands again and that tile takes a press (it is live);
//   3. that tile is whole inside the window of the list that holds it;
//   4. the page threw nothing.
// A window whose Loadout shows its starters whole without a move (in a list at rest, or on the page itself with
// no list about them) passes 2 and 3 by standing still: the guard that the check does not fail by its own road.
// Last line: `prompt-place: PASS` or `prompt-place: FAIL`; exit code 0 only on PASS.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest after a hand's move.
const PATIENCE_MS = 60000;
const REST_MS = 600;
/** The most moves of the hand to bring a tile into view, and the pieces of one finger's drag (the check's own). */
const MOVES_MOST = 8;
const DRAG_PIECES = 10;
const DRAG_PIECE_MS = 30;
/** The part of a list's window one move of the hand crosses at most (the check's own). */
const MOVE_PART = 0.5;
/** The road to the Loadout, as tests/app/page-check.mjs walks it. */
const TITLE = ['title', 'returning_main'];
const WAY = ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'];
const LOADOUT = 'loadout';
const PROMPT = 'buy_confirm';
const CANCEL = 'menu.common.cancel';
/** A starter's tile, by the head of its control's id. */
const STARTER = 'tile_starter_';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.entries(config().windows).filter(([, w]) => typeof w === 'object').map(([name]) => name) : [arg('window')];
const stills = arg('stills');
if (stills !== null) mkdirSync(stills, { recursive: true });

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`prompt-place: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`prompt-place: NOTE  ${text}`);
console.log(`prompt-place: drawing with ${drawing}`);

try {
  for (const name of windows) {
    const opened = trueWindow(name);
    const touch = opened.context.hasTouch === true;
    const context = await browser.newContext(opened.context);
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
    const until = (fn, given = null) => page.waitForFunction(fn, given, { timeout: PATIENCE_MS }).then(() => true, () => false);
    /** The page as it stands: what is laid, each control's box and each list's, in the page's own points. */
    const stands = () => page.evaluate(() => {
      const g = window.game;
      const canvas = document.querySelector('canvas');
      const r = canvas.getBoundingClientRect();
      const kx = r.width / canvas.width;
      const ky = r.height / canvas.height;
      const box = (b) => ({ x: r.left + b.x * kx, y: r.top + b.y * ky, width: b.width * kx, height: b.height * ky });
      return {
        screen: g.screen().id, laid: g.laid(),
        controls: g.controls().map((c) => ({ id: c.id, enabled: c.enabled, ...box(c) })),
        lists: g.lists().map((l) => ({ name: l.name, axis: l.axis, over: l.over, at: l.at, ...box(l) })),
      };
    });
    const press = async (b) => {
      const x = b.x + b.width / 2;
      const y = b.y + b.height / 2;
      if (touch) await page.touchscreen.tap(x, y); else await page.mouse.click(x, y);
      await page.waitForTimeout(REST_MS);
    };
    /** The list whose window a box lies in or under: the one that moves up and down and holds the box's column. */
    const listOf = (s, b) => s.lists.find((l) => l.axis === 'y' && b.x >= l.x && b.x + b.width <= l.x + l.width) ?? null;
    /** How far a box lies outside its list's window: over 0 it lies under the foot, under 0 over the top, 0 whole in it; 0 too where no list holds it (it stands on the page itself). */
    const outside = (l, b) => (l === null ? 0 : b.y + b.height > l.y + l.height ? b.y + b.height - (l.y + l.height) : b.y < l.y ? b.y - l.y : 0);
    /** One move of the hand over a list, by so many points (over 0: the rows rise). */
    const move = async (l, by) => {
      const far = Math.sign(by) * Math.min(Math.abs(by), l.height * MOVE_PART);
      const x = l.x + l.width / 2;
      if (!touch) { await page.mouse.move(x, l.y + l.height / 2); await page.mouse.wheel(0, far); await page.waitForTimeout(REST_MS); return; }
      const cdp = await context.newCDPSession(page);
      const from = l.y + l.height / 2 + far / 2;
      const point = (y) => [{ x, y, id: 1 }];
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(from) });
      for (let k = 1; k <= DRAG_PIECES; k++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(from - far * k / DRAG_PIECES) }); await page.waitForTimeout(DRAG_PIECE_MS); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await cdp.detach();
      await page.waitForTimeout(REST_MS);
    };
    /** A control brought whole into its list's window by the hand; how it then stands, with the moves made. */
    const bring = async (id) => {
      for (let moves = 0; ; moves++) {
        const s = await stands();
        const b = s.controls.find((c) => c.id === id) ?? null;
        const l = b === null ? null : listOf(s, b);
        if (b === null || l === null || outside(l, b) === 0 || moves === MOVES_MOST) return { b, l, moves, out: b === null ? null : outside(l, b) };
        await move(l, outside(l, b));
      }
    };
    const round = (n) => Math.round(n * 10) / 10;

    await page.goto(site.url, { timeout: PATIENCE_MS * 2 });
    await page.evaluate(async () => { await window.showcase.ready; });
    await page.evaluate(([id, moment]) => { window.game.core.openScreen(id, moment); }, TITLE);
    let walked = true;
    for (const id of WAY) {
      walked = walked && await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), id);
      if (walked) await press((await stands()).controls.find((c) => c.id === id));
    }
    const there = walked && await until((id) => window.game.screen().id === id && window.game.laid() !== null && window.game.laid().startsWith(`${id}/`) && window.game.controls().some((c) => c.enabled), LOADOUT);
    await page.waitForTimeout(REST_MS);
    const first = await stands();
    const starters = there ? first.controls.filter((c) => c.id.startsWith(STARTER)).map((c) => c.id) : [];
    // The starters in their order, each brought into view and pressed, until one opens the prompt.
    let opener = null;
    let before = null;
    for (const id of starters) {
      const brought = await bring(id);
      if (brought.b === null || brought.out !== 0 || !brought.b.enabled) continue;
      await press(brought.b);
      const now = await stands();
      if (now.screen === PROMPT) { opener = id; before = { at: brought.l?.at ?? 0, list: brought.l?.name ?? null, y: brought.b.y, moves: brought.moves, over: brought.l?.over ?? 0 }; break; }
    }
    say(there && opener !== null,
      `${name} (${opened.family}): 1. the Loadout is reached and a starter's tile, whole in view, opens the Buy prompt: ${JSON.stringify({ walked, there, starters: starters.length, opener, before: before === null ? null : { list: before.list, at: round(before.at), over: round(before.over), y: round(before.y), moves: before.moves } })}`);
    if (stills !== null && opener !== null) await page.screenshot({ path: join(stills, `prompt-place--${name}--prompt.png`) });
    if (opener !== null) {
      const cancel = await until((id) => window.game.controls().some((c) => c.id === id && c.enabled), CANCEL);
      if (cancel) await press((await stands()).controls.find((c) => c.id === CANCEL));
      const back = cancel && await until((id) => window.game.screen().id === id && window.game.laid() !== null && window.game.laid().startsWith(`${id}/`) && window.game.controls().some((c) => c.enabled), LOADOUT);
      await page.waitForTimeout(REST_MS);
      const after = await stands();
      const tile = after.controls.find((c) => c.id === opener) ?? null;
      const list = tile === null ? null : listOf(after, tile);
      const out = tile === null ? null : outside(list, tile);
      say(back && tile !== null && tile.enabled,
        `${name}: 2. after CANCEL the Loadout stands and the tile that opened the prompt takes a press: ${JSON.stringify({ back, laid: after.laid, opener, live: tile === null ? null : tile.enabled })}`);
      say(back && out === 0,
        `${name}: 3. that tile is whole inside the window of its list: ${JSON.stringify({ opener, outside: out === null ? null : round(out), tile: tile === null ? null : { y: round(tile.y), height: round(tile.height) }, list: list === null ? null : { name: list.name, y: round(list.y), height: round(list.height) } })}`);
      note(before.list === null ? `${name}: no list holds the starters in this window: they stand on the page itself` : `${name}: the list ${before.list} stood at ${round(before.at)} of ${round(before.over)} when the tile was pressed and stands at ${list === null ? 'no list' : round(list.at)} after CANCEL (canvas dots; not held)`);
      if (stills !== null) await page.screenshot({ path: join(stills, `prompt-place--${name}--after-cancel.png`) });
    }
    say(faults.length === 0, `${name}: 4. the page threw nothing: ${JSON.stringify(faults.slice(0, 3))}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`prompt-place: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
