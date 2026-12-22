// 037:6. A final pass on a freshly selected, still unmarked tablet rest.
// Not a selector or a receipt: the caller still owns contact provenance,
// key, prepareHand, kit readiness, seal, visibility and independent fallback.
import { bossStands, each } from '../../bind';
import { bound } from '../../bound';
import { pctOf } from '../../chest-extras';
import type { Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { topFileOf } from '../../hud-top';
import { loadedLayout, type LayoutFile as File } from '../../layouts';
import { blockRect, designBox, referenceSize } from '../../window-rule';
import { firstHandLesson, handRoomPct } from '../first-hand-lesson';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../teach_captions';
import { equal, install, strip, type Draw, type Join } from './hand-cloister-rows';

export { ordinaryTabletRows } from './hand-cloister-rows';

// No guessed grid or other Text size. The regular wave supplies both
// slot hosts and all their children, including the empty sites. This
// narrow pass does not claim boss, evolution, supply or chain pictures.
export function cloister(selected: File, d: Draw, hud: File | null): File {
  return place(selected, d, hud);
}

// The selectors have just matched ordinary against their own fresh bind.
// Only the detached audit needs to repeat that work and compose both pages.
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
