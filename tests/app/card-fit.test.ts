// A card of a live hand holds what it shows: no line, rule or picture of it ends under its lower edge, its
// lines stand one under the other, its foot's words stand right of the foot's pictures, and its tags are the
// card's own, each once (game-plan/SCREENS-run.md l.405-406, l.1321-1325; the review's stills of the hand:
// "Evolves Longbow or Rune Stones" ran over the card's lower edge). Every item, rank and place is read from
// the data and the carried files; nothing here is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { rankCards, relics, settingNumber, weapons } from '../../src/data/index';
import { fallbackCard } from '../../src/sim/cards/hand';
import type { HandCard, State } from '../../src/sim/contract/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { bound } from '../../src/ui/bound';
import { isFace } from '../../src/ui/hand-face';
import type { LayoutElement } from '../../src/ui/layouts';
import type { RunUi } from '../../src/ui/flow';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { WINDOW_NAMES, composed, layoutFile, makeCore, servedLaid, toHand } from './helpers';

/** The moments a live hand is shown at (src/ui/flow.ts), and what kind of hand each takes. */
const ITEM_MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up'];
const HELD_MOMENT = 'hand_held_card';
const FALLBACK_MOMENT = 'hand_fallback_only';
/** The rounding of the sums of a layout's boxes, in its units. */
const HAIR = 1 / 100;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
const end = (el: LayoutElement): number => el.box![Y]! + el.box![HEIGHT]!;
const right = (el: LayoutElement): number => el.box![X]! + el.box![WIDTH]!;

function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  // A whole choice laid a second time, beside its list, is no card of the hand: the hand names it as a pane (src/ui/binders/hand-detail.ts, `PANE`; the keeper's row O2768).
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}

/** An open hand of a first ride, and its state. */
function openHand(): { state: State; ui: RunUi; base: HandCard } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui(), base: overlay.cards[0]! };
}

function setHand(state: State, cards: HandCard[]): void {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  overlay.cards = cards;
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

/** What is wrong with a bound card, in words; empty when it holds. */
function faults(card: LayoutElement, where: string): string[] {
  const out: string[] = [];
  const height = card.box![HEIGHT]!;
  const parts = kidsOf(card).filter(shown);
  for (const part of parts) if (end(part) > height + HAIR) out.push(`${where}: "${part.name}" ends ${(end(part) - height).toFixed(1)} under the card`);
  const lines = parts.filter((k) => / line \d+$/.test(k.name)).sort((a, b) => a.box![Y]! - b.box![Y]!);
  lines.forEach((line, i) => { const next = lines[i + 1]; if (next !== undefined && end(line) > next.box![Y]! + HAIR) out.push(`${where}: "${line.name}" stands on "${next.name}"`); });
  for (const foot of parts.filter((k) => / foot \d+$/.test(k.name))) {
    const pictures = parts.filter((k) => k.name.startsWith(`${foot.name} picture `));
    for (const picture of pictures) if (right(picture) > foot.box![X]! + HAIR) out.push(`${where}: the words of "${foot.name}" start on "${picture.name}"`);
    const rule = parts.find((k) => / foot rule$/.test(k.name));
    const under = rule !== undefined && lines[0] !== undefined && right(rule) > lines[0].box![X]! && rule.box![X]! <= right(lines[0]);
    if (under && rule !== undefined) {
      for (const line of lines) if (end(line) > rule.box![Y]! + HAIR) out.push(`${where}: "${line.name}" ends under the foot rule`);
      for (const low of [foot, ...pictures]) if (low.box![Y]! < rule.box![Y]! - HAIR) out.push(`${where}: "${low.name}" starts over the foot rule`);
    }
  }
  return out;
}

describe('a card of a live hand holds what it shows', () => {
  const { state, ui, base } = openHand();
  const every = everyCard(base);
  const heal = fallbackCard('heal');
  const gold = fallbackCard('gold');

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: every weapon and relic at every rank, in every place of every moment`, () => {
      expect(every.length).toBeGreaterThan(relics.order.length);
      const found: string[] = [];
      let seen = 0;
      const check = (moment: string, hand: HandCard[]): void => {
        setHand(state, hand);
        const cards = cardsOf(bound('level_up', layoutFile('level_up', moment, family, scale), state, ui, true).elements);
        expect(cards.length).toBeGreaterThanOrEqual(hand.length);
        cards.forEach((card, i) => {
          if (hand[i] === undefined) { expect(card.hidden).toBe(true); return; }
          seen += 1;
          found.push(...faults(card, `${moment} place ${i + 1} ${hand[i]!.item ?? hand[i]!.kind} rank ${hand[i]!.rank}`));
        });
      };
      for (const c of every) {
        for (const moment of ITEM_MOMENTS) check(moment, [c, c, c]);
        check(ITEM_MOMENTS[0]!, [c, heal, gold]);
        check(HELD_MOMENT, [{ ...c, held: true }, c, { ...c, held: true }]);
      }
      check(FALLBACK_MOMENT, [heal, gold]);
      expect(seen).toBeGreaterThan(every.length);
      expect(found).toEqual([]);
    });
  }
});

describe('the tags over a card of a live hand', () => {
  const { state, ui, base } = openHand();
  const tagsOf = (card: LayoutElement): LayoutElement[] => kidsOf(card).filter((k) => k.name.startsWith('badge ') && shown(k)).sort((a, b) => a.box![X]! - b.box![X]!);
  // A CARD A SCRIPT HAS LAID (src/ui/laid/level_up/, the phone held on its side; the lead's cm260 of Dec 13, 2026):
  // kit/addenda/037-level-up-is-a-moment.md l.130, rule 4: "Its tags on the top edge, only those that matter:
  // `Found`, `Evolve Ready`, `Mutation`, `Held`, `New` [...] Its kind in one word." So there what the card is
  // stands ONCE on the face, as its kind's word, and is no tag; the tags that matter follow the same order.
  // (Turned under the lead's pr238: before, the kind was asked as the first tag of every card of every file.)
  const kindOf = (card: LayoutElement): LayoutElement[] => kidsOf(card).filter((k) => / kind word$/.test(k.name) && shown(k));
  const item = everyCard(base).find((c) => c.kind === 'relic')!;
  const carried: HandCard = { ...item, rank: settingNumber('rank_cap'), isNew: false };
  const hand: HandCard[] = [{ ...item, held: true }, carried, { ...carried, held: true }];
  const want = [
    // A new item held: `Held` stands in the place of `New` (game-plan/GAME-PLAN-text.md l.145).
    [`run.card.badge_${item.kind}`, 'run.card.badge_held'],
    [`run.card.badge_${item.kind}`],
    [`run.card.badge_${item.kind}`, 'run.card.badge_held'],
  ];

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: what the card is, then Held where it holds (never New beside it), each once, one centred row`, () => {
      setHand(state, hand);
      const file = layoutFile('level_up', HELD_MOMENT, family, scale);
      const cards = cardsOf(bound('level_up', file, state, ui, true).elements);
      const samples = cardsOf(file.elements);
      hand.forEach((_, i) => {
        const tags = tagsOf(cards[i]!);
        const laid = isFace(samples[i]!);
        if (laid) {
          const [what, ...matter] = want[i]!;
          expect(kindOf(cards[i]!).map((k) => k.text_key)).toEqual([what]);
          // No word of the sample's stays on the kind's word either: it is said by its key alone.
          for (const kind of kindOf(cards[i]!)) expect(kind.text).toBeUndefined();
          expect(tags.map((t) => t.text_key)).toEqual(matter);
        } else expect(tags.map((t) => t.text_key)).toEqual(want[i]);
        // No word of the sample's stays on a tag.
        for (const tag of tags) expect(tag.text).toBeUndefined();
        // The tags stand side by side, none on another.
        tags.forEach((tag, at) => { const next = tags[at + 1]; if (next !== undefined) expect(right(tag)).toBeLessThanOrEqual(next.box![X]! + HAIR); });
        // The row's middle is the middle of the row the file draws over that card. A laid card's row, which may
        // hold no tag of the sample's, stands about the card's own middle, as the script lays a row of tags
        // (src/ui/lay-hand.mjs l.309 to l.312: "The tags on the top edge, in one row, centred on the card") and
        // as the binder lays the card's own (src/ui/hand-face.ts `layTags`: "the row's middle on the card's"),
        // each box to the script's grain of a tenth of a point.
        const sample = tagsOf(samples[i]!);
        const middle = (row: LayoutElement[]): number => (row[0]!.box![X]! + right(row[row.length - 1]!)) / 2;
        if (!laid) expect(middle(tags)).toBeCloseTo(middle(sample));
        else if (tags.length > 0) expect(middle(tags)).toBeCloseTo(cards[i]!.box![WIDTH]! / 2, 0);
      });
    });
  }

  it('a fallback card carries its own one tag', () => {
    setHand(state, [fallbackCard('heal'), fallbackCard('gold')]);
    for (const family of FAMILIES) {
      const cards = cardsOf(bound('level_up', layoutFile('level_up', FALLBACK_MOMENT, family), state, ui, true).elements);
      for (const card of cards.filter((c) => c.hidden !== true)) {
        // A laid card: its one word stands on the face as its kind's, and it bears no tag (037 l.130, as above).
        if (isFace(card)) { expect(kindOf(card).map((k) => [k.text_key, k.text])).toEqual([['run.card.fallback_badge', undefined]]); expect(tagsOf(card)).toEqual([]); }
        else expect(tagsOf(card).map((t) => t.text_key)).toEqual(['run.card.fallback_badge']);
      }
    }
  });
});

describe('the ring of the focus and the tags of a card', () => {
  // The windows of the showcase: the rows that hold a size (the file also holds a note).
  const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
  for (const window of WINDOW_NAMES.filter((name) => typeof sized[name] === 'object')) {
    it(`${window}: a card's tags are told as standing over its edge, a button has none`, () => {
      const core = makeCore(window);
      toHand(core);
      const { controls, items } = composed(core);
      // A hand a script has laid (the phone held on its side): the kind's word stands on the face, inside the
      // card, and is no tag over its edge (037 l.130, as above); the tags that matter stand over the edge.
      const laid = servedLaid(core);
      const cards = controls.filter((c) => c.id.startsWith('card:'));
      expect(cards.length).toBeGreaterThan(0);
      const overlay = core.state()!.run.overlay;
      if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
      cards.forEach((control, i) => {
        const card = overlay.cards[i]!;
        const fallback = card.kind === 'heal' || card.kind === 'gold';
        const texts = control.over.flatMap((part) => (part.kind === 'text' ? [part.text] : []));
        const what = words(fallback ? 'run.card.fallback_badge' : `run.card.badge_${card.kind}`);
        if (laid) {
          const face = control.drawn;
          expect(texts).not.toContain(what);
          expect(items.filter((it) => it.kind === 'text' && it.text === what && it.rect.x >= face.x && it.rect.y >= face.y && it.rect.x + it.rect.width <= face.x + face.width && it.rect.y + it.rect.height <= face.y + face.height).length).toBe(1);
        } else expect(texts).toContain(what);
        if (card.isNew && !fallback) expect(texts).toContain(words('run.card.badge_new'));
        // Each word of a tag has its pill under it, and every part told crosses the card's edge.
        expect(control.over.filter((part) => part.kind !== 'text').length).toBeGreaterThanOrEqual(texts.length);
        const box = control.drawn;
        for (const part of control.over) {
          const r = part.rect;
          expect(r.x < box.x || r.y < box.y || r.x + r.width > box.x + box.width || r.y + r.height > box.y + box.height).toBe(true);
        }
      });
      const tools = controls.filter((c) => c.id.startsWith('run.card.tool_'));
      expect(tools.length).toBeGreaterThan(0);
      for (const tool of tools) expect(tool.over).toEqual([]);
    });
  }
});
