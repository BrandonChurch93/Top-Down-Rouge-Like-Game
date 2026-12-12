// THE CHEST'S CHOICE OF ONE, TWO AND THREE CHANGES (`evolve_fuse_choice`), IN THE FOUR WINDOWS AT EACH TEXT SIZE:
// EVERY WORD OF THE CARDS STANDS WHOLE, EVERY CONTROL TAKES A FINGER ON A BOX OF THE KIT'S LEAST SIZE, AND THE
// CHANGE CHOSEN BY A TAP, BY THE KEYS AND BY A CONTROLLER IS THE ONE THE CHEST HOLDS.
// The keeper's lot OS of Dec 11, 2026, 11:13 PM MT: "does every word of both cards stand whole, does each control
// take a tap on a box of the kit's least size, does the choice made by a tap hold ... Where a thing fails: the
// failing test first on a head one over main, inside your files". His lot PA of 11:33 PM MT widens it: "the same
// choice by KEYS and by a CONTROLLER (the focus on each card, Confirm takes the card in focus and no other), and
// the chest of ONE change and of THREE (the words, the finger, the tap, as for two)".
//
// WHAT IS READ, on the page's core: a ride just begun whose build is given by hand weapons at the last rank (and
// the relics that make them ready), so that the rules' own door (src/sim/weapons/recipes.ts `readyIn`) says
// exactly one, two or three changes ready, and a chest open at its choice of those, laid on the state by hand.
// The beds, for each count: every weapon of the data that evolves, with the next ones that fuse with none of
// them (each Evolution is seen),
// and every Fusion of the data, with as many Evolutions beside it as the count wants (each Fusion is seen). The
// order of the cards is the rules', never the test's.
// (1) THE WORDS. The file the page lays is bound as the page binds it (src/ui/bound.ts `bound`), and every word
//     of every card of it is judged in its own box by the measure the carried files themselves are held to
//     (tests/ui/fit/measure.ts `judge`: the lines the words take in the box's width, against the box's height).
//     Beside it, on the composed screen: every card stands whole at rest or once its list is moved to where the
//     composing says (`Control.reach`; LEAD-RULINGS.md LR360, three or more may scroll), and on a card that
//     stands whole no word is cut by a window and each lies in a card.
// (2) THE FINGER, on the three shapes a finger presses (`TOUCH_FAMILIES`): every live control that stands whole
//     has a hit box of at least the shape's least touch size (`touchMin`, src/data/ui/rules.json), and no two
//     controls of two names lie over one another (the pane and the row of one change carry one name).
// (3) THE TAP, as the page sends it (src/app/game.ts l.1805 to l.1806; `Core.handRest`, `Core.handLift`): each
//     card tapped until the rules are told a change (once, or twice where a first tap should only open it:
//     that question is the head agent/land-8-o2926-test's, not this file's); the change told is the card's own
//     and no other, and the chest's summary holds that one change.
// (4) THE KEYS AND THE CONTROLLER, by the page's own readers: a key by `keyIntent` on the ground the page reads
//     this screen on (src/app/game.ts l.271 and l.1471 to l.1477: a hand), a button by `PadReader.read`, each
//     taken by `takeIntent` with a `Focus` of its own (src/app/inputs/). From the choice just opened the focus is
//     stepped forward none to as many times as it has stops: every stop is a different control, every card and
//     NOT NOW is one of them, and Confirm at each stop takes the card in focus and no other (NOT NOW: none).
// NOT READ HERE: the pixels (how the painter breaks a name over its lines is not asked of the painter; the
// measure's own breaking is used); the pictures of a card; four changes and more (tests/ui/binders/
// choice-many-ready.test.ts holds their cards); the focus stepped backward, the stick, the number keys; the page
// itself (src/app/game.ts: its ring, its lists moved under the focus); the built page.
// No number of the game is typed: sizes, windows, weapons, relics and the least touch size are the data's.
import { beforeAll, describe, expect, it } from 'vitest';
import showcase from '../../../config/showcase.json';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import { PAD, PAD_AXES, PadReader, fixedPlaces } from '../../../src/app/inputs/gamepad';
import type { PadLike } from '../../../src/app/inputs/gamepad';
import { Focus, oneEach, tabbed, takeIntent } from '../../../src/app/inputs/intents';
import type { Intent } from '../../../src/app/inputs/intents';
import { keyIntent } from '../../../src/app/inputs/keyboard';
import type { KeyGround } from '../../../src/app/inputs/keyboard';
import { settingNumber, weapons } from '../../../src/data/index';
import { fusions } from '../../../src/data/weapons';
import { dropOdds } from '../../../src/sim/chests/index';
import type { ChestOverlay, Slot } from '../../../src/sim/contract/index';
import { factsOf, readyIn } from '../../../src/sim/weapons/recipes';
import { bound } from '../../../src/ui/bound';
import { pctOf } from '../../../src/ui/chest-extras';
import type { Composed, Control } from '../../../src/ui/compose';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { saidBy, widths } from '../../../src/ui/own-words';
import { FAMILIES, TOUCH_FAMILIES, textScales, touchMin } from '../../../src/ui/window-rule';
import type { Rect } from '../../../src/ui/window-rule';
import { SEED, composed, layoutFile, windowOf } from '../../app/helpers';
import { judge } from '../../ui/fit/measure';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';

const CHOICE = 'evolve_fuse_choice';
const RIDE = 'menu.title.ride';
const CARD = 'card:';
const NOT_NOW = 'run.chest.not_now';
/** Whose chest the bed lays; its places are the fewest the data's odds name for it (`dropOdds`). */
const SOURCE = 'elite';
/** The prompt of the contract a change taken is told by (src/app/core.ts: `chestChoice`). */
const TAKEN = 'chestChoice';
/** The stage of the chest after a choice (src/sim/chests/index.ts `choose`). */
const AFTER = 'summary';
/** The ground the page reads the keys on while this screen stands (src/app/game.ts l.271, l.1471 to l.1477). */
const GROUND: KeyGround = 'hand';
/** The keys' own words (KeyboardEvent.code) for a step of the focus and for Confirm (src/app/inputs/keyboard.ts `keyIntent`). */
const KEY = { next: 'ArrowDown', confirm: 'Enter' } as const;
const NONE = [].length;
const ONE = [CHOICE].length;
/** The changes of a choice the keeper's two lots name: one, two (the moment's own name, `choice_two_changes`) and three. */
const TWO = 2;
const THREE = 3;
const COUNTS = [ONE, TWO, THREE];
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

/** A build that makes exactly so many changes ready: its weapons, its relics, and what it is for. */
interface Bed { weapons: string[]; relics: string[]; what: string }
const EVOLVES = Object.keys(weapons).filter((id) => factsOf(id) !== undefined);
const relicsOf = (ids: string[]): string[] => [...new Set(ids.map((id) => factsOf(id)!.relic))];
/** The beds of a count: every Evolution with the next ones, and every Fusion with Evolutions beside it. */
function bedsOf(count: number): Bed[] {
  /** True where a weapon beside these would make a Fusion ready too: the two are the parents of one. */
  const fuses = (ids: string[], id: string): boolean => Object.values(fusions).some((f) => f.parents.includes(id) && f.parents.some((p) => ids.includes(p)));
  const evolutions = EVOLVES.map((_, i): Bed => {
    const ids: string[] = [];
    for (let k = NONE; k < EVOLVES.length && ids.length < count; k++) { const id = EVOLVES[(i + k) % EVOLVES.length]!; if (!fuses(ids, id)) ids.push(id); }
    return { weapons: ids, relics: relicsOf(ids), what: ids.join(' and ') };
  });
  const fused = Object.keys(fusions).flatMap((id): Bed[] => {
    const parents = fusions[id]?.parents ?? [];
    // Beside the Fusion: the Evolution of its first parent that evolves, then of weapons that are no parent of it.
    const first = parents.find((p) => factsOf(p) !== undefined);
    const beside = [...(first === undefined ? [] : [first]), ...EVOLVES.filter((e) => !parents.includes(e) && !fuses(parents, e))].slice(NONE, count - ONE);
    if (beside.length !== count - ONE) return [];
    return [{ weapons: [...new Set([...parents, ...beside])], relics: relicsOf(beside), what: [`the fusion ${id}`, ...beside].join(' and ') }];
  });
  return [...evolutions, ...fused];
}

/** A first ride with a chest open at its choice of a bed's changes, taking presses, in a window at a Text size. */
function atChoice(window: string, scale: number, bed: Bed): { core: Core; changes: string[] } {
  const core = createCore({ window: windowOf(window), seed: SEED });
  core.setTextSize(pctOf(scale));
  core.act(RIDE);
  core.step();
  const state = core.state()!;
  const since = state.build.weapons[NONE]!.since;
  const held = (item: string): Slot => ({ item, rank: settingNumber('rank_cap'), form: 'base', since, own: {} });
  state.build.weapons = bed.weapons.map(held);
  state.build.relics = bed.relics.map(held);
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
const isCard = (c: Control): boolean => c.id.startsWith(CARD);
/** A control that takes a press and stands whole: no window cuts it (`Control.stop`), none hides it. */
const whole = (c: Control): boolean => c.enabled && !c.unseen && c.stop === undefined;
/**
 * The screen at rest, and once more for each card that does not stand whole at rest, its list moved to where
 * the composing says (`Control.list`, `Control.reach`); `never`: the cards that stand whole in none of them.
 */
function sights(core: Core, count: number): { made: Composed[]; never: number[] } {
  const rest = composed(core);
  const made = [rest];
  const never: number[] = [];
  for (let position = NONE; position < count; position++) {
    const at = rest.controls.filter((c) => c.id === `${CARD}${position}`);
    if (at.some(whole)) continue;
    const far = at.find((c) => c.list !== undefined && c.reach !== undefined);
    const moved = far === undefined ? undefined : composed(core, { [far.list!]: far.reach! });
    if (moved === undefined || !moved.controls.some((c) => c.id === `${CARD}${position}` && whole(c))) never.push(position); else made.push(moved);
  }
  return { made, never };
}
/** The changes the rules were told taken, in their order (null is Not now). */
const taken = (core: Core): (string | null)[] => core.replay()!.inputs.flatMap((input) => (input.type === 'prompt' && input.prompt === TAKEN ? [input.choice] : []));
/** The changes the chest's summary holds, or null where the chest shows no summary. */
function kept(core: Core): (string | null)[] | null {
  const overlay = core.state()!.run.overlay;
  return overlay !== null && overlay.kind === 'chest' && overlay.stage === AFTER ? overlay.places.filter((p) => p.kind === 'evolve' || p.kind === 'fuse').map((p) => p.item) : null;
}
/** A tap as the page sends it, on a card where it stands whole: the landing asked of the core; held back, its lift; the control acted; one step. */
function tap(core: Core, position: number): boolean {
  const found = sights(core, position + ONE).made.flatMap((made) => made.controls).find((c) => c.id === `${CARD}${position}` && whole(c));
  if (found === undefined) return false;
  if (core.handRest({ id: found.id, name: found.name })) core.handLift();
  core.act(found.id);
  core.step();
  return true;
}

/** A device with a focus: how it says one step forward and Confirm, by the page's own reader of it. */
interface Device { name: string; next(core: Core): Intent[]; confirm(core: Core): Intent[] }
const keys = (): Device => {
  const said = (code: string, core: Core): Intent[] => { const intent = keyIntent(code, GROUND, false, core.bindings()); return intent === null ? [] : [intent]; };
  return { name: 'the keys', next: (core) => said(KEY.next, core), confirm: (core) => said(KEY.confirm, core) };
};
/** A controller of the standard mapping with these places down and its sticks at rest. */
const padWith = (down: readonly number[]): PadLike => ({ connected: true, axes: Object.values(PAD_AXES).map(() => NONE), buttons: Array.from({ length: Math.max(...Object.values(PAD)) + ONE }, (_, i) => ({ pressed: down.includes(i) })) });
const controller = (): Device => {
  const reader = new PadReader();
  /** A button pressed and let go: what its press said. */
  const said = (place: number, core: Core): Intent[] => {
    const intents = reader.read(padWith([place]), false, tabbed(core.screen().id), core.bindings()).intents;
    reader.read(padWith([]), false, tabbed(core.screen().id), core.bindings());
    return intents;
  };
  return { name: 'the controller', next: (core) => said(PAD.down, core), confirm: (core) => said(fixedPlaces(core.bindings().prompts).confirm, core) };
};
const DEVICES = { keys, controller } as const;
type DeviceName = keyof typeof DEVICES;
const DEVICE_NAMES = Object.keys(DEVICES) as DeviceName[];

/** What one window at one Text size showed over every bed of a count. */
interface Found {
  family: string; beds: number; unready: string[]; seen: Set<string>;
  words: number; low: string[]; lowBeds: Set<string>; cut: string[];
  touched: number; small: string[]; over: string[];
  taps: number; lost: string[];
  confirms: Record<DeviceName, number>; astray: Record<DeviceName, string[]>;
}
const FOUND = new Map<string, Found>();
function read(window: string, scale: number, count: number): Found {
  const key = `${window} ${scale} ${count}`;
  const had = FOUND.get(key);
  if (had !== undefined) return had;
  const found: Found = { family: '', beds: NONE, unready: [], seen: new Set(), words: NONE, low: [], lowBeds: new Set(), cut: [], touched: NONE, small: [], over: [], taps: NONE, lost: [], confirms: { keys: NONE, controller: NONE }, astray: { keys: [], controller: [] } };
  FOUND.set(key, found);
  for (const bed of bedsOf(count)) {
    const { core, changes } = atChoice(window, scale, bed);
    const moment = core.screen().moment;
    // The bed proves itself: exactly so many changes ready by the rules, and the screen is the choice.
    if (changes.length !== count || core.screen().id !== CHOICE || moment === null || moment === undefined) { found.unready.push(`${bed.what}: ${changes.length} ready, ${JSON.stringify(core.screen())}`); continue; }
    found.beds += ONE;
    for (const change of changes) found.seen.add(change);
    const family = core.layout().family;
    found.family = family;
    // (1) The words, each in its own box.
    // Bound as the page binds it (tests/app/helpers.ts `composed`: the screen's other moments and the road's view given).
    const sibling = (other: string): LayoutFile | null => { try { return layoutFile(CHOICE, other, family, scale); } catch { return null; } };
    const file = bound(CHOICE, layoutFile(CHOICE, moment, family, scale), core.state()!, core.ui(), !core.fixed(), sibling, core.view());
    for (const card of changesOf(file.elements)) for (const { el, way } of shownUnder(card.children ?? [], card.name)) {
      const said = saidBy(el);
      if (said === '' || el.box === undefined || el.size === undefined) continue;
      found.words += ONE;
      const judged = judge(el, file, said);
      if (judged.fits) continue;
      found.lowBeds.add(bed.what);
      found.low.push(`${bed.what}: ${way}: \`${said}\` takes ${judged.used} lines (${judged.allowed} allowed) in a box ${judged.roomW.toFixed(ONE)} by ${judged.roomH.toFixed(ONE)}: ${Math.max(NONE, judged.overX).toFixed(ONE)} too wide, ${Math.max(NONE, judged.overY).toFixed(ONE)} too high`);
    }
    const { made, never } = sights(core, count);
    for (const position of never) found.cut.push(`${bed.what}: the card ${position} stands whole neither at rest nor with its list moved`);
    for (const sight of made) {
      const cards = sight.controls.filter(isCard);
      for (const item of sight.items) {
        if (item.kind !== 'text' || !cards.some((c) => whole(c) && cross(item.rect, c.drawn))) continue;
        if (item.clip !== undefined && !inside(item.rect, item.clip, HALF_PX)) found.cut.push(`${bed.what}: \`${item.text}\` on a card that stands whole is cut by a window`);
        if (!cards.some((c) => inside(item.rect, c.drawn, HALF_PX))) found.cut.push(`${bed.what}: \`${item.text}\` lies in no card`);
      }
      // (2) The finger.
      if (!(TOUCH_FAMILIES as readonly string[]).includes(family)) continue;
      const least = touchMin(family);
      const px = windowOf(window).deviceScale;
      const live = sight.controls.filter((c) => c.enabled && !c.unseen);
      for (const control of live) {
        for (const other of live) if (other.id < control.id && cross(control.hit, other.hit)) found.over.push(`${bed.what}: ${control.id} lies over ${other.id}`);
        if (!whole(control)) continue;
        found.touched += ONE;
        const [w, h] = [control.hit.width / px, control.hit.height / px];
        if (w < least.width - HAIR || h < least.height - HAIR) found.small.push(`${bed.what}: ${control.id} takes a finger on ${w.toFixed(ONE)} by ${h.toFixed(ONE)}, under ${least.width} by ${least.height}`);
      }
    }
    // (3) The tap.
    for (let position = NONE; position < count; position++) {
      const again = atChoice(window, scale, bed);
      found.taps += ONE;
      let laid = tap(again.core, position);
      if (laid && taken(again.core).length === NONE) laid = tap(again.core, position);
      const told = taken(again.core);
      const holds = kept(again.core);
      const want = again.changes[position];
      if (!laid || told.length !== ONE || told[NONE] !== want || holds === null || holds.length !== ONE || holds[NONE] !== want) found.lost.push(`${bed.what}, card ${position}: wanted ${want}, told ${told.join(', ')}, the chest holds ${holds === null ? 'no summary' : holds.join(', ')}`);
    }
    // (4) The keys and the controller.
    const stops = oneEach(composed(core).controls.filter((c) => c.enabled && c.id !== 'pause')).length;
    for (const name of DEVICE_NAMES) {
      const astray = found.astray[name];
      const stood = new Set<string>();
      for (let steps = NONE; steps < stops; steps++) {
        const again = atChoice(window, scale, bed);
        const device = DEVICES[name]();
        const focus = new Focus();
        const where = `${bed.what}, ${device.name}, ${steps} steps`;
        const now = (): Control[] => composed(again.core).controls;
        const on = (): string | null => focus.peek(again.core.screen(), now());
        /** What the device said, taken as the page takes it (src/app/inputs/intents.ts `takeIntent`), and one step. */
        const take = (intents: Intent[], what: string): void => {
          if (intents.length !== ONE) astray.push(`${where}: ${what} says ${intents.length} things`);
          for (const intent of intents) takeIntent(again.core, focus, now(), intent);
          again.core.step();
        };
        for (let k = NONE; k < steps; k++) take(device.next(again.core), 'the step');
        const at = on();
        if (at === null) { astray.push(`${where}: the focus is on nothing`); continue; }
        if (stood.has(at)) astray.push(`${where}: the focus is on ${at}, where fewer steps had it`);
        stood.add(at);
        if (taken(again.core).length !== NONE) astray.push(`${where}: a step of the focus told the rules ${taken(again.core).join(', ')}`);
        if (at !== NOT_NOW && !at.startsWith(CARD)) continue;
        found.confirms[name] += ONE;
        take(device.confirm(again.core), 'Confirm');
        // Twice where a first Confirm should only open the card in focus, as for the tap; the focus has not moved.
        if (taken(again.core).length === NONE && on() === at) take(device.confirm(again.core), 'Confirm');
        const told = taken(again.core);
        if (at === NOT_NOW) { if (told.length !== ONE || told[NONE] !== null) astray.push(`${where}: Confirm on NOT NOW told ${told.join(', ')}`); continue; }
        const want = again.changes[Number(at.slice(CARD.length))];
        const holds = kept(again.core);
        if (told.length !== ONE || told[NONE] !== want || holds === null || holds.length !== ONE || holds[NONE] !== want) astray.push(`${where}: Confirm on ${at} wanted ${want}, told ${told.join(', ')}, the chest holds ${holds === null ? 'no summary' : holds.join(', ')}`);
      }
      for (const id of [...changes.map((_, position) => `${CARD}${position}`), NOT_NOW]) if (!stood.has(id)) astray.push(`${bed.what}, ${name}: the focus never stands on ${id} in ${stops} stops`);
    }
  }
  return found;
}

// The table of the faces' widths has come before a choice is bound: a binder that lays a word's room by the
// lines the composer tells is told none before it has come, and the page lays a screen again when it comes
// (src/ui/own-words.ts `widths`, `widthsOwed`). A choice bound before it is a look no player keeps (said by the
// binder's owner, Dec 12, 2026, 1:18 AM MT, measured on his own head).
beforeAll(() => widths());

describe('the chest\'s choice of one, two and three changes in the four windows at each Text size: the words whole, the finger\'s boxes, the choice by a tap, by the keys and by a controller (the keeper\'s lots OS and PA)', () => {
  it('THE BED: the showcase names a window of each shape, the data holds Evolutions and Fusions, and for each count every one of them is seen on a card', () => {
    expect(WINDOWS.length).toBe(FAMILIES.length);
    expect(SCALES.length).toBeGreaterThan(ONE);
    expect(EVOLVES.length).toBeGreaterThan(THREE);
    expect(Object.keys(fusions).length).toBeGreaterThan(NONE);
    for (const count of COUNTS) {
      const found = read(WINDOWS[NONE]!, SCALES[NONE]!, count);
      expect(found.unready.length, shown(`${count} of a choice: ${found.unready.length} beds are not ready`, found.unready)).toBe(NONE);
      expect(found.beds, `${count}`).toBe(EVOLVES.length + Object.keys(fusions).length);
      for (const id of EVOLVES) expect([...found.seen], `${count}: ${id}`).toContain(factsOf(id)!.evolvedId);
      for (const id of Object.keys(fusions)) expect([...found.seen], `${count}: ${id}`).toContain(id);
    }
    expect(new Set(WINDOWS.map((window) => read(window, SCALES[NONE]!, ONE).family)).size).toBe(FAMILIES.length);
  }, RIDES_LOOP_MS);

  for (const count of COUNTS) for (const window of WINDOWS) for (const scale of SCALES) {
    const at = `${count} of a choice, ${window} at Text size ${pctOf(scale)}`;

    it(`${at}, the words: every word of every card stands whole in its own box`, () => {
      const found = read(window, scale, count);
      expect(found.unready.length, shown(`${found.unready.length} beds are not ready`, found.unready)).toBe(NONE);
      expect(found.words).toBeGreaterThan(NONE);
      expect(found.low.length, shown(`${found.low.length} words of ${found.words}, in ${found.lowBeds.size} of ${found.beds} choices`, found.low)).toBe(NONE);
    }, RIDES_LOOP_MS);

    it(`${at}, the words: every card comes to stand whole, and none of its words is cut by a window or lies outside a card`, () => {
      const found = read(window, scale, count);
      expect(found.beds).toBe(bedsOf(count).length);
      expect(found.cut.length, shown(`${found.cut.length} in all`, found.cut)).toBe(NONE);
    }, RIDES_LOOP_MS);

    it(`${at}, the finger: every live control that stands whole takes it on a box of the shape's least touch size, and none lies over another`, () => {
      const found = read(window, scale, count);
      expect(found.beds).toBe(bedsOf(count).length);
      // The computer is no shape a finger presses (`TOUCH_FAMILIES`): nothing is asked of it, and that is said.
      expect(found.touched > NONE).toBe((TOUCH_FAMILIES as readonly string[]).includes(found.family));
      expect(found.small.length, shown(`${found.small.length} too small`, found.small)).toBe(NONE);
      expect(found.over.length, shown(`${found.over.length} over another`, found.over)).toBe(NONE);
    }, RIDES_LOOP_MS);

    it(`${at}, the tap: the change a tap chose is the card's own, and the chest's summary holds that one`, () => {
      const found = read(window, scale, count);
      expect(found.taps).toBe(bedsOf(count).length * count);
      expect(found.lost.length, shown(`${found.lost.length} of ${found.taps} taps`, found.lost)).toBe(NONE);
    }, RIDES_LOOP_MS);

    for (const name of DEVICE_NAMES) it(`${at}, ${DEVICES[name]().name}: the focus stands on every card and on NOT NOW, and Confirm takes the one in focus and no other`, () => {
      const found = read(window, scale, count);
      // A Confirm for every card and one for NOT NOW, in every bed.
      expect(found.confirms[name]).toBe(bedsOf(count).length * (count + ONE));
      expect(found.astray[name].length, shown(`${found.astray[name].length} in ${found.confirms[name]} Confirms`, found.astray[name])).toBe(NONE);
    }, RIDES_LOOP_MS);
  }
});
