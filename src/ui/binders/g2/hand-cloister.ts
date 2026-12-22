// 037:6. A final pass on a freshly selected, still unmarked tablet rest.
// Not a selector or a receipt: the caller still owns contact provenance,
// key, prepareHand, kit readiness, seal, visibility and independent fallback.
import type { tablet } from '../../../app/hand-terrace';
import { settingNumbers } from '../../../data/index';
import type { State } from '../../../sim/contract/index';
import styles from '../../../data/ui/styles.json';
import { iconWidth } from '../../beside';
import { bindHud, bossStands, each, rankPlaces } from '../../bind';
import { bound } from '../../bound';
import { pctOf } from '../../chest-extras';
import { compose, type Composed } from '../../compose';
import { HAND_STANDARD, runScreen } from '../../flow';
import { topFileOf } from '../../hud-top';
import { itemOf } from '../../item-art';
import { COMMITTED, lay as resolvePiece, wellOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile as File } from '../../layouts';
import { LiveLesson, type RunUiFacts } from '../../run-moments';
import { SLOT_PART } from '../../strip-words';
import { blockRect, designBox, pinnedRect, referenceSize, type Rect } from '../../window-rule';
import { nameOf, words } from '../../words';
import { firstHandLesson, handRoomPct } from '../first-hand-lesson';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../teach_captions';
import { generatedHudTarget } from './hand-hud';

type Draw = Parameters<typeof tablet>[1];
const slot = /^(weapon|relic) slot \d+$/;
const strip = (e: E) => e.name === 'build strip panel';
const equal = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const apart = (a: Rect, b: Rect, gap: number) => a.x >= b.x + b.width + gap || b.x >= a.x + a.width + gap
  || a.y >= b.y + b.height + gap || b.y >= a.y + a.height + gap;

// No guessed grid or other Text size. The regular wave supplies both
// slot hosts and all their children, including the empty sites. This
// narrow pass does not claim boss, evolution, supply or chain pictures.
export function cloister(selected: File, d: Draw, hud: File | null): File {
  return place(selected, d, hud);
}

// The selectors have just matched ordinary against their own fresh bind.
// Only the detached audit needs to repeat that work and compose both pages.
type Join = { ordinary: File; accepts?: (page: Composed) => boolean;
  displayed: Parameters<NonNullable<Draw['field']>>[3] };
export const cloisterField: NonNullable<Draw['field']> = (selected, d, ordinary, displayed) => {
  const hud = topFileOf(d.core.layout(), d.core.store.textSizePct());
  const result: Join = { ordinary, displayed };
  const laid = place(selected, d, hud, result);
  return laid === selected || !result.accepts ? null : { elements: laid.elements, accepts: result.accepts };
};

function place(selected: File, d: Draw, hud: File | null,
  join?: Join): File {
  const { core, state, facts, room, view, flashing } = d;
  const source = room.file, lay = core.layout(), pct = core.store.textSizePct(), screen = core.screen();
  const h = state?.run.overlay, m = facts.handMoment, input = d.command();
  if (!state || state !== core.state() || facts !== core.ui() || view !== core.view() || flashing !== core.flashing()
      || core.fixed() || core.halted() || core.holding() || core.asking() || core.review || core.banner() || core.fading()
      || core.refused() !== null || core.formRefused() !== null || !core.window().touch || facts.controllerLost
      || input.mixed || !input.fingerLast || input.lastDevice !== 'pointer' || facts.lesson?.device !== 'touch'
      || facts.handMode !== 'pick' || facts.handFocus != null || facts.handOpen != null
      || h?.kind !== 'hand' || h.banishAsk !== null || state.run.gateTick < h.inputFrom || state.run.frozen
      || state.run.pause !== null || state.run.end !== null || bossStands(state) || state.xp.handQueue.length
      || m?.name !== 'rest' || m.step !== null || m.steps !== null || m.chosen !== null || m.by !== null
      || m.before !== null || m.parts.swap !== null || m.parts.tools !== 1 || m.parts.cards.length !== h.cards.length
      || m.parts.cards.some(c => c.rise !== 1 || c.fall !== 0 || c.light !== 1 || c.pulse !== null)
      || lay.family !== 'ipad' || lay.scale !== 1 || lay.pxPerUnit !== core.window().deviceScale
      || !equal(lay.safe, blockRect(lay, designBox(lay.family))) || pct !== handRoomPct()
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || source !== loadedLayout(screen.id, screen.moment, lay.family, pct) || 'lessonLane' in source
      || selected === source || selected.elements === source.elements || selected.screen !== source.screen
      || selected.screen_id !== screen.id || selected.shape !== lay.family || pctOf(selected.text_scale) !== pct
      || !hud || hud !== topFileOf(lay, pct) || hud.shape !== lay.family || hud.text_scale !== selected.text_scale) return selected;
  const ref = referenceSize(lay.family), k = lay.pxPerUnit;
  if (lay.widthPx !== ref.width * k || lay.heightPx !== ref.height * k) return selected;
  const opening = h.handNo === FIRST, due = firstHandLesson(state, facts);
  const pair = [FIRST_CARD, CARD_TOOLS], plates = platesOf(selected.elements);
  if (opening) {
    if (!(h.op === FIRST || (h.op === FIRST + 1 && state.build.banished.length === 1))
        || (h.op === FIRST && !input.touch)
        || !equal(due?.keys, pair) || !equal(plates.flatMap(p => p.lines.map(l => l.text_key)), pair)
        || plates.some(p => p.plate.hidden || p.lines.some(l => l.depth !== undefined || l.hidden))) return selected;
    if (facts.handDetail || input.rest) {
      const on = input.touch?.on, demand = facts.handDetail;
      if (!d.page || !d.frame || !input.rest) return selected;
      if (input.touch === null) {
        const rest = input.rest;
        const matches = d.page.controls.filter(t => !t.unseen && t.id === rest.id);
        if (!join?.displayed || h.op !== FIRST + 1 || !rest.enabled || !rest.id.startsWith('card:')
            || matches.length !== 1 || !matches[0]?.enabled
            || (demand && (!('card' in demand) || rest.id !== 'card:' + demand.card))) return selected;
      } else if (!on || on.id !== input.rest.id || input.rest.pointer !== input.touch.pointer
          || (demand && ('card' in demand ? on.id !== 'card:' + demand.card : on.name !== demand.tool))) return selected;
    }
  } else if (h.handNo !== FIRST + 1 || h.op !== FIRST || due || plates.length || facts.handDetail || input.rest) return selected;

  // The only removable host is the exact freshly bound legacy panel.
  // In particular, never discard a foreign overlay nested in that host.
  if (join && !opening) return selected;
  const current = join?.ordinary ?? bound(screen.id, source, state, facts, true, room.sibling, view, flashing);
  const roots = selected.elements, panels = roots.filter(strip), panel = panels[0];
  const dim = roots.filter(e => e.dim === 'play');
  if (panels.length !== 1 || !panel || panel.part !== 'panel.frame' || !!panel.hidden !== opening
      || !equal(panels, current.elements.filter(strip)) || (!opening && !equal(current, selected))
      || dim.length !== 1 || dim[0]!.light !== m.parts.field || !roots[0]?.bleed
      || !equal(roots[0], current.elements[0]) || !equal(dim, current.elements.filter(e => e.dim === 'play'))
      || !equal(roots.filter(e => e.pin), current.elements.filter(e => e.pin))
      || [...each(roots)].some(e => /^(weapon|relic) slot /.test(e.name) || (strip(e) && e !== panel))) return selected;

  return install(selected, d, hud, panel, dim[0]!, opening ? pair : [], join);
}

// Visual only, before keying. The actual caller supplies either ordinary
// or its fresh Aisle pair. Only the lesson plates may differ between them.
export function openingRows(original: File, d: Draw, make: (file: File) => Composed, paired?: File) {
  const { core, state, facts, room, view, flashing } = d;
  const lay = core.layout(), pct = core.store.textSizePct(), h = state?.run.overlay, m = facts.handMoment;
  const source = room.file, ref = referenceSize(lay.family), k = lay.pxPerUnit;
  if (!state || core.state() !== state || facts !== core.ui() || core.view() !== view || core.flashing() !== flashing
      || h?.kind !== 'hand' || h.handNo !== FIRST || h.op !== (paired ? FIRST + 1 : FIRST)
      || h.cards.length !== 3 || h.banishAsk !== null || state.build.banished.length !== (paired ? 1 : 0)
      || state.run.gateTick < h.inputFrom || state.xp.handQueue.length || bossStands(state)
      || state.run.frozen || state.run.pause !== null || state.run.end !== null || facts.handMode !== 'pick'
      || lay.family !== 'ipad' || pct !== handRoomPct() || lay.scale !== 1 || k !== core.window().deviceScale
      || lay.widthPx !== ref.width * k || lay.heightPx !== ref.height * k
      || !equal(lay.safe, blockRect(lay, designBox(lay.family))) || !d.command().mixed || !core.handSubmittedPair()
      || m?.name !== 'rest' || m.step !== null || m.steps !== null || m.chosen !== null || m.by !== null
      || m.before !== null || m.parts.swap !== null || m.parts.tools !== 1 || m.parts.cards.length !== h.cards.length
      || m.parts.cards.some(c => c.rise !== 1 || c.fall !== 0 || c.light !== 1 || c.pulse !== null)
      || source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, lay.family, pct)
      || source !== room.sibling(HAND_STANDARD.moment) || original === source || 'lessonLane' in source
      || !equal(firstHandLesson(state, facts)?.keys, [FIRST_CARD, CARD_TOOLS])) return null;
  const hud = topFileOf(lay, pct);
  if (!hud || hud.shape !== lay.family || hud.text_scale !== source.text_scale) return null;
  const fresh = bound(HAND_STANDARD.id, source, state, facts, true, room.sibling, view, flashing);
  if (!equal(fresh, original) || fresh === source || fresh.elements === original.elements) return null;
  const host = paired ?? fresh, roots = host.elements, panels = roots.filter(strip), panel = panels[0];
  const plain = (file: File) => {
    const lessons = platesOf(file.elements).map(p => p.plate);
    return { ...file, elements: file.elements.filter(e => !lessons.includes(e)) };
  };
  if (paired && (paired === original || paired === source || !equal(plain(host), plain(fresh)))) return null;
  const dims = roots.filter(e => e.dim === 'play'), plates = platesOf(roots);
  const required = paired ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD];
  if (plates.length !== required.length || plates.some((p, i) => !roots.includes(p.plate) || p.plate.hidden
      || p.lines.length !== 1 || p.lines[0]!.text_key !== required[i] || p.lines[0]!.depth !== undefined)
      || !roots[0]?.bleed || dims.length !== 1 || dims[0]!.light !== m.parts.field
      || panels.length !== 1 || !panel?.hidden || panel.part !== 'panel.frame'
      || roots.indexOf(panel) <= roots.indexOf(dims[0]!)
      || [...each(roots)].some(e => /^(weapon|relic) slot /.test(e.name) || (strip(e) && e !== panel))) return null;
  const placed = install(host, d, hud, panel, dims[0]!, required, undefined, make);
  return placed === host ? null : placed;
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
  const hud = topFileOf(live.layout, live.textPct), roots = selected.elements;
  const panels = roots.filter(strip), panel = panels[0], dims = roots.filter(e => e.dim === 'play');
  if (!hud || hud.shape !== selected.shape || hud.text_scale !== selected.text_scale
      || !roots[0]?.bleed || dims.length !== 1 || panels.length !== 1 || !panel?.hidden || panel.part !== 'panel.frame'
      || roots.indexOf(panel) <= roots.indexOf(dims[0]!)
      || [...each(roots)].some(e => /^(weapon|relic) slot /.test(e.name) || (strip(e) && e !== panel))) return selected;
  return install(selected, { state, ...live }, hud, panel, dims[0]!, []);
}

// Shared measured ink only. The callers establish their own distinct
// source, lesson and contact requirements above.
type Ordinary = { state: State } & NonNullable<ReturnType<typeof LiveLesson.geometry>>;
function install(selected: File, d: Draw | Ordinary, hud: File, panel: E, shade: E, required: string[],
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
  const front = roots.filter((e, i) => i !== 0 && e !== shade && e !== panel);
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
