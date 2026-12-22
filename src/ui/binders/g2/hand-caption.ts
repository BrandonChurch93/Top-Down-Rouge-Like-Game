// A private pass on the ordinary carried tablet, after bound, BEFORE
// keying and prepareHand. No independent credit, input or layout owner.
import type { Core } from '../../../app/core';
import { bound } from '../../bound';
import { pctOf } from '../../chest-extras';
import { compose, type ComposeOptions, type Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { RANK_WORDS } from '../../hand-moment';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../../layouts';
import { wordWidth } from '../../own-words';
import type { RunUiFacts } from '../../run-moments';
import { blockRect, type WindowLayout } from '../../window-rule';
import { nameOf, words } from '../../words';
import { oneOpen } from '../hand-detail';
import { handCards, handWhole } from '../hand-parts';
import type { Roomed } from './banner-room';

interface Draw {
  core: Core; state: ReturnType<Core['state']>; facts: RunUiFacts;
  room: Roomed; layout: WindowLayout; moment: RunUiFacts['handMoment'];
  view: unknown; flashing: string; options: ComposeOptions;
  earned?: true | 'reroll' | 'hold' | 'banish' | 'skip';
}

const tag = 'run.card.badge_new', label = 'run.card.rank_new';

// The word must really be drawn in this card's tag box, not just named
// on the element or present elsewhere on the page.
function printed(card: LayoutElement, badge: LayoutElement, file: LayoutFile, page: Composed, lay: WindowLayout) {
  if (!card.box || card.pin || card.clip || !badge.box || badge.clip || badge.hidden || !badge.part ||
      badge.text !== undefined || badge.icon || badge.children || !badge.size) return false;
  const [left, top] = card.box;
  const [x, y, width, height] = badge.box;
  const span = wordWidth(badge, file);
  if (span === null || !(span > 0 && width >= span && height > 0)) return false;
  const r = blockRect(lay, { x: left + x, y: top + y, width, height });
  const safe = lay.safe;
  if (r.x < safe.x || r.y < safe.y || r.x + r.width > safe.x + safe.width ||
      r.y + r.height > safe.y + safe.height) return false;
  const matches = page.items.filter(i => i.kind === 'text' && i.text === words(tag) && !i.clip &&
    i.sizePx > 0 && i.color.alpha > 0 && i.alpha > 0 && !i.fade && !i.ends &&
    i.rect.x === r.x && i.rect.y === r.y && i.rect.width === r.width && i.rect.height === r.height);
  if (matches.length !== 1) return false;
  // Like the carried credit check, refuse ink above the word. Never
  // assume transparency within a later piece of artwork.
  return !page.items.slice(page.items.indexOf(matches[0]) + 1).some(i => {
    if (!(i.alpha > 0)) return false;
    if (i.kind === 'text' ? !i.icon && !(i.color.alpha > 0 && i.text.trim()) :
        !i.piece && !i.art && !i.glow && !i.wash && !i.fill && !i.stroke) return false;
    const b = i.rect;
    return b.x < r.x + r.width && r.x < b.x + b.width && b.y < r.y + r.height && r.y < b.y + b.height;
  });
}

/**
 * 037:4 puts rank words on demand. The existing binder intentionally
 * gives New's badge place to Held, Found or higher-priority tags. Keep
 * the rank line unless the identical fact survives there, on this card.
 * Never remove rank changes or touch the separate pane or a read.
 */
export function bindHandCaption(original: LayoutFile, draw: Draw): LayoutFile {
  try {
    const { core, state, facts, room, layout, moment, view, flashing, options } = draw;
    const h = state?.run.overlay, screen = core.screen(), pct = core.store.textSizePct();
    // Hold changes the whole form, not just the held row. Its neighbours
    // still need the same test; the held row keeps its sole New below.
    const form = screen.moment;
    if (form !== HAND_STANDARD.moment && form !== 'hand_held_card') return original;
    if (!state || h?.kind !== 'hand' || h.banishAsk !== null || (h.handNo === 1 && h.op < 2) ||
        state.run.gateTick < h.inputFrom || state.run.end || state.run.pause || state.run.frozen ||
        !facts.lesson || facts.handMode !== 'pick' || facts.controllerLost || facts.handFocus ||
        (facts.handDetail && ('card' in facts.handDetail ? draw.earned !== true :
          typeof draw.earned !== 'string' || facts.handDetail.tool !== 'tool ' + draw.earned)) ||
        moment?.name !== 'rest' || moment !== facts.handMoment || state !== core.state() ||
        facts !== core.ui() || layout !== core.layout() || view !== core.view() || flashing !== core.flashing() ||
        core.fixed() || core.halted() || core.holding() || core.asking() || core.review !== null ||
        core.refused() !== null || core.formRefused() !== null || core.banner() !== null || core.fading() !== null ||
        screen.id !== HAND_STANDARD.id || layout.family !== 'ipad' ||
        (form === 'hand_held_card') !== h.cards.some(card => card.held) ||
        room.file !== loadedLayout(screen.id, form, layout.family, pct) ||
        room.file !== room.sibling(form) || room.file === original ||
        original.elements === room.file.elements || pctOf(original.text_scale) !== pct ||
        oneOpen(room.file.elements) || handWhole(original.elements) || !options.overScene ||
        options.deviceScale !== core.window().deviceScale || options.words !== words || options.nameOf !== nameOf ||
        !words(tag).trim() || words(tag) !== words(label)) return original;

    // The facts object lives across frames. Require the entire unaltered
    // binding, including rows, states, tag geometry and any lesson hosts.
    const current = bound(screen.id, room.file, state, facts, true, room.sibling, view, flashing);
    if (JSON.stringify(current) !== JSON.stringify(original)) return original;
    const rows = handCards(current.elements);
    if (rows.length !== h.cards.length || rows.some(row => !current.elements.includes(row))) return original;
    // Only the ordinary earn may carry a finger read. The entire covered
    // row stays native, including its concealed rank. The sheet's own New
    // is never evidence for a badge on this or any other card.
    const detail = facts.handDetail;
    const covered = detail && 'card' in detail ? detail.card : null;
    if (covered !== null) {
      const row = rows[covered];
      const sheets = current.elements.filter(e => e.role === 'read' && e.name.startsWith('detail card '));
      if (!row || sheets.length !== 1 || sheets[0].hidden || sheets[0].name !== 'detail ' + row.name) return original;
    }
    let page: Composed | undefined;
    const hide: LayoutElement[] = [];
    for (const [i, row] of rows.entries()) {
      if (i === covered) continue;
      const card = h.cards[i];
      if (!card.isNew || !card.item || card.held || card.item === state.meta.start.loan) continue;
      const children = row.children ?? [];
      const ranks = children.filter(e => RANK_WORDS.test(e.name));
      const tags = children.filter(e => e.text_key === tag);
      if (!tags.length) continue;
      const rank = ranks[0];
      if (ranks.length !== 1 || tags.length !== 1 || !tags[0].name.startsWith('badge ') ||
          rank.hidden || rank.text_key !== label || rank.text !== undefined || rank.icon || rank.part ||
          rank.children || rank.control) return original;
      page ??= compose(current, layout, options);
      if (!printed(row, tags[0], current, page, layout)) return original;
      hide.push(rank);
    }
    if (!hide.length) return original;
    // Only the fresh copy is changed. Keep indices, pips, grade, description,
    // mount line, partner and every other element in its original place.
    for (const rank of hide) rank.hidden = true;
    return current;
  } catch { return original; }
}
