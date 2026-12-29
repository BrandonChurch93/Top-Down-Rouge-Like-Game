import type { LayoutElement, LayoutFile } from '../../layouts';
import { needOf } from '../../own-words';
import type { Stood } from '../../save-banner';

// The map and its seals are fixed to the painting. Only the level details
// scroll: pin the notice above them, outside the clip, leaving Start in place.
export function landWarning(laid: LayoutFile, banner: LayoutElement): Stood {
  const rows = laid.elements.find(el => el.name === 'level panel rows' && el.clip === 'y');
  const [label, ...offers] = banner.children ?? [];
  const button = offers[0]?.box;
  if (!rows?.box || !label?.box || !button || !banner.box) {
    return { how: 'none', file: laid, why: 'missing level details or notice controls' };
  }
  const [x, y, width, height] = rows.box as [number, number, number, number];
  const padding = banner.box[3]! - button[1]! - button[3]!;
  const gap = padding / 2;
  const inner = width - 2 * padding;
  const textRoom = inner - (label.icon_h ?? 0) - (label.gap ?? 0);
  const need = needOf({ ...label, box: [0, 0, textRoom, label.box[3]!] }, laid);
  const labelHeight = Math.min(need?.height ?? label.box[3]!, height - button[3]! - 3 * padding - height / 3);
  const buttonY = padding + labelHeight + gap;
  const step = buttonY + button[3]! + padding + gap;
  const buttonWidth = (inner - (offers.length - 1) * gap) / offers.length;
  const notice = {
    ...banner, box: [x, y, width, step - gap],
    children: [
      { ...label, box: [padding, padding, inner, labelHeight], lines: need?.lines ?? label.lines },
      ...offers.map((offer, index) => ({
        ...offer, box: [padding + index * (buttonWidth + gap), buttonY, buttonWidth, button[3]!],
      })),
    ],
  };
  const elements = laid.elements.map(el => el === rows
    ? { ...rows, box: [x, y + step, width, height - step], content_h: rows.content_h ?? height }
    : el);
  return { how: 'under', file: { ...laid, elements: [...elements, notice] } };
}
