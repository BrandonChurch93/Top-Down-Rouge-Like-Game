// node tests/app/remap-esc-cap-page-check.mjs [--window=<name>]
// ON THE BUILT PAGE THE CAP OF ESC IN PAUSE'S ROW IS NO SLOT (floor reader 7's fault 44; the lead's ruling fr7zh
// of Dec 11, 2026, 8:07 AM MT: "the cap of Esc in the row of Pause is the fixed binding ... shown, not a slot a
// player sets: selecting it opens no prompt and no key takes its place; the second slot of Pause stays a
// slot"; his terms: "your measure in the four windows at Text 100, 125 and 150").
//
// WHAT A PLAYER MEETS WHERE THIS CHECK FAILS. In Remap keys he clicks or taps the cap `Esc` of Pause: the prompt
// "Press any key" opens and the key he presses takes the place of Esc in the row.
//
// WHY A CHECK OF THE PAGE: the view and the taker are held under Node (tests/app/pause-esc-cap-is-no-slot.test.ts,
// floor reader 7's); that a pointer or a finger laid on the cap AS THE PAGE DRAWS IT opens nothing, and that the
// ring of the keys never comes to it, is the page's own (src/app/game.ts: its controls, its presses, its focus).
//
// THE ROAD: the built page driven by its doors (mode=capture, a save of the page), each judged window as its
// device opens it (tests/app/true-window.mjs), with a keyboard attached, once at each Text size the list of
// Remap keys is carried at for the window's family (the files read: src/ui/layouts/remap_keys). The Settings are
// opened by the gear, their Controls group, the row of Remap keys: by the doors. The place of the cap on the
// page is read from the carried file of the moment shown (the two slots of Pause's row, their boxes) and from
// where the page lays the row's slots (`placed`).
//
// THE PROOF HOLDS WHEN, in each window at each size:
//   1. Remap keys stand, the word of Esc is shown, and Pause's other slot is a control that takes a press;
//   2. one slot of Pause's row is switched off (the fixed binding shown, in the kit's dead state: the binder's
//      PICK of a look, src/ui/binders/remap_keys.ts `FIXED`) and bears its word; the row's other slot is live;
//   3. a click (a tap on a touch window) on the middle of that cap opens no prompt and the view stays;
//   4. THE CONTROL: the same press on Pause's other slot opens the prompt, and the Escape key closes it;
//   5. Tab pressed once for every control of the page and once more never brings the focus to the cap;
//   6. the cap pressed again and a key no row holds pressed after it change no key of any row; the page threw
//      nothing.
// NOT HELD: the look of the cap (the look pass); a real finger; the controller's list.
// No number of the game is typed: the boxes, the sizes and the words are read from the page and the carried files.
import { readdirSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

/** The check's own patience and shares (no number of the game). */
const SETTLE_MS = 300;
/** The most turns of the wheel that bring Pause's row into sight. */
const TURNS = 12;
const HALF = 2;
const PER_CENT = 100;
const FILES = 'src/ui/layouts/remap_keys';
const TEXT_SIZE = 'text_size_pct';
const GEAR = 'settings', CONTROLS = 'menu.settings.group_controls', REMAP_ROW = 'menu.settings.key_bindings.label';
const REMAP = 'remap_keys';
const PAUSE_ROW = 'menu.remap.pause', SLOT_ROLE = 'small', SLOT = 'slot:pause:';
const ESCAPE = 'Escape', TAB = 'Tab';
const LETTERS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];

const only = process.argv.find((a) => a.startsWith('--window='))?.slice('--window='.length);
const WINDOWS = Object.keys(config().windows).filter((name) => typeof config().windows[name] === 'object' && (only === undefined || only === name));
if (WINDOWS.length === 0) throw new Error(`No judged window named ${only}.`);

/** The two slots of Pause's row in a carried file: each with its box and its cap's word. */
function pauseSlots(file) {
  let found = null;
  const walk = (el) => {
    const kids = el.children ?? [];
    if (kids.some((k) => k.text_key === PAUSE_ROW)) found = kids.filter((k) => k.role === SLOT_ROLE).map((k) => ({ box: k.box, word: (k.children ?? [])[0]?.text ?? null }));
    for (const k of kids) if (found === null) walk(k);
  };
  for (const el of readJson(file).elements) if (found === null) walk(el);
  return found;
}

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, line) => { if (!ok) bad += 1; console.log(`remap-esc-cap: ${ok ? 'PASS' : 'FAIL'}  ${line}`); };
console.log(`remap-esc-cap: drawing with ${drawing}`);

async function visit(name, size) {
  const { family, context: opens } = trueWindow(name);
  const context = await browser.newContext(opens);
  const page = await context.newPage();
  const thrown = [];
  page.on('pageerror', (e) => thrown.push(String(e.message ?? e)));
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game&save=page`);
  await page.evaluate(async () => { await window.showcase.ready; });
  const tag = `${name}, Text ${size}`;
  await page.evaluate(async ({ settle, name, size, road }) => {
    const g = window.game;
    const wait = () => new Promise((next) => setTimeout(next, settle));
    g.core.store.setSetting(name, size);
    g.core.setAttached({ keyboard: true });
    for (const id of road) { g.core.act(id); await wait(); await g.draw(); }
  }, { settle: SETTLE_MS, name: TEXT_SIZE, size, road: [GEAR, CONTROLS, REMAP_ROW] });
  const read = () => page.evaluate(async ({ settle, slot }) => {
    const g = window.game;
    await new Promise((next) => setTimeout(next, settle));
    await g.draw();
    const c = document.querySelector('canvas'); const r = c.getBoundingClientRect();
    const controls = g.controls().map((k) => ({ id: k.id, enabled: k.enabled }));
    return {
      id: g.screen().id, moment: g.screen().moment, texts: g.shownTexts(), controls,
      slots: controls.filter((k) => k.id.startsWith(slot)).map((k) => ({ ...k, at: g.placed(k.id) })),
      listening: g.core.view()?.listening ?? null, focus: g.focus(), keys: JSON.stringify(g.core.bindings().keyboard ?? null),
      canvas: { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height },
    };
  }, { settle: SETTLE_MS, slot: SLOT });

  const onPage = (x, y, canvas) => ({ x: canvas.x + (x * canvas.width) / canvas.dotsWide, y: canvas.y + (y * canvas.height) / canvas.dotsHigh });
  const press = async (box, canvas) => {
    const p = onPage(box.x + box.width / HALF, box.y + box.height / HALF, canvas);
    if (opens.hasTouch) await page.touchscreen.tap(p.x, p.y); else await page.mouse.click(p.x, p.y);
  };
  // Pause's row is brought into sight where its list has moved it out (a phone): the wheel over the list, by how
  // far the list must have moved for the row's last slot to stand whole (`placed().reach`, `lists()`).
  const sight = async () => {
    // How far a turn of the wheel moves the list is the browser's and the page's: measured from each turn, the next asked by it.
    let turns = 0, gain = null, before = null, asked = 0;
    for (; turns < TURNS; turns += 1) {
      const where = await page.evaluate(async ({ slot }) => {
        const g = window.game; await g.draw();
        const at = g.controls().map((k) => k.id).filter((id) => id.startsWith(slot)).map((id) => g.placed(id));
        const last = at.length === 0 ? null : at[at.length - 1];
        const list = last === null || last.list === null ? null : g.lists().find((l) => l.name === last.list) ?? null;
        const c = document.querySelector('canvas'); const r = c.getBoundingClientRect();
        return { last, list, whole: at.every((p) => p !== null && !p.unseen && !p.cut), canvas: { x: r.x, y: r.y, width: r.width, height: r.height, dotsWide: c.width, dotsHigh: c.height } };
      }, { slot: SLOT });
      if (where.whole || where.last === null || where.list === null || where.last.reach === null) break;
      const over = onPage(where.list.x + where.list.width / HALF, where.list.y + where.list.height / HALF, where.canvas);
      await page.mouse.move(over.x, over.y);
      if (before !== null && asked !== 0 && where.list.at !== before && where.list.at > 0 && where.list.at < where.list.over) gain = (where.list.at - before) / asked;
      before = where.list.at;
      asked = (where.last.reach - where.list.at) / (gain ?? where.canvas.dotsHigh / where.canvas.height);
      await page.mouse.wheel(0, asked);
      await page.evaluate((settle) => new Promise((next) => setTimeout(next, settle)), SETTLE_MS);
    }
    return turns;
  };
  const turns = await sight();
  const first = await read();
  const file = `${FILES}/${first.moment}_${family}${size === PER_CENT ? '' : `_t${size}`}.json`;
  const carried = first.id === REMAP ? pauseSlots(file) : null;
  // 1. Remap keys stand; Pause's row has its slots on the page, each with a place.
  const stands = first.id === REMAP && carried !== null && first.slots.length === carried.length && first.slots.length > 1 && first.slots.every((k) => k.at !== null && !k.at.unseen);
  say(stands, `${tag}: Remap keys stand (${first.id}/${first.moment}) and Pause's row lays its ${first.slots.length} slots in sight (${turns} turns of the wheel over its list)`);
  if (!stands) { console.log(`remap-esc-cap:   read: ${JSON.stringify({ carried, slots: first.slots })}`); await context.close(); return; }
  // 2. One slot of Pause is switched off (the fixed binding shown), the other takes a press.
  const dead = first.slots.filter((k) => !k.enabled), alive = first.slots.filter((k) => k.enabled);
  const split = dead.length === 1 && alive.length === first.slots.length - 1;
  const word = split ? carried[first.slots.indexOf(dead[0])].word : null;
  say(split && word !== null && first.texts.includes(word), `${tag}: one slot of Pause is switched off and bears the word "${word}", shown; ${alive.length} other slot of the row takes a press`);
  if (!split) { await context.close(); return; }
  // 3. A press on the middle of the fixed cap opens no prompt and the view stays.
  await press(dead[0].at, first.canvas);
  const afterDead = await read();
  say(afterDead.id === REMAP && afterDead.listening === null && afterDead.keys === first.keys, `${tag}: a ${opens.hasTouch ? 'tap' : 'click'} on the middle of the cap "${word}" opens no prompt (listening ${JSON.stringify(afterDead.listening)}) and the view stays`);
  // 4. THE CONTROL: the same press on Pause's other slot opens the prompt, and Escape closes it.
  await press(alive[0].at, afterDead.canvas);
  const afterLive = await read();
  await page.keyboard.press(ESCAPE);
  const closed = await read();
  say(afterLive.listening !== null && closed.listening === null && closed.id === REMAP && closed.keys === first.keys, `${tag}: THE CONTROL: the same press on Pause's other slot opens the prompt (listening ${JSON.stringify(afterLive.listening)}) and Escape closes it, no key changed`);
  // 5. Tab, once for every control of the page and once more, never brings the focus to the fixed cap.
  let onDead = 0; const met = new Set();
  for (let i = 0; i <= closed.controls.length; i += 1) {
    await page.keyboard.press(TAB);
    const f = await page.evaluate(async () => { await window.game.draw(); return window.game.focus(); });
    if (f !== null && f !== undefined) met.add(typeof f === 'string' ? f : f.id ?? JSON.stringify(f));
    if (f === dead[0].id || f?.id === dead[0].id) onDead += 1;
  }
  say(onDead === 0 && met.size > 0, `${tag}: Tab pressed ${closed.controls.length + 1} times stood on ${met.size} controls and ${onDead} times on the cap "${word}"`);
  // 6. The fixed cap pressed again and a key no row holds pressed after: no key of any row changes; nothing thrown.
  const held = new Set((first.keys.match(/Key[A-Z]/g) ?? []).map((k) => k.slice(-1)));
  const spare = LETTERS.find((l) => !held.has(l) && !first.texts.includes(l));
  // The keys have moved the list under the focus: the row is brought back and the cap pressed where it now stands.
  await sight();
  const again = await read();
  const deadNow = again.slots.find((k) => k.id === dead[0].id);
  await press(deadNow.at, again.canvas);
  await page.keyboard.press(`Key${spare}`);
  const last = await read();
  say(deadNow.at !== null && !deadNow.at.unseen && last.keys === first.keys && last.listening === null && thrown.length === 0, `${tag}: the cap pressed again where it stands after the keys and the key ${spare} after it: no key of any row changed, no prompt stands, the page threw ${thrown.length}`);
  await context.close();
}

try {
  for (const name of WINDOWS) {
    const { family } = trueWindow(name);
    const sizes = [...new Set(readdirSync(FILES).filter((f) => f.includes(`_${family}`) && f.endsWith('.json')).map((f) => Math.round(readJson(`${FILES}/${f}`).text_scale * PER_CENT)))].sort((a, b) => a - b);
    console.log(`remap-esc-cap: ${name} (${family}): Remap keys are carried at Text ${sizes.join(', ')}`);
    for (const size of sizes) await visit(name, size);
  }
} finally {
  await browser.close();
  await site.close();
}
console.log(bad === 0 ? 'remap-esc-cap: PASS' : `remap-esc-cap: FAIL (${bad})`);
process.exit(bad === 0 ? 0 : 1);
