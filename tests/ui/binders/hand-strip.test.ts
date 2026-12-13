// The detail strip of the Level Up hand, its drawing (kit/addenda/037-level-up-is-a-moment.md, rule 4:
// "Everything else a card says today stands on demand and nowhere else: `New` or `Rank {from} to {to}`, every
// stat line, the element, the mount's line, the evolve line, a tool's dimmed reason. On demand is: the detail
// strip, wherever a card or a tool has the focus of a mouse, keys or a controller, on every shape"; rule 8:
// "With keys or a controller on a phone, the detail strip stands where the hint line stands"; the lead's order
// of Dec 6, 2026, 6:12 PM MT: "then the detail strip from ui.handFocus"; his yes of 6:38 PM MT: "the place of
// the strip is read from an element the file names for it; where a file names none, no strip is drawn; for a
// tool the focus draws the plate over the top edge of the tool").
//
// No carried file names the strip's room today (the hand's files are the layout before addendum 037), so the
// room of these tests is laid here from each file's own boxes: under its cards, as wide as their row, twice
// as high as a card's own line, on the cards' own part; and a line of the file's own words inside it, as a
// hint line stands where the strip does.
import { beforeAll, describe, expect, it } from 'vitest';
import type { CardTold } from '../../../src/sim/cards/told';
import type { HandCard, State } from '../../../src/sim/contract/index';
import { factsOf } from '../../../src/sim/weapons/recipes';
import { kids } from '../../../src/ui/bind';
import { bodyLines, partnerLine } from '../../../src/ui/card-lines';
import type { RunUi } from '../../../src/ui/flow';
import { handDetail, handStrip, PANE } from '../../../src/ui/binders/hand-detail';
import type { HandDetail } from '../../../src/ui/binders/hand-detail';
import { bind } from '../../../src/ui/binders/level_up';
import { LINES } from '../../../src/ui/binders/stable';
import type { LayoutElement } from '../../../src/ui/layouts';
import { needOf, widths } from '../../../src/ui/own-words';
import { words } from '../../../src/ui/words';
import { makeCore, toHand } from '../../app/helpers';
import { carried, FAMILIES, G2_READS_FILES_MS, laps, said } from './g2-kit';
import type { Carried } from './g2-kit';

const HAND = 'level_up';
const MOMENT = 'hand_standard';
/** The name a file gives the strip's room, and the name this file gives the line of words it lays inside it. */
const STRIP = 'detail strip';
const HINT = 'hint line';
const NONE = 0;
const ONE = 1;
const DUST = 1 / 100;
const X = 0, Y = 1, W = 2, H = 3;
const STAGE_WORD = 'card.mutation.stage';
const stageName = (id: string): string => `card.mutation.${id}.name`;
const stageLine = (id: string): string => `card.mutation.${id}.line`;

// A whole choice laid a second time, beside its list, is no card of the hand: the hand names it as a pane (src/ui/binders/hand-detail.ts, `PANE`; the keeper's row O2768).
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ') && el.name !== PANE;
const isTool = (el: LayoutElement): boolean => el.kind === 'tool';
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
const right = (el: LayoutElement): number => el.box![X]! + el.box![W]!;
const rect = (el: LayoutElement): { x: number; y: number; width: number; height: number } => ({ x: el.box![X]!, y: el.box![Y]!, width: el.box![W]!, height: el.box![H]! });
const within = (inner: LayoutElement, outer: readonly number[]): boolean =>
  inner.box![X]! >= outer[X]! - DUST && inner.box![Y]! >= outer[Y]! - DUST && right(inner) <= outer[X]! + outer[W]! + DUST && foot(inner) <= outer[Y]! + outer[H]! + DUST;
const plain = (): CardTold => ({ mount: null, ready: false });
/** The lines of words a strip holds, and what they say. */
const linesIn = (strip: LayoutElement): LayoutElement[] => kids(strip).filter((el) => shown(el) && said(el) !== '');
const saidIn = (strip: LayoutElement): string[] => linesIn(strip).map(said);
const sorted = (list: readonly string[]): string[] => [...list].sort();

interface Laid { at: string; of: Carried; elements: LayoutElement[]; cards: LayoutElement[]; tools: LayoutElement[] }
interface Roomed { all: LayoutElement[]; room: LayoutElement; hint: LayoutElement }

describe('the detail strip of the hand: what a card says on demand, in the room the file names, from the fact ui.handFocus', () => {
  let state: State;
  let ui: RunUi;
  let hand: readonly HandCard[];
  let hands: Laid[];
  /** A hand's file with the strip's room laid from its own boxes, and a line of its own words inside the room. */
  const roomed = (h: Laid): Roomed => {
    const all = structuredClone(h.elements).filter((el) => el.name !== STRIP);
    const cards = all.filter((el) => isCard(el) && shown(el));
    const line = cards.flatMap(kids).find((el) => shown(el) && el.box !== undefined && said(el) !== '' && kids(el).length === NONE)!;
    const left = Math.min(...cards.map((el) => el.box![X]!));
    const box = [left, Math.max(...cards.map(foot)), Math.max(...cards.map(right)) - left, line.box![H]! * (ONE + ONE)];
    const room: LayoutElement = { name: STRIP, box: [...box], role: 'read' };
    if (cards[NONE]!.part !== undefined) room.part = cards[NONE]!.part;
    if (cards[NONE]!.slice_pt !== undefined) room.slice_pt = cards[NONE]!.slice_pt;
    const hint: LayoutElement = { ...structuredClone(line), name: HINT, box: [...box] };
    all.push(hint, room);
    return { all, room, hint };
  };
  const ctxOf = (h: Laid): { state: State; file: Carried['file'] } => ({ state, file: h.of.file });
  /** The hand as it was laid, but for the two things a strip may change: whether its room and the line in it are shown. */
  const rest = (all: readonly LayoutElement[]): LayoutElement[] => all.filter((el) => el.name !== STRIP && el.name !== HINT);

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand is open');
    hand = overlay.cards;
    hands = carried(HAND).filter((of) => of.moment === MOMENT).map((of) => {
      const elements = structuredClone(of.file.elements);
      bind(elements, { screen: HAND, state, ui, file: of.file });
      return { at: of.name, of, elements, cards: elements.filter((el) => isCard(el) && shown(el)), tools: elements.filter((el) => isTool(el) && shown(el)) };
    });
  }, G2_READS_FILES_MS);

  it('stands on a hand of the four shapes whose every file lays its cards and its tools', () => {
    for (const family of FAMILIES) expect([family, hands.some((h) => h.of.family === family)]).toEqual([family, true]);
    for (const h of hands) expect([h.at, h.cards.length, h.tools.length > NONE]).toEqual([h.at, hand.length, true]);
  }, G2_READS_FILES_MS);

  it('A FILE THAT NAMES NO ROOM: no strip and no plate is drawn, whatever has the focus, and the hand stands as it was', () => {
    for (const h of hands) {
      const bare = h.elements.filter((el) => el.name !== STRIP);
      for (const focus of [null, undefined, { card: NONE }, { card: hand.length }, { tool: h.tools[NONE]!.name }] as const) {
        const all = structuredClone(bare);
        expect([h.at, focus, handStrip(all, ctxOf(h), focus, plain), all]).toEqual([h.at, focus, null, bare]);
      }
    }
  }, G2_READS_FILES_MS);

  it('NO FOCUS (null or not said), a card that is not laid, a tool the file does not name: the room is not drawn, the line in its place stays, the hand as it was', () => {
    for (const h of hands) {
      for (const focus of [null, undefined, { card: hand.length }, { card: -ONE }, { tool: STRIP }] as const) {
        const { all, room, hint } = roomed(h);
        const was = structuredClone(all);
        expect([h.at, focus, handStrip(all, ctxOf(h), focus, plain)]).toEqual([h.at, focus, null]);
        expect([h.at, focus, shown(room), shown(hint), all.length]).toEqual([h.at, focus, false, true, was.length]);
        expect([h.at, focus, rest(all)]).toEqual([h.at, focus, rest(was)]);
      }
    }
  }, G2_READS_FILES_MS);

  it('A CARD IN FOCUS: the strip is the file\'s room, where the file lays it and as wide, never lower; the line in its place is hidden and the hand under it as it was; it says New or the rank, the element, every stat line and the evolve line, and no word more', () => {
    for (const h of hands) {
      hand.forEach((card, i) => {
        const { all, room, hint } = roomed(h);
        const was = structuredClone(all);
        const laid = structuredClone(room.box!);
        const strip = handStrip(all, ctxOf(h), { card: i }, plain);
        const at = `${h.at} card ${i}`;
        expect([at, strip === room, shown(room), shown(hint), all.length]).toEqual([at, true, true, false, was.length]);
        expect([at, rest(all)]).toEqual([at, rest(was)]);
        expect([at, room.box!.slice(NONE, H)]).toEqual([at, laid.slice(NONE, H)]);
        expect([at, room.box![H]! >= laid[H]! - DUST]).toEqual([at, true]);
        const owed = [
          card.isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: card.rank - ONE, to: card.rank }),
          ...(card.kind === 'weapon' ? [words(`card.element.${factsOf(card.item!)!.element.toLowerCase()}`)] : []),
          ...bodyLines(card.kind, card.item, card.rank, state.meta.level.land).map((l) => words(l.key, l.vars)),
          ...[partnerLine(card.kind, card.item)].flatMap((l) => (l === null ? [] : [words(l.key, l.vars)])),
        ];
        expect([at, sorted(saidIn(room))]).toEqual([at, sorted(owed)]);
      });
    }
  }, G2_READS_FILES_MS);

  it('THE STRIP\'S LINES stand in columns, each whole inside the strip, none over another, each in the lines its words ask in its width', () => {
    let strips = 0;
    let grew = 0;
    const across = new Set<number>();
    for (const h of hands) {
      hand.forEach((_, i) => {
        const { all, room } = roomed(h);
        const laid = room.box![H]!;
        handStrip(all, ctxOf(h), { card: i }, plain);
        const at = `${h.at} card ${i}`;
        const lines = linesIn(room);
        strips += ONE;
        if (room.box![H]! > laid + DUST) grew += ONE;
        across.add(new Set(lines.map((el) => el.box![X]!)).size);
        const inner = [NONE, NONE, room.box![W]!, room.box![H]!];
        expect([at, lines.filter((el) => !within(el, inner)).map((el) => el.name)]).toEqual([at, []]);
        expect([at, lines.filter((a, n) => lines.some((b, m) => m > n && laps(rect(a), rect(b)))).map((el) => el.name)]).toEqual([at, []]);
        // What it is and what it gives stand side by side: more places across than one.
        expect([at, new Set(lines.map((el) => el.box![X]!)).size > ONE]).toEqual([at, true]);
        for (const el of lines) {
          const need = needOf(el, h.of.file);
          if (need === null) continue;
          expect([at, el.name, (el.lines ?? ONE) >= need.lines, el.box![H]! >= need.height - DUST]).toEqual([at, el.name, true, true]);
        }
      });
    }
    console.info(`[hand-strip] ${strips} strips on ${hands.length} files; columns ${sorted([...across].map(String)).join(', ')}; ${grew} higher than the room this test lays`);
  }, G2_READS_FILES_MS);

  it('THE STAGE CARD, WHOLE, in the strip of a card whose pick would bring a new stage of the mount: the stage word above the name, the name above the one line of that stage, in one column', () => {
    for (const [element, stages] of Object.entries(LINES)) {
      stages.forEach((id, n) => {
        const stage = n + ONE;
        for (const h of hands) {
          const { all, room } = roomed(h);
          handStrip(all, ctxOf(h), { card: NONE }, () => ({ mount: { element, stage, id }, ready: false }));
          const at = `${h.at} ${id}`;
          const lines = linesIn(room);
          const [word, name, line] = [words(STAGE_WORD, { n: stage }), words(stageName(id)), words(stageLine(id))].map((w) => lines.find((el) => said(el) === w));
          expect([at, word !== undefined, name !== undefined, line !== undefined]).toEqual([at, true, true, true]);
          expect([at, word!.box![X]!, name!.box![X]!]).toEqual([at, line!.box![X]!, line!.box![X]!]);
          expect([at, foot(word!) <= name!.box![Y]! + DUST, foot(name!) <= line!.box![Y]! + DUST]).toEqual([at, true, true]);
          expect([at, lines.filter((el) => !within(el, [NONE, NONE, room.box![W]!, room.box![H]!])).map((el) => el.name)]).toEqual([at, []]);
        }
      });
    }
  }, G2_READS_FILES_MS);

  it('A TOOL IN FOCUS: the plate over the tool\'s top edge, as a finger at rest draws it, laid last; the room is not drawn and the line in its place stays', () => {
    for (const h of hands) {
      for (const tool of h.tools) {
        const focus: HandDetail = { tool: tool.name };
        const { all, room, hint } = roomed(h);
        const was = structuredClone(all);
        const plate = handStrip(all, ctxOf(h), focus, plain);
        // The finger's hand is the same hand with the room not drawn: a tool's plate rests on the borders of what
        // is drawn about it (the caption's rest), and a room that is drawn is one of them.
        const by = structuredClone(was);
        for (const el of by) if (el.name === STRIP) el.hidden = true;
        const finger = handDetail(by, ctxOf(h), focus, plain);
        expect([h.at, tool.name, finger !== null, plate]).toEqual([h.at, tool.name, true, finger]);
        expect([h.at, tool.name, all[all.length - ONE] === plate, all.length, shown(room), shown(hint)]).toEqual([h.at, tool.name, true, was.length + ONE, false, true]);
        expect([h.at, tool.name, rest(all.slice(NONE, -ONE))]).toEqual([h.at, tool.name, rest(was)]);
      }
    }
  }, G2_READS_FILES_MS);
});
