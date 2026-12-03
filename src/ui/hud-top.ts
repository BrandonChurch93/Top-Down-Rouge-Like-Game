// The top HUD strip as it stands in a ring fight (work/CAMERA.md, "Who builds what", G): its bottom, measured on
// the family's composed layout of the boss's bar (boss_bar/bar_giant) as the window rule pins it (LR515 (e)).
// Pure: no Pixi, no page; the riders and the capture call it under Node with a window of config/showcase.json.
// The contract carries it as RunStart.view.hudTop (L at 1.00x) and on the input `view` (thousandths of L).
import type { WindowSpec } from '../core/window';
import type { LayoutElement, LayoutFile } from './layouts';
import { layoutPath } from './layouts';
import { layoutWindow, pinnedRect } from './window-rule';
import type { Pin, WindowLayout } from './window-rule';

const files = import.meta.glob<LayoutFile>('./layouts/boss_bar/bar_giant_*.json', { import: 'default', eager: true });
const SCREEN = 'boss_bar';
const MOMENT = 'bar_giant';

/** The pins that hold a piece to the top of the window. */
const TOP_PINS: readonly Pin[] = ['span_top', 'top', 'top_left', 'top_right'];
/** The build's slots: they stand in the left corner under the strip, not across it. */
const SLOT = /^(weapon|relic) slot /;
/** The boss's block: its name, its plate and its bar. */
const BOSS = /^boss /;

export type StripPart = 'row' | 'boss' | 'slots';
const partOf = (el: LayoutElement): StripPart => (SLOT.test(el.name) ? 'slots' : BOSS.test(el.name) ? 'boss' : 'row');

/** The composed layout of the boss's bar for a family at a text size. */
export function bossBarFile(lay: WindowLayout, textPct: number): LayoutFile {
  const file = files[layoutPath(SCREEN, MOMENT, lay.family, textPct)];
  if (!file) throw new Error(`There is no layout "${SCREEN}/${MOMENT}" for ${lay.family} at text size ${textPct}%.`);
  return file;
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
 * The top HUD strip of a ring fight as a share of the window's height: the strip's row with the boss's bar.
 * PICK (work/CAMERA.md l.30, "the bottom of the top HUD strip as it stands in a ring fight (the boss's bar with
 * it)"; game-plan/BALANCE-feel.md l.55 to l.60 names no piece of the strip): the build's slots are not of the
 * strip. They stand in the left corner, and the plan's shares are met by the row without them (the test beside
 * this file prints the three measures).
 */
export function hudTopShare(lay: WindowLayout, textPct: number): number {
  return stripBottomPx(bossBarFile(lay, textPct), lay, ['row', 'boss']) / lay.heightPx;
}

/** The same for a window as config/showcase.json or the page gives it. */
export const hudTopShareOf = (win: WindowSpec, textPct: number): number => hudTopShare(layoutWindow(win), textPct);
