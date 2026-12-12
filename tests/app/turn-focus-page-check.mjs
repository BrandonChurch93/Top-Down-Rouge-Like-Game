// node tests/app/turn-focus-page-check.mjs
// THE FOCUS ON AN OPEN HAND AFTER A TURN OF THE WINDOW, ON THE BUILT PAGE (the keeper's row O2949; floor reader
// 3's find of Dec 10, 2026, on main caf5e0f3).
//
// THE RULE, game-plan/rulings/LR515.md (h), l.21: "Then, if the family changed or either side of the window
// changed by more than 15% since the last layout, the game's own Pause shows in the new layout and the player
// resumes ... No restart, no lost run, and nothing lost on an open hand or prompt: an open page is laid again
// in the new family at the same moment and focus."
//
// tests/app/turn-over-hand.test.ts (floor reader 3) holds the core's part under Node: the same screen and
// moment, hand, cards, charges and live controls after the turn. The focus is the page's own (src/app/game.ts
// keeps the `Focus` of src/app/inputs/intents.ts and tells the core the control it stands on, `tellHandFocus`),
// so it is held here, on the built page in the driven drive, with real keys:
// a run from the Title to its first hand on each of the four judged windows; the keys walk the focus to a
// control (`ArrowDown`, read back through `window.game.focus()`); the window is turned to its pair
// (`window.game.setWindow`), the rest is stepped out until Pause stands in the new family; `Escape` resumes;
// the ring and the core's fact of the focus (`window.game.core.ui().handFocus`) are read again.
//
// HELD (each line PASS or FAIL):
//   1. the hand is reached, and the keys walk the focus to the control named; the fact names it;
//   2. after the turn Pause stands, laid in the pair's family, and under it the fact is told no more;
//   3. after Resume the same screen and moment stand with the same cards, and the ring stands on a control of
//      it that takes a press; where a hand's own screen stands the fact is told again and names that control
//      (the page tells the focus before the steps of a picture, off the controls as last laid: the fact is
//      read once the hand takes a press again after Resume, the fresh guard of O3188 waited out, and one
//      picture more; what stood inside the guard is said on the line of the wait);
//   4. a focus on the first card (where the focus falls on a hand anyway) stands on the first card.
//   5. a focus on a card that is not the first, on a tool, or on a card in a pick step stands on the same
//      control after the turn and Resume, and the fact says the same;
//   6. a focus on CONFIRM of the Banish's asking stands on CONFIRM after the turn and Resume.
// THE MARK IS LIFTED (row O2949): 5 and 6 were this file's EXPECTED FAIL list, twenty cells, MEASURED lost on
// main caf5e0f3. The cure is floor reader 7's 46b9fc19 (src/app/inputs/intents.ts); on Dec 12, 2026 the file as
// floor reader 4 wrote it said all twenty CURED on the built page of d01fd2ed, so the cells are out of the list
// and each is held as 4 is. The list and its road stay for a cell marked again: a line of it that HOLDS is said
// `CURED` and the check FAILS until the cell is taken out.
//
// NOT HELD HERE: the mouse's focus (the control under the pointer) and a controller's (one `Focus` for both
// the keys and the controller: src/app/game.ts). A finger has no focus.
// Last line: `turn-focus: PASS` or `turn-focus: FAIL`; exit code 0 only on PASS. No number of the game is typed here.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config } from '../../tools/lib.mjs';

/** The check's own patience, in ms (no number of the game): a wait's far limit. */
const PATIENCE_MS = 120000;
/** The pictures given the page after Resume before it is read (the check's own): the press's, the hand's first, and one more. */
const PICTURES_AFTER = 3;
const HAND = 'level_up';
const PAUSE = 'pause';
const RIDE = 'menu.title.ride';
const HOLD = 'run.card.tool_hold';
const BANISH = 'run.card.tool_banish';
const CONFIRM = 'run.card.banish_confirm';
const FIRST = 'first';
const LAST = 'last';
/** The four judged windows, each turned to its pair. */
const TURNS = [['phoneUpright', 'phoneSideways'], ['phoneSideways', 'phoneUpright'], ['wide', 'ipad'], ['ipad', 'wide']];
/**
 * The moments of the open hand: the controls pressed from the hand as it opens (`last` is its last card), and
 * the control the keys walk the focus to (`first` and `last` are the hand's first and last card).
 */
const MOMENTS = [
  { name: 'the hand as it opens, the focus on its first card', road: [], to: FIRST },
  { name: 'the hand as it opens, the focus on its last card', road: [], to: LAST },
  { name: 'the hand as it opens, the focus on the Hold tool', road: [], to: HOLD },
  { name: 'the pick step of Hold, the focus on the last card', road: [HOLD], to: LAST },
  { name: 'the pick step of Banish, the focus on the last card', road: [BANISH], to: LAST },
  { name: 'the Banish\'s asking, the focus on CONFIRM', road: [BANISH, LAST], to: CONFIRM },
];
/** THE MARK: the moments whose focus is lost, in every one of the four turns. None today (row O2949 cured). */
const EXPECTED = new Set();

for (const [from, to] of TURNS) for (const name of [from, to]) if (typeof config().windows[name] !== 'object') throw new Error(`config/showcase.json names no window "${name}"`);
ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
let expected = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`turn-focus: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
/** A line of the clause not met: it fails as expected, or it is cured and the mark is owed out. */
const sayExpected = (holds, text) => {
  if (holds) { bad += 1; console.log(`turn-focus: CURED  ${text} (take its cell out of EXPECTED: FAIL until then)`); }
  else { expected += 1; console.log(`turn-focus: EXPECTED FAIL O2949  ${text}`); }
};

for (const [from, to] of TURNS) {
  for (const moment of MOMENTS) {
    const tag = `${from} to ${to}, ${moment.name}`;
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    const faults = [];
    page.on('pageerror', (e) => faults.push(String(e.message)));
    await page.goto(`${site.url}?mode=capture&window=${from}&scene=game`);
    const run = (fn, arg) => page.evaluate(fn, arg).catch((e) => ({ fault: String(e.message ?? e).slice(0, 300) }));
    /** What stands: the screen, the hand's cards as the rules hold them, the controls that take a press, the ring, the fact, the family. */
    const stands = () => run(async () => {
      const g = window.game;
      await g.draw();
      const open = g.state()?.run.overlay ?? null;
      return {
        screen: g.screen(),
        cards: open !== null && open.kind === 'hand' ? JSON.stringify({ hand: open.handNo, cards: open.cards, ask: open.banishAsk, op: open.op }) : null,
        takes: g.controls().filter((c) => c.enabled).map((c) => c.id),
        ring: g.focus(),
        fact: g.core.ui().handFocus ?? null,
        family: g.layout().family,
        paused: g.state()?.run.pause !== null,
      };
    });
    /** A picture of the page as its loop makes one: the steps first (the focus told to the core before each), then the screen laid and drawn. */
    const picture = () => run(async () => { window.game.advance(1); await window.game.draw(); });
    // 1. From the Title to the first hand that takes a press, then the moment's own presses.
    const reached = await run(async ([ride, hand, road, last]) => {
      await window.showcase.ready;
      const g = window.game;
      g.openScreen('title', 'first_ride');
      await g.draw();
      g.pressControl(ride);
      const limit = g.handLimitSteps();
      for (let n = 0; g.screen().id !== hand && n < limit; n++) g.advance(1);
      for (let n = 0; g.state().run.overlay !== null && g.state().run.gateTick < g.state().run.overlay.inputFrom && n < limit; n++) g.advance(1);
      await g.draw();
      const cards = () => g.controls().filter((c) => /^card:\d+$/.test(c.id)).map((c) => c.id);
      const pressed = [];
      for (const id of road) { pressed.push(g.pressControl(id === last ? cards().at(-1) : id)); g.advance(1); await g.draw(); }
      return { screen: g.screen(), cards: cards(), pressed };
    }, [RIDE, HAND, moment.road, LAST]);
    if (reached.fault !== undefined || reached.pressed.includes(false)) { say(false, `${tag}: the moment is reached: ${JSON.stringify(reached)}`); await context.close(); continue; }
    const target = moment.to === FIRST ? reached.cards[0] : moment.to === LAST ? reached.cards.at(-1) : moment.to;
    // The keys walk the focus: a press a stop, never more of them than the screen has controls.
    await page.keyboard.press('ArrowDown');
    let ring = await run(() => window.game.focus());
    const stops = (await run(() => window.game.controls().length));
    for (let n = 0; ring !== target && n <= stops; n++) { await page.keyboard.press('ArrowDown'); ring = await run(() => window.game.focus()); }
    await picture();
    const before = await stands();
    const card = (id) => (/^card:(\d+)$/.exec(id ?? '') ?? [])[1];
    const names = (fact, id) => (fact === null ? false : card(id) !== undefined ? fact.card === Number(card(id)) : typeof fact.tool === 'string');
    const onHand = before.screen?.id === HAND;
    say(before.fault === undefined && before.ring === target && (!onHand || names(before.fact, target)),
      `${tag}: 1. the keys walk the focus to ${target}${onHand ? ', and the fact names it' : ' (the asking is no hand\'s own screen: no fact)'}: ${JSON.stringify({ screen: before.screen, ring: before.ring, fact: before.fact, family: before.family })}`);

    // 2. The turn: the window of the pair, the rest stepped out, the pair's layouts waited for; Pause stands.
    await run((name) => { window.game.setWindow(name); }, to);
    const started = Date.now();
    // (The pair's layouts come by the page's own asking: a step a look, the picture drawn once Pause stands.)
    let shown = await run(() => window.game.screen().id);
    while (shown !== PAUSE && typeof shown === 'string' && Date.now() - started < PATIENCE_MS) shown = await run(() => { window.game.advance(1); return window.game.screen().id; });
    await picture();
    const under = await stands();
    say(under.fault === undefined && under.screen.id === PAUSE && under.paused === true && under.family !== before.family && under.fact === null,
      `${tag}: 2. after the turn Pause stands in the pair's family, and the fact is told no more: ${JSON.stringify({ screen: under.screen, family: [before.family, under.family], fact: under.fact })}`);

    // 3. Resume by the key; the same screen and moment, the same cards; the ring on a control that takes a press.
    await page.keyboard.press('Escape');
    for (let n = 0; n < PICTURES_AFTER; n++) await picture();
    // O3188 (game-plan/GAME-PLAN-exact-rules.md l.123, H3: "with fresh input guard"): where Resume closes a Pause
    // over an open hand the loop writes the hand's guard anew, and the fact of the focus stands only while the
    // hand takes a press (src/app/core.ts `restable`, the PICK written at `handFocus`). What stands inside the
    // guard is read and said (`guard`, no clause of its own); then the page is read once the hand takes a press
    // again, as it is read at the hand's opening in 1, and one picture more, in which the page tells the core its
    // focus (tests/app/turn-keeps-hand-focus.test.ts `resume` does the same under Node). The wait is asked to end.
    const guard = await stands();
    const waited = await run(async () => {
      const g = window.game;
      const held = () => { const open = g.state()?.run.overlay ?? null; return open !== null && g.state().run.gateTick < open.inputFrom; };
      const limit = g.handLimitSteps();
      let n = 0;
      for (; held() && n < limit; n++) { g.advance(1); await g.draw(); }
      return { held: held(), pictures: n };
    });
    await picture();
    const after = await stands();
    say(waited.fault === undefined && waited.held === false,
      `${tag}: 3. after Resume the hand takes a press again (the fresh guard ends): ${JSON.stringify({ waited, inTheGuard: { ring: guard.ring, fact: guard.fact, takes: (guard.takes ?? []).length } })}`);
    const same = after.fault === undefined && JSON.stringify(after.screen) === JSON.stringify(before.screen) && after.cards === before.cards && after.cards !== null && JSON.stringify(after.takes) === JSON.stringify(before.takes);
    say(same && after.family === under.family && after.takes.includes(after.ring) && (!onHand || names(after.fact, after.ring)),
      `${tag}: 3. after Resume the same screen and moment stand in the pair's family with the same cards, the ring on a control that takes a press${onHand ? ', the fact told again and naming it' : ''}: ${JSON.stringify({ screen: after.screen, family: after.family, ring: after.ring, fact: after.fact, sameCards: after.cards === before.cards })}`);

    // 4, 5, 6. The same focus.
    const kept = same && after.ring === before.ring && JSON.stringify(after.fact) === JSON.stringify(before.fact);
    const line = `${tag}: the focus that stood on ${before.ring} stands on it after the turn and Resume: the ring ${JSON.stringify([before.ring, after.ring])}, the fact ${JSON.stringify([before.fact, after.fact])}`;
    const clause = moment.to === CONFIRM ? '6' : moment.to === FIRST ? '4' : '5';
    if (EXPECTED.has(moment.name)) sayExpected(kept, `${clause}. ${line}`);
    else say(kept, `${clause}. ${line}`);
    say(faults.length === 0, `${tag}: the page threw nothing: ${JSON.stringify(faults.slice(0, 3))}`);
    await context.close();
  }
}

await browser.close();
await site.close();
console.log(`turn-focus: ${EXPECTED.size * TURNS.length} cells are marked EXPECTED FAIL (row O2949); ${expected} failed as expected`);
console.log(bad === 0 ? 'turn-focus: PASS' : 'turn-focus: FAIL');
process.exit(bad === 0 ? 0 : 1);
