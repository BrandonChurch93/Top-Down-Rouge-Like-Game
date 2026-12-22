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
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import type { HandCard, State } from '../../src/sim/contract/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { bound } from '../../src/ui/bound';
import type { Item } from '../../src/ui/compose';
import type { LayoutElement } from '../../src/ui/layouts';
import type { RunUi } from '../../src/ui/flow';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { foot, middle, partOf, type Rect } from './hand-head';
import { WINDOW_NAMES, composed, layoutFile, makeCore, toHand } from './helpers';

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
        expect(tags.map((t) => t.text_key)).toEqual(want[i]);
        // No word of the sample's stays on a tag.
        for (const tag of tags) expect(tag.text).toBeUndefined();
        // The tags stand side by side, none on another.
        tags.forEach((tag, at) => { const next = tags[at + 1]; if (next !== undefined) expect(right(tag)).toBeLessThanOrEqual(next.box![X]! + HAIR); });
        // The row's middle is the middle of the row the file draws over that card.
        const sample = tagsOf(samples[i]!);
        const middle = (row: LayoutElement[]): number => (row[0]!.box![X]! + right(row[row.length - 1]!)) / 2;
        expect(middle(tags)).toBeCloseTo(middle(sample));
      });
    });
  }

  it('a fallback card carries its own one tag', () => {
    setHand(state, [fallbackCard('heal'), fallbackCard('gold')]);
    for (const family of FAMILIES) {
      const cards = cardsOf(bound('level_up', layoutFile('level_up', FALLBACK_MOMENT, family), state, ui, true).elements);
      for (const card of cards.filter((c) => c.hidden !== true)) expect(tagsOf(card).map((t) => t.text_key)).toEqual(['run.card.fallback_badge']);
    }
  });
});

describe('the ring of the focus and the tags of a card', () => {
  const names = ['reroll', 'hold', 'banish', 'skip'] as const;
  const inside = ({ rect }: Item, box: Rect): boolean => {
    const x = middle(rect), y = rect.y + rect.height / 2;
    return x > box.x && x < box.x + box.width && y > box.y && y < foot(box);
  };
  // Only after locating a visible part by its centre (strict overlap). The composer counts
  // a full device pixel outside drawn, not the hit box or the ring's own offset.
  const crosses = (r: Rect, box: Rect): boolean =>
    Math.max(box.x - r.x, box.y - r.y, r.x + r.width - (box.x + box.width), foot(r) - foot(box)) >= 1;

  // The windows of the showcase: the rows that hold a size (the file also holds a note).
  const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
  for (const window of WINDOW_NAMES.filter((name) => typeof sized[name] === 'object')) {
    it(`${window}: the ring goes under card tags and exactly the tool badges that cross their control`, () => {
      const core = makeCore(window);
      toHand(core);
      const { controls, items } = composed(core);
      const cards = controls.filter((c) => c.id.startsWith('card:'));
      expect(cards.length).toBeGreaterThan(0);
      const overlay = core.state()!.run.overlay;
      if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
      cards.forEach((control, i) => {
        const card = overlay.cards[i]!;
        const fallback = card.kind === 'heal' || card.kind === 'gold';
        const texts = control.over.flatMap((part) => (part.kind === 'text' ? [part.text] : []));
        expect(texts).toContain(words(fallback ? 'run.card.fallback_badge' : `run.card.badge_${card.kind}`));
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
      expect(tools.map(t => t.id)).toEqual(names.map(name => `run.card.tool_${name}`));
      const visible = items.filter(i => i.alpha > 0 && i.rect.width > 0 && i.rect.height > 0);
      const charges = core.state()!.charges;
      // Exact rules C5; GAME-PLAN-text.md:162 supplies the no-break space and the unit.
      const xp = Math.max(SKIP_FLOOR_XP, Math.floor(overlay.cost * settingNumber('skip_xp_share')));
      const payout = words('run.card.tool_skip_xp', { xp });
      for (const [i, name] of names.entries()) {
        const { id, drawn, over } = tools[i]!;
        const here = visible.filter(item => inside(item, drawn));
        const badges = here.filter(item => partOf(item)?.startsWith('badge.count'));
        // This first-hand fixture still uses the carried sideways rail, not G2's generated
        // successor (057:4). Check its live labels too: empty over must not mean missing tools.
        if (window === 'phoneSideways') {
          expect(badges, id).toEqual([]);
          const labels = here.filter(item => item.kind === 'text');
          expect(labels.map(label => label.text), id).toEqual(name === 'skip'
            ? [words(id), payout] : [words(id, { charges: charges[name] })]);
          for (const label of labels) expect(crosses(label.rect, drawn), id).toBe(false);
          expect(over, id).toEqual([]);
          continue;
        }

        // 037:5, 038:3 and lay-hand.inputs.json: the three counts sit on the upper
        // right rim. Only the computer's smaller rim lets them cross. Skip spans a
        // whole tool pitch on all three rows. Find both parts without consulting over.
        expect(badges.map(partOf), id).toEqual([name === 'skip' ? 'badge.count.wide' : 'badge.count']);
        const plate = badges[0]!;
        expect(plate.kind, id).toBe('rect');
        expect(plate.rect.y, id).toBeCloseTo(drawn.y);
        const values = visible.filter(item => item.kind === 'text' && inside(item, plate.rect));
        expect(values, id).toHaveLength(1);
        const value = values[0]!;
        expect(value, id).toMatchObject({ kind: 'text', text: name === 'skip' ? payout : String(charges[name]) });
        expect(items.indexOf(plate), id).toBeLessThan(items.indexOf(value));
        const outside = window === 'wide' || name === 'skip';
        const pair = [plate, value];
        for (const part of pair) {
          expect(inside(part, drawn), id).toBe(true);
          expect(crosses(part.rect, drawn), id).toBe(outside);
          const r = part.rect;
          expect(r.x + r.width - (drawn.x + drawn.width) >= 1, id).toBe(outside);
          expect(drawn.x - r.x >= 1, id).toBe(name === 'skip');
        }
        // Painter.show lays these same items again, backing first, after the ring.
        const expected = outside ? pair : [];
        expect(over, id).toHaveLength(expected.length);
        expected.forEach((part, at) => expect(over[at], id).toBe(part));
      }
    });
  }
});
