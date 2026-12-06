// THE HAND'S PARTS ON A FRAME OF THE LEVEL UP MOMENT (kit/addenda/037, rules 11 to 14; the lead's order of
// Dec 6, 2026, 10:15 AM MT: "THE CARDS' RISE, THE TOOLS' FADE, THE CHOICE'S PULSE AND FALL as ONE pure function
// in a file of your own ...: told the laid elements of the hand and the shares ..., it moves a card's or a
// tool's place, size and light by its share and reads NO setting").
import type { Binder } from '../bind';
import type { LayoutElement } from '../layouts';

/**
 * This file binds no screen. Every file of src/ui/binders/ is taken as a binder by being there (src/ui/bound.ts),
 * so it says so in a binder's own words: no screen, and nothing bound.
 */
export const screens = [] as const;
export const bind: Binder = () => {};

/** A card's shares on a frame, as the schedule says them (src/app/hand-moment/parts.ts, `CardPart`; a mirror: src/ui imports no src/app). */
export interface CardShare { light: number; rise: number; pulse: number | null; fall: number }
/** What of the schedule's frame (its `Parts`) the hand's own parts are drawn by. */
export interface HandShares { cards: readonly CardShare[]; tools: number; swap: number | null }

/** The cards a laid hand shows, in their order. */
export function handCards(elements: readonly LayoutElement[]): LayoutElement[] { void elements; return []; }
/** The tools a laid hand shows and what stands with each. */
export function handTools(elements: readonly LayoutElement[]): LayoutElement[] { void elements; return []; }
/** Whether a frame of a swap lays the hand's new cards. */
export function laysNew(shares: HandShares): boolean { void shares; return false; }
/** NOT BUILT YET: the hand as it is given. */
export function handParts(elements: LayoutElement[], shares: HandShares, steady = false): LayoutElement[] { void shares; void steady; return elements; }
