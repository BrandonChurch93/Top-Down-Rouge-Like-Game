// The stills for the sheet of the five by-code rows of the kit (the lead's order sm3 of Dec 9, 2026, 2:33 PM MT, to
// the keeper of the look sample): bar.fill.red, bar.fill.cyan, bar.fill.gold, bar.fill.steel, button.tool.spent, as
// the game draws them on the built page (dist/) in one of the four judged windows, at the window's true size.
// It writes pictures and one record OUTSIDE the repo (the folder given), and nothing in it. No number of the game
// is typed here: the steps of a ride are found by asking the page which screen stands.
//   node work/reports/look-sample-sheet.mjs <window> <judged tape> <folder for the pictures>
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { launch, serveDist, pngBytes } from '../../tools/browser.mjs';
import { call, openGamePage, windowsAsked } from '../../tools/lib/game-page.mjs';

const [win, tape, out] = process.argv.slice(2);
if (!win || !tape || !out) { console.error('usage: look-sample-sheet.mjs <window> <judged tape> <folder>'); process.exit(1); }
mkdirSync(out, { recursive: true });
// The moments opened by the page's own door (Game.openScreen: "with the fixed state of that moment"): where no
// judged tape of level 1 reaches the row. Screen and moment are names of src/ui/layouts, no number.
const MOMENTS = [
  ['level_up', 'hand_tools_used_up'], ['chest', 'chest_summary_redraw_0'], ['settings', 'slider_part_full'],
  ['boss_bar', 'bar_runner_running'], ['boss_bar', 'bar_runner_paused'],
];
// How far apart the ride is asked which screen stands, and how long the page is given to answer the land's pack
// and to settle a picture: bounds of this tool, not of the game.
const ASK_EVERY = 40; const SETTLE_MS = 1500; const PACK_MS = 4000;
const rest = (ms) => new Promise((r) => setTimeout(r, ms));
const record = { window: win, tape, at: new Date().toISOString(), stills: [] };
const site = await serveDist(); const { browser, version } = await launch({});
try {
  const [w] = windowsAsked([win]);
  const opened = await openGamePage(browser, site.url, w, { needs: ['loadReplay', 'toTick', 'gamePng', 'screen', 'openScreen', 'layout'] });
  const page = opened.page; record.browser = version; record.layout = await call(page, 'layout');
  const still = async (name, how) => {
    await rest(SETTLE_MS);
    const png = pngBytes(await call(page, 'gamePng', {}));
    writeFileSync(`${out}/${win}-${name}.png`, png);
    record.stills.push({ name, file: `${win}-${name}.png`, how, screen: await call(page, 'screen'), layout: await call(page, 'layout') });
    console.log(win, name, how);
  };
  for (const [id, moment] of MOMENTS) {
    await call(page, 'openScreen', id, moment);
    await still(`open-${id}-${moment}`, `openScreen('${id}', '${moment}') on the built page`);
  }
  const replay = JSON.parse(readFileSync(tape, 'utf8'));
  await call(page, 'loadReplay', replay); await rest(PACK_MS);
  const seen = new Set();
  for (let step = ASK_EVERY; step < replay.steps && seen.size < 3; step += ASK_EVERY) {
    await call(page, 'toTick', step);
    const s = await call(page, 'screen'); const key = `${s.id}`;
    const wanted = (key === 'level_up' || key === 'boss_bar' || (key === 'hud' && step * 4 > replay.steps)) && !seen.has(key);
    if (!wanted) continue;
    seen.add(key);
    await still(`tape-${key}`, `the judged tape ${tape.split('/').pop()}, step ${step}, screen ${s.id} at its moment ${s.moment}`);
  }
  record.faults = opened.faults.slice(0, 5); record.outside = opened.outside.length;
  await opened.close();
} finally { await browser.close(); await site.close(); }
writeFileSync(`${out}/${win}.json`, JSON.stringify(record, null, 1));
