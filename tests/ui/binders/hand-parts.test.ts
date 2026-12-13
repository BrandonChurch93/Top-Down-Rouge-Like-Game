// The hand's parts on a frame of the Level Up moment (kit/addenda/037, rules 11 to 14; the lead's order of
// Dec 6, 2026, 10:15 AM MT): the cards' rise, the tools' fade, the choice's pulse and fall, drawn by shares alone.
// "Red first against shares alone: a share of none, the part is not there; the whole, the hand at rest exactly
// as src/ui/binders/level_up.ts lays it today, the same elements to the px."
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { each, kids } from '../../../src/ui/bind';
import type { RunUi } from '../../../src/ui/flow';
import { handPane } from '../../../src/ui/binders/hand-detail';
import { handCards, handParts, handTools, handWhole, laysNew } from '../../../src/ui/binders/hand-parts';
import type { CardShare, HandShares } from '../../../src/ui/binders/hand-parts';
import { bind } from '../../../src/ui/binders/level_up';
import type { LayoutElement } from '../../../src/ui/layouts';
import { makeCore, toHand } from '../../app/helpers';
import { carried, composedOf, G2_READS_FILES_MS } from './g2-kit';
import type { Carried } from './g2-kit';

const HAND = 'level_up';
/** The keys of the tools' helper lines begin so (game-plan/GAME-PLAN-text.md, `run.card.help_reroll` and its three fellows). */
const HELPER = 'run.card.help_';
/** The one setting the hand's parts read: the sizes the words LEVEL UP pass through (kit/addenda/037). */
const WORD_SIZES = 'level_up_heading_scales';
/** Shares: none, the whole, the middle; and how many steps of a share a test walks. Units and the tests' own counts, none of the game's. */
const NONE = 0;
const WHOLE = 1;
const HALF = WHOLE / 2;
const STEPS = 16;
const shares = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
/** Under a hundredth of a unit is no move: the arithmetic's own dust. */
const DUST = 1 / 100;

const RESTING: CardShare = { light: WHOLE, rise: WHOLE, pulse: null, fall: NONE };
const atRest = (cards: number): HandShares => ({ cards: Array.from({ length: cards }, () => RESTING), tools: WHOLE, swap: null });
/** The hand at rest but for one card's shares. */
const withCard = (cards: number, at: number, card: Partial<CardShare>): HandShares => ({ ...atRest(cards), cards: Array.from({ length: cards }, (_, i) => (i === at ? { ...RESTING, ...card } : RESTING)) });

interface Laid { at: string; of: Carried; elements: LayoutElement[]; cards: LayoutElement[] }
const X = 0, Y = 1, W = 2, H = 3;
const box = (el: LayoutElement): number[] => el.box!;
const light = (el: LayoutElement): number => (el.hidden === true ? NONE : el.opacity ?? WHOLE);
/** The element that stands for `was` in a hand drawn from `from`: at the same place of the tree. */
function sameIn(from: LayoutElement[], to: LayoutElement[], was: LayoutElement): LayoutElement {
  const a = [...each(from)], b = [...each(to)];
  expect(b.length).toBe(a.length);
  return b[a.indexOf(was)]!;
}
/** Where a child of a card stands in the window: its own place and its card's. */
const inWindow = (card: LayoutElement, kid: LayoutElement): number[] => [box(card)[X]! + box(kid)[X]!, box(card)[Y]! + box(kid)[Y]!, box(kid)[W]!, box(kid)[H]!];

/** A composed piece without its strength, nor that of the icon beside its words: what is left must be the piece it was. */
function strengthless(item: object): object {
  const plain: Record<string, unknown> = { ...(item as Record<string, unknown>), alpha: NONE };
  const icon = plain['icon'];
  return icon !== null && typeof icon === 'object' ? { ...plain, icon: { ...icon, alpha: NONE } } : plain;
}

describe('the hand\'s parts on a frame of the Level Up moment, by shares alone', () => {
  let state: State;
  let ui: RunUi;
  let hands: Laid[];
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
    // Every carried file of the hand, as the file has it and as the hand's binder lays it over a live ride.
    hands = carried(HAND).flatMap((of) => {
      const bound = structuredClone(of.file.elements);
      bind(bound, { screen: HAND, state, ui, file: of.file });
      return [{ at: `${of.name} as carried`, of, elements: structuredClone(of.file.elements) }, { at: `${of.name} bound`, of, elements: bound }].map((h) => ({ ...h, cards: handCards(h.elements) }));
    });
  }, G2_READS_FILES_MS);

  it('finds the cards the hand\'s binder lays and the four tools with what stands by each, in every carried file', () => {
    expect(hands.length).toBeGreaterThan(0);
    const overlay = state.run.overlay!;
    expect(overlay.kind).toBe('hand');
    let withHelpers = 0;
    for (const h of hands) {
      expect([h.at, h.cards.length > 0]).toEqual([h.at, true]);
      if (h.at.endsWith('bound') && overlay.kind === 'hand') expect([h.at, h.cards.length <= overlay.cards.length]).toEqual([h.at, true]);
      const tools = handTools(h.elements);
      const pressed = tools.filter((el) => el.kind === 'tool');
      expect([h.at, pressed.length]).toEqual([h.at, new Set(pressed.map((el) => el.name)).size]);
      expect([h.at, pressed.length > 0]).toEqual([h.at, true]);
      // What stands by a tool is its helper line, where the file has one: every such line is found with its tool.
      // (A pick step's caption says a helper's words and is no tool's: it stands as laid.)
      const helpers = [...each(h.elements)].filter((el) => el.hidden !== true && el.text_key?.startsWith(HELPER) === true && pressed.some((tool) => el.name.startsWith(tool.name)));
      expect([h.at, helpers.filter((el) => !tools.includes(el)).length]).toEqual([h.at, 0]);
      // Whatever else is found stands beside a tool and is named by it (a helper's place that says a tool's dimmed reason).
      expect([h.at, tools.filter((el) => !pressed.some((tool) => el === tool || (h.elements.includes(el) === h.elements.includes(tool) && el.name.startsWith(tool.name)))).length]).toEqual([h.at, 0]);
      withHelpers += helpers.length > 0 ? 1 : 0;
      // No tool is a card and no card a tool.
      expect([h.at, tools.filter((el) => h.cards.includes(el)).length]).toEqual([h.at, 0]);
    }
    expect(withHelpers).toBeGreaterThan(0);
  }, G2_READS_FILES_MS);

  it('THE WHOLE: the hand at rest is the very elements it was given, none changed, in every carried file as carried and as bound', () => {
    for (const h of hands) {
      const before = structuredClone(h.elements);
      const drawn = handParts(h.elements, atRest(h.cards.length));
      expect([h.at, drawn === h.elements]).toEqual([h.at, true]);
      expect(h.elements, h.at).toEqual(before);
    }
  }, G2_READS_FILES_MS);

  it('NO FRAME (null or absent: no moment is counted, a still\'s page, a core of a test): the hand is the very elements given', () => {
    for (const h of hands) {
      const before = structuredClone(h.elements);
      expect([h.at, handParts(h.elements, null) === h.elements, handParts(h.elements, undefined) === h.elements]).toEqual([h.at, true, true]);
      expect(h.elements, h.at).toEqual(before);
    }
    expect([laysNew(null), laysNew(undefined)]).toEqual([false, false]);
  }, G2_READS_FILES_MS);

  it('A SHARE OF NONE: with no card and no tool said, no card and no tool is there, nothing of them is drawn and nothing else moves', () => {
    for (const h of hands) {
      const before = structuredClone(h.elements);
      // The whole choice beside the list goes with the cards: nothing is said of its row (the keeper's row O2768; this one line moved on the third screens helper's yes of Dec 10, 2026, 1:17 PM MT, and the loan of the second, whose file this is, 1:20 PM MT).
      const again = handWhole(h.elements);
      const gone = [...h.cards, ...(again === null ? [] : [again.whole]), ...handTools(h.elements)];
      const drawn = handParts(h.elements, { cards: [], tools: NONE, swap: null });
      expect(h.elements, h.at).toEqual(before);
      const there = [...each(drawn)].filter((el) => el.hidden !== true);
      for (const el of gone) expect([h.at, el.name, sameIn(h.elements, drawn, el).hidden]).toEqual([h.at, el.name, true]);
      // What is no card and no tool is the element it was.
      const kept = h.elements.filter((el) => !gone.includes(el));
      for (const el of kept) expect([h.at, el.name, drawn.includes(el)]).toEqual([h.at, el.name, true]);
      expect(there.length).toBeLessThan([...each(h.elements)].length);
      // Composed, no control of a card or of a tool takes a press.
      if (h.at.endsWith('bound')) {
        const rest = composedOf(h.of.file, h.elements).controls.length;
        const left = composedOf(h.of.file, drawn).controls.length;
        expect([h.at, left < rest]).toEqual([h.at, true]);
      }
    }
    // A card said unseen is not there either, and the cards beside it are the elements they were.
    for (const h of hands) {
      for (let at = 0; at < h.cards.length; at++) {
        const drawn = handParts(h.elements, withCard(h.cards.length, at, { light: NONE }));
        h.cards.forEach((card, i) => {
          if (i === at) expect([h.at, i, sameIn(h.elements, drawn, card).hidden]).toEqual([h.at, i, true]);
          else expect([h.at, i, drawn.includes(card)]).toEqual([h.at, i, true]);
        });
      }
    }
  }, G2_READS_FILES_MS);

  it('THE RISE: a card comes up from under its rest to it and never over it, gaining light, its width and height its own; at the whole it is the element given', () => {
    for (const h of hands) {
      const card = h.cards[h.cards.length - 1]!;
      const rest = box(card);
      let was = Number.POSITIVE_INFINITY;
      let lit = NONE;
      let moved = false;
      for (const rise of shares) {
        const drawn = handParts(h.elements, withCard(h.cards.length, h.cards.length - 1, { rise }));
        const now = sameIn(h.elements, drawn, card);
        if (rise === WHOLE) { expect([h.at, now === card]).toEqual([h.at, true]); continue; }
        if (now.hidden === true) { expect([h.at, rise, lit]).toEqual([h.at, rise, NONE]); continue; }
        const b = box(now);
        expect([h.at, rise, b[X], b[W], b[H]]).toEqual([h.at, rise, rest[X], rest[W], rest[H]]);
        expect([h.at, rise, b[Y]! > rest[Y]! && b[Y]! < was]).toEqual([h.at, rise, true]);
        expect([h.at, rise, light(now) > lit && light(now) <= WHOLE]).toEqual([h.at, rise, true]);
        // What stands on the card goes with it: no child's own box moves.
        expect(kids(now).map(box), h.at).toEqual(kids(card).map(box));
        was = b[Y]!; lit = light(now); moved = true;
      }
      expect([h.at, moved]).toEqual([h.at, true]);
      // On its first step the card is not there yet.
      expect([h.at, sameIn(h.elements, handParts(h.elements, withCard(h.cards.length, h.cards.length - 1, { rise: NONE })), card).hidden]).toEqual([h.at, true]);
    }
  }, G2_READS_FILES_MS);

  it('THE FALL: a card goes down from its rest, losing light, its width and height its own, and at the whole it is not there', () => {
    for (const h of hands) {
      const card = h.cards[0]!;
      const rest = box(card);
      let was = rest[Y]!;
      let lit = WHOLE;
      for (const fall of shares) {
        const drawn = handParts(h.elements, withCard(h.cards.length, 0, { fall }));
        const now = sameIn(h.elements, drawn, card);
        if (fall === NONE) { expect([h.at, now === card]).toEqual([h.at, true]); continue; }
        if (fall === WHOLE) { expect([h.at, now.hidden]).toEqual([h.at, true]); continue; }
        const b = box(now);
        expect([h.at, fall, b[X], b[W], b[H]]).toEqual([h.at, fall, rest[X], rest[W], rest[H]]);
        expect([h.at, fall, b[Y]! > was]).toEqual([h.at, fall, true]);
        expect([h.at, fall, light(now) < lit && light(now) > NONE]).toEqual([h.at, fall, true]);
        was = b[Y]!; lit = light(now);
      }
    }
  }, G2_READS_FILES_MS);

  it('THE PULSE: the chosen card grows about its own middle and comes back, whole in light, what stands on it where it stood in the window; no other card moves; steady, it stands grown', () => {
    for (const h of hands) {
      const card = h.cards[0]!;
      const rest = box(card);
      const mid = [rest[X]! + rest[W]! / 2, rest[Y]! + rest[H]! / 2];
      const grown: number[] = [];
      for (const pulse of shares.filter((s) => s < WHOLE)) {
        const drawn = handParts(h.elements, withCard(h.cards.length, 0, { pulse }));
        const now = sameIn(h.elements, drawn, card);
        const b = box(now);
        expect([h.at, pulse, light(now)]).toEqual([h.at, pulse, WHOLE]);
        expect(Math.abs(b[X]! + b[W]! / 2 - mid[X]!), h.at).toBeLessThan(DUST);
        expect(Math.abs(b[Y]! + b[H]! / 2 - mid[Y]!), h.at).toBeLessThan(DUST);
        // As much wider as higher: the frame stands out alike on every side.
        expect(Math.abs((b[W]! - rest[W]!) - (b[H]! - rest[H]!)), h.at).toBeLessThan(DUST);
        expect([h.at, pulse, b[W]! >= rest[W]!]).toEqual([h.at, pulse, true]);
        kids(card).forEach((kid, i) => {
          if (kid.box === undefined) return;
          const [was, is] = [inWindow(card, kid), inWindow(now, kids(now)[i]!)];
          was.forEach((v, j) => expect(Math.abs(v - is[j]!), `${h.at}: ${kid.name}`).toBeLessThan(DUST));
        });
        h.cards.slice(1).forEach((other) => expect([h.at, drawn.includes(other)]).toEqual([h.at, true]));
        grown.push(b[W]! - rest[W]!);
      }
      // It begins at rest, is widest in the middle and is nearly back at its end.
      const most = Math.max(...grown);
      expect([h.at, grown[0], most > DUST, grown.indexOf(most)]).toEqual([h.at, NONE, true, STEPS / 2]);
      expect([h.at, grown[grown.length - 1]! < most / 2]).toEqual([h.at, true]);
      for (let i = 1; i <= STEPS / 2; i++) expect([h.at, i, grown[i]! > grown[i - 1]!]).toEqual([h.at, i, true]);
      // Flashing reduced or off (rule 14: "no pulse; a steady highlight in their place"), said by who calls: it stands grown, the same on every step.
      const steady = shares.filter((s) => s < WHOLE).map((pulse) => box(sameIn(h.elements, handParts(h.elements, withCard(h.cards.length, 0, { pulse }), true), card))[W]! - rest[W]!);
      expect([h.at, new Set(steady.map((g) => Math.round(g / DUST))).size, Math.abs(steady[0]! - most) < DUST]).toEqual([h.at, 1, true]);
    }
  }, G2_READS_FILES_MS);

  it('THE TOOLS\' FADE: every tool and what stands by it has the tools\' light and its own place and size; at the whole they are the elements given, at none not there', () => {
    for (const h of hands) {
      const tools = handTools(h.elements);
      expect([h.at, tools.length > 0]).toEqual([h.at, true]);
      for (const share of shares) {
        const drawn = handParts(h.elements, { ...atRest(h.cards.length), tools: share });
        for (const tool of tools) {
          const now = sameIn(h.elements, drawn, tool);
          if (share === WHOLE) { expect([h.at, now === tool]).toEqual([h.at, true]); continue; }
          if (share === NONE) { expect([h.at, now.hidden]).toEqual([h.at, true]); continue; }
          expect(Math.abs(light(now) - share * (tool.opacity ?? WHOLE)), `${h.at}: ${tool.name}`).toBeLessThan(DUST);
          expect(now.box, h.at).toEqual(tool.box);
          expect(now.children === tool.children, h.at).toBe(true);
        }
        h.cards.forEach((card) => expect([h.at, drawn.includes(card)]).toEqual([h.at, true]));
      }
    }
  }, G2_READS_FILES_MS);

  it('REDUCE MOTION\'S SHARES (every rise whole, no pulse, no fall): the cards fade by their light and do not move', () => {
    for (const h of hands) {
      expect([h.at, h.cards.length > 0]).toEqual([h.at, true]);
      for (const share of shares.filter((s) => s > NONE && s < WHOLE)) {
        const drawn = handParts(h.elements, { cards: h.cards.map(() => ({ ...RESTING, light: share })), tools: share, swap: null });
        for (const card of h.cards) {
          const now = sameIn(h.elements, drawn, card);
          expect(now.box, h.at).toEqual(card.box);
          expect(now.children === card.children, h.at).toBe(true);
          expect(Math.abs(light(now) - share), h.at).toBeLessThan(DUST);
        }
      }
    }
  }, G2_READS_FILES_MS);

  it('A SWAP: through its first half the cards laid go out, from its half on the cards laid are the new ones and come in, none moving; the tools stay; outside a swap nothing of it', () => {
    const h = hands.find((x) => x.at.endsWith('bound'))!;
    expect(laysNew(atRest(h.cards.length))).toBe(false);
    let out = WHOLE + DUST;
    let come = -DUST;
    for (const swap of shares.filter((s) => s < WHOLE)) {
      const said = { ...atRest(h.cards.length), swap };
      expect([swap, laysNew(said)]).toEqual([swap, swap >= HALF]);
      const drawn = handParts(h.elements, said);
      for (const tool of handTools(h.elements)) expect(drawn.includes(tool) || sameIn(h.elements, drawn, tool) === tool).toBe(true);
      const lights = h.cards.map((card) => light(sameIn(h.elements, drawn, card)));
      expect([swap, new Set(lights).size]).toEqual([swap, 1]);
      for (const card of h.cards) { const now = sameIn(h.elements, drawn, card); if (now.hidden !== true) expect(now.box).toEqual(card.box); }
      if (swap < HALF) { expect([swap, lights[0]! < out]).toEqual([swap, true]); out = lights[0]!; } else { expect([swap, lights[0]! > come]).toEqual([swap, true]); come = lights[0]!; }
    }
    expect(handParts(h.elements, { ...atRest(h.cards.length), swap: NONE }) === h.elements).toBe(true);
    // From the half on the cards laid are the new hand's: the shares of the cards before are not theirs, however many were said.
    const drawn = handParts(h.elements, { cards: [{ ...RESTING, fall: HALF }], tools: WHOLE, swap: HALF + HALF / 2 });
    for (const card of h.cards) expect(Math.abs(light(sameIn(h.elements, drawn, card)) - HALF)).toBeLessThan(DUST);
  }, G2_READS_FILES_MS);

  it('COMPOSED, as the page draws it: a card at half its light is drawn at half of every piece\'s strength and nothing else changes; a card in its pulse has its words in the same pixels', () => {
    const bound = hands.filter((h) => h.at.endsWith('bound') && h.of.size === '');
    expect(bound.length).toBeGreaterThan(0);
    for (const h of bound) {
      const rest = composedOf(h.of.file, h.elements).items;
      const faint = composedOf(h.of.file, handParts(h.elements, withCard(h.cards.length, 0, { light: HALF }))).items;
      expect([h.at, faint.length]).toEqual([h.at, rest.length]);
      const dimmed = rest.filter((item, i) => item.alpha !== faint[i]!.alpha);
      expect([h.at, dimmed.length > kids(h.cards[0]!).length / 2]).toEqual([h.at, true]);
      rest.forEach((item, i) => {
        const now = faint[i]!;
        expect(strengthless(now), h.at).toEqual(strengthless(item));
        if (now.alpha !== item.alpha) expect(Math.abs(now.alpha - item.alpha * HALF), h.at).toBeLessThan(DUST);
      });
      const out = composedOf(h.of.file, handParts(h.elements, withCard(h.cards.length, 0, { pulse: HALF }))).items;
      expect([h.at, out.length]).toEqual([h.at, rest.length]);
      const words = rest.map((item, i) => [item, out[i]!] as const).filter(([item]) => item.kind === 'text');
      expect(words.length).toBeGreaterThan(0);
      for (const [was, now] of words) for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(was.rect[side] - now.rect[side]), h.at).toBeLessThan(DUST);
      // And something of the card stands out: a piece is wider than it was.
      expect([h.at, rest.some((item, i) => out[i]!.rect.width > item.rect.width + DUST)]).toEqual([h.at, true]);
    }
  }, G2_READS_FILES_MS);

  it('says a share that is none by its name, changes nothing it is given, and reads no clock, no file of the app and no setting but the sizes of the words', () => {
    const h = hands.find((x) => x.at.endsWith('bound'))!;
    const n = h.cards.length;
    for (const bad of [-HALF, WHOLE + HALF, Number.NaN]) {
      for (const name of ['light', 'rise', 'fall', 'pulse'] as const) expect(() => handParts(h.elements, withCard(n, 0, { [name]: bad })), `${name} ${bad}`).toThrow(name);
      expect(() => handParts(h.elements, { ...atRest(n), tools: bad })).toThrow('tools');
      expect(() => handParts(h.elements, { ...atRest(n), swap: bad })).toThrow('swap');
    }
    const before = structuredClone(h.elements);
    const said: HandShares = { cards: [{ light: HALF, rise: HALF, pulse: null, fall: NONE }, { ...RESTING, pulse: HALF }, { ...RESTING, fall: HALF }], tools: HALF, swap: null };
    const kept = structuredClone(said);
    const first = handParts(h.elements, said);
    expect(h.elements).toEqual(before);
    expect(said).toEqual(kept);
    // The same shares, the same hand: nothing is kept from a call to the next.
    expect(handParts(h.elements, said)).toEqual(first);
    const source = readFileSync(new URL('../../../src/ui/binders/hand-parts.ts', import.meta.url), 'utf8');
    const from = [...source.matchAll(/^import .* from '([^']+)';$/gm)].map((m) => m[1]!);
    expect(from.length).toBeGreaterThan(0);
    // The data is read for ONE thing (the lead's order of Dec 6, 2026, 12:16 PM MT: the drop of the words "by the
    // share words and the settings of addendum 037 ..., read from the data, no number written in your file"):
    // the sizes the words pass through, by their name; no length and no other setting.
    // Beside it: the kit's ring of a thing in focus (styles.json, for the lit slot), the list of the weapons (which
    // side of the strip an item's slot lies on) and the id of a fallback's picture (src/ui/item-art.ts).
    expect(from.filter((path) => !['../bind', '../layouts', '../../data/index', '../../data/ui/styles.json', '../item-art'].includes(path))).toEqual([]);
    const code = source.replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');
    expect(/\b(Date|performance|settingNumber|setting)\b/.test(code)).toBe(false);
    expect([...code.matchAll(/\bsetting[A-Za-z]*\(([^)]*)\)/g)].map((m) => m[1])).toEqual([`'${WORD_SIZES}'`]);
    expect(from.some((path) => path.includes('/app'))).toBe(false);
  }, G2_READS_FILES_MS);

  // THE WHOLE CHOICE BESIDE THE LIST (the keeper's row O2768, Dec 10, 2026; new clauses by the sound's builder on
  // the third screens helper's loan, 1:11 PM MT). research/round7/compose/look/level_up/RULES.md l.74: on the iPad
  // at 150% "the three closed choices stacked at the left ..., the choice in focus whole at the right". Such a
  // file lays the choice in focus a second time, as its last row of cards, under the rim of its row in the list.
  // WHAT IS HELD: (a) it is no card of the count, so the schedule's `cards` stay one for one with the hand's;
  // (b) on a frame it takes exactly what is said of the row whose rim it wears, and is not there where nothing
  // is said of that row; (c) where no choice is laid twice the cards are every row of cards shown.
  // The whole choice is found here by the FILE alone (the row that says again the name of a row before it), not by
  // the reader under test.
  /** A row of cards, as a hand's file lays one (src/ui/binders/level_up.ts, `isCard`). */
  const isRow = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
  const rowsOf = (elements: LayoutElement[]): LayoutElement[] => [...each(elements)].filter(isRow);
  /** The places among a file's rows of the choices it lays a second time: the same name as a row before it. */
  const again = (of: Carried): number[] => rowsOf(of.file.elements).map((row, i, rows) => (rows.findIndex((other) => other.name === row.name) < i ? i : -WHOLE)).filter((i) => i >= NONE);
  interface Twice { at: string; elements: LayoutElement[]; whole: LayoutElement; row: LayoutElement; list: LayoutElement[] }
  /**
   * Every hand that shows a whole choice beside its list: each file that lays one choice twice, as carried; as
   * carried with the rim moved to each row of the list in turn (the focus moves; the file lays it on one row);
   * and bound to the dealt hand with the whole choice shown as the hand's own read shows it (./hand-detail.ts,
   * `handPane`; laid with nothing, its laying is not this file's), where the list has a row for each card dealt.
   */
  function twice(): Twice[] {
    const overlay = state.run.overlay!;
    const dealt = overlay.kind === 'hand' ? overlay.cards : [];
    return carried(HAND).filter((of) => again(of).length === WHOLE).flatMap((of) => {
      const place = again(of)[NONE]!;
      const found = (at: string, elements: LayoutElement[]): Twice[] => {
        const rows = rowsOf(elements);
        const whole = rows[place]!;
        const list = rows.filter((row) => row !== whole && row.hidden !== true);
        const row = list.find((other) => whole.state !== undefined && other.state === whole.state);
        return whole.hidden === true || row === undefined ? [] : [{ at, elements, whole, row, list }];
      };
      const bound = structuredClone(of.file.elements);
      bind(bound, { screen: HAND, state, ui, file: of.file });
      const fits = rowsOf(of.file.elements).length - again(of).length >= dealt.length;
      if (fits) handPane(bound, dealt, () => undefined);
      const rimOn = rowsOf(of.file.elements).filter((_, i) => i !== place).flatMap((_, at) => {
        const elements = structuredClone(of.file.elements);
        const rows = rowsOf(elements);
        const rim = rows[place]!.state;
        if (rim === undefined) return [];
        rows.filter((_, i) => i !== place).forEach((row, i) => { if (i === at) row.state = rim; else if (row.state === rim) delete row.state; });
        return found(`${of.name} as carried, the rim on row ${at}`, elements);
      });
      return [...found(`${of.name} as carried`, structuredClone(of.file.elements)), ...rimOn, ...(fits ? found(`${of.name} bound, the whole choice shown`, bound) : [])];
    });
  }

  it('O2768 (a): the whole choice a file lays a second time beside its list is no card of the count; the cards are the rows of the list, one for one with the hand\'s', () => {
    const wholes = twice();
    expect(wholes.some((w) => w.at.endsWith('as carried'))).toBe(true);
    expect(wholes.some((w) => w.at.endsWith('shown'))).toBe(true);
    // RED CONTROL: the walk tells the row. Some whole choice wears the rim of a row that is not the list's first.
    expect(wholes.some((w) => w.list.indexOf(w.row) > NONE)).toBe(true);
    const overlay = state.run.overlay!;
    for (const w of wholes) {
      const cards = handCards(w.elements);
      expect([w.at, cards.includes(w.whole), cards]).toEqual([w.at, false, w.list]);
      // The reader of the two: the whole choice, and the row of the list whose rim it wears.
      const read = handWhole(w.elements);
      expect([w.at, read?.whole === w.whole, read?.row === w.row]).toEqual([w.at, true, true]);
      if (w.at.endsWith('shown') && overlay.kind === 'hand') expect([w.at, cards.length]).toEqual([w.at, overlay.cards.length]);
    }
  }, G2_READS_FILES_MS);

  it('O2768 (b): with every card of the hand said whole the whole choice is there, the very elements given; on a frame it takes exactly what is said of the row whose rim it wears, light and place, under a swap too; said of another row it is the element it was; nothing said of its row, it is not there', () => {
    const wholes = twice();
    expect(wholes.length).toBeGreaterThan(NONE);
    /** How far a made element stands from the one it was made of: down, in shares of that one's height (a rise, a fall); out, in shares of its lesser side (a pulse). */
    const moved = (was: LayoutElement, now: LayoutElement, out: boolean): number => (out ? (box(now)[X]! - box(was)[X]!) / Math.min(box(was)[W]!, box(was)[H]!) : (box(now)[Y]! - box(was)[Y]!) / box(was)[H]!);
    const alike = (h: Twice, drawn: LayoutElement[], what: string, out = false): void => {
      const [row, whole] = [sameIn(h.elements, drawn, h.row), sameIn(h.elements, drawn, h.whole)];
      const where = `${h.at} ${what}`;
      expect([where, whole.hidden === true]).toEqual([where, row.hidden === true]);
      expect(Math.abs(light(whole) * light(h.row) - light(row) * light(h.whole)), where).toBeLessThan(DUST);
      if (row.hidden === true) return;
      expect(Math.abs(moved(h.row, row, out) - moved(h.whole, whole, out)), where).toBeLessThan(DUST);
    };
    let stirred = NONE;
    for (const h of wholes) {
      const n = h.list.length;
      const at = h.list.indexOf(h.row);
      // The moment's own frames say the hand's cards, as many as the hand holds: at rest the whole choice is there.
      const before = structuredClone(h.elements);
      expect([h.at, handParts(h.elements, atRest(n)) === h.elements]).toEqual([h.at, true]);
      expect(h.elements, h.at).toEqual(before);
      for (const share of shares) {
        for (const name of ['light', 'rise', 'fall', 'pulse'] as const) {
          const drawn = handParts(h.elements, withCard(n, at, { [name]: share }));
          alike(h, drawn, `${name} ${share}`, name === 'pulse');
          if (!drawn.includes(h.whole)) stirred += WHOLE;
        }
        alike(h, handParts(h.elements, { ...atRest(n), swap: share }), `swap ${share}`);
      }
      // Said of another row alone, the whole choice is the very element it was.
      h.list.forEach((other, i) => { if (other !== h.row) expect([h.at, i, handParts(h.elements, withCard(n, i, { light: HALF })).includes(h.whole)]).toEqual([h.at, i, true]); });
      // PICK H5: nothing said of its row (the shares end before it), it is not there, as its row is not.
      const short = handParts(h.elements, { ...atRest(n), cards: atRest(at).cards });
      expect([h.at, sameIn(h.elements, short, h.row).hidden, sameIn(h.elements, short, h.whole).hidden]).toEqual([h.at, true, true]);
      expect(h.elements, h.at).toEqual(before);
    }
    // RED CONTROL: the walk tells. Some share said of its row made the whole choice anew.
    expect(stirred).toBeGreaterThan(NONE);
  }, G2_READS_FILES_MS);

  it('O2768 (c): where a file lays no choice twice, the hand\'s cards are every row of cards it shows, as carried and as bound', () => {
    const plain = hands.filter((h) => again(h.of).length === NONE);
    expect(plain.length).toBeGreaterThan(NONE);
    for (const h of plain) expect([h.at, handWhole(h.elements), handCards(h.elements)]).toEqual([h.at, null, rowsOf(h.elements).filter((row) => row.hidden !== true)]);
    // And where the last row wears a rim no row before it wears, it is a card as every other: no whole choice is read by its place alone.
    const lone = twice().filter((w) => w.at.endsWith('as carried')).map((w) => {
      const elements = structuredClone(w.elements);
      const rows = rowsOf(elements);
      const whole = rows[rows.length - WHOLE]!;
      for (const row of rows) if (row !== whole && row.state === whole.state) delete row.state;
      return { at: w.at, elements };
    });
    expect(lone.length).toBeGreaterThan(NONE);
    for (const h of lone) expect([h.at, handWhole(h.elements), handCards(h.elements)]).toEqual([h.at, null, rowsOf(h.elements).filter((row) => row.hidden !== true)]);
  }, G2_READS_FILES_MS);
});
