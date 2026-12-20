// 037:7,11–14; 057:5,7. Only the generated sideways row, after the HUD,
// lessons, cards and tools have been laid. Returns the frame, not a layer to
// add to it: this replaces the call to handParts (and any final rest strip).
import type { State } from '../../../sim/contract/types';
import { HAND_DEPTHS } from '../../hand-moment';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../layouts';
import { wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { handHeading, handParts, handRestStrip, handWordsDrop } from '../hand-parts';

type Frame =
  | { ok: true; elements: LayoutElement[] }
  | { ok: false; reason: 'closed' | 'layout' | 'figures' | 'widths' }
  | { ok: false; reason: 'space'; need: number; room: number };

const half = 1 / 2;
const tenth = (width: number) => Math.ceil(width * 10) / 10;
const count = (n: number) => Number.isSafeInteger(n) && n > 0;
const validBox = (box?: number[]): box is number[] =>
  box?.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0;

function single(elements: LayoutElement[], name: string) {
  const found = elements.filter(el => el.name === name);
  return found.length === 1 ? found[0] : undefined;
}

function atLight(el: LayoutElement, light: number): LayoutElement {
  if (light === 0) return { ...el, hidden: true };
  return light === 1 ? el : { ...el, opacity: (el.opacity ?? 1) * light };
}

const mark = (depth: string, box?: number[]): LayoutElement =>
  box ? { name: depth, depth, box, pin: 'top' } : { name: depth, depth };

/**
 * Use the carried route if the generated form cannot be laid; never draw a
 * sample counter or shrink the type to make an unbounded figure fit. The
 * measure requires widths() as for the other words of the hand. Neither the
 * successful frame nor an exception changes the given elements, file or facts.
 */
export function bindGeneratedTitle(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts, steady = false,
): Frame {
  const overlay = state.run.overlay;
  if (overlay?.kind !== 'hand') return { ok: false, reason: 'closed' };
  if (file.shape !== 'sideways_phone' || file.screen_id !== 'level_up') return { ok: false, reason: 'layout' };

  const plate = single(elements, 'head plate');
  const word = single(elements, 'head word');
  const pill = single(elements, 'head pill');
  const heading = handHeading(elements);
  if (!plate || !word || !pill || heading.length !== 1 || heading[0] !== word ||
      [plate, word, pill].some(el => el.pin !== 'top' || el.hidden || el.depth !== undefined) ||
      !validBox(plate.box) || !validBox(word.box) || !validBox(pill.box) ||
      word.text !== undefined || pill.part !== 'pill.dark') return { ok: false, reason: 'layout' };

  // The generator reserves the pick steps for the prompt, not a counter.
  const pick = /, hand_pick_(hold|banish)$/.test(file.screen);
  const [level, counter] = pill.children ?? [];
  if (pill.children?.length !== (pick ? 1 : 2) || level?.text_key !== 'run.hud.level' ||
      !validBox(level.box) || level.text !== undefined || level.hidden ||
      (!pick && (counter?.text_key !== 'run.card.queue' || !validBox(counter.box) || counter.text !== undefined))) {
    return { ok: false, reason: 'layout' };
  }

  // Same growing chain as bindHand. The facts follow the hand the rules
  // hold, even through a swap; a final "3 of 3" is still in its chain.
  const from = ui.handChain?.from ?? 1;
  const to = Math.max(ui.handChain?.to ?? 0, from + state.xp.handQueue.length);
  const frame = ui.handMoment;
  const roll = frame?.parts.roll ?? 1;
  const current = state.xp.level;
  if (![from, to, current].every(count) || !(roll >= 0 && roll <= 1)) return { ok: false, reason: 'figures' };

  // PICK: one word rolls upward within its own leading. Change figures at
  // halfway, never draw two levels in the pill. Reserve the final width even
  // at a digit crossing so the pill, its centre and its counter stay still.
  // 057: the HUD figure is separate; nothing here rebinds run.hud.level there.
  const before = Math.max(1, overlay.level - 1);
  const old = roll < half;
  const run_level = old ? before : current;
  const offset = (old ? -roll : 1 - roll) * (level.box[3] - sizeAt(level, file));
  const pad = level.box[0];
  const label = { ...level, vars: { run_level } };
  const finalWidth = wordWidth({ ...level, vars: { run_level: current } }, file);
  const shownWidth = wordWidth(label, file);
  if (finalWidth === null || shownWidth === null) return { ok: false, reason: 'widths' };
  const width = tenth(Math.max(shownWidth, finalWidth));
  const children: LayoutElement[] = [{ ...label, box: [pad, level.box[1] + offset, width, level.box[3]] }];
  let need = pad + width + pad;
  if (counter && to > 1) {
    const queue = { ...counter, hidden: false, vars: { from, to } };
    const measure = wordWidth(queue, file);
    if (measure === null) return { ok: false, reason: 'widths' };
    const wide = tenth(measure);
    children.push({ ...queue, box: [need, counter.box![1], wide, counter.box![3]] });
    need += wide + pad;
  }

  const middle = word.box[0] + word.box[2] * half;
  const slots = file.elements.filter(el => /^(weapon|relic) slot \d+$/.test(el.name));
  if (!slots.length || slots.some(el => !validBox(el.box))) return { ok: false, reason: 'layout' };
  const right = Math.max(...slots.map(el => el.box![0] + el.box![2]));
  const room = (middle - right - inputs.rule.rows_clear_pt) / half;
  if (need > room) return { ok: false, reason: 'space', need, room };

  // In the generated form 'top' places BOTH the heading and the clock.
  // Temporarily omit it on fresh copies of the three heading pieces only.
  // The stock strip sees the real clock and boss, the stock drop sees the
  // real heading. remade preserves root order; a flight is appended only.
  const light = frame == null ? 1 : frame.stage.words?.light ?? 0;
  const work = elements.slice();
  const title = work.indexOf(word);
  work[work.indexOf(plate)] = atLight({ ...plate, pin: undefined }, light);
  work[title] = { ...word, pin: undefined, depth: HAND_DEPTHS.words };
  work[work.indexOf(pill)] = atLight({
    ...pill, pin: undefined, children, box: [middle - need * half, pill.box[1], need, pill.box[3]],
  }, light);

  const rest = word.box;
  const drop = handWordsDrop(elements, word);
  const laid = frame == null ? handRestStrip(work) : handParts(work, frame.parts, steady, frame);
  const result = laid.slice();
  for (const part of [plate, word, pill]) {
    const i = elements.indexOf(part);
    result[i] = { ...laid[i], pin: part.pin };
  }
  // Same word depths as layPaint, but rest and strike are pinned like the
  // generated word. Add marks AFTER the strip so it never hides an anchor.
  result.splice(title, 1,
    mark(HAND_DEPTHS.rest, [...rest]),
    mark(HAND_DEPTHS.strike, rest.map((v, i) => i === 1 ? v - drop : v)),
    mark(HAND_DEPTHS.behindWords), result[title], mark(HAND_DEPTHS.overWords));
  return { ok: true, elements: result };
}
