import type { Texture } from 'pixi.js';

// The sheet loader retires CPU bitmaps after upload. Keep only the paint
// needed for later outfit changes, with the lifetime of each packed frame.
const paint = new WeakMap<Texture, HTMLCanvasElement>();

export function keepOutfitSource(name: string, frame: Texture): void {
  const storm = /^mount-destrier\/storm-[123]-(?:mane|tail)-2$/.test(name);
  if (!storm && !name.startsWith('rider/cape-') && !/^(?:rider\/(?:edge-|rim-)?(?:knight(?:$|-)|fall-)|mount-destrier\/horse-|ride-mount_)/.test(name)) return;
  const { x, y, width, height } = frame.frame;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.drawImage(frame.source.resource, x, y, width, height, 0, 0, width, height);
  paint.set(frame, canvas);
}

export function outfitSource(frame: Texture): HTMLCanvasElement | undefined {
  return paint.get(frame);
}
