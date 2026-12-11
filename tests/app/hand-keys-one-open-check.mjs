// node tests/app/hand-keys-one-open-check.mjs [--window=<name>] [--text=<pct>] [--by=keys|pad]
// THE KEYS AND A CONTROLLER ON THE LEVEL UP SHOWN ONE OPEN, ON THE REAL PAGE (rows O2923, O2924, O2925).
// research/round7/compose/look/level_up/RULES.md l.87, ruling 10: "with a controller or keys, moving the focus
// opens and confirm takes"; l.88, ruling 11: the Level Up is shown one open on both phones at the two larger
// Text sizes and on the iPad at the largest, never on the computer, never at the first Text size.
// The core's side of it (`core.handFocus(control)` opens, `core.act(id)` takes) is held under Node by the core
// math builder's tests/app/hand-open.test.ts. THIS holds the page's own half, which no test under Node reaches
// (src/app/game.ts is a closure over the window and the painter): a key or a controller's button, sent to the
// BUILT PAGE running by its own clock (mode=live, a fresh save), moves the page's focus, the page tells the
// core (`tellHandFocus`), and the hand that stands opens the choice; Confirm's lift takes it (`liftOf`).
// The way to the first hand is that of tests/app/hand-finger-check.mjs: a ride begun from the Title at the Text
// size of the cell, the knight left standing, the ride before the first hand hastened and a Pause the page lays
// on itself for a stalled picture resumed; from the step the hand opens no step is asked beside the loop's.
// A CELL is a judged window at a Text size whose carried file is one open (read from the files, below), with
// the keys or with a made-up controller laid under `navigator.getGamepads`. In each cell the proof holds when:
//   1. THE CONTROL: the hand at rest says its first choice open (`ui().handOpen`, the core's fact: a bare place);
//   2. the focus walked once round the hand's controls (Arrow Down; the D-pad's Down): on every card it lands
//      on that is not the open one, the fact says that card from the next pictures on, nothing is chosen (the
//      same hand at rest, the same cards and charges, no pick sent to the ride), and every card but the first
//      open one was landed on so;
//      THE PANE'S OWN PRESS IS NO CHOICE OF THE HAND (mended Dec 11, 2026, after the tools builder's ride of
//      this file on c722a735, 11:31 to 11:56 PM MT, Dec 10: the four cells of the sideways phone red on this
//      line alone, "3 of 4 ... {focus 3, open 2}", a hand of 3 cards). On the forms with a pane the page lays
//      one more thing that takes a press, by the id of the place AFTER the hand's last card (src/ui/binders/
//      hand-detail.ts `handPane`, PICK P5: "pressed as the place after the last row shown ... which the core
//      reads as the open choice"; the lead's cm192 of Dec 10, 2026, 7:34 PM MT: "the open one is the whole
//      choice at the right AND the row that wears its rim"). The focus stops on it in its turn. It is the
//      open choice said again, not a closed one: a landing on a place the hand holds no card for is not
//      counted among the closed choices.
//      AND SUCH A STOP MAY NOT STAND (the lead's cm202 of Dec 11, 2026, 12:06 AM MT, as the core math builder
//      quotes it to floor reader 10 at 1:09 AM MT: "a stop of the focus on which a Confirm does nothing may
//      not stand. Either the pane takes no stop for keys and controller, or a Confirm on it does what a finger
//      does there."). This file holds the FIRST of his two ways, the one the cure is built by (the core math
//      builder's agent/core_math_builder-o2923: "the pane is pressed by the id of the row that wears its rim
//      (no `card:N` past the hand exists any more)"): the walk round the hand stops on no place the hand holds
//      no card for. A cure by his second way would move this one line, and would owe the Confirm on the pane.
//   3. THE DRAWN (the upright phone alone, where the open choice stands in its row): the card in focus stands
//      higher than each other card; on the forms with a pane what is drawn is NOT HELD here;
//   4. Confirm (Enter; the lower face button) pressed on a card that was closed when the hand opened chooses
//      nothing at the press, and its lift takes that card: the moment says it chosen and the ride is sent its pick.
// Last line: `hand-keys-one-open: PASS` or `hand-keys-one-open: FAIL`; exit code 0 only on PASS.
import { readFileSync } from 'node:fs';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config, readJson } from '../../tools/lib.mjs';
import { STALL_WATCH, stallsHeld, stallsOf } from './stall-watch.mjs';
import { trueWindow } from './true-window.mjs';

const CHECK = 'hand-keys-one-open';
// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
/** The far limit of a wait for the open choice's fact, which comes with the next picture of the page or not at all. */
const OPEN_MS = 30000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The pictures waited after a key or a button before the hand is read again (the check's own). */
const AFTER = 4;
/** The times a press is sent again where the page paused itself under it (software drawing). */
const TRIES = 3;
const PER_CENT = 100; // a unit
const SCREEN = 'level_up';
/** The moment of the usual hand, whose carried files tell which forms are one open. */
const USUAL = 'hand_standard';
const RIDE = 'menu.title.ride';
const CARD = /^card:(\d+)$/;
/** The place of a hand's first choice (a place among the cards laid, counted from nothing). */
const FIRST_PLACE_OF_A_HAND = 0;
/** The keys of the check, by the code a browser gives them (src/app/inputs/keyboard.ts `keyIntent`). */
const KEY = { next: 'ArrowDown', confirm: 'Enter' };
/** The controller's buttons by the page's own names (src/app/inputs/gamepad.ts `PAD`, the Gamepad API's standard mapping), read from the source. */
const PAD = (() => {
  const found = /export const PAD = \{([^}]*)\}/.exec(readFileSync(at('src/app/inputs/gamepad.ts'), 'utf8'));
  if (found === null) throw new Error('src/app/inputs/gamepad.ts names no PAD.');
  const out = Object.fromEntries(found[1].split(',').map((pair) => pair.split(':').map((s) => s.trim())).filter((p) => p.length === 2).map(([name, place]) => [name, Number(place)]));
  if (!Number.isInteger(out.a) || !Number.isInteger(out.down)) throw new Error(`src/app/inputs/gamepad.ts: PAD names no a or no down (${found[1]}).`);
  return out;
})();
/** The buttons the made-up controller holds: one past the last the page names. */
const PAD_BUTTONS = Math.max(...Object.values(PAD)) + 1;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const DEVICES = ['keys', 'pad'];
if (arg('by') !== null && !DEVICES.includes(arg('by'))) throw new Error(`--by=${arg('by')}: keys or pad.`);

/** The Text sizes of the game, in per cent, the first apart (src/data/ui/rules.json `text_scales`). */
const [PLAIN, ...LARGER] = readJson('src/data/ui/rules.json').text_scales.map((scale) => Math.round(scale * PER_CENT));
const fileOf = (moment, family, pct) => readJson(`src/ui/layouts/${SCREEN}/${moment}_${family}${pct === PLAIN ? '' : `_t${pct}`}.json`);
const STAT = / stat \d+$/;
/** The stat lines of each choice of a carried file, by the composing's own names (`card <name>`, a row; `<name> stat <n>`), a choice counted at its first place. */
function statsOf(file) {
  const out = new Map();
  for (const el of file.elements ?? []) {
    if (el.role !== 'row' || !String(el.name).startsWith('card ') || out.has(el.name)) continue;
    out.set(el.name, (el.children ?? []).filter((c) => STAT.test(String(c.name))).length);
  }
  return out;
}
/** A form is one open where a choice that holds its stat lines at the first Text size holds none in its row at this one. */
function oneOpen(family, pct) {
  const plain = statsOf(fileOf(USUAL, family, PLAIN));
  const here = statsOf(fileOf(USUAL, family, pct));
  return [...plain].some(([name, lines]) => lines > 0 && here.get(name) === 0);
}

const windows = config().windows;
const WINDOWS = Object.keys(windows).filter((name) => typeof windows[name] === 'object');
const asked = { window: arg('window'), text: arg('text') === null ? null : Number(arg('text')), by: arg('by') };
if (asked.window !== null && !WINDOWS.includes(asked.window)) throw new Error(`No window named ${asked.window} in config/showcase.json.`);
if (asked.text !== null && !LARGER.includes(asked.text)) throw new Error(`--text=${arg('text')}: one of ${LARGER.join(', ')}.`);
const FORMS = WINDOWS.flatMap((window) => LARGER.map((pct) => ({ window, pct, family: trueWindow(window).family })));
const ONE_OPEN = FORMS.filter((form) => oneOpen(form.family, form.pct));
const CELLS = ONE_OPEN
  .filter((form) => (asked.window === null || form.window === asked.window) && (asked.text === null || form.pct === asked.text))
  .flatMap((form) => DEVICES.filter((by) => asked.by === null || by === asked.by).map((by) => ({ ...form, by })));

/** Put in the page before its own code: the ride to the first hand hastened, the page's own Pause resumed, the choices of the moment noted; a made-up controller where the check lays one. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__handKeys = { resumed: 0, hastened: 0, faults: [], pictures: 0, pad: null, met: false, chosen: [] });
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
        const part = ui.handMoment ?? null;
        if (part !== null && part.name === 'choice' && W.chosen[W.chosen.length - 1] !== part.chosen) W.chosen.push(part.chosen);
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    (window.__watchRaf ?? requestAnimationFrame)(look);
  };
  (window.__watchRaf ?? requestAnimationFrame)(look);
})()`;

let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`${CHECK}: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`${CHECK}: NOTE  ${text}`);
const stallLines = [];

note(`one open by the carried files (${USUAL}): ${ONE_OPEN.map((f) => `${f.window} ${f.pct}%`).join(', ') || 'none'}; not one open: ${FORMS.filter((f) => !ONE_OPEN.includes(f)).map((f) => `${f.window} ${f.pct}%`).join(', ') || 'none'}`);
say(ONE_OPEN.length > 0 && FORMS.some((f) => !ONE_OPEN.includes(f)), `THE CONTROL: the files show one open on some forms and not on all (${ONE_OPEN.length} of ${FORMS.length} forms past the first Text size)`);
say(CELLS.length > 0, `the cells asked for: ${CELLS.length} (${CELLS.map((c) => `${c.window} ${c.pct}% ${c.by}`).join(', ')})`);

ensureBuilt();
const site = await serveDist();
const { browser, drawing } = await launch({});
console.log(`${CHECK}: drawing with ${drawing}`);

/** One cell: a fresh save in the window as its device opens it, at the Text size, with the keys or the controller. */
async function cell({ window: name, pct, family, by }) {
  const tag = `${name} ${pct}% ${by}`;
  const context = await browser.newContext(trueWindow(name).context);
  await context.addInitScript(STALL_WATCH);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  try {
    await page.goto(`${site.url}?mode=live&window=${name}`);
    const until = async (what, test, given, patience = PATIENCE_MS) => {
      const t0 = Date.now();
      for (;;) {
        if (await page.evaluate(test, given)) return true;
        if (Date.now() - t0 > patience) { note(`${tag}: ${what} did not come in ${patience} ms`); return false; }
        await new Promise((r) => setTimeout(r, REST_MS));
      }
    };
    /** The hand as the page stands: its number, its cards, the charges, the moment's part, the open choice's fact, the focus, the picks sent, the cards' heights. */
    const read = () => page.evaluate(() => {
      const g = window.game;
      const state = g.state();
      const open = state === null ? null : state.run.overlay;
      const hand = open !== null && open.kind === 'hand' ? open : null;
      const ui = g.core.ui();
      const replay = g.replay ? g.replay() : null;
      return {
        hand: hand === null ? null : hand.handNo,
        cards: hand === null ? null : JSON.stringify(hand.cards),
        count: hand === null ? 0 : hand.cards.length,
        charges: state === null ? null : JSON.stringify(state.charges),
        part: (ui.handMoment ?? null) === null ? null : ui.handMoment.name,
        open: ui.handOpen ?? null,
        focus: g.focus(),
        picks: JSON.stringify(((replay && replay.inputs) || []).filter((input) => input.type === 'pick').map((input) => input.position)),
        heights: g.controls().filter((c) => /^card:\d+$/.test(c.id)).map((c) => ({ id: c.id, height: c.height })),
        controls: g.controls().filter((c) => c.enabled).length,
        paused: state !== null && state.run.pause !== null,
        moment: g.screen().moment ?? null,
        pictures: window.__handKeys.pictures,
      };
    });
    const atRest = () => until('the hand at rest, unpaused', () => {
      const g = window.game;
      const s = g && g.state ? g.state() : null;
      const ui = s ? g.core.ui() : null;
      return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
    });
    const pictures = async (n) => until(`${n} pictures more`, (to) => window.__handKeys.pictures >= to, (await read()).pictures + n);
    /** A key by the browser's own keyboard; a button on the made-up controller, held for some pictures so that the page's step reads it. */
    const lever = async (what, down) => {
      if (by === 'keys') return down ? page.keyboard.down(KEY[what]) : page.keyboard.up(KEY[what]);
      await page.evaluate(({ place, down }) => { window.__handKeys.pad.buttons[place] = { pressed: down }; }, { place: what === 'next' ? PAD.down : PAD.a, down });
      return pictures(AFTER);
    };
    const same = (a, b) => a.hand === b.hand && a.cards === b.cards && a.charges === b.charges && a.picks === b.picks;

    const title = await until('the Title', (id) => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id), RIDE);
    // The Text size of the cell, set on the Title as the Settings set it; the Title stands again at it before RIDE.
    const sized = title && await page.evaluate((pct) => { window.game.setTextSize(pct); return window.game.core.store.textSizePct(); }, pct) === pct;
    // The page lays no screen, and so takes no press, until the files of the Text size are held: RIDE is pressed until the Title takes it.
    const began = sized && await until('the Title that takes RIDE at the Text size', (id) => window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === id && c.enabled) && window.game.pressControl(id) === true, RIDE);
    say(began === true, `${tag}: RIDE pressed on the Title of a fresh save at Text size ${pct}`);
    const laid = began === true ? await page.evaluate(() => ({ family: window.game.layout().family, pct: window.game.core.store.textSizePct() })) : null;
    say(laid !== null && laid.family === family && laid.pct === pct, `${tag}: the page lays the family of the window, ${family}, at ${pct}% (${JSON.stringify(laid)})`);

    const rested = began === true && await atRest();
    if (rested && by === 'pad') {
      await page.evaluate((buttons) => { window.__handKeys.pad = { connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: buttons }, () => ({ pressed: false })) }; }, PAD_BUTTONS);
      await pictures(AFTER);
    }
    const first = rested && await atRest() ? await read() : null;
    say(first !== null && first.count > 1, `${tag}: the first hand stands at rest with more than one choice (${JSON.stringify(first === null ? null : { hand: first.hand, cards: first.count, moment: first.moment })})`);
    // 1. The control.
    say(first !== null && first.open === FIRST_PLACE_OF_A_HAND, `${tag}: THE CONTROL: the hand at rest says its first choice open (the fact says ${JSON.stringify(first?.open ?? null)})`);

    /** The place open when the hand opened: the fact's; where the page says none (the fault this check is for), the first, as the file lays it. */
    const openAtFirst = first === null ? FIRST_PLACE_OF_A_HAND : first.open ?? FIRST_PLACE_OF_A_HAND;

    // 2 and 3. The focus walked once round the hand's controls.
    const landed = [];
    /** The landings on the pane's own press (a place after the hand's last card): the open choice said again. */
    const onPane = [];
    let now = first;
    let lost = null;
    for (let n = 0; first !== null && lost === null && n < first.controls; n++) {
      let after = null;
      for (let i = 0; i < TRIES && after === null; i++) {
        if (!await atRest()) { lost = 'the hand did not come back to rest'; break; }
        const before = await read();
        await lever('next', true);
        await lever('next', false);
        const card = CARD.exec((await read()).focus ?? '');
        // The fact comes with the page's next step; the wait ends too where the hand did not stay as it was.
        if (card !== null && Number(card[1]) < first.count && Number(card[1]) !== (before.open ?? openAtFirst)) await until(`the open choice ${card[1]}`, ({ place, hand }) => {
          const g = window.game;
          const s = g.state();
          return (g.core.ui().handOpen ?? null) === place || s === null || s.run.pause !== null || s.run.overlay === null || s.run.overlay.handNo !== hand;
        }, { place: Number(card[1]), hand: before.hand }, OPEN_MS); else await pictures(AFTER);
        const told = await read();
        if (told.paused) continue;
        after = { before, told, card: card === null ? null : Number(card[1]) };
      }
      if (after === null) { lost = lost ?? `the page paused itself under the press ${TRIES} times`; break; }
      // A place the hand holds no card for is the pane's own press, the open choice said again: no closed choice.
      if (after.card !== null && after.card >= first.count) onPane.push(after);
      else if (after.card !== null && after.card !== (after.before.open ?? openAtFirst)) landed.push(after);
      now = after.told;
    }
    say(first !== null && lost === null, `${tag}: the focus was walked once round the ${first?.controls ?? 0} controls of the hand by ${by === 'keys' ? KEY.next : 'the D-pad\'s Down'} (${lost ?? `${landed.length} landings on a closed choice: ${landed.map((l) => l.card).join(', ')}`})`);
    const places = first === null ? [] : Array.from({ length: first.count }, (_, place) => place).filter((place) => place !== openAtFirst);
    say(first !== null && places.length > 0 && places.every((place) => landed.some((l) => l.card === place)), `${tag}: the focus landed on every choice but the first open one (${JSON.stringify(places)}; landed on ${JSON.stringify(landed.map((l) => l.card))})`);
    const opened = landed.filter((l) => l.told.open === l.card);
    say(landed.length > 0 && opened.length === landed.length, `${tag}: the focus on a closed choice opens it: ${opened.length} of ${landed.length} (the fact after each: ${JSON.stringify(landed.map((l) => ({ focus: l.card, open: l.told.open })))})`);
    // cm202: no stop of the focus on which a Confirm does nothing; the way built is that the pane takes no stop.
    say(first !== null && lost === null && onPane.length === 0, `${tag}: the focus stops on no place the hand holds no card for (the lead's cm202; the hand's ${first?.count ?? 0} cards): ${onPane.length} such stops (${JSON.stringify(onPane.map((l) => ({ focus: l.card, before: l.before.open, open: l.told.open, part: l.told.part })))})`);
    const kept = landed.filter((l) => l.told.part === 'rest' && same(first, l.told));
    say(landed.length > 0 && kept.length === landed.length, `${tag}: and takes nothing: the same hand at rest, the same cards and charges, no pick sent, ${kept.length} of ${landed.length} (${JSON.stringify(landed.map((l) => ({ part: l.told.part, hand: l.told.hand, picks: l.told.picks })))})`);
    if (first !== null && first.heights.length === first.count) {
      // The upright phone: one control a choice, in its row; the forms with a pane lay the open choice twice and the page tells one box of it.
      const row = fileOf(first.moment ?? USUAL, family, pct);
      const inRow = [...statsOf(row).values()].some((lines) => lines > 0) && (row.elements ?? []).filter((el) => el.role === 'row' && String(el.name).startsWith('card ')).length === statsOf(row).size;
      if (inRow) {
        const higher = landed.filter((l) => { const own = l.told.heights.find((h) => h.id === `card:${l.card}`); return own !== undefined && l.told.heights.every((h) => h === own || own.height > h.height); });
        say(landed.length > 0 && higher.length === landed.length, `${tag}: THE DRAWN: the choice in focus stands higher than each other, ${higher.length} of ${landed.length} (${JSON.stringify(landed.map((l) => l.told.heights.map((h) => h.height)))})`);
      } else note(`${tag}: THE DRAWN is not held on this form (the open choice stands in a pane)`);
    }

    // 4. Confirm on a card that was closed when the hand opened.
    let take = null;
    for (let n = 0; first !== null && lost === null && n < first.controls && take === null; n++) {
      const card = CARD.exec(now?.focus ?? '');
      if (card !== null && Number(card[1]) !== openAtFirst) { take = Number(card[1]); break; }
      if (!await atRest()) break;
      await lever('next', true);
      await lever('next', false);
      await pictures(AFTER);
      now = await read();
    }
    let confirm = null;
    if (take !== null && await atRest()) {
      const before = await read();
      const chosenBefore = await page.evaluate(() => window.__handKeys.chosen.length);
      await lever('confirm', true);
      await pictures(AFTER);
      const held = await read();
      await lever('confirm', false);
      const chose = await until('the choice', () => {
        const g = window.game;
        const s = g.state();
        const ui = g.core.ui();
        return ((ui.handMoment ?? null) !== null && ui.handMoment.name === 'choice') || s === null || s.run.overlay === null;
      });
      await pictures(1);
      const chosen = await page.evaluate((from) => window.__handKeys.chosen.slice(from), chosenBefore);
      // The pick is told to the rules as the moment of the choice ends.
      const sent = chose && await until('the pick sent', (was) => JSON.stringify(((window.game.replay() && window.game.replay().inputs) || []).filter((input) => input.type === 'pick').map((input) => input.position)) !== was, before.picks);
      confirm = { before, held, chose, chosen, sent, after: await read() };
    }
    say(take !== null && confirm !== null && confirm.before.focus === `card:${take}`, `${tag}: Confirm is pressed on a choice that was closed when the hand opened (${JSON.stringify({ card: take, focus: confirm?.before.focus ?? null, open: confirm?.before.open ?? null })})`);
    say(confirm !== null && confirm.held.part === 'rest' && same(confirm.before, confirm.held), `${tag}: pressed and held it chose nothing (${JSON.stringify(confirm === null ? null : { part: confirm.held.part, hand: confirm.held.hand, picks: confirm.held.picks })})`);
    say(confirm !== null && confirm.chose && confirm.chosen.length === 1 && confirm.chosen[0] === take, `${tag}: its lift took the choice in focus, ${take} (the moment said chosen ${JSON.stringify(confirm?.chosen ?? null)})`);
    say(confirm !== null && confirm.sent === true && confirm.after.picks === JSON.stringify([...JSON.parse(confirm.before.picks), take]), `${tag}: and the ride was sent that pick alone (${confirm?.before.picks ?? null} then ${confirm?.after.picks ?? null})`);

    const told = await page.evaluate(() => window.__handKeys);
    note(`${tag}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself on a stalled picture and was resumed ${told.resumed} times (software drawing)`);
    say(faults.length === 0 && told.faults.length === 0, `${tag}: the page threw nothing (${JSON.stringify([...faults, ...told.faults].slice(0, 3))})`);
    stallsHeld(say, stallLines, CHECK, tag, await stallsOf(page));
  } finally {
    await context.close();
  }
}

try {
  for (const one of CELLS) await cell(one);
} finally {
  await browser.close();
  await site.close();
}
for (const line of stallLines) console.log(line);
console.log(`${CHECK}: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
