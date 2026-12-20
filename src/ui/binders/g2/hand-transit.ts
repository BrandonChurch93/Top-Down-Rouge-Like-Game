// Detached reservation for a carried upright hand. No entrance interpolation:
// the first layout must be made BEFORE showing an interactive page. A host
// which already painted unshifted targets may not adopt it at rest.
import type { Core } from '../../../app/core';
import type { CisternDraw } from '../../../app/hand-cistern';
import type { HandFrame } from '../../../app/hand-submit';
import styles from '../../../data/ui/styles.json';
import { iconWidth } from '../../beside';
import { bound } from '../../bound';
import { pctOf } from '../../chest-extras';
import { compose, takesPress, type Composed, type Control } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { COMMITTED, wellOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from '../../layouts';
import { linesTold } from '../../line-break';
import { needOf, wordWidth } from '../../own-words';
import { capsOf } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { blockRect, designBox, textScales, type Rect } from '../../window-rule';
import { nameOf, words } from '../../words';
import { firstHandLesson, handRoom, handRoomPct } from '../first-hand-lesson';
import { handDetail } from '../hand-detail';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';

const family = 'upright_phone';
const clear = inputs.rule.rows_clear_pt;
const ring = styles.focus_ring;
const halo = ring.offset + ring.dark_w + ring.gold_w;
const shown = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
const foot = (r: Rect) => r.y + r.height;
const right = (r: Rect) => r.x + r.width;
const inside = (r: Rect, b: Rect) => r.width > 0 && r.height > 0 && r.x >= b.x && r.y >= b.y
  && right(r) <= right(b) && foot(r) <= foot(b);
const near = (a: Rect, b: Rect, gap: number) => a.x < right(b) + gap && b.x < right(a) + gap
  && a.y < foot(b) + gap && b.y < foot(a) + gap;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const regions = (c: Control) => [c.hit, c.drawn, ...c.over.filter(i => i.alpha > 0).map(i => i.rect)];
const bindings = (p: Composed) => p.controls.map(({ over: _ink, ...target }) => target);

// Measure descendants even outside the parent (tags, count, Skip payout).
// Depth-only marks without boxes lay nothing. The panel itself is ground;
// its crest, title, pointed rule and every other child are not.
function pieces(e: E, x = 0, y = 0): Rect[] {
  if (!shown(e)) return [];
  const [dx, dy, width, height] = e.box ?? [0, 0, 0, 0];
  x += dx; y += dy;
  return [...(e.box ? [{ x, y, width, height }] : []),
    ...(e.children ?? []).flatMap(k => pieces(k, x, y))];
}

function measure(lesson: LayoutFile, key: string) {
  const units = platesOf(lesson.elements);
  if (units.length !== 1) return null;
  const { plate, lines } = units[0]!, line = lines[0];
  if (lines.length !== 1 || !line?.box || !plate.box || !lesson.elements.includes(plate)
    || plate.part !== 'plate.lesson' || plate.children?.length !== 3 || !plate.children.includes(line)
    || [plate, ...plate.children].some(e => !shown(e) || !e.box || e.pin || e.clip || e.depth || takesPress(e))
    || plate.children.some(e => e.children?.length || (e !== line && e.part !== 'plate.lesson.stud'))
    || line.style !== 'small_bold' || !line.scales || line.text_key !== key || line.text !== undefined) return null;
  const [box, ...kids] = pieces(plate);
  if (!box || !kids.every(k => inside(k, box))) return null;
  const text = words(key), need = needOf(line, lesson);
  const linesShown = linesTold(line, lesson, text) ?? [text];
  const caps = capsOf(sizeAt(line, lesson), styles.styles.small_bold.weight);
  if (!caps || !need || need.height > line.box[3] || need.lines !== linesShown.length
    || linesShown.length > (line.lines ?? 1) || plain(linesShown.join(' ')) !== text
    || linesShown.some(s => (wordWidth(line, lesson, s) ?? Infinity) > line.box![2])) return null;
  const copy = structuredClone(plate);
  if (linesShown.length > 1) {
    // capsOnPlates centres a multi-line block by its ink. Give that
    // block its full measured line room about the same centre, leaving
    // the plate's air outside the word box for the composer's offset.
    const child = copy.children?.[plate.children.indexOf(line)];
    if (!child?.box || !same(child, line) || line.box.length !== 4 || !line.box.every(Number.isFinite)
      || linesShown.length !== line.lines || !(need.height > 0 && need.height <= line.box[3])) return null;
    const [, y, width, height] = line.box;
    child.box[1] = y + (height - need.height) / 2;
    child.box[3] = need.height;
    if (child.box[1] < y || child.box[1] + child.box[3] > y + height || child.box[2] !== width
      || sizeAt(child, lesson) !== sizeAt(line, lesson) || !same(needOf(child, lesson), need)
      || !same(linesTold(child, lesson, text), linesShown)) return null;
  }
  return { plate: copy, box, inset: line.box[1] + (line.box[3] - caps) / 2, linesShown, size: sizeAt(line, lesson) };
}

function paint(c: Core, file: LayoutFile) {
  return compose(file, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
}

// Synchronous geometry ownership, never proof of submission. Keep the
// host page, not its depth-tagged layout. The real frame goes stale as rays
// turn even at rest; that must NOT move the finger or renew that receipt.
export interface TransitPage {
  page: Composed;
  frame: HandFrame | null;
  owns?: (shown: TransitPage, c: Core, source: LayoutFile, dy: number) => boolean;
}
export interface TransitDraw extends CisternDraw {
  /** null only if no page of this deal has been presented. */
  previous: TransitPage | null;
}
type Offer = {
  laid: LayoutFile;
  defer: boolean;
  standing: ((page: Composed, frame: HandFrame) => TransitPage | null) | null;
};
function owner(c: Core, source: LayoutFile, by: number, next: Composed) {
  const state = c.state()!, lay = c.layout(), hand = state.run.overlay;
  if (hand?.kind !== 'hand') return null;
  const { handNo, op } = hand, cards = hand.cards.slice();
  const targets = JSON.stringify(bindings(next));
  const owns = (now: Core, file: LayoutFile, dy: number) => {
    const h = now.state()?.run.overlay;
    return c === now && source === file && by === dy && state === now.state() && lay === now.layout()
      && h?.kind === 'hand' && h.handNo === handNo && h.op === op && cards.length === h.cards.length
      && cards.every((card, i) => card === h.cards[i]);
  };
  return (page: Composed, frame: HandFrame): TransitPage | null => {
    if (!owns(c, source, by) || !frame.current(source, page) || targets !== JSON.stringify(bindings(page))
      || !same(page.items, next.items)) return null;
    const saved = JSON.stringify(page);
    return Object.freeze({ page, frame, owns: (shown: TransitPage, now: Core, file: LayoutFile, dy: number) =>
      shown.page === page && shown.frame === frame && owns(now, file, dy) && saved === JSON.stringify(page) });
  };
}

function continuity(draw: TransitDraw, next: Composed, by: number) {
  const { previous, core, room, contact, facts } = draw;
  if (previous === null) return contact === null && !facts.handDetail && !facts.handFocus;
  if (!previous?.owns?.(previous, core, room.file, by) || contact === 'mixed') return false;
  // A new open choice AFTER release is stock one-open behaviour. The
  // common translation is fixed, even for that new layout.
  if (!contact) return !facts.handDetail || 'tool' in facts.handDetail;
  const { rest, taps, page, frame } = contact;
  if (!page || page !== previous.page || !frame || frame !== previous.frame
    || !same(bindings(page), bindings(next)) || taps.other(rest.pointer)) return false;
  const target = page.controls.find(t => t.id === rest.id);
  if (!target || target.unseen || target.enabled !== rest.enabled) return false;
  const detail = facts.handDetail;
  if (detail && ('card' in detail ? rest.id !== 'card:' + detail.card : target.name !== detail.tool)) return false;
  const tap = taps.waiting(rest.pointer);
  // A slide may already have dropped the tap. The target is still held.
  return !tap || (tap.id === rest.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
    && tap.x >= target.hit.x && tap.x < right(target.hit) && tap.y >= target.hit.y && tap.y < foot(target.hit));
}

/**
 * Immediately after bound. On refusal the original is returned by identity.
 * defer means do NOT replace a standing page while contact owns it: the
 * host must first cancel/disarm, never submit or grant on a retained page.
 * For a new page key before prepareHand, compose, check kit and seal normally.
 * Use standing only for geometry continuity of the page actually displayed.
 */
export function drawTransit(original: LayoutFile, draw: TransitDraw): Offer {
  const { core: c, state, facts: ui, view, flashing, room, previous, contact } = draw;
  const fallback: Offer = { laid: original, standing: null,
    defer: !!previous?.owns && (contact !== null || !!ui.handFocus || !!ui.handDetail) };
  const screen = c.screen(), lay = c.layout(), size = c.store.textSizePct(), h = state?.run.overlay;
  if (!state || h?.kind !== 'hand' || h.banishAsk !== null || state.run.gateTick < h.inputFrom
    || ui !== c.ui() || state !== c.state() || view !== c.view() || flashing !== c.flashing()
    || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
    || c.fixed() || c.halted() || c.holding() || c.asking() || c.refused() !== null || c.review !== null
    || c.formRefused() !== null || c.banner() !== null || c.fading() !== null || state.run.pause !== null
    || state.run.frozen || state.run.end !== null || ui.controllerLost || ui.handMode !== 'pick'
    || ui.lesson?.device !== 'touch' || !Array.isArray(ui.lessonsSeen) || ui.handLessonBefore != null
    || (ui.handMoment !== undefined && ui.handMoment?.name !== 'rest') || ui.handChain?.from !== 1
    || ui.handChain.to !== state.xp.handQueue.length + 1 || ui.handOpen == null || !h.cards[ui.handOpen]
    || contact === 'mixed' || lay.family !== family || size !== pctOf(Math.max(...textScales()))
    || !c.window().touch || lay.scale !== 1 || !inside(lay.block, lay.safe)) return fallback;
  const due = firstHandLesson(state, ui);
  if (!due) return fallback;
  const first = due.moment === HAND_MOMENTS.first, key = first ? FIRST_CARD : CARD_TOOLS;
  if (!due.keys.includes(key) || (!first && (due.moment !== HAND_MOMENTS.second || due.keys.length !== 1))) return fallback;
  const held = (m: string) => loadedLayout(screen.id, m, family, size);
  const file = held(screen.moment);
  const lesson = loadedLayout(screens[0], due.moment, family, size);
  const reference = loadedLayout(screens[0], due.moment, family, handRoomPct());
  if (!file || !lesson || !reference || room.file !== file || original === file || original.elements === file.elements
    || file.shape !== family || file.text_scale !== lesson.text_scale || pctOf(file.text_scale) !== size
    || reference.text_scale !== textScales()[0] || reference.shape !== family || lesson.shape !== family
    || platesOf(original.elements).length) return fallback;
  let missing = false;
  const sibling = (m: string) => {
    const ready = held(m);
    if (ready && room.sibling(m) === ready) return ready;
    missing = true;
    return null;
  };
  const fresh = bound(screen.id, file, state, ui, true, sibling, view, flashing);
  if (missing || !same(fresh, original)) return fallback;
  const unit = measure(lesson, key);
  if (!unit) return fallback;
  const { plate, box, inset } = unit;
  const laid = structuredClone(fresh);
  // Keep the true moment, focus and open index. Only lift off the last
  // on-demand sheet to re-lay it against the actual reserved stack.
  const ask = ui.handDetail ?? (ui.handFocus && 'tool' in ui.handFocus ? ui.handFocus : null);
  const old = ask ? laid.elements.pop() : null;
  if (ask && (!old || old.role !== 'read' || !old.name.startsWith('detail '))) return fallback;
  const [field, dim, ...rest] = laid.elements.filter(shown);
  const hosts = rest.filter(e => e.box || !e.depth);
  const [panel, ...body] = hosts;
  const cards = body.filter(e => e.role === 'row'), tools = body.filter(e => e.kind === 'tool');
  if (!field?.bleed || dim?.dim !== 'play' || panel?.part !== 'panel.frame' || !panel.children?.length
    || hosts.some(e => e.pin || e.clip || !e.box) || cards.length !== h.cards.length || !cards.length
    || cards.length + tools.length !== body.length || tools.length !== inputs.tools.order.length
    || tools.some(t => !t.children?.some(k => shown(k) && k.part?.startsWith('badge.count')))
    || cards.some(e => e.box![0] !== box.x || e.box![2] !== box.width)) return fallback;
  const [surface, ...head] = pieces(panel);
  const row = cards.flatMap(e => pieces(e)), lower = tools.flatMap(e => pieces(e));
  const top = Math.min(...row.map(r => r.y)), end = Math.max(...row.map(foot));
  const ceiling = Math.max(...head.map(foot)), floor = Math.min(...lower.map(r => r.y));
  const gap = first ? handRoom(reference) : clear;
  if (!surface || !gap || gap < clear || Math.max(...lower.map(foot)) > foot(surface)) return fallback;
  // First: reserve the Text 100 tag gap, balancing head-to-cap and
  // foot-to-count air. Later: spend ONLY existing air between the last
  // projecting card piece and the topmost part of the round controls.
  const slack = floor - ceiling - (end - top) - gap - box.height;
  const by = first ? Math.round((ceiling + (slack - inset) / 2 + box.height + gap - top) * 2) / 2 : 0;
  box.y = first ? top + by - gap - box.height : (end + floor - box.height) / 2;
  if (!inside(box, surface) || !inside(box, designBox(family)) || box.y < ceiling + clear
    || end + by + halo + clear > floor || (!first && (box.y < end + clear || foot(box) + clear > floor))) return fallback;
  for (const card of cards) card.box![1] += by;
  plate.box![1] = box.y;
  const face = blockRect(lay, box), k = lay.pxPerUnit;
  // Second independent check in paint units. Exclude only the actual
  // full-window shade and bare panel frame, not even one of its children.
  const backing = paint(c, laid);
  if (!inside(face, lay.safe) || backing.controls.length !== body.length
    || backing.items.some(i => i.alpha > 0 && !(i.kind === 'rect' &&
      ((!i.piece && i.rect.width === lay.widthPx && i.rect.height === lay.heightPx)
        || (i.piece?.part === panel.part && same(i.rect, blockRect(lay, surface)))))
      && near(i.rect, face, clear * k))
    || backing.controls.some(t => near(t.hit, face, (halo + clear) * k)
      || regions(t).some(r => near(r, face, clear * k)))) return fallback;
  laid.elements.push(plate);
  if (ask) {
    const sheet = handDetail(laid.elements, { file: laid, state }, ask);
    if (!sheet?.box || sheet.name !== old?.name || !sheet.children?.length) return fallback;
    if (old?.wears !== undefined) sheet.wears = old.wears;
    if ('tool' in ask) {
      // The ordinary caption can sit directly on the second lesson.
      // Keep its entire face and contents, resting it above the lesson
      // over complete bottom rows instead of cutting across their text.
      const [x, y, w, height] = sheet.box;
      const safe = designBox(family);
      sheet.box[0] = Math.max(safe.x, Math.min(x, right(safe) - w));
      if (!first && y + height + clear > box.y) {
        const start = cards.map(e => Math.min(...pieces(e).map(r => r.y))).reverse()
          .find(t => t + height <= end);
        if (start === undefined || w > box.width) return fallback;
        const dx = (box.width - w) / 2, dy = (end - start - height) / 2;
        sheet.box = [box.x, start, box.width, end - start];
        for (const child of sheet.children) {
          if (!child.box) return fallback;
          child.box[0] += dx; child.box[1] += dy;
        }
      }
    }
    if (pieces(sheet).some(r => !inside(r, designBox(family)) || near(r, box, 0))) return fallback;
  }
  const page = paint(c, laid);
  if (!same(bindings(backing), bindings(page)) || !continuity(draw, page, by)) return fallback;
  const label = page.items.filter(i => i.kind === 'text' && i.alpha > 0 && plain(i.text) === words(key));
  const word = label[0];
  if (label.length !== 1 || word?.kind !== 'text' || word.clip || (word.fit ?? 1) < 1 || !inside(word.rect, face)
    || (unit.linesShown.length > 1 && (word.sizePx !== unit.size * k || !same(word.told, unit.linesShown)))
    || plain((word.told ?? [word.text]).join(' ')) !== words(key)
    || page.items.slice(page.items.indexOf(word) + 1).some(i => i.alpha > 0 && near(i.rect, face, 0))) return fallback;
  return { laid, defer: false, standing: owner(c, file, by, page) };
}
