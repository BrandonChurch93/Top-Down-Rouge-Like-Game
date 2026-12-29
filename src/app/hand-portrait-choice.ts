import { views } from '../data/views';
import { bindHud, bossStands, each } from '../ui/bind';
import { arcadePickCue } from '../ui/binders/g2/hand-flight';
import { handCards } from '../ui/binders/hand-parts';
import { clerestoryLook, uprightCarrier } from '../ui/binders/level_up';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, lessonsOf } from '../ui/binders/teach_captions';
import { boundHandFrame } from '../ui/bound';
import { HAND_STANDARD } from '../ui/flow';
import { topFileOf } from '../ui/hud-top';
import { itemOf } from '../ui/item-art';
import handInputs from '../ui/lay-hand.inputs.json';
import { backReadings } from '../ui/lay-nave';
import { sidewaysCarrier } from '../ui/transept-reference';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../ui/layouts';
import { layoutWindow, referenceSize } from '../ui/window-rule';
import type { Core } from './core';

// Only the native phone. Other sizes can be using a different presenter.
function nativePhone(core: Core, family: 'upright_phone' | 'sideways_phone', text: number, density: number) {
  const win = core.window(), lay = core.layout(), ref = referenceSize(family);
  if (!win.touch || win.name !== null || win.deviceScale !== density
      || win.width !== ref.width * density || win.height !== ref.height * density
      || lay.family !== family || lay.scale !== 1 || lay.pxPerUnit !== density
      || lay.widthPx !== win.width || lay.heightPx !== win.height || core.store.textSizePct() !== text
      || core.windowPending() || core.banner() || core.review || core.fixed()) return false;
  const rule = layoutWindow(win);
  return rule.family === lay.family && rule.scale === lay.scale && rule.pxPerUnit === lay.pxPerUnit
    && (['top', 'right', 'bottom', 'left'] as const).every(k => win.insets[k] === 0 && lay.insetsPx[k] === 0)
    && (['x', 'y', 'width', 'height'] as const).every(k => lay.safe[k] === rule.safe[k] && lay.block[k] === rule.block[k]);
}

// A matching pair of incomplete strips isn't evidence of a destination.
// Require all twelve homes, including the empty one even for a calm ring.
function returnRack(elements: LayoutElement[]) {
  const slots = [...each(elements)].filter(e => e.part === 'slot.hud');
  return slots.length === 12 && new Set(slots.map(e => e.name)).size === slots.length
    && new Set(slots.map(e => JSON.stringify(e.box))).size === slots.length
    && slots.every(e => elements.includes(e) && /^(weapon|relic) slot [1-6]$/.test(e.name)
      && !e.hidden && !e.clip && !e.control && (e.opacity ?? 1) === 1 && e.pin === 'top_left'
      && e.box?.length === 4 && e.box.every(Number.isFinite) && e.box[2] > 0 && e.box[3] > 0);
}

// On the native sideways hand the kind is either over the picture or
// alongside it. Leave between the kind and name, then turn up outside
// the type. The pulsing frame leaves these child boxes stationary.
function aroundType(row: LayoutElement, art: LayoutElement, cue: LayoutElement, t: number, longThrow: boolean) {
  const kind = row.children?.find(e => e.style === 'ink_tag')?.box;
  const name = row.children?.find(e => e.style === 'ink_name')?.box;
  if (!kind || !name || !row.box || !art.box || !cue.box || cue.pin || !(t > 0 && t < 1)) return cue;
  const [left, top] = row.box, [ax, ay, size, height] = art.box;
  const x = left + ax, y = top + ay, gap = handInputs.rule.rows_clear_pt;
  const lane = Math.max(y, top + kind[1] + kind[3] + gap);
  const room = Math.min(size, top + name[1] - gap - lane);
  // The validated cue already interpolates to the actual HUD art in
  // block units. Recover its endpoint, never a slot or a sample offset.
  const smooth = (v: number) => v * v * (3 - 2 * v);
  const [bx, by, bw, bh] = cue.box, share = smooth(t);
  const end = size + (bw - size) / share;
  const across = (x - bx) / share + room - end;
  const up = lane - y + (y - by) / share;
  const wall = left + Math.min(kind[0], name[0]) - gap;
  const radius = Math.min(wall - (x + room - across), across / 2, up / 2);
  const dip = (lane - y) / size;
  if (height !== size || bw !== bh || end <= 0 || room < end || radius <= 0 || dip >= 1
      || (dip > 0 && ax < kind[0] + kind[2] + gap)) return cue;

  // The middle and right columns have farther to go. Enter in half
  // the dip time, accelerating left while still to the right of the tag.
  // Work in centres: the square fits anywhere along the horizontal leg.
  if (longThrow && dip > 0) {
    const startX = x + size / 2, startY = y + size / 2;
    const entryX = left + kind[0] + kind[2] + gap + room / 2, entryY = lane + room / 2;
    const targetX = x + room - across - end / 2, targetY = lane - up + end / 2;
    const corner = wall - room, run = entryX - corner;
    const dx = corner - targetX, dy = entryY - targetY, diagonal = Math.hypot(dx, dy);
    if (dx > 0 && dy > 0 && startX > entryX) {
      const lead = dip / 2, drop = Math.min(1, t / lead), glide = Math.max(0, (t - lead) / (1 - lead));
      const width = Math.min(bw, size + (room - size) * smooth(drop) + (end - room) * smooth(glide));
      // Integrate a linear ramp at each end of the glide. Match the
      // incoming velocity and brake to rest, spending the middle at pace.
      const ramp = 1 / 8, incoming = 2 * (startX - entryX) * (1 - lead) / lead;
      const pace = (run + diagonal - incoming * ramp / 2) / (1 - ramp);
      const distance = pace * glide
        + (pace - incoming) * (Math.max(0, ramp - glide) ** 2 - ramp ** 2) / (2 * ramp)
        - pace * Math.max(0, glide + ramp - 1) ** 2 / (2 * ramp);
      // Blend the two unit directions only once even the widest square
      // is clear. The tangent join can slow the centre but never speed it up.
      const bend = distance - run, r = Math.min(room / 2, diagonal);
      const turn = bend <= -r ? 0 : bend >= r ? bend : (bend + r) ** 2 / (4 * r);
      const cx = startX + (entryX - startX) * drop ** 2 - distance + turn * (1 - dx / diagonal);
      const cy = startY + (entryY - startY) * smooth(drop) - turn * dy / diagonal;
      return { ...cue, box: [cx - width / 2, cy - width / 2, width, width] };
    }
  }

  // With a side label, ease down inside the well until the square
  // fits through the gap. The same flight share drives both portions.
  const enter = dip ? smooth(Math.min(1, t / dip)) : 1;
  const travel = smooth(Math.max(0, (t - dip) / (1 - dip)));
  const side = size + (room - size) * enter + (end - room) * travel;
  // Trace the upper right corner. Round the join with a quadratic
  // tangent to both legs, entirely on the clear side of the wall.
  const distance = (across + up) * travel, bend = distance - across;
  const lift = bend <= -radius ? 0 : bend >= radius ? bend : (bend + radius) ** 2 / (4 * radius);
  // Rejoin the ordinary shrink without overshooting it or moving the centre.
  const width = dip ? Math.min(side, bw) : side, inset = (side - width) / 2;
  return { ...cue, box: [x + (room - end) * travel - distance + lift + inset,
    y + (lane - y) * enter - lift + inset, width, width] };
}

// Fitted offers put the art left of the name. A badge or the kind can
// still overhang the well. Measure that edge, including the open face
// where the kind and name share small_gold, rather than keying on style.
function aroundHeader(row: LayoutElement, art: LayoutElement, cue: LayoutElement, t: number, safeLeft: number) {
  if (!row.box || !art.box || !cue.box || cue.pin || !(t > 0 && t < 1)) return cue;
  const [left, top] = row.box, [ax, ay, size] = art.box, [x, y, w] = cue.box;
  const over = row.children?.flatMap(e => !e.hidden && e.text_key && e.box
    && e.box[1] + e.box[3] <= ay && e.box[0] < ax + size && e.box[0] + e.box[2] > ax ? [e.box] : [])
    .sort((a, b) => a[0] - b[0])[0];
  // Recover the centre and inset from the validated arcade cue. A clear
  // throw from the right already has the right pace and line.
  const share = t * t * (3 - 2 * t), end = size + (w - size) / share;
  const startX = left + ax + size / 2, startY = top + ay + size / 2;
  const targetX = startX + (x + w / 2 - startX) / share;
  const targetY = startY + (y + w / 2 - startY) / share;
  if (!over && startX >= targetX) return cue;

  const path = [[startX, startY]], gap = handInputs.rule.rows_clear_pt;
  let narrow = size;
  if (over) {
    // The outer gutter can be narrower than the final HUD art. Keep
    // the top edge level until clear, then restore the inset on approach.
    narrow = Math.min(size, left + over[0] - safeLeft - 2 * gap);
    const outside = left + over[0] - narrow / 2 - 1.5 * gap;
    path.push([outside, top + ay + narrow / 2]);
    if (outside < targetX) path.push([outside, top + over[1] - narrow / 2 - 1.5 * gap]);
  } else {
    // A clear well can still have a name immediately to its right.
    path.push([startX, top + ay - end / 2 - 2 * gap]);
  }
  // Coming back from the left, line up below the rack before rising
  // alongside the occupied neighbour. No slot or sample offset is assumed.
  if (path.at(-1)![0] < targetX) path.push([targetX, targetY + end * 1.5]);
  path.push([targetX, targetY]);
  const legs = path.slice(1).map(([x, y], i) => {
    const dx = x - path[i][0], dy = y - path[i][1], length = Math.hypot(dx, dy);
    return { length, ux: dx / length, uy: dy / length };
  });
  // Integrate a short acceleration and brake along the whole route.
  // Rounded hinges blend unit tangents without a stop at each bend.
  const ramp = 1 / 8, length = legs.reduce((sum, leg) => sum + leg.length, 0);
  const ease = (p: number) => (p - ramp / 2
    + (Math.max(0, ramp - p) ** 2 - Math.max(0, p + ramp - 1) ** 2) / (2 * ramp)) / (1 - ramp);
  const distance = length * ease(t);
  let cx = startX + legs[0].ux * distance, cy = startY + legs[0].uy * distance, at = distance;
  for (let i = 1; i < legs.length; i++) {
    const a = legs[i - 1], b = legs[i], r = Math.min(end / 4, a.length / 2, b.length / 2);
    at -= a.length;
    const turn = at <= -r ? 0 : at >= r ? at : (at + r) ** 2 / (4 * r);
    cx += (b.ux - a.ux) * turn;
    cy += (b.uy - a.uy) * turn;
  }
  let width = w;
  if (narrow < size) {
    const enter = Math.min(1, distance / legs[0].length);
    const leave = Math.max(0, Math.min(1, 1 + at / legs.at(-2)!.length));
    width = size + (narrow - size) * ease(enter) + (end - narrow) * ease(leave);
  } else if (!over) {
    // Finish shrinking before the vertical approach to the open slot.
    width = size + (end - size) * ease(Math.min(1, distance / (length - legs.at(-1)!.length)));
  }
  return { ...cue, box: [cx - width / 2, cy - width / 2, width, width] };
}

// The native upright Lance has two stacked tags and a kind over its
// well. Take the gap between the first two columns. Use the resting
// ink for both walls, even after the neighbouring face has fallen.
function pastRim(row: LayoutElement, next: LayoutElement, art: LayoutElement, cue: LayoutElement, t: number) {
  if (!row.box || !next.box || !art.box || !cue.box || cue.pin || !(t > 0 && t < 1)) return cue;
  const [ax, ay, size, height] = art.box, [x, y, w, h] = cue.box;
  const fromX = row.box[0] + ax + size / 2, fromY = row.box[1] + ay + height / 2;
  const above = (face: LayoutElement) => face.children?.flatMap(e =>
    !e.hidden && e.text_key && e.box && e.box[1] + e.box[3] <= ay ? [e.box] : []) ?? [];
  const own = above(row), other = above(next);
  if (!own.length || !other.length || height !== size || w !== h) return cue;
  const right = row.box[0] + Math.max(...own.map(b => b[0] + b[2]));
  const left = next.box[0] + Math.min(...other.map(b => b[0]));
  const gap = handInputs.rule.rows_clear_pt, lane = (right + left) / 2;
  const side = left - right - 2 * gap, radius = lane - fromX;
  const clear = row.box[1] + Math.min(...own.map(b => b[1])) - side / 2 - gap;

  // Undo only the interpolation, retaining the cue's validated HUD
  // inset and clock. Leave the final approach vertical over the vacancy.
  const smooth = (v: number) => v * v * (3 - 2 * v);
  const share = smooth(t), end = size + (w - size) / share;
  const toX = fromX + (x + w / 2 - fromX) / share;
  const toY = fromY + (y + h / 2 - fromY) / share;
  const aligned = toY + 2 * end;
  if (!(size > side && side > end && end > 0 && radius > 0 && fromY - radius > clear
      && clear > aligned && toX < lane)) return cue;

  // A quarter circle joins the upward leg tangentially. Lose width
  // on the way across, before rising past Weapon, not on the way back.
  const arc = radius * Math.PI / 2;
  const travel = (arc + fromY - radius - toY) * share;
  const angle = Math.min(travel / radius, Math.PI / 2), across = Math.sin(angle);
  const cy = fromY - radius * (1 - Math.cos(angle)) - Math.max(0, travel - arc);
  const rise = Math.max(0, clear - cy);
  const cx = fromX + radius * across + (toX - lane) * smooth(Math.min(1, rise / (clear - aligned)));
  const width = side + (size - side) * (1 - across) ** 2 + (end - side) * smooth(rise / (clear - toY));
  return { ...cue, box: [cx - width / 2, cy - width / 2, width, width] };
}

// On the first upright deal the Lance's New sits inside the face, above
// the well. Both row and flight are block-relative; the pill is row-local.
function keepNewAboveFlight(row: LayoutElement, flight: LayoutElement): LayoutElement {
  if (!row.box || row.hidden || row.clip || !row.children || !flight.box || flight.pin || !flight.picture) return row;
  const tags = row.children.filter(e => !e.hidden && e.text_key === 'run.card.badge_new');
  const tag = tags[0];
  if (tags.length !== 1 || tag.part !== 'pill.dark.plain' || !tag.box || tag.depth || tag.at_depth) return row;
  const [x, y, w, h] = flight.box, [dx, dy, width, height] = tag.box;
  const left = row.box[0] + dx, top = row.box[1] + dy;
  if (x + w <= left || x >= left + width || y + h <= top || y >= top + height) return row;
  // The flight is a picture, not a depth mark. Compose therefore defers
  // this single pill and its word to the end, retaining the row's fade.
  return { ...row, children: row.children.map(e => e === tag ? { ...tag, at_depth: flight.name } : e) };
}

// The tap has already been decided by the ordinary or fitted owner. Keep
// only the drawing that actually reached the glass, never a hit or seal.
// In particular a Banish round trip can retire the fitted three columns
// and leave one open row on a different part of the same phone.
export function portraitDeparture(core: Core, rest: LayoutFile, current: () => boolean) {
  const state = core.state(), hand = state?.run.overlay, ui = core.ui(), m = ui.handMoment;
  const layout = core.layout(), screen = core.screen(), open = ui.handOpen;
  const sideways = layout.family === 'sideways_phone';
  if (!state || hand?.kind !== 'hand' || hand.op !== FIRST || hand.banishAsk !== null
      || state.run.gateTick < hand.inputFrom || state.xp.handQueue.length || bossStands(state)
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment
      || (!sideways && layout.family !== 'upright_phone') || rest.shape !== layout.family || !core.window().touch
      || core.review || core.fixed() || core.banner() || ui.lesson?.device !== 'touch'
      || ui.handMode !== 'pick' || ui.handFocus || ui.handDetail || ui.controllerLost
      || m?.name !== 'rest' || m.before || m.parts.swap !== null || m.chosen !== null) return null;
  const returning = hand.handNo !== FIRST, pct = core.store.textSizePct();
  const fitted = sideways && (pct === 125 || pct === 150);
  // Both split-lesson hands submit at the phone's own density. Keep it
  // through the pick; singleDeal and the lesson checks identify the visit.
  const dense = sideways && pct === 100 && layout.pxPerUnit === referenceSize('sideways_phone').pxPerPt;
  const density = dense ? layout.pxPerUnit : 1;
  const native = () => sideways && !returning && pct === 100
    ? sidewaysCarrier(core) && core.store.textSizePct() === pct && !core.banner() && !core.review && !core.fixed()
    : nativePhone(core, sideways ? 'sideways_phone' : 'upright_phone', fitted ? pct : 100, density);
  // The joint plate spends both keys. The split plate defers tools
  // even though the core records the same first-hand offer for both.
  const joint = fitted && pct === 125;
  const expected = returning ? (joint ? [] : [CARD_TOOLS]) : (joint ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD]);
  const credited = (facts: ReturnType<Core['ui']>) => !!facts.lessonsSeen?.includes(FIRST_CARD) === returning
    && !!facts.lessonsSeen?.includes(CARD_TOOLS) === (returning && joint);
  if (sideways) {
    const lessons = lessonsOf(rest.elements);
    if (fitted ? open == null || !Number.isInteger(open) || !hand.cards[open] : open != null) return null;
    if (!native() || ui.toolKeys || ui.handLessonBefore
        || lessons.length !== expected.length || lessons.some((key, i) => key !== expected[i])
        || ((returning || fitted) && !credited(ui))
        || hand.cards.length !== 3
        || !rest.elements.some(e => e.name === 'head plate')) return null;
  }
  const singleDeal = (facts: ReturnType<Core['ui']>) => hand.handNo === (returning ? 2 : FIRST) && hand.level === hand.handNo + 1
    && state.xp.handsShown === hand.handNo && state.xp.level === hand.level && !state.run.pause
    && !state.run.frozen && !state.run.end && !bossStands(state) && hand.landedAt == null
    && facts.handChain?.from === 1 && facts.handChain.to === 1 && facts.handOpen === (fitted ? open : null)
    && facts.lesson?.device === 'touch' && hand.cards.length === 3 && new Set(hand.cards.map(c => c.item)).size === 3
    && hand.cards.every(c => c.item && (c.kind === 'weapon' || c.kind === 'relic') && c.isNew && !c.held && c.rank === FIRST)
    && native() && (!fitted || (credited(facts) && clerestoryLook(facts)
      && state.meta.start.firstRun && !state.meta.start.modelWay && state.meta.start.loan == null
      && state.build.weapons.length === hand.handNo && !state.build.relics.length
      && (!returning || hand.cards.every(c => c.kind === 'weapon'))));
  const nativeRack = returning || sideways;
  const requireSingle = returning || fitted || dense;
  if (nativeRack && ((requireSingle && !singleDeal(ui)) || ui.handLessonBefore || m.parts.flight != null || m.parts.slotLit
      || m.parts.tools !== 1 || m.stage.centre !== 0 || m.parts.cards.length !== hand.cards.length
      || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null))) return null;
  const turns = core.turnsLaid();
  const source = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, layout.family, pct);
  const hud = topFileOf(layout, pct);
  const start = rest.elements.findIndex(e => e.name === 'panel' || e.name === 'head plate');
  const shade = rest.elements.find(e => e.dim === 'play');
  if (!source || !hud || hud.text_scale !== rest.text_scale || start < 0 || !shade) return null;
  const wave = structuredClone(hud.elements.filter(e => e.pin));
  bindHud(wave, state);
  const slot = (e: LayoutElement) => /^(weapon|relic) slot /.test(e.name);
  const field = wave.filter(e => !slot(e)), gear = wave.filter(slot);
  const homes = (roots: LayoutElement[]) => roots.filter(e => !e.hidden && e.part === 'slot.hud')
    .map(e => [e.name, e.pin, e.box]);
  if (JSON.stringify(homes(gear)) !== JSON.stringify(homes(rest.elements))) return null;
  if (nativeRack && (rest.text_scale !== source.text_scale || rest.screen_id !== source.screen_id
      || !returnRack(gear) || !returnRack(rest.elements))) return null;
  for (const e of field) if (e.role === 'pause') e.state = 'dimmed';
  const body = structuredClone(rest.elements.slice(start).filter(e => e.part !== 'plate.lesson'
    && e.name !== 'build strip' && e.name !== 'pick step caption' && e.name !== 'hint shade'
    && !(fitted && e.name === 'hint')));
  const cards = hand.cards.slice(), rows = handCards(body);
  if (rows.length !== cards.length || rows.some((r, i) => !body.includes(r) || !r.box || r.pin
      || r.name !== 'card ' + cards[i].item || !cards[i].isNew || cards[i].held || cards[i].rank !== FIRST)) return null;
  if (fitted) {
    // The submitted gold rim, not a mutation badge or the last column,
    // identifies the open card. Never carry an inspection or a list pane.
    if (rows.some((r, i) => r.hidden || r.role !== 'row' || r.part !== (i === open ? 'card.frame.gold' : 'card.frame.default')
        || r.box![1] !== rows[0].box![1] || (i > 0 && rows[i - 1].box![0] + rows[i - 1].box![2] >= r.box![0])
        || r.children?.filter(e => !e.hidden && e.text_key === 'run.card.badge_new').length !== 1)
        || body.some(e => e.name === 'inspection' || e.name === 'card pane')
        || body.filter(e => e.kind === 'tool' && !e.hidden && !e.off && e.box).length !== handInputs.tools.order.length)
      return null;
    if (!state.build.weapons.every((weapon, i) => [gear, rest.elements].every(list =>
      list.find(e => e.name === 'weapon slot ' + (i + FIRST))?.children?.some(e =>
        !e.hidden && e.picture && itemOf(e.picture) === weapon.item)))) return null;
  }
  // Hidden siblings must not renumber the remaining card.
  if (!sideways) rows.forEach((r, i) => { r.control = 'card:' + i; });
  // Each fitted tool starts at its count plate. Reserve that lane even
  // while fading, before applying the hand binder's cubic fall (H2).
  const fallRoom = sideways ? body.filter(e => e.kind === 'tool' && !e.hidden && e.box)
    .reduce((top, e) => Math.min(top, e.box![1]), Infinity) - handInputs.rule.rows_clear_pt : null;
  const roots = [...field, { ...shade }, ...gear, ...body];
  const carrier = !sideways && !returning && pct === 100 ? uprightCarrier(core.window(), layout) : null;
  const firstUpright = carrier !== null;
  let launched = false;
  return (ordinary: LayoutFile, file: LayoutFile, touch: boolean): LayoutFile => {
    const now = core.ui(), f = now.handMoment;
    if (((!launched || fitted) && !touch) || source !== file || !current() || core.turnsLaid() !== turns || core.windowPending()
        || core.layout() !== layout || core.state() !== state || state.run.overlay !== hand
        || hand.op !== FIRST || hand.banishAsk !== null || state.xp.handQueue.length || now.controllerLost
        || now.handOpen !== open || now.handMode !== 'pick' || now.handDetail || now.handFocus
        || ordinary.shape !== rest.shape || ordinary.text_scale !== rest.text_scale
        || f?.name !== 'choice' || f.by !== 'pick' || f.chosen === null || f.parts.swap !== null
        || (open != null && f.chosen !== open) || f.before?.length !== cards.length
        || cards.some((c, i) => c !== hand.cards[i] || c !== f.before![i])) return ordinary;
    const index = f.chosen, chosen = rows[index];
    if (sideways && (returning || fitted)) {
      const due = now.handLessonBefore;
      const keys = returning ? expected : [FIRST_CARD, CARD_TOOLS];
      if (!keys.length ? due !== null : due?.moment !== (returning ? HAND_MOMENTS.second : HAND_MOMENTS.first)
          || due.keys.length !== keys.length || due.keys.some((key, i) => key !== keys[i])) return ordinary;
    }
    if (nativeRack) {
      if (!chosen || f.parts.slotLit !== core.options().reduceMotion || (requireSingle && !singleDeal(now))
          || (sideways && (!native() || now.toolKeys || now.lesson?.device !== 'touch'
            || state.run.pause || state.run.frozen || state.run.end || bossStands(state)))) return ordinary;
      const card = cards[index], held = card.kind === 'weapon' ? state.build.weapons : state.build.relics;
      const name = card.kind + ' slot ' + (held.length + FIRST);
      if (held.some(s => s.item === card.item) || ![gear, rest.elements].every(list => {
        const home = list.find(e => e.name === name);
        return home?.part === 'slot.hud' && !home.children && !home.picture;
      })) return ordinary;
    }
    // A fitted face can have two pictures ending in " art". Only the
    // offer, not its evolution partner, takes the trip to the vacant home.
    const art = chosen?.children?.filter(e => !e.hidden && e.picture && itemOf(e.picture) === cards[index].item);
    if (!chosen || art?.length !== 1) return ordinary;
    const cue = arcadePickCue(f, state, layout, gear, { ...chosen, children: art }, hud);
    if (!cue) return ordinary;
    if (sideways && f.parts.flight !== null && cue.length === 1)
      cue[0] = fitted ? aroundHeader(chosen, art[0], cue[0], f.parts.flight, layout.safe.x)
        : aroundType(chosen, art[0], cue[0], f.parts.flight, rows.length === 3 && index > 0);
    launched = true;
    const elements = boundHandFrame(roots, f, {
      steady: core.flashing() !== views.hitFlashMostPerS.order[0], separateFlight: true,
    });
    // The fitted reading rows stand outside the cards. Fade each reading
    // with its owner, not with the last surviving offer.
    const posed = rows.map(row => elements[roots.indexOf(row)]);
    if (fallRoom !== null) rows.forEach((row, i) => {
      const moved = posed[i], fall = f.parts.cards[i].fall;
      if (i === index || !fall || moved.hidden || !moved.box || !row.box) return;
      const [, y, , height] = row.box;
      const distance = Math.min(height / 4, fallRoom - y - height);
      if (distance > 0) elements[roots.indexOf(row)] = {
        ...moved, box: moved.box.map((v, axis) => axis === 1 ? y + distance * fall ** 3 : v),
      };
    });
    const painted = elements.map(e => {
      // Project as rows first, then retire the fitted touch targets without
      // changing their paint or carrying a grant into the choice.
      if (sideways && (e.role === 'row' || e.kind === 'tool')) return { ...e, role: 'read' };
      if (e.dim === 'play') return { ...e, light: f.parts.field };
      if (e.name === 'head plate' || e.name === 'head pill') return { ...e, opacity: f.stage.words?.light ?? 0 };
      // A fitted card's frame is a child. Let only that frame grow
      // with the pulse; the binder counter-translated all of its ink.
      if (e === posed[index] && e.box && !e.part && chosen.box && e.box[2] > chosen.box[2]) {
        const grow = e.box[2] - chosen.box[2];
        return { ...e, children: e.children?.map(k => k.name === 'face' && k.box
          ? { ...k, box: [k.box[0] - grow / 2, k.box[1] - grow / 2, k.box[2] + grow, k.box[3] + grow] } : k) };
      }
      const owner = e.name.startsWith('entry ') ? cards.findIndex(c => e.name === 'entry ' + c.item)
        : e.name === 'reading rail' || e.name.startsWith('rule ') ? index : -1;
      const row = posed[owner];
      return row ? { ...e, opacity: row.hidden ? 0 : row.opacity ?? 1 } : e;
    });
    if (firstUpright && cards[index].item === 'knight_lance' && f.parts.flight !== null && cue.length === 1) {
      if (carrier === 'zero' && index === 0 && rows.length === 3)
        cue[0] = pastRim(chosen, rows[1], art[0], cue[0], f.parts.flight);
      const at = roots.indexOf(chosen);
      painted[at] = keepNewAboveFlight(painted[at], cue[0]);
    }
    const backed = firstUpright ? backReadings(painted, rows, f.parts) : painted;
    return { ...ordinary, elements: [...backed, ...cue] };
  };
}
