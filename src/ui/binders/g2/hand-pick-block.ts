import type { WindowSpec } from '../../../core/window';
import { fullComputerBlock, referenceSize, type WindowLayout } from '../../window-rule';

// The small keyboard deal is half the reference in points. Its 2x canvas
// must fill the reference exactly, not merely look like one after rounding.
// Keep all placement and fit checks in actual backing pixels.
export function densePickBlock(layout: WindowLayout, win: WindowSpec): boolean {
  const { width, height } = referenceSize('computer');
  return !win.touch && win.deviceScale === 2 && layout.family === 'computer'
    && win.width === width && win.height === height && layout.widthPx === width && layout.heightPx === height
    && layout.scale === 0.5 && layout.pxPerUnit === layout.scale * win.deviceScale
    && [win.insets, layout.insetsPx].every(i => i.left === 0 && i.right === 0 && i.top === 0 && i.bottom === 0)
    && [layout.safe, layout.block].every(r => r.x === 0 && r.y === 0 && r.width === width && r.height === height);
}

export function fullPickBlock(layout: WindowLayout, win: WindowSpec): boolean {
  return !win.touch && win.deviceScale === 1 ? layout.scale === 0.5 && fullComputerBlock(layout)
    : densePickBlock(layout, win);
}
