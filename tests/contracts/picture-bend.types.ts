// Checked by tsc, not a run of the painter. Keep old argument lists valid and the flash free of cutFoot.
import type { PictureBend, WorldSink } from '../../src/contracts/world';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends (<T>() => T extends B ? 1 : 2) ? true : false;
type Check<T extends true> = T;
type Frame = [
  frame: string, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number,
  ax?: number, ay?: number, add?: boolean,
];

export type PictureBendChecks = [
  Check<Equal<PictureBend, { readonly dx: number; readonly dy: number; readonly from: number; readonly to: number; readonly seated?: true }>>,
  Check<Equal<Parameters<WorldSink['picture']>, [...Frame, cutFoot?: number, bend?: PictureBend]>>,
  Check<Equal<Parameters<NonNullable<WorldSink['shapeOf']>>, [...Frame, bend?: PictureBend]>>,
  Check<{} extends Pick<WorldSink, 'shapeOf'> ? true : false>,
];
