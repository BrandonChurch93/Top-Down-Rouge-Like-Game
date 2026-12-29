// Which screen stands, by its id and moment in the composed lists (work/PHASE-1-MAP.md, 6.1), as a pure
// function of the state of the rules and of the few things only the app knows.
import { enemyById } from '../sim/contract/index';
import type { ChestOverlay, State } from '../sim/contract/index';
import { fusions } from '../data/weapons';
import { bossStands } from './bind';
import { redrawDim, showMoment, summaryForm } from './binders/chest';
import type { ShowAt, ShowPart } from './binders/chest';
import { momentOf as evolutionReveal } from './binders/evolution';
import { gotAwayMoment } from './binders/boss_bar';
import { momentOf as foundBanner } from './binders/found_banner';
import { momentOf as fusionReveal } from './binders/fusion';
import { momentOf as landRule } from './binders/land_rules';
import { momentOf as postRevive } from './binders/post_revive';
import { ringMoment } from './binders/results';
import { momentOf as revivePrompt } from './binders/revive_prompt';
import { lessonNow } from './binders/teach_captions';
import type { ChestShowShares } from './chest-show-look';
import type { LessonNow } from './binders/teach_captions';
import { fightOf } from './binders/boss_warning';
import { BUILT } from './binders/remap_keys';
import { barKindOf, barMomentsOf } from './hud-top';
import { KEPT_SCREEN, keptMoment } from './kept-notice';
import { hasLayout } from './layouts';
import type { RunUiFacts } from './run-moments';
import { FAMILIES, textScales } from './window-rule';

export interface ScreenNow { id: string; moment: string | null }

/** What the app holds beside the rules' state while a run is on. */
export interface RunUi {
  /** Last recipe card in focus while the split chest picker is open. Not a committed choice. */
  recipeFocus?: string | null;
  /** The tool armed on the open hand: the next card pressed is held or banished, not picked. */
  handMode: 'pick' | 'hold' | 'banish';
  pauseTab: 'build' | 'stats';
  leaveSaves?: boolean;
  leaveWrite?: 'pending' | 'delayed' | 'background';
  /** The controller that steered is gone (SETTINGS l.311): the app's own layer over whatever is open. */
  controllerLost: boolean;
  /**
   * The death moment (kit/addenda/012 rule 4: "counted from the tick of the lethal hit with no revive left, or
   * from the press of Fall. The defeat screen opens when it ends"): the steps of the page's loop still to pass
   * before the defeat screen opens. The app's alone: the rules settle the run in the lethal step and take no
   * step after it (the pick of the rider's and the field's builder; tests/sim/rider/death-moment.test.ts), so
   * the app counts the steps the gate would. Absent or 0: no moment stands, a run that ended in a death shows Defeat.
   */
  deathMomentLeft?: number;
  /**
   * The steps of the page's loop still to pass before the reveal of a change goes a moment on (kit/addenda/012
   * rule 9: "Moments 1, 2 and 3 play by themselves, one after the other, each for its setting's length"). The
   * app's alone, beside RunFacts.reveal (src/ui/run-moments.ts); nothing on the card at rest, which stands until CONTINUE.
   */
  revealLeft?: number;
  /**
   * The chest's show (kit/addenda/030, rule 1: "The show is the app's ... The app counts the show in the steps
   * of the page's loop, as it counts the reveal of a change"): the part of it that stands on this step, by the
   * app's count (src/app/core.ts, on the show's own player, src/app/chest-show), with how many places have
   * begun to lock and the share of the gold counted (src/ui/binders/chest.ts, `ShowAt`). The app's alone, in no
   * save. Absent or null: no show stands, and a chest shows its stage as the rules have it. The part is the
   * flow's to lay a file by; a binder asked with the share alone (its own tests) is given none.
   * WHERE THE COUNT STANDS INSIDE THE MOMENT (the lead's order of Dec 6, 2026, 10:49 PM MT: "ui.chestShow gains
   * the step inside the moment ..., read by the drawer"): the keys of src/ui/chest-show-look.ts `ChestShowShares`
   * beside them (step, steps, place, count, sinceFlash, rays, steady), each the show's player's own word.
   */
  chestShow?: (ShowAt & { part?: ShowPart } & Partial<Omit<ChestShowShares, 'part'>>) | null;
  /**
   * The found weapon this ride was the first to reveal (game-plan/GAME-PLAN-exact-rules.md l.71, E3: "The first
   * revealing run's results list `Weapon revealed: {weapon}`"), by its id. The app's alone: it is written where
   * the reveal flag is (src/app/core.ts). Absent on a ride that revealed nothing, or a weapon revealed before.
   */
  revealedNow?: string;
}

export const freshRunUi = (): RunUi => ({ handMode: 'pick', pauseTab: 'build', controllerLost: false });

const at = (id: string, moment: string | null = id): ScreenNow => ({ id, moment });

/** The hand as it opens with tools to use and nothing held: the screen and moment of a level's first showing (`screenOf`), named for what is made ahead of it (src/app/game.ts `handAhead`). */
export const HAND_STANDARD: { id: string; moment: string } = { id: 'level_up', moment: 'hand_standard' };

/**
 * The screens of live play: the HUD, and each screen that is the HUD with a thing of its own over it. The
 * rider is steered on them and Pause is theirs.
 */
export const LIVE_SCREENS: readonly string[] = ['hud', 'boss_bar', 'boss_warning', 'teach_captions', 'post_revive', 'found_banner', 'land_rules'];

/**
 * The lesson whose own screen stands now, or null (game-plan/SCREENS-run.md, Screen 15, l.889: (1) the ride's,
 * "at run start on the live battlefield"; (4) the first boss's, "on the first boss warning"). The rule of when a
 * lesson is due is the binder's (lessonNow); what it needs beside the state is the app's (RunFacts.lesson,
 * RunFacts.lessonsSeen), and with none given no lesson stands. A lesson due in a window that holds no file of
 * its moment is not shown (l.907, LR497: "drawn without it, the lesson is not marked as shown").
 * The first hand's and the first chest's lessons ((2), (3)) are plates over the screens level_up and chest and
 * are not a screen of their own; they are not answered here: the hand's binder lays the first
 * (src/ui/binders/first-hand-lesson.ts) and the chest's the second (src/ui/binders/g2/first-chest-lesson.ts).
 */
export function lessonStands(state: State, ui: RunUiFacts): LessonNow | null {
  const facts = ui.lesson;
  if (facts === undefined || state.run.overlay !== null) return null;
  const due = lessonNow(state, { ...facts, seen: ui.lessonsSeen ?? [], firstHandHoldsTools: facts.firstHandHoldsTools ?? false });
  if (due === null || facts.holds === undefined || !facts.holds(due.moment)) return null;
  return due;
}

/** The moment of the level's clear: the empty bar; `Level clear` in a lord's caption row, in the name's place under every other boss (src/ui/binders/boss_bar.ts `clearOf`). */
const LEVEL_CLEAR = 'bar_level_clear';
/** The files of a choice that hold one card a change, by how many changes are ready: of one change (by its kind), then of two. More changes than these go to the file whose cards scroll. */
const CHOICE_WHOLE = [['choice_one_evolution', 'choice_one_fusion'], ['choice_two_changes']] as const;

/**
 * The moment of the boss's bar while its boss stands, by the kind of the fight's bar (src/ui/hud-top.ts,
 * barKindOf; game-plan/SCREENS-run.md l.972 to l.976, l.989, l.990; the lead's order of Dec 4, 2026, 3:35 AM
 * MT, point 2, and yes of 4:50 AM MT):
 * - a lord's: the notches and the phase tag; in his phase break (the stage `break`) `Guarded` and the hatch
 *   on the held fill beside it; in his death (the stage `dying`) the clear's caption, l.990: "Only on the
 *   final lord hit ... replace the phase badge and any `Guarded` caption with `Level clear` ... Hold through
 *   the 6-pose death". (That line settles what this file picked before for a lord's death: the fight's bar.)
 * - a Runner's: the gate clock under the bar; paused while the Runner cannot be hit (l.975, LR63; the
 *   rules count the clock on the ticks its body is targetable, src/sim/boss/runner.ts). PICK (l.975 sets the
 *   second bar "directly beneath the Runner's health bar" and names no time before it; the Runner's role says
 *   `escapeLeft` from its first step after its entry, runner.ts sayFight, so through the entry the record
 *   holds none): the clock stands whole there, as it is, and the bar keeps one shape from the fight's first
 *   tick (before, the plain bar stood through the entry and the second bar came a moment in). To undo: the
 *   plain bar's moment where `escapeLeft` is undefined, here, and 0 for it in src/ui/binders/boss_bar.ts.
 *   Once the clock has run out (BossFight.escapeLeft at 0) `Escaping` stands
 *   between its chevrons in the clock's place (l.975: "the second bar's text switches to `Escaping`"), in
 *   reach or out of it: nothing is left to pause.
 * - the Twins': their bar with the divider and the line `One health for both`.
 * - a stronger form's: the bar in its band (l.973: "a second outer iron band framing the health bar";
 *   boss_bar/bar_dread), `Dread` before its name. (Until the kit's rev KIT 23 the pack held no picture of
 *   the band or of its floor, and the plain bar stood under the Dread name.)
 * - the rest: the plain bar.
 * PICK (game-plan/ENEMIES-lords.md l.42 and l.43 name no bar for the death's keys of a boss that is no lord):
 * its fight's bar stays, empty with its health, until the stage is `dead`.
 */
/**
 * Whether a lord stands in his break or in his death: by the fight's stage, or by his pose. The lords' frame
 * writes the two stages behind a switch that is off (src/sim/boss/lords/seam.ts,
 * LORD_WRITES_BREAK_AND_DYING_STAGES: "Off, the stage stays 'fight' through both and a reader tells the break
 * and the dying by `BossFight.pose` ('break', 'dying'), which is written either way"), so the pose is what the
 * page gets today; the stage is read too, for the day the switch is on. (Found by riding his fight on the
 * built page: the bar that read the stage alone never showed `Guarded`.)
 */
const lordIn = (boss: NonNullable<State['boss']>, word: 'break' | 'dying'): boolean => boss.stage === word || boss.pose === word;

function standingBar(state: State): string {
  const boss = state.boss;
  const fight = fightOf(state);
  if (boss === null || fight === null) return barMomentsOf('bar')[0];
  const kind = barKindOf(fight);
  const [first, second, third] = barMomentsOf(kind);
  if (kind === 'captioned') return lordIn(boss, 'dying') ? LEVEL_CLEAR : lordIn(boss, 'break') ? second! : first;
  if (kind === 'runner') {
    // Run out: `Escaping`, and nothing is left to pause.
    if (boss.escapeLeft !== undefined && boss.escapeLeft <= 0) return third!;
    return enemyById(state, boss.enemyId)?.targetable === false ? second! : first;
  }
  return first;
}

/**
 * Every screen `runScreen` answers, by its id: what a run on hand can stand on by the rules' state. The app
 * holds their layouts before a ride's first step (src/app/forms.ts, O1392). tests/app/forms.test.ts reads this
 * file and holds the list equal to the ids `runScreen` names.
 */
export const RUN_SCREENS: readonly string[] = [
  'hud', 'boss_bar', 'boss_warning', 'teach_captions', 'post_revive', 'found_banner', 'land_rules',
  'level_up', 'banish_confirm', 'chest', 'evolve_fuse_choice', 'evolution', 'fusion', 'revive_prompt',
  'pause', 'leave_prompt', 'end_run_confirm', 'restart_confirm', 'controller_lost', 'victory', 'defeat',
];

/** The moving parts of the chest's show in the order they play (kit/addenda/030, rule 2); the calm frame stands by itself. */
const SHOW_ORDER: readonly ShowPart[] = ['lands', 'lid', 'rise', 'lock', 'peak'];
/** Per cent: a unit, not a number of the game (a Text size is its scale in per cent: src/ui/layouts.ts, `layoutPath`). */
const PER_CENT = 100;
/** Whether a moment of the chest is carried whole, by its name: asked on a show's every picture, read once. */
const showCarried = new Map<string, boolean>();
function carriedWhole(moment: string): boolean {
  let whole = showCarried.get(moment);
  if (whole === undefined) {
    whole = FAMILIES.every((family) => textScales().every((scale) => hasLayout('chest', moment, family, scale * PER_CENT)));
    showCarried.set(moment, whole);
  }
  return whole;
}
/**
 * The file a part of the chest's show stands on: its own (`showMoment`).
 * PICK (the page stops by name on a screen whose file is not carried, src/app/game.ts; `chest_lock_in` is out
 * of the carry by the lead's ruling of Dec 6, 2026, 4:21 AM MT; kit/addenda/030, rule 2, names a file for every
 * moment and says nothing of one that is not carried): a part whose file is not carried in every family at
 * every Text size stands on the file of the nearest part before it that is, so each lock stands on the burst's
 * file with the app's figure counting on it. The day the file is carried again this lays it, with no change
 * here. Where no part before it is carried either, the part's own name goes to the page, which says it.
 */
function showFile(part: ShowPart, overlay: ChestOverlay): string {
  const own = showMoment(part, overlay);
  if (carriedWhole(own)) return own;
  for (let i = SHOW_ORDER.indexOf(part) - 1; i >= 0; i--) {
    const before = showMoment(SHOW_ORDER[i]!, overlay);
    if (carriedWhole(before)) return before;
  }
  return own;
}

/** The screens of a run whose moments a live ride lays from the build's own files, where a shape holds one (`formMoment`). */
const BUILT_FORMS: readonly string[] = ['banish_confirm'];
/**
 * THE FILE A LIVE RIDE LAYS A MOMENT FROM. The flow names the planning's moment (`banish_new`,
 * `banish_carried`); the caps of the Banish prompt's two buttons are laid in the build's own files of those
 * moments, not approved (the second screens helper's rev 85adbeb7: `<moment>_not_approved`, the planning's
 * files beside them untouched; the lead's order of Dec 7, 2026, 9:45 PM MT: "the Banish panels caps binder over
 * the landed pieces"). This names the build's file where the shape holds one at the Text size, the moment's own
 * everywhere else, and for every other screen.
 * PICK (game-plan/SCREENS-run.md l.1051: "Inside the Banish confirmation box, Back (`Escape`, controller `B`,
 * Android Back ...) activates `Cancel`", which names the keys and no file; no line of the plan says which of
 * two files of one moment a ride lays): the moment the flow names stays the planning's, so all that reads it
 * (the ring, the lists' places, the tests of the flow) is untouched, and the page alone lays the built file,
 * in a live ride (src/app/game.ts `refresh`); a screen opened from outside with its fixed state keeps the
 * planning's file. Easiest to undo: the screen's name out of the list above.
 */
export function formMoment(id: string, moment: string, family: Parameters<typeof hasLayout>[2], textPct: number): string {
  const built = `${moment}${BUILT}`;
  return BUILT_FORMS.includes(id) && hasLayout(id, built, family, textPct) ? built : moment;
}

/**
 * The lost-controller prompt stands over live play: the run not ended, the prompt up, and no screen of the
 * rules nor a Pause under it (the moment `ctrl_lost_live` below; over a hand, a chest or a Pause it is
 * `ctrl_lost_over_overlay`). The one word of it: `runScreen` names its moment by it, and the page tells the
 * scene by it that its field is halted (src/app/world.ts `tellFieldHalted`; row O1734's sixth screen).
 */
export function lostOverLive(state: State, ui: Pick<RunUi, 'controllerLost'>): boolean {
  const run = state.run;
  return run.end === null && ui.controllerLost && run.overlay === null && run.pause === null;
}

/** The screen of a run on hand. Every id and moment is a file of src/ui/layouts/. */
export function runScreen(state: State, ui: RunUi): ScreenNow {
  const run = state.run;
  if (run.end !== null) {
    // The results of the first revealing run list the weapon (exact-rules l.71, E3; game-plan/SCREENS-run.md
    // l.811, l.861). PICK (the plan draws each results moment alone and says nothing of two at once; SCREENS-run.md
    // l.811, l.861): the chests left unopened keep their moment on Victory, whose gold line the reveal's file does
    // not hold (LR373: the lines add to the total), and the ring keeps its moment on Defeat (exact-rules G7); the
    // reveal's lines stand on every other result of that run.
    const revealed = ui.revealedNow !== undefined;
    if (run.end.route === 'clear') return at('victory', state.gold.chestGoldAtEnd > 0 ? 'victory_unopened_chests' : revealed ? 'victory_weapon_revealed' : 'victory_first_clear');
    // The death moment: the defeat screen is not open yet. PICK (kit/addenda/012 rule 4: "What is drawn in it is
    // not this addendum's"; game-plan/GAME-PLAN-systems.md l.115 names the knight's fall and no screen): the HUD
    // stands as it stood, with the boss's bar where a boss stands.
    if (run.end.route === 'death' && (ui.deathMomentLeft ?? 0) > 0) return bossStands(state) ? at('boss_bar', standingBar(state)) : at('hud', 'hud_wave');
    const ring = state.boss !== null && bossStands(state) && state.boss.ring !== null;
    return at('defeat', ring ? ringMoment(state) : revealed ? 'defeat_weapon_revealed' : 'defeat_standard');
  }
  if (ui.controllerLost) return at('controller_lost', lostOverLive(state, ui) ? 'ctrl_lost_live' : 'ctrl_lost_over_overlay');
  if (run.pause !== null) {
    switch (run.pause.stage) {
      case 'leave': return at('leave_prompt');
      case 'endRun': return at('end_run_confirm');
      case 'restart': return at('restart_confirm');
      default: return at('pause', ui.pauseTab === 'stats' ? 'pause_stats' : 'pause_build');
    }
  }
  const overlay = run.overlay;
  // The FALLEN prompt: the rules' overlay of a revive (src/ui/binders/revive_prompt.ts).
  const fallen = revivePrompt(state, ui);
  if (fallen !== null) return at('revive_prompt', fallen);
  if (overlay !== null && overlay.kind === 'hand') {
    if (overlay.banishAsk !== null) {
      const card = overlay.cards[overlay.banishAsk];
      return at('banish_confirm', card !== undefined && card.isNew ? 'banish_new' : 'banish_carried');
    }
    if (ui.handMode === 'hold') return at('level_up', 'hand_pick_hold');
    if (ui.handMode === 'banish') return at('level_up', 'hand_pick_banish');
    const items = overlay.cards.filter((c) => c.kind === 'weapon' || c.kind === 'relic').length;
    if (items === 0) return at('level_up', 'hand_fallback_only');
    if (overlay.cards.some((c) => c.held)) return at('level_up', 'hand_held_card');
    const c = state.charges;
    if (c.reroll <= 0 && c.banish <= 0 && c.hold <= 0) return at('level_up', 'hand_tools_used_up');
    return at(HAND_STANDARD.id, HAND_STANDARD.moment);
  }
  if (overlay !== null && overlay.kind === 'chest') {
    // The chest's show (kit/addenda/030): while the app counts one, the composed file of the part that stands
    // (rule 2's moments; src/ui/binders/chest.ts, `showMoment`). It stands over the rules' `reveal`, and over
    // their `summary` on the part after Not now (rules 6 and 7: "the summary and its buttons are not laid while
    // the show stands"); a choice has no show over it.
    const part = ui.chestShow?.part;
    if (part !== undefined && overlay.stage !== 'choice') return at('chest', showFile(part, overlay));
    // exact-rules D7: the reveal plays before the first decision; its one press is Skip. With no word of the
    // app (a state laid by a test, a page that counts nothing) it is the show's first moment.
    if (overlay.stage === 'reveal') return at('chest', 'chest_lands');
    if (overlay.stage === 'choice') {
      // More ready changes than two: the file of the cards that scroll along their run (LEAD-RULINGS.md LR360:
      // "The choice shows every ready change and `Not now`, with no cap"; its cards are grown past three by the
      // binder, src/ui/binders/evolve_fuse_choice.ts).
      if (overlay.choices.length > CHOICE_WHOLE.length) return at('evolve_fuse_choice', 'choice_many_scrolling');
      if (overlay.choices.length > 1) return at('evolve_fuse_choice', 'choice_two_changes');
      // One ready recipe: the file of its kind, a fusion when the result is a row of the fusions.
      const first = overlay.choices[0];
      return at('evolve_fuse_choice', first !== undefined && first in fusions ? 'choice_one_fusion' : 'choice_one_evolution');
    }
    // The reveal of the change the chest made stands over its summary while the app holds one (RunFacts.reveal;
    // src/ui/binders/fusion.ts, evolution.ts): a fusion's on its screen, an evolution's on its own.
    const fused = fusionReveal(state, ui);
    if (fused !== null) return at('fusion', fused);
    const evolved = evolutionReveal(state, ui);
    if (evolved !== null) return at('evolution', evolved);
    // A chest of the most places, and one that pays gold for a rank it cannot give, have their own composed files.
    const form = summaryForm(state, overlay);
    if (form === 'five') return at('chest', 'chest_war_chest');
    if (form === 'overflow') return at('chest', 'chest_overflow');
    const one = overlay.places.length <= 1;
    // Not bought: no Redraw is offered. Bought and dim: the file that carries the line saying why.
    if (!state.meta.start.purchases.chestRedraw) return at('chest', one ? 'chest_summary_one' : 'chest_summary_no_redraw');
    if (redrawDim(state, overlay) !== null) return at('chest', 'chest_summary_redraw_0');
    return at('chest', one ? 'chest_summary_one' : 'chest_summary_redraw_1');
  }
  // A lesson's own screen: the first boss's in the warning's place (the file is the warning's with the lesson's
  // plate, and its binder lays the warning's own words: src/ui/binders/teach_captions.ts), the ride's below.
  const lesson = lessonStands(state, ui);
  if (state.boss !== null && state.boss.stage === 'warning') {
    return lesson !== null ? at('teach_captions', lesson.moment) : at('boss_warning', state.boss.last ? 'warning_boss' : 'warning_giant');
  }
  // The bar stands through a break and a death as through the fight (src/ui/bind.ts, bossStands); which of
  // its moments, standingBar says. After the stage `dead` the clear's bar below.
  if (bossStands(state)) return at('boss_bar', standingBar(state));
  if (run.phase === 'settling' || run.phase === 'victory') return at('boss_bar', LEVEL_CLEAR);
  // Over the plain HUD, in the order of package G3 (work/reports/screens_helper_3.md): the safety after a revive,
  // the banner of the weapon found, the notice of the land's rule. Each answers null where its fact is not held.
  const safety = postRevive(state, ui);
  if (safety !== null) return at('post_revive', safety);
  // The Runner that got away: its notice, a moment of the bar's own screen (rule PN, SCREENS-run.md l.89, l.975).
  // PICK (l.89 names what takes the place of a passing notice, "A boss warning or a boss bar", and says nothing
  // of the safety after a revive, which is no notice): the safety stands first, as over the two notices below.
  const gotAway = gotAwayMoment(state, ui);
  if (gotAway !== null) return at('boss_bar', gotAway);
  // What a Restart kept, at the Found banner's place and before it (SCREENS-run.md l.1100: "where the level
  // also has a Found banner the kept line goes first (LR367)"; src/ui/kept-notice.ts).
  const kept = keptMoment(state, ui);
  if (kept !== null) return at(KEPT_SCREEN, kept);
  const found = foundBanner(state, ui);
  if (found !== null) return at('found_banner', found);
  const rule = landRule(state, ui);
  if (rule !== null) return at('land_rules', rule);
  // PICK (game-plan/SCREENS-run.md l.889, "(1) At run start on the live battlefield", and l.927, the found
  // weapon's banner "Shows at level start": the plan draws each alone and names no order where both are due): the
  // ride's lesson stands where nothing else stands over the plain HUD, so the banner keeps its time at the start
  // of a level that lends a weapon; a lesson so covered was not shown and is not marked (src/app/core.ts).
  if (lesson !== null && run.phase === 'live') return at('teach_captions', lesson.moment);
  if (state.xp.handQueue.length > 0) return at('hud', 'hud_levelups_waiting');
  return at('hud', 'hud_wave');
}
