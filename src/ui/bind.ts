// What a screen shows of the run on hand: a layout file holds the sample content of its moment (the cards
// of a painted hand, a clock at a painted time); a binder lays the run's own content over a copy of it,
// element by element, by the element's name or text key. A binder is one file of src/ui/binders/ (see
// src/ui/bound.ts for how it is found). This file holds the binder's shape and what the binders share.
// Every number shown is read from the state of the rules or from a named setting; every word is a text key
// or a shown name of the data. Where the rules hold no value yet, a line shows the dash the layouts
// themselves use for "no value" and nothing is made up.
import type { BossStage, Slot, State } from '../sim/contract/index';
import { slotReady } from '../sim/cards/told';
import { xpNeed } from '../sim/cards/xp';
import { stepHz } from '../sim/contract/ticks';
import type { RunUi } from './flow';
import { showItem, shownItem } from './item-art';
import { hudWaveFiles } from './hud-top';
import type { LayoutElement, LayoutFile } from './layouts';
import { SLOT_PART } from './strip-words';

/** What a binder is given. `screen` is the screen's id in the composed lists (its folder under src/ui/layouts/; a file's own screen_id is a code of the composing round and is not it). `state` is the run's state, null on a screen of the menus (no run on hand). */
export interface BindContext {
  screen: string; state: State | null; ui: RunUi; file: LayoutFile;
  /**
   * Another moment's file of the same screen, in the same family and Text size; null where the screen has none,
   * or on the page while it has not come yet (the screen is laid again when it has). Never changed by a binder.
   * Absent where a test binds a file by hand and gives none.
   */
  sibling?(moment: string): LayoutFile | null;
  /** The screen's own view, as its reducer left it (src/ui/road.ts): the tab, the pick, the page. Absent on a screen of the run, and where the road holds no view of the screen yet (the binder then shows the view of a fresh account). */
  view?: unknown;
  /** The word of the player's `flashing` as the app tells it to the scene (src/app/core.ts `flashing()`: the player's own, the row's middle word under Reduce Motion where the player had the first). Absent where none is given: a binder then shows what stands steady. */
  flashing?: string;
  /**
   * The screen's file AS CARRIED, which no binder changes (rows O2673 and O2747): `file` is the copy that is
   * being bound, and its `elements` are the very list the binder changes, so a question asked of `file` late
   * in a binder is asked of the frame, not of the file. Absent where a test binds a file by hand and gives
   * none: `file` is then read as the carried one.
   */
  carried?: LayoutFile;
  /**
   * WHERE EACH LIST'S WINDOW BEGINS (row O2835; the screens app builder's word of Dec 13, 2026, 6:50 AM MT: "the
   * lists' places, by the list's name the id of the control whose section the list's window begins in ... Not in
   * `view`: the view is what the player chose, this is what the page worked out"): as `beginsOf` works it out
   * from the controls last composed and where the lists stand. Absent where none is given (a test that binds a
   * file by hand; the page at a moment's first laying, before its controls are composed): a binder then shows
   * what it shows without it.
   */
  begins?: Readonly<Record<string, string>>;
}
/** A binder changes the elements it is given (a copy of the file's) in place and returns nothing. */
export type Binder = (elements: LayoutElement[], ctx: BindContext) => void;
/** A list at its rest, where no place of it is given (as src/ui/compose.ts reads it): a place, not a number of the game. */
const LIST_REST = 0;
/**
 * THE SECTION EACH LIST'S WINDOW BEGINS IN (`BindContext.begins`; row O2835; research/round7/compose/look/
 * codex_armoury/RULES.md l.22: "the lit chip follows the section in view"; the lead's word on the row: "the lit
 * chip names the section at the top of the lists window"): by the list's name, the id of the control, of those
 * whose place the composer worked out for what they bring (src/ui/compose.ts `Control.bringsTo`), with the
 * greatest place the list has reached. `at` is where the lists stand (a list not named stands at its rest). A
 * list that stands before every such place is not named, and no list is that no control brings.
 * tests/ui/armoury-lit-chip-at-list-top.test.ts holds it.
 * WHICH CONTROLS CARRY SUCH A PLACE TODAY (READ Dec 13, 2026): the Armoury's section chips alone. The composer
 * gives `bringsTo` only to a control whose element holds `LayoutElement.brings` (src/ui/compose.ts, the one line
 * of its `controls` that writes the field); one line of src writes `brings` (src/ui/binders/codex_armoury.ts
 * `bringSections`, on the chips of `SECTION_CHIPS`) and no carried file of src/ui/layouts holds the key. A
 * control of another kind that came to bring the same list would be named here like any other: the Armoury's
 * binder, finding no section for its id, then lights as it does without the field ((D) of that test holds it).
 * PICK (a) (RULES.md l.22 names no line of the window): "the top of the list's window" is the place a press of
 * the control brings, the composer's own (`bringsTo`: the section's head where the list's first row stands at
 * rest, its first row whole). To undo: another place per control here.
 * PICK (b) (the same line; game-plan/LEAD-RULINGS.md l.666, LR507 (3)): of two controls with one place (two
 * sections whose place is the list's end) the LATER is named: at the list's end the last section's chip is lit.
 * So where two chips carry one place, a press of the EARLIER lights the LATER. It governs no carried file today
 * (MEASURED Dec 13, 2026, by (A) of that test: 0 files in which two chips carry one place). To undo: `>` for
 * `>=` below names the earlier.
 */
export function beginsOf(controls: readonly { id: string; bringsTo?: { list: string; reach: number } }[], at: Readonly<Record<string, number>>): Record<string, string> {
  const best: Record<string, { id: string; reach: number }> = {};
  for (const control of controls) {
    const to = control.bringsTo;
    if (to === undefined || to.reach > (at[to.list] ?? LIST_REST)) continue;
    const was = best[to.list];
    if (was === undefined || to.reach >= was.reach) best[to.list] = { id: control.id, reach: to.reach };
  }
  return Object.fromEntries(Object.entries(best).map(([list, b]) => [list, b.id]));
}
/** What a file of src/ui/binders/ exports: the screen ids it binds, and the binder. */
export interface BinderModule { screens: readonly string[]; bind: Binder }

/** Every element of a tree, parents first. */
export function* each(elements: LayoutElement[]): Generator<LayoutElement> {
  for (const el of elements) { yield el; if (el.children) yield* each(el.children); }
}
export function find(elements: LayoutElement[], test: (el: LayoutElement) => boolean): LayoutElement | null {
  for (const el of each(elements)) if (test(el)) return el;
  return null;
}
export const named = (elements: LayoutElement[], name: string): LayoutElement | null => find(elements, (el) => el.name === name);
/** Put words on an element in the place of its sample: the words are the caller's, read from the data or the state. */
export function setText(el: LayoutElement | null, text: string): void {
  if (el === null) return;
  delete el.text_key;
  delete el.name_id;
  delete el.vars;
  el.text = text;
}

/** The layouts' own mark of a value that is not there (defeat_standard's samples). */
export const NO_VALUE = '–';
export const SECONDS_PER_MINUTE = 60; // a unit of time, not a number of the game
export const TWO_DIGITS = 2; // the clock's "mm:ss", the form of run.hud.clock's sample

/** A count as the layouts write it: whole, thousands apart. */
export const count = (n: number): string => Math.round(n).toLocaleString('en-US');
/** A length of ticks as the clock shows it. */
export function clockText(ticks: number): string {
  const s = Math.floor(ticks / stepHz());
  const pad = (n: number): string => String(n).padStart(TWO_DIGITS, '0');
  return `${pad(Math.floor(s / SECONDS_PER_MINUTE))}:${pad(s % SECONDS_PER_MINUTE)}`;
}

export const byKey = (elements: LayoutElement[], key: string): LayoutElement[] => [...each(elements)].filter((el) => el.text_key === key);
export function setVars(elements: LayoutElement[], key: string, vars: Record<string, string | number>): void {
  for (const el of byKey(elements, key)) el.vars = { ...el.vars, ...vars };
}
export const kids = (el: LayoutElement): LayoutElement[] => el.children ?? [];
/**
 * The stages of a fight in which the boss stands on the field (src/sim/contract/types.ts, BossStage; contract 3,
 * B2): the fight itself, a lord's phase break, in which he is unhittable and harmless (ENEMIES-lords.md l.38),
 * and his death, which runs after victory locks (l.43). Not the warning before the body comes, not `dead`.
 */
export const STANDING_STAGES: readonly BossStage[] = ['fight', 'break', 'dying'];
/** A boss stands on the field: his bar, his edge marker and the ring heading of a defeat read this one answer. */
export const bossStands = (state: State): boolean => state.boss !== null && STANDING_STAGES.includes(state.boss.stage);
export const share = (part: number, whole: number): number => (whole > 0 ? Math.max(0, Math.min(1, part / whole)) : 0);

/** The least whole health shown while the rider lives: the first whole number over none. Not a value of the game. */
const LEAST_SHOWN = 1;
/** What a sum of the rules' fractions can stand under its whole (114.99999999999999 for 115). Not a value of the game. */
const SUM_HAIR = 1e-9;
/**
 * Health now and most health as the HUD and the pause show them (`run.hud.health`): both rounded down
 * (game-plan/GAME-PLAN-text.md l.44, "Health now and most health, rounded down"), so a most health of 110.4
 * with the rider whole reads `110 / 110`, not `111 / 110`.
 * PICK (game-plan/GAME-PLAN-text.md l.44 says nothing of a health under one whole while the rider lives; the
 * lead's mail of Dec 3, 2026, 12:27 AM MT): health now never reads over the most health, and never 0 while
 * the rider lives.
 */
export function healthVars(rider: { hp: number; maxHp: number }): { hp: string; max_hp: string } {
  const most = Math.floor(rider.maxHp + SUM_HAIR);
  const now = Math.min(most, Math.floor(rider.hp + SUM_HAIR));
  return { hp: count(rider.hp > 0 ? Math.max(LEAST_SHOWN, now) : 0), max_hp: count(most) };
}

/** The pips of a rank: the first `rank` take the look of the sample's filled pip, the others its empty one. */
export function setPips(pips: LayoutElement[], rank: number): void {
  const filled = pips.find((p) => p.state?.includes('filled'))?.state;
  const empty = pips.find((p) => p.state?.includes('empty'))?.state ?? filled?.replace('filled', 'empty');
  pips.forEach((p, i) => { const s = i < rank ? filled : empty; if (s !== undefined) p.state = s; });
}

/** The kit's slot of a thing in its final form: the HUD's slot (src/ui/strip-words.ts `SLOT_PART`) with a gold rim (LR492 (10)). */
export const SLOT_FINAL_PART = 'slot.hud.final';
/** The form of a carried thing that is no final form (src/sim/contract/types.ts `Slot.form`). */
const BASE_FORM: Slot['form'] = 'base';
/** Whether a carried thing stands in a final form: evolved or fused (LR492 (10): "a final form (evolved or fused)"). */
export const isFinalForm = (slot: Slot): boolean => slot.form !== BASE_FORM;
/** A rank place of a slot, by what follows the slot's name on it (`weapon slot 1 rank pip 3`). */
const RANK_PLACE = / rank pip /;
/** The rank places among a slot's parts. */
export const rankPlaces = (el: LayoutElement): LayoutElement[] => kids(el).filter((k) => RANK_PLACE.test(k.name));
/** The parts of a slot a file filled, under that slot's name: what a slot the file left bare is given. */
export interface SlotForm { name: string; parts: LayoutElement[] }

/**
 * ONE SLOT OF THE BUILD, LAID BY WHAT THE RIDE HOLDS IN IT (game-plan/LEAD-RULINGS.md, LR492 (10): "A slot
 * holding a final form (evolved or fused) shows its own icon, no rank marks, never the `READY` frame, and a gold
 * rim, the kit's `slot.hud.final`"; the screens and app builder's order of Dec 9, 2026, 3:25 PM MT: "ONE function
 * in src/ui/bind.ts lays a slot by the held thing's form", called by the HUD's binder and by the build strip of
 * the hand; the Pause's Build rows are its third caller, owed). The ride decides, not the file:
 *   nothing held   the kit's slot of the HUD, bare;
 *   a base thing   the kit's slot of the HUD with the thing's picture and its rank places, as many filled as
 *                  its rank;
 *   a final form   the kit's gold-rimmed slot with the form's own picture and no rank place.
 * A held slot that has no part, and a base thing's slot that has no rank place (a place the file drew for a
 * final form), takes the parts of `form`, a slot the file filled, under its own name: the file's own pieces, no
 * new form. The slot's box and everything else the file says of it are left. A WORKING PICTURE: the kit's two
 * rows are not judged.
 */
export function laySlot(el: LayoutElement, slot: Slot | undefined, form?: SlotForm): void {
  if (slot === undefined) { el.part = SLOT_PART; delete el.children; return; }
  const final = isFinalForm(slot);
  if (form !== undefined && (kids(el).length === 0 || (!final && rankPlaces(el).length === 0))) el.children = structuredClone(form.parts).map((k) => ({ ...k, name: k.name.replace(form.name, el.name) }));
  el.part = final ? SLOT_FINAL_PART : SLOT_PART;
  // The picture is the held thing's own: the file's picture of its sample, by the thing's id.
  for (const k of kids(el)) showItem(k, shownItem(slot));
  if (final) el.children = kids(el).filter((k) => !RANK_PLACE.test(k.name));
  else setPips(rankPlaces(el), slot.rank);
}

/** What follows a slot's name on the pieces that tell a ready evolution (`weapon slot 2 ready frame`, `... ready star`). */
const READY = /^ ready /;
/** A slot of the build on the HUD, by its name alone (its parts bear the name too, with more after it). */
const SLOT = /^(weapon|relic) slot \d+$/;
// The HUD's own composed files of a live field with no level-up waiting, of every family and Text size, are the
// files that hold the seal's star: src/ui/hud-top.ts `hudWaveFiles` (every one under Node; in the built page
// those the page holds, the window's own among them before a ride: the lead's ruling of Dec 6, 2026, 12:48 AM MT).
const SEAL = 'level seal';
const SEAL_STAR = 'level seal star';
/** Where a seal stands and what it is: two seals are one seal when this is the same. */
const sealPlace = (seal: LayoutElement): string => JSON.stringify([seal.part ?? null, seal.box ?? null, seal.pin ?? null]);
/** The list of a tree that holds an element itself, or null. */
function listOf(elements: LayoutElement[], el: LayoutElement): LayoutElement[] | null {
  if (elements.includes(el)) return elements;
  for (const e of elements) { const list = listOf(kids(e), el); if (list) return list; }
  return null;
}
/**
 * The seal's star where no level-up waits (the probe of trial/t44, (d); the lead's ruling of Dec 4, 2026,
 * 11:12 PM MT: "the seal lays its star when no count waits, as the HUDs and Pauses files hold it"). A composed
 * file that shows the count on the seal holds no star; the star is the HUD's own, a copy of the element the
 * HUD's file of a live field lays in a seal that stands where this file's seal stands (in the carried files
 * that is the file of the same family and Text size: tests/ui/binders/hud-seal.test.ts), laid where the count
 * stood. Where the file holds no seal beside the count, holds a star already, or no file of the HUD holds that
 * seal, or the files that hold it differ on its star, nothing is laid: no box is made up.
 */
function laySealStar(elements: LayoutElement[], count: LayoutElement): void {
  const list = listOf(elements, count);
  const seal = list?.find((el) => el.name === SEAL);
  if (!list || !seal || list.some((el) => el.name === SEAL_STAR)) return;
  const stars = hudWaveFiles().filter((file) => file.elements.some((el) => el.name === SEAL && sealPlace(el) === sealPlace(seal))).map((file) => file.elements.find((el) => el.name === SEAL_STAR));
  const [star] = stars;
  if (star === undefined || stars.some((other) => JSON.stringify(other) !== JSON.stringify(star))) return;
  list.splice(list.indexOf(count), 0, structuredClone(star));
}
/** The HUD's readings; it is part of every layout of a run that shows it. */
export function bindHud(elements: LayoutElement[], state: State): void {
  const { rider, xp, clock, gold, stats, build } = state;
  setVars(elements, 'run.hud.health', healthVars(rider));
  setVars(elements, 'run.hud.level', { run_level: xp.level });
  setVars(elements, 'run.hud.clock', { clock: clockText(clock.wave) });
  setVars(elements, 'run.hud.gold', { gold: count(gold.collected) });
  setVars(elements, 'run.hud.kills', { kills: count(stats.kills) });
  const waiting = xp.handQueue.length;
  for (const el of byKey(elements, 'run.hud.levelups_waiting')) { if (waiting > 0) el.vars = { n: waiting }; else { el.hidden = true; laySealStar(elements, el); } }
  const health = named(elements, 'health bar fill');
  if (health) health.amount = share(rider.hp, rider.maxHp);
  const need = xp.handQueue.length > 0 ? 1 : xpShare(state);
  const bar = named(elements, 'experience bar fill');
  if (bar) bar.amount = need;
  // The slots the composed file filled with a thing and its rank places, with their parts as the file holds them
  // (read before any slot is changed); a file that drew rank places on none, every slot it filled.
  const drawn: SlotForm[] = [...each(elements)].filter((el) => SLOT.test(el.name) && kids(el).length > 0).map((el) => ({ name: el.name, parts: structuredClone(kids(el)) }));
  const ranked = drawn.filter((f) => f.parts.some((k) => RANK_PLACE.test(k.name)));
  const filled = ranked.length > 0 ? ranked : drawn;
  for (const [word, slots] of [['weapon', build.weapons], ['relic', build.relics]] as const) {
    for (const el of each(elements)) {
      const m = el.name.match(new RegExp(`^${word} slot (\\d+)( .*)?$`));
      if (!m) continue;
      const slot = slots[Number(m[1]) - 1];
      // The slot's ready frame and ready star: shown where the rules' own door says the carried weapon stands
      // ready to evolve (src/sim/cards/told.ts `slotReady`; the lead's ruling of Dec 5, 2026, 9:46 AM MT: the binder
      // works out no rule), hidden everywhere else, and on a final form's slot never (LR492 (10)). The slot's own
      // parts (its picture, its rank pips) bear the slot's name too and are left to the slot.
      if (m[2] !== undefined) { if (READY.test(m[2]) && !(word === 'weapon' && slot !== undefined && !isFinalForm(slot) && slotReady(state, slot.item))) el.hidden = true; continue; }
      // The slot by what the ride holds in it (`laySlot`). A held slot the composed file left bare takes the
      // parts of a slot the file filled (its picture and its rank pips, in the slot's own box: every slot of a
      // file has one size), of its own kind where the file filled one.
      laySlot(el, slot, filled.find((f) => f.name.startsWith(word)) ?? filled[0]);
    }
  }
  layReady(elements, state);
}

/** A weapon's slot of the HUD by its place, and the pieces that tell it ready. */
const weaponSlot = (place: number): string => `weapon slot ${place}`;
const READY_PIECE = /^(weapon slot \d+) ready /;
/** A box is its left and its top, then its width and its height: where the size begins among its numbers. */
const SIZE_AT = 2;
/**
 * The ready frame and the ready star of a ready weapon's slot the composed file drew none on (a file draws them
 * on the slot of its sample): copies of the file's own pair of another slot, moved by as much as the two slots
 * stand apart (every slot of a file has one size), under this slot's name, in the pair's own list. No new form.
 */
function layReady(elements: LayoutElement[], state: State): void {
  const all = [...each(elements)];
  const first = all.find((el) => READY_PIECE.test(el.name));
  const of = first?.name.match(READY_PIECE)?.[1];
  if (first === undefined || of === undefined) return;
  const list = listOf(elements, first);
  const from = all.find((el) => el.name === of)?.box;
  if (list === null || from === undefined) return;
  const pair = list.filter((el) => el.name.startsWith(`${of} ready `));
  state.build.weapons.forEach((slot, i) => {
    const name = weaponSlot(i + 1);
    const to = all.find((el) => el.name === name)?.box;
    if (to === undefined || isFinalForm(slot) || !slotReady(state, slot.item) || all.some((el) => el.name.startsWith(`${name} ready `))) return;
    for (const piece of pair) {
      if (piece.box === undefined) continue;
      const copy = structuredClone(piece);
      copy.name = piece.name.replace(of, name);
      copy.box = piece.box.map((v, at) => (at < SIZE_AT ? v + (to[at] ?? 0) - (from[at] ?? 0) : v));
      delete copy.hidden;
      list.splice(list.indexOf(piece) + 1, 0, copy);
    }
  });
}

/** How full the experience bar is: the experience held toward the next run level over what that level costs. */
export function xpShare(state: State): number {
  return share(state.xp.current, xpNeed(state.xp.level));
}
