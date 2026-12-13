// node tests/app/list-jumps-page-check.mjs [--window=<name>] [--screen=<id>] [--moment=<name>] [--list=<name>]
//      [--place=half|end] [--most=<count>] [--seconds=<count>]
// THE LIST UNDER A PRESS THAT CHANGES THE MOMENT, ON THE BUILT PAGE (row O3186 of work/OWED.md): A LIST THAT A
// PRESS LEAVES ON ITS SCREEN, IN ANOTHER MOMENT OF IT, TAKES THE SHORTEST MOVE FROM WHERE IT STOOD. The row, by
// its finder (floor reader 7, Dec 11, 2026, 2:56 PM and 3:05 PM MT): "ON THE IPAD AND THE COMPUTER THE FIRST TILE
// OF THE BESTIARY PRESSED MAKES THE GRID JUMP: the press changes the moment grid -> entry, the list falls to its
// top ... and is then brought from the top to the tile"; "THE LIST JUMPS UNDER A PRESS THAT CHANGES THE MOMENT ON
// FIVE MORE SCREENS, IN ALL FOUR WINDOWS ...: the Store (an item picked, all six tabs), Upgrades (a row picked),
// the Stable (a line picked), the Armoury (a tile or a link picked), the Outfitter (a look picked)".
//
// THE PLAN'S LINE:
//   game-plan/rulings/LR511.md l.173, (ad): "Where a moment opens on a chosen or focused row, or the focus moves
//   to a row, ... the list takes the shortest move from where it stood (a row under the foot rises until its foot
//   meets the window's foot; a row over the top comes down until its top meets the window's top)".
//
// THE FAULT AS READ ON MAIN (e6621f0fdf6f2c4562263d43346b18fddb1ead77, src/app/game.ts): l.1135 to l.1144, "A list
// begins at its top on every screen moment": a press that changes the moment drops every list's place but a
// map's (`place`); l.1396 then asks `pressedAt` of the places so emptied, and the control pressed is brought
// into sight FROM THE TOP, not from where the list stood. MEASURED by the finder under Node at the level of the
// functions on 9fa3fcf9 (no page; the lines of main are word for word those, by floor reader 3, Dec 12, 9:20 AM
// MT): of 275 presses that change the moment with the control still in its list, at 186 the control ends
// elsewhere on the glass than with the list left where it stood (the most 711 px, the upright phone).
//
// WHY A CHECK OF THE PAGE AND NO TEST UNDER NODE: the places of the lists are the page's own (src/app/game.ts
// `scrollAt`, `scrollOf`); no file a test can load under Node answers "where does this list stand after this
// press". The app's builder named a seam for the kin row O3184 (`listKeeper()` of src/app/inputs/lists.ts, his
// word of Dec 11, 2:47 PM MT) and wrote at 2:57 PM that its answer for THIS row is not named; main's lists.ts
// exports no such name. A test through the seam would guess its answer. This check asks nothing of the cure's
// shape: it turns the wheel, presses with the mouse and reads the page's own doors.
//
// WHAT IS ASKED, per judged window (config/showcase.json `windows`, each opened as its device opens it:
// tests/app/true-window.mjs), on each of the six screens the row names, from each moment of it the page lists
// (`window.game.moments()`), for each list that moves and follows no other, stood at its half and at its end by
// the wheel: every control that then stands whole in the list's sight, enabled, and under no other control at
// its middle, is pressed by the mouse. Where the press leaves the same screen in ANOTHER moment with the control
// still in the list of that name (the row's case; every other press is counted and judged of nothing):
//   THE LIST STANDS BY THE SHORTEST MOVE: where it stood before the press, if the control is whole there; else
//   the place the page itself tells as the least that shows it whole from there (`placed(id).reach`).
// How "from where it stood" is measured, with no door added: after the press the check reads where the list
// stands, then turns the wheel back to where the list stood before the press (or to the list's end, where the
// new moment's list is shorter than that), and reads `placed(id)` there: whole (not cut, not out of sight, no
// reach asked) says the list had no need to move; else its `reach` is the shortest move's end. The two are
// compared within one dot of the canvas.
//
// RED ON MAIN, EXPECTED AND NOT RUN BY ITS WRITER (floor reader 7 holds no built page and rode nothing: K1's
// word of Dec 12, 9:41:58 AM MT): each line "THE LIST JUMPS" is the row's fault. A line "NOTHING JUDGED" is NOT
// the row's fault: it says the check found no press of the row's kind in that window and proved nothing there
// (a check that judged nothing must not read as green); a red made of such lines alone is no red of O3186.
// The doors read are main's as they stand (src/app/game.ts: `controls` l.2199, `lists` l.2268, `placed` l.2274,
// `moments` l.2291, `openLive` l.2198, `screen` l.2196); none is added, none changed.
//
// PICKS of this check (to undo: `--screen=`, `--moment=`, or the constants below): every moment the page lists
// for a screen is a place to begin from, though the road may never stand a player on some of them (each line
// names the moment it began on and the moment the press made); the Text size is left as the page opens it; the
// mouse alone presses (the fall to the top is asked of no device: src/app/game.ts l.1135); a list that follows
// another (`lead`) is not turned.
//
// NARROWED, AND SAID AS IT GOES (turned Dec 12, 2026 after the draft's first ride: floor reader 1, main e6621f0f,
// --window=ipad --screen=codex_bestiary under `timeout 600`, 9:55:09 AM to 10:05:13 AM MT, by his word: exit 124,
// no line but the drawing's, so the ride told nothing of how far it came). Why it is long, by read and not
// measured: the Bestiary on the iPad lists 14 moments (src/ui/layouts/codex_bestiary/*_ipad.json), its grid
// moves 10,678.5 dots (`bodies`, content 11,060.5 in a sight of 382: grid_ipad.json), and every press opens
// the moment anew, turns the wheel and waits pictures drawn by software. So:
//   every moment opened, every place stood and every control met writes its own line at once (AT, STEP), with
//   the seconds since the check began, and the pace of a picture is written first: a ride killed still says how
//   far it came;
//   `--list=` one list alone, `--place=` one place alone, `--most=` the most controls pressed at a place (the
//   first so many, in the order the page lays them), `--seconds=` the check's own limit: past it no press is
//   begun, the lines of what was pressed are written, the browser is closed, and a line UNFINISHED fails the
//   check (that line is no fault of the row). A narrowed ride says so in a line NARROWED: its lines speak of
//   what was pressed alone, and a PASS of it is no green of the row.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

/** The check's own patience and its pictures waited (no number of the game). */
const PATIENCE_MS = 240000;
const WAITS = 60;
/** The most turns of the wheel made to stand a list at a place (the check's own bound). */
const TURNS = 12;
/** Less than this of a dot is the arithmetic's own; a whole dot is the wheel's grain on both sides of a place. */
const NEAR = 0.5;
const DOT = 1;
/** How many faults a red line shows of all it found. */
const SHOWN = 6;
const HALF = 2;
/** The six screens the row names, by the names of their folders under src/ui/layouts on main. */
const SCREENS = ['codex_bestiary', 'store', 'upgrades', 'stable', 'codex_armoury', 'outfitter'];
/** The places a list is stood at before a press, as shares of how far it moves: its half and its end (the finder's measure). */
const PLACES = [['half', 1 / HALF], ['end', 1]];
const DOORS = ['controls', 'lists', 'placed', 'moments', 'openLive', 'screen'];
/** The pictures over which a picture's pace is measured (the check's own). */
const PACED = 10;
const MS = 1000;
/** What a step's line says of a control met, by the name of its count. */
const SAID = {
  unmade: 'NOT PRESSED (the moment, the list or the control did not stand as it was read)',
  covered: 'NOT PRESSED (under another control at its middle)',
  inPlace: 'pressed, the moment stands',
  away: 'pressed, the screen was left',
  left: 'pressed, the control left its list',
  notBack: 'pressed, the wheel did not bring the list back',
  noWord: 'pressed, the page tells no reach',
  judged: 'pressed and JUDGED:',
};

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const windows = arg('window') === null ? Object.keys(config().windows).filter((name) => typeof config().windows[name] === 'object') : [arg('window')];
const screens = arg('screen') === null ? SCREENS : [arg('screen')];
const onlyMoment = arg('moment');
const onlyList = arg('list');
const onlyPlace = arg('place');
const most = arg('most') === null ? Infinity : Number(arg('most'));
const seconds = arg('seconds') === null ? null : Number(arg('seconds'));
if (onlyPlace !== null && !PLACES.some(([word]) => word === onlyPlace)) throw new Error(`--place= is one of ${PLACES.map(([word]) => word).join(', ')}.`);
if (!(most >= 1) || (seconds !== null && !(seconds > 0))) throw new Error('--most= and --seconds= are counts over nothing.');
const places = PLACES.filter(([word]) => onlyPlace === null || word === onlyPlace);
const narrowed = ['window', 'screen', 'moment', 'list', 'place', 'most'].filter((n) => arg(n) !== null).map((n) => `--${n}=${arg(n)}`);
const began = Date.now();
const spent = () => Math.round((Date.now() - began) / MS);
/** The check's own limit is passed: no press is begun. */
const past = () => seconds !== null && spent() >= seconds;
let ended = false;
let steps = 0;

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`list-jumps: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`list-jumps: NOTE  ${text}`);
console.log(`list-jumps: drawing with ${drawing}`);

try {
  for (const name of windows) {
    if (ended) break;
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
    const paced = Date.now();
    await pictures(PACED);
    note(`${name}: a picture takes ${Math.round((Date.now() - paced) / PACED)} ms here (${PACED} waited; ${spent()} s since the check began)`);
    const canvas = await page.evaluate(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height }; });
    /** A place of the canvas, in its own dots, as a place of the page. */
    const onPage = (p) => ({ x: canvas.x + (p.x * canvas.width) / canvas.dotsWide, y: canvas.y + (p.y * canvas.height) / canvas.dotsHigh });
    const middle = (r) => ({ x: r.x + r.width / HALF, y: r.y + r.height / HALF });
    const inside = (p, r) => p.x >= r.x && p.y >= r.y && p.x < r.x + r.width && p.y < r.y + r.height;
    /** The screen and the moment that stand, as one word. */
    const standsNow = () => page.evaluate(() => { const s = window.game.screen(); return { id: s.id, word: `${s.id}/${s.moment}` }; });
    /** The lists that move and follow no other, as the page stands. */
    const listsNow = () => page.evaluate(() => window.game.lists().filter((l) => l.over >= 1 && l.lead === undefined));
    const listNow = async (listName) => (await listsNow()).find((l) => l.name === listName) ?? null;
    /** Every control laid, with its hit box and how it stands composed. */
    const laidNow = () => page.evaluate(() => window.game.controls().flatMap((box) => { const p = window.game.placed(box.id); return p === null ? [] : [{ id: box.id, hit: box, ...p }]; }));
    const placedNow = (id) => page.evaluate((id) => window.game.placed(id), id);
    const whole = (p) => p !== null && !p.cut && !p.unseen && p.reach === null;
    /** A screen's moment opened by the door, and stood: its controls are laid. */
    const open = async (id, moment) => {
      const stands = await page.evaluate(([id, moment]) => { try { window.game.openLive(id, moment); return window.game.screen().id === id; } catch { return false; } }, [id, moment]);
      if (!stands) return false;
      await page.waitForFunction((id) => window.game.screen().id === id && window.game.controls().length > 0, id, { timeout: PATIENCE_MS }).catch(() => undefined);
      await pictures(HALF);
      return true;
    };
    /**
     * The wheel over the list, until the list stands at a place (in the canvas's dots); the list as it then
     * stands. How far a turn of the wheel moves the list is the browser's and the page's; it is measured from
     * the first turn that ended at neither end of the list, and the next turn is asked by it (as
     * tests/app/codex-chips-page-check.mjs turns a row).
     */
    let gain = canvas.dotsHigh / canvas.height;
    const wheelTo = async (listName, to) => {
      let list = await listNow(listName);
      for (let turn = 0; turn < TURNS && list !== null && Math.abs(list.at - to) >= NEAR; turn += 1) {
        const over = onPage(middle(list));
        await page.mouse.move(over.x, over.y);
        const asked = (to - list.at) / gain;
        await page.mouse.wheel(0, asked);
        await pictures(HALF);
        const now = await listNow(listName);
        if (now !== null && now.at !== list.at && now.at > 0 && now.at < now.over) gain = (now.at - list.at) / asked;
        list = now;
      }
      return list;
    };
    /** The list stood by the wheel at a share of how far it moves as it is laid NOW; null where it did not come there. */
    const standAt = async (listName, share) => {
      const laid = await listNow(listName);
      if (laid === null) return null;
      const list = await wheelTo(listName, laid.over * share);
      return list === null || Math.abs(list.at - list.over * share) >= NEAR ? null : list;
    };
    /** Waited on, a picture at a time, within the check's pictures: the screen or its moment is another than `word`. */
    const changed = (word) => page.evaluate(async ([word, waits]) => {
      const other = () => { const s = window.game.screen(); return `${s.id}/${s.moment}` !== word; };
      for (let i = 0; i < waits && !other(); i += 1) await new Promise((next) => requestAnimationFrame(next));
      return other();
    }, [word, WAITS]);
    /** Waited on: the list stands where it stood a picture before (a place still being brought is not read). */
    const settled = async (listName) => {
      let list = await listNow(listName);
      for (let i = 0; i < WAITS; i += 1) {
        await pictures(1);
        const now = await listNow(listName);
        if (now === null || list === null || now.at === list.at) return now;
        list = now;
      }
      return list;
    };

    const laidMoments = await page.evaluate(() => window.game.moments());
    let judged = 0;
    let pressedAll = 0;
    for (const screen of screens) {
      if (ended) break;
      const moments = laidMoments.filter((m) => m.startsWith(`${screen}/`)).map((m) => m.slice(m.indexOf('/') + 1)).filter((m) => onlyMoment === null || m === onlyMoment);
      if (moments.length === 0) { note(`${name}, ${screen}: the page lists no moment of it${onlyMoment === null ? '' : ` named ${onlyMoment}`}`); continue; }
      const tally = { pressed: 0, inPlace: 0, away: 0, left: 0, unmade: 0, covered: 0, notBack: 0, noWord: 0, judged: 0 };
      const jumps = [];
      const held = [];
      const unopened = [];
      /** A control met (or a place not made, id '-'): counted, and said at once. */
      const step = (where, id, kind, more = '') => {
        tally[kind] += 1;
        steps += 1;
        console.log(`list-jumps: STEP  ${steps}  ${where}: ${id} ${SAID[kind]}${more === '' ? '' : ` ${more}`}  (${spent()} s)`);
      };
      for (const moment of moments) {
        if (ended) break;
        if (!(await open(screen, moment))) { unopened.push(moment); continue; }
        const home = await standsNow();
        const moving = await listsNow();
        console.log(`list-jumps: AT  ${name}, ${screen}/${moment}: opened; its lists that move: ${moving.map((l) => `"${l.name}" (${l.over})`).join(', ') || 'none'}  (${spent()} s)`);
        if (onlyList !== null && !moving.some((l) => l.name === onlyList)) note(`${name}, ${screen}/${moment}: no list that moves is named ${onlyList}`);
        for (const first of moving.filter((l) => onlyList === null || l.name === onlyList)) {
          if (ended) break;
          for (const [word, share] of places) {
            if (ended) break;
            const where = `${name}, ${screen}/${moment}, "${first.name}" at its ${word}`;
            // The controls whole in the list's sight with the list at this place, read once; each is then pressed on the screen opened anew.
            await open(screen, moment);
            const stood = await standAt(first.name, share);
            if (stood === null) { step(where, '-', 'unmade'); continue; }
            const all = (await laidNow()).filter((c) => c.list === first.name && c.hit.enabled && whole(c)).map((c) => c.id);
            const ids = all.slice(0, most);
            console.log(`list-jumps: AT  ${where} (${stood.at} of ${stood.over}): ${all.length} controls whole in its sight, ${ids.length} to press  (${spent()} s)`);
            for (const id of ids) {
              if (past()) { ended = true; break; }
              await open(screen, moment);
              if ((await standsNow()).word !== home.word) { step(where, id, 'unmade'); continue; }
              const before = await standAt(first.name, share);
              const laid = await laidNow();
              const ctl = laid.find((c) => c.id === id);
              if (before === null || ctl === undefined || ctl.list !== first.name || !ctl.hit.enabled || !whole(ctl)) { step(where, id, 'unmade'); continue; }
              const at = middle(ctl.hit);
              // The inner control wins where two lie over each other: a press at this middle would be another's.
              if (laid.some((c) => c.id !== id && c.hit.enabled && inside(at, c.hit))) { step(where, id, 'covered'); continue; }
              const to = onPage(at);
              await page.mouse.click(to.x, to.y);
              tally.pressed += 1;
              if (!(await changed(home.word))) { step(where, id, 'inPlace'); continue; }
              await pictures(HALF);
              const now = await standsNow();
              if (now.id !== screen) { step(where, id, 'away', `(${now.word})`); continue; }
              const after = await settled(first.name);
              const stands = await placedNow(id);
              if (after === null || stands === null || stands.list !== first.name) { step(where, id, 'left', `(${now.word})`); continue; }
              // Where the list stood before the press, as far as the list of the new moment reaches.
              const from = Math.min(before.at, after.over);
              const back = await wheelTo(first.name, from);
              if (back === null || Math.abs(back.at - from) >= NEAR) { step(where, id, 'notBack', `(${now.word})`); continue; }
              const there = await placedNow(id);
              if (there === null || there.list !== first.name) { step(where, id, 'notBack', `(${now.word})`); continue; }
              // The shortest move's end: no move where the control stands whole there, else the place the page tells.
              const asks = whole(there) ? back.at : there.reach;
              if (asks === null) { step(where, id, 'noWord', `(${now.word})`); continue; }
              step(where, id, 'judged', `to ${now.word}, the list after the press at ${after.at} of ${after.over}, the shortest move from ${before.at} ends at ${asks}: ${whole(stands) && Math.abs(after.at - asks) < DOT ? 'STANDS BY IT' : 'THE LIST JUMPS'}`);
              const line = `${id}, from ${home.word.slice(home.word.indexOf('/') + 1)} to ${now.word.slice(now.word.indexOf('/') + 1)}, "${first.name}" at its ${word} (${before.at} of ${before.over})`;
              if (whole(stands) && Math.abs(after.at - asks) < DOT) held.push(line);
              else jumps.push(`${line}: after the press the list stands at ${after.at} of ${after.over}${whole(stands) ? '' : ', THE CONTROL NOT WHOLE IN SIGHT'}; the shortest move from where it stood ends at ${asks} (${whole(there) ? 'the control is whole with the list left there' : 'the page\'s own reach from there'}): ${Math.abs(after.at - asks)} dots apart`);
            }
          }
        }
      }
      judged += tally.judged;
      pressedAll += tally.pressed;
      const counted = `${tally.pressed} presses over ${moments.length} moments; ${tally.judged} left the screen in another moment with the control still in its list and were judged; ${tally.inPlace} changed no moment, ${tally.away} opened another screen, ${tally.left} left the control out of its list, ${tally.notBack} where the wheel did not bring the list back, ${tally.noWord} where the page told no reach, ${tally.covered} under another control, ${tally.unmade} not made`;
      if (tally.judged === 0) note(`${name}, ${screen}: no press of the row's kind was found (${counted})`);
      else say(jumps.length === 0, `${name}, ${screen}: THE LIST ${jumps.length === 0 ? 'STANDS BY THE SHORTEST MOVE' : 'JUMPS'} under a press that changes the moment: ${jumps.length} of ${tally.judged} (${counted})${jumps.length === 0 ? '' : `: ${jumps.slice(0, SHOWN).join(' | ')}${jumps.length > SHOWN ? ` | and ${jumps.length - SHOWN} more` : ''}`}`);
      if (held.length > 0) note(`${name}, ${screen}: stood by the shortest move: ${held.slice(0, SHOWN).join(' | ')}${held.length > SHOWN ? ` | and ${held.length - SHOWN} more` : ''}`);
      if (unopened.length > 0) note(`${name}, ${screen}: the door opened no ${unopened.join(', ')}`);
    }
    say(judged > 0, `${name}: ${judged > 0 ? `${judged} presses of the row's kind were judged` : 'NOTHING JUDGED (no press of the row\'s kind was found; this line is no fault of the row and no proof of it)'} of ${pressedAll} made on ${screens.join(', ')}`);
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
  if (ended) say(false, `UNFINISHED: the check's own limit of ${seconds} s (--seconds=) ended it after ${steps} steps, at ${spent()} s; what it did not press is judged of nothing, and this line is no fault of the row`);
  if (narrowed.length > 0) note(`NARROWED by ${narrowed.join(' ')}: the lines above speak of what was pressed alone; a PASS of this ride is no green of the row`);
} finally {
  await browser.close();
  await site.close();
}
console.log(`list-jumps: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
