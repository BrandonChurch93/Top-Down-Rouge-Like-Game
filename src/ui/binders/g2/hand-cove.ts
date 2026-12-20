// Screen 15, LR497. An alternative placement for the carried first deal,
// after binding and BEFORE prepareHand. Null proves nothing about a frame's
// entitlement. No credit, focus, selection or fallback decision lives here.
import rules from '../../../data/ui/rules.json';
import type { State } from '../../../sim/contract/types';
import { bound } from '../../bound';
import { pctOf } from '../../chest-extras';
import { HAND_STANDARD, runScreen } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile, loadedLayout } from '../../layouts';
import { needOf } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { blockRect, designBox, textScales, type WindowLayout } from '../../window-rule';
import { firstHandLesson, handRoom, handRoomPct } from '../first-hand-lesson';
import { handCards } from '../hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';

interface Frame {
  file: LayoutFile;
  carried: LayoutFile;
  state: State;
  ui: RunUiFacts;
  lay: WindowLayout;
  textPct: number;
  // Last physical input and unobscured rest, supplied independently of
  // lesson.device. A key focus needs a different host with caps and detail.
  by: 'finger' | 'keys' | 'pad' | 'mouse';
  clear: boolean;
}

// Compare the data trees, not just card ids: the same three can wear
// different ranks, tags, prices or dimmed tools after a new bind.
function same(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object'
      || Array.isArray(a) !== Array.isArray(b)) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k =>
    Object.prototype.hasOwnProperty.call(b, k) && same(Reflect.get(a, k), Reflect.get(b, k)));
}

// The artwork and its dim below the HUD intentionally fill the viewport.
// Other bleed (notably the crest) is NOT an exemption. Count children
// outside their parent too, especially tags above the cards.
function clearOf(el: LayoutElement, left: number, right: number, top: number, bottom: number,
  x = 0, y = 0): boolean {
  if (el.hidden) return true;
  if (el.box) {
    const [dx, dy, w, h] = el.box as [number, number, number, number];
    if (![dx, dy, w, h].every(Number.isFinite)) return false;
    x += dx;
    y += dy;
    if (x < right && x + w > left && y < bottom && y + h > top) return false;
  }
  return !el.children || el.children.every(k => clearOf(k, left, right, top, bottom, x, y));
}

/** Pass the current held-file reader (loadedLayout), never a loader or a
 * sample binder. Requires the measured faces and the three stock files.
 * This isolated stage verifies an ordinary live bind, not an ahead file. */
export function cove(f: Frame, held: typeof loadedLayout): LayoutFile | null {
  const { file, state, ui, lay, carried, textPct } = f;
  const h = state.run.overlay, m = ui.handMoment;
  if (f.clear !== true || f.by !== 'finger' || ui.lesson?.device !== 'touch' || !ui.lessonsSeen
      || h?.kind !== 'hand' || h.banishAsk !== null || state.run.gateTick < h.inputFrom
      || state.run.end !== null || state.run.pause !== null || state.run.frozen || ui.controllerLost
      || ui.handMode !== 'pick' || ui.handFocus != null || ui.handDetail != null || ui.handOpen != null
      || m?.name !== 'rest' || m.before !== null || m.chosen !== null || m.by !== null
      || m.step !== null || m.steps !== null || m.parts.swap !== null || m.parts.tools !== 1
      || m.parts.cards.length !== h.cards.length
      || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null)
      || lay.family !== 'ipad' || file.shape !== lay.family || !(lay.pxPerUnit > 0)
      || !textScales().slice(0, 2).includes(file.text_scale) || pctOf(file.text_scale) !== textPct
      || 'lessonLane' in file || carried === file || carried.elements === file.elements) return null;
  const screen = runScreen(state, ui);
  const due = firstHandLesson(state, ui);
  if (screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || due?.moment !== HAND_MOMENTS.first || !same(due.keys, [FIRST_CARD, CARD_TOOLS])
      || file.screen_id !== screen.id || !same(file, held(screen.id, screen.moment, lay.family, textPct))) return null;
  const teacher = held(screens[0], due.moment, lay.family, textPct);
  const base = held(screens[0], due.moment, lay.family, handRoomPct());
  if (!teacher || !base || teacher.shape !== lay.family || base.shape !== lay.family
      || teacher.screen_id !== screens[0] || base.screen_id !== screens[0]
      || teacher.text_scale !== file.text_scale || pctOf(base.text_scale) !== handRoomPct()) return null;
  const room = handRoom(base);
  const pair = platesOf(teacher.elements);
  const old = platesOf(carried.elements);
  if (room === null || !(room > 0) || pair.length !== due.keys.length || old.length !== 1
      || !carried.elements.includes(old[0]!.plate) || !same(old[0]!.plate, pair[0]!.plate)
      || !same(carried, bound(screen.id, file, state, ui, true))) return null;
  const cards = handCards(carried.elements);
  if (!cards.length || cards.length !== h.cards.length || cards.length !== handCards(file.elements).length
      || carried.elements.filter(e => e.kind === 'tool' && !e.hidden).length !== 4) return null;
  for (const [i, { plate, lines }] of pair.entries()) {
    const line = lines[0];
    if (!plate.box || !teacher.elements.includes(plate) || plate.hidden || plate.pin || plate.opacity != null
        || lines.length !== 1 || !line?.box || line.hidden || line.text_key !== due.keys[i]
        || line.text != null || line.depth != null || !plate.children?.includes(line)
        || plate.children.length !== 3 || plate.children.some(k => {
          if (!k.box || k.hidden || k.opacity != null || k.pin || k.children?.length
              || (k !== line && k.part !== 'plate.lesson.stud')) return true;
          const [x, y, w, h] = k.box as [number, number, number, number];
          return !(x >= 0 && y >= 0 && w > 0 && h > 0
            && x + w <= plate.box![2]! && y + h <= plate.box![3]!);
        })) return null;
    const need = needOf(line, file);
    if (need?.lines !== 1 || need.height > line.box[3]!) return null;
  }
  const [first, tools] = pair.map(p => structuredClone(p.plate)) as [LayoutElement, LayoutElement];
  const a = first.box!, b = tools.box!;
  const safe = designBox(lay.family), gap = rules.shapes.ipad.gap_min;
  const span = a[2]! + gap + b[2]!, y = a[1]!, end = y + Math.max(a[3]!, b[3]!);
  if (!(span <= safe.width && y >= safe.y && end <= safe.y + safe.height)) return null;
  const x = safe.x + (safe.width - span) / 2;
  const placed = blockRect(lay, { x, y, width: span, height: end - y });
  if (!(placed.x >= lay.safe.x && placed.y >= lay.safe.y
      && placed.x + placed.width <= lay.safe.x + lay.safe.width
      && placed.y + placed.height <= lay.safe.y + lay.safe.height)) return null;
  const guard = inputs.rule.rows_clear_pt;
  for (const [i, el] of carried.elements.entries()) {
    if (el === old[0]!.plate || (el.bleed && (i === 0 || el.dim === 'play'))) continue;
    if (!clearOf(el, x - guard, x + span + guard, y - guard,
        end + (cards.includes(el) ? Math.max(guard, room) : guard))) return null;
  }
  a[0] = x;
  b[0] = x + a[2]! + gap;
  b[1] = y;
  const elements = structuredClone(carried.elements);
  elements.splice(carried.elements.indexOf(old[0]!.plate), 1, first, tools);
  return { ...carried, elements };
}
