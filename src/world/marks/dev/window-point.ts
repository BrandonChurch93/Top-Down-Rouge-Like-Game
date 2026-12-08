/**
 * THE POINT OF THE DEV PAGE'S WINDOW, and the size a status mark is drawn at in a still of it.
 * AS IT STOOD (the fault of MARKS 132, kept here for the red rev): one pixel a point whatever the window,
 * and the mark's size with no floor of the screen.
 */
import { statusMarkSizeL } from '../status';

/** The device pixels to one point of a window of these pixels. */
export function pointOfWindow(_width: number, _height: number): number {
  return 1;
}

/** The size of a status mark in a still, in L. */
export function statusSizeOnScreenL(_pxPerPt: number, _pxPerL: number): number {
  return statusMarkSizeL({ pointL: 0 });
}
