import type { WindowSpec } from '../../../core/window';
import { fullComputerBlock, referenceSize, type WindowLayout } from '../../window-rule';

// PC125 keeps the native rack throughout. A smaller keyboard deal can
// therefore share the reference projection when one design unit is one
// backing pixel. PC100's rack exchange and PC150's separate lesson fit
// both need the exact half-size deal.
export function densePickBlock(layout: WindowLayout, win: WindowSpec, pct = 150): boolean {
  const { width, height } = referenceSize('computer');
  const fits = pct === 125 ? layout.scale >= 0.5 && layout.scale < 1 && win.deviceScale > 1
    : (pct === 100 || pct === 150) && layout.scale === 0.5 && win.deviceScale === 2;
  return fits && !win.touch && layout.family === 'computer'
    && win.width === width && win.height === height && layout.widthPx === width && layout.heightPx === height
    && layout.pxPerUnit === 1 && layout.pxPerUnit === layout.scale * win.deviceScale
    && [win.insets, layout.insetsPx].every(i => i.left === 0 && i.right === 0 && i.top === 0 && i.bottom === 0)
    && [layout.safe, layout.block].every(r => r.x === 0 && r.y === 0 && r.width === width && r.height === height);
}

export function fullPickBlock(layout: WindowLayout, win: WindowSpec): boolean {
  return !win.touch && win.deviceScale === 1 ? layout.scale === 0.5 && fullComputerBlock(layout)
    : densePickBlock(layout, win);
}
