// The screens of the menus on the road (game-plan/SCREENS-menus.md l.569, "Parent and Back"): a row a
// screen, each with the three things the road asks of a screen's binder file (src/ui/road.ts): the view of
// an account, what a press asks, and the composed moment that shows a view. The core walks the steps
// (src/app/core.ts); nothing here holds a state. A screen with no row here is not on the road: a step that
// names it is refused. The Settings are the core's own (their view is the store's values).
import type { Step } from '../ui/road';
import { openLevel, rideOf } from '../ui/binders/g2/account';
import type { Kept } from '../ui/binders/g2/account';
import type { Ride } from '../ui/binders/g2/ride';
import * as abandon from '../ui/binders/abandon_confirm';
import * as buy from '../ui/binders/buy_confirm';
import * as achievements from '../ui/binders/codex_achievements';
import * as armoury from '../ui/binders/codex_armoury';
import * as bestiary from '../ui/binders/codex_bestiary';
import * as credits from '../ui/binders/credits';
import * as erase from '../ui/binders/delete_save';
import * as bring from '../ui/binders/import_save';
import * as land from '../ui/binders/land_view';
import * as loadout from '../ui/binders/loadout';
import * as main from '../ui/binders/main_menu';
import * as won from '../ui/binders/mount_won';
import * as outfitter from '../ui/binders/outfitter';
import * as refund from '../ui/binders/refund_confirm';
import * as remap from '../ui/binders/remap_keys';
import * as resume from '../ui/binders/resume_panel';
import * as stable from '../ui/binders/stable';
import * as store from '../ui/binders/store';
import * as title from '../ui/binders/title';
import * as forge from '../ui/binders/upgrades';
import * as map from '../ui/binders/world_map';

/** Where the road stands, for what a screen's moment or press depends on beside its view. */
export interface Where {
  /** The family of the window (src/ui/window-rule.ts). */
  family: string;
  /** The moments of the screen that this family holds a layout of. */
  moments: readonly string[];
  /** The screen is shown over a paused run (Settings from Pause, and what Settings open). */
  paused: boolean;
  /** The bindings the app holds (Remap keys). */
  bindings: remap.Bindings;
  /** A controller is attached and no keyboard is: the one list of Remap keys is the controller's (GAME-PLAN-settings.md l.309). */
  padAlone?: boolean;
}

/** One screen on the road. `was` is the opener's `with`, or the view the screen was left with; undefined on a first opening with nothing given. */
export interface RoadScreen {
  view(account: Kept, was: unknown, where: Where): unknown;
  press(view: unknown, control: string, where: Where): Step<unknown> | null;
  /** The composed moment of a view; null where the screen keeps the moment it stands on. */
  moment(view: unknown, where: Where): string | null;
  /** The moment a screen that names none of a view is opened on. */
  opensOn?: string;
}

/** A row of the shape the screens of G2 share: `viewOf(account, was)`, `press(view, control)`, `momentOf(view)`. */
function row<V>(file: { viewOf(account: Kept, was?: never): V; press(view: V, control: string): Step<V> | null }, moment: (view: V, where: Where) => string | null): RoadScreen {
  return {
    view: (account, was) => (file.viewOf as (account: Kept, was?: unknown) => V)(account, was),
    press: (view, control) => file.press(view as V, control),
    moment: (view, where) => moment(view as V, where),
  };
}
/** A row whose view is not read off the account: `first()` where nothing is given, else what was given or left. */
function held<V>(first: (where: Where) => V, press: (view: V, control: string, where: Where) => Step<V> | null, moment: (view: V, where: Where) => string | null): RoadScreen {
  return {
    view: (_account, was, where) => was ?? first(where),
    press: (view, control, where) => press(view as V, control, where),
    moment: (view, where) => moment(view as V, where),
  };
}

/**
 * What the prompt of an Abandon stands on: its view, and on the road of a Ride the ride that was asked
 * (src/ui/binders/g2/ride.ts, `rideStep`: the prompt is opened `with` its road and that ride), which the
 * core begins once the saved one is settled (game-plan/SCREENS-menus.md l.579: "confirm from Ride starts the
 * requested ride").
 */
export type AbandonAsked = abandon.AbandonView & { ride?: Ride };

/**
 * The moment the Loadout stands on. STAND-IN: the Loadout's file names no moment of a view (its two composed
 * moments are one screen, with the focus on RIDE OUT in the second), so the road shows the one it showed before.
 */
const LOADOUT_MOMENT = 'save_a';
/** The moment Remap keys open on: the keyboard's list at rest, the device its view opens on (src/ui/binders/remap_keys.ts lays every other form over it from its siblings). */
const REMAP_MOMENT = 'list';

export const ROADS: Readonly<Record<string, RoadScreen>> = {
  title: row(title, (view) => title.momentOf(view)),
  main_menu: row(main, (view, where) => main.momentOf(view, where.moments)),
  world_map: row(map, (view) => map.momentOf(view)),
  land_view: row(land, (view) => land.momentOf(view)),
  loadout: row(loadout, () => LOADOUT_MOMENT),
  outfitter: row(outfitter, (view, where) => outfitter.momentOf(view, where.moments)),
  store: row(store, (view, where) => store.momentOf(view, where.moments)),
  stable: row(stable, (view, where) => stable.momentOf(view, where.moments)),
  upgrades: row(forge, (view, where) => forge.momentOf(view, where.moments)),
  buy_confirm: row(buy, (view, where) => buy.momentOf(view, where.moments)),
  refund_confirm: row(refund, (view) => refund.momentOf(view)),
  mount_won: row(won, (view, where) => won.momentOf(view, where.moments)),
  // THE KEPT RIDE (OWED O1360; game-plan/SCREENS-menus.md l.578, l.579; GAME-PLAN-exact-rules.md l.197, I7).
  // The saved ride is the account's `run` as the core hands it (src/app/core.ts, `account`): the ride whole,
  // or, for a ride this build cannot read (l.135, H9), the panel's own word handed by the core at the opening
  // (the account tells the menus no ride then: src/app/core.ts, `unread`). The view of a ride that reads is
  // read off the account at every standing, so a way back shows the ride as the save then holds it. With no
  // ride to show there is no view, no moment and no press: the screen is not opened.
  resume_panel: {
    view: (account, was): resume.ResumeView | null => {
      const run = rideOf(account) ?? ((was as Partial<resume.ResumeView> | null | undefined)?.run === resume.UNREADABLE ? resume.UNREADABLE : null);
      return run === null ? null : { wallet: account.gold, open: openLevel(account), run };
    },
    press: (view, control) => (view === null ? null : resume.press(view as resume.ResumeView, control)),
    moment: (view, where) => (view === null ? null : resume.resumeMoment(view as resume.ResumeView, false, where.moments)),
  },
  // The prompt of an Abandon: only over a ride that can be told (its share is the ride's own gold; a ride
  // that cannot be read has the panel's DISCARD RUN and no value, H9: "no invented run value").
  abandon_confirm: {
    view: (account, was): AbandonAsked | null => {
      const run = rideOf(account), given = was as Partial<AbandonAsked> | null | undefined;
      if (run === undefined || given === null || given === undefined || (given.road !== 'resume' && given.road !== 'ride')) return null;
      return { road: given.road, wallet: account.gold, open: openLevel(account), run, ...(given.ride === undefined ? {} : { ride: given.ride }) };
    },
    press: (view, control) => (view === null ? null : abandon.press(view as AbandonAsked, control)),
    moment: (view) => (view === null ? null : abandon.abandonMoment((view as AbandonAsked).road)),
  },
  // The Codex (G3): its views are the lists' fixture until the save keeps what they read (the PICK is each file's own).
  // PICK (game-plan/SCREENS-menus.md l.586 names no entry the Armoury opens on; every composed file of it holds
  // a detail beside or under its list): with no entry chosen the Armoury stands on its first composed moment.
  codex_armoury: held(() => armoury.shownView(), (view, control) => armoury.press(view, control), (view) => (view.chosen === undefined ? armoury.SHAPES.evolve : armoury.armouryMoment(view.chosen))),
  codex_bestiary: held(() => bestiary.shownView(), (view, control, where) => bestiary.press(view, control, !bestiary.pagedIn(where.family), where.moments), (view, where) => bestiary.viewMoment(view, !bestiary.pagedIn(where.family), where.moments)),
  codex_achievements: held(() => achievements.shownView(), (view, control) => achievements.press(view, control), (view) => achievements.achievementsMoment(view)),
  // What the Settings open (l.577: "Delete Save has two steps"; l.547; l.588).
  delete_save: held((): erase.DeleteView => ({ step: erase.STEPS[0] }), (view, control) => erase.press(view, control), (view) => erase.deleteMoment(view.step)),
  import_save: held((): bring.ImportView => ({ pasted: '', refusal: null, facts: null }), (view, control) => bring.press(view, control), (view) => bring.importMoment(view)),
  // The later viewing (l.588: "Credits from Settings only on later viewing"). The account keeps no word of the ending seen yet.
  credits: held(() => credits.shownView(), (view, control) => credits.press(view, control), (_view, where) => credits.creditsMoment({ finale: false, paused: where.paused, endingSeen: false })),
  remap_keys: {
    view: (_account, was, where) => {
      const view = remap.viewOf(where.bindings, was as remap.RemapView | undefined);
      return was === undefined && where.padAlone === true ? { ...view, device: remap.DEVICES[1] } : view;
    },
    press: (view, control) => remap.press(view as remap.RemapView, control),
    // Where the family holds no file of the planning's list (the two phones), the list the build laid itself
    // (pipeline/compose/layouts/remap_keys, `list_not_approved`; src/ui/binders/remap_keys.ts, BUILT).
    moment: (_view, where) => (where.moments.includes(REMAP_MOMENT) || !where.moments.includes(`${REMAP_MOMENT}${remap.BUILT}`) ? null : `${REMAP_MOMENT}${remap.BUILT}`),
    opensOn: REMAP_MOMENT,
  },
};

/** The rows of the Settings that open a screen, by their control, and the screens they open (l.577, l.588; game-plan/GAME-PLAN-settings.md l.299). */
export const SETTINGS_OPENS: Readonly<Record<string, string>> = {
  'menu.settings.key_bindings.label': 'remap_keys',
  'menu.settings.delete': 'delete_save',
  'menu.settings.import': 'import_save',
  'menu.settings.credits': 'credits',
};
/** The rows that take no press over a paused run (the composed `save_from_pause`: Import and Delete are dim, with the line "not in a run"). */
export const NOT_IN_RUN: readonly string[] = ['menu.settings.delete', 'menu.settings.import'];
