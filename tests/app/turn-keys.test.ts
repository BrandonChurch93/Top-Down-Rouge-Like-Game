// THE TURN BY A KEY AND BY A TRIGGER (work/OWED.md row O72, the part of the keys and the controller; the lead's
// order of Dec 10, 2026, 1:54 AM MT, and the screens app builder's brief of 2:03 AM MT).
//
// THE PLAN: game-plan/GAME-PLAN-settings.md l.264 and l.265, the table of the logical actions: "Turn plinth left
// / Page up | `[` | `LT`" and "Turn plinth right / Page down | `]` | `RT`"; l.295, the row "Store, Outfitter,
// Loadout, Stable | Turn the plinth": "tap the two curved gold arrows (45 deg per tap)", "`[` and `]` ... step 45
// deg left/right", "`LT` and `RT` step 45 deg left/right (single-press ...)"; l.303: Turn Knight Left and Turn
// Knight Right are remappable actions. THE SECOND KEYS (the screens app builder's word of Dec 10, 2026, 2:31 AM MT:
// "J and L are IN ... the plan's rule stands as written; the composed Remap list shows them"): l.295's cell of
// the keyboard reads "`[` and `]` (or `J` and `L`) step 45 deg left/right", and the composed Remap keys list
// bears `J` and `L` on the second slots of Turn Knight Left and Turn Knight Right.
//
// WHAT STOOD: a tap on an arrow steps the view's turn on the four screens (src/ui/binders/g2/turn.ts, each
// screen's `press`); no key and no trigger did. Here a fresh press of the plan's key, and of the plan's
// trigger, is held to the tap: the same answer of the core, the same view, the same moment.
//
// The keys and the triggers are read from the plan's own table as src/data carries it; the step from the data by
// its name (turnStepDeg). What is typed here is the keyboard's and the controller's own names of their keys:
// the `code` of a key (W3C UI Events) and the place of a button in the standard mapping (W3C Gamepad).
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import type { Core, Taken } from '../../src/app/core';
import { PAD, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike, PadRead } from '../../src/app/inputs/gamepad';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { planTable } from '../../src/data/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { TURN, turnOf, turnStepDeg } from '../../src/ui/binders/g2/turn';
import { EARNED } from '../../src/ui/binders/main_menu';
import { keysOn } from '../../src/ui/binders/remap_keys';
import type { Bindings } from '../../src/ui/binders/remap_keys';
import type { LayoutElement } from '../../src/ui/layouts';
import remapList from '../../src/ui/layouts/remap_keys/list_computer.json';
import { READS_FILES_MS } from '../ui/fit/patience';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/** The time one case may take, in ms: it reads the carried layouts of its screens (tests/ui/fit/patience.ts). A test's patience, not a number of the game. */
const TURN_KEYS_MS = READS_FILES_MS;

const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
type Way = 'left' | 'right';
const WAYS: readonly Way[] = ['left', 'right'];
const other = (way: Way): Way => (way === 'left' ? 'right' : 'left');

// ---- the plan's keys and triggers, read from the plan's table ----
const table = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes('Logical action') && t.header.includes('Keyboard default'));
const column = (head: string): number => table?.header.findIndex((h) => h.startsWith(head)) ?? -1;
/** The words a cell writes in the plan's marks of a key. */
const capsIn = (cell: string | undefined): string[] => [...(cell ?? '').matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
const rowOf = (way: Way): string[] | undefined => table?.rows.find((r) => r[0]?.startsWith(`Turn plinth ${way}`) === true);
/** The plan's first key of a turn (the table of l.256: one key a way). */
const firstKeys = (way: Way): string[] => capsIn(rowOf(way)?.[column('Keyboard default')]);
// The plan's table of the default map (l.276 to l.295) and its row of the turn: the keyboard's cell names the keys
// pair after pair, each pair in the order of its own words, "left/right".
const map = planTable('GAME-PLAN-settings').tables.find((t) => t.header.includes('Action') && t.header.includes('Keyboard and Mouse'));
const mapCaps = capsIn(map?.rows.find((r) => r[map.header.indexOf('Action')] === 'Turn the plinth')?.[map.header.indexOf('Keyboard and Mouse')]);
/** The plan's second keys of a turn: what l.295's cell names after its first pair, the same way of each pair. */
const secondKeys = (way: Way): string[] => mapCaps.filter((_, i) => i >= WAYS.length && i % WAYS.length === WAYS.indexOf(way));
/** The plan's keys of a turn, the first and the second, and its controller's buttons by the Xbox labels (l.269: they "stand for the logical controller buttons"). */
const planned = (way: Way): { keys: string[]; buttons: string[] } => ({ keys: [...firstKeys(way), ...secondKeys(way)], buttons: capsIn(rowOf(way)?.[column('Xbox')]) });
/** Every key a keyboard's cell of the plan's two tables names. */
const NAMED_BY_THE_PLAN = new Set([...(table?.rows ?? []).map((r) => r[column('Keyboard default')]), ...(map?.rows ?? []).map((r) => r[map!.header.indexOf('Keyboard and Mouse')])].flatMap((cell) => capsIn(cell)).map((cap) => cap.toUpperCase()));
/** Two letters the plan gives no action: the keys a player binds in these cases. Found, not typed. */
const FREE = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter((letter) => !NAMED_BY_THE_PLAN.has(letter)).slice(0, WAYS.length);

/** The `code` of the key that bears a cap (W3C UI Events, KeyboardEvent.code): the keyboard's names, not the game's. */
const CODE: Readonly<Record<string, string>> = { '[': 'BracketLeft', ']': 'BracketRight' };
/** The places of the buttons a cap names (W3C Gamepad, "Standard Gamepad": buttons[6] the left trigger, buttons[7] the right; [4], [5] the shoulders). */
const PLACE: Readonly<Record<string, number>> = { LT: 6, RT: 7, L2: 6, R2: 7, ZL: 6, ZR: 7, LB: 4 };
/** A whole turn, in degrees: a unit of angle, not a number of the game. */
const WHOLE_TURN_DEG = 360;
const codeOf = (cap: string): string => { const code = /^[A-Z]$/.test(cap) ? `Key${cap}` : CODE[cap]; if (code === undefined) throw new Error(`the plan's key "${cap}" has no code named in this test`); return code; };
const placeOf = (cap: string): number => { const place = PLACE[cap]; if (place === undefined) throw new Error(`the plan's button "${cap}" has no place named in this test`); return place; };

/** A controller with these buttons down and its sticks at rest. */
const pad = (down: readonly number[] = []): PadLike => {
  const most = Math.max(...Object.values(PAD), ...Object.values(PLACE));
  return { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: most + 1 }, (_, i) => ({ pressed: down.includes(i) })) };
};

// ---- the doors, as the page asks them (src/app/game.ts: keyIntent, PadReader.read, then takeIntent) ----
/** The keys' door with the bindings the app holds as its fourth word. */
const heardKey: (code: string, ground: KeyGround, shift?: boolean, bindings?: Bindings) => Intent | null = keyIntent;
/** The controller's door off the ride, on a screen with no tabs, with the bindings the app holds as its fourth word. */
function heardPad(reader: PadReader, now: PadLike, bindings?: Bindings, ride = false): PadRead {
  const read: (pad: PadLike, ride: boolean, onPause: boolean, bindings?: Bindings) => PadRead = reader.read.bind(reader);
  return read(now, ride, false, bindings);
}
const take = (core: Core, intent: Intent | null): Taken => (intent === null ? 'none' : takeIntent(core, new Focus(), composed(core).controls, intent));
const takeAll = (core: Core, intents: readonly Intent[]): Taken[] => intents.map((i) => take(core, i));
/** The intents of a read that are a turn: on a page the shoulders and the rest say other things, taken by other screens. */
const turns = (read: PadRead): Intent[] => read.intents.filter((i) => (i.kind as string) === 'turn');

// ---- the four screens, each at a place where its arrows take a press ----
const live = (core: Core): string[] => [...new Set(composed(core).controls.filter((c) => c.enabled).map((c) => c.id))];
const arrows = (core: Core): boolean => WAYS.every((way) => live(core).includes(TURN[way]));
/** The presses that lead to each screen from the Title of a returning player (tests/app/road-walk.test.ts walks them all). */
const ROAD_TO: Readonly<Record<string, readonly string[]>> = {
  loadout: ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start'],
  outfitter: ['menu.title.main_menu', 'level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.outfitter'],
  stable: ['menu.title.main_menu', 'menu.main.stable'],
  store: ['menu.title.main_menu', 'menu.main.store'],
};
const SCREENS = Object.keys(ROAD_TO);
/** A core on a screen of the road, by its presses; Main's earned doors stand open (the Stable is one). */
function reach(window: string, path: readonly string[]): Core {
  const core = makeCore(window, undefined, undefined, { ...emptyKept(), doors: [...EARNED] });
  core.openScreen('title', 'returning_main');
  for (const id of path) core.act(id);
  return core;
}
/**
 * The presses to a place of the screen where the two arrows take a press: the screen as it opens, or, where it
 * opens with nothing on its plinth (the Store's first tab), after its first control that brings them.
 */
function pathToArrows(window: string, screen: string): string[] {
  const path = [...ROAD_TO[screen]!];
  const open = reach(window, path);
  expect(open.screen().id, `${window}: the road to ${screen}`).toBe(screen);
  if (arrows(open)) return path;
  for (const id of live(open)) {
    const next = reach(window, [...path, id]);
    if (next.screen().id === screen && arrows(next)) return [...path, id];
  }
  throw new Error(`${window}: no place of ${screen} one press from its opening shows the two arrows`);
}
const viewOf = (core: Core): { turn?: number } => core.view() as { turn?: number };
/** What a press left: the core's answer, the screen and its moment, and the whole view. */
const left = (core: Core, taken: Taken | Taken[]): unknown => ({ taken, screen: core.screen(), view: core.view() });

describe('the plan names the keys and the triggers of the turn (GAME-PLAN-settings.md l.264, l.265)', () => {
  it('each way has a key and a button of the controller, and the two ways share none', () => {
    for (const way of WAYS) {
      expect(planned(way).keys.length, `${way}: a key`).toBeGreaterThan(0);
      expect(planned(way).buttons.length, `${way}: a button`).toBeGreaterThan(0);
      for (const cap of planned(way).keys) expect(planned(other(way)).keys, cap).not.toContain(cap);
      for (const cap of planned(way).buttons) expect(planned(other(way)).buttons, cap).not.toContain(cap);
      // The names this test presses them by.
      for (const cap of planned(way).keys) expect(codeOf(cap)).not.toBe('');
      for (const cap of planned(way).buttons) expect(Object.values(PAD), `the reader names the place of ${cap}`).toContain(placeOf(cap));
    }
    expect(turnStepDeg()).toBeGreaterThan(0);
  }, TURN_KEYS_MS);

  it('l.295 names a second key of each way after the first pair, and they are the keys the composed Remap list bears on the two rows', () => {
    // The row opens with the table's own two keys, left then right: the order the pairs are read in.
    expect(mapCaps.slice(0, WAYS.length)).toEqual(WAYS.flatMap((way) => firstKeys(way)));
    expect(mapCaps.length % WAYS.length, 'whole pairs').toBe(0);
    const shown = keysOn((remapList as unknown as { elements: LayoutElement[] }).elements);
    for (const way of WAYS) {
      expect(secondKeys(way).length, `${way}: a second key`).toBeGreaterThan(0);
      expect(shown[`turn_plinth_${way}`], `${way}: the row of the composed list`).toEqual(planned(way).keys);
    }
    expect(FREE).toHaveLength(WAYS.length);
  }, TURN_KEYS_MS);
});

describe('a fresh press of the plan\'s key turns the figure as a tap on the arrow does (O72; l.295)', () => {
  for (const window of WINDOWS) for (const screen of SCREENS) {
    it(`${window}, ${screen}: each key of each way gives the tap's answer, view and moment; the other way's key undoes it`, () => {
      const path = pathToArrows(window, screen);
      for (const way of WAYS) for (const cap of planned(way).keys) {
        const tapped = reach(window, path);
        const tap = left(tapped, tapped.act(TURN[way]));
        const front = turnOf(viewOf(reach(window, path)));
        expect(turnOf(viewOf(tapped)), `${cap}: the tap itself turns`).not.toBe(front);
        const keyed = reach(window, path);
        expect(left(keyed, take(keyed, heardKey(codeOf(cap), 'page'))), `${cap} is the tap on ${TURN[way]}`).toEqual(tap);
        // One step of the data's, and the key of the other way takes it off again.
        const stepped = Math.abs(turnOf(viewOf(keyed)) - front);
        expect([turnStepDeg(), WHOLE_TURN_DEG - turnStepDeg()], `${cap}: one step`).toContain(stepped);
        for (const back of planned(other(way)).keys.slice(0, 1)) {
          expect(take(keyed, heardKey(codeOf(back), 'page')), `${back} after ${cap}`).not.toBe('none');
          expect(turnOf(viewOf(keyed)), `${back} undoes ${cap}`).toBe(front);
        }
      }
    }, TURN_KEYS_MS);
  }
});

describe('a fresh press of the plan\'s trigger turns the figure as a tap on the arrow does (O72; l.295)', () => {
  for (const window of WINDOWS) for (const screen of SCREENS) {
    it(`${window}, ${screen}: each trigger gives the tap's answer, view and moment, once a press; held, it turns no more`, () => {
      const path = pathToArrows(window, screen);
      for (const way of WAYS) for (const cap of planned(way).buttons) {
        const tapped = reach(window, path);
        const tap = left(tapped, [tapped.act(TURN[way])]);
        const padded = reach(window, path);
        const reader = new PadReader();
        heardPad(reader, pad());
        expect(left(padded, takeAll(padded, turns(heardPad(reader, pad([placeOf(cap)]))))), `${cap} is the tap on ${TURN[way]}`).toEqual(tap);
        // Held on: no fresh press, no second step (l.295, "single-press").
        expect(turns(heardPad(reader, pad([placeOf(cap)]))), `${cap} held`).toEqual([]);
        // Let go and pressed again: the second step, as a second tap.
        tapped.act(TURN[way]);
        heardPad(reader, pad());
        takeAll(padded, turns(heardPad(reader, pad([placeOf(cap)]))));
        expect(padded.view(), `${cap} pressed again`).toEqual(tapped.view());
      }
    }, TURN_KEYS_MS);
  }
});

describe('the turn\'s key and trigger turn nothing where no arrow takes a press', () => {
  it('on Main, and on the Store as it opens with nothing on its plinth, the press is taken by nothing and the screen and its view stay', () => {
    for (const window of WINDOWS) for (const path of [ROAD_TO.store!.slice(0, 1), ROAD_TO.store!]) {
      const bare = reach(window, path);
      if (arrows(bare)) continue;
      const before = JSON.stringify(left(bare, 'none'));
      for (const way of WAYS) {
        for (const cap of planned(way).keys) expect(take(bare, heardKey(codeOf(cap), 'page')), `${window} ${bare.screen().id}: ${cap}`).toBe('none');
        for (const cap of planned(way).buttons) {
          const reader = new PadReader();
          heardPad(reader, pad());
          for (const taken of takeAll(bare, turns(heardPad(reader, pad([placeOf(cap)]))))) expect(taken, `${window} ${bare.screen().id}: ${cap}`).toBe('none');
        }
      }
      expect(JSON.stringify(left(bare, 'none')), `${window} ${bare.screen().id}`).toBe(before);
    }
  }, TURN_KEYS_MS);

  it('on the ride and on a hand the key is no turn, and on the ride the trigger is none', () => {
    for (const way of WAYS) {
      for (const cap of planned(way).keys) for (const ground of ['ride', 'hand'] as const) expect(heardKey(codeOf(cap), ground), `${cap} on the ${ground}`).toBeNull();
      for (const cap of planned(way).buttons) {
        const reader = new PadReader();
        heardPad(reader, pad(), undefined, true);
        expect(turns(heardPad(reader, pad([placeOf(cap)]), undefined, true)), `${cap} on the ride`).toEqual([]);
      }
    }
  }, TURN_KEYS_MS);
});

describe('a remapped binding is read: the keys the app holds of the two actions are the keys that turn (l.303)', () => {
  /** The actions of the turn as the Remap view's rows name them (`menu.remap.<action>`, src/ui/binders/remap_keys.ts). */
  const ACTION: Readonly<Record<Way, string>> = { left: 'turn_plinth_left', right: 'turn_plinth_right' };
  const window = WINDOWS[0]!;
  const screen = 'stable';
  /** What a tap on an arrow leaves on the screen. */
  const tapOf = (way: Way): unknown => { const core = reach(window, pathToArrows(window, screen)); return left(core, core.act(TURN[way])); };
  const keyOn = (cap: string, bindings: Bindings): unknown => { const core = reach(window, pathToArrows(window, screen)); return left(core, take(core, heardKey(codeOf(cap), 'page', false, bindings))); };
  const padOn = (cap: string, bindings: Bindings): unknown => {
    const core = reach(window, pathToArrows(window, screen));
    const reader = new PadReader();
    heardPad(reader, pad(), bindings);
    const taken = takeAll(core, turns(heardPad(reader, pad([placeOf(cap)]), bindings)));
    return left(core, taken.length === 0 ? 'none' : taken[0]!);
  };
  const untouched = (): unknown => { const core = reach(window, pathToArrows(window, screen)); return left(core, 'none'); };

  it('the keyboard: a key bound to a way turns that way, and the plan\'s key bound away turns nothing', () => {
    const [one, another] = FREE as [string, string];
    const bound: Bindings = { keyboard: { [ACTION.left]: [one, null], [ACTION.right]: [another, null] } };
    expect(keyOn(one, bound), `${one}, bound to the left`).toEqual(tapOf('left'));
    expect(keyOn(another, bound), `${another}, bound to the right`).toEqual(tapOf('right'));
    for (const way of WAYS) for (const cap of planned(way).keys) expect(keyOn(cap, bound), `${cap}, bound away`).toEqual(untouched());
    // The two ways exchanged: the plan's own keys, each turning the other way.
    const exchanged: Bindings = { keyboard: { [ACTION.left]: planned('right').keys, [ACTION.right]: planned('left').keys } };
    for (const way of WAYS) for (const cap of planned(way).keys) expect(keyOn(cap, exchanged), `${cap}, exchanged`).toEqual(tapOf(other(way)));
    // Both slots of a row turn.
    const two: Bindings = { keyboard: { [ACTION.left]: [planned('left').keys[0]!, one] } };
    expect(keyOn(one, two), 'the second slot').toEqual(tapOf('left'));
    expect(keyOn(planned('left').keys[0]!, two), 'the first slot').toEqual(tapOf('left'));
    // A second slot emptied: the plan's second key of that way turns nothing (the row is the player's now).
    const emptied: Bindings = { keyboard: { [ACTION.left]: [planned('left').keys[0]!, null] } };
    for (const cap of secondKeys('left')) expect(keyOn(cap, emptied), `${cap}, its slot emptied`).toEqual(untouched());
  }, TURN_KEYS_MS);

  it('the keyboard: an action the bindings do not name keeps the plan\'s key, and with no bindings every key is the plan\'s', () => {
    const half: Bindings = { keyboard: { [ACTION.left]: [FREE[0]!, null] } };
    for (const cap of planned('right').keys) expect(keyOn(cap, half), `${cap}: the right is not named`).toEqual(tapOf('right'));
    for (const bindings of [{}, { controller: { [ACTION.left]: ['RT'] } }] as Bindings[]) {
      for (const way of WAYS) for (const cap of planned(way).keys) expect(keyOn(cap, bindings), cap).toEqual(tapOf(way));
      expect(keyOn(FREE[0]!, bindings), `${FREE[0]} with nothing bound to it`).toEqual(untouched());
    }
  }, TURN_KEYS_MS);

  it('the controller: the two triggers exchanged turn the other way, in the Xbox words and in another family\'s', () => {
    const exchanged: Bindings = { controller: { [ACTION.left]: planned('right').buttons, [ACTION.right]: planned('left').buttons } };
    for (const way of WAYS) for (const cap of planned(way).buttons) expect(padOn(cap, exchanged), `${cap}, exchanged`).toEqual(tapOf(other(way)));
    // The PlayStation's words of the same two buttons (l.264, l.265: `L2`, `R2`), the family the app holds.
    const family: Bindings = { controller: { [ACTION.left]: ['R2'], [ACTION.right]: ['L2'] }, prompts: 'playstation' };
    expect(padOn('R2', family), 'R2, bound to the left').toEqual(tapOf('left'));
    expect(padOn('L2', family), 'L2, bound to the right').toEqual(tapOf('right'));
    // One action bound to another button (a shoulder): the plan's trigger of it turns nothing, the button turns,
    // and the action not named keeps the plan's trigger.
    const half: Bindings = { controller: { [ACTION.left]: ['LB'] } };
    expect(padOn('LB', half), 'LB, bound to the left').toEqual(tapOf('left'));
    for (const cap of planned('left').buttons) expect(padOn(cap, half), `${cap}: bound to nothing`).toEqual(untouched());
    for (const cap of planned('right').buttons) expect(padOn(cap, half), `${cap}: the right is not named`).toEqual(tapOf('right'));
  }, TURN_KEYS_MS);
});
