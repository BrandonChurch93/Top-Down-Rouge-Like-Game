// THE STATE TAG OF A LEVEL UP CARD IS THE KIT'S RIBBON ON THE iPAD AND THE COMPUTER (the look sample's line
// level_up.131; research/round7/compose/STAND-INS.md l.312: "The state tag (`New`, `Found`, `Evolve Ready`,
// `Mutation`, `Held`): a cream ribbon with a gold rim and notched ends | Every card with a state, iPad and
// computer"; research/round7/compose/look/level_up/RULES.md l.107: "the state on the ribbon `ribbon.card` on the
// iPad and the computer and on `pill.dark` with gold letters on the two phones"). The carried files hold the
// stand-in (the plain dark pill, the word in gold) and stay byte for byte: the binder lays the ribbon.
//
// AND THE RIBBON IS AS WIDE AS ITS WORD ASKS (kit/REQUESTS.md R209, the kit's builder, word for word: "where the
// ribbon is laid, the box as wide as the word plus 1.32 times the box's height, its height and its middle kept; by
// a rule of the composer or the binder, the layouts byte for byte"). The 1.32 is the ribbon's own: what its two
// notched ends and the face's inset take of a box, by the row of the register (`face`, `face_inset`, `size`), read
// here and typed nowhere.
//
// AND A HAND WHOSE RIBBONS DO NOT FIT KEEPS THE FILE'S OWN TAGS, EVERY CARD OF IT (R209 says nothing of a row wider
// than its card; the cards of a hand stand closer to each other than such a row overhangs, so on the computer at
// the largest Text size and on the iPad at the middle one the points of two cards' ribbons would lie over each
// other): where the row of any card of the hand would be wider than its card as ribbons, no card of that hand wears
// one, and the hand reads as the carried file composes it.
//
// The hands and the builds are MADE as tests/app/hand-told.test.ts makes them; what a card tells is asked of the
// rules' door. No item, rank, word, width or place is typed here.
import '../ui/fit/limit-loop';
import { statSync } from 'node:fs';
import { pctOf } from '../../src/ui/chest-extras';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { beforeAll, describe, expect, it } from 'vitest';
import { settingNumber, weapons } from '../../src/data/index';
import { itemCard } from '../../src/sim/cards/hand';
import type { HandCard, Slot, State } from '../../src/sim/contract/index';
import { factsOf } from '../../src/sim/weapons/recipes';
import { iconWidth } from '../../src/ui/beside';
import * as level from '../../src/ui/binders/level_up';
import { bound } from '../../src/ui/bound';
import { iconPart } from '../../src/ui/compose';
import type { RunUi } from '../../src/ui/flow';
import { COMMITTED, lay } from '../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { FAMILIES, textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composed, layoutFile, makeCore, toHand } from './helpers';

/** The kit's ribbon (the register's row; STAND-INS.md l.312) and the shapes that lay it (RULES.md l.107). */
const RIBBON = 'ribbon.card';
const RIBBON_SHAPES = ['computer', 'ipad'];
/** The ink of a word on the ribbon: the dark ink of the ribbon's maker's look sheet (assets-src/ui-ribbon-card/look.json `ink`), a style of src/data/ui/styles.json. */
const INK = 'ink_text';
/** The five state tags (game-plan/GAME-PLAN-text.md l.141 to l.145), by their keys. */
const NEW = 'run.card.badge_new';
const HELD = 'run.card.badge_held';
const STATES = [NEW, level.FOUND, HELD, level.READY_TAG, level.MUTATION_TAG];
const MOMENTS = ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_tools_used_up', 'hand_held_card'];
/** The rounding of the sums of a layout's boxes, in its units. */
const HAIR = 1 / 100;
const [X, , WIDTH, HEIGHT] = [0, 1, 2, 3] as const;
/** The sides of a row's `face` (left, top, right, bottom), and the figure of its `face_inset` that R209 lays at each end ("the face's inset 23 px each end"): the first of the two. */
const [LEFT, , RIGHT] = [0, 1, 2, 3] as const;
const ALONG = 0;
const ENDS = [LEFT, RIGHT].length;

interface RibbonRow { size: [number, number]; face?: number[]; face_inset?: number[] }
const row = COMMITTED.parts[RIBBON] as unknown as RibbonRow | undefined;
/** What the ribbon's two ends take of the word's room, as a share of the box's height: R209's "1.32". */
const share = (): number => (row!.face![LEFT]! + row!.face![RIGHT]! + ENDS * row!.face_inset![ALONG]!) / row!.size[1];

const kidsOf = (el: LayoutElement): LayoutElement[] => el.children ?? [];
const shown = (el: LayoutElement): boolean => el.hidden !== true && el.box !== undefined;
const isTag = (el: LayoutElement): boolean => el.name.startsWith('badge ');
const right = (el: LayoutElement): number => el.box![X]! + el.box![WIDTH]!;
const tagsOf = (card: LayoutElement): LayoutElement[] => kidsOf(card).filter((k) => isTag(k) && shown(k)).sort((a, b) => a.box![X]! - b.box![X]!);
function cardsOf(elements: LayoutElement[]): LayoutElement[] {
  const out: LayoutElement[] = [];
  const walk = (el: LayoutElement): void => { if (el.role === 'row' && el.name.startsWith('card ')) out.push(el); for (const k of kidsOf(el)) walk(k); };
  for (const el of elements) walk(el);
  return out;
}
/** What stands beside a tag's word: its picture's width and the gap, in the layout's units (src/ui/compose.ts lays the two as one group). */
const besideOf = (tag: LayoutElement): number => (tag.icon === undefined || tag.icon_h === undefined ? 0 : iconWidth(COMMITTED, { part: iconPart(tag.icon), pt: 1 }, tag.icon_h) + (tag.gap ?? 0));
/** The word of a tag and what stands beside it, on one line at the file's Text size. */
const groupOf = (tag: LayoutElement, file: LayoutFile): number => wordWidth({ ...tag, style: INK }, file, words(tag.text_key!))! + besideOf(tag);
/** R209: how wide a state tag is as a ribbon: its word (and what stands beside it) plus the ends' share of the box's height, up to the next whole unit. */
const asRibbon = (tag: LayoutElement, file: LayoutFile): number => Math.ceil(groupOf(tag, file) + share() * tag.box![HEIGHT]! - HAIR);
/** How wide a card's row of tags would be with its state tags as ribbons, `gap` between two tags. */
const rowAsRibbons = (tags: LayoutElement[], file: LayoutFile, gap: number): number => tags.reduce((sum, tag) => sum + (STATES.includes(tag.text_key ?? '') ? asRibbon(tag, file) : tag.box![WIDTH]!), 0) + gap * Math.max(0, tags.length - 1);

function openHand(): { state: State; ui: RunUi } {
  const core = makeCore();
  toHand(core);
  const state = core.state()!;
  if (state.run.overlay === null || state.run.overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  return { state, ui: core.ui() };
}
function setHand(state: State, cards: HandCard[]): void {
  const overlay = state.run.overlay;
  if (overlay === null || overlay.kind !== 'hand') throw new Error('The overlay is not a hand.');
  overlay.cards = cards;
}

const { state, ui } = openHand();
const began = structuredClone(state.build);
const OWN = began.weapons[0]!.item;
const FIRST = began.weapons[0]!.rank;
const CAP = settingNumber('rank_cap');
const RELIC = factsOf(OWN)!.relic;
const slot = (item: string, rank: number): Slot => ({ item, rank, form: 'base', since: state.clock.tick, own: {} });
const carry = (carried: Slot[], relics: Slot[] = []): void => { Object.assign(state.build, structuredClone(began), { weapons: structuredClone(carried), relics: structuredClone(relics) }); };
const ranks = (from: number, to: number): number[] => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);
const others = Object.keys(weapons).filter((id) => id !== OWN);
/** The builds and the cards of tests/app/hand-told.test.ts: a new weapon, the carried weapon rank by rank, the last rank with its relic (and held), the relic of a weapon at its last rank, a new weapon held. */
interface Scene { what: string; weapons: Slot[]; relics: Slot[]; cards: () => HandCard[] }
const scenes: Scene[] = [
  { what: 'a new weapon', weapons: [slot(OWN, FIRST)], relics: [], cards: () => others.map((id) => itemCard(state, id, false, false)) },
  ...ranks(FIRST, CAP - FIRST).map((rank): Scene => ({ what: `rank ${rank} of the carried weapon`, weapons: [slot(OWN, rank)], relics: [], cards: () => [itemCard(state, OWN, false, false)] })),
  { what: 'the last rank, the relic carried', weapons: [slot(OWN, CAP - FIRST)], relics: [slot(RELIC, FIRST)], cards: () => [itemCard(state, OWN, false, false), itemCard(state, OWN, true, false)] },
  { what: 'the relic of a weapon at its last rank', weapons: [slot(OWN, CAP)], relics: [], cards: () => [itemCard(state, RELIC, false, false), itemCard(state, RELIC, true, false)] },
  { what: 'a new weapon, held', weapons: [slot(OWN, FIRST)], relics: [], cards: () => others.map((id) => itemCard(state, id, true, false)) },
];

describe('the state tag of a Level Up card is the kit\'s ribbon on the iPad and the computer, as wide as its word asks (level_up.131, R209)', () => {
  beforeAll(() => widths());

  // Y16879: the ordinary first deal, not the builds made below. Two wide rows
  // and a short one prove this is one decision for the hand, not per card.
  for (const window of ['wide', 'ipad']) for (const scale of textScales()) {
    it(`${window} at ${scale}: the first deal keeps its complete centred rows on shipped plates`, () => {
      const core = makeCore(window);
      core.setTextSize(pctOf(scale));
      toHand(core);
      expect(core.screen().moment).toBe('hand_standard');
      const family = core.layout().family;
      expect(RIBBON_SHAPES).toContain(family);
      const file = layoutFile('level_up', 'hand_standard', family, scale);
      const samples = cardsOf(file.elements);
      const all = cardsOf(bound('level_up', file, core.state(), core.ui(), true).elements);
      const cards = all.filter(card => card.name !== 'card pane');
      const weapon = ['run.card.badge_weapon', NEW, level.MUTATION_TAG];
      expect(cards.map(c => tagsOf(c).map(t => t.text_key))).toEqual([weapon, weapon, ['run.card.badge_relic', NEW]]);
      const gaps = samples.map(c => {
        const [a, b] = tagsOf(c);
        return b!.box![X]! - right(a!);
      });
      const over = cards.map((c, i) => rowAsRibbons(tagsOf(c), file, gaps[i]!) > c.box![WIDTH]! + HAIR);
      const dark = pctOf(scale) === (family === 'ipad' ? 125 : 150);
      expect(over).toEqual([dark, dark, false]);
      const pill = 'pill.dark.plain';
      for (const [i, card] of cards.entries()) {
        const tags = tagsOf(card);
        const margin = tags[0]!.box![X]!;
        expect(margin).toBeGreaterThan(0);
        const other = card.box![WIDTH]! - right(tags.at(-1)!);
        expect(other).toBeGreaterThan(0);
        // R209 keeps the file's own middle (a quarter point off centre on
        // computer at normal size). The dark rows have equal margins.
        const source = tagsOf(samples[i]!);
        expect(margin + right(tags.at(-1)!)).toBeCloseTo(source[0]!.box![X]! + right(source.at(-1)!));
        if (dark) expect(other).toBeCloseTo(margin);
        for (const [j, tag] of tags.entries()) {
          expect(tag.part).toBe(j === 0 || dark ? pill : RIBBON);
          expect(tag.box![WIDTH]!).toBeGreaterThan(groupOf(tag, file));
          expect(tag.box![HEIGHT]).toBe(tagsOf(samples[i]!)[0]!.box![HEIGHT]);
          if (j) expect(tag.box![X]! - right(tags[j - 1]!)).toBeCloseTo(gaps[i]!);
          if (tag.text_key === level.MUTATION_TAG) expect(tag.icon).toBe(dark ? 'icon.horseshoe' : 'icon.horseshoe.ink');
        }
      }
      const plates = composed(core).items.flatMap(item => {
        if (item.kind === 'text' || !item.piece || item.alpha <= 0 || ![pill, RIBBON].includes(item.piece.part)) return [];
        const drawn = lay(COMMITTED, item.piece, item.rect);
        if (drawn.kind !== 'slices') throw new Error(item.piece.part + ': ' + drawn.kind);
        expect(statSync(new URL('../../public/' + drawn.address, import.meta.url)).size).toBeGreaterThan(0);
        return [item.piece.part];
      });
      const count = (name: string) => plates.filter(p => p === name).length;
      // The large-text iPad includes the focused card's detail pane too.
      expect(count(RIBBON)).toBe(dark ? 0 : all.flatMap(tagsOf).length - all.length);
      expect(count(pill)).toBeGreaterThanOrEqual(dark ? all.flatMap(tagsOf).length : all.length);
    }, RIDES_LOOP_MS);
  }

  it('the register holds the ribbon as a plate with its face and the face\'s inset, and the binder names the part it lays', () => {
    expect(row, RIBBON).toBeDefined();
    expect(COMMITTED.parts[RIBBON]!.kind).toBe('plate');
    expect(row!.face?.length).toBe(['left', 'top', 'right', 'bottom'].length);
    expect(row!.face_inset?.length).toBe(['along', 'across'].length);
    expect(share()).toBeGreaterThan(0);
    expect((level as { RIBBON_PART?: string }).RIBBON_PART).toBe(RIBBON);
  });

  for (const family of FAMILIES) for (const scale of textScales()) {
    const ribbons = RIBBON_SHAPES.includes(family);
    it(`${family} at ${scale}: ${ribbons ? 'every state tag of a hand whose ribbons fit is the ribbon, its word in ink between the notches, the row about the middle the file gives it; a hand whose ribbons do not fit keeps the file\'s own tags' : 'every tag stays the file\'s own dark pill'}`, () => {
      const found: string[] = [];
      const seen: Record<string, number> = Object.fromEntries(STATES.map((key) => [key, 0]));
      const worn: Record<string, number> = Object.fromEntries(STATES.map((key) => [key, 0]));
      let kinds = 0;
      for (const moment of MOMENTS) {
        const file = layoutFile('level_up', moment, family, scale);
        const samples = cardsOf(file.elements);
        expect(samples.length, `${moment}: the file's cards`).toBeGreaterThan(0);
        // The file's own tags: the part and the style every one of them is drawn in, and the row of each place.
        const own = samples.flatMap(kidsOf).filter(isTag);
        const standIn = new Set(own.map((k) => k.part));
        expect(standIn.size, `${moment}: the file draws its tags in one part`).toBe(1);
        const gold = new Set(own.filter((k) => STATES.includes(k.text_key ?? '')).map((k) => k.style));
        const middles = samples.map((card) => { const line = kidsOf(card).filter(isTag).sort((a, b) => a.box![X]! - b.box![X]!); return line.length === 0 ? undefined : (line[0]!.box![X]! + right(line[line.length - 1]!)) / 2; });
        const gaps = samples.map((card) => { const [a, b] = kidsOf(card).filter(isTag).sort((p, q) => p.box![X]! - q.box![X]!); return a === undefined || b === undefined ? 0 : b.box![X]! - right(a); });
        for (const scene of scenes) {
          carry(scene.weapons, scene.relics);
          for (const c of scene.cards()) {
            setHand(state, samples.map(() => c));
            const hand = cardsOf(bound('level_up', file, state, ui, true).elements);
            // The ribbons are laid where the shape lays them and every card's row of this hand is no wider than its card with them.
            const laid = ribbons && hand.every((card, place) => { const tags = tagsOf(card); return tags.length === 0 || rowAsRibbons(tags, file, gaps[place]!) <= card.box![WIDTH]! + HAIR; });
            hand.forEach((card, place) => {
              const where = `${moment} place ${place + 1}, ${scene.what}, ${c.item ?? c.kind}${c.held ? ' held' : ''}`;
              const tags = tagsOf(card);
              if (tags.length === 0) return;
              // The row stands about the middle the file gives the place's row, its tags as far apart as the file's.
              const middle = (tags[0]!.box![X]! + right(tags[tags.length - 1]!)) / 2;
              if (middles[place] !== undefined && Math.abs(middle - middles[place]) > HAIR) found.push(`${where}: the row's middle ${middle}, the file's ${middles[place]}`);
              tags.forEach((tag, i) => { const next = tags[i + 1]; if (next !== undefined && Math.abs(next.box![X]! - right(tag) - gaps[place]!) > HAIR) found.push(`${where}: ${next.box![X]! - right(tag)} between ${tag.text_key} and ${next.text_key}, the file's ${gaps[place]}`); });
              for (const tag of tags) {
                const key = tag.text_key ?? '';
                const ofState = STATES.includes(key);
                if (!ofState) kinds += 1;
                if (!laid || !ofState) {
                  // the kind's tag everywhere, every tag of a phone, and every tag of a hand whose ribbons do not fit: the file's own
                  if (!standIn.has(tag.part)) found.push(`${where}: ${key} on ${tag.part}, the file's ${[...standIn].join()}`);
                  if (ofState && !gold.has(tag.style)) found.push(`${where}: ${key} in ${tag.style}, the file's ${[...gold].join()}`);
                  if (ofState) seen[key]! += 1;
                  continue;
                }
                seen[key]! += 1;
                worn[key]! += 1;
                if (tag.part !== RIBBON) { found.push(`${where}: ${key} on ${tag.part}, not the ribbon`); continue; }
                if (gold.has(tag.style) || tag.style !== INK) found.push(`${where}: ${key} in ${tag.style} on the cream, not ${INK}`);
                const high = tag.box![HEIGHT]!;
                const group = groupOf(tag, file);
                // R209: as wide as the word (and what stands beside it) plus the ends' share of the height, up to the next whole unit.
                const want = asRibbon(tag, file);
                if (Math.abs(tag.box![WIDTH]! - want) > HAIR) found.push(`${where}: ${key} is ${tag.box![WIDTH]} wide, its word asks ${want} (${group.toFixed(2)} and ${share().toFixed(3)} of ${high})`);
                // The word clears the notches: the group, centred, begins right of the face's inset as the plate is drawn.
                const plate = lay(COMMITTED, { part: RIBBON, pt: 1 }, { x: 0, y: 0, width: tag.box![WIDTH]!, height: high });
                if (plate.kind !== 'slices') { found.push(`${where}: the ribbon is laid as ${plate.kind}`); continue; }
                const inset = (row!.face![LEFT]! + row!.face_inset![ALONG]!) * plate.scale;
                if ((tag.box![WIDTH]! - group) / ENDS < inset - HAIR) found.push(`${where}: the word of ${key} begins ${((tag.box![WIDTH]! - group) / ENDS).toFixed(2)} in, the face ${inset.toFixed(2)}`);
              }
            });
          }
        }
      }
      carry(began.weapons, began.relics);
      expect(kinds).toBeGreaterThan(0);
      // Every state the rules make here was met (Found is the loan's: no hand of these builds wears it).
      for (const key of STATES.filter((k) => k !== level.FOUND)) expect(seen[key], key).toBeGreaterThan(0);
      // And where the shape lays the ribbon every one of them was met ON it: no Text size leaves a state without its ribbon in every hand.
      if (ribbons) for (const key of STATES.filter((k) => k !== level.FOUND)) expect(worn[key], `${key} on the ribbon`).toBeGreaterThan(0);
      expect(found.slice(0, 12)).toEqual([]);
      expect(found.length).toBe(0);
    });
  }

  it('a hand of the iPad or the computer with one card whose ribbons do not fit wears no ribbon on any card; the same cards without that one wear theirs', () => {
    const found: string[] = [];
    let mixed = 0;
    for (const family of RIBBON_SHAPES) for (const scale of textScales()) for (const moment of MOMENTS) {
      const file = layoutFile('level_up', moment, family, scale);
      const samples = cardsOf(file.elements);
      const gaps = samples.map((card) => { const [a, b] = kidsOf(card).filter(isTag).sort((p, q) => p.box![X]! - q.box![X]!); return a === undefined || b === undefined ? 0 : b.box![X]! - right(a); });
      for (const scene of scenes) {
        carry(scene.weapons, scene.relics);
        const cards = scene.cards();
        // Each card of the scene alone in every place: does its row fit as ribbons?
        const fits = cards.map((c) => { setHand(state, samples.map(() => c)); return cardsOf(bound('level_up', file, state, ui, true).elements).every((card, place) => { const tags = tagsOf(card); return tags.length === 0 || rowAsRibbons(tags, file, gaps[place]!) <= card.box![WIDTH]! + HAIR; }); });
        const over = cards.find((_, i) => !fits[i]);
        const well = cards.find((_, i) => fits[i]);
        if (over === undefined || well === undefined || samples.length < [over, well].length) continue;
        mixed += 1;
        const where = `${family} at ${scale}, ${moment}, ${scene.what}`;
        const ribbonsIn = (hand: HandCard[]): number => { setHand(state, hand); return cardsOf(bound('level_up', file, state, ui, true).elements).flatMap(tagsOf).filter((tag) => tag.part === RIBBON).length; };
        // The one that does not fit in the first place, the one that fits in every other: no ribbon on any card.
        const withOver = ribbonsIn(samples.map((_, i) => (i === 0 ? over : well)));
        if (withOver !== 0) found.push(`${where}: ${withOver} ribbons in a hand whose first card's row is wider than its card`);
        // The one that fits in every place: its ribbons stand.
        if (ribbonsIn(samples.map(() => well)) === 0) found.push(`${where}: no ribbon in a hand whose every row fits`);
      }
    }
    carry(began.weapons, began.relics);
    expect(mixed, 'a build of these whose two cards differ in it').toBeGreaterThan(0);
    expect(found.slice(0, 12)).toEqual([]);
    expect(found.length).toBe(0);
  });
});
