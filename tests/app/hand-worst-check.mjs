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
// (3) THE CARDS OF A BUILD THAT CARRIES (W3; the lead's order of Dec 8, 2026, 2:30 AM MT: "a carried item's
// rank-up line, an evolution's card, a fusion's card"), three hands more in every window, each laid on a
// build laid for it:
//   raised: each card raises a carried item, the items and the ranks whose cards made the page write the most
//           letters (every item at every rank from 2 to `rank_cap` laid in turn as the first card, on a build
//           that carries it one rank lower);
//   evolve: each card raises a weapon to `rank_cap` on a build that carries its relic: the card says Evolve
//           Ready (game-plan/GAME-PLAN-text.md l.143), and the check holds that the page shows the tag on
//           every card; the weapons whose cards at that rank wrote the most letters;
//   fusion: each card raises a fusion's second parent to `rank_cap` on a build that carries the first at it:
//           the pick makes the fusion ready, and the card says no tag of it (src/sim/cards/told.ts, ruling
//           (b)), which the check holds; the fusions whose parent's card wrote the most letters.
// READ, and why the hands are these: a hand deals no card of an evolved or a fused weapon (src/sim/contract/
// types.ts `HandCard`: weapon, relic, heal, gold; src/sim/cards/hand.ts `isRankTarget`: a slot of the base form
// alone): evolutions and fusions are the chest's. What a hand shows of them is the tag and the pick before.
// THE BUILD IS LAID BY THE CHECK, not dealt: slots as the rules lay them (hand.ts `grant`: item, rank, form
// base, the tick, an empty bag) beside the ride's own, the mount's stages as the rules leave them for those
// slots (src/sim/weapons/recipes.ts `reachStages`: read here from the same rows of the data, by name), laid for
// the two pictures before the hand (what the HUD shows of the build is made there, as in a ride that carried
// it), taken back for the one step the rules make, and laid again before the hand's first picture. The rules
// never step a build of the check's.
// PICKS (the order names "the most cards, the longest words" and no way to find them; to undo: CANDIDATE):
// (W1) "the most cards" is the hand's size of the data, every card an item; (W2) "the longest words" are read
// as the most letters written, whatever their size; (W3) as above; a card that shows a new stage of the mount
// is in a hand only where the rules say it of the cards found (it is not sought).
// `--hand` names the worst hand's items instead of finding them: the letters a page writes for a card depend on
// what that page already holds of its words, so two trees may find two hands, and one hand is laid on both so.
// THE JUDGING (the lead's ruling of Dec 8, 2026, 2:30 AM MT: "the prober's line of 20 stays as it is for the
// dealt hand. The worst hand becomes a row of its own in your check, green, held as a ceiling at its measured
// worst (25 textures; its texts under 100; in script 0), so it cannot grow unseen"): the dealt hand is SAID
// beside the others and judged by the prober's check alone; the worst hand and the three of (3) are judged by
// CEILING below.
// Last line: `hand-worst: PASS` or `hand-worst: FAIL`; exit code 0 only on PASS.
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
const CAP = settings.rank_cap.value;
/** The slots a build holds, of weapons and of relics (src/sim/cards/hand.ts `freeSlot`). */
const [WEAPON_SLOTS, RELIC_SLOTS] = settings.slot_counts.value;
const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
/** Each weapon's relic and element, from the weapon table the rules read them from (src/sim/weapons/recipes.ts `weaponFacts`). */
const FACTS = (() => {
  const table = readJson('src/data/first-run.json').weapons?.tables.find((t) => ['Relic', 'Element', 'Weapon'].every((h) => t.header.includes(h)));
  if (table === undefined) return {};
  const relicIds = Object.keys(readJson('src/data/relics.json').items);
  const bases = Object.values(readJson('src/data/weapons.json').weapons).map((w) => w.armoury);
  return Object.fromEntries(table.rows.flatMap((row) => {
    const weapon = bases.find((a) => plain(a['Shown name']) === plain(row.Weapon.raw))?.['Base ID'];
    const relic = relicIds.find((id) => plain(id.slice('relic_'.length)) === plain(row.Relic.raw));
    return weapon === undefined || relic === undefined ? [] : [[weapon, { relic, element: row.Element.raw }]];
  }));
})();
/** The parents of every fusion (src/data/weapons.json). */
const FUSIONS = Object.values(readJson('src/data/weapons.json').fusions).map((f) => f.parents);
/** The mount's stages as the rules name them (src/sim/weapons/recipes.ts: carried, at a rank, and that rank). */
const prose = readJson('src/data/views.json').prose;
const STAGE = { carried: prose.mutation_carried_stage.value, ranked: prose.mutation_ranked_stage.value, rank: prose.mutation_ranked_stage_rank.value };
/** The stages a list of slots has reached, by element, as `reachStages` leaves them. */
const stagesOf = (slots) => slots.reduce((reached, slot) => {
  const element = slot.kind === 'weapon' ? FACTS[slot.item]?.element : undefined;
  if (element !== undefined) reached[element] = Math.max(reached[element] ?? 0, slot.rank >= STAGE.rank ? STAGE.ranked : STAGE.carried);
  return reached;
}, {});
/** The tag of a card whose pick leaves a weapon ready to evolve, as the page writes it (game-plan/GAME-PLAN-text.md l.143). */
const READY_WORD = readJson('src/data/text.json').strings['run.card.badge_evolve_ready'];
/**
 * THE CEILING of the worst hand and of the hands of a build that carries (the lead's ruling of Dec 8, 2026,
 * 2:30 AM MT: "held as a ceiling at its measured worst (25 textures; its texts under 100; in script 0)"): the
 * prober's lines with the textures' at the ruling's figure, the check's own, typed here once.
 */
const CEILING = Object.freeze({ ...LINES, texturesMost: 25, where: 'the lead\'s ruling of Dec 8, 2026, 2:30 AM MT; game-plan/BALANCE-feel.md l.412' });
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

// Laid under the page too: the check's build, laid beside the ride's own and taken back (the header, (3)).
const LAY = '__handLay';
const LAY_SCRIPT = `(() => {
  window[${JSON.stringify(LAY)}] = {
    lay(state, slots, stages, most) {
      const b = state.build;
      const kept = { weapons: [...b.weapons], relics: [...b.relics], ranks: [...b.weapons, ...b.relics].map((s) => [s, s.rank]), mutation: { ...b.mutation } };
      for (const [kind, row, room] of [['weapon', b.weapons, most[0]], ['relic', b.relics, most[1]]]) {
        const named = slots.filter((s) => s.kind === kind);
        for (const s of named) {
          const has = row.find((x) => x.item === s.item);
          if (has !== undefined) has.rank = s.rank; else row.push({ item: s.item, rank: s.rank, form: 'base', since: state.clock.tick, own: {} });
        }
        // No more slots than a build holds: the ride's own that the check did not name go first.
        while (row.length > room) { const at = row.findIndex((x) => !named.some((s) => s.item === x.item)); if (at < 0) break; row.splice(at, 1); }
      }
      for (const [element, stage] of Object.entries(stages)) b.mutation[element] = Math.max(b.mutation[element] ?? 0, stage);
      return kept;
    },
    back(state, kept) {
      const b = state.build;
      b.weapons.splice(0, b.weapons.length, ...kept.weapons);
      b.relics.splice(0, b.relics.length, ...kept.relics);
      for (const [slot, rank] of kept.ranks) slot.rank = rank;
      for (const key of Object.keys(b.mutation)) delete b.mutation[key];
      Object.assign(b.mutation, kept.mutation);
    },
  };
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
  await context.addInitScript(LAY_SCRIPT);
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
const scored = found === null || found.ended || found.none ? null : await first.page.evaluate(async ([door, candidates, settleMost, layDoor, cap, stages, most]) => {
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
  // (3) Every item raised, at every rank a card can give a carried item: the build carries it one rank lower.
  const raised = [];
  const state = g.state();
  for (const { kind, item } of candidates) {
    for (let rank = cap; rank > 1; rank--) {
      const kept = window[layDoor].lay(state, [{ kind, item, rank: rank - 1 }], stages[`${item} ${rank - 1}`] ?? {}, most);
      hand.cards[0] = { kind, item, rank, isNew: false, held: false, guaranteed: false };
      W.letters = 0; W.texts = 0; W.on = true;
      let fault = null;
      try { await g.draw(); } catch (e) { fault = String(e.message ?? e); }
      W.on = false;
      window[layDoor].back(state, kept);
      raised.push({ kind, item, rank, letters: W.letters, texts: W.texts, fault, screen: g.screen().id });
    }
  }
  return { dealt, rows, settled, raised };
}, [LETTERS, CANDIDATE, SETTLE_MOST, LAY, CAP, Object.fromEntries(CANDIDATE.flatMap(({ kind, item }) => Array.from({ length: CAP - 1 }, (_, n) => [`${item} ${n + 1}`, stagesOf([{ kind, item, rank: n + 1 }])]))), [WEAPON_SLOTS, RELIC_SLOTS]]);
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

// (3) THE HANDS OF A BUILD THAT CARRIES, found from the letters of every item raised.
const raisedWhole = scoredWhole && scored.raised.length === CANDIDATE.length * (CAP - 1) && scored.raised.every((r) => r.fault === null && r.screen === HAND);
if (scoredWhole) say(raisedWhole, `${windows[0]}: ${scored.raised.length} cards that raise a carried item laid as the first card (${CANDIDATE.length} items at the ranks 2 to ${CAP}), each on a hand that stands${raisedWhole ? '' : `: ${JSON.stringify(scored.raised.filter((r) => r.fault !== null || r.screen !== HAND).slice(0, 3))}`}`);
const order = (a, b) => b.letters - a.letters || b.texts - a.texts || (a.item < b.item ? -1 : a.item > b.item ? 1 : b.rank - a.rank);
const lettersAt = (item, rank) => scored.raised.find((r) => r.item === item && r.rank === rank);
const card = ({ kind, item, rank }) => ({ kind, item, rank, isNew: false, held: false, guaranteed: false });
/** The hands laid: a label, the cards, and the slots the build carries under them (null: the ride's own build). */
const hands = [['dealt', null, null]];
if (worst.length === HAND_SIZE) hands.push(['worst', worst.map(({ kind, item }) => ({ kind, item, rank: 1, isNew: true, held: false, guaranteed: false })), null]);
if (raisedWhole) {
  // raised: each item's rank of the most letters, and of those the items of the most.
  const best = CANDIDATE.map(({ item }) => [...scored.raised.filter((r) => r.item === item)].sort(order)[0]).sort(order).slice(0, HAND_SIZE);
  hands.push(['raised', best.map(card), best.map(({ kind, item, rank }) => ({ kind, item, rank: rank - 1 }))]);
  // evolve: the weapons whose card to the last rank wrote the most, each with its relic carried.
  const ready = CANDIDATE.filter((c) => c.kind === 'weapon' && FACTS[c.item] !== undefined).map((c) => lettersAt(c.item, CAP)).sort(order).slice(0, Math.min(HAND_SIZE, WEAPON_SLOTS, RELIC_SLOTS));
  hands.push(['evolve', ready.map(card), ready.flatMap(({ item }) => [{ kind: 'weapon', item, rank: CAP - 1 }, { kind: 'relic', item: FACTS[item].relic, rank: 1 }])]);
  // fusion: of each fusion the parent whose card to the last rank wrote the most, the other carried at it; the fusions of the most.
  const pairs = FUSIONS.filter((parents) => parents.length > 1 && parents.every((p) => lettersAt(p, CAP) !== undefined)).map((parents) => {
    const [second, ...others] = parents.map((p) => lettersAt(p, CAP)).sort(order);
    return { second, others };
  }).sort((a, b) => order(a.second, b.second));
  const fused = [];
  for (const pair of pairs) {
    const carried = fused.flatMap((p) => [p.second.item, ...p.others.map((o) => o.item)]);
    if (fused.length < HAND_SIZE && carried.length + 1 + pair.others.length <= WEAPON_SLOTS && ![pair.second, ...pair.others].some((r) => carried.includes(r.item))) fused.push(pair);
  }
  hands.push(['fusion', fused.map((p) => card(p.second)), fused.flatMap((p) => [{ kind: 'weapon', item: p.second.item, rank: CAP - 1 }, ...p.others.map((o) => ({ kind: 'weapon', item: o.item, rank: CAP }))])]);
  for (const [label, cards, slots] of hands.slice(2)) console.log(`hand-worst: the ${label} hand: ${cards.map((c) => `${c.item} to rank ${c.rank} (${lettersAt(c.item, c.rank).letters} letters)`).join(', ')}; the build laid under it carries ${slots.map((s) => `${s.item} at ${s.rank}`).join(', ')}`);
  say(hands.slice(2).every(([, cards]) => cards.length === HAND_SIZE), `each hand of a build that carries holds ${HAND_SIZE} cards (hand_size): ${hands.slice(2).map(([label, cards]) => `${label} ${cards.length}`).join(', ')}`);
}

// (2) THE COUNTED WORK, a window at a time: the hand as dealt, and each hand laid in its place.
const rows = {};
for (const name of worst.length === HAND_SIZE ? windows : []) {
  const lone = await ridden(name);
  const at = lone.faults.length ? null : await toHand(lone.page);
  await lone.context.close();
  if (at === null || at.ended || at.none) { say(false, `${name}: no hand was reached: ${lone.faults.join('; ') || JSON.stringify(at)}`); continue; }
  rows[name] = {};
  for (const [label, cards, slots] of hands) {
    const ride = await ridden(name);
    const read = ride.faults.length ? { fault: ride.faults.join('; ') } : await ride.page.evaluate(async ([door, step, second, cards, slots, stages, most, layDoor, readyWord]) => {
      const g = window.game;
      const count = () => JSON.parse(JSON.stringify(window[door]));
      const plain = (text) => String(text).toLowerCase().replace(/[^a-z0-9]/g, '');
      while (g.state().clock.tick < step - 1) { g.advance(Math.min(second, step - 1 - g.state().clock.tick)); await g.draw(); }
      // The check's build, laid for the two pictures before the hand: what the HUD shows of it is made there.
      const kept = slots === null ? null : window[layDoor].lay(g.state(), slots, stages, most);
      // The ride's picture before the hand: drawn twice at the step before it, the second one counted.
      await g.draw();
      const a = count();
      await g.draw();
      const b = count();
      const stood = g.screen().id;
      // The rules step the ride's own build: the check's is taken back for the step, and laid again after it.
      if (kept !== null) window[layDoor].back(g.state(), kept);
      g.advance(1);
      if (slots !== null) window[layDoor].lay(g.state(), slots, stages, most);
      const hand = g.state().run.overlay;
      // The hand laid in the place of the dealt one, before a picture of the hand is drawn.
      if (cards !== null && hand !== null && hand.kind === 'hand') hand.cards.splice(0, hand.cards.length, ...cards);
      const screen = g.screen();
      const c = count();
      await g.draw();
      const d = count();
      await g.draw();
      const e = count();
      const build = g.state().build;
      return {
        stood, screen: screen.id, moment: screen.moment ?? null, step: g.state().clock.tick, cards: g.state().run.overlay?.cards?.map((card) => card.item) ?? [], counts: [a, b, c, d, e],
        carried: [...build.weapons, ...build.relics].map((s) => `${s.item} ${s.rank}`),
        // The tag Evolve Ready as the standing hand shows it: how many of its texts say it.
        ready: g.shownTexts().filter((text) => plain(text) === plain(readyWord)).length,
      };
    }, [DOOR, at.step, SECOND, cards, slots, slots === null ? {} : stagesOf(slots), [WEAPON_SLOTS, RELIC_SLOTS], LAY, READY_WORD]);
    await ride.context.close();
    if (read.fault !== undefined || ride.faults.length) { say(false, `${name}, ${label}: ${read.fault ?? ride.faults.join('; ')}`); continue; }
    const same = read.step === at.step && read.screen === HAND && read.stood !== HAND && (cards === null || read.cards.join() === cards.map((c) => c.item).join());
    const carries = slots === null || slots.every((slot) => read.carried.includes(`${slot.item} ${slot.rank}`));
    if (same && !carries) { say(false, `${name}, ${label}: the build under the hand does not carry what was laid: ${read.carried.join(', ')}`); continue; }
    if (!same) { say(false, `${name}, ${label}: not the hand asked for: on ${read.stood} before it, on ${read.screen} at step ${read.step} (the hand opens at ${at.step}), its cards ${read.cards.join(', ')}`); continue; }
    const [a, b, c, d, e] = read.counts;
    rows[name][label] = { step: read.step, moment: read.moment, opened: workBetween(c, d), before: workBetween(a, b), after: workBetween(d, e), ready: read.ready };
    const o = rows[name][label].opened;
    console.log(`hand-worst: ${name} (${trueWindow(name).family}), the ${label} hand at step ${read.step} (${read.moment}): the picture it opens in makes ${o.textures} textures; lays on the card ${o.laid.canvas} canvases of words (${o.pixels.canvas} dots), ${o.laid.script} worked out in script, ${o.laid.picture} pictures, ${o.laid.empty} empty; writes ${o.written} texts, measures ${o.measured}; ${o.draws} draws; Evolve Ready shown on ${read.ready} of its cards`);
  }
}
await browser.close();
await site.close?.();

const words = { script: 'pictures worked out in script and laid on the card', textures: 'textures made', written: 'texts written on a canvas', draws: 'draws', after: 'textures made, layings and texts written in the picture after it' };
const labels = hands.map(([label]) => label);
const judgedOf = (label) => Object.entries(rows).filter(([, row]) => row[label] !== undefined).map(([name, row]) => ({ name, judged: judgeWindow(row[label], label === 'dealt' ? LINES : CEILING) }));
for (const label of labels) {
  const all = judgedOf(label);
  if (all.length === 0) continue;
  for (const count of COUNTS) {
    const line = all.map(({ name, judged }) => ({ name, ...judged.find((j) => j.count === count) }));
    const text = `the ${label} hand, ${words[count]}: ${line.map((j) => `${j.name} ${j.got} of ${j.most}`).join(', ')} (${label === 'dealt' ? LINES.where : CEILING.where})`;
    // The dealt hand is the prober's check's to judge: said here beside the others, and not judged twice.
    if (label === 'dealt') console.log(`hand-worst: SAID  ${text}`); else say(line.every((j) => !j.over), text);
  }
}
// What the rules say of the hands laid, as the page shows it: Evolve Ready on every card of the hand laid for it, and on none of the fusion's.
for (const [label, cards] of hands.filter(([label]) => label === 'evolve' || label === 'fusion')) {
  const shown = Object.entries(rows).filter(([, row]) => row[label] !== undefined).map(([name, row]) => ({ name, ready: row[label].ready }));
  const want = label === 'evolve' ? cards.length : 0;
  if (shown.length > 0) say(shown.every((w) => w.ready === want), `the ${label} hand shows the tag "${READY_WORD}" on ${want} of its ${cards.length} cards: ${shown.map((w) => `${w.name} ${w.ready}`).join(', ')}`);
}
if (worst.length === HAND_SIZE) say(windows.every((name) => labels.every((label) => rows[name]?.[label] !== undefined)), `every window asked has its ${labels.length} rows (${labels.join(', ')}): ${windows.filter((name) => labels.every((label) => rows[name]?.[label] !== undefined)).join(', ')}`);
console.log(`hand-worst: ${bad === 0 ? 'PASS' : `FAIL (${bad})`}`);
process.exit(bad === 0 ? 0 : 1);
