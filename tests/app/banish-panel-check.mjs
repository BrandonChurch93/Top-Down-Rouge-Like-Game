// node tests/app/banish-panel-check.mjs [--window=<name>] [--by=keys|pad] [--stills=<folder>]
// BACK AND THE RING ON THE BANISH STEP, ON THE REAL PAGE. The lead's ruling of Dec 7, 2026, 3:33 AM MT, on reader
// 6's table 28: "the confirm is the last part of the Banish pick step, so Back on it does what its CANCEL does:
// the panel closes, no charge is spent, the same hand stands; it never closes the hand ... Arrow Left, Arrow
// Right and the D-pad walk the two buttons; the ring starts on CANCEL"; game-plan/LEAD-RULINGS.md LR349 (4):
// "Inside the step, Back (`Esc`, controller `B`, Android Back) does what the step's `Cancel` does and nothing
// else; it never closes the hand (exact rules C6)"; LR354: "The Banish confirm opens with `Cancel` in focus".
// The lead's ruling of 4:11 AM MT the same day: "Enter and A act on the ring".
// The page is the built one, running by its own clock (mode=live, a fresh save): a ride begun from the Title,
// the knight left standing until the first hand opens and its moment is at rest. The ride before the first
// hand is hastened and a Pause the page lays on itself for a stalled picture is resumed, as
// tests/app/hand-finger-check.mjs does and says. `--by=keys` presses the keyboard's keys through the browser;
// `--by=pad` the buttons of a made-up controller laid under `navigator.getGamepads`.
// The proof holds when:
//   1. THE PICK STEP (LR349 (4)): the Banish tool pressed, the hand waits for a card (`ui().handMode`); Back
//      ends the step as the tool's Cancel does, and the same hand stands at rest, no charge spent, no Pause.
//      The same for Hold where the save has a charge of it.
//   2. Back on the hand that waits for nothing does nothing: the hand stands (exact rules C6).
//   3. THE RING STARTS ON CANCEL (LR354): the prompt opened, the keys' focus is on CANCEL.
//   4. THE RING WALKS THE TWO BUTTONS: Right from CANCEL is BANISH, Left from BANISH is CANCEL, and through a
//      run of Left, Right, Up and Down the focus is never on anything but the two.
//   5. THE RING IS SEEN: the picture with the ring on CANCEL is not the picture with the ring on BANISH (what
//      tells a player where Enter acts; `--stills` writes both, at the window's true size).
//   6. BACK ON THE PROMPT IS ITS CANCEL, wherever the ring stands: with the ring on BANISH, Back closes the
//      prompt, no charge is spent, the cards are as they were, the same hand stands at rest.
//   7. CONFIRM ACTS ON THE RING: with the ring on CANCEL it cancels (no charge spent); with the ring on BANISH
//      it banishes (the prompt closes, the charge is spent, the hand stands).
//   8. THE CAPS OF THE TWO BUTTONS (the lead's order of Dec 7, 2026, 9:45 PM MT; his ruling of Dec 6, 10:23 PM
//      MT: "CANCEL the cap of Back always, BANISH the cap of the confirm key only in focus"; "by the finger no
//      cap is drawn"), read by the page's door `capsShown` against the build's file of the window's shape
//      (src/ui/layouts/banish_confirm/banish_new_not_approved_<shape>.json): with the ring on CANCEL the cap
//      of the device pressed by stands on CANCEL alone; with the ring on BANISH on both; back on CANCEL on
//      CANCEL alone again; after a press of the mouse on no control, the keyboard's cap on CANCEL alone; after
//      a finger's, none; and the prompt stands through both. A shape whose file holds no caps shows none at all.
// Last line: `banish-panel: PASS` or `banish-panel: FAIL`; exit code 0 only on PASS.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
const SHORT_MS = 30000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The pictures waited after a press before the page is read again (the check's own). */
const AFTER = 4;
const WINDOW = 'wide';
const CARD = 'card:0';
const CANCEL = 'run.card.cancel';
const CONFIRM = 'run.card.banish_confirm';
const TWO = [CANCEL, CONFIRM];
/** The pointer of the check's own presses on no control (its number is the check's own). */
const POINTER = 7;
/** The places tried across and down the picture for one that lies on no control (the check's own). */
const GRID = 24;
/** The keys of the plan's default map (game-plan/GAME-PLAN-settings.md l.276 to l.295), by what they do. */
const KEYS = { back: 'Escape', banish: 'KeyB', hold: 'KeyH', confirm: 'Enter', left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown' };
/** The Gamepad API's standard mapping, as the page reads it (src/app/inputs/gamepad.ts `PAD`), and how many buttons a standard controller has. */
const PAD = { back: 1, banish: 3, hold: 4, confirm: 0, left: 14, right: 15, up: 12, down: 13 };
const PAD_BUTTONS = 17;
/** The walk of 4, after Right and Left have been read alone. */
const WALK = ['right', 'right', 'left', 'left', 'left', 'right', 'down', 'down', 'up', 'up', 'up', 'down'];

const WATCH_SCRIPT = `(() => {
  const W = (window.__banishPanel = { resumed: 0, hastened: 0, faults: [], pictures: 0, pad: null });
  const real = typeof navigator.getGamepads === 'function' ? navigator.getGamepads.bind(navigator) : () => [];
  navigator.getGamepads = () => (W.pad === null ? real() : [W.pad]);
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
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const stills = arg('stills');
const by = arg('by') ?? 'keys';
if (!['keys', 'pad'].includes(by)) throw new Error(`--by=${by}: keys or pad.`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
/** The stalls of each window's ride, said before the last line (tests/app/stall-watch.mjs). */
const stallLines = [];
const say = (ok, text) => { if (!ok) bad += 1; console.log(`banish-panel: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
console.log(`banish-panel: drawing with ${drawing}; pressed by ${by}`);

try {
  const win = config().windows[name];
  if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
  // The window as its device opens it: the points, the px a point and the touch of its family (tests/app/true-window.mjs).
  const context = await browser.newContext(trueWindow(name).context);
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
  /** The hand as the page stands: its number, its cards, the charges, the step it waits in, the prompt, the focus, the Pause. */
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
      mode: ui.handMode ?? null,
      ask: hand === null ? null : hand.banishAsk,
      focus: g.focus(),
      screen: g.screen().id,
      paused: state !== null && state.run.pause !== null,
      pictures: window.__banishPanel.pictures,
    };
  });
  const pictures = async (n) => until(`${n} pictures more`, (to) => window.__banishPanel.pictures >= to, (await read()).pictures + n);
  /** A key or a button, down and up, and the page read some pictures after. */
  const press = async (what) => {
    if (by === 'pad') {
      await page.evaluate(({ at, buttons }) => {
        const W = window.__banishPanel;
        if (W.pad === null) W.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: buttons }, () => ({ pressed: false })) };
        W.pad.buttons[at] = { pressed: true };
      }, { at: PAD[what], buttons: PAD_BUTTONS });
      await pictures(AFTER);
      await page.evaluate((at) => { window.__banishPanel.pad.buttons[at] = { pressed: false }; }, PAD[what]);
    } else await page.keyboard.press(KEYS[what]);
    await pictures(AFTER);
    return read();
  };
  /** The picture the game draws, by its hash; written where stills are asked for. */
  const still = async (word) => {
    const url = await page.evaluate(() => window.showcase.gamePng()).catch((e) => `fault: ${String(e.message ?? e).slice(0, 120)}`);
    if (!url.startsWith('data:')) return url;
    const bytes = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    if (stills !== null) { mkdirSync(stills, { recursive: true }); writeFileSync(join(stills, `${name}-${by}-${word}.png`), bytes); }
    return createHash('sha256').update(bytes).digest('hex');
  };
  const atRest = () => until('the hand at rest, unpaused, waiting for nothing', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    const ui = s ? g.core.ui() : null;
    return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && s.run.overlay.banishAsk === null && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
  });
  /** The prompt stands and the hand takes a press. */
  const promptUp = () => until('the Banish prompt up', () => {
    const s = window.game.state();
    const o = s ? s.run.overlay : null;
    return !!o && o.kind === 'hand' && s.run.pause === null && o.banishAsk !== null && s.run.gateTick >= o.inputFrom && window.game.controls().some((b) => b.id === 'run.card.cancel' && b.enabled);
  }, undefined, SHORT_MS);
  /** The prompt opened: the tool by its key or its button, then the first card (the page's own door of a press: the opening is not what is proved). */
  const open = async () => {
    if (!await atRest()) return false;
    await press('banish');
    await page.evaluate((id) => window.game.pressControl(id), CARD);
    const up = await promptUp();
    await pictures(AFTER);
    return up;
  };
  /** The caps the page draws on the prompt's two buttons, as "control part", sorted (the hand behind the panel keeps the caps of its own cards and tools: not the prompt's). */
  const capsNow = async () => (await page.evaluate(() => window.game.capsShown())).filter((c) => TWO.includes(c.on)).map((c) => `${c.on} ${c.part}`).sort();
  /** A press and a lift of a pointer on a place of the picture that lies on no control; false where there is none. */
  const pressNowhere = async (pointerType) => {
    const done = await page.evaluate(({ pointerType, pointer, grid }) => {
      const canvas = document.getElementById('stage');
      if (!canvas) return false;
      const boxes = window.game.controls();
      for (let j = 1; j < grid; j++) for (let i = 1; i < grid; i++) {
        const [x, y] = [canvas.width * i / grid, canvas.height * j / grid];
        if (boxes.some((b) => x >= b.x && x <= b.x + b.width && y >= b.y && y <= b.y + b.height)) continue;
        const r = canvas.getBoundingClientRect();
        const at = { clientX: r.left + r.width * x / canvas.width, clientY: r.top + r.height * y / canvas.height };
        const made = (type) => new PointerEvent(type, { pointerId: pointer, pointerType, isPrimary: true, bubbles: true, cancelable: true, button: 0, ...at });
        canvas.dispatchEvent(made('pointerdown'));
        window.dispatchEvent(made('pointerup'));
        return true;
      }
      return false;
    }, { pointerType, pointer: POINTER, grid: GRID });
    await pictures(AFTER);
    return done;
  };
  const same = (a, b) => a.hand === b.hand && a.cards === b.cards && a.charges === b.charges;
  const stands = (r) => r.hand !== null && r.part === 'rest' && !r.paused && r.ask === null && r.screen === 'level_up';
  const brief = (r) => (r === null || r === undefined ? null : { screen: r.screen, mode: r.mode, ask: r.ask, focus: r.focus, part: r.part, paused: r.paused, charges: r.charges });

  const title = await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'));
  const began = title && await page.evaluate(() => window.game.pressControl('menu.title.ride'));
  say(began === true, `${name}: RIDE pressed on the Title of a fresh save`);
  // The window is the judged one AS ITS DEVICE OPENS IT (tests/app/true-window.mjs): the family the page lays is the window's own.
  const laidFamily = await page.evaluate(() => window.game.layout().family);
  say(laidFamily === trueWindow(name).family, `${name}: the page lays the family of the window, ${trueWindow(name).family} (it lays ${laidFamily})`);
  // The caps the build laid on the two buttons for this shape, read off its own file: by button, by device, the cap's part; none on a shape that holds none.
  const builtFile = JSON.parse(readFileSync(new URL(`../../src/ui/layouts/banish_confirm/banish_new_not_approved_${trueWindow(name).family}.json`, import.meta.url), 'utf8'));
  const everyEl = (els) => els.flatMap((el) => [el, ...everyEl(el.children ?? [])]);
  const capPart = (id, device) => {
    const button = everyEl(builtFile.elements).filter((el) => el.text_key === id).pop();
    const cap = button === undefined ? undefined : (button.children ?? []).find((kid) => kid.name === `${button.name} cap ${device}`);
    return cap === undefined ? null : `${id} ${cap.part}`;
  };
  const capped = capPart(CANCEL, by) !== null;
  /** What the ruling asks to stand: Back's cap on CANCEL, and the confirm's on BANISH where the ring is said to stand on it. */
  const asked = (device, ringOnConfirm) => (!capped || device === null ? [] : [capPart(CANCEL, device), ...(ringOnConfirm ? [capPart(CONFIRM, device)] : [])].sort());
  const sameCaps = (got, want) => JSON.stringify(got) === JSON.stringify(want);
  const met = began === true && await atRest();
  const before = met ? await read() : null;
  say(met && before !== null && before.mode === 'pick', `${name}: the first hand stands at rest and waits for nothing (${JSON.stringify(brief(before))})`);

  if (before !== null) {
    const charges = JSON.parse(before.charges);
    // 1. The pick step of Banish, and of Hold.
    const armed = await press('banish');
    say(armed.mode === 'banish' && same(before, armed), `${name}: the Banish tool pressed, the hand waits for a card (${JSON.stringify(brief(armed))})`);
    const backed = await press('back');
    say(backed.mode === 'pick' && same(before, backed) && stands(backed), `${name}: Back in the pick step of Banish ends the step; the same hand stands, no charge spent, no Pause (${JSON.stringify(brief(backed))})`);
    if (backed.mode !== 'pick') await press('banish');
    if (charges.hold > 0) {
      const held = await press('hold');
      say(held.mode === 'hold' && same(before, held), `${name}: the Hold tool pressed, the hand waits for a card (${JSON.stringify(brief(held))})`);
      const out = await press('back');
      say(out.mode === 'pick' && same(before, out) && stands(out), `${name}: Back in the pick step of Hold ends the step; the same hand stands (${JSON.stringify(brief(out))})`);
      if (out.mode !== 'pick') await press('hold');
    } else console.log(`banish-panel: NOTE  ${name}: the save has no charge of Hold (${before.charges}); its pick step is not opened.`);
    // 2. Back on the hand that waits for nothing.
    const plain = await press('back');
    say(plain.mode === 'pick' && same(before, plain) && stands(plain), `${name}: Back on the hand that waits for nothing does nothing: the hand stands (${JSON.stringify(brief(plain))})`);

    // 3. The ring starts on CANCEL.
    const up = await open();
    const first = up ? await read() : null;
    say(up && first.screen === 'banish_confirm' && first.focus === CANCEL, `${name}: the prompt opens with the ring on CANCEL (${JSON.stringify(brief(first))})`);
    if (up) {
      // 4 and 5. The walk and the two pictures. Whatever stood, the ring is brought to CANCEL first where a step can.
      const onCancel = await still('ring-on-cancel');
      const capsFirst = await capsNow();
      const right = await press('right');
      const onBanish = await still('ring-on-banish');
      const capsRight = await capsNow();
      const left = await press('left');
      const capsLeft = await capsNow();
      // 8. The caps, by the ring.
      console.log(`banish-panel: NOTE  ${name}: the build's file of ${trueWindow(name).family} ${capped ? `lays the caps (${capPart(CANCEL, by)}; ${capPart(CONFIRM, by)})` : 'lays no caps: none is asked'}.`);
      say(first.focus === CANCEL && sameCaps(capsFirst, asked(by, false)), `${name}: with the ring on CANCEL the cap of Back stands on CANCEL alone (${JSON.stringify(capsFirst)})`);
      say(right.focus === CONFIRM && sameCaps(capsRight, asked(by, true)), `${name}: with the ring on BANISH the cap of the confirm stands on BANISH beside Back's on CANCEL (${JSON.stringify(capsRight)})`);
      say(left.focus === CANCEL && sameCaps(capsLeft, asked(by, false)), `${name}: the ring back on CANCEL, the cap of the confirm is gone (${JSON.stringify(capsLeft)})`);
      say(first.focus === CANCEL && right.focus === CONFIRM, `${name}: Right from CANCEL is BANISH (${JSON.stringify({ from: first.focus, to: right.focus })})`);
      say(right.focus === CONFIRM && left.focus === CANCEL, `${name}: Left from BANISH is CANCEL (${JSON.stringify({ from: right.focus, to: left.focus })})`);
      const walked = [];
      for (const step of WALK) walked.push({ step, focus: (await press(step)).focus });
      const off = walked.filter((w) => !TWO.includes(w.focus));
      say(off.length === 0 && new Set(walked.map((w) => w.focus)).size === TWO.length, `${name}: through ${WALK.length} steps of Left, Right, Up and Down the ring stood on the two buttons alone, and on both (${JSON.stringify(off.length === 0 ? walked.map((w) => w.focus === CANCEL ? 'C' : 'B').join('') : off.slice(0, 4))})`);
      say(onCancel !== onBanish && !onCancel.startsWith('fault') && !onBanish.startsWith('fault') && first.focus === CANCEL && right.focus === CONFIRM, `${name}: the picture with the ring on CANCEL is not the picture with the ring on BANISH (${onCancel.slice(0, 12)}, ${onBanish.slice(0, 12)})`);

      // 8. The caps, by the pointer: a press on no control, by the mouse and by a finger; the ring is put on BANISH first, so each has a cap to take away.
      let ring = await read();
      for (let i = 0; i < TWO.length && ring.focus !== CONFIRM; i++) ring = await press('right');
      const moused = await pressNowhere('mouse');
      const capsMouse = await capsNow();
      const afterMouse = await read();
      say(moused && ring.focus === CONFIRM && afterMouse.ask !== null && sameCaps(capsMouse, asked('keys', false)), `${name}: after a press of the mouse on no control the keyboard's cap of Back stands on CANCEL alone, and the prompt stands (${JSON.stringify({ caps: capsMouse, ask: afterMouse.ask })})`);
      const fingered = await pressNowhere('touch');
      const capsFinger = await capsNow();
      const afterFinger = await read();
      say(fingered && afterFinger.ask !== null && sameCaps(capsFinger, asked(null, false)), `${name}: after a finger's press on no control no cap stands, and the prompt stands (${JSON.stringify({ caps: capsFinger, ask: afterFinger.ask })})`);

      // 6. Back with the ring on BANISH. The ring is walked there by steps of Right until it says so, at most as many as the page has controls.
      let on = await read();
      const most = await page.evaluate(() => window.game.controls().length);
      for (let i = 0; i < most && on.focus !== CONFIRM; i++) on = await press('right');
      const away = await press('back');
      say(on.focus === CONFIRM && away.ask === null && same(before, away) && stands(away) && away.mode === 'pick', `${name}: Back with the ring on BANISH is the prompt's CANCEL: it closes, no charge is spent, the cards are as they were, the same hand stands (${JSON.stringify({ ringWas: on.focus, ...brief(away) })})`);
      if (away.ask !== null) await page.evaluate((id) => window.game.pressControl(id), CANCEL);
    }

    // 7. Confirm acts on the ring.
    const again = await open();
    if (again) {
      const at = await read();
      const cancelled = await press('confirm');
      say(at.focus === CANCEL && cancelled.ask === null && same(before, cancelled) && stands(cancelled), `${name}: Confirm with the ring on CANCEL cancels, no charge spent (${JSON.stringify({ ringWas: at.focus, ...brief(cancelled) })})`);
      if (cancelled.ask !== null) await page.evaluate((id) => window.game.pressControl(id), CANCEL);
    } else say(false, `${name}: the prompt did not open again`);
    const third = await open();
    if (third) {
      let on = await read();
      const most = await page.evaluate(() => window.game.controls().length);
      for (let i = 0; i < most && on.focus !== CONFIRM; i++) on = await press('right');
      const done = await press('confirm');
      say(on.focus === CONFIRM && done.ask === null && done.charges !== before.charges && done.hand === before.hand && !done.paused, `${name}: Confirm with the ring on BANISH banishes: the prompt closes, the charge is spent, the hand stands (${JSON.stringify({ ringWas: on.focus, ...brief(done), from: before.charges })})`);
    } else say(false, `${name}: the prompt did not open a third time`);
  }

  const told = await page.evaluate(() => window.__banishPanel);
  console.log(`banish-panel: NOTE  ${name}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times.`);
  say(faults.length === 0 && told.faults.length === 0, `${name}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
  stallsHeld(say, stallLines, 'banish-panel', name, await stallsOf(page));
  await context.close();
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`banish-panel: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
