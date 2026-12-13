// THE ROW OF STATUS MARKS UNDER THE BOSS'S BAR, FROM A RUN'S STATE AND A BAR'S FILE (the keeper's row O2008; the
// lead's ruling of Dec 8, 2026, 3:31 AM MT). The lay itself is src/ui/status-row.ts; here is what the binder of
// the boss's bar calls (src/ui/binders/boss_bar.ts): which bodies the bar is of, what they show, where the bar's
// left end and the foot of the block of its kind lie in the window.
import { enemyById } from '../sim/contract/index';
import type { State } from '../sim/contract/index';
import { statusRow } from '../sim/weapons/frame';
import { bossStands, named } from './bind';
import { barKindOf, bossBarFile, stripBottomPx } from './hud-top';
import type { BarFight } from './hud-top';
import type { LayoutElement, LayoutFile } from './layouts';
import { chipPx, layRow, PIP_KIND, pipForm, rowElements, ROW_KINDS, shapesOf } from './status-row';
import { overSeat } from './status-row-over';
import type { Stacks } from './status-row';
import { layoutWindow, pinnedRect, referenceSize, referenceWindow } from './window-rule';
import type { Family, Pin, WindowLayout } from './window-rule';

/** The piece of the composed bar whose left end the row begins at. */
export const BAR = 'boss health bar';
const PER_CENT = 100; // a share as a Text size is named

const windows = new Map<Family, WindowLayout>();
/**
 * The window a file of a family is laid in where none is handed: the family's reference window (rules.json,
 * `shapes`), which is the window of each of the four judged ones.
 * A STAND-IN (a binder is handed its file and not its window, src/ui/bind.ts, BindContext; that file is the app
 * builder's): in a window of another size the row's places are whole pixels of the reference window, so within
 * a pixel of whole there. To undo: hand `lay` from the context once it carries the window.
 */
export function referenceLayout(family: Family): WindowLayout {
  let lay = windows.get(family);
  if (lay === undefined) {
    const ref = referenceSize(family);
    lay = layoutWindow(referenceWindow(family, { width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt }));
    windows.set(family, lay);
  }
  return lay;
}

/** Who knows the stacks of a body's statuses: the body's id in, the stacks by the status's word out. */
export type StacksReader = (state: State, enemyId: number) => Stacks;
/**
 * THE STACKS OF A BODY, BY THE WEAPONS BUILDER'S READER (the keeper's row O2020; `statusRow(enemy, tick)` of
 * src/sim/weapons/frame, a read alone, which gives `{ stand, chill }`; ordered of him by the lead on Dec 8,
 * 2026, 3:31 AM MT; on main since round T60): the stacks of Chill that stand on the body now, under the word
 * of the mark that carries pips. Nothing of a body that is not there. The contract tells what a body shows
 * (Enemy.shown) and no stack; the most a mark shows is the row's own (`pipMost`, read from src/data).
 */
export const stacksOf: StacksReader = (state, id) => {
  const body = enemyById(state, id);
  return body === undefined ? {} : { [PIP_KIND]: statusRow(body, state.clock.tick).chill };
};

/**
 * What the bodies of the bar show now: the fight's own bodies (BossFight.enemyIds where bodies share one bar,
 * else the one of enemyId), none that is gone. Nothing while no boss stands.
 * PICK (GAME-PLAN-systems.md l.182 says "under a boss's bar" of one boss; ENEMIES-bosses.md l.98 gives the Twins
 * one bar): a mark shows while any body of the bar bears the status, and its pips are the most stacks any of
 * them bears. To undo: read `enemyId` alone.
 */
export function barStatuses(state: State, reader: StacksReader = stacksOf): { shown: string[]; stacks: Stacks } {
  const shown = new Set<string>();
  const stacks: Stacks = {};
  if (state.boss === null || !bossStands(state)) return { shown: [], stacks };
  for (const id of state.boss.enemyIds ?? [state.boss.enemyId]) {
    const body = enemyById(state, id);
    if (body === undefined || body.gone) continue;
    const borne = reader(state, id);
    for (const word of body.shown ?? []) {
      shown.add(word);
      const n = borne[word];
      if (n !== undefined) stacks[word] = Math.max(stacks[word] ?? 0, n);
    }
  }
  return { shown: ROW_KINDS.filter((kind) => shown.has(kind)), stacks };
}

/**
 * Lays the row under the bar of a file of the boss's bar, for a fight whose boss stands: the room of five,
 * and the marks the bar's bodies show. The row's top stands under the foot of the block of the fight's KIND of
 * bar (the deepest of the kind's moments, src/ui/hud-top.ts: the number the camera is told), so it stands in
 * one place through a fight whatever the moment; its left end is the left end of this file's bar. A file that
 * holds no bar, or a fight with no boss standing, gets nothing. The pips are drawn in the form of the window's
 * family (the one table of forms in src/ui/status-row.ts: the lead's sh3bo, addendum 062): THE LINE BELOW that
 * calls `pipForm` is where the game's row takes its form, and no other file of src names it.
 */
export function bindStatusRow(elements: LayoutElement[], file: Pick<LayoutFile, 'shape' | 'text_scale'>, state: State, fight: BarFight | null, lay: WindowLayout = referenceLayout(file.shape as Family), reader: StacksReader = stacksOf): void {
  const bar = named(elements, BAR);
  if (bar === null || bar.box === undefined || bar.pin === undefined || fight === null || state.boss === null || !bossStands(state)) return;
  const [x, y, width, height] = bar.box as [number, number, number, number];
  const pin = bar.pin as Pin;
  const left = pinnedRect(lay, { x, y, width, height }, pin).x;
  const foot = stripBottomPx(bossBarFile(lay, Math.round(file.text_scale * PER_CENT), barKindOf(fight)), lay, ['row', 'boss']);
  const { shown, stacks } = barStatuses(state, reader);
  const row = layRow(left, foot, chipPx(lay), shown, stacks, shapesOf(), pipForm(lay.family));
  elements.push(...rowElements(row, lay, pin));
  // THE KNIGHT OVER A MARK (rows O2148 and O3808; src/ui/status-row-over.ts): after the last mark of a row that
  // shows one, the depth the page seats the scene's second picture of the knight at. It draws nothing.
  if (row.marks.length > 0) elements.push(overSeat(row, lay, pin));
}
