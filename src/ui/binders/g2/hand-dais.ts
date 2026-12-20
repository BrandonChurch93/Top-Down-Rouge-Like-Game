// Carried tablet, second lesson only. Prepare before the finger lands.
// This owns neither the press nor the submitted picture. A null at either
// door means keep the independent bound frame, including its own detail.
import type { State } from '../../../sim/contract/types';
import { pctOf } from '../../chest-extras';
import { compose, type ComposeOptions } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { lineMeasure } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { sizeAt } from '../../text-size';
import { blockRect, textScales, type Rect, type WindowLayout } from '../../window-rule';
import { words } from '../../words';
import { firstHandLesson } from '../first-hand-lesson';
import { handDetail, PANE } from '../hand-detail';
import { handCards, handWhole } from '../hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';
import { preparePillarBay } from './hand-pillarbay';

interface Frame {
  source: LayoutFile;
  laid: LayoutFile;
  state: State;
  ui: RunUiFacts;
  lay: WindowLayout;
  options: ComposeOptions;
}
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const meets = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

// In this form the plate is BELOW the choices. It can touch their foot;
// not one pixel of its area is available to a badge, hit or tool count.
function clear(f: Frame, plate: LayoutElement) {
  const { laid, lay, options } = f;
  const [x, y, width, height] = plate.box ?? [];
  if (x === undefined || y === undefined || !width || !height || !options.overScene ||
      !(options.deviceScale > 0) || !Number.isFinite(options.deviceScale) ||
      !options.cut || !options.well || !options.iconWidth || !options.shut) return false;
  const box = blockRect(lay, { x, y, width, height });
  if (!(box.width > 0 && box.height > 0 && box.x >= lay.safe.x && box.y >= lay.safe.y &&
      right(box) <= right(lay.safe) && foot(box) <= foot(lay.safe))) return false;
  const other = { ...laid, elements: laid.elements.filter(e => e !== plate) };
  const page = compose(other, lay, options);
  if (!page.controls.some(t => t.id === 'pause') || page.controls.filter(t => t.name === PANE).length !== 1 ||
      page.controls.some(t => [t.hit, t.drawn, ...t.over.map(i => i.rect)].some(r => meets(r, box)))) return false;
  return !page.items.some(i => i.alpha > 0 && meets(i.rect, box) &&
    !(i.kind === 'rect' && !i.piece && i.rect.width === lay.widthPx && i.rect.height === lay.heightPx));
}

// The current open weapon need not give the mount anything. Its bound
// mutation line may be hidden; a partner picture can similarly be absent.
// Supply the rule, words, icon and picture patterns from THIS unbound form,
// never a previous deal. This temporary list is never composed or returned.
function patterns(file: LayoutFile, source: LayoutFile) {
  const pane = handWhole(file.elements)?.whole;
  const original = handWhole(source.elements)?.whole;
  if (!pane?.children || pane.name !== PANE || !original?.children || !source.elements.includes(original)) return null;
  const footPart = (e: LayoutElement) => e.name.endsWith(' foot rule') ||
    e.text_key === 'run.card.mutation_line' || e.text_key?.startsWith('run.card.partner_') ||
    / picture \d+$/.test(e.name);
  const parts = original.children.filter(footPart);
  if (parts.some(p => p.hidden || p.role || p.control || p.clip || p.depth || p.children?.length)) return null;
  const children = [...pane.children.filter(e => !footPart(e)), ...structuredClone(parts)];
  return { ...file, elements: file.elements.map(e => e === pane ? { ...e, children } : e) };
}

export function prepareDais(f: Frame): ((now: Frame) => LayoutFile | null) | null {
  const { source, laid, state, ui, lay, options } = f;
  const hand = state.run.overlay, scale = Math.max(...textScales());
  if (hand?.kind !== 'hand' || hand.handNo !== FIRST + 1 || state.run.frozen || ui.handDetail != null ||
      !ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS) ||
      lay.family !== 'ipad' || laid.shape !== lay.family || laid.text_scale !== scale ||
      source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, lay.family, pctOf(scale)) ||
      source === laid || 'lessonLane' in source || 'lessonLane' in laid) return null;
  const lesson = loadedLayout(screens[0], HAND_MOMENTS.second, lay.family, pctOf(scale));
  const due = () => {
    const route = runScreen(state, ui);
    const live = firstHandLesson(state, ui);
    return route.id === HAND_STANDARD.id && route.moment === HAND_STANDARD.moment &&
      live?.moment === HAND_MOMENTS.second && same(live.keys, [CARD_TOOLS]);
  };
  if (!lesson || !due()) return null;
  const plates = platesOf(laid.elements), refs = platesOf(lesson.elements);
  const plate = plates[0]?.plate, line = plates[0]?.lines[0];
  if (plates.length !== 1 || refs.length !== 1 || !plate || plate !== laid.elements.at(-1) ||
      !same(plate, refs[0]?.plate) || line?.text_key !== CARD_TOOLS || line.depth !== undefined ||
      !line.box?.[2] || !line.size || !clear(f, plate)) return null;
  const measure = lineMeasure(line.style, undefined, line.tracking_em);
  if (!measure || measure(words(CARD_TOOLS), sizeAt(line, laid)) > line.box[2]) return null;
  const tools = laid.elements.filter(e => e.kind === 'tool' && !e.hidden);
  for (const id of ['reroll', 'hold', 'banish'] as const) {
    const counts = tools.filter(t => t.name === 'tool ' + id).flatMap(t =>
      t.children?.filter(p => p.part === 'badge.count' && !p.hidden && (p.opacity ?? 1) > 0) ?? []);
    if (counts.length !== 1 || counts[0]?.text !== String(state.charges[id])) return null;
  }
  const seed = patterns(laid, source);
  const draw = seed && preparePillarBay(seed, state, ui);
  if (!draw) return null;
  const cards = [...hand.cards], signature = JSON.stringify(laid);
  const stamp = () => JSON.stringify([source, lesson, lay, ui.handChain, ui.look, ui.toolKeys, state.run.frozen,
    options.deviceScale, options.scroll]);
  const before = stamp();
  return now => {
    const held = ui.handDetail;
    if (!held || !('card' in held) || !Number.isInteger(held.card) || now.laid === laid ||
        now.state !== state || now.ui !== ui || now.lay !== lay || now.source !== source ||
        !now.options.overScene || !now.options.cut || !now.options.well || !now.options.iconWidth ||
        now.options.words !== options.words || now.options.nameOf !== options.nameOf ||
        now.options.deviceScale !== options.deviceScale || !same(now.options.scroll, options.scroll) ||
        now.options.shut !== options.shut || state.run.overlay !== hand || stamp() !== before ||
        cards.some((c, i) => hand.cards[i] !== c) || !due()) return null;
    // Accept only the exact fresh frame plus the stock card sheet, not
    // a cover, tool, changed opening, previously sealed host or new deal.
    const elements = now.laid.elements.slice();
    const sheet = elements.pop();
    const row = handCards(elements)[held.card];
    const bare = { ...now.laid, elements };
    if (!row || sheet?.name !== 'detail ' + row.name || JSON.stringify(bare) !== signature) return null;
    const check = [...elements];
    if (!same(sheet, handDetail(check, { state, file: { ...bare, elements: check } }, held))) return null;
    const ready = patterns(bare, source);
    const result = ready && draw(ready, state, ui);
    if (!result) return null;
    const at = elements.findIndex(e => e.name === PANE);
    const pane = result.elements[at];
    if (!pane?.children || pane.name !== PANE) return null;
    elements[at] = { ...elements[at]!, children: pane.children };
    return bare;
  };
}
