// LR239, 037:10. The mouse is still deciding. Dress the existing frame
// only for this paint; the submitted deal owns its controls and portrait.
import type { Composed } from '../ui/compose';
import { HAND_STANDARD } from '../ui/flow';
import { PRESSED } from '../ui/press-taken';
import type { Core } from './core';

function liftGlyph(page: Composed, tool: 'hold' | 'banish' | 'reroll' | 'skip', share: number): Composed {
  if (!share) return page;
  const part = 'icon.tool.' + tool;
  const at = page.items.findIndex(i => i.kind === 'rect' && (i.piece?.part === part || i.piece?.part === part + '.light'));
  const icon = page.items[at];
  if (icon?.kind !== 'rect') return page;
  const lift = icon.rect.height * 0.15 * share;
  const items = page.items.slice();
  items[at] = { ...icon, rect: { ...icon.rect, y: icon.rect.y - lift } };
  return { ...page, items };
}

// Only move the painted glyph. Controls, captions and cached deal geometry
// stay put, even when the player cancels halfway through the lift.
export function toolLift() {
  let owner: object | undefined, tick = 0, progress = 0;
  let tool: 'hold' | 'banish' | undefined;
  const liftTicks = 8;
  return (core: Core, page: Composed | null): Composed | null => {
    const run = core.state()?.run, hand = run?.overlay, ui = core.ui();
    const moment = ui.handMoment;
    if (moment?.name === 'swap' || moment?.name === 'choice') {
      owner = undefined;
      if (!page || ui.controllerLost || core.options().reduceMotion || (moment.by !== 'reroll' && moment.by !== 'skip')) return page;
      // A chained Skip swaps; a closing Skip loses its tools before the
      // choice ends. Complete the rebound within the visible portion.
      const phase = moment.parts.swap ?? (1 - moment.parts.tools);
      if (phase <= 0 || phase >= 1) return page;
      const press = phase < 1 / 3;
      const t = press ? phase * 3 : (phase * 3 - 1) / 2;
      return liftGlyph(page, moment.by, (press ? -0.6 : 1) * Math.sin(Math.PI * t));
    }
    if (!page || !run || hand?.kind !== 'hand' || ui.handMoment?.name !== 'rest' || core.options().reduceMotion
        || ui.controllerLost || hand.banishAsk !== null || run.gateTick < hand.inputFrom) {
      owner = undefined;
      return page;
    }
    const mode = ui.handMode;
    if (owner !== hand || (mode !== 'pick' && mode !== tool)) {
      owner = hand;
      progress = 0;
      tick = run.gateTick;
      tool = mode === 'pick' ? undefined : mode;
    }
    if (!tool) return page;
    const elapsed = Math.max(0, run.gateTick - tick);
    tick = run.gateTick;
    progress = Math.min(liftTicks, Math.max(0, progress + (mode === tool ? elapsed : -elapsed)));
    if (!progress) {
      if (mode === 'pick') tool = undefined;
      return page;
    }
    const t = progress / liftTicks;
    return liftGlyph(page, tool, t * t * (3 - 2 * t));
  };
}

export function pressedHandFrame(core: Core, page: Composed, id: string,
  target: Composed['controls'][number] | undefined): Composed {
  if (!target || !target.enabled || target.unseen || target.id !== id || !id.startsWith('card:')
      || core.layout().family !== 'computer' || core.window().touch) return page;
  const screen = core.screen(), ui = core.ui(), run = core.state()?.run, hand = run?.overlay;
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || !run || hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1 || run.gateTick < hand.inputFrom
      || ui.handMode !== 'pick' || ui.handMoment?.name !== 'rest' || ui.controllerLost || ui.handDetail) return page;

  // Do not infer item ordering from card numbers. A missing or ambiguous
  // frame, or one with a treatment of its own, stays exactly as drawn.
  const box = target.drawn;
  let at = -1;
  for (const [i, item] of page.items.entries()) {
    if (item.kind !== 'rect' || item.alpha <= 0 || !item.piece?.part.startsWith('card.frame.')) continue;
    const r = item.rect;
    if (r.x !== box.x || r.y !== box.y || r.width !== box.width || r.height !== box.height) continue;
    if (at !== -1 || item.piece.state !== undefined) return page;
    at = i;
  }
  const rim = page.items[at];
  if (rim?.kind !== 'rect' || !rim.piece) return page;
  const items = page.items.slice();
  items[at] = { ...rim, piece: { ...rim.piece, state: PRESSED } };
  return { ...page, items };
}
