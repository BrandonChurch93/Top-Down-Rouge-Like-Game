// 037:6, 038, 056. H10 can retire the lesson's strip, not the combat
// rows. Reframe only the fresh ordinary hand, never a held source or
// the Banish prompt above it.
import type { State } from '../sim/contract/index';
import { bindHud, bossStands, each } from './bind';
import { lowerHandForLesson } from './binders/first-hand-lesson';
import { handCards } from './binders/hand-parts';
import { uprightCarrier } from './binders/level_up';
import { takesPress } from './compose';
import { formMoment, HAND_STANDARD, runScreen } from './flow';
import { HAND_DEPTHS } from './hand-moment';
import inputs from './lay-hand.inputs.json';
import { firstCarrier, unitEntrance } from './lay-nave';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { LiveLesson, type RunUiFacts } from './run-moments';
import { layoutWindow, referenceSize } from './window-rule';

const top = (e: E) => e.box![1]!;
const bottom = (e: E) => top(e) + e.box![3]!;

// Native zero-inset phones already have a carrier. Accept the same CSS
// window at 1x only with its own full layout, not a scaled reference.
function zeroPhone({ window: win, layout: lay }: NonNullable<ReturnType<typeof LiveLesson.geometry>>) {
  if (win.deviceScale !== 1) return uprightCarrier(win, lay) === 'zero';
  const family = 'upright_phone', ref = referenceSize(family);
  if (!win.touch || win.name !== null || win.width !== ref.width || win.height !== ref.height
      || lay.family !== family || lay.scale !== 1 || lay.pxPerUnit !== 1
      || lay.widthPx !== win.width || lay.heightPx !== win.height) return false;
  const rule = layoutWindow(win);
  return rule.family === family && rule.scale === lay.scale && rule.pxPerUnit === lay.pxPerUnit
    && (['top', 'right', 'bottom', 'left'] as const).every(k => win.insets[k] === 0 && lay.insetsPx[k] === 0)
    && (['x', 'y', 'width', 'height'] as const).every(k => lay.block[k] === rule.block[k] && lay.safe[k] === rule.safe[k]);
}

// On a portrait tablet the hand is centred in a narrower block, but the
// combat rows stay pinned to the safe area. Require the full height fit
// and the actual window rule, whether the deal started here or resumed.
function portraitTablet({ window: win, layout: lay }: NonNullable<ReturnType<typeof LiveLesson.geometry>>) {
  const { safe, block } = lay;
  if (!win.touch || win.name !== null || win.deviceScale !== 1 || win.width >= win.height
      || lay.family !== 'upright_phone' || lay.scale <= 1 || lay.pxPerUnit !== lay.scale
      || lay.widthPx !== win.width || lay.heightPx !== win.height
      || Object.values(win.insets).some(n => n !== 0) || Object.values(lay.insetsPx).some(n => n !== 0)
      || Math.abs(block.height - safe.height) > Number.EPSILON * safe.height
      || block.x < safe.x || block.x + block.width > safe.x + safe.width) return false;
  const rule = layoutWindow(win);
  return rule.family === lay.family && rule.scale === lay.scale
    && (['x', 'y', 'width', 'height'] as const).every(k => block[k] === rule.block[k] && safe[k] === rule.safe[k])
    && layoutWindow({ ...win, width: win.height, height: win.width }).family === 'ipad';
}

export function uprightGear(source: LayoutFile, page: LayoutFile, state: State, ui: RunUiFacts,
  route: 'legacy' | 'live' | 'driven' = 'legacy', flashing?: string): LayoutFile {
  const h = state.run.overlay, m = ui.handMoment, mode = ui.handMode;
  const entering = m?.name === 'entrance';
  if (h?.kind !== 'hand' || (h.handNo !== 1 && h.handNo !== 2) || h.op !== 1 || h.cards.length !== 3
      || state.xp.handsShown !== h.handNo || state.xp.level !== h.level || state.xp.handQueue.length
      || state.run.pause || state.run.frozen || state.run.end || bossStands(state)
      || ui.controllerLost || ui.handDetail || ui.handLessonBefore || ui.lesson?.device !== 'touch'
      || (ui.handChain && (ui.handChain.from !== 1 || ui.handChain.to !== 1))
      || (m && (m.before || m.chosen !== null || m.parts.swap !== null || m.parts.flight != null || m.parts.slotLit
        || (entering ? m.by !== null || m.parts.cards.length !== h.cards.length || m.parts.cards.some(c => c.fall || c.pulse !== null)
          : m.name !== 'rest' || m.parts.tools !== 1 || m.stage.centre !== 0
            || !m.parts.cards.every(c => c.light === 1 && c.rise === 1 && !c.fall && c.pulse === null))))
      || (mode !== 'pick' && mode !== 'hold' && mode !== 'banish')
      || source.elements === page.elements || 'lessonLane' in source) return page;

  const live = LiveLesson.geometry(ui.lesson, state, ui), family = source.shape;
  if (!live) return page;
  const pct = live.textPct, question = h.banishAsk !== null, { id, moment } = runScreen(state, ui);
  const reference = uprightCarrier(live.window, live.layout) === 'reference';
  // The ordinary 100% hand loses its strip to the lesson too. Keep the
  // field's own pins; the fitted presenter still receives stock.
  const livePhone = route === 'live' && m != null && live.window.deviceScale === 1 && zeroPhone(live);
  const liveFirst = h.handNo === 1 && (pct === 100
    ? route === 'live' && m != null && firstCarrier(live.window, live.layout) === 'zero'
    : livePhone && (pct === 125 || pct === 150));
  // A fresh second pick inherits the rack as it stands after the first
  // award. Keep the single-hand, unheld and input checks below for it.
  const returning = livePhone && h.handNo === 2 && pct === 100 && ui.handOpen == null;
  // Only these ordinary live picks can borrow the field before input opens.
  // No input permission comes from this layout; the app owns the gate.
  if (entering && (!(liveFirst || returning) || pct !== 100 || mode !== 'pick' || question || h.cards.some(c => c.held)
      || (ui.handOpen != null && ui.handOpen !== 0))) return page;
  const fieldFirst = liveFirst || (route === 'driven' && h.handNo === 1 && (pct === 125 || pct === 150));
  const tablet = route === 'live' && family === 'upright_phone' && pct === 125 && m != null
    && mode === 'pick' && !question && !ui.handFocus && ui.toolKeys === undefined
    && state.meta.capRow.name === 'ipad' && state.meta.start.firstRun && !state.meta.start.modelWay
    && portraitTablet(live);
  // Keep the original reference first deal. A missing frame alone cannot
  // authorize a driven page or a second deal. Never move a chain or redraw.
  if (route === 'driven' || !reference || h.handNo === 2) {
    if (h.level !== h.handNo + 1 || !ui.handChain || ui.handFocus
        || (!entering && !question && state.run.gateTick < h.inputFrom)
        || (h.handNo === 2 && (mode !== 'pick' || question || h.cards.some(c => c.held)))) return page;
    if (route === 'driven') {
      if (m != null || (pct !== 100 && !fieldFirst)
          || !reference || live.window.name !== 'phoneUpright') return page;
    } else if (!tablet && !liveFirst && !returning && (route !== 'live' || pct !== 150 || !m || !zeroPhone(live))) return page;
  }
  if (h.banishAsk !== null) {
    // Answering switches off the tool immediately. Until the next step
    // the question still covers the same open card, even on a fresh draw.
    const replying = fieldFirst && mode === 'pick' && ui.handOpen === h.banishAsk;
    if ((mode !== 'banish' && !replying) || !h.cards[h.banishAsk]?.isNew) return page;
  }
  if (!moment || id !== (question ? 'banish_confirm' : HAND_STANDARD.id)
      || moment !== (question ? 'banish_new' : mode === 'pick' ? HAND_STANDARD.moment : 'hand_pick_' + mode)) return page;
  const native = loadedLayout(id, formMoment(id, moment, family, pct), family, pct);
  if (!native || (source !== native && JSON.stringify(source) !== JSON.stringify(native))) return page;
  if (entering && liveFirst && live.layout.pxPerUnit === 1 && flashing !== undefined) {
    const posed = unitEntrance(page, source, state, ui, live.window, live.layout, flashing);
    if (posed) return posed;
  }
  const hud = loadedLayout('hud', 'hud_wave', family, pct);
  if (!hud || hud.shape !== family || hud.text_scale !== source.text_scale) return page;
  const wave = structuredClone(hud.elements);
  bindHud(wave, state);
  const gear = wave.filter(e => !e.hidden && /^(weapon|relic) slot /.test(e.name));
  if (gear.length !== 12 || gear.some(e => e.part !== 'slot.hud' || e.pin !== 'top_left' || !e.box)
      || [...each(gear)].some(e => e.clip || e.control || takesPress(e))) return page;

  const all = page.elements, ask = all.findIndex(e => e.dim === 'panel');
  if (question !== (ask >= 0)) return page;
  const end = question ? ask : all.length;
  const hand = all.slice(0, end).filter(e => e.name !== 'build strip');
  const shade = hand.find(e => e.dim === 'play'), panel = hand.find(e => e.name === 'panel');
  const head = panel?.children, crest = head?.find(e => e.name === 'panel head crest');
  const sprig = crest?.children?.find(e => e.part === 'panel.crest');
  const word = head?.find(e => entering ? e.depth === HAND_DEPTHS.rest : e.name === 'panel head word');
  const rule = head?.find(e => e.name === 'panel head rule');
  // handCards omits masked rows. Count all three during the stagger, but
  // never unmask or replace a drawn card (its opacity and pip are live).
  const cards = entering ? hand.filter(e => e.role === 'row' && e.name.startsWith('card ')) : handCards(hand);
  const tools = hand.filter(e => e.kind === 'tool');
  if (!shade || !panel?.box || !head || !crest?.box || !sprig?.box || !word?.box || !rule?.box
      || cards.length !== h.cards.length || tools.length !== inputs.tools.order.length) return page;

  // Only the narrow centre seal rises above the frame. Keep both
  // sprigs on its rim and move the title's depth marks with its rule.
  // Pinned homes start at safe.y; this unpinned frame starts at block.y.
  const { safe, block, pxPerUnit } = live.layout;
  const air = inputs.rule.rows_clear_pt, rim = Math.max(...gear.map(bottom)) + (safe.y - block.y) / pxPerUnit + air;
  const lift = -top(sprig), move = lift + crest.box[3]! + air - top(word);
  const start = rim + bottom(rule) + move, stop = Math.min(...tools.map(top));
  const body = hand.filter(e => cards.includes(e) || (!e.hidden && (e.part === 'plate.lesson' || e.name === 'pick step caption')));
  // Measure the same homes as at rest, not the moving bottom edge of
  // the last visible row. Apply the resulting translation to live boxes.
  let homes = cards;
  if (entering) {
    const base = structuredClone(source.elements);
    lowerHandForLesson(base, source, state, ui);
    homes = handCards(base);
    if (homes.length !== cards.length || homes.some(c => !c.box)) return page;
  }
  let first = Infinity, last = -Infinity;
  function measure(e: E, y: number): void {
    if (e.hidden) return;
    if (e.box) {
      first = Math.min(first, y + top(e));
      last = Math.max(last, y + bottom(e));
      y += top(e);
    }
    for (const k of e.children ?? []) measure(k, y);
  }
  for (const e of body) {
    const home = entering && homes[cards.indexOf(e)];
    measure(home ? { ...e, hidden: false, box: home.box } : e, 0);
  }
  const gap = (stop - start - (last - first)) / 2;
  if (!(gap >= air && Number.isFinite(gap))) return page;

  // Share untouched branches; the fitted route still owns the stock binding.
  const placed = (e: E, y: number): E => ({ ...e, box: e.box!.map((v, i) => i === 1 ? y : v) });
  const frame = placed(panel, rim);
  frame.box![3] = bottom(panel) - rim;
  frame.children = head.map(e => !e.box ? e : placed(e, e === crest ? lift : top(e) + move));

  // Both tablet deals need the combat pins behind the shade, not the
  // hand's level and health above it and a second strip inside the panel.
  // The 125% hand omits kills and the 150% hand has no pins. Replace, never append:
  // the clock stays out and the play shade covers Pause, not the gear.
  let field = hand.filter(e => e.pin || e === hand[0]);
  if (tablet || fieldFirst || returning || (livePhone && h.handNo === 2 && pct === 150)) {
    const ground = hand[0];
    const names = new Set([
      'experience bar', 'health bar', 'health', 'level plate', 'level seal', 'level', 'level seal star',
      'gold plate', 'gold icon', 'gold', 'kills plate', 'kills icon', 'kills', 'Pause',
    ]);
    const readings = wave.filter(e => names.has(e.name));
    if (!ground || ground.pin || ground === shade || readings.length !== names.size
        || new Set(readings.map(e => e.name)).size !== names.size
        || readings.some(e => !e.pin || !e.box || e.hidden || e.clip || e.dim)
        || readings.find(e => e.name === 'Pause')?.role !== 'pause') return page;
    field = [ground, ...readings];
  }
  // Leave the original centre above the shade for its own timed fade.
  const front = hand.filter(e => (!e.pin || (entering && e.pin === 'top')) && e !== hand[0] && e !== shade)
    .map(e => e === panel ? frame : body.includes(e) ? placed(e, top(e) + (start + gap - first)) : e);
  return { ...page, elements: [...field, shade, ...gear, ...front, ...all.slice(end)] };
}
