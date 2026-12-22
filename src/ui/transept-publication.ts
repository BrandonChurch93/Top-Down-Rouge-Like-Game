// The caller has already established the earned deal, the due keys and
// the private plate. The publication describes visible ink, not credit.
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from './binders/teach_captions';
import { heldTeaching, loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { saidBy } from './own-words';
import { referenceGrid } from './transept-reference';
import type { WindowLayout } from './window-rule';
import { hasWords, words } from './words';

// Compare every field (including absence), independent of JSON member
// order. Child and key order, unlike member order, is significant.
function matches(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a) && Array.isArray(b) && a.length !== b.length) return false;
  return Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([k, v]) =>
    Object.prototype.hasOwnProperty.call(b, k) && matches(v, (b as Record<string, unknown>)[k]));
}

const fields = ['screen', 'screen_id', 'shape', 'text_scale', 'device', 'moment', 'handNo', 'op', 'keys', 'elements'];
function exactForm(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value) && Reflect.ownKeys(value).length === fields.length
    && fields.every(key => Object.prototype.propertyIsEnumerable.call(value, key));
}

function sameElements(value: unknown, expected: E[]): value is E[] {
  return Array.isArray(value) && matches(value, expected);
}

function publication(lay: WindowLayout, scale: number, handNo: 1 | 2, elements: E[], held?: LayoutFile) {
  const opening = handNo === 1, moment = opening ? HAND_MOMENTS.first : HAND_MOMENTS.second;
  const keys = scale === 1.25 ? (opening ? [FIRST_CARD, CARD_TOOLS] : []) : [opening ? FIRST_CARD : CARD_TOOLS];
  const shape = 'sideways_phone', screen_id = 'teach_captions';
  const form = heldTeaching(moment, shape, scale * 100);
  // Even the spent second hand at 125 needs its own held, empty publication.
  const current = loadedLayout(screen_id, moment, shape, scale * 100);
  if ((scale !== 1 && scale !== 1.25 && scale !== 1.5) || !exactForm(form) || !referenceGrid(lay)
      || elements.length !== Number(keys.length > 0)
      || !matches(elements.flatMap(e => e.children!.slice(2).map(line => line.text_key)), keys)
      || form.screen !== 'First-run teaching captions, ' + moment || form.screen_id !== screen_id
      || form.shape !== shape || form.text_scale !== scale || form.device !== 'touch'
      || form.moment !== moment || form.handNo !== handNo || form.op !== 1
      || !matches(form.keys, keys) || !sameElements(form.elements, elements)
      || !current || (held !== undefined && held !== current) || current.text_scale !== scale
      || current.screen !== form.screen || current.screen_id !== screen_id || current.shape !== shape) {
    throw Error('stale inset teaching publication');
  }
  return form.elements;
}

export function spentPublication(lay: WindowLayout) {
  // Only after the second deal's owner finds both receipts and no lesson due.
  publication(lay, 1.25, 2, []);
}

export function applyPublication(held: LayoutFile, lay: WindowLayout, plate: E, lines: E[]) {
  const children = plate.children!, opening = lines[0].text_key === FIRST_CARD;
  const folded = !opening && held.text_scale === 1.5;
  if (plate.part !== 'plate.lesson' || plate.role !== 'read' || children.length !== lines.length + 2
      || [plate, ...children].some(e => e.hidden || e.pin || e.clip || e.control || e.text !== undefined
        || !e.box || e.box.length !== 4 || !e.box.every(Number.isFinite) || e.box[2] <= 0 || e.box[3] <= 0)
      || children.some((e, i) => e.children || (i < 2
        ? e.part !== 'plate.lesson.stud' || e.text_key !== undefined
        : e !== lines[i - 2] || e.style !== 'small_bold' || e.vars || e.depth
          || !e.text_key || !hasWords(e.text_key) || !saidBy(e) || saidBy(e) !== words(e.text_key)
          || (folded ? e.lines !== 2 || e.break !== 'sentence' || !e.scales
            : e.lines !== 1 || e.break !== undefined || e.scales !== false || e.align !== 'center')))) {
    throw Error('unexpected inset teaching plate');
  }
  const [printed] = publication(lay, held.text_scale, opening ? 1 : 2, [plate], held);
  if (!printed?.box || !printed.children) throw Error('stale inset teaching publication');
  plate.box = [...printed.box];
  for (const [i, child] of children.entries()) Object.assign(child, structuredClone(printed.children[i]));
}
