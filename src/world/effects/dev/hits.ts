// A STUB, laid for the failing test alone (row O2983 (b), the sheet of the lead's fx187 (4)(d), Dec 13, 2026): the words of ./hits.ts with nothing behind them.
import type { WorldItem, WorldPainter } from '../../../contracts/world';

export const HIT_STATES = ['game', 'none', 'share'] as const;
export type HitState = (typeof HIT_STATES)[number];
export interface HitStand { readonly id: number; readonly paint: WorldPainter; readonly shown: (item: WorldItem) => WorldItem }
export interface HitsWord { readonly state: HitState; readonly share: number; readonly stand?: HitStand }
export function hitsAs(_game: WorldPainter, _word: () => HitsWord): WorldPainter { return () => undefined; }
export interface FoeDrawn { readonly id: number; readonly look: string; readonly form: string; readonly x: number; readonly y: number; readonly size: number; readonly hit: boolean; readonly near: number }
export function foesOf(_out: readonly WorldItem[], _nearL: number): FoeDrawn[] { return []; }
export function nextLone(_foes: readonly FoeDrawn[], _want: Readonly<Record<string, number>>, _taken: Readonly<Record<string, readonly string[]>>): FoeDrawn | null { return _foes[0] ?? null; }
