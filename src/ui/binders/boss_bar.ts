// The binder of the boss bar: the boss's name over the bar and its health in the bar's fill, over the HUD;
// a lord's phase tag and the hatch on his held fill, a Runner's gate clock; at the level's clear the empty
// bar: under a lord's name with `Level clear` in the caption row, under every other boss with `Level clear`
// in the name's place (`clearOf`). See src/ui/bind.ts for a binder's shape; what the two boss
// screens share is in ./boss_warning. Which moment stands is the flow's (src/ui/flow.ts, standingBar).
import { enemyById, ticksOf } from '../../sim/contract/index';
import type { State } from '../../sim/contract/index';
import { settingNumber } from '../../data/index';
import { bindHud, bossStands, byKey, each, named, setVars, share } from '../bind';
import type { Binder } from '../bind';
import type { RunUi } from '../flow';
import { flightBar } from '../hud-top';
import type { LayoutElement } from '../layouts';
import { fadeShare, fadeTo, plainHud } from '../run-moments';
import { bindStatusRow } from '../status-row-bar';
import type { RunUiFacts } from '../run-moments';
import { bossName, fightOf, fightsOf, hudKeys } from './boss_warning';
import { FADES, STAYS } from './found_banner';

export const screens = ['boss_bar'] as const;

/** The moment of the Runner that got away (game-plan/SCREENS-run.md l.975): the emptied bar, and `{boss} got away.` on the notice plate where its name stood. */
export const GOT_AWAY = 'bar_runner_got_away';
const GOT_AWAY_KEY = 'run.boss.escaped';
/** What goes with the notice's fade: its plate, and the emptied bar under it. */
const GOT_AWAY_PARTS = ['boss got away (passing notice)', 'boss health bar'];
/**
 * The ticks the got-away notice stands from the tick of the escape: rule PN's stay and the fade after it
 * (SCREENS-run.md l.89: "It stays `found_weapon_banner_s` (4.0 s) and fades over 0.4 s (Screen 16, `How long
 * it stays`)"), the found banner's own two settings, counted as the banner counts them.
 */
const gotAwayEnds = (): number => ticksOf(settingNumber(STAYS)) + ticksOf(settingNumber(FADES));
/**
 * The got-away moment where it shows now, or null: over the plain HUD, from the tick the Runner left through
 * the stay and the fade, by the world's ticks (rule PN: "It never takes focus and never stops the clock"; no
 * world tick runs under a hand, a chest or Pause, and the notice waits under them as the found banner does).
 */
export function gotAwayMoment(state: State, ui: RunUi): string | null {
  const left = (ui as RunUiFacts).gotAway ?? null;
  if (left === null || !plainHud(state, ui) || state.boss !== null) return null;
  const since = state.clock.tick - left.tick;
  return since >= 0 && since < gotAwayEnds() ? GOT_AWAY : null;
}

/**
 * How many phases a fight has (contract 3, B1, src/sim/contract/types.ts: "the phase the fight is in, from 1,
 * and how many it has (the setting lord_phases for a lord). Absent = 1 and 1, a boss or a giant. The bar's
 * notches read `phases`"): the record's own; where it names none or no record stands (the level cleared),
 * the setting for a lord's fight of the level's row, and one for the rest.
 */
export function phasesOf(boss: { phases?: number } | null, fight: { row: { lord?: boolean } } | null): number {
  return boss?.phases ?? (fight?.row.lord === true ? settingNumber('lord_phases') : 1);
}

/**
 * A mark that lies on a fill and ends where the fill ends (the hatch on a lord's held fill, on a Runner's
 * paused gate clock): the layout draws it for its sample's amount, so its length is that length by the
 * amount now over the sample's. A sample of nothing gives no length to go by: the mark is hidden.
 */
function followFill(mark: LayoutElement | null, sample: number | undefined, now: number): void {
  if (mark === null || mark.box === undefined) return;
  if (sample === undefined || sample <= 0 || now <= 0) { mark.hidden = true; return; }
  const [x, y, width, height] = mark.box as [number, number, number, number];
  mark.box = [x, y, (width * now) / sample, height];
}
// The compositor reads a repeating gradient as its first solid colour.
// Expand the held health or paused clock stripes into hard stops on one
// sweep so the original fill stays visible between stripes.
function heldFillHatch(mark: LayoutElement | null): void {
  if (!mark?.box || mark.hidden || !mark.fill) return;
  const pattern = /^repeating-linear-gradient\(120deg, (rgba\([^)]+\)) 0 ([\d.]+)px, (rgba\([^)]+\)) \2px ([\d.]+)px\)$/.exec(mark.fill);
  if (!pattern) return;
  const [, light, stripe, clear, spacing] = pattern;
  // Project the rectangle onto the 120-degree gradient axis.
  const span = (Math.sqrt(3) * mark.box[2]! + mark.box[3]!) / 2;
  const step = Number(spacing), width = Number(stripe);
  if (!(span > 0 && step > width && width > 0)) return;
  const at = (x: number) => ' ' + Math.min(100, 100 * x / span).toFixed(4) + '%';
  const stops: string[] = [];
  for (let x = 0; x < span; x += step) {
    const end = at(x + width);
    stops.push(light + at(x), light + end, clear + end, clear + at(x + step));
  }
  mark.fill = 'linear-gradient(120deg, ' + stops.join(', ') + ')';
}

/** The name over the bar and the clear's words (game-plan/GAME-PLAN-text.md l.199), by their keys. */
const NAME_KEY = 'run.boss.bar_name';
const CLEAR_KEY = 'run.boss.stage_clear';
const HALF = 2;
/**
 * THE CLEAR OF A FIGHT, laid over the elements of the clear's file (boss_bar/bar_level_clear). THE LEAD'S RULING
 * of Dec 10, 2026, 12:29 PM MT (the keeper's row O1992): "under a boss that is no lord, Level clear stands
 * inside the strip in the place of the name line; no strip grows and no camera moves; a lords stays as its file
 * says, in the caption row under the bar. Why: two letters of the plan met there. SCREENS-run.md l.993 names the
 * arena floor among what is never covered; GAME-PLAN-text.md l.199 says where the words are used, a caption
 * under the boss bar, and is a proposal of the text plan. The never holds."
 * A lord's (`lord`): nothing moves. Every other boss's: the name's element says the clear's words in the name's
 * own look, on the name's plate (the composer runs the plate with its one word, src/ui/strip-words.ts
 * `namePlates`), and the clear's own word and the piece it stands on under the bar are not drawn; the dead
 * boss's name stood through its fight and its death (src/ui/flow.ts `standingBar`) and gives its line to the
 * clear. The carried files are not touched; a file that lays no clear is left as it is.
 * MEASURED before it (tests/ui/clear-in-strip.test.ts, main 817cc4b7): the block ended 59.5, 97, 34.5 and 87 px
 * under the plain bar's strip in the four windows.
 */
export function clearOf(elements: LayoutElement[], lord: boolean): void {
  if (lord) return;
  const clear = byKey(elements, CLEAR_KEY)[0];
  const name = byKey(elements, NAME_KEY)[0];
  if (clear === undefined || name === undefined) return;
  // The piece the clear's word stands on: the least of its list's pieces whose box holds the middle of the word's.
  const list = [elements, ...[...each(elements)].map((el) => el.children ?? [])].find((kids) => kids.includes(clear)) ?? [];
  const [x, y] = clear.box === undefined ? [NaN, NaN] : [clear.box[0]! + clear.box[2]! / HALF, clear.box[1]! + clear.box[3]! / HALF];
  const under = list.filter((el) => el !== clear && el.part !== undefined && el.box !== undefined && x >= el.box[0]! && x <= el.box[0]! + el.box[2]! && y >= el.box[1]! && y <= el.box[1]! + el.box[3]!)
    .sort((a, b) => a.box![2]! * a.box![3]! - b.box![2]! * b.box![3]!)[0];
  name.text_key = clear.text_key;
  delete name.vars;
  clear.hidden = true;
  if (under !== undefined) under.hidden = true;
}
const startsWith = (elements: LayoutElement[], name: string): LayoutElement | null => [...each(elements)].find((el) => el.name.startsWith(name)) ?? null;

export const bind: Binder = (elements, { state, ui, file }) => {
  // The name stands in the middle of its box, which is the middle of its plate: where the composed box holds
  // two lines (the iPad, the upright phone) and begins above the plate, a name of one line set at the box's
  // top would sit on the plate's top edge. A screen opened from outside at a fixed moment is its file as
  // it stands (src/ui/bound.ts), so the sample's name there stays where the composed layout sets it.
  for (const el of byKey(elements, NAME_KEY)) el.valign = 'middle';
  if (state === null) return;
  const docked = flightBar(file, state);
  if (docked !== file) elements.splice(0, elements.length, ...docked.elements);
  hudKeys(elements);
  bindHud(elements, state);
  const fight = fightOf(state);
  // The name: whole where the layout takes it whole; the card's own where the layout sets `Dread` before it
  // itself (boss_bar/bar_dread, `run.boss.dread_name`).
  if (fight !== null) {
    setVars(elements, NAME_KEY, { boss: bossName(state, fight) });
    setVars(elements, 'run.boss.dread_name', { base_boss: fight.card });
  }
  // The clear (the one file that lays the clear's words): a lord's as the file says, every other boss's with
  // `Level clear` in the name's place, inside the strip (`clearOf`, the lead's ruling of Dec 10, 2026).
  clearOf(elements, fight?.row.lord === true);
  // The Runner that got away: its own name in the notice's words (`Dread` before a stronger form, as on its
  // bar), and the notice's share of showing through its fade.
  // PICK (game-plan/SCREENS-run.md l.975: the words stand "as the bar empties", then "the bar clears", and no
  // time is named for the bar alone): the emptied bar stands and fades with the notice, as the composed moment
  // draws the two together. To undo: take 'boss health bar' out of GOT_AWAY_PARTS.
  const away = (ui as RunUiFacts).gotAway ?? null;
  const gone = away === null ? undefined : fightsOf(state)[away.fight];
  if (away !== null && gone !== undefined && named(elements, GOT_AWAY_PARTS[0]!) !== null) {
    setVars(elements, GOT_AWAY_KEY, { boss: bossName(state, gone) });
    const showing = fadeShare(state.clock.tick - away.tick, gotAwayEnds(), ticksOf(settingNumber(FADES)));
    for (const name of GOT_AWAY_PARTS) { const el = named(elements, name); if (el !== null) fadeTo(el, showing); }
  }
  // The fill is the boss's body's health of its maximum; with no body standing (it fell, or the level is
  // cleared) the bar is empty, as the layout of bar_level_clear holds it.
  const body = state.boss !== null && bossStands(state) ? enemyById(state, state.boss.enemyId) : undefined;
  const fill = named(elements, 'boss health bar fill');
  const sample = fill?.amount;
  const health = body === undefined || body.gone ? 0 : share(body.hp, body.maxHp);
  if (fill !== null) fill.amount = health;
  // A lord's: the phase he is in of his phases (game-plan/SCREENS-run.md l.974, `run.boss.phase`), and in his
  // break the hatch over the fill he holds (l.989: "a steady hatch over the held health fill").
  setVars(elements, 'run.boss.phase', { phase: state.boss?.phase ?? 1, phases: phasesOf(state.boss, fight) });
  const hatch = startsWith(elements, 'Guarded hatch');
  followFill(hatch, sample, health);
  if (file.shape === 'upright_phone') heldFillHatch(hatch);
  // A Runner's: what is left of its escape clock (l.975; BossFight.escapeLeft, the ticks left of
  // runner.escape_s), running or paused, and on the paused clock the hatch to the fill's end.
  // Before the Runner's role has said a clock (its entry) the clock stands whole (src/ui/flow.ts, standingBar, the PICK).
  const whole = ticksOf(settingNumber('runner.escape_s'));
  const left = share(state.boss?.escapeLeft ?? whole, whole);
  for (const name of ['gate clock fill', 'gate clock (paused) fill']) {
    const clock = named(elements, name);
    if (clock === null) continue;
    const clockHatch = startsWith(elements, 'gate clock hatch');
    followFill(clockHatch, clock.amount, left);
    if (file.shape === 'upright_phone') heldFillHatch(clockHatch);
    clock.amount = left;
  }
  // The phase notches are of a fight of more than one phase (a lord's): the composed clear's bar carries
  // them (bar_level_clear), and a boss or a giant that had no phases shows none, at its clear too.
  if (phasesOf(state.boss, fight) <= 1) {
    for (const el of each(elements)) if (el.name.startsWith('phase notch')) el.hidden = true;
  }
  // The row of status marks under the bar (O2008): the room of five while the boss stands, and the marks its body shows.
  bindStatusRow(elements, file, state, fight);
  // The sample's hit number on the field is the painting's, not the run's: the composer draws it on no screen
  // (src/ui/compose.ts `SAMPLE_HIT`).
};
