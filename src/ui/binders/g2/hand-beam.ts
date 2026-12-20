// 037, 038, 057. A press-local join for the generated sideways hand. A
// successful frame proves the outgoing card/tool seam, not overall face fit.
import type { WindowSpec } from '../../../core/window';
import { views } from '../../../data/views';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement } from '../../layouts';
import { layoutWindow, pinnedRect } from '../../window-rule';
import { handCards, laysNew } from '../hand-parts';
import { boundHandDescent } from './hand-descent';
import { bindGeneratedFlight, type FlightFrame } from './hand-flight';
import type { HandToolInput } from './hand-quote';
import { spaceHandTools } from './hand-spacing';

const tool = (e: LayoutElement) => e.kind === 'tool';
const row = (e: LayoutElement) => e.role === 'row' && e.name.startsWith('card ');
const stale = { ok: false, reason: 'before' } as const;

// Snapshot just the carried layout data, never State, account or callbacks.
// Elements are declarative records. Do not compare object insertion order.
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const left = a as Record<string, unknown>, right = b as Record<string, unknown>;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length && keys.every(k => Object.hasOwn(right, k) && same(left[k], right[k]));
}

/**
 * Call on the open rest frame after original-index lesson deltas and face
 * binding, BEFORE pricing tools. Keep this result only for this press.
 * For a choice or the old half of a chain pass depart the freshly lesson-
 * and face-bound outgoing frame with the four returned tool roots in place
 * of the old hosts, and its actual FlightStart. Never re-quote the next hand
 * to price this one. At handover use the incoming binding and ordinary flight.
 */
export function prepareHandBeam(rest: FlightFrame, win: WindowSpec, input: HandToolInput | null) {
  const { file, layout, state, ui, elements } = rest;
  const open = state.run.overlay;
  if (!file || !layout || !win.touch || !same(layoutWindow(win), layout) || open?.kind !== 'hand' ||
      ui.handMoment?.name !== 'rest' || ui.handMode !== 'pick' || state.run.gateTick < open.inputFrom ||
      !Number.isFinite(win.deviceScale) || win.deviceScale <= 0 || !input) return stale;
  const spaced = spaceHandTools(elements, file, state, ui, input, layout);
  if (spaced.status !== 'bound') return { ok: false, reason: spaced.reason } as const;
  const tools = spaced.elements.filter(tool);
  const limit = Math.min(layout.safe.y + layout.safe.height,
    layout.heightPx - layout.insetsPx.bottom - inputs.rule.inset_plus_pt * win.deviceScale);
  const bottom = Math.max(...tools.map(t => {
    const [x, y, width, height] = t.box!;
    const r = pinnedRect(layout, { x, y, width, height }, 'bottom');
    return r.y + r.height + spaced.focus * layout.pxPerUnit;
  }));
  // Horizontal success is NOT consent to move targets, replace a legend,
  // fake a finger or lay a ring under the home bar. A different vertical
  // allocation belongs upstream, including its matching title debit.
  if (!Number.isFinite(bottom) || bottom > limit + Number.EPSILON * layout.heightPx) {
    return { ok: false, reason: 'inset', deficitPx: bottom - limit } as const;
  }
  if (input.lastDevice !== 'pointer' || !input.fingerLast || spaced.focus || spaced.drop) return stale;
  const start = structuredClone({ hand: open, rows: handCards(elements), scale: file.text_scale, seed: state.meta.seed });
  const atPress = structuredClone({ layout, tools, charges: state.charges });
  const flashing = rest.flashing;

  function depart(v: FlightFrame, current: WindowSpec) {
    const hand = v.state.run.overlay, frame = v.ui.handMoment;
    if (!frame || !frame.before || laysNew(frame.parts) || !v.start || !same(v.start, start) ||
        !same(frame.before, start.hand.cards) || v.state.meta.seed !== start.seed ||
        v.file !== file || v.file.text_scale !== start.scale || v.flashing !== flashing ||
        !current.touch || !same(layoutWindow(current), atPress.layout) || !same(v.layout, atPress.layout) ||
        hand?.kind !== 'hand' || hand.banishAsk !== null || v.ui.controllerLost || v.ui.handMode !== 'pick' ||
        v.state.run.pause !== null || v.state.run.end !== null || v.state.run.frozen ||
        (frame.name === 'swap' ? hand.handNo !== start.hand.handNo + 1 : !same(hand, start.hand)) ||
        !same(atPress.charges, v.state.charges) || !same(v.elements.filter(tool), atPress.tools) ||
        !same(handCards(v.elements), start.rows)) return stale;
    const bounded = boundHandDescent({ ...file, elements: v.elements }, start.hand.cards, frame,
      current, 'finger', flashing !== views.hitFlashMostPerS.order[0]);
    if (!bounded.ok) return bounded;
    const flight = bindGeneratedFlight(v);
    if (!flight.ok) return flight;
    // Title adds depth markers, HUD can replace roots and the picture has
    // different pins. Join by card order only, including hidden rows. Never
    // pass a posed tree through handParts twice or copy a second flight.
    const targets = bounded.elements.filter(row);
    const drawn = flight.elements.filter(row);
    if (targets.length !== start.rows.length || drawn.length !== targets.length) return stale;
    const moves = new Map<LayoutElement, number>();
    for (const [i, card] of drawn.entries()) {
      const target = targets[i];
      if (target.name !== card.name || target.hidden !== card.hidden || !target.box || !card.box) return stale;
      if (card.hidden || i === frame.chosen || frame.parts.cards[i].fall === 0) continue;
      if (target.box[1] > card.box[1]) return stale;
      moves.set(card, target.box[1]);
    }
    const result = flight.elements.map(e => {
      const y = moves.get(e);
      if (y === undefined || y === e.box![1]) return e;
      return { ...e, box: e.box!.map((v, j) => j === 1 ? y : v) };
    });
    return { ok: true, elements: result, roomPx: bounded.roomPx } as const;
  }
  return { ok: true, spaced, depart } as const;
}
