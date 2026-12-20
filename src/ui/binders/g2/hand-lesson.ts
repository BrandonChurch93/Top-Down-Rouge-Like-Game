// The sideways hand laid by lay-hand.mjs, not a binder for the carried rail.
// 037:15, 038, 057: a lesson replaces the hint. Its lane owns the boxes;
// the hint owns the face and the translucent shade. There is no caption file
// lookup here, and no change to the HUD, build rows, controls or card order.
import type { State } from '../../../sim/contract/types';
import type { LayoutElement, LayoutFile } from '../../layouts';
import type { RunUiFacts } from '../../run-moments';
import { firstHandLesson, HAND_SCREEN } from '../first-hand-lesson';
import { laysNew } from '../hand-parts';

type Box = number[];
interface Line { text_key: string; box: Box }
interface Variant { shade: Box; lines: Line[] }
interface Lane {
  y: number;
  h: number;
  children: Record<string, Box>[];
  variants: Variant[];
}

const visible = (el: LayoutElement) => !el.hidden && (el.opacity ?? 1) > 0;
const rectangle = (b?: Box): b is Box =>
  b?.length === 4 && b.every(Number.isFinite) && b[2]! > 0 && b[3]! > 0;

// The first key takes priority. Separate variants defer tools; a joint variant
// can also be reached with only one key due (a saved lesson, or a Text change).
// Keep that word's measured width, centred inside the original safe interval.
function select(lane: Lane, keys: readonly string[]): Variant | null {
  const variant = lane.variants.find(v => v.lines.some(l => l.text_key === keys[0]));
  if (!variant || !rectangle(variant.shade)) return null;
  const lines = variant.lines.filter(l => keys.includes(l.text_key));
  if (!lines.length || lines.some((l, i) => l.text_key !== keys[i] || !rectangle(l.box))) return null;
  if (lines.length === variant.lines.length) return variant;
  const [line] = lines;
  if (!line || lines.length !== 1) return null;
  const shade = [...variant.shade];
  const box = [...line.box];
  shade[0] = box[0] = shade[0]! + (shade[2]! - box[2]!) / 2;
  shade[2] = box[2]!;
  return { shade, lines: [{ text_key: line.text_key, box }] };
}

/**
 * Bind once on a fresh, mutable copy of the generated elements, before handParts
 * and before altering the card child order. The original file and its sparse
 * deltas stay shared and untouched. The return is the visible word elements
 * themselves: only their text keys belong in handLessonsAfter, never the shade
 * or an outgoing hand's words. This stage neither saves nor selects a screen.
 */
export function bindGeneratedLesson(
  elements: LayoutElement[], file: LayoutFile, state: State, ui: RunUiFacts,
): LayoutElement[] {
  const lane = (file as LayoutFile & { lessonLane?: Lane }).lessonLane;
  if (file.screen_id !== HAND_SCREEN || file.shape !== 'sideways_phone' || !lane) return [];
  if (ui.lesson === undefined || ui.handMode === 'hold' || ui.handMode === 'banish') return [];
  const frame = ui.handMoment;
  const outgoing = frame?.before != null && !laysNew(frame.parts);
  const due = outgoing && ui.handLessonBefore !== undefined ? ui.handLessonBefore : firstHandLesson(state, ui);
  if (!due) return [];
  const variant = select(lane, due.keys);
  if (!variant) return [];

  const hint = elements.find(e => e.name === 'hint');
  const shade = elements.find(e => e.name === 'hint shade');
  if (!hint || !shade || !visible(hint) || !visible(shade) || !hint.size || !shade.fill) return [];
  if (hint.text_key !== 'run.card.hint_read_all' || hint.text !== undefined) return [];
  // Child indices refer to this sample, not a generic three-card template.
  // Validate the whole patch before moving anything, including the two-card hand.
  const cards = elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  if (!cards.length || cards.length !== lane.children.length || !Number.isFinite(lane.y) || !(lane.h > 0)) return [];
  for (const [i, card] of cards.entries()) {
    if (!rectangle(card.box) || !card.children || !visible(card)) return [];
    for (const [index, box] of Object.entries(lane.children[i]!)) {
      if (!card.children[Number(index)] || !rectangle(box)) return [];
    }
  }
  for (const [i, card] of cards.entries()) {
    card.box = [card.box![0]!, lane.y, card.box![2]!, lane.h];
    for (const [index, box] of Object.entries(lane.children[i]!)) card.children![Number(index)]!.box = [...box];
  }

  // Do not flash an ordinary hint or the next hand's lesson over leaving cards.
  if (outgoing) {
    hint.hidden = shade.hidden = true;
    return [];
  }
  shade.box = [...variant.shade];
  shade.radius = shade.box[3]! / 2;
  const words = variant.lines.map(({ text_key, box }) => ({
    ...hint, name: text_key, text_key, box: [...box],
  }));
  elements.splice(elements.indexOf(hint), 1, ...words);
  return words;
}
