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
import * as ending from '../ui/binders/campaign_ending';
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

/** The moment Remap keys open on: the keyboard's list at rest, the device its view opens on (src/ui/binders/remap_keys.ts lays every other form over it from its siblings). */
const REMAP_MOMENT = 'list';

/**
 * What the Credits stand on: their names, whether this is the first viewing (the finale's road, given by the
 * ending's CONTINUE: src/ui/binders/campaign_ending.ts, `press`), and whether this account has seen the ending.
 */
export type CreditsShown = credits.CreditsView & Pick<credits.CreditsRoad, 'finale' | 'endingSeen'>;
/**
 * Whether the account has seen the campaign's ending. PICK (the account keeps no key of it, and the plan names
 * none: game-plan/GAME-PLAN-exact-rules.md l.89, F6, knows the ending by the first clear of the last lord's
 * level alone, "Lord replays go straight to the World Map without ... auto-playing the ending again"): the
 * last level of the last land is cleared, and no Victory is owed its ending still (src/app/settle.ts lays the
 * ending owed with that first clear; the core empties it at the Credits' WORLD MAP).
 */
export function endingSeen(account: Kept): boolean {
  const last = map.LANDS[map.LANDS.length - 1], level = last?.levels[last.levels.length - 1]?.level;
  if (last === undefined || level === undefined) return false;
  return (account.clears[last.code] ?? []).includes(level) && !(account.pending ?? []).some((e) => e.ending);
}
/** The deed of the Credits' WORLD MAP, by the name its binder gives it (src/ui/binders/credits.ts, `press`). */
export const ENDING_SEEN: string | null = (() => {
  const step = credits.press(credits.shownView(), credits.TO_MAP);
  return step !== null && step.kind === 'deed' ? step.deed.type : null;
})();

export const ROADS: Readonly<Record<string, RoadScreen>> = {
  title: row(title, (view) => title.momentOf(view)),
  main_menu: row(main, (view, where) => main.momentOf(view, where.moments)),
  world_map: row(map, (view) => map.momentOf(view)),
  land_view: row(land, (view) => land.momentOf(view)),
  loadout: row(loadout, (view, where) => loadout.momentOf(view, where.moments)),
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
      return run === null ? null : { wallet: account.gold, open: openLevel(account), run, fresh: store.holdsNew(account) };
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
      return { road: given.road, wallet: account.gold, open: openLevel(account), run, fresh: store.holdsNew(account),
        ...(given.ride === undefined ? {} : { ride: given.ride }),
        ...(given.loadout === undefined ? {} : { loadout: given.loadout }) };
    },
    press: (view, control) => (view === null ? null : abandon.press(view as AbandonAsked, control)),
    moment: (view) => (view === null ? null : abandon.abandonMoment((view as AbandonAsked).road)),
  },
  // The Codex (G3; OWED O2688): each tab reads the player's own account (`viewOf(account, was)` of its file: the
  // purse, the weapons revealed and bought, the Bestiary's tallies, the deeds' progress), and keeps of the view
  // it was left with what was chosen or opened there. What a tab reads that the save does not keep yet is said
  // in its file (the Armoury's forms made: none).
  // PICK (game-plan/SCREENS-menus.md l.586 names no entry the Armoury opens on; every composed file of it holds
  // a detail beside or under its list): with no entry chosen the Armoury stands on its first composed moment.
  codex_armoury: row(armoury, (view) => (view.chosen === undefined ? armoury.SHAPES.evolve : armoury.armouryMoment(view.chosen))),
  codex_bestiary: {
    view: (account, was) => bestiary.viewOf(account, was as bestiary.BestiaryView | undefined),
    press: (view, control, where) => bestiary.press(view as bestiary.BestiaryView, control, !bestiary.pagedIn(where.family), where.moments),
    moment: (view, where) => bestiary.viewMoment(view as bestiary.BestiaryView, !bestiary.pagedIn(where.family), where.moments),
  },
  codex_achievements: row(achievements, (view) => achievements.achievementsMoment(view)),
  // What the Settings open (l.577: "Delete Save has two steps"; l.547; l.588).
  delete_save: held((): erase.DeleteView => ({ step: erase.STEPS[0] }), (view, control) => erase.press(view, control), (view) => erase.deleteMoment(view.step)),
  import_save: held((): bring.ImportView => ({ pasted: '', refusal: null, facts: null }), (view, control) => bring.press(view, control), (view) => bring.importMoment(view)),
  // THE FINALE (OWED O2600; game-plan/GAME-PLAN-exact-rules.md l.89, F6: "Next plays the Gryphon reveal, the
  // ending and credits, then opens the fully open World Map"; SCREENS-menus.md l.589: "Continue opens Credits").
  // The ending shows no value of the account; the core opens it (src/app/core.ts, `ending`).
  campaign_ending: held((): ending.EndingView => ({}), (view, control) => ending.press(view, control), () => ending.MOMENT),
  // The first viewing, where the ending's CONTINUE opened them (l.590: "On first viewing, Back returns to
  // Campaign ending"; "The first viewing's `WORLD MAP` button opens the fully open World Map"), and the later
  // one (l.588: "Credits from Settings only on later viewing"; LR456: "A later viewing of the Credits shows
  // Back alone", so its WORLD MAP takes no press; LR455: "the Ending's painting stands under the Credits only
  // once the ending has been seen"). Which viewing it is stays the view's: a way back shows the same one.
  credits: {
    view: (account, was): CreditsShown => {
      const finale = (was as Partial<credits.CreditsRoad> | null | undefined)?.finale === true;
      const cloth = finale && account.look['Horse Cloth'];
      // Mount Won clears pending.mount. View Victory still has the winning receipt until WORLD MAP.
      const pending = finale ? account.pending?.find(entry => entry.ending) : undefined;
      const mount = pending && account.receipts[pending.run_id]?.mount_awarded_id;
      return {
        ...credits.shownView(), finale, endingSeen: endingSeen(account),
        ...(cloth ? { cloth } : {}),
        ...(mount ? { reward: { mount, starter: account.loadout?.starter } } : {}),
      };
    },
    press: (view, control) => ((view as CreditsShown).finale ? credits.press(view as CreditsShown, control) : null),
    moment: (view, where) => credits.creditsMoment({ finale: (view as CreditsShown).finale, paused: where.paused, endingSeen: (view as CreditsShown).endingSeen }),
  },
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
