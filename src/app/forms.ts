// Live play defers stopped screens (STOPPED below); driven pages keep the full hold.
// THE LAYOUTS A RIDE CAN SHOW ARE HELD BEFORE ITS FIRST STEP (row O1392; the lead's order of Dec 5, 2026,
// 2:05 AM MT): "with the net gone inside a ride the level-up hand is never laid and the ride is dead ... BUILD:
// (1) before a ride's first step every layout a ride can show for the window's family, and the widths' table,
// are loaded and held; (2) a change of family inside a ride (a phone turned) never kills it: the other family's
// layouts are loaded when the turn comes and the ride waits on them drawn, and if they do not come the ride
// keeps the family it has; (3) a failed load is asked again on a slowing clock, never every picture."
//
// A layout is a file of its own of the built game (src/ui/layouts.ts: asked for when a screen first shows).
// This file holds: which layouts a ride can show (`rideForms`), and the one door through which the page asks
// for a layout (`formsOf`): what is held is given, what is not is asked for once, and a file that did not come
// is asked for again when its clock has run, which doubles at each failure. The clock counts pictures
// (`picture`, a call a picture of the page): the page has no other clock that a recording does not change
// (no Date, no performance.now in src/).
//
// WHAT A RIDE CAN SHOW, from the code that shows it and no list of its own:
// - every screen the rules' state can stand on (src/ui/flow.ts `RUN_SCREENS`, held equal to `runScreen`'s ids
//   by tests/app/forms.test.ts), the results among them;
// - the Settings over Pause, and the screens their rows open over a paused run (src/app/roads.ts
//   `SETTINGS_OPENS` less `NOT_IN_RUN`: Remap keys and the Credits);
// - the form of the two plates (src/ui/land-refused.ts `PLATE_FORM`: the plate of a loop that threw);
// - the forms of the marks on the border (src/ui/edge-marker.ts `CHEVRON_SOURCE`, `CHEST_SOURCE`).
// Of each of these screens EVERY moment the family holds at the Text size is held: a moment is a look of the
// screen, and which one stands is the binders' to say at each picture.
// NOT HELD (said, not hidden): a screen opened over the RESULTS of an ended ride (Upgrades, Mount won): the ride
// has ended and the menus' time has begun, whose pictures are asked of the site as well (src/app/world.ts).
//
// PICKS (each the reading easiest to undo; the order names none of these):
// 1. THE CLOCK (the order: "a slowing clock, never every picture"; no line of game-plan/GAME-PLAN-exact-rules.md
//    names a clock for a file asked again): `FIRST_WAIT` pictures after the first failure, twice as many after
//    each one more, `MOST_WAIT` at the most. They are this module's own, no number of the game.
// 2. THE TEXT SIZE CHANGED INSIDE A RIDE (the order names the family alone) is held the same way by the page
//    (src/app/game.ts `ridePct`): the new size's layouts are asked for, and the ride's screens stay laid at the
//    size it has until they are held.
// 3. A RIDE WHOSE LAYOUTS DO NOT COME AT ITS PRESS does not begin: the page answers the core as for a land
//    that did not load (src/app/game.ts `asksLand`; the plate's words: "This land could not be loaded. Nothing
//    is lost.").
import { HAND_ROOM_FORMS, handRoomPct } from '../ui/binders/first-hand-lesson';
import { CHEST_SOURCE, CHEVRON_SOURCE } from '../ui/edge-marker';
import { RUN_SCREENS } from '../ui/flow';
import { PLATE_FORM } from '../ui/land-refused';
import { layoutPath, layoutsOf, loadLayout, loadedLayout } from '../ui/layouts';
import type { LayoutFile } from '../ui/layouts';
import { widths } from '../ui/own-words';
import type { Family } from '../ui/window-rule';
import { NOT_IN_RUN, SETTINGS_OPENS } from './roads';

/** The Settings' screen (src/app/core.ts `SETTINGS` is this id; the core is not asked here, which it asks). */
export const SETTINGS_SCREEN = 'settings';

/** The screens a ride can show, by their ids (the list of this file's head). */
export const RIDE_SCREENS: readonly string[] = [...new Set([
  ...RUN_SCREENS,
  SETTINGS_SCREEN,
  ...Object.entries(SETTINGS_OPENS).filter(([control]) => !NOT_IN_RUN.includes(control)).map(([, screen]) => screen),
  PLATE_FORM.id,
  CHEVRON_SOURCE.id,
  CHEST_SOURCE.id,
])];

/** Every layout a ride can show for a family at a Text size, each as [id, moment]. */
export function rideForms(family: Family, textPct: number): readonly (readonly [string, string])[] {
  const key = `${family}/${textPct}`;
  let list = lists.get(key);
  if (list === undefined) { list = layoutsOf(RIDE_SCREENS, family, textPct); lists.set(key, list); }
  return list;
}
/** The lists made, by family and Text size: the files of the built game do not change while the page stands. */
const lists = new Map<string, readonly (readonly [string, string])[]>();

// None of these can be drawn over a moving field. Pause itself and its
// confirmations, the hand, and the revive prompt still gate the first step.
const STOPPED = new Set(['victory', 'defeat', SETTINGS_SCREEN, 'remap_keys', 'credits', 'evolve_fuse_choice']);
/**
 * THE ROOM OF TEXT 100 (row O2673; PICK H6 of src/ui/binders/first-hand-lesson.ts, the owner's word of Dec 10,
 * 2026, 11:09 AM MT: "the page holds teach_first_hand_* and teach_second_hand_* of Text 100 beside its own
 * size's"): the layouts a ride holds beside those of its own Text size, each as [id, moment], all of the Text
 * size `handRoomPct()`. None where the ride's own size is that size (they are among `rideForms` already), and
 * none that the family does not carry.
 */
export function roomForms(family: Family, textPct: number): readonly (readonly [string, string])[] {
  const first = handRoomPct();
  if (textPct === first) return [];
  const carried = rideForms(family, first);
  return HAND_ROOM_FORMS.filter(([id, moment]) => carried.some(([i, m]) => i === id && m === moment));
}
/** Everything a ride holds for a family at a Text size, each as [id, moment, Text size]: its own size's, then the room's. */
const heldForms = (family: Family, textPct: number): readonly (readonly [string, string, number])[] =>
  [...rideForms(family, textPct).map(([id, moment]) => [id, moment, textPct] as const), ...roomForms(family, textPct).map(([id, moment]) => [id, moment, handRoomPct()] as const)];

/** PICK 1: the pictures waited after a first failure, and the most waited after any. */
export const FIRST_WAIT = 30;
export const MOST_WAIT = 3840;
/** The pictures waited after the `tries`-th failure in a row: twice as many each time, `MOST_WAIT` at the most. */
export const waitAfter = (tries: number): number => Math.min(MOST_WAIT, FIRST_WAIT * 2 ** Math.max(0, tries - 1));

/** `held`: all of it is here. `coming`: some of it is asked for and has not answered. `owed`: some of it did not come, and waits on its clock. */
export type FormsState = 'held' | 'coming' | 'owed';

export interface FormsIo {
  loaded(id: string, moment: string, family: Family, textPct: number): LayoutFile | null;
  load(id: string, moment: string, family: Family, textPct: number): Promise<LayoutFile>;
  /** The widths' table (src/ui/own-words.ts `widths`). */
  table(): Promise<void>;
  /** Told of every asking as it begins: a promise that ends when the file has come or has not, and never throws. */
  asked?(coming: Promise<boolean>): void;
}

export interface Forms {
  /** Exclude an impossible notice from the ride hold, never from direct reads. */
  requireLandRules(required: boolean): void;
  /** Warm stopped screens after control. Drawing still waits on get() for the actual moment and its siblings. */
  warmStopped(family: Family, textPct: number, deferVictory?: boolean): void;
  /** Ask once, sharing any pending load. Ahead-of-time reads don't count as time spent waiting for controls. */
  get(id: string, moment: string, family: Family, textPct: number, use?: 'show' | 'ahead'): LayoutFile | null;
  /**
   * Ask for everything a ride can show for a family at a Text size, and the widths' table. `now`: a failed file's
   * clock is not waited for (a press of the player, a turn of the window). The answer ends true where all of it
   * is held; null where nothing was asked (all held, or all that is missing waits on its clock).
   */
  hold(family: Family, textPct: number, now?: boolean): Promise<boolean> | null;
  /** How a ride's layouts for a family at a Text size stand, the widths' table among them. */
  state(family: Family, textPct: number): FormsState;
  /**
   * How many files a ride's layouts for a family at a Text size are, the widths' table among them, and how many
   * of them are held (the mark of a press that starts a level counts them: src/ui/press-taken.ts).
   */
  tally(family: Family, textPct: number): { asked: number; come: number };
  /** A picture of the page has passed: the clocks of the files that did not come run. */
  picture(): void;
  /**
   * A layout DID NOT COME (row O1494 (C)): it is not held, it is not on its way, and its last asking failed, so it
   * waits on its clock. A live screen can also offer Back during a prolonged unanswered import.
   */
  owed(id: string, moment: string, family: Family, textPct: number): boolean;
  /**
   * A PRESS OF THE PLAYER ASKS AGAIN (row O1494 (C); the plate's TRY AGAIN): the clocks of the files that did not
   * come are not waited for, so each is asked for at its next asking. Their count of failures stays: one that
   * fails again waits twice as long, as before. A timed-out form can race its still pending import.
   */
  again(): void;
}

type RequestKind = 'preload' | 'demand' | 'retry';
interface Ask { coming: Promise<boolean> | null; tries: number; left: number; preloadOnly: boolean; demandWait?: { last: number; start: number } }
const DEMAND_WAIT = 300;
const TABLE = 'the widths\' table';

const browserIo: FormsIo = { loaded: loadedLayout, load: loadLayout, table: widths };

/** The door to the layouts. `io` is the files' own in the game; a test gives one that fails. */
export function formsOf(given: Partial<FormsIo> = {}, deferStopped = false): Forms {
  const io: FormsIo = { ...browserIo, ...given };
  const asks = new Map<string, Ask>();
  let retryBlocked: (() => void) | undefined;
  let frame = 0;
  let tableHeld = false;
  let landRules = true;
  const required = (family: Family, pct: number) => {
    const all = heldForms(family, pct);
    return deferStopped ? all.filter(([id]) => !STOPPED.has(id) && (landRules || id !== 'land_rules')) : all;
  };
  const warmed = new Set<string>();

  /** A player opening a screen shares any preload, but only real demand starts a retry clock. */
  function ask(name: string, load: () => Promise<unknown>, kind: RequestKind): Promise<boolean> | null {
    const at = asks.get(name) ?? { coming: null, tries: 0, left: 0, preloadOnly: kind === 'preload' };
    if (kind !== 'preload') at.preloadOnly = false;
    if (at.coming !== null) return at.coming;
    if (kind === 'preload' && at.tries > 0) return null;
    if (kind !== 'retry' && at.left > 0) return null;
    asks.set(name, at);
    let loading: Promise<unknown>;
    try { loading = load(); } catch (fault) { loading = Promise.reject(fault); }
    const coming = loading.then(
      () => { asks.delete(name); return true; },
      () => {
        if (at.preloadOnly) asks.delete(name);
        else { at.coming = null; at.tries += 1; at.left = waitAfter(at.tries); }
        return false;
      },
    );
    at.coming = coming;
    io.asked?.(coming);
    return coming;
  }
  const askForm = (id: string, moment: string, family: Family, textPct: number, kind: RequestKind): Promise<boolean> | null =>
    ask(layoutPath(id, moment, family, textPct), () => io.load(id, moment, family, textPct), kind);
  const askTable = (kind: RequestKind): Promise<boolean> | null => (tableHeld ? null : ask(TABLE, () => io.table().then(() => { tableHeld = true; }), kind));

  function state(family: Family, textPct: number): FormsState {
    let owed = false;
    const read = (name: string, held: boolean): boolean => {
      if (held) return false;
      if (asks.get(name)?.coming != null) return true;
      owed = true;
      return false;
    };
    let coming = read(TABLE, tableHeld);
    for (const [id, moment, pct] of required(family, textPct)) coming = read(layoutPath(id, moment, family, pct), io.loaded(id, moment, family, pct) !== null) || coming;
    return coming ? 'coming' : owed ? 'owed' : 'held';
  }

  return {
    requireLandRules(required) { landRules = required; },
    warmStopped(family, textPct, deferVictory = false) {
      if (!deferStopped) return;
      // A player's screen variants share a chunk. Give each worker a whole
      // screen. Adding Victory later must not retry failed menu preloads.
      const queue = [...STOPPED].filter(id => {
        if (deferVictory && id === 'victory') return false;
        const key = family + '/' + textPct + '/' + id;
        if (warmed.has(key)) return false;
        warmed.add(key);
        return true;
      });
      if (!queue.length) return;
      const screens = queue.values();
      const stopped = rideForms(family, textPct).filter(([id, moment]) =>
        STOPPED.has(id) && (id !== 'victory' || moment === 'victory_first_clear'));
      const next = async () => {
        for (const screen of screens) {
          for (const [id, moment] of stopped) {
            if (id !== screen || io.loaded(id, moment, family, textPct) !== null) continue;
            if (!await askForm(id, moment, family, textPct, 'preload')) break;
          }
        }
      };
      void next();
      void next();
    },
    get(id, moment, family, textPct, use = 'show') {
      const held = io.loaded(id, moment, family, textPct);
      if (held !== null) return held;
      const pending = askForm(id, moment, family, textPct, 'demand');
      if (pending && deferStopped && use === 'show') {
        // Only consecutive pictures blocked on this layout count. Core decides which screens can go back.
        const at = asks.get(layoutPath(id, moment, family, textPct))!;
        if (!at.demandWait || at.demandWait.last < frame - 1) at.demandWait = { start: frame, last: frame };
        else at.demandWait.last = frame;
      }
      return held;
    },
    hold(family, textPct, now = false) {
      const coming: Promise<boolean>[] = [];
      const kind = now ? 'retry' : 'demand';
      for (const [id, moment, pct] of required(family, textPct)) {
        if (io.loaded(id, moment, family, pct) !== null) continue;
        const one = askForm(id, moment, family, pct, kind);
        if (one !== null) coming.push(one);
      }
      const table = askTable(kind);
      if (table !== null) coming.push(table);
      if (coming.length === 0) return null;
      const all = Promise.all(coming).then((came) => came.every((ok) => ok) && state(family, textPct) === 'held');
      return all;
    },
    state,
    tally(family, textPct) {
      const forms = required(family, textPct);
      const held = forms.filter(([id, moment, pct]) => io.loaded(id, moment, family, pct) !== null).length;
      return { asked: forms.length + 1, come: held + (tableHeld ? 1 : 0) };
    },
    picture() {
      frame++;
      for (const at of asks.values()) if (at.coming === null && at.left > 0) at.left -= 1;
    },
    owed(id, moment, family, textPct) {
      if (io.loaded(id, moment, family, textPct) !== null) return false;
      const at = asks.get(layoutPath(id, moment, family, textPct));
      if (!at) return false;
      if (at.coming === null) {
        retryBlocked = undefined;
        return at.tries > 0;
      }
      if (at.demandWait?.last !== frame) return false;
      const waited = frame - at.demandWait.start;
      // Only a form blocking the visible screen gets to bring forward its
      // existing chunk retry. Leave the other half for the answer to arrive.
      if (import.meta.env.LOCAL_PLAY && (waited === DEMAND_WAIT / 2 || waited >= DEMAND_WAIT)) {
        const player = globalThis as typeof globalThis & {
          __duskScreen?: { demand(id: string, family: Family, pct: number, moment: string, pressed?: boolean): void };
        };
        if (waited < DEMAND_WAIT) player.__duskScreen?.demand(id, family, textPct, moment);
        else retryBlocked = () => player.__duskScreen?.demand(id, family, textPct, moment, true);
      }
      return waited >= DEMAND_WAIT;
    },
    again() {
      // Only Try Again spends a fresh URL. The panel itself and Back do not.
      retryBlocked?.();
      retryBlocked = undefined;
      for (const at of asks.values()) {
        if (at.coming === null) at.left = 0;
        delete at.demandWait;
      }
    },
  };
}
