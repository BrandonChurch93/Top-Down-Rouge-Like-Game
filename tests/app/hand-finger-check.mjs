// node tests/app/hand-finger-check.mjs [--window=<name>] [--stills=<folder>]
// THE FINGER AND THE FOCUS ON THE OPEN HAND, ON THE REAL PAGE (kit/addenda/037, rule 4: "the sheet over the card, wherever a
// finger rests on a card for `level_up_long_press_s`, on every shape. A long press never chooses, and lifting
// the finger closes the sheet"; rule 5: a dimmed tool keeps "their reason on demand"). tests/app/hand-rest.test.ts
// holds the count step by step on the app's core under Node; this holds that the BUILT PAGE, running by its own
// clock (mode=live, a fresh save), takes a finger so: a ride begun from the Title, the knight left standing
// until the first hand opens and its moment is at rest, then the pointers of a finger (pointerType touch) sent
// to the page's own canvas and window, where the page listens.
// The ride before the first hand is hastened, and a Pause the page lays on itself for a stalled picture is
// resumed, as tests/app/hand-page-check.mjs does and says; from the step a hand opens no step is asked beside
// the loop's.
// The proof holds when:
//   1. a finger that lands on a card and rests chooses nothing at its landing, and the fact
//      `ui().handDetail` says the card from some picture on, the hand and its moment at rest as they were;
//   2. the picture with the detail is not the picture without it;
//   3. the lift closes it: the fact says nothing more, and the same hand stands at rest, nothing chosen;
//   4. a finger that lands on a card and slides off its landing before it lifts chooses nothing;
//   5. a finger that rests on a tool is told the tool by its name of the layout, and its lift acts on nothing
//      (the charges and the cards stand as they were);
//   6. THE FOCUS (rule 4: "the detail strip, wherever a card or a tool has the focus of a mouse, keys or a
//      controller, on every shape"): the mouse moved over a card, the fact `ui().handFocus` says that card;
//      moved off every control, it says nothing; a key pressed, it says what the keys' focus is on
//      (`window.game.focus()`); and none of it chooses;
//   7. a tap, down and up at once, chooses: the choice is told;
//   8. THE MOUSE (kit/addenda/037-level-up-is-a-moment.md l.112, rule 10: "A choice needs a press and a release
//      on the same card"): the mouse pressed on a card and held chooses nothing at the press, and released
//      off that card it chooses nothing;
//   9. with `--choose=mouse` the choice of 7 is the mouse's: pressed on the card and held it chooses nothing,
//      and its release on the same card chooses.
//  10. THE BANISH PROMPT'S TWO BUTTONS (the lead's ruling of Dec 6, 2026, 9:25 PM MT, on reader 6's table 27:
//      "the panel's CANCEL and BANISH at the finger down" is a fault): the prompt opened by taps (the Banish
//      tool, then a card), a finger down on CANCEL and held answers nothing, and its lift cancels with the
//      charge unspent; opened again, a finger down on BANISH and held answers nothing, slid off and lifted
//      it answers nothing, and a tap on BANISH banishes: the prompt closes and the charge is spent.
//  11. THE KEY AND THE CONTROLLER'S BUTTON (kit/addenda/037-level-up-is-a-moment.md l.112, rule 10: "A choice
//      needs a press and a release on the same card"; the lead's ruling of Dec 7, 2026, 3:33 AM MT, on reader
//      6's table 28, row 9: "A key chooses at its lift, on the card that had the focus at its press; a repeat
//      chooses nothing; a key already down when the gate opens is no press until it has lifted and is pressed
//      anew ... The same for a controller button"). With `--choose=key` the choice of 7 is the number key of
//      the first card, with `--choose=enter` it is Enter on the card in the keys' focus, with `--choose=pad`
//      the Confirm button of a controller (a made-up one, laid under `navigator.getGamepads`):
//      a. pressed while the first hand rises, before it takes a press, and held until the hand rests, its
//         lift chooses nothing;
//      b. pressed anew on the hand at rest and held, it chooses nothing at the press, nor (a key) at the
//         browser's repeats of it;
//      c. Enter and the button: the focus moved to another control while it is held, its lift chooses the
//         card that had the focus at the press; the number key: the card of its number;
//      d. the lift chooses.
// Last line: `hand-finger: PASS` or `hand-finger: FAIL`; exit code 0 only on PASS.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
/** The far limit of a wait for the focus's fact, which comes with the next step of the page or not at all. */
const FOCUS_MS = 30000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The pictures waited after a lift before the hand is read again (the check's own). */
const AFTER = 4;
/** The times a part is tried again where the page paused itself under the finger (software drawing). */
const TRIES = 3;
/** The time of the long press, in ms: the setting `level_up_long_press_s` (kit/addenda/037, rule 4), read from the data. */
const MS_A_SECOND = 1000;
const LONG_MS = readJson('src/data/settings.json').level_up_long_press_s.value * MS_A_SECOND;
const FIRST_CARD = 'card:0';
const TOOL = 'run.card.tool_reroll';
const WINDOW = 'phoneUpright';
/** The finger's own number among the pointers (the check's own). */
const FINGER = 7;
/** The keys of 11, by the word of `--choose`: the code a browser gives the key and its `key` (the first card's number key; Enter). */
const KEYS = { key: { code: 'Digit1', key: '1' }, enter: { code: 'Enter', key: 'Enter' } };
/** The Gamepad API's standard mapping: the place of the lower face button, the page's Confirm (src/app/inputs/gamepad.ts `PAD.a`), and how many buttons a standard controller has. */
const PAD_CONFIRM = 0;
const PAD_BUTTONS = 17;
/** The browser's repeats of a held key tried in 11 b (the check's own). */
const REPEATS = 3;

/** Put in the page before its own code: the ride to the first hand hastened, the page's own Pause resumed, both counted. */
const watchScript = (early) => `(() => {
  const W = (window.__handFinger = { resumed: 0, hastened: 0, faults: [], pictures: 0, pad: null, early: null, chosen: [] });
  // A made-up controller, where the check lays one: the browser's own answer until then.
  const real = typeof navigator.getGamepads === 'function' ? navigator.getGamepads.bind(navigator) : () => [];
  navigator.getGamepads = () => (W.pad === null ? real() : [W.pad]);
  const EARLY = ${JSON.stringify(early)};
  /** 11 a: the key or the button goes down on the first picture of the first hand, while it takes no press yet. */
  const pressEarly = (g) => {
    if (EARLY === null || W.early !== null) return;
    const now = g.state();
    const open = now === null ? null : now.run.overlay;
    if (open === null || open.kind !== 'hand') return;
    W.early = { gate: now.run.gateTick, from: open.inputFrom, before: now.run.gateTick < open.inputFrom };
    if (EARLY.pad !== undefined) {
      W.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: EARLY.buttons }, (_, i) => ({ pressed: i === EARLY.pad })) };
    } else window.dispatchEvent(new KeyboardEvent('keydown', { code: EARLY.code, key: EARLY.key, bubbles: true, cancelable: true }));
  };
  const look = () => {
    try {
      W.pictures += 1;
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        const ui = g.core.ui();
        if (state.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        if (state.run.overlay === null && !W.met) {
          for (let i = 0; i < ${HASTE}; i++) {
            const now = g.state();
            if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
        } else if (state.run.overlay !== null && state.run.overlay.kind === 'hand') W.met = true;
        pressEarly(g);
        const part = ui.handMoment ?? null;
        if (part !== null && part.name === 'choice' && W.chosen[W.chosen.length - 1] !== part.chosen) W.chosen.push(part.chosen);
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const only = arg('window') ?? WINDOW;
const stills = arg('stills');
/** Who makes the one choice of the check: the finger (as it stood), the mouse, a number key, Enter or a controller's button. */
const chooseBy = arg('choose') ?? 'finger';
if (!['finger', 'mouse', 'key', 'enter', 'pad'].includes(chooseBy)) throw new Error(`--choose=${chooseBy}: finger, mouse, key, enter or pad.`);
/** True where the choice is made by a lift of a key or of a button (11). */
const byLift = chooseBy === 'key' || chooseBy === 'enter' || chooseBy === 'pad';
const WATCH_SCRIPT = watchScript(!byLift ? null : chooseBy === 'pad' ? { pad: PAD_CONFIRM, buttons: PAD_BUTTONS } : KEYS[chooseBy]);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`hand-finger: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`hand-finger: drawing with ${drawing}`);

try {
  const win = config().windows[only];
  if (typeof win !== 'object') throw new Error(`No window named ${only} in config/showcase.json.`);
  const name = only;
  // The window as its device opens it: the points, the px a point and the touch of its family (tests/app/true-window.mjs).
  const context = await browser.newContext(trueWindow(only).context);
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const until = async (what, test, given, patience = PATIENCE_MS) => {
    const t0 = Date.now();
    for (;;) {
      if (await page.evaluate(test, given)) return true;
      if (Date.now() - t0 > patience) { say(false, `${name}: ${what} did not come in ${patience} ms`); return false; }
      await new Promise((r) => setTimeout(r, REST_MS));
    }
  };
  /** The hand as the page stands: its number, its cards, the charges, the moment's part, the fact and the Pause. */
  const read = () => page.evaluate(() => {
    const g = window.game;
    const state = g.state();
    const open = state === null ? null : state.run.overlay;
    const hand = open !== null && open.kind === 'hand' ? open : null;
    const ui = g.core.ui();
    return {
      hand: hand === null ? null : hand.handNo,
      cards: hand === null ? null : JSON.stringify(hand.cards),
      charges: state === null ? null : JSON.stringify(state.charges),
      part: (ui.handMoment ?? null) === null ? null : ui.handMoment.name,
      ask: hand === null ? null : hand.banishAsk,
      detail: ui.handDetail ?? null,
      paused: state !== null && state.run.pause !== null,
      pictures: window.__handFinger.pictures,
      now: performance.now(),
    };
  });
  /** A pointer of the finger, on the middle of a control as the page lays it and `slide` of its width aside. */
  const finger = (type, id, slide = 0) => page.evaluate(({ type, id, slide, pointer }) => {
    const canvas = document.getElementById('stage');
    const k = window.game.controls().find((b) => b.id === id);
    if (!k || !canvas) return false;
    const r = canvas.getBoundingClientRect();
    const at = { clientX: r.left + r.width * (k.x + k.width / 2 + slide * k.width) / canvas.width, clientY: r.top + r.height * (k.y + k.height / 2) / canvas.height };
    const event = new PointerEvent(type, { pointerId: pointer, pointerType: 'touch', isPrimary: true, bubbles: true, cancelable: true, button: 0, ...at });
    (type === 'pointerdown' ? canvas : window).dispatchEvent(event);
    // The stamp the browser gave the event, in ms of the page's clock (never 0: the page has stood a while).
    return event.timeStamp;
  }, { type, id, slide, pointer: FINGER });
  /** The picture the game draws, by its hash; written where stills are asked for. */
  const still = async (word) => {
    const url = await page.evaluate(() => window.showcase.gamePng()).catch((e) => `fault: ${String(e.message ?? e).slice(0, 120)}`);
    if (!url.startsWith('data:')) return url;
    const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (stills !== null) { mkdirSync(stills, { recursive: true }); writeFileSync(join(stills, `${name}-${word}.png`), bytes); }
    return createHash('sha256').update(bytes).digest('hex');
  };
  const atRest = () => until('the hand at rest, unpaused', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    const ui = s ? g.core.ui() : null;
    return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
  });
  const pictures = async (n) => until(`${n} pictures more`, (to) => window.__handFinger.pictures >= to, (await read()).pictures + n);
  /**
   * A finger rests on a control until the fact stands, then lifts. Tried again where the page paused itself
   * under the finger (the Pause ends the rest, as it must: the hand's screen does not stand under it).
   */
  const restOn = async (id, word) => {
    for (let i = 0; i < TRIES; i++) {
      if (!await atRest()) return null;
      const before = await read();
      const plain = await still(`${word}-before`);
      const down = await finger('pointerdown', id);
      if (!down) return { before, fault: `the page lays no control ${id}` };
      // Read a picture after the landing, so a press taken at the landing shows as the choice it began.
      await pictures(1);
      const landed = await read();
      // The wait ends too where the hand did not stay as it was: a Pause, a choice, another hand, none.
      const stood = await until(`the detail of ${id}`, (hand) => {
        const g = window.game;
        const s = g.state();
        const ui = g.core.ui();
        return (ui.handDetail ?? null) !== null || s === null || s.run.pause !== null || s.run.overlay === null || s.run.overlay.handNo !== hand || (ui.handMoment ?? null) === null || ui.handMoment.name !== 'rest';
      }, before.hand);
      const told = await read();
      const shown = told.detail === null ? null : await still(`${word}-detail`);
      await finger('pointerup', id);
      const lifted = await read();
      await pictures(AFTER);
      const after = await read();
      if (stood && told.detail === null && told.paused) continue;
      return { before, landed, told, lifted, after, plain, shown, landedMs: landed.now - down };
    }
    return { fault: `the page paused itself under the finger ${TRIES} times` };
  };

  /** 11: the key or the button of the check, down and up. A key by the browser's own keyboard; the button on the made-up controller. */
  const lever = (down) => chooseBy === 'pad'
    ? page.evaluate(({ at, down }) => { window.__handFinger.pad.buttons[at] = { pressed: down }; }, { at: PAD_CONFIRM, down })
    : down ? page.keyboard.down(KEYS[chooseBy].code) : page.keyboard.up(KEYS[chooseBy].code);

  const title = await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
  const began = title && await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  say(began === true, `${name}: RIDE pressed on the Title of a fresh save`);
  // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
  const laidFamily = await page.evaluate(() => window.game.layout().family);
  say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);

  // 11 a. The key or the button that went down while the first hand rose is lifted on the hand at rest.
  let early = null;
  if (byLift && began === true && await atRest()) {
    const before = await read();
    const told = await page.evaluate(() => window.__handFinger.early);
    await pictures(AFTER);
    const held = await read();
    await lever(false);
    await pictures(AFTER);
    early = { before, told, held, after: await read() };
  }
  if (byLift) {
    say(early !== null && early.told !== null && early.told.before === true, `${name}: the ${chooseBy} went down while the first hand took no press yet (${JSON.stringify(early?.told ?? null)})`);
    say(early !== null && early.held.part === 'rest' && early.before.hand === early.held.hand && early.before.cards === early.held.cards && early.before.charges === early.held.charges,
      `${name}: held until the hand rested, it chose nothing (${JSON.stringify(early === null ? null : { part: early.held.part, hand: early.held.hand })})`);
    say(early !== null && early.after.part === 'rest' && early.before.hand === early.after.hand && early.before.cards === early.after.cards && early.before.charges === early.after.charges,
      `${name}: its lift on the hand at rest chose nothing (${JSON.stringify(early === null ? null : { part: early.after.part, hand: early.after.hand })})`);
  }

  // 1 to 3. A finger rests on a card.
  const card = began === true ? await restOn(FIRST_CARD, 'card') : null;
  const same = (a, b) => a.hand === b.hand && a.cards === b.cards && a.charges === b.charges;
  // The rest is counted by the page's clock (tests/app/hand-rest-clock.test.ts): on a page whose picture after the
  // landing came the long press's time later, the sheet's fact stands at that reading already, and rightly.
  say(card !== null && card.fault === undefined && card.landed.part === 'rest' && same(card.before, card.landed) && (card.landed.detail === null || card.landedMs >= LONG_MS),
    `${name}: a finger landed on ${FIRST_CARD} chooses nothing at its landing, and no sheet stands before level_up_long_press_s (${JSON.stringify(card?.fault ?? { part: card?.landed.part, hand: card?.landed.hand, detail: card?.landed.detail, readAfterMs: Math.round(card?.landedMs ?? 0) })})`);
  say(card !== null && card.fault === undefined && JSON.stringify(card.told.detail) === JSON.stringify({ card: 0 }) && card.told.part === 'rest' && same(card.before, card.told),
    `${name}: resting, the fact says the card and the hand stands at rest as it was (${JSON.stringify(card?.told?.detail ?? null)}, ${card?.told?.part}, ${card ? card.told.pictures - card.landed.pictures : '-'} pictures after the landing)`);
  say(card !== null && card.fault === undefined && typeof card.plain === 'string' && typeof card.shown === 'string' && !card.plain.startsWith('fault') && !card.shown.startsWith('fault') && card.plain !== card.shown,
    `${name}: the picture with the detail is not the picture without it (${String(card?.plain).slice(0, 12)} and ${String(card?.shown).slice(0, 12)})`);
  say(card !== null && card.fault === undefined && card.lifted.detail === null && card.after.detail === null && card.after.part === 'rest' && same(card.before, card.after),
    `${name}: the lift closed it and nothing was chosen (${JSON.stringify({ detail: card?.after?.detail ?? null, part: card?.after?.part, hand: card?.after?.hand })})`);

  // 4. A finger that slides off its landing chooses nothing.
  let slid = null;
  if (card !== null && card.fault === undefined && await atRest()) {
    const before = await read();
    await finger('pointerdown', FIRST_CARD);
    await finger('pointermove', FIRST_CARD, 1);
    await finger('pointerup', FIRST_CARD, 1);
    await pictures(AFTER);
    slid = { before, after: await read() };
  }
  say(slid !== null && (slid.after.paused || (slid.after.part === 'rest' && same(slid.before, slid.after) && slid.after.detail === null)),
    `${name}: a finger that slid a card's width off its landing and lifted chose nothing (${JSON.stringify(slid === null ? null : { part: slid.after.part, hand: slid.after.hand, paused: slid.after.paused })})`);

  // 5. A finger rests on a tool.
  const tool = slid !== null ? await restOn(TOOL, 'tool') : null;
  const toolName = tool !== null && tool.fault === undefined && tool.told.detail !== null ? tool.told.detail.tool : undefined;
  say(tool !== null && tool.fault === undefined && typeof toolName === 'string' && toolName.endsWith(TOOL.slice(TOOL.lastIndexOf('_') + 1)) && tool.after.detail === null && tool.after.part === 'rest' && same(tool.before, tool.after),
    `${name}: a finger resting on ${TOOL} is told the tool by its name of the layout (${JSON.stringify(tool?.fault ?? tool?.told?.detail ?? null)}), and its lift acted on nothing (${JSON.stringify({ part: tool?.after?.part, charges: tool?.after?.charges })})`);
  say(tool !== null && tool.fault === undefined && typeof tool.plain === 'string' && typeof tool.shown === 'string' && !tool.plain.startsWith('fault') && !tool.shown.startsWith('fault') && tool.plain !== tool.shown,
    `${name}: the picture with the tool's caption is not the picture without it (${String(tool?.plain).slice(0, 12)} and ${String(tool?.shown).slice(0, 12)})`);

  // 6. The focus of the mouse and of the keys.
  const LAST_CARD = 'card:1';
  let focus = null;
  if (tool !== null && tool.fault === undefined && await atRest()) {
    const before = await read();
    /** The middle of a control in the page's own points; and a point of the window that lies on no control. */
    const places = await page.evaluate((id) => {
      const canvas = document.getElementById('stage');
      const r = canvas.getBoundingClientRect();
      const all = window.game.controls();
      const k = all.find((b) => b.id === id);
      const client = (x, y) => ({ x: r.left + r.width * x / canvas.width, y: r.top + r.height * y / canvas.height });
      const free = [];
      for (let i = 1; i < 8 && free.length === 0; i++) for (let j = 1; j < 8 && free.length === 0; j++) {
        const x = canvas.width * i / 8;
        const y = canvas.height * j / 8;
        if (!all.some((b) => x >= b.x && y >= b.y && x < b.x + b.width && y < b.y + b.height)) free.push(client(x, y));
      }
      return { on: k ? client(k.x + k.width / 2, k.y + k.height / 2) : null, off: free[0] ?? null };
    }, LAST_CARD);
    const says = (want) => until(`the focus's fact ${want}`, (w) => JSON.stringify(window.game.core.ui().handFocus ?? null) === w, want, FOCUS_MS);
    const focusNow = () => page.evaluate(() => window.game.core.ui().handFocus ?? null);
    focus = { before, places };
    if (places.on !== null && places.off !== null) {
      await page.mouse.move(places.on.x, places.on.y);
      focus.over = await says(JSON.stringify({ card: 1 }));
      focus.overSaid = await focusNow();
      await page.mouse.move(places.off.x, places.off.y);
      focus.off = await says('null');
      focus.offSaid = await focusNow();
      await page.keyboard.press('ArrowRight');
      focus.keys = await until('the keys\' focus told', () => {
        const id = window.game.focus();
        const said = window.game.core.ui().handFocus ?? null;
        if (id === null || said === null) return false;
        const card = /^card:(\d+)$/.exec(id);
        return card !== null ? said.card === Number(card[1]) : typeof said.tool === 'string' && said.tool.endsWith(id.slice(id.lastIndexOf('_') + 1));
      }, undefined, FOCUS_MS);
      focus.keysOn = await page.evaluate(() => window.game.focus());
      focus.keysSaid = await focusNow();
    }
    focus.after = await read();
  }
  say(focus !== null && focus.over === true, `${name}: the mouse over ${LAST_CARD}: the focus's fact says the card (${JSON.stringify(focus?.overSaid ?? null)})`);
  say(focus !== null && focus.off === true, `${name}: the mouse on no control: the fact says nothing (${JSON.stringify(focus?.offSaid ?? null)})`);
  say(focus !== null && focus.keys === true, `${name}: a key pressed: the fact says what the keys' focus is on (${focus?.keysOn}: ${JSON.stringify(focus?.keysSaid ?? null)})`);
  say(focus !== null && focus.after.part === 'rest' && same(focus.before, focus.after), `${name}: the focus chose nothing (${JSON.stringify(focus === null ? null : { part: focus.after.part, hand: focus.after.hand })})`);

  // 8. The mouse pressed on a card and released off it.
  let press = null;
  if (focus !== null && focus.places.on !== null && focus.places.off !== null && await atRest()) {
    const before = await read();
    await page.mouse.move(focus.places.on.x, focus.places.on.y);
    await page.mouse.down();
    await pictures(AFTER);
    const held = await read();
    await page.mouse.move(focus.places.off.x, focus.places.off.y);
    await page.mouse.up();
    await pictures(AFTER);
    press = { before, held, after: await read() };
  }
  say(press !== null && press.held.part === 'rest' && same(press.before, press.held),
    `${name}: the mouse pressed on ${LAST_CARD} and held chose nothing at the press (${JSON.stringify(press === null ? null : { part: press.held.part, hand: press.held.hand })})`);
  say(press !== null && press.after.part === 'rest' && same(press.before, press.after),
    `${name}: the mouse released off the card chose nothing (${JSON.stringify(press === null ? null : { part: press.after.part, hand: press.after.hand })})`);

  // 10. The Banish prompt's two buttons under the finger.
  const BANISH_TOOL = 'run.card.tool_banish';
  const CONFIRM = 'run.card.banish_confirm';
  const CANCEL = 'run.card.cancel';
  /** The prompt stands (or, `up` false, is gone) and the hand takes a press. */
  const prompt = (up) => until(`the Banish prompt ${up ? 'up' : 'gone'}`, (want) => {
    const s = window.game.state();
    const o = s ? s.run.overlay : null;
    return !!o && o.kind === 'hand' && s.run.pause === null && (o.banishAsk !== null) === want && s.run.gateTick >= o.inputFrom && window.game.controls().some((b) => b.id === (want ? 'run.card.cancel' : 'card:0'));
  }, up, FOCUS_MS);
  /** The prompt opened as a player opens it: a tap on the tool, a tap on a card. */
  const openPrompt = async () => {
    if (!await atRest()) return false;
    await finger('pointerdown', BANISH_TOOL);
    await finger('pointerup', BANISH_TOOL);
    await pictures(AFTER);
    await finger('pointerdown', LAST_CARD);
    await finger('pointerup', LAST_CARD);
    return prompt(true);
  };
  let panel = null;
  if (tool !== null && tool.fault === undefined && await atRest()) {
    const before = await read();
    const up = await openPrompt();
    await pictures(AFTER);
    await finger('pointerdown', CANCEL);
    await pictures(AFTER);
    const held = await read();
    await finger('pointerup', CANCEL);
    const gone = await prompt(false);
    const cancelled = await read();
    const again = await openPrompt();
    await pictures(AFTER);
    await finger('pointerdown', CONFIRM);
    await pictures(AFTER);
    const heldOn = await read();
    await finger('pointermove', CONFIRM, 2);
    await finger('pointerup', CONFIRM, 2);
    await pictures(AFTER);
    const slidOff = await read();
    await finger('pointerdown', CONFIRM);
    await finger('pointerup', CONFIRM);
    const done = await prompt(false);
    panel = { before, up, held, gone, cancelled, again, heldOn, slidOff, done, after: await read() };
  }
  const asks = (r) => r !== undefined && r.ask !== null && r.ask !== undefined;
  say(panel !== null && panel.up && panel.again, `${name}: the Banish prompt opens by a tap on the tool and a tap on ${LAST_CARD} (${JSON.stringify(panel === null ? null : { first: panel.up, again: panel.again })})`);
  say(panel !== null && panel.up && asks(panel.held), `${name}: a finger down on CANCEL and held answers nothing (${JSON.stringify(panel === null ? null : { ask: panel.held.ask })})`);
  say(panel !== null && panel.gone && !asks(panel.cancelled) && same(panel.before, panel.cancelled), `${name}: its lift cancels, the charge unspent and the cards as they were (${JSON.stringify(panel === null ? null : { ask: panel.cancelled.ask, charges: panel.cancelled.charges })})`);
  say(panel !== null && panel.again && asks(panel.heldOn), `${name}: a finger down on BANISH and held answers nothing (${JSON.stringify(panel === null ? null : { ask: panel.heldOn.ask })})`);
  say(panel !== null && panel.again && asks(panel.slidOff), `${name}: slid off BANISH and lifted it answers nothing (${JSON.stringify(panel === null ? null : { ask: panel.slidOff.ask })})`);
  say(panel !== null && panel.done && !asks(panel.after) && panel.after.charges !== panel.before.charges && panel.after.hand === panel.before.hand, `${name}: a tap on BANISH banishes: the prompt closes and the charge is spent (${JSON.stringify(panel === null ? null : { ask: panel.after.ask, charges: panel.after.charges, from: panel.before.charges })})`);

  // 7, 9 and 11. A tap chooses; or the mouse's release on the card it pressed; or the lift of a key or of a button.
  let tap = null;
  let heldBy = null;
  /** 11: the card the press landed on, what stood after the repeats, where the focus went while it was held, and the card chosen. */
  let lift = null;
  if (tool !== null && tool.fault === undefined && await atRest()) {
    const before = await read();
    if (chooseBy === 'mouse') {
      const at = await page.evaluate((id) => {
        const canvas = document.getElementById('stage');
        const r = canvas.getBoundingClientRect();
        const k = window.game.controls().find((b) => b.id === id);
        return k ? { x: r.left + r.width * (k.x + k.width / 2) / canvas.width, y: r.top + r.height * (k.y + k.height / 2) / canvas.height } : null;
      }, FIRST_CARD);
      if (at !== null) {
        await page.mouse.move(at.x, at.y);
        await page.mouse.down();
        await pictures(AFTER);
        heldBy = await read();
        await page.mouse.up();
      }
    } else if (byLift) {
      // The card of the press: the number key's own, or the card the keys' focus stands on (walked to one by Tab).
      const focusOn = () => page.evaluate(() => window.game.focus());
      const controls = await page.evaluate(() => window.game.controls().length);
      await page.keyboard.press('Tab');
      let on = await focusOn();
      for (let n = 0; n < controls && !/^card:\d+$/.test(on ?? ''); n++) { await page.keyboard.press('Tab'); on = await focusOn(); }
      const card = chooseBy === 'key' ? FIRST_CARD : on;
      const walked = await read();
      await lever(true);
      await pictures(AFTER);
      heldBy = await read();
      // b. The browser's repeats of the held key.
      if (chooseBy !== 'pad') for (let n = 0; n < REPEATS; n++) await page.keyboard.down(KEYS[chooseBy].code);
      await pictures(AFTER);
      const repeated = await read();
      // c. The focus walks on while the key or the button is held.
      await page.keyboard.press('ArrowRight');
      await pictures(AFTER);
      const moved = await focusOn();
      const walkedOn = await read();
      const chosenBefore = await page.evaluate(() => window.__handFinger.chosen.length);
      await lever(false);
      lift = { card, on, walked, repeated, moved, walkedOn, chosenBefore };
    } else {
      await finger('pointerdown', FIRST_CARD);
      await finger('pointerup', FIRST_CARD);
    }
    const chose = await until('the choice', () => {
      const g = window.game;
      const s = g.state();
      const ui = g.core.ui();
      return ((ui.handMoment ?? null) !== null && ui.handMoment.name === 'choice') || s === null || s.run.overlay === null;
    });
    tap = { before, chose, after: await read() };
    // The watch notes the card of a choice at the picture after it began: one is waited for.
    if (lift !== null) { await pictures(1); lift.chosen = await page.evaluate((from) => window.__handFinger.chosen.slice(from), lift.chosenBefore); }
  }
  if (byLift) {
    const at = lift === null ? null : /^card:(\d+)$/.exec(lift.card ?? '');
    say(lift !== null && at !== null && lift.walked.part === 'rest' && same(tap.before, lift.walked), `${name}: the ${chooseBy} is pressed on a card of the hand at rest (${JSON.stringify(lift === null ? null : { card: lift.card, focus: lift.on })})`);
    say(tap !== null && heldBy !== null && heldBy.part === 'rest' && same(tap.before, heldBy),
      `${name}: the ${chooseBy} pressed on ${lift?.card ?? null} and held chose nothing at the press (${JSON.stringify(heldBy === null ? null : { part: heldBy.part, hand: heldBy.hand })})`);
    if (chooseBy !== 'pad') say(lift !== null && lift.repeated.part === 'rest' && same(tap.before, lift.repeated),
      `${name}: ${REPEATS} repeats of the held key chose nothing (${JSON.stringify(lift === null ? null : { part: lift.repeated.part, hand: lift.repeated.hand })})`);
    say(lift !== null && lift.walkedOn.part === 'rest' && same(tap.before, lift.walkedOn) && (chooseBy === 'key' || (lift.moved !== null && lift.moved !== lift.card)),
      `${name}: the focus walked on while it was held, and nothing was chosen (${JSON.stringify(lift === null ? null : { from: lift.on, to: lift.moved, part: lift.walkedOn.part })})`);
    say(lift !== null && at !== null && tap.chose && Array.isArray(lift.chosen) && lift.chosen.length === 1 && lift.chosen[0] === Number(at[1]),
      `${name}: its lift chose the card of the press, ${lift?.card ?? null} (${JSON.stringify(lift === null ? null : { chosen: lift.chosen ?? null, focusAtLift: lift.moved })})`);
  }
  if (chooseBy === 'mouse') say(tap !== null && heldBy !== null && heldBy.part === 'rest' && same(tap.before, heldBy),
    `${name}: the mouse pressed on ${FIRST_CARD} and held chose nothing at the press (${JSON.stringify(heldBy === null ? null : { part: heldBy.part, hand: heldBy.hand })})`);
  say(tap !== null && tap.chose && (tap.after.part === 'choice' || tap.after.hand !== tap.before.hand),
    `${name}: ${chooseBy === 'mouse' ? 'the mouse released on' : byLift ? `the lift of the ${chooseBy} pressed on` : 'a tap on'} ${byLift ? lift?.card ?? null : FIRST_CARD} chose (${JSON.stringify(tap === null ? null : { part: tap.after.part, hand: tap.after.hand, from: tap.before.hand })})`);

  const told = await page.evaluate(() => window.__handFinger);
  console.log(`hand-finger: NOTE  ${name}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times (software drawing)`);
  say(faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
  stallsHeld(say, stallLines, 'hand-finger', name, await stallsOf(page));
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`hand-finger: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
