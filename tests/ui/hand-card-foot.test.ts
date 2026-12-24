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
import { createCore } from '../../src/app/core';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composed, makeCore, SEED, toHand, windowOf } from '../app/helpers';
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
    it(`${family}, AS CARRIED: the lowest words of every card stand over the card's foot by the band as drawn and a quarter of S.pad_s`, () => {
      expect(told(asCarried.filter((j) => j.family === family && short(j)))).toEqual([]);
    });

    it(`${family}, ON THE FIRST HAND OF A FIRST RIDE: the lowest words of every card stand over the card's foot by the band as drawn and a quarter of S.pad_s`, () => {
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

// Driven still, not replay or the animated presenter. A bare card action bypasses the closed-row tap.
// O571 above reads slots; the owned touch lesson can replace their boxes before the page draws them.
for (const pct of [150, 125] as const) {
  it(`O571 upright ${pct}: first deal and Cancel retain the card foot below words, pale plates and pips`, () => {
    const c = createCore({ window: windowOf('phoneUpright'), seed: SEED, handMoment: false });
    c.setTextSize(pct);
    c.setRideDevice('touch');
    toHand(c);
    const hand = () => {
      const h = c.state()!.run.overlay;
      if (h?.kind !== 'hand') throw new Error('First hand missing');
      return h;
    };
    const state = c.state()!, family = c.layout().family;
    expect([state.meta.start.level, family, c.store.textSizePct(), c.layout().pxPerUnit])
      .toEqual(['LA1.1', 'upright_phone', pct, 3]);
    expect.soft(state.clock.tick, 'driven capture tick').toBe(619);
    const deal = structuredClone(hand().cards), charges = structuredClone(state.charges);
    expect(deal.map(v => v.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    const pad = SHAPES.label_inset_pt * SHAPES.shapes[family]!.scale / QUARTER;
    const bottom = (b: Rect) => b.y + b.height;
    const faults: string[] = [];
    function read(open: 0 | 1) {
      const h = hand(), ui = c.ui(), page = composed(c);
      expect([c.screen().id, c.screen().moment, ui.handMoment ?? null, ui.lesson?.device, ui.handMode,
        ui.handOpen, h.handNo, h.op, h.banishAsk, c.state()!.run.gateTick >= h.inputFrom])
        .toEqual([HAND, 'hand_standard', null, 'touch', 'pick', open, 1, 1, null, true]);
      expect([h.cards, c.state()!.charges]).toEqual([deal, charges]);
      const pieces = page.items.flatMap(v => v.kind === 'rect' && v.alpha > 0 && v.piece ? [v] : []);
      const frames = pieces.filter(v => v.piece!.part.startsWith('card.frame.'));
      expect(frames).toHaveLength(3);
      expect(pieces.filter(v => v.piece!.part === 'plate.lesson')).toHaveLength(pct === 125 && !open ? 2 : 1);
      for (const [i, card] of deal.entries()) {
        const rows = page.controls.filter(v => v.id === 'card:' + i && v.enabled && !v.unseen);
        expect(rows).toHaveLength(1);
        expect(rows[0]!.name).toBe('card ' + card.item);
        const box = rows[0]!.drawn;
        // Membership by centre, never prefilter on the clearance under test.
        const here = ({ rect: b }: { rect: Rect }) => b.x + b.width / 2 >= box.x && b.x + b.width / 2 < box.x + box.width
          && b.y + b.height / 2 >= box.y && b.y + b.height / 2 < bottom(box);
        const own = frames.filter(here);
        expect(own.map(v => v.rect)).toEqual([box]);
        const p = own[0]!.piece!, unit = p.unit ?? p.pt;
        const frame = frameIn(COMMITTED, p.part, p.slice_pt);
        if (!frame || unit !== c.layout().pxPerUnit) throw new Error('Unmeasured frame: ' + card.item);
        const band = frame.band * unit, need = band + pad * unit;
        const check = (name: string, b: Rect) => {
          const room = bottom(box) - bottom(b);
          if (!(room + HAIR * unit >= need)) faults.push(
            `open${open} ${card.item} ${name}: ${bottom(b)} vs ${bottom(box)} px; room ${room}, band ${r(band)}, need ${r(need)} px`);
        };
        const parts = pieces.filter(here);
        const pips = parts.filter(v => v.piece!.part === 'pips');
        expect(pips).toHaveLength(5);
        pips.forEach((v, n) => check('pip ' + n, v.rect));
        const pills = parts.filter(v => v.piece!.part === 'pill.pale');
        expect(pills).toHaveLength(i === 2 ? 0 : 1);
        const ink = page.items.flatMap(v => v.kind === 'text' && v.alpha > 0 && v.color.alpha > 0 && here(v) ? [v] : []);
        if (i < 2) {
          const label = ink.filter(v => v.text === words(i ? 'card.element.blight' : 'card.element.holy'));
          expect(label).toHaveLength(1);
          check('pill.pale', pills[0]!.rect);
        }
        expect(ink.length).toBeGreaterThan(0);
        for (const t of ink) check(t.text, t.rect);
      }
    }
    read(0);
    expect(c.act('run.card.tool_banish')).toBe('screen');
    for (const open of [0, 1]) {
      expect([c.ui().handMode, c.ui().handOpen]).toEqual(['banish', open]);
      const row = composed(c).controls.find(v => v.id === 'card:1' && v.enabled && !v.unseen)!;
      expect(c.handRest(row)).toBe(true);
      expect(c.handLift()).toBe('tap');
      expect(c.act(row.id)).toBe(open ? 'input' : 'screen');
      expect(c.step()).toBe(true);
    }
    expect([c.screen().id, hand().banishAsk]).toEqual(['banish_confirm', 1]);
    expect(composed(c).controls.some(v => v.id === 'run.card.cancel' && v.enabled && !v.unseen)).toBe(true);
    expect(c.act('run.card.cancel')).toBe('input');
    expect(c.step()).toBe(true);
    expect(c.replay()!.inputs.map(v => v.type)).toEqual(['banish', 'cancel']);
    read(1);
    expect(faults).toEqual([]);
  }, RIDES_LOOP_MS);
}
