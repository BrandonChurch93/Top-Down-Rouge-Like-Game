// THE ELEMENT'S PILL LIES UNDER NO TAG OF ITS CARD (the keeper's row O2853 of work/OWED.md, rev 263; found by
// floor reader 2's probe of Dec 10, 2026, STATED: on the sideways phone at Text 150 the pill of the third card
// begins at 14.5 where the tags end at 15, in all five moments). A FAILING TEST ALONE: no file of src.
//
// The plan: research/round7/compose/look/level_up/RULES.md l.110, \"the words of two things crossing is a MISS\"
// and \"no tag lies on another\"; l.60, \"the tags of a card stand in one row on its rim\"; l.70, \"Sideways
// phone: the air between badge and name to 2 pt\" at its least; l.107, the element's plate is one of a card's
// three.
// What stands (src/ui/binders/level_up.ts): where the file's card of a place draws no element (its sample is a
// relic) the binder lays the pill beside the name. tests/app/card-element.test.ts holds the pill against the
// name, the rank words and the rank; no test held it against the tags.
//
// What is held: (1) HANDS THE GAME DEALS (the app's builder's ask of Dec 10, 2026, 4:05 PM MT: "whether a hand
// of the game can hold the Mutation tag on its third card"): the first hand of some first rides from the data's
// seed on, nothing laid by the test, bound as dealt in every shape and Text size; (2) every weapon of the data
// in every place of every file of a live hand, each shape, each Text size, bound as the app binds it. In both:
// the box of the element's pill crosses the box of no tag of its card.
// NOT HELD HERE: how much air stands between them (said in the test's line, not judged), and the word's fit on
// the pill (the row O2831).
// A HAND A SCRIPT HAS LAID (src/ui/laid/level_up/, the phone held on its side; the lead's cm260 of Dec 13, 2026),
// turned under the lead's pr238. Before: every shape at every Text size had to show a pill and a tag over it.
// Now: where every card of a shape's files is a laid face, NO element's pill stands on a face at all, and that
// is what is held there: kit/addenda/037-level-up-is-a-moment.md l.130, rule 4, names what a face bears (tags,
// kind, icon, name, pips, ONE line) and ends "Everything else a card says today stands on demand and nowhere
// else". Which files are laid is read off the file (`isFace`), never typed; every other shape is held as before.
// No item, word, size or place is typed here.
import './fit/limit-files';
import { describe, expect, it } from 'vitest';
import { weapons } from '../../src/data/index';
import type { HandCard, State } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import type { RunUi } from '../../src/ui/flow';
import { isFace } from '../../src/ui/hand-face';
import type { LayoutElement } from '../../src/ui/layouts';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { layoutFile, makeCore, SEED, toHand } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

/** How many first rides are dealt, from the data's seed on, to read hands of the game (the test's own count, no number of the game). */
const RIDES = 12;

/** The moments a live hand of items is shown at (src/ui/flow.ts; as tests/app/card-element.test.ts names them). */
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** A box's parts, and the hair under which two boxes only touch (as tests/app/card-element.test.ts holds a crossing). */
const [X, Y, WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
const HAIR = 1 / 100;
const NONE = 0;
/** How many rules hold a shape's moments in one ride: they are all laid or all carried (the test's own count, no number of the game). */
const ONE_RULE = 1;

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const right = (el: LayoutElement): number => el.box![X]! + el.box![WIDTH]!;
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![HEIGHT]!;
const crosses = (a: LayoutElement, b: LayoutElement): boolean => a.box![X]! < right(b) - HAIR && b.box![X]! < right(a) - HAIR && a.box![Y]! < foot(b) - HAIR && b.box![Y]! < foot(a) - HAIR;
function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ')) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}

/** The pills and the tags of a bound hand, card by card: how many were read, the least air, and each crossing by its place. */
function read(elements: LayoutElement[], where: string): { pills: number; tags: number; least: number; found: string[] } {
  const out = { pills: NONE, tags: NONE, least: Infinity, found: [] as string[] };
  cardsOf(elements).forEach((card, place) => {
    const kids = kidsOf(card).filter(shown);
    const worn = kids.filter((k) => /^badge /.test(k.name));
    for (const pill of kids.filter((k) => / kind$/.test(k.name))) {
      out.pills += 1;
      for (const tag of worn) {
        out.tags += 1;
        // The air between the tag's foot and the pill's top, where the one stands over the other.
        if (pill.box![X]! < right(tag) - HAIR && tag.box![X]! < right(pill) - HAIR) out.least = Math.min(out.least, pill.box![Y]! - foot(tag));
        if (crosses(pill, tag)) out.found.push(`${where}, card ${place + 1}: the pill begins at ${pill.box![Y]!} and the tag "${tag.text_key ?? tag.name}" ends at ${foot(tag)}: the pill lies ${(foot(tag) - pill.box![Y]!).toFixed(2)} under it`);
      }
    }
  });
  return out;
}

/** An open hand of a first ride, and its state. */
function openHand(seed = SEED): { state: State; ui: RunUi; base: HandCard; moment: string } {
  const core = makeCore(undefined, seed);
  toHand(core);
  const state = core.state()!;
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui(), base: overlay.cards[NONE]!, moment: core.screen().moment ?? '' };
}

describe('the element\'s pill lies under no tag of its card, in every hand of every shape and Text size (RULES.md of level_up l.110, l.60, l.70; the keeper\'s row O2853)', () => {
  const { state, ui, base } = openHand();
  const first = 1; // a rank counts from one
  const ids = Object.keys(weapons);

  it('the data holds weapons', () => {
    expect(ids.length).toBeGreaterThan(NONE);
  });

  it(`hands the game deals (the first hand of ${RIDES} first rides, nothing laid): on every card the element's pill crosses no tag of the card`, () => {
    const found: string[] = [];
    let pills = NONE;
    let under = NONE;
    for (let ride = NONE; ride < RIDES; ride++) {
      const dealt = openHand(SEED + ride);
      for (const family of FAMILIES) for (const scale of textScales()) {
        const got = read(bound('level_up', layoutFile('level_up', dealt.moment, family, scale), dealt.state, dealt.ui, true).elements, `seed ${SEED + ride}, ${family} at ${scale}, ${dealt.moment}`);
        pills += got.pills;
        if (Number.isFinite(got.least)) under += 1;
        found.push(...got.found);
      }
    }
    console.log(`  dealt: ${RIDES} first hands in every shape and Text size; ${pills} pills read; ${under} hands with a pill under a tag's span; ${found.length} crossings${found.length > NONE ? `; the first: ${found[NONE]}` : ''}`);
    expect(pills).toBeGreaterThan(NONE);
    expect(under).toBeGreaterThan(NONE);
    expect(found).toEqual([]);
  }, RIDES_LOOP_MS);

  for (const family of FAMILIES) for (const scale of textScales()) {
    it(`${family} at ${scale}: on every card the element's pill crosses no tag of the card`, () => {
      const found: string[] = [];
      let pills = NONE;
      let tags = NONE;
      let least = Infinity;
      let faces = NONE;
      let carried = NONE;
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        const places = cardsOf(file.elements).length;
        expect(places, `${moment}: the file's cards`).toBeGreaterThan(NONE);
        if (cardsOf(file.elements).every(isFace)) faces += 1; else carried += 1;
        for (const id of ids) {
          const overlay = state.run.overlay;
          if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
          overlay.cards = Array.from({ length: places }, (): HandCard => ({ ...base, kind: 'weapon', item: id, rank: first, isNew: true, held: false }));
          const got = read(bound('level_up', file, state, ui, true).elements, moment);
          pills += got.pills;
          tags += got.tags;
          least = Math.min(least, got.least);
          found.push(...got.found);
        }
      }
      const kinds = [...new Set(found)];
      console.log(`  ${family} at ${scale}: ${pills} pills read against ${tags} tags; the least air under a tag ${Number.isFinite(least) ? least : 'none over a pill'}; ${found.length} crossings of ${kinds.length} kinds${kinds.length > NONE ? `; the first: ${found[NONE]}` : ''}`);
      // A shape is laid in all its moments or in none: one rule a ride.
      expect([faces, carried].filter((n) => n > NONE).length, 'laid moments beside carried ones').toBe(ONE_RULE);
      if (carried === NONE) expect(pills, 'a laid face bears no element\'s pill (037 l.130)').toBe(NONE);
      else { expect(pills).toBeGreaterThan(NONE); expect(tags).toBeGreaterThan(NONE); }
      expect(kinds).toEqual([]);
    });
  }
});
