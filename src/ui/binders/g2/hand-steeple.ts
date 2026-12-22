// Trial only. A complete, stationary carried phone hand, before composition.
// Not a credit decision or a delta to apply to a second, already bound hand.
import styles from '../../../data/ui/styles.json';
import type { State } from '../../../sim/contract/types';
import { bound } from '../../bound';
import { takesPress } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import type { LayoutElement as E, LayoutFile } from '../../layouts';
import { LINE_HEIGHT, needOf, wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { designBox, textScales } from '../../window-rule';
import type { WindowLayout } from '../../window-rule';
import { firstHandLesson, handRoom } from '../first-hand-lesson';
import { FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';

interface HandFrame {
  state: State | null;
  ui: RunUiFacts;
  lay: WindowLayout;
  file: LayoutFile | null;
  lesson: LayoutFile | null;
  reference: LayoutFile | null;
}

const visible = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
const valid = (e: E) => e.box?.length === 4 && e.box.every(Number.isFinite)
  && e.box[2]! > 0 && e.box[3]! > 0;
const top = (e: E) => e.box![1]!;
const end = (e: E) => top(e) + e.box![3]!;
const row = (e: E) => e.role === 'row';
const tool = (e: E) => e.kind === 'tool';

// Include projecting children (notably tags above the card and the Skip
// payout wider than its rim). The top of a tool is not the top of its icon.
function extent(elements: E[], y = 0) {
  let first = Infinity, last = -Infinity;
  function visit(e: E, base: number): void {
    if (!visible(e)) return;
    if (e.box) {
      first = Math.min(first, base + top(e));
      last = Math.max(last, base + end(e));
      base += top(e);
    }
    for (const child of e.children ?? []) visit(child, base);
  }
  for (const element of elements) visit(element, y);
  return { first, last };
}

function fitsWindow(lay: WindowLayout): boolean {
  const { safe, block, pxPerUnit: k } = lay;
  const design = designBox(lay.family);
  return k > 0 && Number.isFinite(k) && block.width === k * design.width && block.height === k * design.height
    && safe.x <= block.x && safe.y <= block.y && safe.x + safe.width >= block.x + block.width
    && safe.y + safe.height >= block.y + block.height;
}

// Only the bare carried stack has this free interval. Refuse additional
// strips, HUD, help, detail and already laid elements instead of hiding any.
function bare(file: LayoutFile, count: number): boolean {
  const [field, dim, panel, ...stack] = file.elements;
  if (!field?.bleed || dim?.dim !== 'play' || panel?.name !== 'panel' || !panel.children?.length
    || !file.elements.every(e => visible(e) && valid(e) && !e.pin && !e.depth)
    || stack.some(e => !row(e) && !tool(e))) return false;
  const cards = stack.filter(row), tools = stack.filter(tool);
  const design = designBox(file.shape);
  return cards.length === count && cards.length > 0 && cards.every((c, i) =>
    c.name.startsWith('card ') && c.children?.some(e => e.name.startsWith('badge '))
    && c.box![0]! >= design.x && c.box![0]! + c.box![2]! <= design.x + design.width
    && (i === 0 || top(c) > end(cards[i - 1]!)))
    && tools.length === 4 && new Set(tools.map(e => e.name)).size === tools.length
    && tools.some(t => t.children?.some(c => c.text_key === 'run.card.tool_skip_xp'));
}

/** Supply the three fresh carried files for the same frame, with font
 * widths ready. Null means no proposal; never mark a lesson from this. */
export function bindSteeple({ state, ui, lay, file, lesson, reference }: HandFrame): LayoutFile | null {
  const hand = state?.run.overlay;
  if (!state || hand?.kind !== 'hand' || hand.banishAsk !== null || state.run.pause || state.run.end
    || !(state.run.gateTick >= hand.inputFrom) || ui.controllerLost || ui.handMode !== 'pick'
    || ui.lesson?.device !== 'touch' || !Array.isArray(ui.lessonsSeen)
    || ui.handMoment != null || ui.handLessonBefore != null || ui.handDetail != null
    || ui.handOpen == null || !Number.isInteger(ui.handOpen) || !hand.cards[ui.handOpen]
    || (ui.handFocus && (!('card' in ui.handFocus) || ui.handFocus.card !== ui.handOpen))
    || ui.handChain?.from !== 1 || ui.handChain.to !== state.xp.handQueue.length + 1) return null;
  const due = firstHandLesson(state, ui);
  const screen = runScreen(state, ui);
  if (due?.moment !== HAND_MOMENTS.first || !due.keys.includes(FIRST_CARD)
    || screen.id !== HAND_STANDARD.id || (screen.moment !== HAND_STANDARD.moment && screen.moment !== 'hand_tools_used_up')
    || lay.family !== 'upright_phone' || !fitsWindow(lay) || !file || !lesson || !reference
    || file.shape !== lay.family || file.text_scale !== 1.5 || file.screen_id !== screen.id
    || !file.screen.endsWith(', ' + screen.moment) || !bare(file, hand.cards.length)
    || lesson.text_scale !== file.text_scale || reference.text_scale !== textScales()[0]
    || [lesson, reference].some(f => f.screen_id !== 'teach_captions' || f.shape !== file.shape
      || !f.screen.endsWith(', ' + due.moment))) return null;

  const room = handRoom(reference);
  const units = platesOf(lesson.elements);
  if (room === null || !(room > 0) || units.length !== 1) return null;
  const { plate, lines } = units[0]!;
  const word = lines[0];
  if (!lesson.elements.includes(plate) || !visible(plate) || !valid(plate) || takesPress(plate)
    || lines.length !== 1 || !word || !plate.children?.includes(word)
    || plate.children.some(e => !visible(e) || !valid(e) || takesPress(e) || e.children?.length
      || e.pin || top(e) < 0 || end(e) > plate.box![3]! || e.box![0]! < 0
      || e.box![0]! + e.box![2]! > plate.box![2]!)
    || word.text_key !== FIRST_CARD || word.text !== undefined || word.style !== 'small_bold'
    || !word.scales || !word.size || plate.pin || plate.clip || word.clip) return null;
  const need = needOf(word, file), width = wordWidth(word, file);
  const caps = capsOf(sizeAt(word, file), styles.styles.small_bold.weight);
  if (need?.lines !== 1 || need.height > word.box![3]! || width === null || !(width <= word.box![2]!)
    || caps === null || !(caps > 0 && caps <= word.box![3]!)) return null;

  const result = bound(screen.id, file, state, ui, true);
  const elements = result.elements.filter(visible);
  const panel = elements.find(e => e.name === 'panel');
  const cards = elements.filter(row), controls = elements.filter(tool);
  if (!panel?.children || cards.length !== hand.cards.length || controls.length !== 4
    || cards.some(e => e.box![0] !== plate.box![0] || e.box![2] !== plate.box![2])
    || controls.some(e => !e.children?.some(k => visible(k) && k.part?.startsWith('badge.count')))) return null;

  // portraitCaptions centres one native line inside the carried frame.
  // Recognise only that exact copy, including its studs and draw position.
  const live = platesOf(result.elements);
  const seated = live[0]?.plate;
  const extra = (e: E): boolean => (e.part === 'plate.lesson' && e !== seated)
    || (!!e.text_key?.startsWith('run.teach.') && e !== live[0]?.lines[0])
    || !!e.children?.some(extra);
  if (live.length > 1 || result.elements.some(extra)) return null;
  if (seated) {
    const tall = sizeAt(word, lesson) * (word.line_height ?? LINE_HEIGHT);
    if (!result.elements.includes(seated) || (word.lines ?? 1) !== 1 || word.pad !== undefined
      || word.valign === 'top' || word.valign === 'bottom' || !(tall > 0 && tall <= word.box![3]!)
      || top(word) * 2 + word.box![3]! !== plate.box![3]!
      || word.box![0]! * 2 + word.box![2]! !== plate.box![2]!
      || plate.children.filter(e => e.part === 'plate.lesson.stud').length !== 2) return null;
    const expected = structuredClone({ plate, word });
    expected.word.box![1] = (plate.box![3]! - tall) / 2;
    expected.word.box![3] = tall;
    if (JSON.stringify(seated) !== JSON.stringify(expected.plate)) return null;
  }
  const ceiling = extent(panel.children, top(panel)).last;
  const floor = extent(controls).first;
  const stack = extent(cards);
  const height = plate.box![3]!;
  const inset = top(word) + (word.box![3]! - caps) / 2;
  // Equalise visible head-to-ink air and foot-to-count air. Round the
  // translation once, not each card; the gaps travel with their rows.
  const slack = floor - ceiling - (stack.last - stack.first) - room - height;
  const shift = Math.round((ceiling + (slack - inset) / 2 + height + room - stack.first) * 2) / 2;
  const y = stack.first + shift - room - height;
  const { offset, gold_w, dark_w } = styles.focus_ring;
  const halo = offset + gold_w + dark_w;
  if (!(y >= ceiling + 2 && floor - stack.last - shift >= halo + 2 && y >= top(panel)
    && extent(controls).last <= end(panel)
    && cards.every(e => top(e) + shift - halo >= y + height + 2))) return null;
  for (const card of cards) card.box![1] = top(card) + shift;
  const copy = structuredClone(plate);
  copy.box![1] = y;
  if (seated) result.elements[result.elements.indexOf(seated)] = copy;
  else result.elements.push(copy);
  return result;
}
