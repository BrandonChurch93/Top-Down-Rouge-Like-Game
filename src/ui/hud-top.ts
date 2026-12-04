// The top HUD strip (work/CAMERA.md, "Who builds what", G): the bottom of the boss's block (the row with the boss's
// bar), and of the row alone, measured on the family's composed layout of the boss's bar (boss_bar/bar_giant; for a
// captioned bar boss_bar/bar_level_clear) as the window rule pins it (LR515 (e)).
// Pure: no Pixi, no page; the riders and the capture call it under Node with a window of config/showcase.json.
// The contract carries it as RunStart.view.hudTop (L at 1.00x) and on the input `view` (thousandths of L).
// Beside it, the HUD's parts that lie over the field under the strip (R82, ViewSize.hudOver): hudOverPx, windowView.
import type { WindowSpec } from '../core/window';
import { ticksOf, viewOf, VIEW_UNITS_PER_L } from '../sim/contract/index';
import type { HudRect, InputBody, SimData, State, ViewSize } from '../sim/contract/index';
import type { LayoutElement, LayoutFile } from './layouts';
import { layoutPath } from './layouts';
import { layoutWindow, pinnedRect } from './window-rule';
import type { Pin, WindowLayout } from './window-rule';

const files = import.meta.glob<LayoutFile>('./layouts/boss_bar/bar_*.json', { import: 'default', eager: true });
const SCREEN = 'boss_bar';
/** The HUD's own composed layout of a live field, by family and Text size: where the slots stand through a whole run. */
const hudFiles = import.meta.glob<LayoutFile>('./layouts/hud/hud_wave_*.json', { import: 'default', eager: true });
const HUD: readonly [string, string] = ['hud', 'hud_wave'];
/**
 * The kinds of the boss's bar, by what stands under the bar (the lead's ruling C of Dec 3, 2026, 5:46 PM MT:
 * "ONE number per window per kind of bar, constant for as long as that bar shows (the caption's box counted
 * whether or not its words show), so the camera never moves in mid-fight. The notches counted where they
 * reach lower"; game-plan/SCREENS-run.md l.997 to l.1000: the caption "sits directly beneath the health bar"):
 * `bar` is the name plate and the bar (boss_bar/bar_giant); `captioned` is the same with the phase notches and
 * the caption's box under the bar (boss_bar/bar_level_clear, the one composed layout that holds them).
 */
export type BarKind = 'bar' | 'captioned';
const MOMENT_OF: Record<BarKind, string> = { bar: 'bar_giant', captioned: 'bar_level_clear' };

/** The pins that hold a piece to the top of the window. */
export const TOP_PINS: readonly Pin[] = ['span_top', 'top', 'top_left', 'top_right'];
/** The build's slots: they stand in the left corner under the strip, not across it. */
const SLOT = /^(weapon|relic) slot /;
/** The boss's block: its name, its plate and its bar; under a captioned bar its phase notches and the caption's box too. */
const BOSS = /^(boss |phase notch |Level clear)/;

export type StripPart = 'row' | 'boss' | 'slots';
const partOf = (el: LayoutElement): StripPart => (SLOT.test(el.name) ? 'slots' : BOSS.test(el.name) ? 'boss' : 'row');

/** The composed layout of the boss's bar for a family at a text size. */
export function bossBarFile(lay: WindowLayout, textPct: number, kind: BarKind = 'bar'): LayoutFile {
  const file = files[layoutPath(SCREEN, MOMENT_OF[kind], lay.family, textPct)];
  if (!file) throw new Error(`There is no layout "${SCREEN}/${MOMENT_OF[kind]}" for ${lay.family} at text size ${textPct}%.`);
  return file;
}

/** What the kind of a fight's bar is read from: the level's row of the fight (src/sim/contract/data.ts, LevelFight). */
export interface BarFight { row: { lord?: boolean } }

/**
 * The kind of a fight's bar: the deepest block that fight shows WHILE ITS BOSS LIVES (the manager's reading,
 * BUILD-43, 3, by the lead's mail of Dec 4, 2026, 3:35 AM MT). Captioned: a lord's (his phase notches and
 * `Phase {phase} of {phases}` or `Guarded` under the bar, game-plan/SCREENS-run.md l.974, l.989, l.997), from
 * the fight's beginning. The rest: the plain bar, the level's last fight too where it is no lord's.
 * `Level clear` (game-plan/GAME-PLAN-text.md l.199; src/ui/flow.ts lays boss_bar/bar_level_clear there) comes
 * when the boss is dead, in its composed place, over the frame as it stands: no strip input at the finish and
 * no move of the camera for it. So under a plain boss its row ends below the strip the camera was fitted to;
 * game-plan/SCREENS-run.md l.993 ("never covers ... arena floor") is not kept to its letter at the finish,
 * and that is on Brandon's list, not the build's to mend.
 * (Struck by BUILD-43, 3: this file's former PICK that every level's last fight carries the captioned number.)
 * PICK (the ruling says "per kind of bar" and names the lord's caption; SCREENS-run.md l.975 and l.997 name a
 * Runner's escape bar under the health bar too, for which no layout is composed): two kinds, by the two
 * composed layouts; a Runner's bar is the plain one until its layout stands.
 */
export function barKindOf(fight: BarFight): BarKind {
  return fight.row.lord === true ? 'captioned' : 'bar';
}

/**
 * The kind of the bar that shows or shows next in a level: the fight on hand's (its index in the level's
 * list); with none on hand, the first fight not over; with all over, the last's (its number stands through
 * the level's clear: nothing is told at the finish). A level with no fight has the plain bar's number.
 */
export function barKindAhead(fights: readonly BarFight[], onHand: number | null, done: readonly number[]): BarKind {
  const index = onHand ?? fights.findIndex((_, i) => !done.includes(i));
  const fight = fights[index] ?? fights[fights.length - 1];
  return fight === undefined ? 'bar' : barKindOf(fight);
}

/**
 * What the bar's view rule remembers through a run: the kind of bar whose number the rules were last told, and
 * the tick since which another kind is owed (null: none is).
 */
export interface BarMemo { told: BarKind; owedSince: number | null }

/** The memo at a run's start: the kind of the level's first bar is told (RunStart.view carries its number), nothing is owed. */
export const barMemoAtStart = (fights: readonly BarFight[]): BarMemo => ({ told: barKindAhead(fights, null, []), owedSince: null });

/**
 * The bar's view rule, one step of it, for the app's step and for a ride under Node alike (the lead's order of
 * Dec 4, 2026, 2:08 AM MT: one rule in one place). Called once a step, before the step's inputs are sent, with
 * the state as it stands: when the bar ahead is of another kind than the one told, its number is owed; it is
 * told when no fight is on hand and the camera's way back from the last one is over (boss_camera_ease_s), so
 * the view moves in no fight. Gives the kind newly told at this step and writes the memo; else null. The caller
 * then sends one input `view` with that kind's strip (viewInputOf).
 */
export function barOwedNow(memo: BarMemo, state: State, data: SimData): BarKind | null {
  const ahead = barKindAhead(data.level(state.meta.start.level).fights, state.boss === null ? null : state.boss.fight, state.fightsDone);
  if (ahead === memo.told || state.boss !== null) { memo.owedSince = null; return null; }
  memo.owedSince ??= state.clock.tick;
  if (state.clock.tick - memo.owedSince <= ticksOf(data.number('boss_camera_ease_s'))) return null;
  memo.told = ahead;
  memo.owedSince = null;
  return ahead;
}

/**
 * The input from a view: whole thousandths of L (VIEW_UNITS_PER_L), a view with no strip as 0. The HUD's parts
 * over the field go with it every time (R82: "the window is told whole: an input `view` without hudOver takes
 * the list away"); a view with none carries no such key.
 */
export function viewInputOf(view: ViewSize): InputBody & { type: 'view' } {
  const units = (n: number): number => Math.round(n * VIEW_UNITS_PER_L);
  const body: InputBody & { type: 'view' } = { type: 'view', w: units(view.w), h: units(view.h), hudTop: units(view.hudTop ?? 0) };
  if (view.hudOver !== undefined && view.hudOver.length > 0) body.hudOver = view.hudOver.map((r) => ({ part: r.part, x: units(r.x), y: units(r.y), w: units(r.w), h: units(r.h) }));
  return body;
}

/**
 * The HUD's parts that lie over the field under the top strip (R82, src/sim/contract/types.ts, HudRect; the
 * manager's BUILD-44, 2; game-plan/ENEMIES-behaviours.md l.37, "obscured by UI"): the row of the weapon slots
 * and the row of the relic slots, by the word their pieces begin with in the composed layouts. One rectangle a
 * part a window. The strip is no member: hudTop stays its one source.
 */
export const HUD_OVER_PARTS = { weapons: /^weapon slot /, relics: /^relic slot / } as const;
export type HudOverPart = keyof typeof HUD_OVER_PARTS;

/**
 * The parts as rectangles of the window, in device pixels from its upper left corner, y down: each the union
 * of its pieces' boxes in the HUD's own layout (hud/hud_wave) as the window rule pins them, an empty slot
 * counted (it draws its box). A window whose layout holds no piece of a part gives no rectangle for it.
 * PICK (R82 says "the union of the slots' boxes"; the composed layout lays a ready weapon's frame and star
 * over its slot, game-plan/SCREENS-run.md, Run HUD, which reach a few px past the slots' row): they are
 * counted, since the rectangle is one for the whole run and the frame is the slot's own when it shows. To
 * undo: end the word of `weapons` at the slot's number.
 */
export function hudOverPx(lay: WindowLayout, textPct: number): HudRect[] {
  const file = hudFiles[layoutPath(HUD[0], HUD[1], lay.family, textPct)];
  if (!file) throw new Error(`There is no layout "${HUD[0]}/${HUD[1]}" for ${lay.family} at text size ${textPct}%.`);
  const out: HudRect[] = [];
  for (const [part, word] of Object.entries(HUD_OVER_PARTS)) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const el of file.elements) {
      if (el.pin === undefined || el.box === undefined || !word.test(el.name)) continue;
      const [x, y, width, height] = el.box as [number, number, number, number];
      const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
      left = Math.min(left, rect.x);
      top = Math.min(top, rect.y);
      right = Math.max(right, rect.x + rect.width);
      bottom = Math.max(bottom, rect.y + rect.height);
    }
    if (right > left && bottom > top) out.push({ part, x: left, y: top, w: right - left, h: bottom - top });
  }
  return out;
}

/** The same in L at 1.00x on a view of that window: each side as its share of the window, laid on the view's. */
export function hudOverOf(view: { w: number; h: number }, lay: WindowLayout, textPct: number): HudRect[] {
  const across = (px: number): number => (px / lay.widthPx) * view.w;
  const down = (px: number): number => (px / lay.heightPx) * view.h;
  return hudOverPx(lay, textPct).map((r) => ({ part: r.part, x: across(r.x), y: down(r.y), w: across(r.w), h: down(r.h) }));
}

/**
 * The whole view of a window at 1.00x as the rules are handed it, at a run's start and by every input `view`
 * (viewInputOf): the ground it shows, the top strip of the kind of bar (hudTopShare) and the HUD's parts over
 * the field. One function for the app and for a ride under Node. A window with no such part has no key for
 * them (the start is hashed as it is handed).
 */
export function windowView(win: WindowSpec, lay: WindowLayout, data: SimData, textPct: number, kind: BarKind = 'bar'): ViewSize {
  const view = viewOf(win.width / win.height, data, hudTopShare(lay, textPct, kind));
  const over = hudOverOf(view, lay, textPct);
  if (over.length > 0) view.hudOver = over;
  return view;
}

/**
 * The lowest bottom, in device pixels from the window's top, of the pieces pinned to the top that belong to the
 * parts asked for: `row` (the experience bar, the plates, the clock, Pause), `boss` (the boss's block), `slots`.
 */
export function stripBottomPx(file: LayoutFile, lay: WindowLayout, parts: readonly StripPart[]): number {
  let bottom = 0;
  for (const el of file.elements) {
    if (el.pin === undefined || !TOP_PINS.includes(el.pin as Pin) || !parts.includes(partOf(el))) continue;
    const [x, y, width, height] = (el.box ?? [0, 0, 0, 0]) as [number, number, number, number];
    const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
    bottom = Math.max(bottom, rect.y + rect.height);
  }
  return bottom;
}

/**
 * The top HUD strip as a share of the window's height: the bottom of the boss's block as composed (the top row
 * with the boss's bar and its name plate; under a captioned bar the notches and the caption's box as well,
 * whether or not its words show), one number per window per kind of bar: for the ease, the lock and the way back.
 * The manager's ruling of Dec 2, 9:16 PM MT, as the lead mailed it at 9:18 PM MT (it overrules the lead's of
 * 8:57 PM MT): the boss's bar must never cover the arena floor or a danger mark (game-plan/SCREENS-run.md l.993),
 * and the whole ring fits in the HUD-clear rectangle (game-plan/BALANCE-feel.md l.176). The build's slots are
 * not of the strip: they stand in the left corner. The test beside this file prints the measures.
 * With no kind named it is the plain bar's, as every reader had it before the kinds.
 */
export function hudTopShare(lay: WindowLayout, textPct: number, kind: BarKind = 'bar'): number {
  return stripBottomPx(bossBarFile(lay, textPct, kind), lay, ['row', 'boss']) / lay.heightPx;
}

/**
 * The top row alone (the experience bar, the plates, the clock, Pause): the app's own knowledge, for what it
 * lays at the border in the field, where no boss's block stands on the screen. The rules never read it.
 */
export function hudRowShare(lay: WindowLayout, textPct: number): number {
  return stripBottomPx(bossBarFile(lay, textPct), lay, ['row']) / lay.heightPx;
}

/** The same for a window as config/showcase.json or the page gives it. */
export const hudTopShareOf = (win: WindowSpec, textPct: number, kind: BarKind = 'bar'): number => hudTopShare(layoutWindow(win), textPct, kind);
