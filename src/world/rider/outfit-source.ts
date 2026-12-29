import type { Texture } from 'pixi.js';
import type { FrameInfo } from '../sheets/pack';

// The sheet loader retires CPU bitmaps after upload. Keep only the paint
// needed for later outfit changes, with the lifetime of each packed frame.
const paint = new WeakMap<Texture, HTMLCanvasElement>();
// A failed restore hides the sheet from both registries, but the pack still
// owns its frames. Don't keep the pack alive when the ride really ends.
const mounted = new Map<string, WeakRef<Texture>>();
type Placement = Pick<FrameInfo, 'wL' | 'hL' | 'ax' | 'ay'>;
const earned = new WeakMap<Texture, Placement>();

// Only use this as a key for the retained canvas, never to draw a lost atlas.
export function mountedFrame(name: string): Texture | null {
  const frame = mounted.get(name)?.deref();
  return frame && !frame.destroyed ? frame : null;
}

export function mountedSource(name: string) {
  const frame = mountedFrame(name);
  const canvas = frame && paint.get(frame);
  // Earned poses are trimmed and packed at a different scale from the Destrier.
  const pose = frame && earned.get(frame);
  if (canvas && pose) return { canvas, ...pose };
  const anchor = frame?.defaultAnchor;
  if (!canvas || !anchor) return null;
  // Both base parts are cut at the same field zoom in the common pack.
  const pxPerL = 131.379261;
  return { canvas, wL: canvas.width / pxPerL, hL: canvas.height / pxPerL, ax: anchor.x, ay: anchor.y };
}

export function keepOutfitSource(name: string, frame: Texture, placement?: Placement): void {
  const storm = /^mount-destrier\/storm-[123]-(?:mane|tail)-2$/.test(name);
  const base = /^(?:mount-destrier\/(?:horse|mane|tail)-|rider\/(?:(?:edge-|rim-)?knight(?:$|-)|cape-|fall-))/.test(name);
  if (!base && !storm && !/^(?:rider\/(?:edge-|rim-)?(?:knight(?:$|-)|fall-)|ride-mount_)/.test(name)) return;
  const { x, y, width, height } = frame.frame;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(frame.source.resource, x, y, width, height, 0, 0, width, height);
  paint.set(frame, canvas);
  if (placement && name.startsWith('ride-mount_')) {
    const { wL, hL, ax, ay } = placement;
    earned.set(frame, { wL, hL, ax, ay });
  }
  if (base || earned.has(frame)) mounted.set(name, new WeakRef(frame));
}

export function outfitSource(frame: Texture): HTMLCanvasElement | undefined {
  return paint.get(frame);
}
