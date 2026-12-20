// 037:15, 038, 057. Trial on the generated standard hand only. No page
// selection: null means no proof, NOT permission to drop a due instruction.
import styles from '../../../data/ui/styles.json';
import type { State } from '../../../sim/contract/types';
import ink from '../../face-ink.json';
import { HAND_STANDARD } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement as Element, LayoutFile } from '../../layouts';
import { wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { designBox, layoutWindow, pinnedRect, referenceInsets, referenceSize, textScales } from '../../window-rule';
import type { Pin, WindowLayout } from '../../window-rule';
import { firstHandLesson } from '../first-hand-lesson';
import { CARD_TOOLS, FIRST_CARD } from '../teach_captions';
import { bindGeneratedCredit, type CreditStamp } from './hand-credit';
import { bindGeneratedHud } from './hand-hud';
import { bindQuotedTools, type HandToolInput } from './hand-quote';
import { bindGeneratedTitle } from './hand-title';

type Box = [number, number, number, number];
type Lane = {
  children: Record<string, number[]>[];
  variants: { shade: number[]; lines: { text_key: string; box: number[] }[] }[];
};
const valid = (b?: number[]): b is Box =>
  Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && b[2] > 0 && b[3] > 0;
const foot = (b: Box) => b[1] + b[3];
const right = (b: Box) => b[0] + b[2];
const one = (es: Element[], name: string) => {
  const all = es.filter(e => e.name === name);
  return all.length === 1 ? all[0] : undefined;
};

// Only widen the reference window. Centre, top and bottom then still share
// one vertical coordinate system, even when the safe sides move apart.
function supported(lay: WindowLayout) {
  const family = 'sideways_phone';
  const ref = referenceSize(family);
  if (lay.family !== family || !Number.isSafeInteger(lay.widthPx) || lay.widthPx < ref.width * ref.pxPerPt) return false;
  const expected = layoutWindow({ name: null, width: lay.widthPx, height: ref.height * ref.pxPerPt,
    deviceScale: ref.pxPerPt, touch: true, insets: referenceInsets(family) });
  return expected.family === family && lay.heightPx === expected.heightPx && lay.scale === expected.scale
    && lay.pxPerUnit === expected.pxPerUnit && JSON.stringify([lay.safe, lay.block, lay.insetsPx])
      === JSON.stringify([expected.safe, expected.block, expected.insetsPx]);
}

/** On a fresh deep copy of the original JSON host, before any other binder.
 * Supply the current state and layout themselves as the two stamp epochs.
 * Use the usual quote, HUD and title next; seal only the final composition
 * and submit only its actual visible receipt, exactly as for hand-credit. */
export function bindHandSpan(elements: Element[], file: LayoutFile | null, state: State, ui: RunUiFacts,
  stamp: CreditStamp, lay: WindowLayout, input: HandToolInput | null) {
  const hand = state.run.overlay;
  if (!file || file.shape !== 'sideways_phone' || file.screen_id !== HAND_STANDARD.id
      || stamp.moment !== HAND_STANDARD.moment || file.screen !== 'Level-up cards, ' + stamp.moment
      || file.text_scale !== textScales().at(-1) || !('lessonLane' in file)
      || input?.lastDevice !== 'pointer' || input.fingerLast !== true || ui.lesson?.device !== 'touch'
      || ui.handMoment != null || ui.handFocus != null || ui.handDetail != null || ui.handMode !== 'pick'
      || hand?.kind !== 'hand' || state.run.gateTick < hand.inputFrom || stamp.ride !== state
      || stamp.window !== lay || stamp.source !== file || !supported(lay)
      || elements === file.elements || JSON.stringify(elements) !== JSON.stringify(file.elements)) return null;
  const lane = file.lessonLane as Lane | undefined;
  const keys = [FIRST_CARD, CARD_TOOLS];
  if (!Array.isArray(lane?.children) || !lane.children.every(change => change && typeof change === 'object')
      || !Array.isArray(lane.variants) || lane.variants.length !== keys.length
      || !keys.every((key, i) => {
        const v = lane.variants[i];
        return valid(v?.shade) && Array.isArray(v.lines) && v.lines.length === 1
          && v.lines[0]?.text_key === key && valid(v.lines[0].box);
      })) return null;
  const due = firstHandLesson(state, ui);
  const weight = String(styles.styles.small_bold.weight);
  const face = ink.weights[weight as keyof typeof ink.weights];
  if (!due || !face) return null;

  // Apply the child-indexed deltas once, on an untouched private host. Keep
  // only the actual credited word and its shade, never the moved targets.
  const draft = structuredClone(file.elements);
  const credit = bindGeneratedCredit(draft, file, state, ui, stamp, lay);
  const ref = credit.refs[0], shade = one(draft, 'hint shade');
  const hint = one(elements, 'hint'), old = one(elements, 'hint shade');
  const head = one(elements, 'head pill');
  if (credit.refs.length !== 1 || !ref?.depth || ref.text_key !== due.keys[0] || ref.pin !== 'centre'
      || shade?.pin !== 'centre' || !hint || !old || !valid(head?.box) || !valid(shade.box) || !valid(ref.box)
      || ref.style !== 'small_bold'
      || ref.box[3] !== sizeAt(ref, file) || ref.box[0] < shade.box[0] || right(ref.box) > right(shade.box)
      || ref.box[1] < shade.box[1] || foot(ref.box) > foot(shade.box)) return null;
  const width = wordWidth(ref, file);
  if (!(width !== null && width > 0 && width <= ref.box[2])) return null;

  // Measure the same tool tops (including count and Skip XP) and final
  // heading the caller will see, not the bare buttons or a sample level.
  const preview = structuredClone(elements);
  if (bindQuotedTools(preview, file, state, ui, input).status !== 'bound') return null;
  bindGeneratedHud(preview, file, state, ui);
  const title = bindGeneratedTitle(preview, file, state, ui);
  if (!title.ok) return null;
  const pill = one(title.elements, 'head pill');
  if (!valid(pill?.box)) return null;
  let top = Infinity, base = -Infinity, tools = Infinity;
  for (const e of title.elements) {
    if (e.kind === 'tool') {
      if (!valid(e.box)) return null;
      tools = Math.min(tools, e.box[1]);
    }
    if (e.role !== 'row' || !e.name.startsWith('card ')) continue;
    if (!valid(e.box) || !e.children?.length) return null;
    base = Math.max(base, foot(e.box));
    top = Math.min(top, e.box[1]);
    for (const child of e.children) {
      if (!valid(child.box)) return null;
      top = Math.min(top, e.box[1] + child.box[1]);
    }
  }
  const gap = tools - base;
  if (!Number.isFinite(gap) || gap <= 0) return null;
  const design = designBox(lay.family);
  const start = Math.max(right(head.box), right(pill.box)) + inputs.rule.rows_clear_pt;
  const end = design.x + design.width / 2 + lay.safe.width / (2 * lay.pxPerUnit);
  if (end - start < shade.box[2]) return null;
  // PICK: centre the intact plate in the free right bay. Balance the
  // capital line against the whole tool gap without moving any card.
  const dx = start + (end - start - shade.box[2]) / 2 - shade.box[0];
  const dy = foot(pill.box) + gap - ref.box[1] - ref.box[3] * (1 - face.caps) / 2;
  const move = ([x, y, w, h]: Box): Box => [x + dx, y + dy, w, h];
  const box = move(shade.box);
  if (top - foot(box) < inputs.lesson.tight_clear_pt) return null;
  const rect = ([x, y, width, height]: Box, pin: Pin) => pinnedRect(lay, { x, y, width, height }, pin);
  const r = rect(box, 'centre'), safe = lay.safe;
  if (r.x < safe.x || r.y < safe.y || r.x + r.width > safe.x + safe.width
      || r.y + r.height > safe.y + safe.height) return null;
  for (const e of title.elements) {
    if (e.hidden || !(e.pin?.startsWith('top') || e.pin === 'span_top')) continue;
    if (!valid(e.box)) return null;
    const q = rect(e.box, e.pin as Pin);
    if (q.x < r.x + r.width && q.x + q.width > r.x && q.y < r.y + r.height && q.y + q.height > r.y) return null;
  }
  shade.box = box;
  ref.box = move(ref.box);
  elements[elements.indexOf(old)] = shade;
  elements[elements.indexOf(hint)] = ref;
  return credit;
}
