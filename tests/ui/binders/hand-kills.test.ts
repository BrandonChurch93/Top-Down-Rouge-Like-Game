// THE KILLS ON A HAND WHOSE FILE HOLDS THE TOP OF THE HUD ONLY TO THE GOLD (row O3455 of the keeper's list; the
// lead's order sh3bj of Dec 12, 2026: on the upright phone the Level up hand shows the level, the bar, the clock
// and the gold of the ride and nothing of its kills; kit/addenda/037-level-up-is-a-moment.md, rule 7: "Health,
// gold, kills and Pause stay where they are, dimmed").
//
// WHAT STOOD: the HUD's own files of the upright phone lay the kills under the gold (a plate, an icon, the
// figure). The hand's files of that family, at the Text sizes at which they show the HUD's top at all, hold
// every piece of it to the gold and stop there: the place of the kills is bare on every hand, though nothing of
// the hand stands on it.
//
// WHAT IS HELD HERE, one clause a thing, on every carried file of the hand, bound by the hand's own binder on
// the first hand of a new account's first ride (the real loop, tests/app/helpers `toHand`), in each of the
// hand's three modes:
//   1. the files this test stands on;
//   2. a hand that shows the gold at the HUD's place and carries no kills shows the kills its HUD's file holds
//      (THE RED CLAUSE);
//   3. each piece at the place the HUD's own file gives it, and in the hand's list where the gold is: over the
//      hand's dim layer, as the hand's own file lays the gold (how the top is lit is the file's, not held here);
//   4. each piece says what the HUD's own binder says of it for the same ride;
//   5. no piece of the kills meets a piece the hand draws; where one would, none is laid (all or none). A piece
//      that holds others and draws nothing of its own (the panel's crest: two sprigs and a seal) is asked by
//      what it holds: its own box is the bound of those and reaches where none of them is drawn;
//   6. the kills are never shown twice, and never without the gold beside which the HUD lays them;
//   7. the words LEVEL UP begin their fall under the kills, as they begin it under the gold (the hand's own
//      measure of the room over the words, src/ui/binders/hand-parts.ts `handWordsDrop`): the mark of the strike
//      meets no piece of the kills.
//   8. what a hand's file owes is found once and kept (the hand is bound on every picture it stands): the
//      first binding of a file and each later one lay the same pieces at the same places, each binding copies
//      of its own, and a later binding says the figure of the ride as it then stands, not the first's.
//   9. THE HALF OF 5 NO CARRIED FILE ASKS TODAY (no hand's file draws a piece at the kills' place): a hand's
//      file as carried with one piece more, a copy of a piece it draws set at the place of the HUD's kills, is
//      laid none of the kills; the same file as a file of its own without that piece is laid them all.
//  10. UNDER THE ASK TO BANISH the hand below is the hand the player holds (src/ui/binders/level_up.ts
//      `bindBanish`): an ask's file that shows the gold at the HUD's place and carries no kills shows them as the
//      hand before it did, said as the HUD says them, over the hand's dim and under the ask's own layer.
// A mark of the moment's paint (src/ui/hand-moment.ts `HAND_DEPTHS`) lays nothing (src/ui/binders/level_up.ts
// `layPaint`: "A mark lays nothing") and is no piece the hand draws.
// No number of the game and no word of it is typed: the pieces, their places and what they say are the files'
// and the binders' own.
import '../fit/limit-loop';
import { beforeAll, describe, expect, it } from 'vitest';
import type { State } from '../../../src/sim/contract/index';
import { bindHud } from '../../../src/ui/bind';
import { HAND_SCREEN } from '../../../src/ui/binders/first-hand-lesson';
import { screens as HUD_SCREENS } from '../../../src/ui/binders/hud';
import { bind, screens as HAND_SCREENS } from '../../../src/ui/binders/level_up';
import { HAND_DEPTHS } from '../../../src/ui/hand-moment';
import type { RunUi } from '../../../src/ui/flow';
import type { LayoutElement } from '../../../src/ui/layouts';
import { makeCore, toHand } from '../../app/helpers';
import { RIDES_LOOP_MS } from '../fit/patience';
import { carried } from './g2-kit';
import type { Carried } from './g2-kit';

/** The pieces of the kills and of the gold of the HUD's top, as every file that holds them names them (src/ui/bind.ts `bindHud`). */
const KILLS = /^kills( .*)?$/;
const GOLD = /^gold( .*)?$/;
/** The files of the hand itself among those of its screen (src/ui/binders/first-hand-lesson.ts, the hand's own files). */
const HAND_FILE = /^hand_/;
/** The modes of a hand (src/ui/flow.ts `RunUi.handMode`): the choice, and the two pick steps. */
const MODES: readonly RunUi['handMode'][] = ['pick', 'hold', 'banish'];
/** One kill more: a count's own step, no number of the game. */
const ONE_MORE = 1;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
const meet = (a: readonly number[], b: readonly number[]): boolean => a[X]! < b[X]! + b[W]! && b[X]! < a[X]! + a[W]! && a[Y]! < b[Y]! + b[H]! && b[Y]! < a[Y]! + a[H]!;
/** What a piece that draws nothing of its own may say: its name, its place, what it holds, and how it is pinned and read. */
const PLACES: ReadonlySet<string> = new Set(['name', 'box', 'children', 'bleed', 'pin', 'role']);
/** A piece that holds others and draws nothing of its own: its box is the bound of what it holds, wider than any of them. */
const holdsOnly = (el: LayoutElement): boolean => (el.children ?? []).length > 0 && Object.keys(el).every((key) => PLACES.has(key));
/** The marks of the moment's paint: names of a depth, which lay nothing. */
const MARKS: ReadonlySet<string> = new Set(Object.values(HAND_DEPTHS));
/** The box of the piece of a name, in the window's own measure, wherever the list holds it; null where it holds none with a box. */
function placeOf(list: readonly LayoutElement[], name: string, left = 0, top = 0): number[] | null {
  for (const el of list) {
    if (el.box === undefined) continue;
    const at = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
    if (el.name === name) return at;
    const within = placeOf(el.children ?? [], name, at[X], at[Y]);
    if (within !== null) return within;
  }
  return null;
}
/** The boxes of what a shown element draws, of itself and of what it holds, each in the window's own measure. */
function boxesOf(el: LayoutElement, left = 0, top = 0): number[][] {
  if (el.hidden === true || el.box === undefined || MARKS.has(el.name)) return [];
  const at = [left + el.box[X]!, top + el.box[Y]!, el.box[W]!, el.box[H]!];
  return [...(holdsOnly(el) ? [] : [at]), ...(el.children ?? []).flatMap((kid) => boxesOf(kid, at[X], at[Y]))];
}
const shownOf = (elements: readonly LayoutElement[], name: RegExp): LayoutElement[] => elements.filter((el) => name.test(el.name) && el.hidden !== true);
/** A thing as it is written: two that say the same are written the same. */
const said = (thing: unknown): string => JSON.stringify(thing) ?? '';

/** One carried file of the hand, bound once: what it shows of the kills. */
interface Case {
  at: string;
  /** The carried file's name. */
  file: string;
  family: string;
  size: string;
  /** The pieces of the kills and of the gold the hand's file itself carries. */
  own: string[];
  ownGold: LayoutElement[];
  /** The pieces of the kills shown after the bind, as bound, and where the first of them lies in the list. */
  kills: LayoutElement[];
  /** Where the dim lies in the bound list, and the places of the shown pieces of the kills in it. */
  dim: number;
  /** Where the last layer that dims lies in the bound list: the hand's own on a hand, the ask's on an ask. */
  lastDim: number;
  places: number[];
  /** The kills and the gold as the HUD's own binder says them on the HUD's own file of this family and Text size. */
  hudKills: LayoutElement[];
  hudGold: LayoutElement[];
  /** The names of the shown pieces of the hand, over its dim, that a shown piece of the kills meets. */
  met: string[];
  /** The names of the shown pieces of the hand, over its dim, that the HUD's kills would meet at the HUD's place. */
  wouldMeet: string[];
  /** Where the words begin their fall (the mark of the strike), in the window's own measure; null where the hand lays no such mark. */
  strike: number[] | null;
}

const HUDS = carried(HUD_SCREENS[0]);
const HANDS = carried(HAND_SCREEN).filter((c) => HAND_FILE.test(c.name));
/** The ask to banish, the hand's other screen (src/ui/binders/level_up.ts `screens`), and the first card of a hand. */
const ASK_SCREEN = HAND_SCREENS.find((screen) => screen !== HAND_SCREEN)!;
const ASKS = carried(ASK_SCREEN);
const FIRST_CARD = 0;

function caseOf(of: Carried, state: State, ui: RunUi, word: string, screen: string = HAND_SCREEN): Case {
  const elements = structuredClone(of.file.elements);
  bind(elements, { screen, state, ui, file: of.file });
  const hudKills: LayoutElement[] = [];
  const hudGold: LayoutElement[] = [];
  for (const file of HUDS.filter((c) => c.family === of.family && c.size === of.size)) {
    const bound = structuredClone(file.file.elements);
    bindHud(bound, state);
    for (const el of bound) {
      if (KILLS.test(el.name) && !hudKills.some((k) => k.name === el.name)) hudKills.push(el);
      if (GOLD.test(el.name) && !hudGold.some((g) => g.name === el.name)) hudGold.push(el);
    }
  }
  const kills = shownOf(elements, KILLS);
  const dim = elements.findIndex((el) => el.dim !== undefined);
  const pieces = elements.slice(dim + 1).filter((el) => !KILLS.test(el.name));
  const meets = (list: readonly LayoutElement[]): string[] => pieces.filter((el) => boxesOf(el).some((box) => list.some((k) => meet(k.box!, box)))).map((el) => el.name);
  return {
    at: `${of.name} ${word}`,
    file: of.name,
    family: of.family,
    size: of.size,
    own: of.file.elements.filter((el) => KILLS.test(el.name)).map((el) => el.name),
    ownGold: of.file.elements.filter((el) => GOLD.test(el.name)),
    kills,
    dim,
    lastDim: elements.map((el) => el.dim !== undefined).lastIndexOf(true),
    places: kills.map((el) => elements.indexOf(el)),
    hudKills,
    hudGold,
    met: meets(kills),
    wouldMeet: meets(hudKills),
    strike: placeOf(elements, HAND_DEPTHS.strike),
  };
}

describe('the kills on a hand whose file holds the HUD\'s top only to the gold (O3455; addendum 037, rule 7)', () => {
  let cases: Case[];
  /** The hand shows the gold where the HUD's own file lays it. */
  const goldAsHud = (c: Case): boolean => c.hudGold.length > 0 && said(c.ownGold.map((el) => [el.name, el.box])) === said(c.hudGold.map((el) => [el.name, el.box]));
  /** The cases the row is about: the gold at the HUD's place, no kills carried, the HUD's kills clear of the hand. */
  let owed: Case[];
  /** The same, but a piece of the HUD's kills would meet a piece the hand shows: none is owed there (all or none). */
  let lapped: Case[];
  /** The ride on its first hand, and what the app tells of it. */
  let ride: State;
  let rideUi: RunUi;
  beforeAll(() => {
    const core = makeCore();
    toHand(core);
    const state = core.state()!;
    const facts = core.ui();
    ride = state;
    rideUi = facts;
    cases = HANDS.flatMap((of) => MODES.map((handMode) => caseOf(of, state, { ...facts, handMode } as RunUi, handMode ?? '')));
    const bare = cases.filter((c) => c.own.length === 0 && c.hudKills.length > 0 && goldAsHud(c));
    owed = bare.filter((c) => c.wouldMeet.length === 0);
    lapped = bare.filter((c) => c.wouldMeet.length > 0);
  }, RIDES_LOOP_MS);

  it('1. the files this test stands on: hands that show the gold at the HUD\'s place and carry no kills, a HUD\'s file with its kills beside each; and hands whose own file carries the kills', () => {
    expect(owed.length).toBeGreaterThan(0);
    expect(cases.filter((c) => c.own.length > 0).length).toBeGreaterThan(0);
    // Every family that has such a hand has one on which the kills stand clear.
    expect(new Set(owed.map((c) => c.family))).toEqual(new Set([...owed, ...lapped].map((c) => c.family)));
    // The HUD lays the kills as it lays the gold: a piece for a piece.
    expect(owed.filter((c) => c.hudKills.length !== c.hudGold.length).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('2. a hand that shows the gold at the HUD\'s place and carries no kills shows the pieces of the kills that its HUD\'s own file holds, each once', () => {
    const faults = owed.filter((c) => said(c.kills.map((el) => el.name)) !== said(c.hudKills.map((el) => el.name))).map((c) => `${c.at}: ${c.kills.length} of ${c.hudKills.length} pieces shown`);
    expect(faults).toEqual([]);
  }, RIDES_LOOP_MS);

  it('3. each piece of the kills stands at the place the HUD\'s own file gives it (rule 7: "stay where they are"), and over the hand\'s dim layer in its list, as the hand\'s file lays the gold', () => {
    const laid = owed.filter((c) => c.kills.length > 0);
    expect(laid.length).toBeGreaterThan(0);
    expect(laid.flatMap((c) => c.kills.filter((el) => said(el.box) !== said(c.hudKills.find((k) => k.name === el.name)?.box)).map((el) => `${c.at}: ${el.name} at ${said(el.box)}`))).toEqual([]);
    expect(laid.filter((c) => c.dim < 0 || c.places.some((place) => place <= c.dim)).map((c) => `${c.at}: the dim at ${c.dim}, the kills at ${c.places.join(', ')}`)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('4. each piece of the kills says what the HUD\'s own binder says of it for the same ride: its plate, its icon, the ride\'s own figure', () => {
    const laid = owed.filter((c) => c.kills.length > 0);
    expect(laid.length).toBeGreaterThan(0);
    expect(laid.flatMap((c) => c.kills.filter((el) => said(el) !== said(c.hudKills.find((k) => k.name === el.name))).map((el) => `${c.at}: ${el.name} says ${said(el)}`))).toEqual([]);
  }, RIDES_LOOP_MS);

  it('5. no piece of the kills meets a shown piece of the hand over its dim; where one would, none is laid: all the pieces or none', () => {
    const laid = owed.filter((c) => c.kills.length > 0);
    expect(laid.length).toBeGreaterThan(0);
    expect(cases.filter((c) => c.met.length > 0).map((c) => `${c.at}: ${c.met.join(', ')}`)).toEqual([]);
    expect(lapped.filter((c) => c.kills.length > 0).map((c) => `${c.at}: ${c.kills.length} pieces over ${c.wouldMeet.join(', ')}`)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('6. the kills are never shown twice and never without the gold: a hand whose file carries them shows its own and no other; a hand that does not show the gold at the HUD\'s place shows none it does not carry', () => {
    const asCarried = cases.filter((c) => c.own.length > 0 || !goldAsHud(c));
    expect(asCarried.length).toBeGreaterThan(0);
    expect(asCarried.filter((c) => said(c.kills.map((el) => el.name)) !== said(c.own)).map((c) => c.at)).toEqual([]);
    expect(cases.filter((c) => new Set(c.kills.map((el) => el.name)).size !== c.kills.length).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('7. the words LEVEL UP begin their fall under the kills: where the hand lays the mark of the strike, it meets no piece of the kills', () => {
    const struck = owed.filter((c) => c.kills.length > 0 && c.strike !== null);
    expect(struck.length).toBeGreaterThan(0);
    expect(struck.filter((c) => c.kills.some((el) => meet(el.box!, c.strike!))).map((c) => `${c.at}: the strike at ${said(c.strike)}`)).toEqual([]);
  }, RIDES_LOOP_MS);

  it('8. what a file owes is found once and kept: the first binding of a file and each later one lay the same pieces at the same places, each copies of its own; a later binding says the ride\'s figure as it then stands', () => {
    // The cases of one file stand in the order they were bound: the first asked the file, the later ones read what was kept.
    const byFile = new Map<string, Case[]>();
    for (const c of owed) byFile.set(c.file, [...(byFile.get(c.file) ?? []), c]);
    const later = [...byFile.values()].filter((list) => list.length > 1);
    expect(later.length).toBeGreaterThan(0);
    const places = (c: Case): string => said(c.kills.map((el) => [el.name, el.box, c.places]));
    expect(later.filter(([first, ...rest]) => rest.some((c) => c.kills.length === 0 || places(c) !== places(first!))).map(([first]) => first!.file)).toEqual([]);
    expect(later.filter((list) => new Set(list.flatMap((c) => c.kills)).size !== list.flatMap((c) => c.kills).length).map(([first]) => first!.file)).toEqual([]);
    // The ride goes on: one kill more, and the file bound again.
    const of = HANDS.find((hand) => hand.name === later[0]![0]!.file)!;
    const on: State = { ...ride, stats: { ...ride.stats, kills: ride.stats.kills + ONE_MORE } };
    const again = caseOf(of, on, { ...rideUi, handMode: MODES[0] } as RunUi, 'one kill more');
    expect(again.kills.length).toBe(again.hudKills.length);
    expect(said(again.kills)).toBe(said(again.hudKills));
    expect(said(again.kills)).not.toBe(said(later[0]![0]!.kills));
  }, RIDES_LOOP_MS);

  it('9. a piece the hand draws at the place of the kills: none of the kills is laid on that hand, and all of them on the same file without that piece', () => {
    const of = HANDS.find((hand) => hand.name === owed[0]!.file)!;
    const dim = of.file.elements.findIndex((el) => el.dim !== undefined);
    // A piece the file itself draws over its dim, no holder and no mark, neither of the gold nor of the kills.
    const drawn = of.file.elements.slice(dim + 1).find((el) => el.box !== undefined && el.hidden !== true && (el.children ?? []).length === 0 && !MARKS.has(el.name) && !KILLS.test(el.name) && !GOLD.test(el.name));
    expect(drawn).toBeDefined();
    const at = owed[0]!.hudKills[0]!.box!;
    const more: LayoutElement = { ...structuredClone(drawn!), name: `${drawn!.name} ${drawn!.name}`, box: [...at] as LayoutElement['box'] };
    const ui = { ...rideUi, handMode: MODES[0] } as RunUi;
    const lapping = caseOf({ ...of, file: { ...of.file, elements: [...of.file.elements, more] } }, ride, ui, more.name);
    expect(lapping.wouldMeet).toContain(more.name);
    expect(lapping.kills).toEqual([]);
    const clear = caseOf({ ...of, file: { ...of.file } }, ride, ui, of.name);
    expect(clear.wouldMeet).toEqual([]);
    expect(clear.kills.length).toBe(clear.hudKills.length);
    expect(clear.kills.length).toBeGreaterThan(0);
  }, RIDES_LOOP_MS);

  it('10. under the ask to banish the hand below shows the kills as the hand before it: an ask\'s file that shows the gold at the HUD\'s place and carries none shows the HUD\'s, said as the HUD says them, over the hand\'s dim and under the ask\'s own layer', () => {
    const overlay = ride.run.overlay;
    expect(overlay).not.toBeNull();
    const asked = { ...ride, run: { ...ride.run, overlay: { ...overlay, banishAsk: FIRST_CARD } } } as State;
    const asks = ASKS.map((of) => caseOf(of, asked, rideUi, ASK_SCREEN, ASK_SCREEN));
    const bare = asks.filter((c) => c.own.length === 0 && c.hudKills.length > 0 && goldAsHud(c));
    expect(bare.length).toBeGreaterThan(0);
    expect(bare.filter((c) => said(c.kills) !== said(c.hudKills)).map((c) => `${c.at}: ${c.kills.length} of ${c.hudKills.length} pieces`)).toEqual([]);
    expect(bare.filter((c) => c.lastDim <= c.dim || c.places.some((place) => place <= c.dim || place >= c.lastDim)).map((c) => `${c.at}: the layers at ${c.dim} and ${c.lastDim}, the kills at ${c.places.join(', ')}`)).toEqual([]);
    // ROW O4185 (the keeper's; sweep sheet 054, a wanting guard): were no ask's file to carry the kills, the first line after the next note would ask nothing.
    expect(asks.filter((c) => c.own.length > 0).length, 'the asks whose own file carries the kills').toBeGreaterThan(0);
    // As on the hand: an ask that carries the kills shows its own and no other, and none shows a piece twice.
    expect(asks.filter((c) => c.own.length > 0 && said(c.kills.map((el) => el.name)) !== said(c.own)).map((c) => c.at)).toEqual([]);
    expect(asks.filter((c) => new Set(c.kills.map((el) => el.name)).size !== c.kills.length).map((c) => c.at)).toEqual([]);
  }, RIDES_LOOP_MS);
});
