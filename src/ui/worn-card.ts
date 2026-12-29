import type { Composed } from './compose';
import { repeatRun, type Laid } from './kit-register';

// CO7, left to right. The inner label rail is not part of the frame:
// the hand already lays its own labels, ground and focus.
const borders = [
  'card_frame_riveted_iron', 'card_frame_carved_oak', 'card_frame_gold_filigree',
  'card_frame_castle_stone', 'card_frame_stitched_leather', 'card_frame_antler_bone',
];
const side = 128, gutter = 2, pitch = side + 2 * gutter, corner = 26;
// Chest reward tiles use the dark kit frame; their border follows the hand (LR8).
const card = (part: string) => part === 'card.frame.default' || part === 'card.frame.gold' || part === 'card.frame.dark';

// Compact hands can rebuild their face rows after binding. Decorate only
// the painter's copy, not the submitted choice or the flight's source.
export function dressedHand(page: Composed | null, id: string | undefined): Composed | null {
  if (!page || !id || !borders.includes(id)) return page;
  let items: Composed['items'] | undefined;
  for (const [index, item] of page.items.entries()) {
    if (item.kind !== 'rect' || !item.piece || !card(item.piece.part) || item.piece.wears === id) continue;
    items ??= page.items.slice();
    items[index] = { ...item, piece: { ...item.piece, wears: id } };
  }
  return items ? { ...page, items } : page;
}

export function wornCard(laid: Laid, id: string) {
  const i = borders.indexOf(id);
  if (i < 0 || laid.kind !== 'slices' || !card(laid.part)) return null;
  const run = (length: number) => repeatRun(side - 2 * corner, length - 2 * corner, 'mirror');
  return {
    source: { x: gutter + i % 3 * pitch, y: gutter + Math.floor(i / 3) * pitch, width: side, height: side },
    frame: {
      ...laid, cut: { left: corner, top: corner, right: corner, bottom: corner },
      runs: { across: run(laid.width), down: run(laid.height) },
    },
  };
}
