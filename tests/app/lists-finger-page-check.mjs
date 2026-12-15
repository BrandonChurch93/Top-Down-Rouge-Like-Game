// node tests/app/lists-finger-page-check.mjs [--window=<name>] [--screens=<a pattern of screen/moment>] [--part=sliders|lists]
// THE LISTS A FINGER MOVES, ON THE BUILT PAGE (work/OWED.md: row O1523, left of it "NONE: the measure on a page";
// row O68, "A list that scrolls sideways does not scroll (the World map's lands, the Store's stock)"; row O766,
// the phones' World Map that "neither scrolls (upright) nor pans (sideways)"; row O2693, the Text size row under
// its list's foot after its own arrow, "the keys', the pad's and the fingers' roads unknown on the page").
//
// THE PLAN'S LINES:
//   game-plan/GAME-PLAN-settings.md l.248: "Drag vertically to scroll long lists (Upgrades, Store grids, Codex,
//     Settings)".
//   game-plan/GAME-PLAN-settings.md l.272: "Every screen ... is operable by touch alone".
//   game-plan/GAME-PLAN-settings.md l.297, the Settings by touch: "drag a slider or tap its groove", "tap a
//     stepper's arrow".
//   game-plan/SCREENS-menus.md l.517, the World Map of the two phones: "Scroll the route top to bottom", "Pan map
//     left to right".
//   game-plan/LEAD-RULINGS.md l.391, LR304, a list's bar: "on touch it shows the place only and the list is
//     dragged".
//
// WHY A CHECK OF THE PAGE: what a finger asks is held under Node by the words the page calls
// (tests/app/slider-drag.test.ts, tap.test.ts, lists-both-ways.test.ts, map-pan-bar.test.ts; src/app/inputs/lists.ts
// and tap.ts). Whether the PAGE calls them when a real finger lands, slides and lifts (src/app/game.ts, the
// listeners of the canvas and the window; `touch-action: none` on the canvas, index.html) no test under Node
// can say: no test under Node reaches a listener. A finger here is the browser's own (the devtools' road lays
// it: `Input.dispatchTouchEvent`), in the window as its device opens it (tests/app/true-window.mjs), on the page
// by its own clock (mode=live, a fresh save).
//
// THE ROAD, in each window a device touches:
//   A. THE SETTINGS (opened from the Title by the door's own press, each group shown in turn). Each slider of a
//      group that takes a press at rest:
//      TAP: a finger taps its groove at two places; the store holds two values, the larger at the place further
//        along.
//      SLIDE: a finger lands at the first place and goes sideways to the second, a part of the way a picture;
//        it lifts. The value never goes back on the way, and lifted it is the value the tap at the second place
//        set; the list the slider lies in stands where it stood.
//      SCROLL (a slider of a list longer than its box): a finger lands on the slider and goes up; the list
//        moves on and the value stays.
//      THE TEXT SIZE: a finger drags the group's list on, a part of the window at a time, to its end; at each
//        place at which the row's `more` arrow takes a press it is tapped; the size the store holds steps, and
//        both arrows of the row still take a press (the row stands in its list's sight). The size is put back by
//        the door (`setTextSize`).
//   B. THE LISTS OF THE SCREENS NAMED (the rows name "the World map's lands, the Store's stock": every moment of
//      those two screens the family holds, opened by the door `openLive`). Each list longer than its box: a
//      finger lands at its middle and goes along its way toward its start (so the list goes on), or the other way
//      where the list already stands at its end. The list moves that way. Where the door tells a bar and a thumb
//      of the list, the thumb stands as far along its track as the list along its way.
//
// THE PROOF HOLDS WHEN, in each window:
//   1. the page has the doors read here and the Settings show their groups;
//   2. FOUND: some slider of the Settings takes a press at rest;
//   3. TAP, 4. SLIDE, 5. SCROLL hold of every slider walked (5 of those in a list longer than its box);
//   6. THE TEXT SIZE: the arrow is reached at some place by the finger's drags, and at every place tapped the
//      size stepped and both arrows still take a press;
//   7. LISTS: some list longer than its box is found, and every one found moves under the finger;
//   8. THUMB: every thumb the door tells stands with its list;
//   9. the page threw nothing.
// SAID AND HELD BY NO LINE: how many sliders, places and lists were walked, and each list's way.
//
// PICKS of this check (its own; each undone in the line named):
//   PICK (the page tells no role of a control): a slider is a control of a setting whose value in the store is
//     a number and which has no stepper's arrow of its own name (`isSlider`). TAP then holds that it is one:
//     a control that is no slider fails there, in sight.
//   PICK (the plan names no places): the two places of a groove are its quarter and its three quarters, where
//     no end of the groove rounds the value (`FIRST`, `SECOND`).
//   PICK (the rows name two screens): the lists' walk is the World Map's and the Store's; another screen is
//     walked by `--screens=`, as slowly as a phone's window is drawn here.
//   PICK (a moment opened after another of its screen keeps the list's place, src/app/game.ts): a list found at
//     its end is dragged back, and is held to go back.
// NOT HELD HERE:
//   the pan bar of the sideways phone's World Map, which the FILE draws (its parts `scroll.track` and
//     `scroll.thumb`: tests/app/map-pan-bar.test.ts holds its place under Node): the door tells no thumb of it,
//     so where it stands on the page is a look, not a line of this check;
//   a second finger; the pressed look of a press that waits; the keys' and the pad's roads; the mouse (the wide
//     window's road of the Text size is tests/app/text-size-row-page-check.mjs).
// THE VIEW: no ride is opened here, so the field's first view (`field_zoom_start`) is read by nothing of this
// check and it holds the same at each.
// No number of the game is typed: the values are read from the store, the boxes from the page's doors.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit.
const PATIENCE_MS = 240000;
/** The pictures waited after a finger lifts or a door is pressed, and the parts a finger's way is gone in (the check's own). */
const SETTLE = 3;
const PARTS = 8;
/** The two places of a groove a finger is laid at, as parts of its width (the check's own PICK). */
const FIRST = 1 / 4;
const SECOND = 3 / 4;
/** How far a finger goes over a list, as a part of the window: up from a slider; a step of the walk to the Text size row (the check's own). */
const UP = 1 / 5;
const STEP = 1 / 12;
/** The most steps of that walk (the check's own bound). */
const STEPS = 80;
/** How far from its middle a finger goes along a list, as a part of the list's box (the check's own). */
const REACH = 3 / 8;
/** How near a thumb's way and its list's must be, as a part of the whole way (the check's own bound: the page lays a thumb on whole dots). */
const NEAR = 1 / 100;
const HALF = 2;
/** How many places a red line shows of all it found. */
const SHOWN = 4;
/** The gear of the Title, and the beginning of a group's tab (src/ui/layouts/settings). */
const GEAR = 'settings';
const TAB = 'menu.settings.group_';
/** A control of a setting, and the two arrows of a stepper (src/ui/binders/settings.ts `settingControl`, `lessControl`, `moreControl`). */
const SETTING = 'setting:';
const LESS_END = ':less';
const MORE_END = ':more';
/** The Text size's arrows (the setting's name is the plan's, GAME-PLAN-settings.md l.40). */
const LESS = `${SETTING}text_size_pct${LESS_END}`;
const MORE = `${SETTING}text_size_pct${MORE_END}`;
/** The screens whose lists are walked (the rows' own two; the PICK above). */
const SCREENS = '^(world_map|store)/';
const DOORS = ['controls', 'lists', 'setTextSize', 'pressControl', 'openLive', 'moments', 'screen'];

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const part = arg('part');
const screens = new RegExp(arg('screens') ?? SCREENS);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`lists-finger: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`lists-finger: NOTE  ${text}`);
console.log(`lists-finger: drawing with ${drawing}`);
const some = (list) => (list.length === 0 ? '' : `: ${list.slice(0, SHOWN).join(' | ')}${list.length > SHOWN ? ` (and ${list.length - SHOWN} more)` : ''}`);

try {
  // The windows a device touches (src/data/ui/rules.json `shapes`, read by tests/app/true-window.mjs), or the one asked.
  const names = arg('window') === null ? Object.keys(config().windows).filter((name) => typeof config().windows[name] === 'object') : [arg('window')];
  const touched = names.filter((name) => trueWindow(name).context.hasTouch === true);
  say(touched.length > 0, `the windows a device touches: ${touched.join(', ') || 'none'} (of ${names.join(', ')})`);
  for (const name of touched) {
    const opened = trueWindow(name);
    const context = await browser.newContext(opened.context);
    const page = await context.newPage();
    const thrown = [];
    page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
    await page.goto(`${site.url}?mode=live&window=${name}`);
    await page.evaluate(async () => { await window.showcase.ready; });
    const missing = await page.evaluate((doors) => doors.filter((door) => typeof window.game[door] !== 'function'), DOORS);
    if (missing.length > 0) { say(false, `${name}: the page has the doors read here (missing: ${missing.join(', ')})`); await context.close(); continue; }

    const touch = await context.newCDPSession(page);
    const pictures = (count) => page.evaluate(async (count) => { for (let i = 0; i < count; i += 1) await new Promise((next) => requestAnimationFrame(next)); }, count);
    const canvas = await page.evaluate(() => { const c = document.querySelector('canvas'); const r = c.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height }; });
    /** A place of the canvas, in its own dots, as a place of the page. */
    const onPage = (p) => ({ x: canvas.x + (p.x * canvas.width) / canvas.dotsWide, y: canvas.y + (p.y * canvas.height) / canvas.dotsHigh });
    const control = (id) => page.evaluate((id) => { const c = window.game.controls().find((k) => k.id === id); return c === undefined ? null : { x: c.x, y: c.y, width: c.width, height: c.height, enabled: c.enabled }; }, id);
    const listsNow = () => page.evaluate(() => window.game.lists());
    const listNamed = async (listName) => (await listsNow()).find((l) => l.name === listName) ?? null;
    /** The list that moves up and down whose box holds a place of the canvas, or none. */
    const listAt = async (p) => (await listsNow()).find((l) => l.axis === 'y' && p.x >= l.x && p.x < l.x + l.width && p.y >= l.y && p.y < l.y + l.height) ?? null;
    const value = (setting) => page.evaluate((setting) => window.game.core.store.setting(setting), setting);
    const size = () => page.evaluate(() => window.game.core.store.textSizePct());
    // THE FINGER: the browser's own touch, at places of the page.
    const point = (at) => [{ x: Math.round(at.x), y: Math.round(at.y) }];
    const down = (at) => touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(at) });
    const move = (at) => touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(at) });
    const lift = async () => { await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await pictures(SETTLE); };
    const tap = async (at) => { await down(at); await lift(); };
    /** A finger landed at a place and gone to another, a part of the way a picture; what `read` tells is gathered after each part. */
    const go = async (from, to, read) => {
      const seen = [];
      await down(from);
      for (let i = 1; i <= PARTS; i += 1) {
        await move({ x: from.x + ((to.x - from.x) * i) / PARTS, y: from.y + ((to.y - from.y) * i) / PARTS });
        await pictures(1);
        if (read !== undefined) seen.push(await read());
      }
      return seen;
    };

    if (part === null || part === 'sliders') {
      // A. THE SETTINGS.
      await page.evaluate((gear) => { window.game.pressControl(gear); }, GEAR);
      await page.waitForFunction((tab) => window.game.screen().id === 'settings' && window.game.controls().some((c) => c.id.startsWith(tab)), TAB, { timeout: PATIENCE_MS }).catch(() => undefined);
      const tabs = await page.evaluate((tab) => window.game.controls().filter((c) => c.id.startsWith(tab)).map((c) => c.id), TAB);
      say(tabs.length > 0, `${name}: the Settings stand with their groups (${tabs.length} tabs)`);
      const walked = [];
      const untapped = [];
      const unslid = [];
      const unscrolled = [];
      const resting = [];
      let inLists = 0;
      const places = [];
      for (const tab of tabs) {
        await page.evaluate((tab) => { window.game.pressControl(tab); }, tab);
        await pictures(SETTLE + SETTLE);
        const ids = await page.evaluate((setting) => window.game.controls().map((c) => c.id).filter((id) => id.startsWith(setting)), SETTING);
        const isSlider = async (id) => !id.slice(SETTING.length).includes(':') && !ids.includes(`${id}${LESS_END}`) && typeof (await value(id.slice(SETTING.length))) === 'number';
        for (const id of ids) {
          if (!(await isSlider(id))) continue;
          const setting = id.slice(SETTING.length);
          const was = await value(setting);
          const box = await control(id);
          if (box === null || !box.enabled) { resting.push(id); continue; }
          walked.push(id);
          const row = box.y + box.height / HALF;
          const first = onPage({ x: box.x + box.width * FIRST, y: row });
          const second = onPage({ x: box.x + box.width * SECOND, y: row });
          const list = await listAt({ x: box.x + box.width / HALF, y: row });
          // TAP.
          await tap(first);
          const one = await value(setting);
          await tap(second);
          const two = await value(setting);
          if (!(typeof one === 'number' && typeof two === 'number' && two > one)) untapped.push(`${id}: ${one} at the first place, ${two} at the second`);
          // SLIDE.
          await tap(first);
          const seen = await go(first, second, () => value(setting));
          await lift();
          const lifted = await value(setting);
          const after = list === null ? null : await listNamed(list.name);
          const back = seen.some((v, i) => i > 0 && v < seen[i - 1]);
          if (!(lifted === two && !back && (list === null || (after !== null && after.at === list.at)))) unslid.push(`${id}: from ${one} the finger's way read ${seen.join(',')}, lifted ${lifted} (the tap there set ${two})${list === null ? '' : `; its list ${list.at} then ${after === null ? 'gone' : after.at}`}`);
          // SCROLL.
          if (list !== null && list.over >= 1) {
            inLists += 1;
            await tap(first);
            const here = await control(id);
            const from = onPage({ x: here.x + here.width / HALF, y: here.y + here.height / HALF });
            const before = await listNamed(list.name);
            await go(from, { x: from.x, y: from.y - canvas.height * UP });
            await lift();
            const then = await listNamed(list.name);
            const kept = await value(setting);
            if (!(then !== null && before !== null && then.at > before.at && kept === one)) unscrolled.push(`${id}: its list ${before === null ? 'gone' : before.at} then ${then === null ? 'gone' : then.at} of ${list.over}, its value ${one} then ${kept}`);
            // The list's top again, by a finger that goes down from the list's upper part.
            if (then !== null) {
              const upper = onPage({ x: then.x + then.width / HALF, y: then.y + then.height / (HALF * HALF) });
              await go(upper, { x: upper.x, y: upper.y + canvas.height / HALF });
              await lift();
            }
          }
          // The value the save held, by the store's own door.
          await page.evaluate(([setting, was]) => { window.game.core.store.setSetting(setting, was); }, [setting, was]);
          await pictures(SETTLE);
        }
        // THE TEXT SIZE, in the group that shows its row.
        if (!ids.includes(MORE)) continue;
        const start = await size();
        for (let step = 0; step < STEPS; step += 1) {
          const here = await control(MORE);
          if (here === null) break;
          const list = (await listsNow()).find((l) => l.axis === 'y' && here.x + here.width / HALF >= l.x && here.x + here.width / HALF < l.x + l.width) ?? null;
          if (list === null) break;
          if (here.enabled) {
            await tap(onPage({ x: here.x + here.width / HALF, y: here.y + here.height / HALF }));
            const stepped = await page.waitForFunction((was) => window.game.core.store.textSizePct() !== was, start, { timeout: PATIENCE_MS }).then(() => true, () => false);
            await pictures(SETTLE + SETTLE);
            const [less, more, then] = [await control(LESS), await control(MORE), await listNamed(list.name)];
            places.push({ from: list.at, to: then === null ? null : then.at, stepped: stepped && (await size()) > start, stays: less !== null && less.enabled && more !== null && more.enabled });
            await page.evaluate((pct) => { window.game.setTextSize(pct); }, start);
            await page.waitForFunction((pct) => window.game.core.store.textSizePct() === pct, start, { timeout: PATIENCE_MS }).catch(() => undefined);
            await pictures(SETTLE + SETTLE);
          }
          // A step on: a finger landed on the list's left part goes up.
          const before = await listNamed(list.name);
          if (before === null) break;
          const from = onPage({ x: before.x + before.width / PARTS, y: before.y + before.height / HALF });
          await go(from, { x: from.x, y: from.y - canvas.height * STEP });
          await lift();
          const then = await listNamed(list.name);
          if (then === null || then.at === before.at) break;
        }
      }
      say(walked.length > 0, `${name}: FOUND: ${walked.length} sliders of the Settings take a press at rest (${walked.map((id) => id.slice(SETTING.length)).join(', ')})${resting.length ? `; ${resting.length} under their list's foot at rest, not walked` : ''}`);
      say(walked.length > 0 && untapped.length === 0, `${name}: TAP: a finger's tap at two places of the groove set two values, the larger further along, at ${walked.length - untapped.length} of ${walked.length} sliders${some(untapped)}`);
      say(walked.length > 0 && unslid.length === 0, `${name}: SLIDE: a finger gone sideways from the first place to the second carried the value there, never back, its list standing, at ${walked.length - unslid.length} of ${walked.length} sliders${some(unslid)}`);
      say(unscrolled.length === 0, `${name}: SCROLL: a finger gone up from a slider moved its list and left its value, at ${inLists - unscrolled.length} of ${inLists} sliders of a list longer than its box${some(unscrolled)}`);
      const lost = places.filter((p) => !p.stepped || !p.stays);
      say(places.length > 0 && lost.length === 0, `${name}: THE TEXT SIZE: a finger's tap on the row's arrow stepped the size and left both arrows taking a press at ${places.length - lost.length} of ${places.length} places of its list${some(lost.map((p) => `from ${p.from}: ${p.stepped ? 'stepped' : 'not stepped'}, ${p.stays ? 'stays' : 'left the list\'s sight'}`))}`);
      note(`${name}: the places tapped from, the list's place then and after: ${places.map((p) => `${p.from}>${p.to}`).join(' ') || 'none'}`);
    }

    if (part === null || part === 'lists') {
      // B. THE LISTS OF THE SCREENS NAMED.
      const moments = (await page.evaluate(() => window.game.moments())).filter((m) => screens.test(m));
      const unopened = [];
      const still = [];
      const astray = [];
      let found = 0;
      let thumbs = 0;
      const ways = new Set();
      for (const m of moments) {
        const [id, moment] = [m.slice(0, m.indexOf('/')), m.slice(m.indexOf('/') + 1)];
        const stands = await page.evaluate(([id, moment]) => { try { window.game.openLive(id, moment); return window.game.screen().id === id; } catch { return false; } }, [id, moment]);
        if (!stands) { unopened.push(m); continue; }
        // The screen stands when its own file is laid and its lists are told (the door tells none while the file is awaited).
        await page.waitForFunction((id) => window.game.screen().id === id && window.game.controls().length > 0, id, { timeout: PATIENCE_MS }).catch(() => undefined);
        await pictures(SETTLE);
        for (const list of (await listsNow()).filter((l) => l.over >= 1)) {
          found += 1;
          ways.add(`${id} ${list.axis}`);
          const back = list.at >= list.over;
          const by = back ? REACH : -REACH;
          const middle = { x: list.x + list.width / HALF, y: list.y + list.height / HALF };
          const far = list.axis === 'x' ? { x: middle.x + list.width * by, y: middle.y } : { x: middle.x, y: middle.y + list.height * by };
          await go(onPage(middle), onPage(far));
          await lift();
          const then = await listNamed(list.name);
          if (!(then !== null && (back ? then.at < list.at : then.at > list.at))) still.push(`${m}, ${list.name} (${list.axis}): ${list.at} then ${then === null ? 'gone' : then.at} of ${list.over}`);
          if (then !== null && then.bar !== undefined && then.thumb !== undefined) {
            thumbs += 1;
            const run = then.axis === 'x' ? then.bar.width - then.thumb.width : then.bar.height - then.thumb.height;
            const gone = then.axis === 'x' ? then.thumb.x - then.bar.x : then.thumb.y - then.bar.y;
            if (!(run > 0 && Math.abs(gone / run - then.at / then.over) <= NEAR)) astray.push(`${m}, ${list.name}: the thumb ${gone} of ${run}, the list ${then.at} of ${then.over}`);
          }
        }
      }
      say(found > 0 && still.length === 0, `${name}: LISTS: a finger moved ${found - still.length} of ${found} lists longer than their box, in ${moments.length - unopened.length} of ${moments.length} moments opened (${[...ways].sort().join(', ') || 'no way'})${some(still)}`);
      say(astray.length === 0, `${name}: THUMB: ${thumbs - astray.length} of ${thumbs} thumbs the door tells stand with their list${some(astray)}`);
      if (unopened.length > 0) note(`${name}: moments the door did not open${some(unopened)}`);
    }
    say(thrown.length === 0, `${name}: the page threw nothing${thrown.length ? `: ${thrown.join(' | ').slice(0, 300)}` : ''}`);
    await context.close();
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(`lists-finger: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
