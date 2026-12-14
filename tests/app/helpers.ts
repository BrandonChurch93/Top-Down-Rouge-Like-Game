// What the tests of the app share: a core at a reference window, the way to a hand, and the controls of
// the screen showing, composed from its carried layout as the page composes them.
import { existsSync, readFileSync } from 'node:fs';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { underBanner } from '../../src/app/leave-banner';
import { underPackNotice } from '../../src/app/pack-notice-over';
import { stoodUnder, underLost } from '../../src/app/lost-over';
import { buildModules, stepHz, stubBoss, stubDirector, stubEnemies } from '../../src/sim/index';
import type { Modules, State } from '../../src/sim/index';
import type { Kept } from '../../src/ui/binders/g2/account';
import { screens as REVIVE_SCREENS } from '../../src/ui/binders/revive_prompt';
import { bound } from '../../src/ui/bound';
import { chestFile, pctOf } from '../../src/ui/chest-extras';
import { CHEST_SHOW_DEPTHS } from '../../src/ui/chest-show-look';
import { compose } from '../../src/ui/compose';
import type { Composed } from '../../src/ui/compose';
import { crossFade } from '../../src/ui/cross-fade';
import { faultView, RIDE_STOPPED } from '../../src/ui/fault-plate';
import { NO_RIDE_MOMENT, noRideView } from '../../src/app/fault-no-ride';
import type { RunUi, ScreenNow } from '../../src/ui/flow';
import { LAND_REFUSED, PLATE_FORM, plateView } from '../../src/ui/land-refused';
import { laidLayout, layoutPath } from '../../src/ui/layouts';
import type { LayoutFile } from '../../src/ui/layouts';
import { revivePatch } from '../../src/ui/revive-patch';
import { underSaveBanner } from '../../src/ui/save-banner';
import { referenceWindow, textScales } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

const windows = showcase.windows as unknown as Record<string, { width: number; height: number }>;
export const WINDOW_NAMES = Object.keys(windows);
export const windowOf = (name: string) => referenceWindow(name, windows[name]!);
export const SEED = showcase.seed;
export const makeCore = (window = 'wide', seed = SEED, modules?: () => Modules, account?: Kept): Core => createCore({ window: windowOf(window), seed, ...(modules ? { modules } : {}), ...(account ? { account } : {}) });

/** The registry with no foe on the field: the enemies, the director and the boss are the contract's stubs, every other module the real one. The one way a test rides a whole level to its Clear. */
export const quietField = (): Modules => ({ ...buildModules(), enemies: stubEnemies, director: stubDirector, boss: stubBoss });

/**
 * Whether the screen a core shows is served from a file a script has laid (src/ui/laid/; the page's door,
 * src/ui/layouts.ts `laidLayout`): the Level up hand on the phone held on its side (the lead's cm260 of Dec 13,
 * 2026). A test that holds a rule of the carried card asks this where addendum 037 changes the rule for a laid face.
 */
export function servedLaid(core: Core): boolean {
  const screen = core.screen();
  return screen.moment !== null && laidLayout(layoutPath(screen.id, screen.moment, core.layout().family, core.store.textSizePct())) !== null;
}
/** A carried layout, at the first Text size unless one is named (1.25, 1.5: as the file's own `text_scale`). */
export function layoutFile(id: string, moment: string, family: string, textScale: number = textScales()[0]!): LayoutFile {
  const tail = textScale === textScales()[0] ? '' : `_t${pctOf(textScale)}`;
  // As the page's door gives it (src/ui/layouts.ts `fileOf`): the file a script has laid for that name where one
  // is laid (src/ui/laid/), the carried file otherwise. tests/app/hand-laid-door.test.ts holds the two together.
  const name = `${id}/${moment}_${family}${tail}.json`;
  const laid = new URL(`../../src/ui/laid/${name}`, import.meta.url);
  return existsSync(laid) ? JSON.parse(readFileSync(laid, 'utf8')) as LayoutFile : carriedFile(id, moment, family, textScale);
}
/**
 * The CARRIED file of that name (src/ui/layouts/), whether or not a script has laid one over it. Where one is laid
 * no page serves the carried file: a test asks it only to hold what a binder does with the carried form while its
 * lines stand, and says so at its call.
 */
export function carriedFile(id: string, moment: string, family: string, textScale: number = textScales()[0]!): LayoutFile {
  const tail = textScale === textScales()[0] ? '' : `_t${pctOf(textScale)}`;
  return JSON.parse(readFileSync(new URL(`../../src/ui/layouts/${id}/${moment}_${family}${tail}.json`, import.meta.url), 'utf8')) as LayoutFile;
}

/** The screen showing, composed as the page composes it. */
export function composed(core: Core, scroll?: Record<string, number>): Composed {
  const now = composedAs(core, core.screen(), core.fixed() ? null : core.state(), core.ui(), scroll);
  // The calm frame's fade (Core.fading): the frame and the decision it fades into, as one picture, as the page
  // draws them (src/app/game.ts `showScreen`; src/ui/cross-fade.ts).
  const fade = core.fading();
  return fade === null ? now : crossFade(now, composedAs(core, fade.screen, fade.state, fade.ui, scroll), fade.share, [CHEST_SHOW_DEPTHS.under, CHEST_SHOW_DEPTHS.mid, CHEST_SHOW_DEPTHS.over]);
}

/** A screen of the core composed as the page composes it, from the state and the app's word given. */
function composedAs(core: Core, shown: ScreenNow, state: State | null, said: RunUi, scroll?: Record<string, number>): Composed {
  // Under the lost controller's prompt the page that stood is laid, and the prompt's own layer over it, as the
  // page does (src/app/game.ts; src/app/lost-over.ts; O2639).
  const stood = core.fixed() ? null : stoodUnder(shown, state, said);
  const screen = stood === null ? shown : stood.screen;
  const ui = stood === null ? said : stood.ui;
  const lay = core.layout();
  // The file of the Text size the store holds, as the page takes it.
  const scale = textScales().find((s) => pctOf(s) === core.store.textSizePct()) ?? textScales()[0]!;
  // The view of a land that did not load is a screen of its own, laid from the kit's recovery panel alone (src/app/game.ts).
  if (screen.id === LAND_REFUSED) return compose(plateView(layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family, scale), core.under().id), lay, { overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
  // The plate of a loop that threw in a ride is laid from the same panel (src/ui/fault-plate.ts), the ride's picture stilled under it.
  if (screen.id === RIDE_STOPPED) return compose((screen.moment === NO_RIDE_MOMENT ? noRideView : faultView)(layoutFile(PLATE_FORM.id, PLATE_FORM.moment, lay.family, scale)), lay, { overScene: screen.moment !== NO_RIDE_MOMENT || core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
  const own = layoutFile(screen.id, screen.moment ?? screen.id, lay.family, scale);
  // The chest's summary takes Redraw and the overflow's note from other composed files, as the page does (src/app/game.ts).
  const file = screen.id === 'chest' ? chestFile(own, state, (moment, scale) => layoutFile(screen.id, moment, lay.family, scale))! : own;
  const sibling = (moment: string): LayoutFile | null => { try { return layoutFile(screen.id, moment, lay.family, scale); } catch { return null; } };
  const bare = bound(screen.id, file, state, ui, !core.fixed(), sibling, core.view());
  // The review door of the play copy lays over the binder's work, as the page does (src/app/game.ts).
  // The clear patch under the fallen prompt stands on the rider, as the page lays it (src/app/game.ts; O1381).
  const patched = (REVIVE_SCREENS as readonly string[]).includes(screen.id) && state !== null ? { ...bare, elements: revivePatch(bare.elements, state.rider.pos, state.view, lay) } : bare;
  // The banner of a store that refuses stands over the Leave prompt, as the page lays it (src/app/game.ts; O2619).
  const bannered = core.fixed() ? patched : underBanner(screen.id, core.saveStands(), patched, (id, moment) => layoutFile(id, moment, lay.family, scale))!;
  const reviewed = !core.fixed() && core.review !== null ? core.review.lay(bannered, screen, sibling) : bannered;
  const lostSibling = (moment: string): LayoutFile | null => { try { return layoutFile(shown.id, moment, lay.family, scale); } catch { return null; } };
  const doored = stood === null ? reviewed : underLost(reviewed, bound(shown.id, layoutFile(shown.id, shown.moment ?? shown.id, lay.family, scale), state, said, true, lostSibling, core.view()));
  // The save's banner on a screen whose file holds none, as the page lays it (src/app/game.ts; src/ui/save-banner.ts).
  const laid = underSaveBanner(doored, core.banner(), (id, moment) => layoutFile(id, moment, lay.family, scale), core.saveChanged())!;
  // The packs' notice over the Loadout and the World Map, last of all, as the page lays it (src/app/game.ts; src/app/pack-notice-over.ts; row O3869).
  const noticed = underPackNotice(laid, core.noticeOver(), (id, moment) => layoutFile(id, moment, lay.family, scale))!;
  return compose(noticed, lay, { overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut, ...(scroll === undefined ? {} : { scroll }) });
}

const SECONDS_PER_MINUTE = 60; // a unit of time
/** The most steps a hand can take to open on today's registry: a minute of the wave clock (the stand-in of the experience), twice over. */
export const handLimit = (): number => SECONDS_PER_MINUTE * stepHz() * WINDOW_NAMES.length;

/** Step until the screen's id is the one asked; throws past the limit. Returns the steps taken. */
export function stepTo(core: Core, id: string, limit = handLimit()): number {
  let n = 0;
  while (core.screen().id !== id) {
    if (n >= limit || !core.step()) throw new Error(`"${id}" was not reached in ${n} steps; the screen is ${JSON.stringify(core.screen())}`);
    n += 1;
  }
  return n;
}

/** From the Title of a first launch to an open hand that takes presses. */
export function toHand(core: Core): void {
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  const state = core.state()!;
  const overlay = state.run.overlay!;
  while (core.state()!.run.gateTick < overlay.inputFrom) core.step();
}

/**
 * THE ROAD TO DEFEAT OF A TEST THAT ONLY WANTS A DEFEAT TO STAND ON: A REAL DEATH BY THE TEST'S HAND (the lead's
 * ruling of Dec 9, 2026, 3:57 AM MT, (B) (i): "ONE helper in tests/app/helpers.ts, a real death by the tests
 * hand as tests/app/death-moment.test.ts does it, Defeat by the route death"). End the run is no such road: by
 * the plan it goes to the Main menu (game-plan/exact-rules, l.113), and the tests that rode it to Defeat ride this.
 * A Pause that stands is resumed first (under it the field takes no step and no hit lands); then the last of
 * the rider's health is gone with no revive left, the ride is stepped to its end, and the death moment is
 * stepped out. The ride may stand at any step (a stored ride in the middle of its way too).
 * Returns the steps taken. No number of the game is typed here: the limit is the hand's own (`handLimit`).
 */
export function toDefeat(core: Core): number {
  let n = 0;
  while (core.state()!.run.pause !== null && n < handLimit()) { core.act('run.pause.resume'); core.step(); n += 1; }
  const state = core.state()!;
  state.rider.reviveLeft = 0;
  state.rider.hp = 0;
  while (core.state()!.run.end === null && n < handLimit()) { core.step(); n += 1; }
  return n + pastDeathMoment(core);
}

/** Step the death moment out (kit/addenda/012 rule 4; src/app/core.ts): the steps the app still counts before Defeat opens. Returns how many. */
export function pastDeathMoment(core: Core): number {
  let n = 0;
  while ((core.ui().deathMomentLeft ?? 0) > 0) { core.step(); n += 1; }
  return n;
}
