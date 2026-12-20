// 037:4–5. Detached tablet hand-off at the carried bind. Never hold the
// resulting tree for a later bind: prepareHand will mark its lesson lines.
import type { HandFrame } from '../../../app/hand-submit';
import { bound } from '../../bound';
import type { Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import inputs from '../../lay-hand.inputs.json';
import type { LayoutElement, LayoutFile, loadedLayout } from '../../layouts';
import { linesTold } from '../../line-break';
import { needOf, saidBy, wordWidth } from '../../own-words';
import { inkAir, kitInset } from '../../sheet-inset';
import { blockRect, designBox, type Rect } from '../../window-rule';
import { handDetail, type HandDetail } from '../hand-detail';
import { handCards } from '../hand-parts';
import { platesOf } from '../teach_captions';
import { cove } from './hand-cove';

type Frame = Parameters<typeof cove>[0] & {
  sibling: (moment: string) => LayoutFile | null;
  view?: unknown;
  flashing?: string;
};
const guard = inputs.rule.rows_clear_pt;
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const near = (a: Rect, b: Rect, gap: number) => a.x < right(b) + gap && b.x < right(a) + gap
  && a.y < foot(b) + gap && b.y < foot(a) + gap;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.width > 0 && a.height > 0
  && right(a) <= right(b) && foot(a) <= foot(b);
const shown = (e: LayoutElement) => !e.hidden && e.opacity !== 0;

function boxes(e: LayoutElement, left = 0, top = 0): Rect[] {
  if (!shown(e)) return [];
  const [dx = 0, dy = 0, width, height] = e.box ?? [];
  const x = left + dx, y = top + dy;
  return [...(width && height ? [{ x, y, width, height }] : []),
    ...(e.children ?? []).flatMap(k => boxes(k, x, y))];
}

// Retain both sorts of stock read: an adjacent caption by the round row,
// or the named caption with its reason beside its name. The latter cannot
// keep its old foot: the second lesson now runs through that place. Use the
// remaining width BESIDE the actual banner and the card's own stat leading.
function caption(file: LayoutFile, sheet: LayoutElement, busy: Rect[]) {
  const kids = sheet.children;
  const old = boxes(sheet)[0];
  if (!kids?.length || !old || sheet.part !== 'tooltip' || !kids[0]!.box) return null;
  const label = kids.find(k => k.text_key?.startsWith('menu.remap.'));
  const safe = designBox(file.shape), inset = kitInset(sheet, file);
  const extra = inset - kids[0]!.box[0]!;
  const left = old.x < safe.x + safe.width / 2;
  let width = left ? right(old) - safe.x - guard : right(safe) - guard - old.x;
  let x = left ? right(old) - width : old.x;
  let top = old.y, end = foot(safe) - guard;
  let leading: number | undefined;
  if (label) {
    const pause = file.elements.find(e => shown(e) && e.role === 'pause');
    const plate = platesOf(file.elements)[0]?.plate;
    if (!pause?.box || !plate?.box) return null;
    top = foot(boxes(pause)[0]!) + guard;
    end = plate.box[1]! - guard;
    x = Math.max(safe.x + safe.width / 2,
      ...busy.filter(r => r.y < end + guard && foot(r) > top - guard).map(r => right(r) + guard));
    width = right(safe) - guard - x;
    leading = handCards(file.elements).flatMap(c => c.children ?? [])
      .find(k => / line \d+$/.test(k.name) && k.line_height !== undefined)?.line_height;
  }
  // Keep each original row together, extending its left column only.
  const stretch = width - old.width - 2 * extra;
  const first = kids[0]!;
  if (!(stretch >= 0)) return null;
  const rows = new Map<number, LayoutElement[]>();
  for (const k of kids) {
    if (!k.box || !shown(k) || !k.text_key || !k.size) return null;
    const [left, y, w] = k.box;
    const start = left === first.box![0];
    const room = w + (start ? stretch : 0);
    const line = { ...k, box: [left + extra + (start ? 0 : stretch), 0, room, 0] };
    if (leading !== undefined) line.line_height = leading;
    const need = needOf(line, file);
    if (!need || !need.lines || need.lines > (k.lines ?? 1)) return null;
    line.lines = need.lines;
    line.box[3] = need.height;
    const text = saidBy(line);
    const breaks = linesTold(line, file, text) ?? [text];
    if (breaks.length > need.lines || breaks.some(s => (wordWidth(line, file, s) ?? Infinity) > room)) return null;
    rows.set(y, [...(rows.get(y) ?? []), line]);
  }
  const children: LayoutElement[] = [];
  let height = 0;
  for (const [, row] of [...rows].sort(([a], [b]) => a - b)) {
    height += children.length ? guard : Math.max(0, ...row.map(k => inset - inkAir(k, file).over));
    for (const k of row) { k.box![1] = height; children.push(k); }
    height += Math.max(...row.map(k => k.box![3]!));
  }
  height += Math.max(0, ...children.filter(k => k.box![1]! + k.box![3]! === height)
    .map(k => inset - inkAir(k, file).under));
  if (!(height <= end - top)) return null;
  return { ...sheet, box: [x, label ? end - height : top, width, height], children };
}

// The stock receipt can be presented repeatedly and each plate is
// independent. This pair gets one attempt, on the unchanged whole picture
// only. Core still owns sealing, actual visibility, epochs and persistence.
function once(f: Frame, laid: LayoutFile, page: Composed, frame: HandFrame, read: LayoutElement | null): HandFrame {
  const original = page.items.slice();
  const facts = () => JSON.stringify([f.ui.handDetail, f.ui.handFocus, f.ui.handMode, f.ui.lesson,
    f.state.charges, f.state.run.overlay, f.lay, laid.elements, page]);
  const first = facts();
  const text = (s: string) => s.replace(/\s+/g, ' ').trim();
  const present = (read?.children ?? []).every(k => !saidBy(k) || page.items.some(i =>
    i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && text(i.text) === text(saidBy(k))));
  const pair = platesOf(laid.elements);
  const complete = present && pair.length === 2 && pair.every(p => p.lines.length === 1 && p.lines.every(line => {
    const ranges = page.depths?.filter(d => d.name === line.depth);
    if (!line.depth || ranges?.length !== 1) return false;
    const { from, to } = ranges[0]!;
    const words = page.items.slice(from, to).filter(i => i.kind === 'text');
    const word = words[0];
    return words.length === 1 && word?.kind === 'text' && word.alpha > 0 && word.color.alpha > 0
      && text(word.text) === text(saidBy(line))
      && inside(word.rect, f.lay.safe) && (!word.clip || inside(word.rect, word.clip))
      && !page.items.slice(to).some(i => i.alpha > 0 && near(i.rect, word.rect, 0));
  }));
  let spent = false;
  const live = () => complete && first === facts() && original.every((i, n) => page.items[n] === i);
  return {
    current: (source, p) => !spent && frame.current(source, p) && live(),
    submit(p, surface) {
      if (spent) return;
      spent = true;
      frame.submit(p, { visible: () => surface.visible() && live(), render: picture => surface.render(picture) });
    },
  };
}

/** Null: keep the independent carried bind. Compute the key first; after
 * prepareHand and compose, wrap only a frame accepted by the kit. */
export function aisle(f: Frame, held: typeof loadedLayout) {
  const { file, carried, ui, state, lay, sibling, view, flashing } = f;
  if (file.shape !== 'ipad' || lay.family !== file.shape || !f.clear || f.by !== 'finger'
    || ui.handFocus != null || ui.handMode !== 'pick' || state.run.overlay?.kind !== 'hand'
    || ui.handMoment?.name !== 'rest' || ui.controllerLost || state.run.pause !== null || state.run.frozen
    || file.screen_id !== HAND_STANDARD.id || file !== held(file.screen_id, HAND_STANDARD.moment, file.shape, f.textPct)
    || file !== sibling(HAND_STANDARD.moment)) return null;
  // Only this private demand-free copy goes through Cove. Reconstruct the
  // exact offered read against the pre-pair bind and compare it as well.
  const calm = { ...ui, handDetail: null };
  const rest = bound(file.screen_id, file, state, calm, true, sibling, view, flashing);
  const paired = cove({ ...f, ui: calm, carried: rest }, held);
  if (!paired) return null;
  const cards = handCards(paired.elements);
  const tools = paired.elements.filter(e => shown(e) && e.kind === 'tool');
  const controls = [...cards, ...tools];
  const foreground = paired.elements.filter((e, i) => !(e.bleed && (i === 0 || e.dim === 'play')));
  const busy = foreground.flatMap(e => boxes(e));
  const demand = ui.handDetail;
  let active: LayoutElement | null = null;
  let original: LayoutElement | null = null;
  for (const [i, owner] of controls.entries()) {
    const ask: NonNullable<HandDetail> = i < cards.length ? { card: i } : { tool: owner.name };
    const sheet = handDetail([...rest.elements], { file: rest, state }, ask);
    if (!sheet || sheet.role !== 'read' || !sheet.children?.length) return null;
    const isTool = 'tool' in ask;
    const fit = isTool ? caption(paired, sheet, busy) : sheet;
    if (!fit) return null;
    const box = boxes(fit)[0];
    if (!box || !inside(blockRect(lay, box), lay.safe)) return null;
    if (isTool) {
      if (busy.some(r => near(box, r, guard))) return null;
    } else {
      // A sheet may hide its own choice, never a whole adjacent column.
      if (boxes(owner).some(r => !inside(r, box)) || foreground.some(e =>
        e !== owner && boxes(e).some(r => near(box, r, 0)))) return null;
    }
    if (demand && JSON.stringify(demand) === JSON.stringify(ask)) {
      if (active) return null;
      active = fit;
      original = sheet;
    }
  }
  if (demand && !active) return null;
  const expected = original ? { ...rest, elements: [...rest.elements, original] } : rest;
  if (carried === file || carried.elements === file.elements || JSON.stringify(expected) !== JSON.stringify(carried)) return null;
  if (active) paired.elements.push(active);
  let issued = false;
  return { laid: paired, protect(page: Composed, frame: HandFrame) {
    if (issued || ui.handDetail !== demand || ui.handFocus != null || !frame.current(file, page)) return null;
    issued = true;
    return once(f, paired, page, frame, active);
  } };
}
