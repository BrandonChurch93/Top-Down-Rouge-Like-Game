// Shared tablet placement and slot lookup. Keep this below both the
// ordinary binder and the selectors that rebind a hand for comparison.
import type { tablet } from '../../../app/hand-terrace';
import { settingNumbers } from '../../../data/index';
import type { HandCard, State } from '../../../sim/contract/types';
import styles from '../../../data/ui/styles.json';
import { iconWidth } from '../../beside';
import { bindHud, bossStands, each, rankPlaces } from '../../bind';
import { compose, takesPress, type Composed } from '../../compose';
import { formMoment, HAND_STANDARD, runScreen } from '../../flow';
import { topFileOf } from '../../hud-top';
import { itemOf } from '../../item-art';
import { COMMITTED, lay as resolvePiece, wellOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement, type LayoutFile as File } from '../../layouts';
import { LiveLesson, type RunUiFacts } from '../../run-moments';
import { SLOT_PART } from '../../strip-words';
import { blockRect, designBox, layoutWindow, pinnedRect, referenceInsets, referenceSize, type Rect } from '../../window-rule';
import { nameOf, words } from '../../words';
import { handRoomPct } from '../first-hand-lesson';
import { FIRST, FIRST_CARD, platesOf } from '../teach_captions';

type E = LayoutElement;
export type Draw = Parameters<typeof tablet>[1];
export type Join = { ordinary: File; accepts?: (page: Composed) => boolean;
  displayed: Parameters<NonNullable<Draw['field']>>[3] };
const slot = /^(weapon|relic) slot \d+$/;
export const strip = (e: E) => e.name === 'build strip panel';
export const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const apart = (a: Rect, b: Rect, gap: number) => a.x >= b.x + b.width + gap || b.x >= a.x + a.width + gap
  || a.y >= b.y + b.height + gap || b.y >= a.y + a.height + gap;

export interface GeneratedHudTarget {
  /** Ring around the whole slot or readout, and destination of the picture. */
  about: number[];
  to: number[];
  pin: 'top_left' | 'top_right';
}

const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) > 0;

/**
 * A non-drawing lookup for the chosen card (frame.before in a chain). The
 * caller maps both boxes by their pin before interpolating from the card.
 * A chain may already hold the item; prefer its real place to a new hole.
 */
export function generatedHudTarget(
  elements: readonly LayoutElement[], state: State, card: HandCard,
): GeneratedHudTarget | null {
  const supply = card.kind === 'heal' || card.kind === 'gold';
  let target: LayoutElement | undefined;
  if (supply) {
    target = elements.find(e => visible(e) && (card.kind === 'heal' ? e.part === 'bar.health.track' : e.text_key === 'run.hud.gold'));
  } else {
    if (card.item === null) return null;
    const slots = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
    const held = slots.findIndex(s => s.item === card.item);
    if (held < 0 && !card.isNew) return null;
    const place = (held < 0 ? slots.length : held) + 1;
    target = elements.find(e => visible(e) && e.name === card.kind + ' slot ' + place);
  }
  if (!target?.box || (target.pin !== 'top_left' && target.pin !== 'top_right')) return null;
  const about = [...target.box];
  const [x, y, width, height] = about;
  if (supply) return { about, to: [x + (width - height) / 2, y, height, height], pin: target.pin };
  const art = target.children?.find(e => visible(e) && e.picture !== undefined)?.box;
  const to = art ? [x + art[0]!, y + art[1]!, art[2]!, art[3]!] : [...about];
  return { about, to, pin: target.pin };
}

// Driven hands have neither a presenter frame nor a touch receipt. They
// can still use the same wave and measured foreground as the live rest.
// Replace only the buried panel; no selection, input or lesson authority.
export function ordinaryTabletRows(selected: File, state: State, ui: RunUiFacts): File {
  const h = state.run.overlay, screen = runScreen(state, ui), chain = ui.handChain;
  if (h?.kind !== 'hand' || h.handNo !== FIRST || h.banishAsk !== null || h.cards.length !== 3
      || state.run.pause || state.run.end || state.run.frozen || state.xp.handQueue.length || bossStands(state)
      || state.xp.handsShown !== FIRST || state.xp.level !== h.level || (chain && (chain.from !== FIRST || chain.to !== FIRST))
      || ui.handMoment || ui.handLessonBefore || !ui.lesson || ui.controllerLost || ui.handMode !== 'pick' || ui.handOpen != null
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment) return selected;
  const live = LiveLesson.geometry(ui.lesson, state, ui), ref = referenceSize('ipad');
  if (!live || !live.window.touch || live.textPct !== handRoomPct() || live.layout.family !== 'ipad'
      || live.layout.scale !== 1 || live.layout.pxPerUnit !== ref.pxPerPt || live.window.deviceScale !== ref.pxPerPt
      || live.window.width !== ref.width * ref.pxPerPt || live.window.height !== ref.height * ref.pxPerPt
      || !equal(live.layout.safe, blockRect(live.layout, designBox('ipad')))) return selected;
  return replaceCovered(selected, { state, ...live }, []);
}

export function replaceCovered(selected: File, live: Ordinary | Draw, required: string[]): File {
  const hud = 'core' in live ? topFileOf(live.core.layout(), live.core.store.textSizePct())
    : topFileOf(live.layout, live.textPct);
  const roots = selected.elements;
  const panels = roots.filter(strip), panel = panels[0], dims = roots.filter(e => e.dim === 'play');
  if (!hud || hud.shape !== selected.shape || hud.text_scale !== selected.text_scale
      || !roots[0]?.bleed || dims.length !== 1 || panels.length !== 1 || !panel?.hidden || panel.part !== 'panel.frame'
      || roots.indexOf(panel) <= roots.indexOf(dims[0]!)
      || [...each(roots)].some(e => /^(weapon|relic) slot /.test(e.name) || (strip(e) && e !== panel))) return selected;
  return install(selected, live, hud, panel, dims[0]!, required);
}

// A CSS-pixel touch tablet can round the centred block's origin by
// half a pixel. Its pinned HUD still follows the unrounded safe box.
export function centredTablet({ window, layout }: Pick<Ordinary, 'window' | 'layout'>) {
  return window.touch && window.deviceScale === 1 && window.width > window.height
    && layout.family === 'ipad' && equal(layout, layoutWindow(window))
    && layout.block.width <= layout.safe.width && layout.block.height <= layout.safe.height;
}

// 037:6, 038:5, 056. An armed tool carries a different title and
// the question carries its own copy of that hand. Keep both away from
// the standard pick's lesson and contact selectors. No new input owner.
export function tabletToolRows(source: File, ordinary: File, state: State, ui: RunUiFacts,
  route: 'driven' | 'live'): File {
  const h = state.run.overlay, mode = ui.handMode, m = ui.handMoment;
  if ((mode !== 'hold' && mode !== 'banish' && !(route === 'live' && mode === 'pick'))
      || h?.kind !== 'hand' || h.handNo !== FIRST || h.op !== 1 || h.level !== FIRST + 1
      || h.cards.length !== 3 || h.cards.some(c => c.held || !c.item)
      || (h.banishAsk === null && state.run.gateTick < h.inputFrom)
      || state.run.pause || state.run.end || state.run.frozen || state.xp.handQueue.length || bossStands(state)
      || state.xp.handsShown !== FIRST || state.xp.level !== h.level || state.build.banished.length
      || ui.handChain?.from !== 1 || ui.handChain.to !== 1 || ui.controllerLost || ui.handLessonBefore
      || ui.handOpen != null || ui.handDetail || ui.handFocus || ui.lesson?.device !== 'touch') return ordinary;
  if (route === 'driven' ? m != null : !m || m.name !== 'rest'
      || m.step !== null || m.steps !== null || m.before || m.by !== null || m.chosen !== null
      || m.parts.swap !== null || m.parts.flight != null || m.parts.slotLit || m.parts.tools !== 1
      || m.stage.centre !== 0 || m.parts.cards.length !== h.cards.length
      || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null)) return ordinary;

  const live = LiveLesson.geometry(ui.lesson, state, ui), family = 'ipad', ref = referenceSize(family);
  if (!live || !live.window.touch || live.textPct !== handRoomPct() || live.layout.family !== family) return ordinary;
  // A resize retires the fitted touch receipt. The ordinary first lesson
  // still owns its plate; only replace the panel it buried, never the hits.
  if (mode === 'pick') {
    const { layout, window } = live;
    if (h.banishAsk !== null || (layout.scale === 1 && window.width === ref.width * window.deviceScale
        && window.height === ref.height * window.deviceScale) || !equal(layout, layoutWindow(window))
        || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, live.textPct)
        || 'lessonLane' in source || !equal(platesOf(ordinary.elements).flatMap(p => p.lines.map(l => l.text_key)), [FIRST_CARD]))
      return ordinary;
    return replaceCovered(ordinary, { state, ...live }, [FIRST_CARD]);
  }
  const centred = route === 'live' && h.banishAsk === null && centredTablet(live);
  if (!centred && (live.layout.scale !== 1 || live.layout.pxPerUnit !== ref.pxPerPt || live.window.deviceScale !== ref.pxPerPt
      || live.window.width !== ref.width * ref.pxPerPt || live.window.height !== ref.height * ref.pxPerPt
      || live.layout.widthPx !== live.window.width || live.layout.heightPx !== live.window.height
      || !equal(live.layout.safe, blockRect(live.layout, designBox(family))))) return ordinary;
  const refInsets = referenceInsets(family);
  if (!centred && (['top', 'right', 'bottom', 'left'] as const).some(k => live.window.insets[k] !== refInsets[k]
      || live.layout.insetsPx[k] !== refInsets[k] * ref.pxPerPt)) return ordinary;
  const ask = h.banishAsk, { id, moment } = runScreen(state, ui);
  if ((ask !== null && (mode !== 'banish' || !Number.isInteger(ask) || !h.cards[ask]?.isNew))
      || id !== (ask === null ? HAND_STANDARD.id : 'banish_confirm')
      || !moment || moment !== (ask === null ? 'hand_pick_' + mode : 'banish_new')
      || source !== loadedLayout(id, formMoment(id, moment, family, live.textPct), family, live.textPct)
      || ordinary.shape !== family || ordinary.screen_id !== id || ordinary.text_scale !== source.text_scale
      || source.elements === ordinary.elements || 'lessonLane' in source) return ordinary;
  const hud = topFileOf(live.layout, live.textPct), roots = ordinary.elements;
  const panels = roots.filter(strip), panel = panels[0], shades = roots.filter(e => e.dim), [shade, veil] = shades;
  if (!hud || hud.shape !== family || hud.text_scale !== source.text_scale || !roots[0]?.bleed
      || panels.length !== 1 || !panel || panel.part !== 'panel.frame' || panel.children?.[0]?.name !== 'build strip'
      || panel.children.length !== 1 || !shade || shade.dim !== 'play' || shade.hidden || roots.indexOf(panel) <= roots.indexOf(shade)
      || (ask === null ? shades.length !== 1 : shades.length !== 2 || veil?.dim !== 'panel'
        || roots.indexOf(veil) <= roots.indexOf(panel) || veil.hidden || veil.children
        || !equal(veil, source.elements.find(e => e.dim === 'panel')))
      || [...each(roots)].some(e => /^(weapon|relic) slot /.test(e.name) || e.part === 'plate.lesson'
        || (strip(e) && e !== panel))) return ordinary;

  // Account for a rounded block origin. Slide the three pieces
  // together by the least distance that clears the rightmost combat rim.
  const head = roots.filter(e => e.name.startsWith('title banner '));
  if (!equal(head.map(e => e.name), ['title banner plate', 'title banner word', 'title banner crest'])
      || !equal(head, source.elements.filter(e => e.name.startsWith('title banner ')))
      || head[0]?.part !== 'header.plate' || head[1]?.text_key !== 'run.card.pick_' + mode
      || head.some(e => !e.box || e.hidden || e.pin || roots.indexOf(e) >= roots.indexOf(panel))
      || [...each([...head, panel])].some(e => e.control || takesPress(e))) return ordinary;
  const right = Math.max(...hud.elements.filter(e => slot.test(e.name) && e.box).map(e => e.box![0]! + e.box![2]!));
  const shift = (live.layout.safe.x - live.layout.block.x) / live.layout.pxPerUnit;
  const dx = Math.max(0, right + shift + inputs.rule.rows_clear_pt - head[0]!.box![0]!);
  if (!Number.isFinite(right) || head.some(e => e.box![0]! + dx + e.box![2]! > designBox(family).x + designBox(family).width)) return ordinary;
  const elements = roots.map(e => head.includes(e) ? { ...e, box: e.box!.map((n, i) => i === 0 ? n + dx : n) } : e);
  const candidate = { ...ordinary, elements };
  const placed = install(candidate, { state, ...live, veil }, hud, panel, shade, ['run.card.pick_' + mode]);
  return placed === candidate ? ordinary : placed;
}

// Shared measured ink only. The callers establish their own distinct
// source, lesson and contact requirements.
type Ordinary = { state: State; veil?: E | undefined } & NonNullable<ReturnType<typeof LiveLesson.geometry>>;
export function install(selected: File, d: Draw | Ordinary, hud: File, panel: E, shade: E, required: string[],
  join?: Join, make?: (file: File) => Composed): File {
  const { state } = d, h = state?.run.overlay;
  const lay = 'core' in d ? d.core.layout() : d.layout, input = 'core' in d ? d.command() : null;
  if (!state || h?.kind !== 'hand') return selected;
  const k = lay.pxPerUnit, roots = selected.elements;
  const wave = structuredClone(hud.elements);
  bindHud(wave, state);
  const rows = wave.filter(e => slot.test(e.name));
  const counts = settingNumbers('slot_counts');
  const names = ['weapon', 'relic'].flatMap((name, i) =>
    Array.from({ length: counts[i]! }, (_, j) => name + ' slot ' + (j + 1)));
  if (!equal(rows.map(e => e.name), names) || wave.some(e => !e.hidden && /^weapon slot \d+ ready /.test(e.name))
      || state.build.weapons.length > counts[0]! || state.build.relics.length > counts[1]!) return selected;
  const boxes: Rect[] = [], air = inputs.rule.rows_clear_pt * k;
  for (const [i, e] of rows.entries()) {
    if (e.part !== SLOT_PART || e.pin !== 'top_left' || e.hidden || (e.opacity ?? 1) !== 1 || e.box?.length !== 4) return selected;
    const [x, y, width, height] = e.box;
    const r = pinnedRect(lay, { x, y, width, height }, e.pin);
    if (!inside(r, lay.safe) || boxes.some(b => !apart(r, b, air))) return selected;
    boxes.push(r);
    const held = i < counts[0]! ? state.build.weapons[i] : state.build.relics[i - counts[0]!];
    const art = e.children?.filter(c => c.picture);
    if (e.children?.some(c => {
      if (c.hidden || (c.opacity ?? 1) !== 1 || c.children?.length || !c.box || c.pin) return true;
      const [left, top, w, h] = c.box;
      return !inside({ x: left, y: top, width: w, height: h }, { x: 0, y: 0, width, height });
    })) return selected;
    if (held ? art?.length !== 1 || itemOf(art[0]!.picture!) !== held.item
      || rankPlaces(e).filter(p => p.state?.includes('filled')).length !== held.rank : !!e.children) return selected;
  }
  if (h.cards.some(card => !card.item || !generatedHudTarget(rows, state, card))) return selected;

  // Measure the actual foreground with all overhangs, including the
  // read, counts and pill. Only the field itself and its dim are behind.
  // Only the question's plain shade may span the homes. Measure its
  // panel and controls, and keep the shade in every full-page comparison.
  const veil = 'core' in d ? undefined : d.veil;
  const front = roots.filter((e, i) => i !== 0 && e !== shade && e !== panel && e !== veil);
  if ([...each(front)].some(e => e.part === SLOT_PART)) return selected;
  const picture = (elements: E[]) => compose({ ...selected, elements }, lay, {
    overScene: true, nameOf, words, scroll: {},
    ...('core' in d ? { shut: d.core.shut, deviceScale: d.core.window().deviceScale } : { deviceScale: d.window.deviceScale }),
    cut: id => !!COMMITTED.parts[id], iconWidth: (id, h) => iconWidth(COMMITTED, id, h),
    well: (id, r) => wellOf(COMMITTED, id, r),
  });
  const foreground = picture(front), ring = styles.focus_ring;
  const plain = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
  if (required.some(key => foreground.items.filter(v => v.kind === 'text' && v.alpha * v.color.alpha > 0
      && v.sizePx > 0 && plain(v.text) === plain(words(key)) && inside(v.rect, lay.safe)
      && (!v.clip || inside(v.rect, v.clip))).length !== 1)) return selected;
  const focus = air + (ring.offset + ring.gold_w + ring.dark_w) * k;
  if (!('core' in d)) {
    // 038:5 is a vertical margin across the entire row, including the
    // badges of cards that do not share a column with a HUD slot.
    const top = Math.max(...boxes.map(r => r.y + r.height)) + air;
    if (foreground.controls.some(c => c.id.startsWith('card:') &&
        [c.drawn, c.hit, ...c.over.map(v => v.rect)].some(r => r.y < top))) return selected;
  }
  if (boxes.some(r => foreground.items.some(v => v.alpha > 0 && !apart(r, v.rect, air))
      || foreground.controls.some(t => [t.hit, t.drawn, ...t.over.map(v => v.rect)].some(b => !apart(r, b, focus))))) return selected;
  const elements = roots.flatMap(e => e === panel ? rows : [e]);
  const native = picture(rows);
  if ((make || !('core' in d)) && (native.controls.length || native.items.some(v =>
    v.kind === 'text' || !(v.alpha > 0) || !inside(v.rect, lay.safe) || (v.clip && !inside(v.rect, v.clip))
    || (v.art ? !v.art.address : resolvePiece(COMMITTED, v.piece, v.rect).kind === 'stand_in')))) return selected;
  if (join) {
    if (!('core' in d) || !input) return selected;
    // The removed host is hidden. The rest of the foreground, including
    // every target, must still match on the actual sealed path. Check the
    // slot-only compose against that page, not a second candidate compose.
    const hasRows = (p: Composed) => {
      const parts = p.items.filter(v => v.kind !== 'text' && v.piece?.part === SLOT_PART);
      if (parts.length !== rows.length || parts.some((v, i) => v.alpha !== 1 || !equal(v.rect, boxes[i]))) return false;
      const first = p.items.indexOf(parts[0]!);
      return equal(p.items.slice(first, first + native.items.length), native.items);
    };
    if (native.controls.length || ((input.rest || input.touch?.on) && (!d.page || !hasRows(d.page)))) return selected;
    if (join.displayed && !join.displayed(hasRows)) return selected;
    join.accepts = page => hasRows(page) && equal(page.controls, foreground.controls);
    return { ...selected, elements };
  }
  const page = picture(elements);
  if (make && !equal(make({ ...selected, elements }).items, page.items)) return selected;
  const pieces = page.items.filter(v => v.kind !== 'text' && v.piece?.part === SLOT_PART);
  if (pieces.length !== rows.length || pieces.some((v, i) => v.alpha !== 1 || !equal(v.rect, boxes[i]))
      || !equal(page.controls, picture(roots).controls)) return selected;
  const start = page.items.indexOf(pieces[0]!);
  if (!equal(page.items.slice(start, start + native.items.length), native.items)
      || !equal([...page.items.slice(0, start), ...page.items.slice(start + native.items.length)],
        picture(roots.filter(e => e !== panel)).items)) return selected;
  return { ...selected, elements: structuredClone(elements) };
}
