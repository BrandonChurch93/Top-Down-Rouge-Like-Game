// Film time (kit/05-ARCHITECTURE.md, Determinism): frame index divided by frame rate.
// Nothing here reads the clock of the machine.

/** The time of a frame, in seconds. */
export function filmTime(frame: number, frameRate: number): number {
  if (!Number.isInteger(frame) || frame < 0) throw new Error(`A frame index is a whole number from 0 up, got ${frame}`);
  if (!(frameRate > 0)) throw new Error(`A frame rate is above 0, got ${frameRate}`);
  return frame / frameRate;
}

/** The frame that is on screen at a time: the last one whose time has come. */
export function frameAt(seconds: number, frameRate: number): number {
  if (!(seconds >= 0)) throw new Error(`A time is 0 or more, got ${seconds}`);
  if (!(frameRate > 0)) throw new Error(`A frame rate is above 0, got ${frameRate}`);
  return Math.floor(seconds * frameRate + 1e-9);
}
