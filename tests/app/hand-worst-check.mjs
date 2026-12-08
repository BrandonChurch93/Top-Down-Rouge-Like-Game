// node tests/app/hand-worst-check.mjs [--window=<name>] [--hand=<item>,<item>,...]
// THE COUNTED WORK OF THE WORST HAND'S FIRST PAINT (the lead's order of Dec 7, 2026, 9:45 PM MT: "a row in
// your check with the worst hand the game can deal (the most cards, the longest words) and its count of
// textures; red or not is a finding, nothing built for it unasked"). tests/doorways/hand-paint-check.mjs (the
// prober's) counts the hand a fresh ride deals first; this counts, at that same step and by that check's own
// count and lines (tests/doorways/hand-paint.mjs, read here and not written), a hand of as many cards as the
// rules deal (`hand_size`, src/data/settings.json) whose cards are the items with the longest words.
//
// HOW: the built page in its driven drive, a fresh save, each judged window as its device opens it
// (tests/app/true-window.mjs). (1) THE LONGEST WORDS, found and not typed: in the first window asked, on the
// hand the ride deals first, every weapon of src/data/weapons.json (its base id) and every relic of
// src/data/relics.json is laid in turn as the first card, new, and the letters the page writes on its
// canvases for that picture are counted; the `hand_size` items that made the page write the most letters are
// the worst hand. (2) In every window, two fresh rides to the step before the first hand, a picture a second
// of the run as the prober's check draws them: in the one the hand is left as dealt, in the other its cards
// are made the worst hand's before the hand's first picture; the work of that picture and of the one after it
// is read off the count laid under the page.
// PICKS (the order names "the most cards, the longest words" and no way to find them; to undo: CANDIDATE):
// the cards are NEW items, which a hand of a fresh build can hold (game-plan/GAME-PLAN-exact-rules.md B2, B3:
// "other legal items"); a card that raises a carried item is NOT tried (its words are the rules' own of a
// build that carries it, src/sim/cards/told.ts, and this check lays no build); "the longest words" are read
// as the most letters written, whatever their size.
// `--hand` names the worst hand's items instead of finding them: the letters a page writes for a card depend on
// what that page already holds of its words, so two trees may find two hands, and one hand is laid on both so.
// Each window says the dealt hand's counts and the worst hand's, the worst judged by the prober's lines.
// Last line: `hand-worst: PASS` or `hand-worst: FAIL`; exit code 0 only on PASS. A FAIL is a finding.
import { ensureBuilt, launch, serveDist } from '../../tools/browser.mjs';
import { config, readJson } from '../../tools/lib.mjs';
import { COUNTS, DOOR, HAND, LINES, WORK_SCRIPT, judgeWindow, workBetween } from '../doorways/hand-paint.mjs';
import { trueWindow } from './true-window.mjs';

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? null;
const ONE = arg('window');
const NAMED = arg('hand')?.split(',') ?? null;
// The most steps a ride makes before it says no hand was reached. The check's own.
const STEPS_MOST = 20_000;
// The most pictures of the standing hand drawn before one writes nothing more. The check's own.
const SETTLE_MOST = 6;
const cfg = config();
const settings = readJson('src/data/settings.json');
// A second of the run between two pictures; the rate and the hand's size are the plan's, read by their names.
const SECOND = settings[cfg.simulation?.simStepSetting ?? 'sim_step_hz'].value;
const HAND_SIZE = settings.hand_size.value;
/** Every item a card can newly give, by the kind its card says: the weapons' base ids and the relics' ids. */
const CANDIDATE = [
  ...Object.values(readJson('src/data/weapons.json').weapons).map((w) => ({ kind: 'weapon', item: w.armoury['Base ID'] })),
  ...Object.keys(readJson('src/data/relics.json').items).map((item) => ({ kind: 'relic', item })),
];
const windows = Object.entries(cfg.windows).filter(([name, w]) => typeof w === 'object' && (ONE === null || name === ONE)).map(([name]) => name);
if (windows.length === 0) { console.log(`hand-worst: no window ${ONE} in the window rule`); process.exit(1); }

// Laid under the page beside the prober's count: the letters written on a canvas while the watch is on.
const LETTERS = '__handWorst';
const LETTERS_SCRIPT = `(() => {
  const W = (window[${JSON.stringify(LETTERS)}] = { on: false, letters: 0, texts: 0 });
  for (const name of ['CanvasRenderingContext2D', 'OffscreenCanvasRenderingContext2D']) {
    const pen = globalThis[name];
    if (typeof pen === 'undefined') continue;
    const own = pen.prototype.fillText;
    pen.prototype.fillText = function (...given) { if (W.on) { W.letters += String(given[0]).length; W.texts += 1; } return own.apply(this, given); };
  }
})()`;

ensureBuilt();
const site = await serveDist();
const { browser } = await launch({});
let bad = 0;
const say = (ok, text) => { if (!ok) bad += 1; console.log(`hand-worst: ${ok ? 'PASS' : 'FAIL'}  ${text}`); };

/** A fresh page of the window at the title, Ride pressed; its faults gathered. */
async function ridden(name) {
  const context = await browser.newContext(trueWindow(name).context);
  await context.addInitScript(WORK_SCRIPT);
  await context.addInitScript(LETTERS_SCRIPT);
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message)));
  await page.goto(`${site.url}?mode=capture&window=${name}&scene=game`);
  const fault = await page.evaluate(async () => {
    try { await window.showcase.ready; } catch (e) { return String(e.message ?? e); }
    const g = window.game;
    g.openScreen('title', 'first_ride');
    await g.draw();
    g.pressControl('menu.title.ride');
    return g.state() === null ? 'Ride started no run.' : null;
  });
  if (fault !== null) faults.push(fault);
  return { context, page, faults };
}

/** The step the first hand opens at, in a ride that draws nothing; the page is left standing on that hand. */
async function toHand(page) {
  return page.evaluate(([hand, most]) => {
    const g = window.game;
    for (let i = 0; i < most; i++) {
      g.advance(1);
      const state = g.state();
      if (state === null || (state.run.end ?? null) !== null) return { step: state?.clock.tick ?? null, ended: true };
      if (g.screen().id === hand) return { step: state.clock.tick, ended: false };
    }
    return { step: g.state()?.clock.tick ?? null, ended: false, none: true };
  }, [HAND, STEPS_MOST]);
}

// (1) THE LONGEST WORDS: every item as the first card of the hand the ride deals first, by the letters written.
const first = await ridden(windows[0]);
const found = first.faults.length ? null : await toHand(first.page);
const scored = found === null || found.ended || found.none ? null : await first.page.evaluate(async ([door, candidates, settleMost]) => {
  const g = window.game;
  const W = window[door];
  // The hand stands and is drawn until a picture of it writes nothing more (a page that paints words ahead does
  // so in a picture of its own): what is counted after is the words of the card changed, and nothing else.
  let settled = 0;
  for (W.on = true, W.texts = 1; settled < settleMost && W.texts > 0; settled++) { W.texts = 0; await g.draw(); }
  W.on = false;
  if (W.texts > 0) return { dealt: [], rows: [], settled };
  const hand = g.state().run.overlay;
  const dealt = JSON.parse(JSON.stringify(hand.cards));
  const rows = [];
  for (const { kind, item } of candidates) {
    hand.cards[0] = { kind, item, rank: 1, isNew: true, held: false, guaranteed: false };
    W.letters = 0; W.texts = 0; W.on = true;
    let fault = null;
    try { await g.draw(); } catch (e) { fault = String(e.message ?? e); }
    W.on = false;
    rows.push({ kind, item, letters: W.letters, texts: W.texts, fault, screen: g.screen().id });
  }
  return { dealt, rows, settled };
}, [LETTERS, CANDIDATE, SETTLE_MOST]);
await first.context.close();
const scoredWhole = scored !== null && scored.rows.length === CANDIDATE.length && scored.rows.every((r) => r.fault === null && r.screen === HAND && r.letters > 0);
say(scoredWhole && scored.dealt.length === HAND_SIZE, scored === null
  ? `no hand was reached in ${windows[0]}: ${first.faults.join('; ') || JSON.stringify(found)}`
  : `${windows[0]}: the first hand opens at step ${found.step} with ${scored.dealt.length} cards (hand_size ${HAND_SIZE}), and writes nothing more from its picture ${scored.settled} on; ${scored.rows.length} of ${CANDIDATE.length} items laid as its first card, each on a hand that stands and writes its words${scoredWhole ? '' : `: ${JSON.stringify(scored.rows.filter((r) => r.fault !== null || r.screen !== HAND || r.letters === 0).slice(0, 3))}`}`);
const byLetters = scoredWhole ? [...scored.rows].sort((a, b) => b.letters - a.letters || b.texts - a.texts || (a.item < b.item ? -1 : 1)) : [];
const named = NAMED === null ? null : NAMED.map((item) => byLetters.find((r) => r.item === item));
if (named !== null && scoredWhole) say(named.length === HAND_SIZE && named.every((r) => r !== undefined) && new Set(NAMED).size === HAND_SIZE, `the hand named is ${HAND_SIZE} items of the data, each once: ${NAMED.join(', ')}`);
const worst = named === null ? byLetters.slice(0, HAND_SIZE) : named.every((r) => r !== undefined) && new Set(NAMED).size === HAND_SIZE ? named : [];
if (scoredWhole) {
  const least = scored.rows.reduce((a, b) => (b.letters < a.letters ? b : a));
  console.log(`hand-worst: the worst hand${named === null ? '' : ', NAMED and not found'}: ${worst.map((r) => `${r.item} (${r.letters} letters in ${r.texts} texts)`).join(', ')}; the dealt hand: ${scored.dealt.map((c) => c.item).join(', ')}; the fewest letters: ${least.item} (${least.letters})`);
  console.log(`hand-worst: every item's letters: ${scored.rows.map((r) => `${r.item} ${r.letters}`).join(', ')}`);
}

// (2) THE COUNTED WORK, a window at a time: the hand as dealt, and the worst hand in its place.
const rows = {};
for (const name of worst.length === HAND_SIZE ? windows : []) {
  const lone = await ridden(name);
  const at = lone.faults.length ? null : await toHand(lone.page);
  await lone.context.close();
  if (at === null || at.ended || at.none) { say(false, `${name}: no hand was reached: ${lone.faults.join('; ') || JSON.stringify(at)}`); continue; }
  rows[name] = {};
  for (const [label, cards] of [['dealt', null], ['worst', worst.map(({ kind, item }) => ({ kind, item, rank: 1, isNew: true, held: false, guaranteed: false }))]]) {
    const ride = await ridden(name);
    const read = ride.faults.length ? { fault: ride.faults.join('; ') } : await ride.page.evaluate(async ([door, step, second, cards]) => {
      const g = window.game;
      const count = () => JSON.parse(JSON.stringify(window[door]));
      while (g.state().clock.tick < step - 1) { g.advance(Math.min(second, step - 1 - g.state().clock.tick)); await g.draw(); }
      // The ride's picture before the hand: drawn twice at the step before it, the second one counted.
      await g.draw();
      const a = count();
      await g.draw();
      const b = count();
      const stood = g.screen().id;
      g.advance(1);
      const hand = g.state().run.overlay;
      // The worst hand in the place of the dealt one, before a picture of the hand is drawn.
      if (cards !== null && hand !== null && hand.kind === 'hand') hand.cards.splice(0, hand.cards.length, ...cards);
      const screen = g.screen();
      const c = count();
      await g.draw();
      const d = count();
      await g.draw();
      const e = count();
      return { stood, screen: screen.id, moment: screen.moment ?? null, step: g.state().clock.tick, cards: g.state().run.overlay?.cards?.map((card) => card.item) ?? [], counts: [a, b, c, d, e] };
    }, [DOOR, at.step, SECOND, cards]);
    await ride.context.close();
    if (read.fault !== undefined || ride.faults.length) { say(false, `${name}, ${label}: ${read.fault ?? ride.faults.join('; ')}`); continue; }
    const same = read.step === at.step && read.screen === HAND && read.stood !== HAND && (cards === null || read.cards.join() === cards.map((c) => c.item).join());
    if (!same) { say(false, `${name}, ${label}: not the hand asked for: on ${read.stood} before it, on ${read.screen} at step ${read.step} (the hand opens at ${at.step}), its cards ${read.cards.join(', ')}`); continue; }
    const [a, b, c, d, e] = read.counts;
    rows[name][label] = { step: read.step, moment: read.moment, opened: workBetween(c, d), before: workBetween(a, b), after: workBetween(d, e) };
    const o = rows[name][label].opened;
    console.log(`hand-worst: ${name} (${trueWindow(name).family}), the ${label} hand at step ${read.step} (${read.moment}): the picture it opens in makes ${o.textures} textures; lays on the card ${o.laid.canvas} canvases of words (${o.pixels.canvas} dots), ${o.laid.script} worked out in script, ${o.laid.picture} pictures, ${o.laid.empty} empty; writes ${o.written} texts, measures ${o.measured}; ${o.draws} draws`);
  }
}
await browser.close();
await site.close?.();

const words = { script: 'pictures worked out in script and laid on the card', textures: 'textures made', written: 'texts written on a canvas', draws: 'draws', after: 'textures made, layings and texts written in the picture after it' };
const judgedOf = (label) => Object.entries(rows).filter(([, row]) => row[label] !== undefined).map(([name, row]) => ({ name, judged: judgeWindow(row[label]) }));
for (const label of ['dealt', 'worst']) {
  const all = judgedOf(label);
  if (all.length === 0) continue;
  for (const count of COUNTS) {
    const line = all.map(({ name, judged }) => ({ name, ...judged.find((j) => j.count === count) }));
    const text = `the ${label} hand, ${words[count]}: ${line.map((j) => `${j.name} ${j.got} of ${j.most}`).join(', ')} (${LINES.where})`;
    // The dealt hand is the prober's check's to judge: said here beside the worst, and not judged twice.
    if (label === 'worst') say(line.every((j) => !j.over), text); else console.log(`hand-worst: SAID  ${text}`);
  }
}
if (worst.length === HAND_SIZE) say(windows.every((name) => rows[name]?.dealt !== undefined && rows[name]?.worst !== undefined), `every window asked has its two rows: ${windows.filter((name) => rows[name]?.dealt !== undefined && rows[name]?.worst !== undefined).join(', ')}`);
console.log(`hand-worst: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
