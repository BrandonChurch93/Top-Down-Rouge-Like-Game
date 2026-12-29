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

// The fitted tablet hand can give way to a higher stock row on Reroll.
// Carry its rims, glyphs and labels together during the locked swap only.
function rerollTray(page: Composed, from: Composed['controls'][number]['drawn'], phase: number): Composed {
  const to = page.controls.find(c => c.id === 'run.card.tool_reroll')?.drawn;
  if (!to || from.x !== to.x || from.width !== to.width || from.height !== to.height || from.y <= to.y) return page;
  const by = (from.y - to.y) * (1 - phase * phase * (3 - 2 * phase));
  const badges = page.items.filter(i => i.kind === 'rect' && i.piece?.part.startsWith('badge.count') && i.rect.y === to.y);
  const items = page.items.map(item => {
    const r = item.rect;
    if (r.y < to.y || r.y + r.height > to.y + to.height) return item;
    if (item.kind === 'text' ? !badges.some(b => r.x + r.width / 2 >= b.rect.x && r.x + r.width / 2 <= b.rect.x + b.rect.width)
        : !/^(button\.round\.|icon\.tool\.|badge\.count)/.test(item.piece?.part ?? '')) return item;
    return { ...item, rect: { ...r, y: r.y + by } };
  });
  return { ...page, items };
}

// Only move the paint. Controls, captions and cached deal geometry
// stay put, even when the player cancels halfway through the lift.
export function toolLift() {
  let owner: object | undefined, tick = 0;
  let tray: { run: object; handNo: number; box: Composed['controls'][number]['drawn'] } | undefined;
  const progress = { hold: 0, banish: 0 };
  let previous: string | undefined;
  const liftTicks = 8;
  function pose(page: Composed, tool: 'hold' | 'banish', remaining: number): Composed {
    if (remaining <= 0) return page;
    const t = remaining / liftTicks;
    return liftGlyph(page, tool, t * t * (3 - 2 * t));
  }
  return (core: Core, page: Composed | null): Composed | null => {
    const run = core.state()?.run, hand = run?.overlay, ui = core.ui();
    const moment = ui.handMoment;
    if (moment?.name === 'swap' || moment?.name === 'choice') {
      if (!page || ui.controllerLost || core.options().reduceMotion || (moment.by !== 'reroll' && moment.by !== 'skip')) {
        owner = undefined;
        tray = undefined;
        return page;
      }
      if (moment.by === 'reroll' && moment.parts.swap !== null && hand?.kind === 'hand'
          && tray && tray.run === run && tray.handNo === hand.handNo) {
        page = rerollTray(page, tray.box, moment.parts.swap);
      }
      // The gate clock can stand still during the swap or exit. Continue
      // the outgoing tools' return from the last rest frame on the show clock.
      if (owner) {
        const elapsed = (moment.step ?? 0) + 1;
        page = pose(page, 'hold', progress.hold - elapsed);
        page = pose(page, 'banish', progress.banish - elapsed);
        if (elapsed >= Math.max(progress.hold, progress.banish)) owner = undefined;
      }
      // A chained Skip swaps; a closing Skip loses its tools before the
      // choice ends. Complete the rebound within the visible portion.
      const phase = moment.parts.swap ?? (1 - moment.parts.tools);
      if (phase <= 0 || phase >= 1) return page;
      const press = phase < 1 / 3;
      const t = press ? phase * 3 : (phase * 3 - 1) / 2;
      return liftGlyph(page, moment.by, (press ? -0.6 : 1) * Math.sin(Math.PI * t));
    }
    tray = undefined;
    if (!page || !run || hand?.kind !== 'hand' || ui.handMoment?.name !== 'rest' || core.options().reduceMotion
        || ui.controllerLost || hand.banishAsk !== null || run.gateTick < hand.inputFrom) {
      owner = undefined;
      return page;
    }
    const mode = ui.handMode;
    if (mode === 'pick' && core.layout().family === 'ipad' && ui.lesson?.device === 'touch') {
      const box = page.controls.find(c => c.id === 'run.card.tool_reroll' && c.enabled)?.drawn;
      if (box) tray = { run, handNo: hand.handNo, box };
    }
    if (owner !== hand) {
      owner = hand;
      progress.hold = progress.banish = 0;
      previous = undefined;
      tick = run.gateTick;
    }
    const elapsed = Math.max(0, run.gateTick - tick);
    tick = run.gateTick;
    // A new selection can start while the other glyph is still settling.
    // Give each its own return, starting a fresh lift at the resting pose.
    let painted = page;
    for (const tool of ['hold', 'banish'] as const) {
      if (!progress[tool] && (mode !== tool || previous !== tool)) continue;
      const step = mode === tool ? elapsed : -elapsed;
      progress[tool] = Math.min(liftTicks, Math.max(0, progress[tool] + step));
      painted = pose(painted, tool, progress[tool]);
    }
    previous = mode;
    return painted;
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
