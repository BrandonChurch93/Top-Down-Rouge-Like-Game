// The top HUD strip (work/CAMERA.md, "Who builds what", G): the bottom of the boss's block (the row with the boss's
// bar), and of the row alone, measured on the family's composed layouts of the boss's bar (boss_bar/bar_giant; for
// another kind of bar the layouts of that kind, MOMENTS_OF) as the window rule pins it (LR515 (e)).
// Pure: no Pixi, no page; the riders and the capture call it under Node with a window of config/showcase.json.
// The contract carries it as RunStart.view.hudTop (L at 1.00x) and on the input `view` (thousandths of L).
// Beside it, the HUD's parts that lie over the field under the strip (R82, ViewSize.hudOver): hudOverPx, windowView.
import type { WindowSpec } from '../core/window';
import { bossCards } from '../data/boss-cards';
import { sharesOneBar } from '../data/views';
import { drawnHeightL } from '../scenes/level/bodies';
import { hudOverGround, setViewBase, ticksOf, viewOf, VIEW_UNITS_PER_L } from '../sim/contract/index';
import type { HudRect, InputBody, SimData, State, ViewSize } from '../sim/contract/index';
import type { LayoutElement, LayoutFile } from './layouts';
import { heldLayout, layoutPath, layoutPathsOf, layoutsOf, loadLayoutPath } from './layouts';
import { layoutWindow, pinnedRect } from './window-rule';
import type { Family, Pin, WindowLayout } from './window-rule';

/**
 * THE LAYOUTS OF THE TOP BARS BY FAMILY AND TEXT SIZE (the lead's ruling of Dec 6, 2026, 12:48 AM MT on the
 * first load, (3): "the layouts of the top bars by family and text size (132 layouts, 1.02 megabytes; one
 * window needs 11)"; MEASURED by the sheets builder on the built site at 12:44 AM MT: 132 files, 1,024,136 B,
 * each asked for before the Title).
 * Under Node (the riders, the capture, the tests: "Pure: no Pixi, no page", above) and on a page of the dev
 * server (another builder's proof page) every file is here when this module is read, as before: `WHOLE`.
 * In the built page none is: a file is read where the page holds it (src/ui/layouts.ts `heldLayout`), and the
 * page holds the bars of its window's family at its Text size before a screen is laid (`holdBars`,
 * `barsHeld`; src/app/game.ts), and every other before a ride's first step (`holdAllBars`), so that a Text size
 * or a window changed inside a ride finds its bar as before. The two words of Vite are set when the page is
 * built, and the lines of the files leave the built page with them.
 */
const WHOLE: boolean = import.meta.env.SSR || import.meta.env.DEV;
const files: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('./layouts/boss_bar/bar_*.json', { import: 'default', eager: true }) : {};
const SCREEN = 'boss_bar';
/** What the name of every moment of the boss's bar's screen that is a bar begins with (the pattern above). */
const BAR_HEAD = 'bar_';
/** The HUD's own composed layout of a live field, by family and Text size: where the slots stand through a whole run. */
const hudFiles: Record<string, LayoutFile> = WHOLE ? import.meta.glob<LayoutFile>('./layouts/hud/hud_wave_*.json', { import: 'default', eager: true }) : {};
const HUD: readonly [string, string] = ['hud', 'hud_wave'];
/** A file of the top bars by its path: here from the first (`WHOLE`), or held by the page. */
const barAt = (path: string): LayoutFile | undefined => files[path] ?? hudFiles[path] ?? heldLayout(path) ?? undefined;
/** The paths of a window's own: every bar of the boss's bar's screen and the HUD's own layout, of the family at the Text size. */
function barPaths(family: Family, textPct: number): string[] {
  return layoutsOf([SCREEN, HUD[0]], family, textPct).filter(([id, moment]) => (id === SCREEN ? moment.startsWith(BAR_HEAD) : moment === HUD[1])).map(([id, moment]) => layoutPath(id, moment, family, textPct));
}
/** The paths of every family's at every Text size. */
const everyBarPath = (): string[] => [...layoutPathsOf(SCREEN, BAR_HEAD), ...layoutPathsOf(HUD[0], `${HUD[1]}_`)];
/** True where the top bars of a family at a Text size can be read: always under Node; in the built page when the page holds them. */
export const barsHeld = (family: Family, textPct: number): boolean => WHOLE || barPaths(family, textPct).every((path) => heldLayout(path) !== null);
/** The same of every family at every Text size. */
export const allBarsHeld = (): boolean => WHOLE || everyBarPath().every((path) => heldLayout(path) !== null);
/** The top bars of a family at a Text size are asked of the site and held; it fails where one did not come (asked again by the caller). */
export function holdBars(family: Family, textPct: number): Promise<void> {
  return WHOLE ? Promise.resolve() : Promise.all(barPaths(family, textPct).map((path) => loadLayoutPath(path))).then(() => undefined);
}
/** The same of every family at every Text size. */
export function holdAllBars(): Promise<void> {
  return WHOLE ? Promise.resolve() : Promise.all(everyBarPath().map((path) => loadLayoutPath(path))).then(() => undefined);
}
/** The HUD's own composed files of a live field that can be read: of every family and Text size under Node, those the page holds in the built page. */
export const hudWaveFiles = (): LayoutFile[] => (WHOLE ? Object.values(hudFiles) : layoutPathsOf(HUD[0], `${HUD[1]}_`).flatMap((path) => heldLayout(path) ?? []));
/**
 * The kinds of the boss's bar, by what the fight shows while its boss lives (the lead's ruling C of Dec 3,
 * 2026, 5:46 PM MT: "ONE number per window per kind of bar, constant for as long as that bar shows (the
 * caption's box counted whether or not its words show), so the camera never moves in mid-fight. The notches
 * counted where they reach lower"; the lead's yes of Dec 4, 2026, 4:50 AM MT: "each a kind with its own
 * number"; game-plan/SCREENS-run.md l.972 to l.976):
 * `bar` is the name plate and the bar (a standard boss's and a giant's);
 * `dread` is a stronger form's, the bar in its second outer iron band (l.973);
 * `captioned` is a lord's: the phase notches, the phase tag and `Guarded` under the bar (l.974, l.989);
 * `runner` is a Runner's: the gate clock under the bar, running or paused, and once it has run out `Escaping`
 *   between its chevrons in the clock's place (l.975). The three end at one foot in every family;
 * `twin` is the Twins': the divider and the line `One health for both` under the bar (l.976).
 * A kind's moments are every composed layout of the boss's bar that the fight shows while its boss lives; its
 * number is the deepest of them.
 */
export type BarKind = 'bar' | 'dread' | 'captioned' | 'runner' | 'twin';
const MOMENTS_OF: Record<BarKind, readonly [string, ...string[]]> = {
  bar: ['bar_giant'],
  dread: ['bar_dread'],
  captioned: ['bar_lord_phase', 'bar_lord_guarded'],
  runner: ['bar_runner_running', 'bar_runner_paused', 'bar_runner_escaping'],
  twin: ['bar_twin'],
};
/** The moments of the boss's bar's screen that a kind of bar shows while its boss lives, the one a fight opens on first. */
export const barMomentsOf = (kind: BarKind): readonly [string, ...string[]] => MOMENTS_OF[kind];
/** The kinds, in the order above. */
export const BAR_KINDS = Object.keys(MOMENTS_OF) as BarKind[];

/** The pins that hold a piece to the top of the window. */
export const TOP_PINS: readonly Pin[] = ['span_top', 'top', 'top_left', 'top_right'];
/** The build's slots: they stand in the left corner under the strip, not across it. */
const SLOT = /^(weapon|relic) slot /;
/**
 * The boss's block: its name, its plate and its bar; a stronger form's band's floor; a lord's phase notches,
 * phase tag, `Guarded` and its hatch, and the clear's caption; a Runner's gate tile and gate clock; the
 * Twins' divider and their line.
 */
const BOSS = /^(boss |Dread bar |phase |Guarded|Level clear|gate |Twin pin|One health for both)/;

export type StripPart = 'row' | 'boss' | 'slots';
const partOf = (el: LayoutElement): StripPart => (SLOT.test(el.name) ? 'slots' : BOSS.test(el.name) ? 'boss' : 'row');

/** A carried layout of the boss's bar: a moment for a family at a text size. */
export function barMomentFile(lay: WindowLayout, textPct: number, moment: string): LayoutFile {
  const file = barAt(layoutPath(SCREEN, moment, lay.family, textPct));
  if (!file) throw new Error(`There is no layout "${SCREEN}/${moment}" for ${lay.family} at text size ${textPct}%.`);
  return file;
}

/**
 * The composed file of a top bar that stands on a screen of live play, for a window at a Text size: the HUD's
 * own (hud/hud_wave) or a moment of the boss's bar; null for any other screen, and where the page does not
 * hold the file yet. For the app's memory of what a body stands under (src/app/slots-under.ts): the pieces of
 * the top strip are laid alike in the HUD's file and in every bar's (tests/ui/bar-under-body.test.ts holds it).
 */
export function topFileOf(lay: WindowLayout, textPct: number, id: string = HUD[0], moment: string = HUD[1]): LayoutFile | null {
  if (id === HUD[0] ? moment !== HUD[1] : id !== SCREEN || !moment.startsWith(BAR_HEAD)) return null;
  return barAt(layoutPath(id, moment, lay.family, textPct)) ?? null;
}

/**
 * The composed layout a kind of bar is measured on, for a family at a text size: of the kind's moments the
 * one whose block ends lowest in this window (the first of them where they end alike).
 */
export function bossBarFile(lay: WindowLayout, textPct: number, kind: BarKind = 'bar'): LayoutFile {
  let deepest: LayoutFile | null = null;
  let foot = -Infinity;
  for (const moment of MOMENTS_OF[kind]) {
    const file = barMomentFile(lay, textPct, moment);
    const at = stripBottomPx(file, lay, ['row', 'boss']);
    if (at > foot) { deepest = file; foot = at; }
  }
  return deepest!;
}

/** What the kind of a fight's bar is read from: the fight of the level's list (src/sim/contract/data.ts, LevelFight). */
export interface BarFight { card?: string; row: { lord?: boolean; strongerForm?: boolean } }

/** The piece of the Twins' composed bar that holds the boss's name, and the name it is drawn with. */
const TWIN_NAME = 'boss name';
/** The Twins' card once it was read (`twinCard`): the word is the same in every file of the moment, so it is read once. */
let twin: string | undefined;
/**
 * The card the composed layout of the Twins' bar is drawn for, read from that layout (boss_bar/bar_twin, the
 * name's own `boss`), so no name is typed here (game-plan/SCREENS-run.md l.976, the line `One health for both`).
 * A READER OF THE COMPOSED BAR, kept for the tests (tests/ui/bar-kinds.test.ts, bar-paths-once.test.ts,
 * one-bar-reader.test.ts): the kind of a fight's bar is no more read from it. This file's former PICK, that the
 * bosses of one bar are the card of that layout because the data held no word for "shares one bar", is undone
 * as it said ("read it from the data when a card or a row says it"): the data says it now, views.oneBarBosses
 * (game-plan/ENEMIES-bosses.md l.98: "Twin bosses (the Twin Forge-Wardens) share one bar"), and `barKindOf`
 * asks its reader `sharesOneBar` (row O2423 of work/OWED.md, the data builder's row of Dec 9, 2026, 4:29 PM MT).
 */
export function twinCard(): string {
  if (twin !== undefined) return twin;
  // Any file of the moment: every family and Text size is drawn for the same boss (tests/ui/bar-kinds.test.ts).
  const path = layoutPathsOf(SCREEN, `${MOMENTS_OF.twin[0]}_`).find((p) => barAt(p) !== undefined);
  const name = (path === undefined ? undefined : barAt(path))?.elements.find((el) => el.name === TWIN_NAME)?.vars?.boss;
  if (typeof name !== 'string' || name === '') throw new Error(`The layout "${SCREEN}/${MOMENTS_OF.twin[0]}" names no boss in its piece "${TWIN_NAME}".`);
  twin = name;
  return name;
}

/** The role of the plan's boss cards whose boss leaves (game-plan/ENEMIES-bosses.md l.233, "The six boss roles"; l.540). A word of the data, not a number. */
const RUNNER_ROLE = 'Runner';
let runners: Set<string> | null = null;
/** True for the card of a Runner: the plan's own role of the card (src/data/boss-cards.json). */
export function runnerCard(card: string): boolean {
  runners ??= new Set(Object.values(bossCards).flat().filter((c) => c.role === RUNNER_ROLE).map((c) => c.name));
  return runners.has(card);
}

/**
 * The kind of a fight's bar: the deepest block that fight shows WHILE ITS BOSS LIVES (the manager's reading,
 * BUILD-43, 3, by the lead's mail of Dec 4, 2026, 3:35 AM MT), each kind with its own number (the lead's yes
 * of Dec 4, 2026, 4:50 AM MT). A lord's: captioned, from the fight's beginning. The Twins': their bar with
 * its line. A Runner's: the bar with the gate clock. A stronger form's: the bar in its band. The rest: the
 * plain bar, the level's last fight too where it is no lord's.
 * `Level clear` (game-plan/GAME-PLAN-text.md l.199; src/ui/flow.ts lays boss_bar/bar_level_clear there) comes
 * when the boss is dead, over the frame as it stands: no strip input at the finish and no move of the camera
 * for it. THE LEAD'S RULING of Dec 10, 2026, 12:29 PM MT (the keeper's row O1992): "under a boss that is no
 * lord, Level clear stands inside the strip in the place of the name line; no strip grows and no camera moves;
 * a lords stays as its file says, in the caption row under the bar." So game-plan/SCREENS-run.md l.993 ("never
 * covers ... arena floor") is kept at the finish too: the boss bar's binder lays it so
 * (src/ui/binders/boss_bar.ts `clearOf`) and tests/ui/clear-in-strip.test.ts holds it under every last fight.
 * (Struck by that ruling: this comment's former word that the row may end below the strip under a boss that is
 * no lord, left on Brandon's list.)
 * (Struck by BUILD-43, 3: this file's former PICK that every level's last fight carries the captioned number.)
 * PICK (game-plan/SCREENS-run.md l.973 and l.975, l.976 name the band, the gate clock and the Twins' line each
 * alone; of a stronger form that is a Runner's or the Twins' the composed layouts hold one sample of one
 * state, boss_bar/bar_runner_longest_running, the band with the gate clock, and none of the paused clock, the
 * clock run out or the Twins' line in a band): such a fight shows the Runner's or the Twins' bar, which says
 * a thing of the fight, with `Dread` before the name, and no band; its number is that kind's. To undo: carry
 * the layouts of the band with each once they are composed and give the two their own kinds.
 */
export function barKindOf(fight: BarFight): BarKind {
  if (fight.row.lord === true) return 'captioned';
  // The bosses of one bar by the data's own list (src/data/views.ts `sharesOneBar`, views.oneBarBosses): no layout is read for it.
  if (fight.card !== undefined && sharesOneBar(fight.card)) return 'twin';
  if (fight.card !== undefined && runnerCard(fight.card)) return 'runner';
  return fight.row.strongerForm === true ? 'dread' : 'bar';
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
 * the list away"); a view with none carries no such key. The tray's foot likewise (R96: "an input without it
 * takes the tray away").
 */
export function viewInputOf(view: ViewSize): InputBody & { type: 'view' } {
  const units = (n: number): number => Math.round(n * VIEW_UNITS_PER_L);
  const body: InputBody & { type: 'view' } = { type: 'view', w: units(view.w), h: units(view.h), hudTop: units(view.hudTop ?? 0) };
  if (view.hudOver !== undefined && view.hudOver.length > 0) body.hudOver = view.hudOver.map((r) => ({ part: r.part, x: units(r.x), y: units(r.y), w: units(r.w), h: units(r.h) }));
  // R96: the tray's foot in the same unit, only where it still hangs lower than the strip's foot as sent.
  if (view.hudTray !== undefined && units(view.hudTray) > body.hudTop!) body.hudTray = units(view.hudTray);
  return body;
}

/**
 * A view's input laid on a state as the rules lay it at a step (src/sim/loop/sim.ts, the input `view`: the
 * contract's own `setViewBase` from the input's whole thousandths of L). For the copy of a halted ride the page
 * draws once under the Ride stopped plate (O2202; src/app/core.ts `stilled`): the state handed in is changed, so
 * the caller hands a copy. The input's unit is named in this file alone (tests/ui/bar-view.test.ts).
 */
export function layView(state: State, body: InputBody & { type: 'view' }): void {
  const inL = (n: number): number => n / VIEW_UNITS_PER_L;
  setViewBase(
    state, inL(body.w), inL(body.h), inL(body.hudTop ?? 0),
    body.hudOver?.map((p) => ({ part: p.part, x: inL(p.x), y: inL(p.y), w: inL(p.w), h: inL(p.h) })),
    body.hudTray === undefined ? undefined : inL(body.hudTray),
    body.hudRow === undefined ? undefined : inL(body.hudRow),
  );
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
  const file = barAt(layoutPath(HUD[0], HUD[1], lay.family, textPct));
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

/**
 * THE SLOTS OVER A BIG BODY (a fault of a ride, the lead's mail of Dec 5, 2026, 12:27 PM MT: "the boss is
 * wholly hidden behind the weapon slots through the tell, strike and recovery of Knife Flick"; his ruling of
 * 12:51 PM MT, a working pick that goes to Brandon, and of 3:01 PM MT, the share): a row of slots whose
 * rectangle a big body's box meets is drawn at this share of its own strength, so that the body reads through
 * it. The ONE number of the rule, and the one place to change it.
 */
export const UNDER_BODY_SHARE = 0.4;
/**
 * The steps of the page over which a row goes down to the share and comes back up.
 * PICK (the ruling says "eased over a few steps of the page" and no count; no plan file names one): a tenth
 * of a second of the rules' sixty steps, short enough that the body is never hidden for a beat and long
 * enough that the row does not blink. Under Reduce motion there is no ease (the ruling). To undo: this number.
 */
export const UNDER_BODY_EASE_STEPS = 6;
const HALF_OF = 2; // a box as wide as high about its middle: half its side

/**
 * The parts of the HUD over the field (hudOverGround) that a big body stands under now, in the order of their
 * names. The bodies are the ruling's: a body of the form `boss` or `giant`, one of the class Lord, and the body
 * the fight on hand names (a Runner's own), none that is gone. The body's box is the scene's own
 * (src/scenes/level/model.ts `bodyBox`): as high as its class is drawn, as wide as high, its feet at its place.
 */
export function partsUnderBody(state: State): string[] {
  return underBigBody(state, hudOverGround(state));
}

/** A big body (the ruling's list, above): none that is gone. `named` is the body the fight on hand names. */
const isBig = (e: State['enemies'][number], named: number | undefined): boolean => !e.gone && (e.form === 'boss' || e.form === 'giant' || e.hpClass === 'Lord' || e.id === named);

/** True while a big body stands on the field: the one case in which a row of slots or a piece of the boss's block may be thinned. */
export function bigBodyStands(state: State): boolean {
  const named = state.boss?.enemyId;
  return state.enemies.some((e) => isBig(e, named));
}

/** The parts of `rects`, rectangles on the ground, that the box of a big body meets now, in the order of their names. */
function underBigBody(state: State, rects: readonly HudRect[]): string[] {
  if (rects.length === 0) return [];
  const named = state.boss?.enemyId;
  const met = new Set<string>();
  for (const e of state.enemies) {
    if (!isBig(e, named)) continue;
    const high = drawnHeightL(e.radius);
    const left = e.pos.x - high / HALF_OF, right = e.pos.x + high / HALF_OF, up = e.pos.y - high, down = e.pos.y;
    for (const r of rects) if (left < r.x + r.w && right > r.x && up < r.y + r.h && down > r.y) met.add(r.part);
  }
  return [...met].sort();
}

/**
 * THE BOSS'S BLOCK OVER A BIG BODY (R48; a fault of a ride, the lead's sa24 of Dec 9, 2026, 3:52 PM MT: "At
 * the first step of the fight of the lord on LA1.10 ... the lord stands wholly under the clock, the name plate
 * and the bar on the sideways phone, and his head and halberd under the bar on the computer";
 * game-plan/SCREENS-run.md l.993: the bar never covers the knight or the silhouette of the lord; his cure:
 * "the plates of the bar drawn at UNDER_BODY_SHARE over a big body, as the slot rows are today ... a drawing
 * alone, no rule, no camera, no stored ride"). A working pick that goes to Brandon with the rows'.
 *
 * The pieces of the block, each by the words the names of its laid pieces begin with in the carried files of
 * the boss's bar (as HUD_OVER_PARTS names the rows of slots). A piece is what reads as one thing:
 *  - the name on its plate;
 *  - the bar: its track and fill with what is drawn on them (a stronger form's floor, a lord's notches, the
 *    hatch of `Guarded`, the Twins' pin);
 *  - each caption under the bar, with its pill: a lord's phase tag, `Guarded`, the Twins' line, the clear's
 *    caption; a Runner's gate tile, clock and chevrons. Once the clock runs out, leave only the
 *    lettering of `Escaping` at full strength. Fading it with the plate loses the exit cue against
 *    the fleeing body; the plate itself must still yield so the rider can track the Runner;
 *  - the passing notice that a boss got away.
 * PICK (the order says "each piece of the boss's block (the name plate, the bar with its fill and captions
 * ...; one piece is what reads as one thing)"; the screens and app builder's yes of 4:01 PM MT): a caption is
 * a piece of its own, since it lies under the bar and a body under the bar alone need not thin it. To undo:
 * its words into the bar's line.
 * NOT WIDENED: the clock and Pause keep their whole strength over a big body (the ruling of Dec 5); they thin
 * over an elite in his tell alone (src/ui/slots-thin.ts). The boss's own marker at the border is no piece.
 * The bar's fill is its bar's child and is thinned with it, never hidden: it reads its amount.
 */
export const BLOCK_PIECES = {
  bossName: /^boss name\b/,
  bossBar: /^(boss health bar$|Dread bar |phase notch |Guarded hatch |Twin pin )/,
  phaseTag: /^phase tag\b/,
  guarded: /^Guarded( pill)?$/,
  gate: /^(gate |chevrons (before|after) Escaping$)/,
  twinLine: /^One health for both\b/,
  levelClear: /^Level clear\b/,
  bossAway: /^boss got away\b/,
} as const;
export type BlockPiece = keyof typeof BLOCK_PIECES;

/** The piece of the block a laid piece belongs to: one pinned to the window's top whose name a piece's words begin. */
export function blockPieceOf(el: LayoutElement): BlockPiece | undefined {
  if (el.pin === undefined || !TOP_PINS.includes(el.pin as Pin)) return undefined;
  return (Object.keys(BLOCK_PIECES) as BlockPiece[]).find((piece) => BLOCK_PIECES[piece].test(el.name));
}

const blockTold = new WeakMap<LayoutFile, WeakMap<WindowLayout, HudRect[]>>();

// The Seraph perches directly behind the desktop clock after its northbound swoop.
// The Archon can kneel there through the second gate and the opening R8 tell.
// Dock for the whole encounter, not just while its wings cross a plate. Keep the
// carried layout intact: both the binder and the occlusion test read this version.
const seraphBars = new WeakMap<LayoutFile, LayoutFile>();
const archonBars = new WeakMap<LayoutFile, LayoutFile>();
const phoneLordBars = new WeakMap<LayoutFile, LayoutFile>();

// A lord on the north causeway catches the sideways phase pill's empty
// left margin, dimming the phase throughout the tell. Use the upright
// phone's 109-point pill with the same 90-point label and flush right end.
// Both the occlusion check and the binder must see the narrower footprint.
function phoneLordBar(file: LayoutFile): LayoutFile {
  const cached = phoneLordBars.get(file);
  if (cached) return cached;
  const pill = file.elements.find(el => el.name === 'phase tag pill')?.box;
  const trim = (pill?.[2] ?? 0) - 109;
  if (trim <= 0) return file;
  const elements = file.elements.map(el => {
    if (!el.box || (el.name !== 'phase tag pill' && el.name !== 'phase tag')) return el;
    const [x, y, w, h] = el.box as [number, number, number, number];
    const plate = el.name === 'phase tag pill';
    return { ...el, box: [x + (plate ? trim : trim / 2), y, plate ? w - trim : w, h] };
  });
  const compact = { ...file, elements };
  phoneLordBars.set(file, compact);
  return compact;
}

export function flightBar(file: LayoutFile, state: State): LayoutFile {
  if (file.shape === 'sideways_phone' && (state.boss?.phases ?? 1) > 1) return phoneLordBar(file);
  if (file.shape !== 'computer') return file;
  const archon = state.boss?.card === 'The Dawn Archon';
  if (!archon && state.boss?.card !== 'Seraph of the Long Watch') return file;
  const bars = archon ? archonBars : seraphBars;
  const cached = bars.get(file);
  if (cached) return cached;
  const elements = file.elements.map(el => {
    if (!el.box) return el;
    const [x, y, w, h] = el.box as [number, number, number, number];
    // Reference desktop units: left of the flight path, just past the vitals.
    if (/^clock\b/.test(el.name)) return { ...el, pin: 'top_left', box: [x - 304, y, w, h] };
    const piece = blockPieceOf(el);
    // The lord's two notches, guarded hatch and phase labels travel as one
    // with the full-size bar. Its name fits directly below the gold and kills.
    if (archon) return piece === undefined ? el : { ...el, pin: 'top_right', box: [x + 600, y, w, h] };
    if (piece !== 'bossName' && piece !== 'bossBar') return el;
    // Centre the full-size name below the counters and Pause. Scale the frame,
    // its well and the Dread backing together about the top middle of the bar.
    const scale = piece === 'bossBar' ? .864 : 1;
    const box = [1615 + (x - 960) * scale, 199.5 + (y - 169.5) * scale, w * scale, h * scale];
    const children = el.children?.map(child => child.box ? { ...child, box: child.box.map(n => n * scale) } : child);
    return { ...el, pin: 'top_right', box, children };
  });
  const docked = { ...file, elements };
  bars.set(file, docked);
  return docked;
}

/**
 * The pieces of the block as rectangles of the window, each side as its SHARE of the window (x and w of its
 * width, y and h of its height, from the upper left corner, y down): each the union of its laid pieces' boxes
 * in the layout handed in, as the window rule pins them (as src/ui/slots-thin.ts `stripShares` gives the
 * strip's). A layout that holds no piece of a name gives no rectangle for it. The file is the caller's: the
 * bar's moment that stands. The same answer is given for the same file and window without being reckoned again.
 */
export function blockShares(file: LayoutFile, lay: WindowLayout): HudRect[] {
  let ofFile = blockTold.get(file);
  if (ofFile === undefined) blockTold.set(file, (ofFile = new WeakMap()));
  const known = ofFile.get(lay);
  if (known !== undefined) return known;
  const out: HudRect[] = [];
  for (const piece of Object.keys(BLOCK_PIECES) as BlockPiece[]) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const el of file.elements) {
      if (el.box === undefined || blockPieceOf(el) !== piece) continue;
      const [x, y, width, height] = el.box as [number, number, number, number];
      const rect = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
      left = Math.min(left, rect.x);
      top = Math.min(top, rect.y);
      right = Math.max(right, rect.x + rect.width);
      bottom = Math.max(bottom, rect.y + rect.height);
    }
    if (right > left && bottom > top) out.push({ part: piece, x: left / lay.widthPx, y: top / lay.heightPx, w: (right - left) / lay.widthPx, h: (bottom - top) / lay.heightPx });
  }
  ofFile.set(lay, out);
  return out;
}

/**
 * Rectangles of the window (each side its share of it) as shares of the view's rectangle, where the scene
 * shows them: "The logical view fills the canvas with no bar: where the two shapes differ the larger scale
 * holds" (src/scenes/level/view.ts, `lay`), about the view's middle. In a window's own ride the two shapes are
 * one and the list comes back as it was handed in; they differ where a replay is played in a window it was
 * not recorded in (tools/view.mjs, "NOT this window's own replay").
 * PICK (R48, the lead's sa24 of Dec 9, 3:52 PM MT, names the lord under the bar on the sideways phone and the
 * computer in such stills; no file says which laying a rule of the page reads): the block is laid as the scene
 * shows it, so that the piece thinned is the piece the body is drawn under. The rows of slots (hudOverGround,
 * the rules' own rectangles) and the strip's pieces (src/ui/slots-thin.ts, piecesUnderTell) are laid as they
 * were. To undo: the one call of this in src/app/slots-under.ts.
 */
export function blockAsShown(block: readonly HudRect[], view: { w: number; h: number }, lay: WindowLayout): readonly HudRect[] {
  // The side of the view the window shows, as a share of it: the whole of one side, the less of the other.
  const k = Math.max(lay.widthPx / view.w, lay.heightPx / view.h);
  const across = lay.widthPx / k / view.w, down = lay.heightPx / k / view.h;
  const ALL = 1; // the whole of a side: a unit
  if (across === ALL && down === ALL) return block;
  const mid = ALL / HALF_OF;
  return block.map((p) => ({ part: p.part, x: mid + (p.x - mid) * across, y: mid + (p.y - mid) * down, w: p.w * across, h: p.h * down }));
}

/**
 * The pieces of the block (blockShares) that a big body stands under now, in the order of their names: the
 * same bodies and the same box as partsUnderBody reads for the rows of slots, no other list. The pieces are
 * laid on the ground the view shows now, each share handed in a share of the view (blockAsShown gives them
 * from the window's).
 */
export function blockUnderBody(state: State, block: readonly HudRect[]): string[] {
  if (block.length === 0) return [];
  const v = state.view;
  const viewLeft = v.x - v.w / HALF_OF, viewTop = v.y - v.h / HALF_OF;
  return underBigBody(state, block.map((p) => ({ part: p.part, x: viewLeft + p.x * v.w, y: viewTop + p.y * v.h, w: p.w * v.w, h: p.h * v.h })));
}

/** The same in L at 1.00x on a view of that window: each side as its share of the window, laid on the view's. */
export function hudOverOf(view: { w: number; h: number }, lay: WindowLayout, textPct: number): HudRect[] {
  const across = (px: number): number => (px / lay.widthPx) * view.w;
  const down = (px: number): number => (px / lay.heightPx) * view.h;
  return hudOverPx(lay, textPct).map((r) => ({ part: r.part, x: across(r.x), y: down(r.y), w: across(r.w), h: down(r.h) }));
}

/**
 * The whole view of a window at 1.00x as the rules are handed it, at a run's start and by every input `view`
 * (viewInputOf): the ground it shows, the top strip of the kind of bar (hudTopShare), the HUD's parts over
 * the field and (R96) the foot of the tray they make. One function for the app and for a ride under Node. A
 * window with no such part has no key for them (the start is hashed as it is handed).
 */
export function windowView(win: WindowSpec, lay: WindowLayout, data: SimData, textPct: number, kind: BarKind = 'bar'): ViewSize {
  const view = viewOf(win.width / win.height, data, hudTopShare(lay, textPct, kind));
  const over = hudOverOf(view, lay, textPct);
  if (over.length > 0) view.hudOver = over;
  // R96 (ViewSize.hudTray): the foot of the tray, the lowest foot of those parts, said only where it hangs
  // lower than the strip's foot (the contract: absent is the one way to say none, never 0).
  const tray = over.reduce((foot, r) => Math.max(foot, r.y + r.h), 0);
  if (tray > (view.hudTop ?? 0)) view.hudTray = tray;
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
 * with the boss's bar and its name plate; under another kind of bar what that kind lays under it as well,
 * whether or not it shows at the time), one number per window per kind of bar: for the ease, the lock and the way back.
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
