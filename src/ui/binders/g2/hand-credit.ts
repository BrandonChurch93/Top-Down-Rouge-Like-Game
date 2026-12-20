// 037:15, 038, 057. A hand's words belong to the frame that actually showed
// them. No file lookup, second binder, account, clock, shared cache or render.
import type { HandCard, State } from '../../../sim/contract/types';
import type { Composed, Item } from '../../compose';
import { runScreen } from '../../flow';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import type { WindowLayout } from '../../window-rule';
import { words } from '../../words';
import { HAND_SCREEN } from '../first-hand-lesson';
import { laysNew } from '../hand-parts';
import { bindGeneratedLesson } from './hand-lesson';

// Supplied by the owner of the real frame. Epochs are stable object identities,
// replaced on run change and on window reconfiguration (even a rotation back).
export interface CreditStamp {
  ride: object | null;
  window: object | null;
  screen: string | null;
  moment: string | null;
  source: LayoutFile;
  scale: number;
  handNo: number;
  op: number;
  cards: readonly HandCard[];
  swap: number | null;
  frame: string | null;
  step: number | null;
  steps: number | null;
  before: readonly HandCard[] | null;
  by: string | null;
  chosen: number | null;
}
export interface CreditSubmission {
  current: CreditStamp | null;
  submitted: Composed | null;
  normal: boolean;
  persistent: boolean;
  visible: boolean;
  stale: boolean;
  pause: boolean;
  controllerLost: boolean;
  fade: boolean;
}

const realEpoch = (x: object | null) => x !== null && typeof x === 'object';
const sameCards = (a: readonly HandCard[], b: readonly HandCard[]) =>
  a.length === b.length && a.every((card, i) => card === b[i]);
const sameBefore = (a: CreditStamp['before'], b: CreditStamp['before']) =>
  a === null || b === null ? a === b : sameCards(a, b);

function matches(a: CreditStamp, b: CreditStamp): boolean {
  return realEpoch(a.ride) && realEpoch(a.window) && a.ride === b.ride && a.window === b.window
    && a.screen === HAND_SCREEN && a.screen === b.screen && !!a.moment && a.moment === b.moment
    && a.source === b.source && a.scale === b.scale && a.handNo === b.handNo && a.op === b.op
    && a.swap === b.swap && a.frame === b.frame && a.step === b.step && a.steps === b.steps
    && a.by === b.by && a.chosen === b.chosen && sameBefore(a.before, b.before) && sameCards(a.cards, b.cards);
}

function current(a: CreditStamp, file: LayoutFile, state: State, ui: RunUiFacts): boolean {
  const h = state.run.overlay;
  if (h?.kind !== 'hand' || state.run.end !== null || state.run.pause !== null || state.run.frozen
      || h.banishAsk !== null || ui.controllerLost || ui.handMode !== 'pick' || !ui.lesson) return false;
  const screen = runScreen(state, ui);
  const frame = ui.handMoment;
  if (frame?.before != null && !laysNew(frame.parts)) return false;
  if (frame?.name === 'choice' || (frame?.name === 'swap' && !laysNew(frame.parts))) return false;
  return file === a.source && file.screen_id === HAND_SCREEN && file.shape === 'sideways_phone'
    && a.scale === file.text_scale && screen.id === HAND_SCREEN && screen.moment === a.moment
    && a.screen === screen.id && a.op === h.op && a.handNo === h.handNo && sameCards(a.cards, h.cards)
    && a.frame === (frame?.name ?? null) && a.step === (frame?.step ?? null) && a.steps === (frame?.steps ?? null)
    && a.by === (frame?.by ?? null) && a.chosen === (frame?.chosen ?? null)
    && sameBefore(a.before, frame?.before ?? null) && a.swap === (frame?.parts.swap ?? null);
}

const prefix = 'generated hand lesson/';
function visible(item: Item, width: number, height: number): boolean {
  if (item.kind !== 'text' || !(item.alpha > 0 && item.color.alpha > 0 && item.sizePx > 0)
      || !Number.isFinite(item.alpha * item.color.alpha * item.sizePx)) return false;
  const { x, y, width: w, height: h } = item.rect;
  const clip = item.clip;
  return w > 0 && h > 0 && x >= 0 && y >= 0 && x + w <= width && y + h <= height
    && (!clip || (x >= clip.x && y >= clip.y && x + w <= clip.x + clip.width && y + h <= clip.y + clip.height));
}

/**
 * On the fresh mutable sample, before card binding or handParts. The supplier is
 * exclusively bindGeneratedLesson. Never infer a key from a label elsewhere.
 * Seal the final elements and their exact composed picture together, after all
 * moves. Only consume the receipt after that picture's normal visible submit.
 */
export function bindGeneratedCredit(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
  stamp: CreditStamp, lay: WindowLayout,
) {
  const refs = bindGeneratedLesson(elements, file, state, ui);
  const captured = Object.freeze({ ...stamp, cards: Object.freeze([...stamp.cards]),
    before: stamp.before === null ? null : Object.freeze([...stamp.before]) });
  const { widthPx, heightPx } = lay;
  const epoch = JSON.stringify([captured.cards, ui.lessonsSeen, ui.handMoment ?? null]);
  const fresh = () => current(captured, file, state, ui) && lay.family === 'sideways_phone'
    && lay.widthPx === widthPx && lay.heightPx === heightPx
    && epoch === JSON.stringify([captured.cards, ui.lessonsSeen, ui.handMoment ?? null]);
  const valid = fresh() && matches(captured, captured) && refs.length > 0
    && new Set(refs.map(ref => ref.text_key)).size === refs.length
    && refs.every(ref => !!ref.text_key && ref.depth === undefined && ref.text === undefined);
  const candidates = valid ? refs.map((ref, i) => {
    const key = ref.text_key!;
    const depth = prefix + i + '/' + key;
    ref.depth = depth;
    return { ref, depth, key, text: words(key) };
  }) : [];

  function seal(on: readonly LayoutElement[], page: Composed) {
    // A copied depth alone proves nothing. Demand its exact source word once
    // and exactly one matching range, with a unique, visible text item in it.
    function itemFor(c: typeof candidates[number]): Item | null {
      const { ref, key, depth, text } = c;
      if (!text || ref.hidden || !((ref.opacity ?? 1) > 0) || ref.text_key !== key
          || ref.text !== undefined || ref.depth !== depth || !on.includes(ref)
          || on.filter(el => el.depth === depth).length !== 1) return null;
      const ranges = page.depths?.filter(d => d.name === depth);
      if (ranges?.length !== 1) return null;
      const { from, to } = ranges[0]!;
      if (!(from >= 0 && to > from && to <= page.items.length && Number.isInteger(from) && Number.isInteger(to))) return null;
      const items = page.items.slice(from, to).filter(item => item.kind === 'text');
      const item = items[0];
      if (items.length !== 1 || item?.kind !== 'text' || item.text !== text || !visible(item, widthPx, heightPx)) return null;
      return item;
    }
    const sealed = fresh() ? candidates.map(c => ({ c, item: itemFor(c) })) : [];
    return function submitted(receipt: CreditSubmission): string[] {
      const now = receipt.current;
      if (!now || receipt.submitted !== page || receipt.normal !== true || receipt.persistent !== true
          || receipt.visible !== true || receipt.stale !== false || receipt.pause !== false
          || receipt.controllerLost !== false || receipt.fade !== false || !matches(captured, now) || !fresh()) return [];
      return sealed.flatMap(({ c, item }) => item !== null && itemFor(c) === item ? [c.key] : []);
    };
  }
  return { refs, seal };
}
