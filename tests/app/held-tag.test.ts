// ON A HELD CARD `Held` STANDS IN THE PLACE OF `New`, ALWAYS (game-plan/GAME-PLAN-text.md l.145, the row of
// `run.card.badge_held`: "The card picked by Hold in this hand, and the card kept by Hold from the last hand. On a
// held card `Held` stands in the place of `New` (`run.card.badge_new`), always; the rank line still reads `New`
// (`run.card.rank_new`), and a card never wears more than three tags"; the lead's ruling of Dec 5, 2026,
// 12:46 PM MT: "a held card wears Held and NOT the tag New; as built is a fault against the plan").
//
// Two held cards are met: the card picked by Hold in this hand, through the app's own controls; and the card kept
// from the last hand, as the rules make it (`itemCard` with its held word). What else a card tells is asked of the
// rules' door on the same state (`cardTold`). No item, rank, word or place is typed here.
//
// TWO CLAUSES TURNED (the apps builder, Dec 13, 2026; the door of the laid hand). BEFORE: the kind was read among
// the card's tags (the pieces named `badge ...`) and `New` on the card's own rank line (` rank words`). That
// asked of a face a script has laid what no rule says: kit/addenda/037-level-up-is-a-moment.md l.130, rule 4,
// gives the face "Its tags on the top edge, only those that matter ... (`Held` in the place of `New` ...). Its
// kind in one word", five pips for the rank, and has "`New` or `Rank {from} to {to}`" stand "on demand and
// nowhere else", on demand being "the sheet over the card, wherever a finger rests on a card". NOW: a carried
// card is asked as before; of a laid face the kind is read where it stands, its one word (` kind word`), first
// of what the card wears, and the rank's words are read on the sheet over the card. Both are asked ALL they
// were: the same keys in the same order, never New beside Held, and the rank line still reads `New`.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { settingNumber, weapons } from '../../src/data/index';
import { itemCard } from '../../src/sim/cards/hand';
import { cardTold } from '../../src/sim/cards/told';
import type { HandCard, Slot, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { FOUND, MOST_TAGS, tagsOf } from '../../src/ui/binders/level_up';
import { bound } from '../../src/ui/bound';
import { isFace } from '../../src/ui/hand-face';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { layoutFile, makeCore, toHand } from './helpers';

/** The keys of the text (game-plan/GAME-PLAN-text.md l.141 to l.151, l.137). */
const NEW = 'run.card.badge_new';
const HELD = 'run.card.badge_held';
const MUTATION = 'run.card.badge_mutation';
const READY = 'run.card.badge_evolve_ready';
const RANK_NEW = 'run.card.rank_new';
/** The moment a hand with a held card is shown at, and the moment of a plain hand (src/ui/flow.ts). */
const HELD_MOMENT = 'hand_held_card';
const PLAIN_MOMENT = 'hand_standard';
const X = 0;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;

function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ')) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}
/** The keys of a card's shown tags, left to right. */
/** What a card wears, in its order: the kind (a laid face's one word; a carried card's is the first of its tags), then its tags from the left. */
const tagKeys = (card: LayoutElement): (string | undefined)[] => [
  ...kidsOf(card).filter((k) => / kind word$/.test(k.name) && shown(k)).map((k) => k.text_key),
  ...kidsOf(card).filter((k) => k.name.startsWith('badge ') && shown(k)).sort((a, b) => a.box![X]! - b.box![X]!).map((k) => k.text_key),
];
/** The key of the words under a card's name. */
const rankKey = (card: LayoutElement): string | undefined => kidsOf(card).find((k) => / rank words$/.test(k.name) && shown(k))?.text_key;
/** Every piece under these, itself and its children. */
function allOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}
/** The rank's words of the card of a place, where the card says them: its own rank line, or, of a laid face, the sheet over it (on demand). */
function rankSaid(file: LayoutFile, state: State, ui: RunUi, place: number): string | undefined {
  const card = cardsOf(bound('level_up', file, state, ui, true).elements)[place]!;
  if (!isFace(card)) return rankKey(card);
  const over = bound('level_up', file, state, { ...ui, handDetail: { card: place } } as RunUi, true).elements;
  return allOf(over).find((k) => / rank$/.test(k.name) && shown(k) && k.text_key !== undefined)?.text_key;
}

function handOf(state: State): HandCard[] {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return overlay.cards;
}
function setHand(state: State, cards: HandCard[]): void {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  overlay.cards = cards;
}

/**
 * What a held card wears: what it is, `Mutation` and `Evolve Ready` as the door tells, `Held`; never `New`. Where
 * that is more than the binder's count, `Mutation` yields (the mount's line at the card's foot says it).
 */
function wornHeld(state: State, c: HandCard): string[] {
  const told = cardTold(state, c);
  const keys = [`run.card.badge_${c.kind}`, ...(told.mount === null ? [] : [MUTATION]), ...(told.ready ? [READY] : []), HELD];
  if (keys.length > MOST_TAGS) keys.splice(keys.indexOf(MUTATION), 1);
  return keys;
}

describe('the card picked by Hold in this hand', () => {
  it('wears Held in the place of New, and its rank line still reads New', () => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const ui: RunUi = core.ui();
    // A Hold to spend, where the ride began with none: one charge is a count of the made state, not a value of the game.
    state.charges.hold = Math.max(state.charges.hold, [HELD].length);
    // The hand: new weapons as the rules make their cards, as many as the hand shows; among them one whose pick the
    // door tells nothing more of (no stage of the mount, not Evolve Ready), so that New has room beside Held.
    const own = state.build.weapons.map((w) => w.item);
    const fresh = Object.keys(weapons).filter((id) => !own.includes(id)).map((id) => itemCard(state, id, false, false));
    const bare = fresh.find((c) => cardTold(state, c).mount === null && !cardTold(state, c).ready);
    expect(bare, 'a new weapon the door tells nothing more of').toBeDefined();
    const shownCards = handOf(state).length;
    setHand(state, [bare!, ...fresh.filter((c) => c !== bare)].slice(0, shownCards));
    const place = 0;
    const before = cardsOf(bound('level_up', layoutFile('level_up', PLAIN_MOMENT, FAMILIES[0]!), state, ui, true).elements)[place]!;
    // Not held yet: the card of a new item wears New.
    expect(tagKeys(before)).toContain(NEW);
    expect(core.act('run.card.tool_hold')).toBe('screen');
    expect(core.act(`card:${place}`)).toBe('input');
    core.step();
    expect(core.screen()).toEqual({ id: 'level_up', moment: HELD_MOMENT });
    const c = handOf(core.state()!)[place]!;
    expect(c.held, 'the rules hold the card').toBe(true);
    expect(c.isNew).toBe(true);
    for (const family of FAMILIES) for (const scale of textScales()) {
      const file = layoutFile('level_up', HELD_MOMENT, family, scale);
      const card = cardsOf(bound('level_up', file, core.state()!, core.ui(), true).elements)[place]!;
      const where = `${family} at ${scale}`;
      expect(tagKeys(card), where).toEqual(wornHeld(core.state()!, c));
      expect(tagKeys(card), where).not.toContain(NEW);
      expect(rankSaid(file, core.state()!, core.ui(), place), where).toBe(RANK_NEW);
    }
  });
});

describe('the card kept by Hold from the last hand', () => {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const ui: RunUi = core.ui();
  const began = structuredClone(state.build);
  const OWN = began.weapons[0]!.item;
  const FIRST = began.weapons[0]!.rank;
  const CAP = settingNumber('rank_cap');
  const RELIC = factsOf(OWN)!.relic;
  const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
  const carry = (carried: Slot[], relics: Slot[] = []): void => { Object.assign(state.build, structuredClone(began), { weapons: structuredClone(carried), relics: structuredClone(relics) }); };
  /** The builds a kept card is met over, and the kept cards of each, as the rules make them. */
  const scenes: { what: string; weapons: Slot[]; relics: Slot[]; items: () => string[] }[] = [
    { what: 'new weapons', weapons: [slot(OWN, FIRST)], relics: [], items: () => Object.keys(weapons).filter((id) => id !== OWN) },
    { what: 'the relic of a weapon at its last rank (New, Evolve Ready and Held would be four)', weapons: [slot(OWN, CAP)], relics: [], items: () => [RELIC] },
    { what: 'the carried weapon at the rank before its last, its relic carried', weapons: [slot(OWN, CAP - FIRST)], relics: [slot(RELIC, FIRST)], items: () => [OWN] },
  ];

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: the kind, Held, and Mutation or Evolve Ready where the door tells; never New beside Held; the rank line of a new item still reads New`, () => {
      const found: string[] = [];
      const seen = { cards: 0, fresh: 0, ready: 0, mutation: 0 };
      const file = layoutFile('level_up', HELD_MOMENT, family, scale);
      const places = cardsOf(file.elements).length;
      for (const scene of scenes) {
        carry(scene.weapons, scene.relics);
        for (const item of scene.items()) {
          const kept = itemCard(state, item, true, false);
          const plain = itemCard(state, item, false, false);
          // The kept card in the first place, the same item not held beside it.
          setHand(state, Array.from({ length: places }, (_, i) => (i === 0 ? kept : plain)));
          const cards = cardsOf(bound('level_up', file, state, ui, true).elements);
          const where = `${scene.what}, ${item}`;
          const keys = tagKeys(cards[0]!);
          seen.cards += 1;
          if (kept.isNew) seen.fresh += 1;
          if (keys.includes(READY)) seen.ready += 1;
          if (keys.includes(MUTATION)) seen.mutation += 1;
          if (keys.includes(NEW)) found.push(`${where}: New beside Held (${keys.join(', ')})`);
          if (JSON.stringify(keys) !== JSON.stringify(wornHeld(state, kept))) found.push(`${where}: wears ${keys.join(', ')}; the plan's are ${wornHeld(state, kept).join(', ')}`);
          if (kept.isNew && rankSaid(file, state, ui, [].length) !== RANK_NEW) found.push(`${where}: the rank line reads ${rankSaid(file, state, ui, [].length)}`);
          // The same item not held wears New where it is new: Held alone takes New's place.
          for (const card of cards.slice(1).filter(shown)) if (tagKeys(card).includes(NEW) !== plain.isNew) found.push(`${where}: not held, New ${tagKeys(card).includes(NEW) ? 'shown' : 'not shown'} on an item ${plain.isNew ? 'new' : 'carried'}`);
        }
      }
      carry(began.weapons, began.relics);
      expect(found).toEqual([]);
      // The scenes met what they are for: a new kept card, one the door calls Evolve Ready.
      expect(seen.fresh).toBeGreaterThan(0);
      expect(seen.ready).toBeGreaterThan(0);
      expect(seen.cards).toBeGreaterThanOrEqual(scenes.length);
    });
  }
});

describe('the tags the binder gives, asked of it with what the door could tell', () => {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  const own = state.build.weapons.map((w) => w.item);
  // A stage as the door says one: the first new weapon's whose pick shows a stage of the mount.
  const mount = Object.keys(weapons).filter((id) => !own.includes(id)).map((id) => cardTold(state, itemCard(state, id, false, false)).mount).find((m) => m !== null);
  const KIND = 'run.card.badge_weapon';

  it('the door tells a stage of some new weapon', () => { expect(mount).toBeDefined(); });

  it('a held card never wears New, whatever else it tells; Held never yields', () => {
    for (const told of [{ mount: null, ready: false }, { mount: mount!, ready: false }, { mount: null, ready: true }, { mount: mount!, ready: true }]) {
      const keys = tagsOf(KIND, NEW, told, true);
      expect(keys).not.toContain(NEW);
      expect(keys[0]).toBe(KIND);
      expect(keys[keys.length - 1]).toBe(HELD);
      expect(keys.length).toBeLessThanOrEqual(MOST_TAGS);
      expect(keys.includes(READY)).toBe(told.ready);
    }
    // Where Mutation, Evolve Ready and Held would stand together, Mutation yields (the mount's line says it).
    expect(tagsOf(KIND, NEW, { mount: mount!, ready: true }, true)).toEqual([KIND, READY, HELD]);
  });

  it('a card not held wears New where it has room, and New yields first where it has none', () => {
    expect(tagsOf(KIND, NEW, { mount: null, ready: false }, false)).toEqual([KIND, NEW]);
    expect(tagsOf(KIND, NEW, { mount: mount!, ready: true }, false)).toEqual([KIND, MUTATION, READY]);
  });

  // PICK (src/ui/binders/level_up.ts `tagsOf`): the plan's row names `New` alone; the loan's `Found` stays beside `Held`.
  it('the found weapon\'s loan keeps Found beside Held where it has room', () => {
    expect(tagsOf(KIND, FOUND, { mount: null, ready: false }, true)).toEqual([KIND, FOUND, HELD]);
    expect(tagsOf(KIND, FOUND, { mount: null, ready: true }, true)).toEqual([KIND, READY, HELD]);
  });
});
