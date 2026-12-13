// OWED O3734, THE APP'S DEED OF A NEW THING SEEN TAKES A MOUNT'S ID OUT (the keeper's row of Dec 13, 2026,
// 10:44 AM MT, lent by the app builder's YES BY PATH of 10:45 AM MT for this one file; the lines read by the
// second screens' helper beside his piece A of row O2722).
//
// THE PLAN: game-plan/LEAD-RULINGS.md LR430 (1) as LR511 (17)(ae) amends it: "a thing is NEW from the moment
// it is revealed, won or granted until it has stood whole in view once in its own place ... a focus or a tap
// on it counts as that". The save keeps the list (src/app/save/account.ts, `fresh`: "The save keeps the list;
// who shows a thing takes its id out"). The settlement of a lord's first fall lays his mount's id in it
// (src/app/settle.ts; tests/app/mount-fresh.test.ts holds that).
//
// WHAT IS HELD HERE: the app's taking of the deed `{ type: SEEN_NEW, thing }` (src/app/core.ts, `done`): the id
// asked leaves the account's `fresh`, a MOUNT's as a thing of the Store's, and no other id leaves with it:
//   - with a save: the save has the change at once, and the store holds it for a page opened anew;
//   - with no save: the account the page keeps holds it, as the app hands it to the screen that stays.
//
// HOW THE DEED IS ASKED: on main the Store alone asks it, and for its own things (src/ui/binders/store.ts,
// `press`); no screen of main asks it for a mount. So the Stable's row of the road is laid over by a row made
// here, through the door the app has for rows laid over its own (src/app/core.ts, `CoreOptions.review`: "its
// rows lie over the road's own"): one control more, whose press answers that deed for a mount, and every other
// press and the view the Stable's own. The last test asks the deed as main asks it, by a tap on a new thing's
// tile in the Store, with the mounts' ids beside the thing's, and reads the list in the Store's own view.
//
// NOT HELD HERE: that a screen of the game asks the deed for a mount (none of main does); the NEW mark as it is
// drawn; a page that reads only (the save refuses its change itself, src/app/save/saves.ts `changeAccount`, so
// no fault of the app's lines would show there). One window alone, the first of the showcase's: the deed knows
// no window. The mounts and the Store's things are the data's; no number of the game is typed here; the time
// limit is the folder's named one.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { ReviewDoor } from '../../src/app/review-door';
import { ROADS } from '../../src/app/roads';
import type { RoadScreen } from '../../src/app/roads';
import { createSaves, knownIds, memoryDoor } from '../../src/app/save/index';
import { emptyKept } from '../../src/ui/binders/g2/account';
import { WON } from '../../src/ui/binders/mount_won';
import { SEEN_NEW, stockOf, tileControl, viewOf as storeViewOf } from '../../src/ui/binders/store';
import type { StoreView } from '../../src/ui/binders/store';
import { READS_FILES_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES, windowOf } from './helpers';

const WINDOW = WINDOW_NAMES[0]!;
const STABLE = 'stable';
const STORE = 'store';
/** The control of the row made here: no screen of the game has it. */
const ASK = 'a test asks the deed of a mount seen';
/** The mounts a lord gives (the ids the settlement lays in `fresh`): the first is asked for, the others stay. */
const MOUNT = WON[0]!;
const OTHERS = WON.filter((m) => m !== MOUNT);
/** A thing of the Store that stands on the tab the Store opens on, with nothing revealed: the first of that stock. */
const THING = stockOf(storeViewOf(emptyKept()))[0]!;

/**
 * The door with the one row: the Stable's own, with the control `ASK` that answers the deed for `mount`.
 * `handed` is the list of the new as the app last handed it to the row's view (undefined where it named none).
 */
function doorFor(mount: string): { door: ReviewDoor; handed: () => readonly string[] | undefined } {
  const own = ROADS[STABLE]!;
  let handed: readonly string[] | undefined;
  const made: RoadScreen = {
    ...own,
    view: (account, was, where) => {
      handed = account.fresh === undefined ? undefined : [...account.fresh];
      return own.view(account, was, where);
    },
    press: (view, control, where) =>
      control === ASK ? { kind: 'deed', view, deed: { type: SEEN_NEW, thing: mount }, then: 'stay' } : own.press(view, control, where),
  };
  const door: ReviewDoor = { lands: [], roads: { [STABLE]: made }, lay: (file) => file, fieldZoom: () => null, atStart: () => undefined };
  return { door, handed: () => handed };
}

describe('OWED O3734, LR430 (1) with LR511 (17)(ae): the deed of a new thing seen takes a mount\'s id out of the account\'s list of the new', () => {
  it('the ids asked here are the data\'s: more than one mount a lord gives, each a mount the save knows, and a thing of the Store that is no mount', () => {
    expect(OTHERS.length).toBeGreaterThan(0);
    for (const id of WON) expect(knownIds().mounts.has(id), id).toBe(true);
    expect(THING).toBeDefined();
    expect(WON).not.toContain(THING.id);
    // The Stable's own reducer takes no press on the control made here: the deed below is the made row's alone.
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, account: { ...emptyKept(), fresh: [...WON] } });
    core.openLive(STABLE);
    expect(core.act(ASK)).toBe('none');
  }, READS_FILES_MS);

  it('with a save: the mount\'s id leaves the save\'s list at once and the other mounts\' stay, and a page opened anew on the store reads the same', async () => {
    const map = new Map<string, string>();
    const saves = createSaves({ door: memoryDoor(map) });
    await saves.open();
    await saves.changeAccount((draft) => { draft.fresh = [...WON]; });
    expect(saves.account().fresh).toEqual(WON);
    const { door, handed } = doorFor(MOUNT);
    const core: Core = createCore({ window: windowOf(WINDOW), seed: SEED, saves, review: door });
    core.openLive(STABLE);
    expect(core.act(ASK)).toBe('screen');
    expect(core.screen().id).toBe(STABLE);
    // At once: before the store has answered.
    expect(saves.account().fresh).toEqual(OTHERS);
    expect(handed()).toEqual(OTHERS);
    await saves.retry();
    expect(saves.account().fresh).toEqual(OTHERS);
    const anew = createSaves({ door: memoryDoor(map) });
    await anew.open();
    expect(anew.account().fresh).toEqual(OTHERS);
    // Asked again for a mount whose id is out: nothing more leaves.
    expect(core.act(ASK)).toBe('screen');
    await saves.retry();
    expect(saves.account().fresh).toEqual(OTHERS);
  }, READS_FILES_MS);

  it('with no save: the mount\'s id leaves the list of the account the page keeps and the other mounts\' stay', () => {
    const { door, handed } = doorFor(MOUNT);
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, account: { ...emptyKept(), fresh: [...WON] }, review: door });
    core.openLive(STABLE);
    expect(core.act(ASK)).toBe('screen');
    expect(core.screen().id).toBe(STABLE);
    expect(handed()).toEqual(OTHERS);
    // Each of the others in its turn, on a page of its own: its id alone leaves.
    for (const mount of OTHERS) {
      const next = doorFor(mount);
      const page = createCore({ window: windowOf(WINDOW), seed: SEED, account: { ...emptyKept(), fresh: [...WON] }, review: next.door });
      page.openLive(STABLE);
      expect(page.act(ASK), mount).toBe('screen');
      expect(next.handed(), mount).toEqual(WON.filter((m) => m !== mount));
    }
  }, READS_FILES_MS);

  it('as main asks it, by a tap on a new thing\'s tile in the Store: the thing\'s id leaves and every mount\'s stays; a tap on it again takes nothing more', () => {
    const laid = [...WON, THING.id];
    const core = createCore({ window: windowOf(WINDOW), seed: SEED, account: { ...emptyKept(), fresh: laid } });
    /** The list as the app hands it to the Store's view (src/ui/binders/store.ts, `viewOf`: the account's own). */
    const shown = (): readonly string[] => (core.view() as StoreView).fresh;
    core.openLive(STORE);
    expect(core.act(tileControl(THING.id))).toBe('screen');
    expect(core.screen().id).toBe(STORE);
    expect((core.view() as StoreView).picked).toBe(THING.id);
    expect(shown()).toEqual(WON);
    expect(core.act(tileControl(THING.id))).toBe('screen');
    expect(shown()).toEqual(WON);
  }, READS_FILES_MS);
});
