// THE CHEST'S CHOICE OF TWO CHANGES (`evolve_fuse_choice`), IN THE FOUR WINDOWS AT EACH TEXT SIZE: EVERY WORD OF
// THE CARDS STANDS WHOLE, EVERY CONTROL TAKES A FINGER ON A BOX OF THE KIT'S LEAST SIZE, AND THE CHANGE A TAP
// CHOSE IS THE ONE THE CHEST HOLDS (the keeper's lot of Dec 11, 2026, 11:13 PM MT: "does every word of both
// cards stand whole, does each control take a tap on a box of the kit's least size, does the choice made by a
// tap hold ... Where a thing fails: the failing test first on a head one over main, inside your files").
//
// WHAT IS READ, on the page's core: a ride just begun whose build is given by hand two weapons at the last rank
// (and the relics that make them ready), so that the rules' own door (src/sim/weapons/recipes.ts `readyIn`) says
// exactly two changes ready, and a chest open at its choice of those two, laid on the state by hand. The beds:
// every weapon of the data that evolves, beside the next one (each Evolution is seen), and every Fusion of the
// data beside the Evolution of its first parent that evolves (each Fusion is seen). The order of the two cards
// is the rules', never the test's.
// (1) THE WORDS. The file the page lays is bound as the page binds it (src/ui/bound.ts `bound`), and every word
//     of every card of it is judged in its own box by the measure the carried files themselves are held to
//     (tests/ui/fit/measure.ts `judge`: the lines the words take in the box's width, against the box's height).
//     Beside it, on the composed screen: no word on a card is cut by a window (`clip`) and each lies in a card.
// (2) THE FINGER, on the three shapes a finger presses (`TOUCH_FAMILIES`): every live control's hit box is at
//     least the shape's least touch size (`touchMin`, src/data/ui/rules.json), and no two controls of two names
//     lie over one another (the pane and the row of one change carry one name: they are one control).
// (3) THE TAP, as the page sends it (src/app/game.ts l.1805 to l.1806; `Core.handRest`, `Core.handLift`): each
//     card tapped until the rules are told a change (once, or twice where a first tap should only open it:
//     that question is the head agent/land-8-o2926-test's, not this file's); the change told is the
//     card's own and no other, and the chest's summary holds that one change.
// NOT READ HERE: the pixels (how the painter breaks a name over its lines is not asked of the painter; the
// measure's own breaking is used); the pictures of a card; a choice of one change or of three and more; keys and
// a controller; the built page.
// No number of the game is typed: sizes, windows, weapons, relics and the least touch size are the data's.
import { describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { settingNumber, weapons } from '../../../src/data/index';
import { fusions } from '../../../src/data/weapons';
import { dropOdds } from '../../../src/sim/chests/index';
import type { ChestOverlay, Slot } from '../../../src/sim/contract/index';
import { factsOf, readyIn } from '../../../src/sim/weapons/recipes';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { LayoutElement } from '../../../src/ui/layouts';
import { saidBy } from '../../../src/ui/own-words';
import { FAMILIES, TOUCH_FAMILIES, textScales, touchMin } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { SEED, composed, layoutFile, windowOf } from '../../app/helpers';
import { judge } from '../../ui/fit/measure';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const CHOICE = 'evolve_fuse_choice';
const RIDE = 'menu.title.ride';
const CARD = 'card:';
/** Whose chest the bed lays; its places are the fewest the data's odds name for it (`dropOdds`). */
const SOURCE = 'elite';
/** The prompt of the contract a change taken is told by (src/app/core.ts: `chestChoice`). */
const TAKEN = 'chestChoice';
/** The stage of the chest after a choice (src/sim/chests/index.ts `choose`). */
const AFTER = 'summary';
const NONE = [].length;
const ONE = [CHOICE].length;
/** The changes of the choice: two, the moment's own name (`choice_two_changes`), as tests/app/chest-show/choice-badge.test.ts has it. */
const TWO = 2;
/** Less than this is the arithmetic's own. */
const HAIR = 1e-6;
/** Half a pixel and a hair: a word's box against its card's, both set on halves of a pixel. */
const HALF_PX = ONE / TWO + HAIR;
/** How many faults a red test shows of all it found. */
const SHOWN = 6;
/** A red test's own words: the count, then the first of the faults, a line each. */
const shown = (count: string, faults: string[]): string => [count, ...faults.slice(NONE, SHOWN)].join('\n');

const sized = showcase.windows as unknown as Record<string, { width?: number } | string>;
/** The judged windows, by the showcase. */
const WINDOWS = Object.keys(sized).filter((name) => typeof sized[name] === 'object');
const SCALES = textScales();

/** A build that makes exactly two changes ready: its weapons, its relics, and what it is for. */
interface Pair { weapons: string[]; relics: string[]; what: string }
const EVOLVES = Object.keys(weapons).filter((id) => factsOf(id) !== undefined);
const PAIRS: Pair[] = [
  ...EVOLVES.map((id, i): Pair => {
    const next = EVOLVES[(i + ONE) % EVOLVES.length]!;
    return { weapons: [id, next], relics: [factsOf(id)!.relic, factsOf(next)!.relic], what: `${id} and ${next}` };
  }),
  ...Object.keys(fusions).flatMap((id): Pair[] => {
    const parents = fusions[id]?.parents ?? [];
    const first = parents.find((p) => factsOf(p) !== undefined);
    return first === undefined ? [] : [{ weapons: [...parents], relics: [factsOf(first)!.relic], what: `${first} and the fusion ${id}` }];
  }),
];

/** A first ride with a chest open at its choice of a pair's changes, taking presses, in a window at a Text size. */
function atChoice(window: string, scale: number, pair: Pair): { core: Core; changes: string[] } {
  const core = createCore({ window: windowOf(window), seed: SEED });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  const since = state.build.weapons[NONE]!.since;
  const held = (item: string): Slot => ({ item, rank: settingNumber('rank_cap'), form: 'base', since, own: {} });
  state.build.weapons = pair.weapons.map(held);
  state.build.relics = pair.relics.map(held);
  const changes = readyIn(state.build).map((recipe) => recipe.into);
  const id = state.field.chests.length;
  state.field.chests.push({ id, pos: { ...state.rider.pos }, source: SOURCE, baseGold: NONE, opened: true, touched: false });
  const overlay: ChestOverlay = { kind: 'chest', chestId: id, stage: 'choice', count: dropOdds(state, SOURCE)[NONE]!.count, choices: [...changes], places: [], redraws: NONE, inputFrom: state.run.gateTick };
  state.run.overlay = overlay;
  return { core, changes };
}

/** A change of a file, by the composing's own names: `card <name>`, a row. */
const isChange = (el: LayoutElement): boolean => el.role === 'row' && el.name.startsWith('card ');
const changesOf = (elements: LayoutElement[]): LayoutElement[] => elements.flatMap((el) => (isChange(el) ? [el] : changesOf(el.children ?? [])));
/** Every shown element under a list of elements, with the way to it. */
function* shownUnder(elements: LayoutElement[], way: string): Generator<{ el: LayoutElement; way: string }> {
  for (const el of elements) {
    if (el.hidden === true) continue;
    yield { el, way: `${way} / ${el.name}` };
    yield* shownUnder(el.children ?? [], `${way} / ${el.name}`);
  }
}
const inside = (inner: Rect, outer: Rect, hair: number): boolean => inner.x >= outer.x - hair && inner.y >= outer.y - hair && inner.x + inner.width <= outer.x + outer.width + hair && inner.y + inner.height <= outer.y + outer.height + hair;
const cross = (a: Rect, b: Rect): boolean => a.x < b.x + b.width - HAIR && b.x < a.x + a.width - HAIR && a.y < b.y + b.height - HAIR && b.y < a.y + a.height - HAIR;
/** The changes the rules were told taken, in their order (null is Not now). */
const taken = (core: Core): (string | null)[] => core.replay()!.inputs.flatMap((input) => (input.type === 'prompt' && input.prompt === TAKEN ? [input.choice] : []));
/** A tap as the page sends it: the landing asked of the core; held back, its lift; the control acted; one step. */
function tap(core: Core, position: number): boolean {
  const found = composed(core).controls.find((c) => c.id === `${CARD}${position}`);
  if (found === undefined) return false;
  if (core.handRest({ id: found.id, name: found.name })) core.handLift();
  core.act(found.id);
  core.step();
  return true;
}

/** What one window at one Text size showed over every bed. */
interface Found {
  family: string; beds: number; unready: string[]; seen: Set<string>;
  words: number; low: string[]; lowBeds: Set<string>; cut: string[];
  touched: number; small: string[]; over: string[];
  taps: number; lost: string[];
}
const FOUND = new Map<string, Found>();
function read(window: string, scale: number): Found {
  const key = `${window} ${scale}`;
  const had = FOUND.get(key);
  if (had !== undefined) return had;
  const found: Found = { family: '', beds: NONE, unready: [], seen: new Set(), words: NONE, low: [], lowBeds: new Set(), cut: [], touched: NONE, small: [], over: [], taps: NONE, lost: [] };
  FOUND.set(key, found);
  for (const pair of PAIRS) {
    const { core, changes } = atChoice(window, scale, pair);
    const moment = core.screen().moment;
    // The bed proves itself: exactly two changes ready by the rules, and the screen is the choice.
    if (changes.length !== TWO || core.screen().id !== CHOICE || moment === null || moment === undefined) { found.unready.push(`${pair.what}: ${changes.length} ready, ${JSON.stringify(core.screen())}`); continue; }
    found.beds += ONE;
    for (const change of changes) found.seen.add(change);
    const family = core.layout().family;
    found.family = family;
    // (1) The words, each in its own box.
    const file = bound(CHOICE, layoutFile(CHOICE, moment, family, scale), core.state()!, core.ui(), true);
    for (const card of changesOf(file.elements)) for (const { el, way } of shownUnder(card.children ?? [], card.name)) {
      const said = saidBy(el);
      if (said === '' || el.box === undefined || el.size === undefined) continue;
      found.words += ONE;
      const judged = judge(el, file, said);
      if (judged.fits) continue;
      found.lowBeds.add(pair.what);
      found.low.push(`${pair.what}: ${way}: \`${said}\` takes ${judged.used} lines (${judged.allowed} allowed) in a box ${judged.roomW.toFixed(ONE)} by ${judged.roomH.toFixed(ONE)}: ${Math.max(NONE, judged.overX).toFixed(ONE)} too wide, ${Math.max(NONE, judged.overY).toFixed(ONE)} too high`);
    }
    const made = composed(core);
    const cards = made.controls.filter((c) => c.id.startsWith(CARD));
    for (const item of made.items) {
      if (item.kind !== 'text' || !cards.some((c) => cross(item.rect, c.drawn))) continue;
      if (item.clip !== undefined) found.cut.push(`${pair.what}: \`${item.text}\` is cut by a window`);
      if (!cards.some((c) => inside(item.rect, c.drawn, HALF_PX))) found.cut.push(`${pair.what}: \`${item.text}\` lies in no card`);
    }
    // (2) The finger.
    if ((TOUCH_FAMILIES as readonly string[]).includes(family)) {
      const least = touchMin(family);
      const px = windowOf(window).deviceScale;
      const live = made.controls.filter((c) => c.enabled && !c.unseen);
      for (const control of live) {
        found.touched += ONE;
        const [w, h] = [control.hit.width / px, control.hit.height / px];
        if (w < least.width - HAIR || h < least.height - HAIR) found.small.push(`${pair.what}: ${control.id} takes a finger on ${w.toFixed(ONE)} by ${h.toFixed(ONE)}, under ${least.width} by ${least.height}`);
        for (const other of live) if (other.id < control.id && cross(control.hit, other.hit)) found.over.push(`${pair.what}: ${control.id} lies over ${other.id}`);
      }
    }
    // (3) The tap.
    for (let position = NONE; position < TWO; position++) {
      const again = atChoice(window, scale, pair);
      found.taps += ONE;
      let laid = tap(again.core, position);
      if (laid && taken(again.core).length === NONE) laid = tap(again.core, position);
      const told = taken(again.core);
      const overlay = again.core.state()!.run.overlay;
      const kept = overlay !== null && overlay.kind === 'chest' && overlay.stage === AFTER ? overlay.places.filter((p) => p.kind === 'evolve' || p.kind === 'fuse').map((p) => p.item) : null;
      const want = again.changes[position];
      if (!laid || told.length !== ONE || told[NONE] !== want || kept === null || kept.length !== ONE || kept[NONE] !== want) found.lost.push(`${pair.what}, card ${position}: wanted ${want}, told ${told.join(', ')}, the chest holds ${kept === null ? 'no summary' : kept.join(', ')}`);
    }
  }
  return found;
}

describe('the chest\'s choice of two changes in the four windows at each Text size: the words whole, the finger\'s boxes, the tap\'s choice (the keeper\'s lot OS)', () => {
  it('THE BED: the showcase names a window of each shape, the data holds Evolutions and Fusions, and every one of them is seen on a card', () => {
    expect(WINDOWS.length).toBe(FAMILIES.length);
    expect(SCALES.length).toBeGreaterThan(ONE);
    expect(EVOLVES.length).toBeGreaterThan(ONE);
    expect(Object.keys(fusions).length).toBeGreaterThan(NONE);
    const found = read(WINDOWS[NONE]!, SCALES[NONE]!);
    expect(found.unready).toEqual([]);
    expect(found.beds).toBe(PAIRS.length);
    for (const id of EVOLVES) expect([...found.seen], id).toContain(factsOf(id)!.evolvedId);
    for (const id of Object.keys(fusions)) expect([...found.seen], id).toContain(id);
    expect(new Set(WINDOWS.map((window) => read(window, SCALES[NONE]!).family)).size).toBe(FAMILIES.length);
  }, RIDES_LOOP_MS);

  for (const window of WINDOWS) for (const scale of SCALES) {
    const at = `${window} at Text size ${pctOf(scale)}`;

    it(`${at}, the words: every word of every card stands whole in its own box`, () => {
      const found = read(window, scale);
      expect(found.unready).toEqual([]);
      expect(found.words).toBeGreaterThan(NONE);
      expect(found.low.length, shown(`${found.low.length} words of ${found.words}, in ${found.lowBeds.size} of ${found.beds} choices`, found.low)).toBe(NONE);
    }, RIDES_LOOP_MS);

    it(`${at}, the words: none on a card is cut by a window, and each lies in a card`, () => {
      const found = read(window, scale);
      expect(found.beds).toBe(PAIRS.length);
      expect(found.cut.length, shown(`${found.cut.length} in all`, found.cut)).toBe(NONE);
    }, RIDES_LOOP_MS);

    it(`${at}, the finger: every live control takes it on a box of the shape's least touch size, and none lies over another`, () => {
      const found = read(window, scale);
      expect(found.beds).toBe(PAIRS.length);
      // The computer is no shape a finger presses (`TOUCH_FAMILIES`): nothing is asked of it, and that is said.
      expect(found.touched > NONE).toBe((TOUCH_FAMILIES as readonly string[]).includes(found.family));
      expect(found.small.length, shown(`${found.small.length} too small`, found.small)).toBe(NONE);
      expect(found.over.length, shown(`${found.over.length} over another`, found.over)).toBe(NONE);
    }, RIDES_LOOP_MS);

    it(`${at}, the tap: the change a tap chose is the card's own, and the chest's summary holds that one`, () => {
      const found = read(window, scale);
      expect(found.taps).toBe(PAIRS.length * TWO);
      expect(found.lost.length, shown(`${found.lost.length} of ${found.taps} taps`, found.lost)).toBe(NONE);
    }, RIDES_LOOP_MS);
  }
});
