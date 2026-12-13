// WHERE A CARD'S LINES ARE SET SMALLER, THEY ARE SET AT THE LARGEST SHARE THAT HOLDS (the lead's order of Dec 5,
// 2026, 6:56 PM MT, on the prober's still of the first hand of a first ride: on the upright phone the card Blight
// Curse had its line about 17 px tall and its two feet about 13, beside about 40 on the cards over and under it,
// and the middle of the card stood empty). The fitting of src/ui/binders/level_up.ts sets a card's lines smaller
// together where they end under the card's room; as they are set smaller they take fewer lines, so one pass of it
// lands far under the largest share at which they hold.
//
// Held here, over every file of the hand (the four windows' forms, the three Text sizes, every moment of a hand
// of items) and every card the rules can deal (each weapon and relic at each rank it has a card for, in each
// place; with the mount's line at each stage of the weapon's element and without it; with the partner's line,
// which the plan gives every item, and without it, on the two cards of supplies):
//   - a card whose lines hold at their full size is not set smaller;
//   - a card set smaller holds at its share, and does not hold one step larger (the binder's own `FIT_STEP`).
// It prints by window and Text size how many cards are set smaller and the smallest share.
//
// BEFORE ANY LINE IS SET SMALLER THE FOOT RULE RISES (the lead's YES of 7:07 PM MT to the pick of 7:06 PM;
// game-plan/GAME-PLAN-text.md l.34, never smaller type before the hand gives way). MEASURED on the upright
// phone's middle place: the card held at no share from the whole down to three tenths, for its description kept
// the whole box of the sample's lines, its foot rule stood where the sample's stands, and the mount's line, the
// partner's picture and the padding under it needed more than the card has; the search alone then set it at
// about 0.22. So "hold" is judged here with the rule risen as far as it may (to the body's own end and the
// file's own room between a body and its rule): a card that holds whole so is not set smaller.
//
// Nothing of the game is typed here: the items, ranks, stages and lines are the data's, the files the carried ones.
import '../ui/fit/limit-loop';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { rankCards, relics, settingNumber, weapons } from '../../src/data/index';
import { fallbackCard, itemCard, place } from '../../src/sim/cards/hand';
import { cardTold } from '../../src/sim/cards/told';
import type { CardTold } from '../../src/sim/cards/told';
import type { HandCard, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import * as level from '../../src/ui/binders/level_up';
import { LINES } from '../../src/ui/binders/stable';
import { partnerLine } from '../../src/ui/card-lines';
import { isFace } from '../../src/ui/hand-face';
import type { BindContext } from '../../src/ui/bind';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { carriedFile, layoutFile, makeCore, toHand } from './helpers';

/** A state whose build is its own, to place picks in: `place` writes the build alone (src/sim/cards/hand.ts). */
const copyOf = (state: State): State => ({ ...state, build: structuredClone(state.build) });

/** The binder's door of the fitting, read by cast so that this file compiles before the door stands. */
interface CardFit { card: string; share: number; holds(share: number, risen?: boolean): boolean }
const door = level as unknown as {
  FIT_STEP?: number;
  handFits?(elements: LayoutElement[], ctx: BindContext, tell?: (state: State, card: HandCard) => CardTold): CardFit[];
};

/** The moments a live hand of items is shown at (src/ui/flow.ts). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The moment of a hand of supplies alone. */
const SUPPLIES_MOMENT = 'hand_fallback_only';
/** The whole of a line's size. */
const WHOLE = 1;
/** The hands of a fresh save the lead asked of (his mail of Dec 5, 2026, 7:07 PM MT: "the first three hands"): a count of hands, not a value of the game. */
const HANDS = 3;
/** A share judged with the foot rule risen as far as it may. */
const RISEN = true;
/** The time each of the walks below may take, in ms: each lays every card in every place of every moment, and the first rides the real loop to its hand. */
const WALK_MS = RIDES_LOOP_MS;

/** An open hand of a first ride, and its state. */
function openHand(): { state: State; ui: RunUi; base: HandCard } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui(), base: overlay.cards[0]! };
}

/** Every card the data can put in a hand: each weapon and each relic at each rank it has a card for. */
function everyCard(base: HandCard): HandCard[] {
  const first = 1; // a rank counts from one
  const out: HandCard[] = [];
  const cap = settingNumber('rank_cap');
  for (const id of Object.keys(weapons)) {
    for (let rank = first; rank <= cap; rank++) if (rank === first || `card.weapon.${id}.rank${rank}` in (rankCards as object)) out.push({ ...base, kind: 'weapon', item: id, rank, isNew: rank === first, held: false });
  }
  for (const id of relics.order) for (let rank = first; rank <= cap; rank++) out.push({ ...base, kind: 'relic', item: id, rank, isNew: rank === first, held: false });
  return out;
}

/**
 * What a pick of the card may tell of the mount: nothing, and for a weapon each stage of its element's line (the
 * table `mutations` by src/ui/binders/stable.ts `LINES`), so that the mount's line is laid with every stage's
 * name the rules could give the card, whatever the build on hand.
 */
function tellings(c: HandCard): CardTold[] {
  const out: CardTold[] = [{ mount: null, ready: false }];
  const element = c.kind === 'weapon' && c.item !== null ? factsOf(c.item)?.element : undefined;
  const stages = element === undefined ? [] : LINES[element.toLowerCase()] ?? [];
  stages.forEach((id, i) => out.push({ mount: { element: element!, stage: i + WHOLE, id }, ready: false }));
  return out;
}

describe('where a card\'s lines are set smaller, they are set at the largest share that holds', () => {
  beforeAll(() => widths());
  const { state, ui, base } = openHand();
  const every = everyCard(base);
  const supplies = [fallbackCard('heal'), fallbackCard('gold')];
  const smaller: Record<string, { cards: number; of: number; least: number; which: string }> = {};

  it('the binder names its step and opens its door of the fitting', () => {
    expect(door.FIT_STEP, 'FIT_STEP').toBeDefined();
    expect(door.FIT_STEP!).toBeGreaterThan(0);
    expect(door.FIT_STEP!).toBeLessThan(WHOLE);
    expect(typeof door.handFits).toBe('function');
  }, WALK_MS);

  it('the cards walked hold both kinds: with a partner\'s line and with none, with a mount\'s line and with none; and the rules\' own telling on the hand at hand is among those walked', () => {
    expect(every.filter((c) => partnerLine(c.kind, c.item) !== null).length).toBeGreaterThan(0);
    expect(supplies.filter((c) => partnerLine(c.kind, c.item) === null).length).toBe(supplies.length);
    expect(every.some((c) => tellings(c).length > WHOLE)).toBe(true);
    for (const c of every) {
      const own = cardTold(state, c).mount;
      expect(tellings(c).some((t) => JSON.stringify(t.mount) === JSON.stringify(own)), `${c.item} rank ${c.rank}: ${JSON.stringify(own)}`).toBe(true);
    }
  }, WALK_MS);

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: every card in every place of every moment, with each line of the mount and with none`, () => {
      const step = door.FIT_STEP!;
      const found: string[] = [];
      const tally = (smaller[`${family} at ${scale}`] ??= { cards: 0, of: 0, least: WHOLE, which: '' });
      let seen = 0;
      /** The cards walked on files a script has laid. */
      let faces = 0;
      /** A hand laid on a moment's file, each of its cards judged. */
      const walk = (moment: string, hand: HandCard[], told: CardTold): void => {
          const file = layoutFile('level_up', moment, family, scale);
          const overlay = state.run.overlay;
          if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
          overlay.cards = hand;
          const copy = { ...file, elements: structuredClone(file.elements) };
          const fits = door.handFits!(copy.elements, { screen: 'level_up', state, ui, file: copy }, () => told);
          // A FILE A SCRIPT HAS LAID (src/ui/laid/level_up/, the phone held on its side; the lead's cm260 of Dec 13,
          // 2026): a laid face is fitted by no share. The script lays its ONE line at its own size and nothing on it
          // is set smaller (kit/addenda/037-level-up-is-a-moment.md l.130, rule 4; the lead's sa150), so the
          // fitting's door answers nothing there and no share is judged. (Turned under the lead's pr238: before,
          // a share was asked of every card of every file.)
          if (file.elements.some(isFace)) { expect(fits, `${moment}: a laid face is fitted by no share`).toEqual([]); faces += hand.length; return; }
          expect(fits.length).toBe(hand.length);
          fits.forEach((fit, place) => {
            const c = hand[place]!;
            seen += 1;
            tally.of += 1;
            const where = `${moment} place ${place + WHOLE} ${c.item ?? c.kind} rank ${c.rank}${told.mount === null ? '' : ` with the mount's stage ${told.mount.stage}`}`;
            // The count printed is of the cards as bound: every one whose lines are set under their whole size.
            if (fit.share < WHOLE) tally.cards += 1;
            if (fit.share < tally.least) { tally.least = fit.share; tally.which = where; }
            if (fit.holds(WHOLE, RISEN)) {
              if (fit.share !== WHOLE) found.push(`${where}: its lines hold whole (the foot rule risen where they need it) and are set at ${fit.share.toFixed(3)}`);
              return;
            }
            if (!(fit.share < WHOLE)) found.push(`${where}: its lines do not hold whole and are set at ${fit.share}`);
            else if (!fit.holds(fit.share, RISEN)) found.push(`${where}: its lines do not hold at the share they are set at, ${fit.share.toFixed(3)}`);
            else if (fit.holds(Math.min(WHOLE, fit.share + step), RISEN)) found.push(`${where}: set at ${fit.share.toFixed(3)}, and they hold a step larger (${Math.min(WHOLE, fit.share + step).toFixed(3)})`);
          });
      };
      for (const moment of MOMENTS) for (const c of every) for (const told of tellings(c)) walk(moment, [c, c, c], told);
      // The supplies, which bear no partner's line: alone, and beside an item in each place.
      walk(SUPPLIES_MOMENT, supplies, tellings(supplies[0]!)[0]!);
      for (const c of every) for (const hand of [[c, ...supplies], [supplies[0]!, c, supplies[1]!], [...supplies, c]]) walk(MOMENTS[0]!, hand, tellings(supplies[0]!)[0]!);
      expect(faces === 0 || seen === 0, `the files of ${family} at ${scale} are laid for some moments and carried for others: ${faces} cards on laid files, ${seen} on carried`).toBe(true);
      if (faces > 0) expect(faces).toBeGreaterThan(every.length); else expect(seen).toBeGreaterThan(every.length);
      if (found.length > 0) console.log(`card-share: ${family} at ${scale}: ${found.length} of ${seen} cards laid are not at the largest share that holds; the first: ${found[0]}`);
      expect(found.length, found.slice(0, MOMENTS.length).join('\n')).toBe(0);
    }, WALK_MS);
  }

  // SEEN on the still of the sideways phone's first hand (Dec 5, 2026, 7:28 PM MT, my own fault in the rise):
  // there the feet stand BESIDE the body, the foot rule has nowhere to rise to, and a description that gave up
  // its box moved to the card's top for nothing.
  it('where the feet stand beside the body no rule rises: a description that stands alone keeps the whole box of the sample\'s lines', () => {
    const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
    const hair = door.FIT_STEP!;
    const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
    const cardsOf = (elements: LayoutElement[]): LayoutElement[] => { const out: LayoutElement[] = []; const walk = (el: LayoutElement): void => { if (isCard(el)) out.push(el); for (const k of el.children ?? []) walk(k); }; elements.forEach(walk); return out; };
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
    let beside = 0;
    // THE CARRIED FILES are asked here, by name: the feet stand beside the body in the carried hand of the phone
    // held on its side alone, and that hand is served from the script's laid files since the lead's cm260 of
    // Dec 13, 2026. What is held is what the binder's rise does with that carried form while its lines and those
    // files stand; no page shows it. The clause goes with them when they are retired.
    for (const family of FAMILIES) for (const scale of textScales()) for (const moment of MOMENTS) {
      const file = carriedFile('level_up', moment, family, scale);
      const samples = cardsOf(file.elements).map((card) => {
        const body = (card.children ?? []).filter((k) => / (stat \d+|description)$/.test(k.name) && k.box !== undefined);
        const rule = (card.children ?? []).find((k) => / foot rule$/.test(k.name));
        const first = body[0];
        // The feet stand beside the body where the foot rule does not lie across the body's own columns.
        const under = first !== undefined && rule?.box !== undefined && rule.box[X]! + rule.box[WIDTH]! > first.box![X]! && rule.box[X]! <= first.box![X]! + first.box![WIDTH]!;
        return { under, span: body.length === 0 ? 0 : Math.max(...body.map((k) => k.box![Y]! + k.box![HEIGHT]!)) - Math.min(...body.map((k) => k.box![Y]!)) };
      });
      for (const c of every) for (const told of tellings(c)) {
        overlay.cards = [c, c, c];
        const copy = { ...file, elements: structuredClone(file.elements) };
        door.handFits!(copy.elements, { screen: 'level_up', state, ui, file: copy }, () => told);
        cardsOf(copy.elements).forEach((card, i) => {
          const sample = samples[i]!;
          const lines = (card.children ?? []).filter((k) => / line \d+$/.test(k.name) && k.hidden !== true);
          // A description, not a stat: its words are a key of their own and carry no number.
          const said = lines[0];
          const description = said !== undefined && said.text_key?.startsWith('card.stat.') !== true && Object.keys(said.vars ?? {}).length === 0;
          if (sample.under || lines.length !== WHOLE || !description || card.hidden === true) return;
          beside += 1;
          expect(lines[0]!.box![HEIGHT]!, `${family} at ${scale}, ${moment} place ${i + WHOLE} ${c.item} rank ${c.rank}`).toBeGreaterThanOrEqual(sample.span - hair);
        });
      }
    }
    expect(beside).toBeGreaterThan(0);
  }, WALK_MS);

  // The lead's question of 7:07 PM MT, printed: on the upright phone at the first Text size, is any card the
  // rules can deal in the first hands of a fresh save still set smaller, and which. The builds are the ride's
  // own at its first hand and every build a pick or two of any item leaves (the rules' own `place`; legality
  // is not asked, so the cards walked are at the least those the rules can deal); each card is the rules' own
  // against its build (`itemCard`) with the rules' own telling (`cardTold`).
  it('printed: the cards of the first hands of a fresh save that are still set smaller on the upright phone at the first Text size', () => {
    const family = FAMILIES.find((name) => /upright/.test(name))!;
    const scale = textScales()[0]!;
    const items = [...Object.keys(weapons), ...relics.order];
    const picksBefore = HANDS - WHOLE;
    let builds: State[] = [copyOf(state)];
    const dealt = new Map<string, { card: HandCard; told: CardTold }>();
    const known = new Set<string>();
    for (let picks = 0; picks <= picksBefore; picks++) {
      const next: State[] = [];
      for (const build of builds) {
        for (const id of items) {
          const card = itemCard(build, id, false, false);
          if (card.rank > settingNumber('rank_cap')) continue;
          const told = cardTold(build, card);
          dealt.set(`${id} rank ${card.rank}${told.mount === null ? '' : ` with the mount's stage ${told.mount.stage}`}`, { card, told });
          if (picks === picksBefore) continue;
          const after = copyOf(build);
          place(after, id);
          const key = JSON.stringify([after.build.weapons, after.build.relics].map((row) => row.map((slot) => [slot.item, slot.rank]).sort()));
          if (!known.has(key)) { known.add(key); next.push(after); }
        }
      }
      builds = next;
    }
    expect(dealt.size).toBeGreaterThan(items.length);
    const overlay = state.run.overlay;
    if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
    const still: string[] = [];
    for (const [what, { card, told }] of dealt) {
      let least = WHOLE;
      let where = '';
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        overlay.cards = [card, card, card];
        const copy = { ...file, elements: structuredClone(file.elements) };
        door.handFits!(copy.elements, { screen: 'level_up', state, ui, file: copy }, () => told).forEach((fit, place) => {
          if (fit.share < least) { least = fit.share; where = `place ${place + WHOLE}`; }
        });
      }
      if (least < WHOLE) still.push(`${what} (${least.toFixed(3)}, ${where})`);
    }
    console.log(`card-share: ${family} at ${scale}, the first ${HANDS} hands of a fresh save: ${dealt.size} cards the rules can deal (an item, its rank, what its pick tells); ${still.length} still set smaller${still.length === 0 ? '' : `: ${still.join('; ')}`}`);
  }, WALK_MS);

  afterAll(() => {
    for (const [where, t] of Object.entries(smaller)) {
      console.log(`card-share: ${where}: ${t.cards} of ${t.of} cards laid are set smaller; the smallest share ${t.least.toFixed(3)}${t.which === '' ? '' : ` (${t.which})`}`);
    }
  });
});
