// THE ROW OF STATUS MARKS UNDER A BOSS'S BAR (the keeper's row O2008): NOT BUILT YET. The names the tests ask
// for stand here and lay nothing, so that the tests of the row are red for what is not built and for nothing else.
import type { ShownStatus } from '../sim/contract/index';
import type { KitRegister } from './kit-register';
import type { LayoutElement } from './layouts';
import type { Family, Pin, WindowLayout } from './window-rule';

export const ROW_KINDS = ['bleed', 'burn', 'chill', 'rot', 'shock'] as const satisfies readonly ShownStatus[];
export type RowKind = (typeof ROW_KINDS)[number];
export const partOfKind = (_kind: RowKind): string => '';
export const PIP_KIND: RowKind = 'chill';
export const chipUnits = (_family: Family): number => 0;
export const chipPx = (_lay: WindowLayout): number => 0;
export const ROW_LOOK = { gap: 0, pip: 0, rim: 0, blue: '', outline: '' } as const;
export type MarkShapes = Partial<Record<RowKind, readonly [number, number]>>;
export function shapesOf(_register?: KitRegister): MarkShapes { return {}; }
export interface Size { w: number; h: number }
export function markSizes(_chip: number, _shapes?: MarkShapes): Record<RowKind, Size> {
  return Object.fromEntries(ROW_KINDS.map((kind) => [kind, { w: 0, h: 0 }])) as Record<RowKind, Size>;
}
export const pipMost = (): number => 0;
export function pipCount(_kind: RowKind, _stacks: number | undefined): number { return 0; }
export function pipSize(_chip: number): { middle: number; rim: number; whole: number } { return { middle: 0, rim: 0, whole: 0 }; }
export function evenGap(_chip: number, _sizes: Record<RowKind, Size>): number { return 0; }
export const rowTopPx = (footPx: number, _chip: number): number => footPx;
export const rowFootPx = (footPx: number, _chip: number): number => footPx;
export interface Pip { x: number; y: number; whole: number; rim: number }
export interface Mark { kind: RowKind; x: number; y: number; w: number; h: number; pips: Pip[] }
export interface Row { marks: Mark[]; room: { x: number; y: number; w: number; h: number } }
export type Stacks = Partial<Record<string, number>>;
export function layRow(_left: number, _foot: number, _chip: number, _shown: readonly string[], _stacks: Stacks = {}, _shapes?: MarkShapes): Row {
  return { marks: [], room: { x: 0, y: 0, w: 0, h: 0 } };
}
export function boxAt(_lay: WindowLayout, _px: { x: number; y: number; w: number; h: number }, _pin: Pin): [number, number, number, number] { return [0, 0, 0, 0]; }
export const ROOM_NAME = 'boss status row';
export const markName = (kind: RowKind): string => `boss status ${kind}`;
export const pipName = (kind: RowKind, n: number, middle: boolean): string => `boss status ${kind} pip ${n}${middle ? '' : ' rim'}`;
export function rowElements(_row: Row, _lay: WindowLayout, _pin: Pin): LayoutElement[] { return []; }
