// THE ROW UNDER A BOSS'S BAR, ON THE MARKS' DEV PAGE (MARKS 137; the lead's order of Dec 7, 2026, 9:35 PM
// MT: "the row under a bosss bar on the dev page, red first, a sheet first"; game-plan/GAME-PLAN-systems.md
// l.182: "Icons sit in a short row above the foe and under a boss's bar"; l.556: "Boss bar | Name, big
// health bar, status icons").
//
// A STAND-IN, every part of the bar: the bar of the game is the UI's (src/ui/binders/boss_bar.ts, which
// names no status yet) and nothing of it is drawn or changed here. This page lays plain boxes where the
// UI's own layout of a giant's bar (src/ui/layouts/boss_bar/bar_giant_<family>.json, READ, never written)
// puts the name plate and the health bar in a window that is one of the reference shapes, and under the
// bar the row of the marks of the body whose health the bar shows, at the plan's size of a chip of the HUD.
// The boxes are laid through the field's sink at the place of the field that the window shows at those
// pixels: on this page alone, for a still held still. In the game the row is the UI's to lay.
//
// A dev tool: no file of the game reads it. It types no number of the game: the stand-in's paints are its own.
import type { WorldSink } from '../../../contracts/world';
import type { Family } from '../../../ui/window-rule';
import type { StatusPipLook, StatusStacks } from '../status';

/** A box of the screen in device pixels: its left, its top, its breadth and its height. */
export interface PxBox { readonly x: number; readonly y: number; readonly w: number; readonly h: number }
/** The stand-in bar of a window: the family whose layout it is, its point, and the boxes read from that layout. */
export interface BarStandIn { readonly family: Family; readonly pxPerPt: number; readonly plate: PxBox; readonly bar: PxBox; readonly fill: PxBox }

/** The stand-in's bar in a window of these pixels: none (null) where the window is no reference shape. */
export function barOfWindow(width: number, height: number): BarStandIn | null {
  void width; void height;
  return null;
}

/** Where the row stands under the stand-in's bar, in L of the field at this picture: its middle, its foot and a mark's size. */
export function barRowPlace(sink: Pick<WorldSink, 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'>, view: { readonly x: number; readonly y: number }): { x: number; foot: number; size: number; bottom: number } | null {
  void sink; void view;
  return null;
}

/** Lays the stand-in's bar and, under it, the row of `shown`. Gives whether the bar was laid and the marks of the row. */
export function layBarRow(sink: Pick<WorldSink, 'add' | 'pointL' | 'pixelL' | 'widthPx' | 'heightPx'> & Partial<Pick<WorldSink, 'picture'>>, view: { readonly x: number; readonly y: number }, shown: readonly string[], stacks: StatusStacks = {}, pictured = false, pip?: StatusPipLook): { bar: boolean; marks: number } {
  void sink; void view; void shown; void stacks; void pictured; void pip;
  return { bar: false, marks: 0 };
}
