// O571 (4): THE LAST ROW OF A CARD SITS ON THE CARD'S LOWER BORDER (work/OWED.md row O571, the kit's builder's
// sighting on a still of Level up on the upright phone, Dec 3, 2026: "the last row of the second card
// (\"Evolves with Gilded Spurs\") sits on the card's lower border"; floor reader 5's reading on main 57b00891,
// Dec 10, 2026, 8:22 AM MT: "NONE, looks on a still of the upright phone": no test holds where the row lies).
// THE RULE (game-plan/LEAD-RULINGS.md l.640, LR481 (1)): "what a framed piece holds starts at the frame's band
// plus a quarter of `S.pad_s` (2 pt on the phones). It holds for every framed piece: the cards". Changed by LR487
// for the cards of the Level up hand: "on the phones every Card Frame [...] is drawn with a band of 6 pt, and the
// words stand 2 pt inside it at the top and the foot". And the lead's ruling of Dec 3, 2026, 3:44 PM MT, point
// (a), as src/ui/kit-register.ts `frameIn` holds it: "the band is AS DRAWN".
// WHAT IS READ: every carried file of the Level up hand, in the four windows at the three Text sizes, (a) as
// carried and (b) the files of the moment a first ride's first hand is shown at, bound as the game binds them
// on that hand. Of each card shown: the frame's
// band as the layout draws it (`frameIn` of the card's own part at the card's own `slice_pt`), a quarter of
// `S.pad_s` (src/data/ui/rules.json `label_inset_pt` times the shape's `scale`), and how far the foot of the
// lowest BOX of words shown in the card stands over the card's foot, in the layout's own units. By box, as the
// layouts are cut (LR487's 2 pt is of the layout's boxes); the ink of a line ends higher than its box, and where
// the ink stands is not judged here.
// MEASURED when written, on main 57b00891, as carried: the lowest words stand 8 pt over the foot on the phones,
// 10 pt on the iPad and 15 px on the computer, and the band as drawn is 7.25 pt, 9.66 pt and 14.49 px (the
// register's `band_pt` 6.23 at `slice_pt` 11, drawn at the files' 12.794, 17.059 and 25.588): the words stand
// 0.75 pt, 0.34 pt and 0.51 px inside the band, not a quarter of `S.pad_s` (2 pt, 2 pt and 2.8 px).
// No size, part or word of the game is typed here. The cure is its owner's (the frame drawn at the register's
// own corner, the rows higher, or a ruling that the room as carried stands).
import './fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import type { State } from '../../src/sim/contract/index';
import { handCards } from '../../src/ui/binders/hand-parts';
import { bind } from '../../src/ui/binders/level_up';
import { COMMITTED, frameIn } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES, TEXT_SIZES } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';
import { RIDES_LOOP_MS } from './fit/patience';

const HAND = 'level_up';
/** LR481 (1): "a quarter of `S.pad_s`". */
const QUARTER = 4;
/** What a sum of the files' rounded lengths may add, in the layout's units: far under a tenth of a point. */
const HAIR = 1e-3;
/** How many faults a red test shows of all it found. */
const SHOWN = 6;
const [Y, H] = [1, 3] as const;
const SHAPES = rules as unknown as { label_inset_pt: number; shapes: Record<string, { scale: number } | undefined> };
const says = (el: LayoutElement): boolean => el.text !== undefined || el.text_key !== undefined || el.name_id !== undefined;
const r = (n: number): number => Math.round(n * 100) / 100;

/** The foot of every box of words shown in a list, each from the top of what holds the list. */
function wordFeet(list: readonly LayoutElement[], top = 0): { foot: number; name: string }[] {
  return list.flatMap((el) => {
    if (el.hidden === true) return [];
    const y = top + (el.box?.[Y] ?? 0);
    return [...(el.box !== undefined && says(el) ? [{ foot: y + el.box[H]!, name: el.name }] : []), ...wordFeet(el.children ?? [], y)];
  });
}

/** A card as laid: where it is, the band of its frame as drawn, a quarter of S.pad_s, and how far its lowest words stand over its foot. */
interface Judged { at: string; family: string; size: string; band: number; pad: number; room: number; lowest: string }
function judge(of: Carried, elements: readonly LayoutElement[], when: string): Judged[] {
  const pad = (SHAPES.label_inset_pt * (SHAPES.shapes[of.file.shape]?.scale ?? 1)) / QUARTER;
  return handCards([...elements]).filter((card) => card.hidden !== true && card.box !== undefined).flatMap((card) => {
    const frame = card.part === undefined ? null : frameIn(COMMITTED, card.part, card.slice_pt);
    const feet = wordFeet(card.children ?? []);
    if (frame === null || feet.length === 0) return [];
    const low = feet.reduce((a, b) => (b.foot > a.foot ? b : a));
    return [{ at: `${of.name} ${when}: "${card.name}"`, family: of.family, size: of.size, band: frame.band, pad, room: card.box![H]! - low.foot, lowest: low.name }];
  });
}
const short = (j: Judged): boolean => j.room < j.band + j.pad - HAIR;
const told = (list: Judged[]): string[] => (list.length === 0 ? [] : [`${list.length} cards in all`, ...[...list].sort((a, b) => a.room - a.band - (b.room - b.band)).slice(0, SHOWN)
  .map((j) => `${j.at}: "${j.lowest}" ends ${r(j.room)} over the card's foot; the band as drawn is ${r(j.band)} and a quarter of S.pad_s ${r(j.pad)}: short by ${r(j.band + j.pad - j.room)}`)]);

/**
 * THE EXPECTED FAILS (the screens and app builder's order of Dec 10, 2026, 5:45 PM MT: "the six cells that only
 * the composing can cure are turned to expected fails ..., so each turns red by itself the day the composing
 * gives the room"): `OWED` names each cell that is an expected fail (`it.fails`), with what it is short of as
 * MEASURED on f17ed291, Dec 10, 2026, 5:45 PM MT. AS CARRIED, the carried files keep less over a card's foot than
 * the band as drawn and a quarter of `S.pad_s`, and no binder writes them. ON THE FIRST HAND of the two phones,
 * the binder brings a card's feet up where the body leaves the room (src/ui/binders/level_up.ts `footRoom`);
 * what stays short is the rank words of a head as its file lays it, and a body or a foot with no room left.
 * A cell that comes to hold fails to fail: its name then goes out of `OWED`, and with the last of them the one
 * row of tests/tools/skips.list.ts.
 */
const OWED: Record<string, string> = {
  'computer, AS CARRIED': '28 cards; the files keep 15 px over a card\'s foot, the rule asks 17.29',
  'ipad, AS CARRIED': '25 cards; the files keep 10 pt over a card\'s foot, the rule asks 11.66',
  'upright_phone, AS CARRIED': '50 cards; the files keep 8 pt over a card\'s foot, the rule asks 9.25',
  'sideways_phone, AS CARRIED': '53 cards; the files keep 8 pt over a card\'s foot, the rule asks 9.25',
  'upright_phone, ON THE FIRST HAND OF A FIRST RIDE': '5 cards of 9; 8 pt kept, 9.25 asked; the rank words of a head, a foot with no room over it',
  'sideways_phone, ON THE FIRST HAND OF A FIRST RIDE': '8 cards of 9; 8 pt kept, 9.25 asked; the rank words of a head, a body with no room left',
};
/** A cell's test: a plain test, or an expected fail named with what it is short of. */
function cell(name: string, title: string, body: () => void): void {
  const owed = OWED[name];
  if (owed === undefined) it(`${name}: ${title}`, body);
  else it.fails(`EXPECTED FAIL O571 (${name}: ${owed}): ${title}`, body);
}

const HANDS = carried(HAND);
const asCarried: Judged[] = [];
const asBound: Judged[] = [];
let framed = 0;
let shown = 0;
let bound = 0;

beforeAll(async () => {
  await widths();
  const core = makeCore();
  toHand(core);
  const state: State = core.state()!;
  const ui = core.ui();
  if (state.run.overlay === null || state.run.overlay.kind !== 'hand') throw new Error('no hand is open');
  const moment = core.screen().moment;
  for (const of of HANDS) {
    const cards = handCards(structuredClone(of.file.elements)).filter((card) => card.hidden !== true);
    shown += cards.length;
    framed += cards.filter((card) => card.part !== undefined && frameIn(COMMITTED, card.part, card.slice_pt) !== null).length;
    asCarried.push(...judge(of, of.file.elements, 'as carried'));
    if (of.moment !== moment) continue;
    bound += 1;
    const elements = structuredClone(of.file.elements);
    bind(elements, { screen: HAND, state, ui, file: of.file });
    // (The place keeps the name its file gives it; the words are the hand's own offers.)
    asBound.push(...judge(of, elements, 'on the first hand of a first ride, the place by its file\'s name'));
  }
}, RIDES_LOOP_MS);

describe('the lowest words of a card of the hand stand inside the band of its frame (O571 (4); LR481 (1), LR487)', () => {
  it('the hand\'s files are read in the four windows at the three Text sizes; every card shown wears a frame of the kit with a band, and words are found in each', () => {
    for (const family of FAMILIES) for (const size of TEXT_SIZES) expect(HANDS.some((c) => c.family === family && c.size === size), `${family}${size}`).toBe(true);
    expect(shown).toBeGreaterThan(HANDS.length);
    expect(framed).toBe(shown);
    expect(asCarried.length).toBe(shown);
    expect(bound).toBe(FAMILIES.length * TEXT_SIZES.length);
    expect(asBound.length).toBeGreaterThan(bound);
  });

  it('THE BAND IS NOT COVERED: on no card, as carried or bound, do the lowest words end inside the band as drawn', () => {
    expect(told([...asCarried, ...asBound].filter((j) => j.room < j.band - HAIR))).toEqual([]);
  });

  for (const family of FAMILIES) {
    cell(`${family}, AS CARRIED`, 'the lowest words of every card stand over the card\'s foot by the band as drawn and a quarter of S.pad_s', () => {
      expect(told(asCarried.filter((j) => j.family === family && short(j)))).toEqual([]);
    });

    cell(`${family}, ON THE FIRST HAND OF A FIRST RIDE`, 'the lowest words of every card stand over the card\'s foot by the band as drawn and a quarter of S.pad_s', () => {
      expect(told(asBound.filter((j) => j.family === family && short(j)))).toEqual([]);
    });
  }

  it('printed: by window and Text size, the cards read as carried, how many stand short, and the least room over the band', () => {
    for (const family of FAMILIES) for (const size of TEXT_SIZES) {
      const of = asCarried.filter((j) => j.family === family && j.size === size);
      const least = of.reduce((a, b) => (b.room - b.band < a.room - a.band ? b : a));
      console.log(`ROW ${family}${size} | ${of.length} cards as carried, ${of.filter(short).length} short | least: ${r(least.room)} over the foot, band ${r(least.band)}, a quarter of S.pad_s ${r(least.pad)}: ${r(least.room - least.band)} inside the band`);
    }
    expect(asCarried.length).toBeGreaterThan(0);
  });
});
