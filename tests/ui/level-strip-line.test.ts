// THE HAND'S BINDER CALLS THE DETAIL STRIP (kit/addenda/037, rule 4: "the detail strip, wherever a card or a
// tool has the focus of a mouse, keys or a controller, on every shape"; the lead's word of Dec 6, 2026,
// 6:48 PM MT: "the call line in level_up.ts is yours"; the second screens helper's drawer,
// src/ui/binders/hand-detail.ts `handStrip`, handed in at f2bdee97).
//
// The drawer is held by its owner's own tests (tests/ui/binders/hand-strip.test.ts). Held here is the ONE
// LINE: the hand bound by the page's own binder (src/ui/binders/level_up.ts `bind`) with the fact
// `ui.handFocus` is the hand bound with no focus and then given to `handStrip`, on every carried file of the
// hand at rest; and with no focus the room a file names is not drawn.
// No carried file names the strip's room today (the hand's files are the layout before addendum 037), so the
// room is laid here from each file's own boxes, as the drawer's own tests lay it.
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../src/sim/contract/index';
import { kids } from '../../src/ui/bind';
import { handStrip } from '../../src/ui/binders/hand-detail';
import type { HandDetail } from '../../src/ui/binders/hand-detail';
import { bind } from '../../src/ui/binders/level_up';
import type { RunUi } from '../../src/ui/flow';
import type { LayoutElement } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { makeCore, toHand } from '../app/helpers';
import { carried, FAMILIES, said } from './binders/g2-kit';
import type { Carried } from './binders/g2-kit';

/** This test reads the carried files of the hand: its own limit, in ms. */
const READS_FILES_MS = 60_000;
const HAND = 'level_up';
const MOMENT = 'hand_standard';
/** The name a file gives the strip's room (the second screens helper's word of 6:38 PM MT, built on). */
const STRIP = 'detail strip';
const NONE = 0;
const ONE = 1;
const X = 0, Y = 1, W = 2, H = 3;
const isCard = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const shown = (el: LayoutElement): boolean => el.hidden !== true;
const foot = (el: LayoutElement): number => el.box![Y]! + el.box![H]!;
const right = (el: LayoutElement): number => el.box![X]! + el.box![W]!;

/** A hand's file with the strip's room laid from its own boxes: under its cards, as wide as their row, twice as high as a card's own line. */
function roomed(of: Carried): LayoutElement[] {
  const all = structuredClone(of.file.elements).filter((el) => el.name !== STRIP);
  const cards = all.filter((el) => isCard(el) && shown(el));
  const line = cards.flatMap(kids).find((el) => shown(el) && el.box !== undefined && said(el) !== '' && kids(el).length === NONE)!;
  const left = Math.min(...cards.map((el) => el.box![X]!));
  const room: LayoutElement = { name: STRIP, box: [left, Math.max(...cards.map(foot)), Math.max(...cards.map(right)) - left, line.box![H]! * (ONE + ONE)], role: 'read' };
  if (cards[NONE]!.part !== undefined) room.part = cards[NONE]!.part;
  if (cards[NONE]!.slice_pt !== undefined) room.slice_pt = cards[NONE]!.slice_pt;
  all.push(room);
  return all;
}

describe('the hand\'s binder calls the detail strip with the fact ui.handFocus', () => {
  let state: State;
  let ui: RunUi;
  let files: Carried[];
  const bound = (of: Carried, focus: HandDetail | null): LayoutElement[] => {
    const all = roomed(of);
    bind(all, { screen: HAND, state, ui: { ...ui, handFocus: focus } as RunUi, file: of.file });
    return all;
  };
  const roomOf = (all: LayoutElement[]): LayoutElement => all.find((el) => el.name === STRIP)!;

  beforeAll(async () => {
    await widths();
    const core = makeCore();
    toHand(core);
    state = core.state()!;
    ui = core.ui();
    files = carried(HAND).filter((of) => of.moment === MOMENT);
  }, READS_FILES_MS);

  it('stands on a hand of the four shapes', () => {
    for (const family of FAMILIES) expect([family, files.some((of) => of.family === family)]).toEqual([family, true]);
  }, READS_FILES_MS);

  it('NO FOCUS: the room a file names is not drawn', () => {
    for (const of of files) expect([of.name, shown(roomOf(bound(of, null)))]).toEqual([of.name, false]);
  }, READS_FILES_MS);

  it('A CARD IN FOCUS: the hand is the hand with no focus, then given to handStrip; the room is drawn and says the card', () => {
    const overlay = state.run.overlay!;
    if (overlay.kind !== 'hand') throw new Error('no hand is open');
    for (const of of files) for (const card of overlay.cards.keys()) {
      const focus: HandDetail = { card };
      const want = bound(of, null);
      handStrip(want, { state, file: of.file }, focus);
      const got = bound(of, focus);
      expect([of.name, card, shown(roomOf(got)), kids(roomOf(got)).some((el) => shown(el) && said(el) !== '')]).toEqual([of.name, card, true, true]);
      expect([of.name, card, got]).toEqual([of.name, card, want]);
    }
  }, READS_FILES_MS);

  it('A TOOL IN FOCUS: the hand is the hand with no focus, then given to handStrip', () => {
    for (const of of files) {
      const tool = bound(of, null).find((el) => el.kind === 'tool' && shown(el))!;
      const focus: HandDetail = { tool: tool.name };
      const want = bound(of, null);
      handStrip(want, { state, file: of.file }, focus);
      expect([of.name, bound(of, focus)]).toEqual([of.name, want]);
    }
  }, READS_FILES_MS);
});
