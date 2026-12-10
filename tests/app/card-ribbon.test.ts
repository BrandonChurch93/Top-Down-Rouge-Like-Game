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
// The hands and the builds are MADE as tests/app/hand-told.test.ts makes them; what a card tells is asked of the
// rules' door. No item, rank, word, width or place is typed here.
import '../ui/fit/limit-loop';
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
import { layoutFile, makeCore, toHand } from './helpers';

/** The kit's ribbon (the register's row; STAND-INS.md l.312) and the shapes that lay it (RULES.md l.107). */
const RIBBON = 'ribbon.card';
const RIBBON_SHAPES = ['computer', 'ipad'];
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
const groupOf = (tag: LayoutElement, file: LayoutFile): number => wordWidth(tag, file, words(tag.text_key!))! + besideOf(tag);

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
    it(`${family} at ${scale}: ${ribbons ? 'every state tag is the ribbon, its word in ink between the notches, the row about the middle the file gives it' : 'every tag stays the file\'s own dark pill'}`, () => {
      const found: string[] = [];
      const seen: Record<string, number> = Object.fromEntries(STATES.map((key) => [key, 0]));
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
            cardsOf(bound('level_up', file, state, ui, true).elements).forEach((card, place) => {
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
                if (!ribbons || !ofState) {
                  // the kind's tag everywhere, and every tag of a phone: the file's own
                  if (!standIn.has(tag.part)) found.push(`${where}: ${key} on ${tag.part}, the file's ${[...standIn].join()}`);
                  if (ofState && !gold.has(tag.style)) found.push(`${where}: ${key} in ${tag.style}, the file's ${[...gold].join()}`);
                  if (ofState) seen[key]! += 1;
                  continue;
                }
                seen[key]! += 1;
                if (tag.part !== RIBBON) { found.push(`${where}: ${key} on ${tag.part}, not the ribbon`); continue; }
                if (gold.has(tag.style)) found.push(`${where}: ${key} keeps the gold of the dark pill (${tag.style}) on the cream`);
                const high = tag.box![HEIGHT]!;
                const group = groupOf(tag, file);
                // R209: as wide as the word (and what stands beside it) plus the ends' share of the height, up to the next whole unit.
                const want = Math.ceil(group + share() * high - HAIR);
                if (Math.abs(tag.box![WIDTH]! - want) > HAIR) found.push(`${where}: ${key} is ${tag.box![WIDTH]} wide, its word asks ${want} (${group.toFixed(2)} and ${share().toFixed(3)} of ${high})`);
                // The word clears the notches: the group, centred, begins right of the face's inset as the plate is drawn.
                const laid = lay(COMMITTED, { part: RIBBON, pt: 1 }, { x: 0, y: 0, width: tag.box![WIDTH]!, height: high });
                if (laid.kind !== 'slices') { found.push(`${where}: the ribbon is laid as ${laid.kind}`); continue; }
                const inset = (row!.face![LEFT]! + row!.face_inset![ALONG]!) * laid.scale;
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
      expect(found.slice(0, 12)).toEqual([]);
      expect(found.length).toBe(0);
    });
  }
});
