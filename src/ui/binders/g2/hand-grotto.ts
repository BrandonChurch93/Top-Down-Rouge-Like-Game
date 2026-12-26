// Trial only. Work from the live one-open rest binding, not the generated
// landscape lane or a held detail sheet. The frame owner still prepares
// carried credit on the returned copy and submits the composed page.
import type { State } from '../../../sim/contract/types';
import { pctOf } from '../../chest-extras';
import { compose } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { COMMITTED } from '../../kit-register';
import { bayPlan } from '../../lay-tablet-bay';
import { heldTeaching, loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { breaks, LINE_HEIGHT, lineMeasure } from '../../own-words';
import { LiveLesson, type RunUiFacts } from '../../run-moments';
import { kitInset } from '../../sheet-inset';
import { sizeAt } from '../../text-size';
import { blockRect, designBox, textScales, type Rect, type WindowLayout } from '../../window-rule';
import { nameOf, words } from '../../words';
import { firstHandLesson, handRoom, handRoomPct } from '../first-hand-lesson';
import { PANE } from '../hand-detail';
import { handCards, handHeading } from '../hand-parts';
import { FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';
import { preparePillarBay } from './hand-pillarbay';

type Box = [number, number, number, number];
type Placed = LayoutElement & { box: Box };
const placed = (e: LayoutElement): e is Placed => !e.hidden && (e.opacity ?? 1) > 0 &&
  e.box?.length === 4 && e.box.every(Number.isFinite) && e.box[2]! > 0 && e.box[3]! > 0;
const bottom = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const valid = (r: Rect) => [r.x, r.y, r.width, r.height].every(Number.isFinite) && r.width > 0 && r.height > 0;
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();

// Keep one direct key (the unit of carriedCredit), both studs, the original
// end margins, face and size. Choose the narrowest balanced two-line width
// from legal breaks; the composer's actual wrap is the last word.
function wrap(plate: LayoutElement, rest: LayoutFile, room: Rect) {
  const made = structuredClone(plate);
  const parts = made.children ?? [];
  const [left, end, line] = parts;
  if (!placed(made) || parts.length !== 3 || !left || !end || !line || !placed(left) || !placed(end) ||
      !placed(line) || line.text_key !== FIRST_CARD || !line.size || line.depth || line.text !== undefined ||
      left.part !== end.part || !left.part || made.pin || made.clip || line.clip) return null;
  const text = words(FIRST_CARD), size = sizeAt(line, rest);
  const measure = lineMeasure(line.style, undefined, line.tracking_em);
  if (!measure || !text || !(size > 0)) return null;
  const spans = breaks(text).map(at => Math.max(measure(text.slice(0, at).trimEnd(), size, true),
    measure(text.slice(at).trimStart(), size)));
  // This nine-slice has no explicit inner band. Keep the whole corner
  // as well as the normal label air above and below both lines.
  const face = made.part && COMMITTED.parts[made.part];
  if (!face || face.kind !== 'frame' || !face.slice_pt) return null;
  const padding = line.box[0], inset = Math.ceil(Math.max(kitInset(made, rest),
    (made.slice_pt ?? face.slice_pt) + kitInset({}, rest)));
  const span = Math.ceil(Math.min(...spans)) + kitInset({}, rest);
  const width = span + padding * 2;
  const leading = size * Math.max(1, line.line_height ?? LINE_HEIGHT);
  const height = Math.max(made.box[3] * 2, Math.ceil(leading * 2 + inset * 2));
  if (!valid(room) || width > room.width || height > room.height || padding < inset ||
      padding * 2 + line.box[2] !== made.box[2] || left.box[0] + left.box[2] > padding) return null;
  end.box[0] += width - made.box[2];
  if (end.box[0] < width - padding || end.box[0] + end.box[2] > width) return null;
  for (const stud of [left, end]) stud.box[1] = (height - stud.box[3]) / 2;
  made.box = [room.x + (room.width - width) / 2, room.y + (room.height - height) / 2, width, height];
  line.box = [padding, inset, span, height - inset * 2];
  line.lines = 2;
  const lines = linesTold(line, rest, text);
  if (lines?.length !== line.lines || plain(lines.join(' ')) !== plain(text) ||
      lines.some(s => measure(s, size) > span)) return null;
  return made;
}

// Prepare once, not once per pointer move. Measure in page pixels so pinned
// HUD edges and grown tap boxes count. No hit target moves, even at rest.
function place(rest: LayoutFile, plate: LayoutElement, lay: WindowLayout, deviceScale: number, owed: number, centred?: LayoutElement) {
  const { block, pxPerUnit: unit } = lay;
  const safe = designBox(rest.shape);
  if (!valid(block) || !valid(lay.safe) || !Number.isFinite(unit) || !(unit > 0) ||
      !(deviceScale > 0) || !Number.isFinite(deviceScale) || unit !== lay.scale * deviceScale ||
      block.width !== safe.width * unit || block.height !== safe.height * unit ||
      lay.safe.x < 0 || lay.safe.y < 0 || !(right(lay.safe) <= lay.widthPx && bottom(lay.safe) <= lay.heightPx)) return null;
  const banners = rest.elements.filter(e => e.name === (centred ? 'head plate' : 'title banner plate') && placed(e));
  const banner = banners[0]?.box;
  if (banners.length !== 1 || !banner || handHeading(rest.elements).length !== 1) return null;
  const pad = kitInset({}, rest);
  const x = banner[0]! + banner[2]! + pad;
  const width = right(safe) - x - pad;
  const left = block.x + (x - safe.x) * unit;
  // Measure the other pieces alone; the predecessor must not obstruct its
  // own replacement. Never return this measuring copy as a drawable frame.
  const other = { ...rest, elements: rest.elements.filter(e => e !== plate) };
  const page = compose(other, lay, { overScene: true, words, nameOf, deviceScale });
  const cards = page.controls.filter(c => c.id.startsWith('card:'));
  if (cards.filter(c => c.name === PANE).length !== 1 || !page.controls.some(c => c.id === 'pause')) return null;
  const first = Math.min(...cards.flatMap(c => [c.drawn.y, c.hit.y, ...c.over.map(i => i.rect.y)]));
  const controls = page.controls.flatMap(c => [c.drawn, c.hit, ...c.over.map(i => i.rect)]);
  const ink = page.items.filter(i => i.alpha > 0 && !(i.kind === 'rect' && !i.piece &&
    i.rect.width === lay.widthPx && i.rect.height === lay.heightPx)).map(i => i.rect);
  const taken = [...controls, ...ink];
  const heading = block.y + (banner[1]! - safe.y) * unit;
  const ceiling = Math.max(block.y, ...taken.filter(r => right(r) > left && bottom(r) <= heading).map(bottom));
  const y = safe.y + (ceiling - block.y) / unit + pad;
  const height = safe.y + (first - block.y) / unit - owed - y;
  const made = centred ?? wrap(plate, rest, { x, y, width, height });
  if (!made || !placed(made)) return null;
  for (const candidate of centred ? [plate, made] : [made]) {
    if (!placed(candidate)) return null;
    const [a, b, w, h] = candidate.box;
    const box = blockRect(lay, { x: a, y: b, width: w, height: h });
    if (!valid(box) || box.x < lay.safe.x || box.y < lay.safe.y || right(box) > right(lay.safe) ||
        bottom(box) > bottom(lay.safe) || first - bottom(box) < owed * unit ||
        taken.some(r => r.x < right(box) && box.x < right(r) && r.y < bottom(box) && box.y < bottom(r))) return null;
  }
  return made;
}

// Only measure the side lane. A frame-free binding supplies even the
// selectors not yet lit; none of its controls, ink or receipts go live.
export function grottoEntrance(ordinary: LayoutFile, settled: LayoutFile, lay: WindowLayout, deviceScale: number) {
  const file = (pct: number) => loadedLayout(screens[0], HAND_MOMENTS.first, 'ipad', pct);
  const base = file(handRoomPct()), lesson = file(pctOf(ordinary.text_scale));
  const owed = base && handRoom(base);
  const single = (host: LayoutFile) => {
    const plates = platesOf(host.elements);
    return plates.length === 1 ? plates[0]!.plate : null;
  };
  const old = single(ordinary), measure = single(settled), given = lesson && single(lesson);
  if (!owed || owed <= 0 || !old || !measure || !given || !ordinary.elements.includes(old)
      || !settled.elements.includes(measure) || JSON.stringify(old) !== JSON.stringify(given)
      || JSON.stringify(measure) !== JSON.stringify(given)) return ordinary;
  const moved = place(settled, measure, lay, deviceScale, owed);
  return moved ? { ...ordinary, elements: ordinary.elements.map(e => e === old ? moved : e) } : ordinary;
}

// The tablet publication has no keys member, not even an empty one.
const tabletFields = ['screen', 'screen_id', 'shape', 'text_scale', 'device', 'moment', 'handNo', 'op', 'elements'];
function tabletForm(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value) && Reflect.ownKeys(value).length === tabletFields.length
    && tabletFields.every(key => Object.prototype.propertyIsEnumerable.call(value, key));
}

function samePlate(value: unknown, expected: LayoutElement): value is LayoutElement {
  return !!value && typeof value === 'object' && !Array.isArray(value) && JSON.stringify(value) === JSON.stringify(expected);
}

// Outside the reference Bay, PillarBay still needs the selector's hidden
// rank as a type sample. Only its finished copy can drop the repeated word.
function repeatedNew(rest: LayoutFile, pane: Placed, state: State, facts: RunUiFacts, lay: WindowLayout) {
  const detail = facts.handDetail, hand = state.run.overlay;
  if (!detail || !('card' in detail) || hand?.kind !== 'hand' || hand.op !== FIRST ||
      facts.lesson?.device !== 'touch') return false;
  const room = LiveLesson.geometry(facts.lesson, state);
  if (!room?.bayPresenter || !room.window.touch || room.layout !== lay) return false;
  const row = handCards(rest.elements)[detail.card];
  const sample = row?.children?.filter(e => e.text_key === 'run.card.rank_new');
  const rank = pane.children?.filter(e => e.text_key === 'run.card.rank_new');
  if (sample?.length !== 1 || !sample[0]!.hidden || !sample[0]!.name.endsWith(' rank words') ||
      rank?.length !== 1 || rank[0]!.name !== 'bay rank change' || !placed(rank[0]!)) return false;
  const tags = (face: LayoutElement) => face.children?.filter(e => e.text_key === 'run.card.badge_new' && placed(e));
  const original = tags(row), copied = tags(pane), tag = copied?.[0];
  if (original?.length !== 1 || copied?.length !== 1 || !tag?.part || !placed(tag) ||
      JSON.stringify(tag) !== JSON.stringify(original[0]) || words('run.card.badge_new') !== words('run.card.rank_new')) return false;
  const [x, y, width, height] = tag.box;
  const box = blockRect(lay, { x: pane.box[0] + x, y: pane.box[1] + y, width, height });
  return valid(box) && box.x >= lay.safe.x && box.y >= lay.safe.y &&
    right(box) <= right(lay.safe) && bottom(box) <= bottom(lay.safe);
}

// Re-prepare after an open-row change, new window or new binding. A refusal
// is not an instruction to draw without the lesson. The caller owns fallback.
export function prepareGrotto(
  rest: LayoutFile | null, state: State, ui: RunUiFacts, lay: WindowLayout, deviceScale: number,
) {
  const hand = state.run.overlay;
  if (!rest || rest.shape !== 'ipad' || lay.family !== rest.shape || rest.text_scale !== Math.max(...textScales()) ||
      hand?.kind !== 'hand' || hand.handNo !== FIRST || state.run.frozen ||
      firstHandLesson(state, ui)?.keys[0] !== FIRST_CARD) return null;
  const file = (pct: number) => loadedLayout(screens[0], HAND_MOMENTS.first, rest.shape, pct);
  const base = file(handRoomPct()), lesson = file(pctOf(rest.text_scale));
  if (!base || !lesson || base.shape !== rest.shape || lesson.shape !== rest.shape ||
      base.text_scale !== textScales()[0] || lesson.text_scale !== rest.text_scale) return null;
  const owed = handRoom(base), plates = platesOf(rest.elements), given = platesOf(lesson.elements);
  const plate = plates[0]?.plate;
  const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, rest.shape, pctOf(rest.text_scale));
  const bay = source && rest.elements.some(e => e.name === 'head pill') ? bayPlan(source, state, ui) : null;
  if (owed === null || !(owed > 0) || plates.length !== 1 || given.length !== 1 || !plate ||
      !rest.elements.includes(plate) || JSON.stringify(plate) !== JSON.stringify(bay?.ordinary ?? given[0]!.plate)) return null;
  const reader = preparePillarBay(rest, state, ui);
  if (!reader) return null;
  // Separate origin for the installed, centred touch reader only. Keep
  // the held one-line predecessor for ordinary, guided and declined pages.
  // The independent live solve still has to agree, including both studs,
  // the direct lesson key and all type metrics, before place checks hits.
  let centred = bay?.plate;
  if (bay?.presenter) {
    const form = heldTeaching(HAND_MOMENTS.first, rest.shape, pctOf(rest.text_scale));
    if (!tabletForm(form) || form.device !== 'touch' || ui.lesson?.device !== form.device ||
        form.screen_id !== lesson.screen_id || form.screen !== lesson.screen ||
        form.shape !== rest.shape || form.text_scale !== rest.text_scale ||
        form.moment !== HAND_MOMENTS.first || form.handNo !== hand.handNo || form.op !== hand.op ||
        !Array.isArray(form.elements) || form.elements.length !== 1) return null;
    const origin: unknown = form.elements[0];
    if (!samePlate(origin, bay.plate)) return null;
    centred = structuredClone(origin);
  }
  const moved = place(rest, plate, lay, deviceScale, owed, centred);
  if (!moved) return null;
  const index = rest.elements.indexOf(plate), cards = [...hand.cards];
  const parts = rest.elements.slice(), lines = [...(plate.children ?? [])];
  const stamp = () => JSON.stringify([lay, ui.toolKeys, ui.handChain, ui.look, state.run.frozen]);
  const saved = stamp();
  return (frame: LayoutFile, now: State, facts: RunUiFacts, window: WindowLayout): LayoutFile | null => {
    if (frame !== rest || now !== state || facts !== ui || now.run.overlay !== hand || window !== lay ||
        cards.some((c, i) => hand.cards[i] !== c) || parts.some((p, i) => frame.elements[i] !== p) ||
        lines.some((e, i) => plate.children?.[i] !== e) ||
        stamp() !== saved || firstHandLesson(now, facts)?.keys[0] !== FIRST_CARD) return null;
    const page = reader(frame, now, facts);
    if (!page || page.elements[index] !== plate) return null;
    // PillarBay's held interiors stay inside the same pane; its copied tags
    // may reach above it. Check the actual children, not just the open row.
    const pane = page.elements.find(e => e.name === PANE);
    if (!pane || !placed(pane)) return null;
    const limit = moved.box[1] + moved.box[3] + owed;
    if (pane.box[1] < limit || pane.children?.some(e => !e.hidden && e.box &&
        pane.box[1] + e.box[1]! < limit)) return null;
    const elements = page.elements.slice();
    elements[index] = structuredClone(moved);
    // Keep the reader's complete rank and tag templates through validation.
    // On the displayed copy only, a visible New badge already says New.
    const faces = bay?.presenter ? [...handCards(page.elements), pane]
      : repeatedNew(rest, pane, now, facts, lay) ? [pane] : [];
    for (const face of faces) {
      const children = face.children;
      if (!children?.some(e => placed(e) && e.part && e.text_key === 'run.card.badge_new')) continue;
      const at = elements.indexOf(face);
      if (at < 0) return null;
      elements[at] = { ...face, children: children.filter(e => e.text_key !== 'run.card.rank_new') };
    }
    return { ...page, elements };
  };
}
