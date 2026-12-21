// 037:15, 038, 057. A hand's words belong to the frame that actually showed
// them. No file lookup, second binder, account, clock, shared cache or render.
import type { HandCard, State } from '../../../sim/contract/types';
import type { Composed, Item } from '../../compose';
import { runScreen } from '../../flow';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import type { WindowLayout } from '../../window-rule';
import { words } from '../../words';
import { firstHandLesson, HAND_SCREEN } from '../first-hand-lesson';
import { platesOf } from '../teach_captions';
import type { LessonPlate } from '../teach_captions';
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

function current(a: CreditStamp, file: LayoutFile, state: State, ui: RunUiFacts, family: LayoutFile['shape']): boolean {
  const h = state.run.overlay;
  if (h?.kind !== 'hand' || state.run.end !== null || state.run.pause !== null || state.run.frozen
      || h.banishAsk !== null || ui.controllerLost || ui.handMode !== 'pick' || !ui.lesson) return false;
  const screen = runScreen(state, ui);
  const frame = ui.handMoment;
  if (frame?.before != null && !laysNew(frame.parts)) return false;
  if (frame?.name === 'choice' || (frame?.name === 'swap' && !laysNew(frame.parts))) return false;
  return file === a.source && file.screen_id === HAND_SCREEN && file.shape === family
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

// Painter.lay visits items in order. Test only ink above the word, never
// its backing shade. For pictures use their bounds, not a guess at the art.
function covered(page: Composed, word: Item, from: number): boolean {
  const a = word.rect;
  for (let i = page.items.indexOf(word, from) + 1; i < page.items.length; i++) {
    const other = page.items[i]!;
    if (!(other.alpha > 0)) continue;
    if (other.kind === 'text') {
      if (!(other.color.alpha > 0 && other.sizePx > 0 && other.text.trim()) && !other.icon) continue;
    } else if (!other.piece && !other.art && !other.glow && !other.wash &&
        !((other.fill?.alpha ?? 0) > 0 || (other.stroke?.alpha ?? 0) > 0)) continue;
    const b = other.rect, clip = other.clip ?? b;
    const left = Math.max(a.x, b.x, clip.x), top = Math.max(a.y, b.y, clip.y);
    const right = Math.min(a.x + a.width, b.x + b.width, clip.x + clip.width);
    const bottom = Math.min(a.y + a.height, b.y + b.height, clip.y + clip.height);
    // The two adjacent words of a joint plate scale their common edge
    // independently. Rounding at that edge is not a painted overlap.
    if (right - left > Number.EPSILON * right && bottom - top > Number.EPSILON * bottom) return true;
  }
  return false;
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
  const evidence = track(refs, file, state, ui, stamp, lay, null);
  function seal(on: readonly LayoutElement[], page: Composed) {
    const prove = evidence.seal(on, page);
    return function submitted(receipt: CreditSubmission): string[] {
      if (!receipt.current || receipt.normal !== true || receipt.persistent !== true
          || receipt.visible !== true || receipt.stale !== false || receipt.pause !== false
          || receipt.controllerLost !== false || receipt.fade !== false) return [];
      return prove(receipt.current, receipt.submitted);
    };
  }
  return { refs, seal };
}

// The carried binder already appended its own cloned plates after handParts.
// Take only their direct, due words, never another label or a generated lane.
export function carriedCredit(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
  stamp: CreditStamp, lay: WindowLayout,
) {
  const due = firstHandLesson(state, ui);
  if (!due || 'lessonLane' in file || elements === file.elements) return null;
  const plates = platesOf(elements).filter(({ plate }) => elements.includes(plate) && !plate.hidden);
  const refs = plates.flatMap(({ lines }) => lines.filter(line => due.keys.includes(line.text_key!)));
  if (!refs.length) return null;
  return track(refs, file, state, ui, stamp, lay, plates);
}

// 044: only these two shares run in circles while the hand stands still.
// This is not a credit epoch. It can only carry a pointer to a NEW binding.
function restingPointer(ui: RunUiFacts, cards: readonly HandCard[]) {
  const m = ui.handMoment;
  if (m?.name !== 'rest' || m.before !== null || m.by !== null || m.chosen !== null
      || m.step !== null || m.steps !== null) return null;
  const p = m.parts, title = m.stage.words;
  if (!title || title.light !== 1 || title.fall !== 1 || !Number.isFinite(title.scale) || title.scale <= 0
      || m.stage.centre !== 0 || !Number.isFinite(p.field) || p.field < 0 || p.field > 1
      || p.ring !== null || p.xpPulse !== null || p.sparks !== null || p.roll !== 1 || p.tools !== 1
      || p.flight !== null || p.slotLit !== false || p.swap !== null || p.cards.length !== cards.length
      || !cards.every((_, i) => {
        const c = p.cards[i];
        return c?.light === 1 && c.rise === 1 && c.pulse === null && c.fall === 0;
      })) return null;
  const phase = (v: unknown) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1;
  if (p.rays === 'turning' ? !phase(p.raysTurn) || !phase(p.pipBreath)
      : p.rays !== 'still' || p.raysTurn !== null || p.pipBreath !== null) return null;
  return JSON.stringify([cards, ui.lessonsSeen, { ...m, parts: { ...p, raysTurn: null, pipBreath: null } }]);
}

function track(
  refs: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
  stamp: CreditStamp, lay: WindowLayout, plates: LessonPlate[] | null,
) {
  const captured = Object.freeze({ ...stamp, cards: Object.freeze([...stamp.cards]),
    before: stamp.before === null ? null : Object.freeze([...stamp.before]) });
  const { widthPx, heightPx } = lay;
  const epoch = JSON.stringify([captured.cards, ui.lessonsSeen, ui.handMoment ?? null]);
  const family = plates === null ? 'sideways_phone' : lay.family;
  const fresh = () => current(captured, file, state, ui, family) && lay.family === family
    && lay.widthPx === widthPx && lay.heightPx === heightPx
    && epoch === JSON.stringify([captured.cards, ui.lessonsSeen, ui.handMoment ?? null]);
  const valid = fresh() && matches(captured, captured) && refs.length > 0
    && new Set(refs.map(ref => ref.text_key)).size === refs.length
    && refs.every(ref => !!ref.text_key && ref.depth === undefined && ref.text === undefined);
  const candidates = valid ? refs.map((ref, i) => {
    const key = ref.text_key!;
    const depth = (plates === null ? prefix : 'carried hand lesson/') + i + '/' + key;
    ref.depth = depth;
    return { ref, depth, key, text: words(key), plate: plates?.find(p => p.lines.includes(ref)) };
  }) : [];

  function seal(on: readonly LayoutElement[], page: Composed) {
    // A copied depth alone proves nothing. Demand its exact source word once
    // and exactly one matching range, with a unique, visible text item in it.
    function itemFor(c: typeof candidates[number]): Item | null {
      const { ref, key, depth, text, plate } = c;
      const list = plate ? plate.plate.children ?? [] : on;
      if (plate && (plate.plate.hidden || !((plate.plate.opacity ?? 1) > 0)
          || on.filter(el => el === plate.plate).length !== 1)) return null;
      if (!text || ref.hidden || !((ref.opacity ?? 1) > 0) || ref.text_key !== key
          || ref.text !== undefined || ref.depth !== depth || !list.includes(ref)
          || list.filter(el => el.depth === depth).length !== 1) return null;
      const ranges = page.depths?.filter(d => d.name === depth);
      if (ranges?.length !== 1) return null;
      const { from, to } = ranges[0]!;
      if (!(from >= 0 && to > from && to <= page.items.length && Number.isInteger(from) && Number.isInteger(to))) return null;
      const items = page.items.slice(from, to).filter(item => item.kind === 'text');
      const item = items[0];
      if (items.length !== 1 || item?.kind !== 'text' || !visible(item, widthPx, heightPx)) return null;
      if ((plate ? item.text.replace(/\s+/g, ' ').trim() : item.text) !== text) return null;
      if (!plate && covered(page, item, from)) return null;
      // The carried detail and any banner are laid last. A later piece over
      // the word disqualifies it, even if the text item itself is still lit.
      if (plate && page.items.slice(to).some(other => {
        const a = item.rect, b = other.rect;
        return other.alpha > 0 && a.x < b.x + b.width && b.x < a.x + a.width
          && a.y < b.y + b.height && b.y < a.y + a.height;
      })) return null;
      return item;
    }
    const sealed = fresh() ? candidates.map(c => ({ c, item: itemFor(c) })) : [];
    return function prove(now: CreditStamp, submitted: Composed | null): string[] {
      if (submitted !== page || !matches(captured, now) || !fresh()) return [];
      const shown = sealed.filter(({ c, item }) => item !== null && itemFor(c) === item);
      return shown.filter(({ c }) => !c.plate || sealed.every(s => s.c.plate !== c.plate || shown.includes(s)))
        .map(({ c }) => c.key);
    };
  }
  const resting = valid && plates && family === 'ipad' ? restingPointer(ui, captured.cards) : null;
  const pointer = (now: CreditStamp) => resting !== null && matches(captured, now)
    && current(captured, file, state, ui, family) && lay.family === family
    && lay.widthPx === widthPx && lay.heightPx === heightPx && resting === restingPointer(ui, captured.cards);
  return { fits: (now: CreditStamp) => matches(captured, now) && fresh(), seal, pointer };
}
