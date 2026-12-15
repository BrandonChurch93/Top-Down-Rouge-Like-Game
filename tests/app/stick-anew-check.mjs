// node tests/app/stick-anew-check.mjs [--window=<name>] [--stills=<folder>]
// THE TOUCH STICK ANCHORS ANEW WHEN THE RIDE GOES ON AFTER A LEVEL UP HAND, ON THE REAL PAGE (the keeper's rows
// O1874: "the touch stick does not anchor anew after a Level Up hand", and O1929: "a finger still down when the
// ride goes on does not anchor the stick anew where it rests: NOT BUILT"; the lead's pick of Dec 6, 2026,
// 6:48 PM MT, as its owner states it in work/reports/screens_app_builder.md on main 82bb6099, l.47: "it anchors
// the stick anew where it rests").
// RED BEFORE THE CURE (commit a1875b79, on the hands' head b3eaf5ef: A1 to A3, B1 and B2 FAIL in each touched
// window). THE CURE (the screens app builder's order of Dec 10, 2026, 5:25 AM MT): the stick's own names
// `waits`, `slid`, `lifted`, `turns` and `anew` (src/app/inputs/touch.ts; held under Node by
// tests/app/stick-anew.test.ts) and the page's calls of them (src/app/game.ts), which this check holds.
//
// THE PLAN: game-plan/BALANCE-feel.md l.270 ("once anchored inside the lower `40%`, the thumb may drag anywhere
// without losing steering, and in `floating` mode the anchor softly chases the thumb if dragged beyond `1.35x`
// radius") and l.279 ("Lifting the primary thumb stops movement cleanly rather than snapping to a resting second
// finger until a new touch lands in the lower `40%`"). The plan words no finger that stays down through a hand;
// the pick does.
//
// WHY THE BUILT PAGE: the stick is begun in one place, the page's pointerdown (src/app/game.ts onPointerDown:
// a finger that lands on the ride, in the zone, on no control), inside createAppGame, which no test under Node
// mounts. So this drives the page as tests/app/hand-finger-check.mjs does: mode=live, a fresh save, a ride begun
// from the Title, hastened to the first hand, the pointers of fingers (pointerType touch) sent to the page's
// own canvas and window, and the stick read by the page's own word (`window.game.stick()`: its middle and its
// lean, in the px the finger is told in). The stick's mode is the data's start (floating).
//
// RIDE A IS TURNED (the lead's sa142 of Dec 12, 2026, 9:57 PM MT, row O3400, marked for the first ten minutes):
// "A steering thumb that was anchored BEFORE the hand opened and is still down when live play starts again
// KEEPS ITS ANCHOR. It steers from the first live step by its offset from that anchor ... as a held key does.
// ... A failing test first: a thumb anchored and dragged to one side, held through a hand that a second
// fingers tap takes; the knight moves at the first live step in the held direction". The pick of Dec 6 stands
// for ride B alone. RED BEFORE THAT CURE: A1, A2 and A3 (the stick was begun anew where the thumb rests, its
// lean nothing). Under Node: tests/app/held-key-steers-after-a-hand.test.ts, tests/app/stick-anew.test.ts.
//
// THREE RIDES, each on a page of its own:
//  A. THE STICK'S OWN THUMB, HELD THROUGH THE HAND (sa142 (a)). A finger lands in the zone on the ride and is
//     dragged aside, less than the chase's distance, and rests there: the stick's middle is its landing and it
//     leans that way (the bed's bite). The first hand opens under it; the thumb stays down and chooses nothing;
//     a second finger taps a card. When the ride goes on:
//       A1. the stick's middle is still where the thumb first landed: it keeps its anchor;
//       A2. the thumb, resting where it was dragged to, steers that way;
//       A3. and the knight rides that way, over steps of the page's own core taken in one task.
//     The control: lifted and landed anew where it rested, the page gives a middle there and no lean.
//  B. A FINGER THAT LANDED WHILE THE HAND STOOD (O1929). On the first hand a finger lands in the zone on no
//     control and rests (the page begins no stick off the ride); a second finger taps a card. When the ride
//     goes on:
//       B1. the stick's middle is where the finger rests;
//       B2. slid aside, it steers that way.
//       B3. and the knight rides that way, over steps of the page's own core taken in the task of the slide.
//     The control: lifted, landed anew at the same place and slid as far, the page gives B1 and B2.
//  C. A FINGER ON A CARD OF THE HAND (the order: "A finger on a control of the hand is the hand's tap and begins
//     nothing"). On the first hand a finger lands on the lowest card, in the stick's zone, and rests; a second
//     finger taps another card. When the ride goes on:
//       C1. there is no stick;
//       C2. slid aside, the resting finger steers nothing.
//     The control: lifted and landed anew at the same place, the page gives the stick there.
//     C is green before the cure too: it holds the cure's edge, not the rows.
// A PAUSE THE PAGE LAYS ON ITSELF AND ITS RESUME ARE A SCREEN THAT STOOD OVER THE RIDE: a thumb held through it
// keeps its anchor as through the hand (PICK, src/app/inputs/touch.ts `anew`); a finger that waited begins the
// stick where it rests. Software drawing lays such a Pause many times a ride, so A3 and B3 are not asked of
// pictures that pass: the core is stepped in the pointers' own task.
// A Pause the page lays on itself for a stalled picture (software drawing) is resumed and counted; each pointer
// is sent only while the ride goes or the hand stands free of one, and the stick is read in the task that sent it.
// Last line: `stick-anew: PASS` or `stick-anew: FAIL`; exit code 0 only on PASS.
// `--as-built`: dist/ is ridden as it lies and never built here (a ride before a cure, on the build without it);
// with no dist/ the check ends 1.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { at, config } from '../../tools/lib.mjs';
import { trueWindow } from './true-window.mjs';

// The check's own patience, in ms (no number of the game): each wait's far limit, and the rest between two askings.
const PATIENCE_MS = 240000;
const REST_MS = 50;
/** The steps the watch asks of the page's core on each picture before the first hand opens. */
const HASTE = 30;
/** The pictures waited after a pointer before the page is read (the check's own). */
const AFTER = 4;
/** The pictures the knight is watched over for his way (the check's own). */
const WATCHED = 8;
/** The times a landing on the ride is tried again where the ride takes no press yet. */
const TRIES = 20;
const WINDOW = 'phoneUpright';
const FIRST_CARD = 'card:0';
/** The fingers' own numbers among the pointers (the check's own): the thumb that steers, and the one that taps. */
const THUMB = 7;
const TAPPER = 8;
/** How far the thumb slides, in the stick's radii: past the dead zone, short of the chase (the check's own). */
const SLIDE_RADII = 0.9;
/** The moves a slide is made in. */
const MOVES = 6;
/** How near two places are the same place, in px of the canvas. */
const NEAR_PX = 1;

/** Put in the page before its own code: the pictures counted, the ride hastened while the check says so, the page's own Pause resumed. */
const WATCH_SCRIPT = `(() => {
  const W = (window.__stickAnew = { pictures: 0, haste: false, hastened: 0, resumed: 0, faults: [] });
  const look = () => {
    try {
      W.pictures += 1;
      const g = window.game;
      const state = g && g.state ? g.state() : null;
      if (state) {
        const ui = g.core.ui();
        if (state.run.pause !== null && (ui.selfPause ?? null) !== null && g.pressControl('run.pause.resume')) W.resumed += 1;
        if (W.haste) {
          for (let i = 0; i < ${HASTE}; i++) {
            const now = g.state();
            if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
            g.core.step();
            W.hastened += 1;
          }
          const now = g.state();
          if (now !== null && now.run.overlay !== null) W.haste = false;
        }
      }
    } catch (e) { W.faults.push(String(e && e.message ? e.message : e).slice(0, 200)); }
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
})()`;

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const name = arg('window') ?? WINDOW;
const stills = arg('stills');
if (typeof config().windows[name] !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
const opened = trueWindow(name);
if (opened.context.hasTouch !== true) throw new Error(`--window=${name}: a window of no touch has no stick.`);

if (!process.argv.includes('--as-built')) ensureBuilt();
else if (!existsSync(at('dist', 'index.html'))) { console.log('stick-anew: FAIL  --as-built: no built site lies'); process.exit(1); }
const site = await serveDist();
const { browser, drawing } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`stick-anew: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };
const note = (text) => console.log(`stick-anew: NOTE  ${text}`);
const px = (p) => (p === null || p === undefined ? 'none' : `(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`);
const near = (a, b) => a !== null && a !== undefined && Math.abs(a.x - b.x) <= NEAR_PX && Math.abs(a.y - b.y) <= NEAR_PX;
console.log(`stick-anew: drawing with ${drawing}`);

/** One ride on a page of its own, to the first hand and past it. `withThumb`: the thumb lands on the ride, before the hand (A); else on the hand (B), `onCard`: on its lowest card (C). */
async function ride(word, withThumb, onCard = false) {
  const context = await browser.newContext(opened.context);
  await context.addInitScript(WATCH_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message).slice(0, 200)));
  await page.goto(`${site.url}?mode=live&window=${name}`);
  const until = async (what, test, given) => {
    const t0 = Date.now();
    for (;;) {
      if (await page.evaluate(test, given)) return true;
      if (Date.now() - t0 > PATIENCE_MS) { say(false, `${name}, ${word}: ${what} did not come in ${PATIENCE_MS} ms`); return false; }
      await new Promise((r) => setTimeout(r, REST_MS));
    }
  };
  /** The page as it stands: the stick by the page's own word, the knight's place, the hand, the Pause. */
  const read = () => page.evaluate(() => {
    const g = window.game;
    const state = g.state();
    const open = state === null ? null : state.run.overlay;
    const hand = open !== null && open.kind === 'hand' ? open : null;
    const ui = g.core.ui();
    const stick = g.stick();
    return {
      middle: stick.middle, steer: stick.steer, reach: stick.reachPx, drawn: stick.drawn.length,
      knight: state === null ? null : { x: state.rider.pos.x, y: state.rider.pos.y },
      hand: hand === null ? null : hand.handNo,
      cards: hand === null ? null : JSON.stringify(hand.cards),
      part: (ui.handMoment ?? null) === null ? null : ui.handMoment.name,
      detail: ui.handDetail ?? null,
      screen: g.screen().id,
      paused: state !== null && state.run.pause !== null,
      pictures: window.__stickAnew.pictures,
      resumed: window.__stickAnew.resumed,
    };
  });
  const pictures = async (n) => until(`${n} pictures more`, (to) => window.__stickAnew.pictures >= to, (await read()).pictures + n);
  /**
   * Pointers of fingers, each at a place of the canvas in its px, sent in one task of the page, and the stick
   * read in that same task: no picture and no step of the page comes between them. `need`: sent only while the
   * ride goes ('ride') or the hand stands at rest ('hand'), neither under a Pause; null where it did not.
   */
  const send = (events, need, steps = 0) => page.evaluate(({ events, need, thumb, steps }) => {
    const g = window.game;
    const s = g.state();
    const ui = g.core.ui();
    const free = !!s && s.run.pause === null && s.run.end === null;
    const riding = free && s.run.overlay === null;
    const onHand = free && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
    if ((need === 'ride' && !riding) || (need === 'hand' && !onHand)) return null;
    const canvas = document.getElementById('stage');
    const r = canvas.getBoundingClientRect();
    for (const e of events) {
      const where = { clientX: r.left + (r.width * e.at.x) / canvas.width, clientY: r.top + (r.height * e.at.y) / canvas.height };
      const event = new PointerEvent(e.type, { pointerId: e.pointer, pointerType: 'touch', isPrimary: e.pointer === thumb, bubbles: true, cancelable: true, button: 0, ...where });
      (e.type === 'pointerdown' ? canvas : window).dispatchEvent(event);
    }
    const stick = g.stick();
    // The knight's way over so many steps of the page's own core, taken here: the steer the page told the core is the one ridden.
    const from = g.state().rider.pos;
    const at = { x: from.x, y: from.y };
    let stepped = 0;
    for (; stepped < steps; stepped++) {
      const now = g.state();
      if (now === null || now.run.overlay !== null || now.run.pause !== null || now.run.end !== null) break;
      g.core.step();
    }
    const to = g.state().rider.pos;
    return { middle: stick.middle, steer: stick.steer, way: { x: to.x - at.x, y: to.y - at.y }, stepped };
  }, { events, need, thumb: THUMB, steps });
  /** The same, tried at each picture until the page stands as needed. */
  const sendWhen = async (events, need, steps = 0) => {
    const t0 = Date.now();
    for (;;) {
      const told = await send(events, need, steps);
      if (told !== null) return told;
      if (Date.now() - t0 > PATIENCE_MS) { say(false, `${name}, ${word}: the ${need} did not stand free of a Pause in ${PATIENCE_MS} ms`); return null; }
      await new Promise((r) => setTimeout(r, REST_MS));
    }
  };
  const down = (at) => ({ type: 'pointerdown', pointer: THUMB, at });
  const up = (at) => ({ type: 'pointerup', pointer: THUMB, at });
  /** The thumb's slide from one place to another, a move at a time. */
  const slide = (from, to) => Array.from({ length: MOVES }, (_, i) => ({ type: 'pointermove', pointer: THUMB, at: { x: from.x + ((to.x - from.x) * (i + 1)) / MOVES, y: from.y + ((to.y - from.y) * (i + 1)) / MOVES } }));
  /** The thumb lands on the ride, and slides where a slide is given, until the page takes it as the stick; lifted and tried again where it did not. */
  const landOnRide = async (at, then = []) => {
    for (let i = 0; i < TRIES; i++) {
      const told = await sendWhen([down(at), ...then], 'ride');
      if (told === null) return null;
      if (told.middle !== null) return told;
      await send([up(at)], null);
      await pictures(AFTER);
    }
    return { middle: null, steer: { x: 0, y: 0 } };
  };
  /** The middle of a control as the page lays it, in the canvas's px; null where it takes no press. */
  const middleOf = (id) => page.evaluate((id) => {
    const k = window.game.controls().find((b) => b.id === id && b.enabled);
    return k ? { x: k.x + k.width / 2, y: k.y + k.height / 2 } : null;
  }, id);
  /**
   * A place in the lower part of the window (the stick's zone is the lower share of it; the place is sought from
   * the foot up) that lies on no control the page lays, with room to slide `room` px to either side.
   */
  const freePlace = (room) => page.evaluate((room) => {
    const canvas = document.getElementById('stage');
    const boxes = window.game.controls();
    const edge = Math.min(canvas.width, canvas.height) / 50;
    const clear = (x, y) => boxes.every((b) => x < b.x - edge || x > b.x + b.width + edge || y < b.y - edge || y > b.y + b.height + edge);
    // From the foot up to the zone's top as the data's share says it, by fiftieths of the window.
    for (let row = 49; row >= 32; row--) for (const col of [25, 20, 30, 15, 35, 10, 40]) {
      const x = (canvas.width * col) / 50, y = (canvas.height * row) / 50;
      if (x - room >= edge && x + room <= canvas.width - edge && clear(x, y)) return { x, y };
    }
    return null;
  }, room);
  /** The hand's lowest card that takes a press: its middle, whether that lies in the stick's zone as `freePlace` reads it, and another card to tap. */
  const lowestCard = () => page.evaluate(() => {
    const canvas = document.getElementById('stage');
    const mid = (b) => ({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
    const cards = window.game.controls().filter((b) => b.enabled && /^card:[0-9]+$/.test(b.id));
    if (cards.length < 2) return null;
    const low = cards.reduce((a, b) => (mid(b).y > mid(a).y ? b : a));
    return { at: mid(low), inZone: mid(low).y >= (canvas.height * 32) / 50, other: cards.find((c) => c.id !== low.id).id };
  });
  const still = async (what) => {
    if (stills === null) return;
    const url = await page.evaluate(() => window.showcase.gamePng()).catch(() => '');
    if (!url.startsWith('data:')) return;
    mkdirSync(stills, { recursive: true });
    writeFileSync(join(stills, `${name}-${word}-${what}.png`), Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
  };
  const riding = () => until('the ride', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    return !!s && s.run.overlay === null && s.run.pause === null && s.run.end === null;
  });
  const atRest = () => until('the first hand at rest, unpaused', () => {
    const g = window.game;
    const s = g && g.state ? g.state() : null;
    const ui = s ? g.core.ui() : null;
    return !!s && s.run.pause === null && s.run.overlay !== null && s.run.overlay.kind === 'hand' && (ui.handMoment ?? null) !== null && ui.handMoment.name === 'rest';
  });
  /** How far the knight goes over the watched pictures, in the ground's own lengths; `free`: the page laid no Pause on itself meanwhile. */
  const wayOf = async () => {
    const from = await read();
    await pictures(WATCHED);
    const to = await read();
    return { x: to.knight.x - from.knight.x, y: to.knight.y - from.knight.y, free: !from.paused && !to.paused && to.resumed === from.resumed };
  };
  const way = (w) => `(${w.x.toFixed(2)}, ${w.y.toFixed(2)})`;

  try {
    if (!await until('the Title', () => !!window.game && window.game.screen().id === 'title' && window.game.controls().some((c) => c.id === 'menu.title.ride'))) return;
    await page.evaluate(() => window.game.pressControl('menu.title.ride'));
    if (!await riding()) return;
    await pictures(AFTER);
    const reach = (await read()).reach;
    const far = SLIDE_RADII * reach;
    let landed = null;
    if (withThumb) {
      // THE BED: the thumb lands on the ride and is dragged aside; the stick's middle is its landing, and it leans that way.
      landed = await freePlace(far);
      if (landed === null) { say(false, `${name}, ${word}: no place of the lower window lies on no control of the ride`); return; }
      const on = await landOnRide(landed, slide(landed, { x: landed.x + far, y: landed.y }));
      if (on === null) return;
      say(near(on.middle, landed) && on.steer.x > 0, `${name}, ${word}: THE BED: a thumb landed on the ride at ${px(landed)} and dragged ${far.toFixed(1)} px aside is the stick: its middle ${px(on.middle)}, its lean ${JSON.stringify(on.steer)} (the radius ${reach.toFixed(1)} px)`);
      if (!near(on.middle, landed)) return;
    }
    await page.evaluate(() => { window.__stickAnew.haste = true; });
    if (!await atRest()) return;
    await pictures(AFTER);
    const hand = await read();
    /** The card the other finger taps: the first; under C the thumb rests on the lowest card, and the other taps one that is not it. */
    let tapped = FIRST_CARD;
    if (onCard) {
      const low = await lowestCard();
      if (low === null) { say(false, `${name}, ${word}: no second card of the hand takes a press`); return; }
      if (!low.inZone) { note(`${name}, ${word}: C NOT MEASURED in this window: the lowest card's middle ${px(low.at)} lies above the stick's zone`); return; }
      landed = low.at;
      tapped = low.other;
    } else if (!withThumb) {
      landed = await freePlace(far);
      if (landed === null) { say(false, `${name}, ${word}: no place of the lower window lies on no control of the hand`); return; }
    }
    // Where the thumb rests when the ride goes on: A, where it was dragged to on the ride; B and C, where it landed on the hand.
    const rests = withThumb ? { x: landed.x + far, y: landed.y } : landed;
    // A: the thumb is told once more where it rests, as a finger that stays down is.
    const onHand = await sendWhen(withThumb ? [{ type: 'pointermove', pointer: THUMB, at: rests }] : [down(landed)], 'hand');
    if (onHand === null) return;
    await pictures(AFTER);
    const held = await read();
    if (onCard) {
      say(held.hand === hand.hand && held.cards === hand.cards && onHand.middle === null,
        `${name}, ${word}: THE BED: the thumb landed at ${px(rests)} on a card of the hand, in the stick's zone, chooses nothing: hand ${held.hand}, the same cards; the stick's middle then ${px(onHand.middle)}`);
    } else {
      say(held.hand === hand.hand && held.cards === hand.cards && held.part === 'rest' && held.detail === null,
        `${name}, ${word}: THE BED: the thumb ${withThumb ? `held at ${px(rests)}` : `landed at ${px(rests)}`} on the hand chooses nothing and shows nothing: hand ${held.hand}, at ${held.part}, the detail ${JSON.stringify(held.detail)}; the stick's middle then ${px(onHand.middle)}`);
    }
    await still('1-the-thumb-on-the-hand');
    // The other finger taps a card: down and up on its middle.
    const card = await middleOf(tapped);
    if (card === null) { say(false, `${name}, ${word}: the card ${tapped} takes no press`); return; }
    if (await sendWhen([{ type: 'pointerdown', pointer: TAPPER, at: card }, { type: 'pointerup', pointer: TAPPER, at: card }], 'hand') === null) return;
    if (!await riding()) return;
    await pictures(AFTER);
    const on = await read();
    const went = await wayOf();
    await still('2-the-ride-goes-on');
    const aside = { x: rests.x + far, y: rests.y };
    if (onCard) {
      say(on.middle === null, `${name}, ${word}: C1: when the ride goes on the finger that rests on where the card lay is no stick: the middle is ${px(on.middle)}`);
      const leant = await sendWhen(slide(rests, aside), 'ride');
      if (leant === null) return;
      say(leant.middle === null && leant.steer.x === 0 && leant.steer.y === 0, `${name}, ${word}: C2: slid ${far.toFixed(1)} px aside to ${px(aside)} it steers nothing: the lean is ${JSON.stringify(leant.steer)}, the middle ${px(leant.middle)}`);
    } else {
      if (withThumb) say(near(on.middle, landed), `${name}, ${word}: A1: when the ride goes on the stick's middle is still where the thumb first landed, ${px(landed)}: it is ${px(on.middle)} (the thumb rests at ${px(rests)})`);
      else say(near(on.middle, rests), `${name}, ${word}: B1: when the ride goes on the stick's middle is where the thumb rests, ${px(rests)}: it is ${px(on.middle)}`);
    }
    if (withThumb) {
      say(on.steer.x > 0, `${name}, ${word}: A2: the thumb, resting where it was dragged to, steers that way: the lean is ${JSON.stringify(on.steer)}; the knight went ${way(went)} over ${WATCHED} pictures`);
      // The thumb is told once more where it rests; the steer the page told the core is the one ridden.
      const rode = await sendWhen([{ type: 'pointermove', pointer: THUMB, at: rests }], 'ride', WATCHED);
      if (rode === null) return;
      say(rode.stepped === WATCHED && rode.way.x > 0, `${name}, ${word}: A3: and the knight rides that way: he went ${way(rode.way)} over ${rode.stepped} steps of the core in one task, the thumb not moved; the lean ${JSON.stringify(rode.steer)}, the middle ${px(rode.middle)}`);
    } else if (!onCard) {
      const leant = await sendWhen(slide(rests, aside), 'ride', WATCHED);
      if (leant === null) return;
      say(leant.steer.x > 0, `${name}, ${word}: B2: slid ${far.toFixed(1)} px aside to ${px(aside)} the thumb steers that way: the lean is ${JSON.stringify(leant.steer)}, the middle ${px(leant.middle)}`);
      say(leant.stepped === WATCHED && leant.way.x > 0, `${name}, ${word}: B3: and the knight rides that way: he went ${way(leant.way)} over ${leant.stepped} steps of the core in the slide's own task (he went ${way(went)} over ${WATCHED} pictures before the slide)`);
    }
    // THE CONTROL: the same thumb lifted and landed anew where it rested gives what the lines above ask.
    await send([up(withThumb ? rests : aside)], null);
    await pictures(AFTER);
    const anew = await landOnRide(rests, withThumb || onCard ? [] : slide(rests, aside));
    if (anew === null) return;
    say(near(anew.middle, rests) && (withThumb || onCard ? anew.steer.x === 0 && anew.steer.y === 0 : anew.steer.x > 0),
      `${name}, ${word}: THE CONTROL: lifted and landed anew at ${px(rests)}${withThumb || onCard ? '' : ` and slid ${far.toFixed(1)} px aside`} the page gives the middle ${px(anew.middle)} and the lean ${JSON.stringify(anew.steer)}`);
    await send([up(rests)], null);
    const told = await page.evaluate(() => window.__stickAnew);
    note(`${name}, ${word}: the ride before the first hand was hastened by ${told.hastened} steps of the page's own core; the page paused itself and was resumed ${told.resumed} times; the watch's faults ${JSON.stringify(told.faults)}`);
    say(faults.length === 0, `${name}, ${word}: the page threw nothing (${JSON.stringify(faults)})`);
  } finally {
    await context.close();
  }
}

try {
  await ride('A-the-sticks-own-thumb', true);
  await ride('B-a-thumb-landed-on-the-hand', false);
  await ride('C-a-thumb-on-a-card-of-the-hand', false, true);
} finally {
  await browser.close();
  await site.close();
}
console.log(`stick-anew: ${bad === 0 ? 'PASS' : 'FAIL'}`);
process.exit(bad === 0 ? 0 : 1);
