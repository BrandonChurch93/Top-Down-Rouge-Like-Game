import { views } from '../data/views';
import { bindHud, bossStands, each } from '../ui/bind';
import { arcadePickCue } from '../ui/binders/g2/hand-flight';
import { handCards } from '../ui/binders/hand-parts';
import { clerestoryLook, MUTATION_TAG } from '../ui/binders/level_up';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, lessonsOf } from '../ui/binders/teach_captions';
import { boundHandFrame } from '../ui/bound';
import { HAND_STANDARD } from '../ui/flow';
import { topFileOf } from '../ui/hud-top';
import { itemOf } from '../ui/item-art';
import handInputs from '../ui/lay-hand.inputs.json';
import { loadedLayout, type LayoutElement, type LayoutFile } from '../ui/layouts';
import { layoutWindow, referenceSize } from '../ui/window-rule';
import type { Core } from './core';

// Only the native phone. Other sizes can be using a different presenter.
function nativePhone(core: Core, family: 'upright_phone' | 'sideways_phone', text = 100) {
  const win = core.window(), lay = core.layout(), ref = referenceSize(family);
  if (!win.touch || win.name !== null || win.deviceScale !== 1 || win.width !== ref.width || win.height !== ref.height
      || lay.family !== family || lay.scale !== 1 || lay.pxPerUnit !== 1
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
  const returning = hand.handNo !== FIRST;
  const large = sideways && core.store.textSizePct() === 150;
  const native = () => nativePhone(core, sideways ? 'sideways_phone' : 'upright_phone', large ? 150 : 100);
  // The second sideways row carries the tools lesson alone. Its drawing
  // is not credit: the first lesson must already belong to the account.
  if (sideways) {
    const lessons = lessonsOf(rest.elements);
    if (large ? !returning || open !== hand.cards.length - 1 : open != null) return null;
    if (!native() || ui.toolKeys || ui.handLessonBefore
        || lessons.length !== 1 || lessons[0] !== (returning ? CARD_TOOLS : FIRST_CARD)
        || (returning && (!ui.lessonsSeen?.includes(FIRST_CARD) || ui.lessonsSeen.includes(CARD_TOOLS)))
        || hand.cards.length !== 3
        || !rest.elements.some(e => e.name === 'head plate')) return null;
  }
  const singleReturn = (facts: ReturnType<Core['ui']>) => hand.handNo === 2 && hand.level === 3
    && state.xp.handsShown === hand.handNo && state.xp.level === hand.level && !state.run.pause
    && !state.run.frozen && !state.run.end && !bossStands(state) && hand.landedAt == null
    && facts.handChain?.from === 1 && facts.handChain.to === 1 && facts.handOpen === (large ? open : null)
    && facts.lesson?.device === 'touch' && hand.cards.length === 3 && new Set(hand.cards.map(c => c.item)).size === 3
    && hand.cards.every(c => c.item && (c.kind === 'weapon' || c.kind === 'relic') && c.isNew && !c.held && c.rank === FIRST)
    && native() && (!large || (!core.options().reduceMotion && clerestoryLook(facts)
      && state.meta.start.firstRun && !state.meta.start.modelWay && state.build.weapons.length === 2
      && !state.build.relics.length && hand.cards.every(c => c.kind === 'weapon')));
  const nativeRack = returning || sideways;
  if (nativeRack && ((returning && !singleReturn(ui)) || ui.handLessonBefore || m.parts.flight != null || m.parts.slotLit
      || m.parts.tools !== 1 || m.stage.centre !== 0 || m.parts.cards.length !== hand.cards.length
      || m.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0 || c.pulse !== null))) return null;
  const pct = core.store.textSizePct(), turns = core.turnsLaid();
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
    && e.name !== 'build strip' && e.name !== 'pick step caption' && e.name !== 'hint shade'));
  const cards = hand.cards.slice(), rows = handCards(body);
  if (rows.length !== cards.length || rows.some((r, i) => !body.includes(r) || !r.box || r.pin
      || r.name !== 'card ' + cards[i].item || !cards[i].isNew || cards[i].held || cards[i].rank !== FIRST)) return null;
  if (large) {
    // Only carry the submitted one-open table. A detail pane, extra
    // mount, or a different rack must keep the ordinary presentation.
    const right = rows[rows.length - 1], edge = right.box![0];
    if (rows.some(r => r.hidden || r.role !== 'row' || r.part !== (r === right ? 'card.frame.gold' : 'card.frame.default')
        || (r !== right && r.box![0] + r.box![2] > edge)
        || !!r.children?.some(e => e.text_key === MUTATION_TAG) !== (r === right))
        || body.filter(e => e.kind === 'tool' && !e.hidden && !e.off && e.box).length !== handInputs.tools.order.length)
      return null;
    if (!state.build.weapons.every((weapon, i) => [gear, rest.elements].every(list =>
      list.find(e => e.name === 'weapon slot ' + (i + FIRST))?.children?.some(e =>
        !e.hidden && e.picture && itemOf(e.picture) === weapon.item)))) return null;
    // The complete picture exits left of the type and partner here.
    // The smaller layout needs a turn around its stacked header instead.
    const children = right.children ?? [];
    const art = children.find(e => e.picture && itemOf(e.picture) === cards[cards.length - 1].item)?.box;
    const bank = children.filter(e => e.style === 'ink_tag' || e.style === 'ink_name'
      || (e.picture && e.box !== art));
    if (!art || bank.length !== 3 || bank.some(e => !e.box || e.hidden
        || art[0] + art[2] + handInputs.rule.rows_clear_pt > e.box[0])) return null;
  }
  // Hidden siblings must not renumber the remaining card.
  if (!sideways) rows.forEach((r, i) => { r.control = 'card:' + i; });
  // Each fitted tool starts at its count plate. Reserve that lane even
  // while fading, before applying the hand binder's cubic fall (H2).
  const fallRoom = sideways ? body.filter(e => e.kind === 'tool' && !e.hidden && e.box)
    .reduce((top, e) => Math.min(top, e.box![1]), Infinity) - handInputs.rule.rows_clear_pt : null;
  const roots = [...field, { ...shade }, ...gear, ...body];
  let launched = false;
  return (ordinary: LayoutFile, file: LayoutFile, touch: boolean): LayoutFile => {
    const now = core.ui(), f = now.handMoment;
    if (((!launched || large) && !touch) || source !== file || !current() || core.turnsLaid() !== turns || core.windowPending()
        || core.layout() !== layout || core.state() !== state || state.run.overlay !== hand
        || hand.op !== FIRST || hand.banishAsk !== null || state.xp.handQueue.length || now.controllerLost
        || now.handOpen !== open || now.handMode !== 'pick' || now.handDetail || now.handFocus
        || ordinary.shape !== rest.shape || ordinary.text_scale !== rest.text_scale
        || f?.name !== 'choice' || f.by !== 'pick' || f.chosen === null || f.parts.swap !== null
        || (open != null && f.chosen !== open) || f.before?.length !== cards.length
        || cards.some((c, i) => c !== hand.cards[i] || c !== f.before![i])) return ordinary;
    const index = f.chosen, chosen = rows[index];
    if (sideways && returning) {
      const due = now.handLessonBefore;
      if (due?.moment !== HAND_MOMENTS.second || due.keys.length !== 1 || due.keys[0] !== CARD_TOOLS) return ordinary;
    }
    if (nativeRack) {
      if (!chosen || f.parts.slotLit !== core.options().reduceMotion || (returning && !singleReturn(now))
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
    if (sideways && !large && f.parts.flight !== null && cue.length === 1)
      cue[0] = aroundType(chosen, art[0], cue[0], f.parts.flight, rows.length === 3 && index > 0);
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
    return { ...ordinary, elements: [...painted, ...cue] };
  };
}
