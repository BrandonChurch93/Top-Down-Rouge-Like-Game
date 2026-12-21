import type { Control } from '../../compose';
import type { LayoutFile } from '../../layouts';
import { traceryTouch, type tracery } from './hand-tracery';

type Draw = Parameters<typeof tracery>[1];
type Pointer = Parameters<typeof traceryTouch>[1];
type Point = Parameters<typeof traceryTouch>[4];
type Landing = Pick<Draw, 'core' | 'page' | 'frame'> & {
  file: LayoutFile;
  stale: boolean;
  input: ReturnType<Draw['command']>;
};

/**
 * Only for a Tracery picture. Before waitBackAt: null consumes this DOWN
 * without changing the previous contact; undefined leaves unrelated controls
 * on their usual route. Otherwise leave the old touch in place through both
 * refreshes. Commit the returned contact only once, just before handRest.
 */
export function turnstile(before: Landing, event: Pointer, point: Point) {
  const { page, frame, core, file, input } = before;
  if (!page || !frame || before.stale) return null;
  const { x, y } = point;
  const hits = page.controls.filter(c => !c.unseen && x >= c.hit.x && x < c.hit.x + c.hit.width
    && y >= c.hit.y && y < c.hit.y + c.hit.height);
  const hit = hits[0];
  if (hits.length !== 1 || !hit) return null;
  if (!hit.id.startsWith('card:') && !hit.id.startsWith('run.card.tool_')) return undefined;
  const state = core.state(), hand = state?.run.overlay;
  if (hand?.kind !== 'hand') return null;
  const { handNo, op } = hand;
  const { pointerId } = event;
  const { taps, touch } = input;
  const ready = (now: Landing) => !now.stale && now.core === core && now.file === file
    && now.page === page && now.frame === frame && core.state() === state && state?.run.overlay === hand
    && hand.handNo === handNo && hand.op === op && core.ui().handMode === 'pick' && hand.banishAsk === null
    && now.input.lastDevice === 'pointer' && now.input.fingerLast && !now.input.mixed && !now.input.rest
    && now.input.touch === touch && now.input.taps === taps && !taps.waits(pointerId) && !taps.other(pointerId)
    && frame.current(file, page);
  if (!ready(before) || !traceryTouch(core, event, page, frame, point)) return null;
  let spent = false;
  return (now: Landing, down: Pointer, at: Point, under: Control | null) => {
    if (spent) return null;
    spent = true;
    if (down !== event || down.pointerId !== pointerId || at.x !== x || at.y !== y
        || under !== hit || !page.controls.includes(hit) || !ready(now)) return null;
    // Recheck the exact visible submission, not a replacement with equal geometry.
    return traceryTouch(core, down, page, frame, at);
  };
}
