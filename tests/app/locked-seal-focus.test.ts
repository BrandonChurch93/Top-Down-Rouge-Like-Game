// ROW O3099 (the keeper's, numbered Dec 11, 2026, 4:57 AM MT; owner: the app's builder): ON THE LAND VIEW A PRESS
// OF A LOCKED SEAL THROWS THE KEYS' FOCUS TO THE FIRST SEAL.
//
// THE PLAN (READ on main caf5e0f3; the same lines on main 567ee9a4):
//   - game-plan/SCREENS-menus.md l.587: "A lock line in a detail area (Store, Outfitter, Loadout, Stable, Codex,
//     Upgrades, the World Map's land tip, the Land view's level panel) opens nothing, so focus stays on the thing";
//   - l.581: "A locked level shows `Win the level before` in the level panel, in place of `START` (LR243)";
//   - game-plan/GAME-PLAN-exact-rules.md l.145: "Locked map stops, mounts, shop entries and the like show what
//     opens them on focus or tap";
//   - game-plan/GAME-PLAN-settings.md l.325: "focus stays visible and keyboard, mouse or touch takes over
//     seamlessly" (said of a controller lost on the menus).
// So the locked seal that was pressed is "the thing", and the focus stays on it, whichever device pressed it.
//
// THE FAULT, MEASURED on main caf5e0f3's built page in the computer's window, a fresh account, the seal of level 5
// (Dec 11, 2026; floor reader 6 found it on the live page at 4:42 AM MT):
//   B  the keys all the way: the focus stepped to the locked seal, Enter: `land_view/level_locked` stands and the
//      focus reads the seal of level 1; one step on, level 2;
//   A  the mouse all the way, a click on the locked seal: at the next key the focus reads the seal of level 1;
//   C  the keys' focus stepped to the seal of level 4, then a click on the locked seal: at the next key the focus
//      reads the seal of level 4, where the keys left it.
//
// THE CODE (READ; the lines are main 567ee9a4's), two causes:
//   THE WAIT (B). The page asks its one `Focus` where it stands at every picture while the keys or the controller
//   lead (src/app/game.ts `showScreen`, l.1388: `focus.on(core.screen(), controlsNow())`), and `controlsNow`
//   (l.478) gives NO control while the picture waits (`stale`: the locked moment's pictures are on their way,
//   `kitHolds`, l.1143; or a fade). `Focus.on` (src/app/inputs/intents.ts) stores what it answers, so asked with no
//   control it stores none, and at the picture that comes it lands as on a new screen: on the first control that is
//   not of the header, the first seal. On the core alone, where no picture waits, the same Confirm keeps the focus
//   on the seal: that is the CONTROL here, and why no test of the core saw the fault.
//   THE POINTER (A, C). The page tells the Focus every press (l.1835: `focus.press(core.screen(), hit.id)`) and,
//   while a pointer leads, tells it the screen and does not ask it (l.1369: `focus.sees`). `Focus.press` keeps
//   the press for the way back from a land that did not load, and nothing else: the control in focus is not moved.
//
// HELD HERE, on the real core with the real composed screens, in every window, for a fresh account and for
// accounts with levels won, on the first locked seal and on the land's last, the Focus told as the page tells it:
//   CONTROL  a pointer's press of a locked seal is taken: the Land view stands on that level, on its locked
//            moment, START takes no press, and the seal still takes one;
//   CONTROL  by the keys alone, no picture waiting (the focus stepped to the locked seal, Confirm), the focus
//            stays on the seal;
//   OWED 1   the same by the keys, the picture after the Confirm waiting once before it comes: the focus stands
//            on the seal;
//   OWED 2   a second Confirm then leaves the chosen level as it was: the locked level, not the land's first;
//   OWED 3   a pointer's press of a locked seal, the pointer having led all the way or the keys having led to
//            the Land view: the focus the keys take up stands on that seal.
// THE WAIT is the cause of row O3079 too (floor reader 3's red, tests/app/store-first-visit-focus.test.ts on a
// head not main: a moment laid for the first time on the Store): its one cure turns OWED 1 and OWED 2 here.
// RED TODAY in every window. OWED 3 where the pointer led all the way is kin of row O3007 (tests/app/
// land-view-focus.test.ts on a head not main): a cure of the first landing that takes the chosen level's seal
// would turn that half and not the other.
// THE CURE is the focus's or the page's (src/app/inputs/intents.ts; src/app/game.ts), the owner's to choose. No
// test rides src/app/game.ts, so the page's own calls are repeated here by three helpers (`pictureWaits`,
// `pointerPress`, `keysTakeUp`), each with the page's line: if the cure is laid in the page, and not in the
// Focus, those helpers take the page's new calls. Each OWED is an expected fail with its row in
// tests/tools/skips.list.ts. No number of the game is typed here.
//
// CURED, Dec 11, 2026 (the app's builder): THE WAIT. `Focus.on` asked with no control at all leaves the focus as
// it stands (src/app/inputs/intents.ts): OWED 1 and OWED 2 are plain tests now, green in the four windows, and
// their two rows are out of tests/tools/skips.list.ts. OWED 3 (THE POINTER) now checks addendum 055, rule 9,
// including a press from one locked seal to another while the keys or controller take over through a wait.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { LANDS_KEPT, emptyKept } from '../../src/ui/binders/g2/account';
import type { Kept } from '../../src/ui/binders/g2/account';
import { START, isOpenLevel, sealControl } from '../../src/ui/binders/land_view';
import type { LandMoment, LandView } from '../../src/ui/binders/land_view';
import showcase from '../../config/showcase.json';
import { WINDOW_NAMES, composed, makeCore } from './helpers';

/**
 * The time one test may take, in the machine's milliseconds: it reads the carried layouts of every screen on
 * the way from the Title to the Land view and composes them, for each account and each seal (the lead's rule of
 * Dec 4, 2026, 1:22 AM MT: a named number of the test's own, 60,000 at least where it reads a carried file).
 */
const WAY_MS = 60_000;
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const LAND = 'land_view';
const LOCKED: LandMoment = 'level_locked';
const CONFIRM: Intent = { kind: 'confirm' };
const ON: Intent = { kind: 'focus', step: 1, tab: true };
/** The first land and its levels, as the account's own list names them. */
const FIRST = LANDS_KEPT[0]!;
const LEVELS = FIRST.levels.map((l) => l.level);
/** The accounts: fresh, the first level won, and about half of the land's levels won (each leaves locked levels). */
const WON = [...new Set([0, 1, Math.floor(LEVELS.length / 2)])].filter((n) => n >= 0 && n < LEVELS.length);
const account = (won: number): Kept => ({ ...emptyKept(), clears: won === 0 ? {} : { [FIRST.code]: LEVELS.slice(0, won) } });
const ids = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled && c.id !== 'pause').map((c) => c.id);
const viewOf = (core: Core): LandView => core.view() as LandView;

/** The Land view of an account, reached from the Title by presses: the control of each screen that leads on is found, not named (tests/app/map-focus.test.ts, `atMap`). */
function atLand(window: string, kept: Kept): Core {
  const reach = (path: readonly string[]): Core => {
    const core = makeCore(window, undefined, undefined, kept);
    core.openScreen('title', 'returning_main');
    for (const id of path) core.act(id);
    return core;
  };
  const queue: string[][] = [[]];
  const seen = new Set<string>();
  while (queue.length > 0) {
    const path = queue.shift()!;
    const from = reach(path);
    if (from.screen().id === LAND) return from;
    if (seen.has(from.screen().id)) continue;
    seen.add(from.screen().id);
    for (const id of new Set(ids(from))) queue.push([...path, id]);
  }
  throw new Error('no press leads from the Title to the Land view');
}

/** The locked levels a test presses: the first that is locked and the land's last, once each. */
const lockedOf = (core: Core): number[] => {
  const locked = LEVELS.filter((level) => !isOpenLevel(viewOf(core), level));
  return [...new Set([locked[0]!, locked[locked.length - 1]!])];
};

/** A pointer's press on a control, as the page takes it (src/app/game.ts l.1835), and the picture after it (`showScreen`, l.1369: the pointer leads, so the Focus is told the screen and not asked). */
function pointerPress(core: Core, focus: Focus, id: string): void {
  focus.press(core.screen(), id);
  core.act(id);
  focus.sees(core.screen());
}
/** The focus the keys take up: the page's picture after a key (`showScreen`, l.1388: the Focus is asked, with the controls that stand). */
const keysTakeUp = (core: Core, focus: Focus): string | null => focus.on(core.screen(), composed(core).controls);
/** A picture that waits while the keys lead: the page asks the Focus all the same, and with no control (`showScreen`, l.1388; `controlsNow`, l.478: none while the picture is `stale` or fades). */
const pictureWaits = (core: Core, focus: Focus): string | null => focus.on(core.screen(), []);

/** The keys all the way: the focus stepped to the seal of a locked level, and Confirm. */
function keysConfirm(window: string, won: number, level: number): { core: Core; focus: Focus } {
  const core = atLand(window, account(won));
  const focus = new Focus();
  ids(core).some(() => keysTakeUp(core, focus) === sealControl(level) || (takeIntent(core, focus, composed(core).controls, ON), false));
  if (keysTakeUp(core, focus) !== sealControl(level)) throw new Error(`the focus does not step to the seal of level ${level}: it stands on ${String(keysTakeUp(core, focus))}`);
  takeIntent(core, focus, composed(core).controls, CONFIRM);
  return { core, focus };
}

/** Every account and every locked seal of it: what `read` gives of that seal, against what is owed of it. */
function each<T>(window: string, read: (won: number, level: number) => T, owed: (level: number) => T): string[] {
  const wrong: string[] = [];
  for (const won of WON) {
    for (const level of lockedOf(atLand(window, account(won)))) {
      const got = read(won, level);
      if (got !== owed(level)) wrong.push(`${won} won, the locked seal of level ${level}: ${String(got)}, owed ${String(owed(level))}`);
    }
  }
  return wrong;
}

describe('the Land view: the focus after a press of a locked seal (row O3099)', () => {
  for (const window of WINDOWS) {
    it(`CONTROL, ${window}: a pointer's press of a locked seal is taken: the Land view stands on that level, locked, START takes no press and the seal still takes one`, () => {
      for (const won of WON) {
        const locked = lockedOf(atLand(window, account(won)));
        expect(locked.length, `${won} won: the land holds a locked level`).toBeGreaterThan(0);
        for (const level of locked) {
          const core = atLand(window, account(won));
          expect(level, `${won} won`).not.toBe(LEVELS[0]);
          expect(ids(core), `${won} won, before the press`).toContain(sealControl(level));
          pointerPress(core, new Focus(), sealControl(level));
          expect(`${core.screen().id}/${core.screen().moment}`, `${won} won, level ${level}`).toBe(`${LAND}/${LOCKED}`);
          expect(viewOf(core).level, `${won} won`).toBe(level);
          expect(ids(core), `${won} won, level ${level}`).not.toContain(START);
          expect(ids(core), `${won} won, level ${level}`).toContain(sealControl(level));
        }
      }
    }, WAY_MS);

    it(`CONTROL, ${window}: by the keys alone, no picture waiting (the focus stepped to a locked seal, Confirm), the Land view stands on that level, locked, and the focus stays on the seal`, () => {
      expect(each(window, (won, level) => { const { core } = keysConfirm(window, won, level); return `${core.screen().id}/${core.screen().moment}/${viewOf(core).level}`; }, (level) => `${LAND}/${LOCKED}/${level}`)).toEqual([]);
      expect(each(window, (won, level) => { const { core, focus } = keysConfirm(window, won, level); return keysTakeUp(core, focus); }, sealControl)).toEqual([]);
    }, WAY_MS);

    it(`OWED 1 (row O3099), ${window}: by the keys, the picture after the Confirm on a locked seal waiting once before it comes: the focus stands on that seal`, () => {
      expect(each(window, (won, level) => { const { core, focus } = keysConfirm(window, won, level); pictureWaits(core, focus); return keysTakeUp(core, focus); }, sealControl)).toEqual([]);
    }, WAY_MS);

    it(`OWED 2 (row O3099), ${window}: a second Confirm after that wait leaves the chosen level as it was`, () => {
      expect(each(window, (won, level): number | string => {
        const { core, focus } = keysConfirm(window, won, level);
        pictureWaits(core, focus);
        takeIntent(core, focus, composed(core).controls, CONFIRM);
        return core.screen().id === LAND ? viewOf(core).level : core.screen().id;
      }, (level) => level)).toEqual([]);
    }, WAY_MS);

    it(`OWED 3 (row O3099), ${window}: a pointer's press of a locked seal, the pointer having led all the way or the keys having led to the Land view: the focus the keys take up stands on that seal`, () => {
      const pressed = (keysLedFirst: boolean) => (won: number, level: number): string | null => {
        const core = atLand(window, account(won));
        const focus = new Focus();
        // The page's first picture of the Land view: the Focus is asked where the keys or the controller led there, told alone where a pointer did.
        if (keysLedFirst) keysTakeUp(core, focus); else focus.sees(core.screen());
        pointerPress(core, focus, sealControl(level));
        return keysTakeUp(core, focus);
      };
      expect([...each(window, pressed(false), sealControl).map((line) => `the pointer led: ${line}`), ...each(window, pressed(true), sealControl).map((line) => `the keys led: ${line}`)]).toEqual([]);

      // Same locked moment, different seal. Confirm is the first key or pad button after a waiting picture.
      const [first, last] = lockedOf(atLand(window, account(0)));
      expect(last).toBeDefined();
      const { core, focus } = keysConfirm(window, 0, first!);
      pointerPress(core, focus, sealControl(last!));
      expect(pictureWaits(core, focus)).toBeNull();
      takeIntent(core, focus, composed(core).controls, CONFIRM);
      expect(viewOf(core).level).toBe(last);
      expect(keysTakeUp(core, focus)).toBe(sealControl(last!));
      // A later step belongs to the player, not to that old press, even through another wait.
      takeIntent(core, focus, composed(core).controls, ON);
      const next = keysTakeUp(core, focus);
      expect(next).not.toBeNull();
      expect(next).not.toBe(sealControl(last!));
      pictureWaits(core, focus);
      expect(keysTakeUp(core, focus)).toBe(next);
    }, WAY_MS);
  }
});
