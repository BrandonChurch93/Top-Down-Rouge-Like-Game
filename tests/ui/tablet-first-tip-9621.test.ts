// The two halves of the turn use different presenters. Comparing portrait
// to its own ordinary binding cannot tell us which instruction disappeared.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { filigree } from '../../src/app/hand-filigree';
import { tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import face from '../../src/ui/face-ink.json';
import { formMoment } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { baseUnder, capsOf } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED } from '../app/helpers';

const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && right(a) <= right(b) && foot(a) <= foot(b);
const crosses = (a: Rect, b: Rect) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);

function until(c: Core, done: () => boolean, chase = false) {
  const limit = handLimit();
  for (let n = 0; n < limit && !done(); n++) {
    const state = c.state()!;
    if (chase && !state.run.overlay) {
      let best = Infinity, x = 0, y = 0;
      for (const gem of state.field.gems) {
        const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y;
        const d = Math.hypot(dx, dy);
        if (d && d < best) { best = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (chase) c.steer(0, 0);
  expect(done(), c.screen().id).toBe(true);
}

function settle(c: Core, hand: number) {
  until(c, () => {
    const { run } = c.state()!, h = run.overlay;
    return c.screen().id === 'level_up' && h?.kind === 'hand' && h.handNo === hand
      && c.ui().handMoment?.name === 'rest' && run.gateTick >= h.inputFrom;
  }, hand === 2);
}

function visible(page: Composed, safe: Rect) {
  const plates = page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson'
    && i.alpha > 0 && inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip)) ? [i.rect] : []);
  const keys = pair.flatMap(k => page.items.flatMap(i => i.kind === 'text' && clean(i.text) === clean(words(k))
    && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && (!i.clip || inside(i.rect, i.clip))
    && plates.some(p => inside(i.rect, p)) ? [k] : []));
  return { plates, keys };
}

it('keeps both submitted instructions through the tablet turn and retires them on the pick', async () => {
  const pct = 125;
  await widths();
  for (const f of ['ipad', 'upright_phone'] as const) {
    await loadLayout('hud', 'hud_wave', f, pct);
    await loadLayout('level_up', 'hand_standard', f, pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, f, pct);
    await loadLayout(screens[0], HAND_MOMENTS.first, f, 100);
  }
  const wide = { name: null, width: 1024, height: 768, deviceScale: 1, touch: true,
    insets: { top: 0, right: 0, bottom: 0, left: 0 } };
  const core = createCore({ seed: SEED, window: wide, handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const touch = tabletTouch(core, { pointerId: 1, pointerType: 'touch', isPrimary: true }, null, null, { x: 0, y: 0 });
  const taps = new TapWatch();
  const command = () => ({ lastDevice: 'pointer' as const, fingerLast: true, mixed: false, rest: null, taps, touch });
  core.act('menu.title.ride');
  settle(core, 1);
  const state = core.state()!, kills = state.stats.kills;
  const picks = () => core.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  function show() {
    const { id, moment } = core.screen(), layout = core.layout(), facts = core.ui();
    const get = (screen: string, m: string) => loadedLayout(screen, m, layout.family, pct);
    const sibling = (m: string) => get(id, m);
    const file = sibling(formMoment(id, moment!, layout.family, pct))!;
    const room = roomUnderBanner(id, file, moment, core.banner(), sibling);
    const view = core.view(), flashing = core.flashing();
    const normal = bound(id, room.file, state, facts, true, room.sibling, view, flashing, 'presenter', false, () => {});
    const ordinary = overRide(underBanner(id, core.saveStands(), normal, get)!);
    const options: ComposeOptions = { overScene: true, words, nameOf, scroll: {}, deviceScale: 1, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const draw = { core, room, state, facts, view, flashing, command, page: null, frame: null };
    const choice = layout.family === 'ipad' ? filigree(ordinary, draw, f => JSON.stringify(f.elements), options) : null;
    const laid = choice?.fitted?.laid ?? choice?.ordinary ?? ordinary;
    const seal = choice?.fitted?.seal ?? core.prepareHand(room.file, laid);
    const page = compose(laid, layout, options), frame = seal?.(page);
    const rendered: Composed[] = [];
    frame?.submit(page, { visible: () => core.layout() === layout && core.screen().id === id,
      render(p) { rendered.push(p); return p; } });
    if (frame) expect(rendered[0]).toBe(page);
    return { page, laid, ...visible(page, layout.safe) };
  }
  expect(core.handSubmittedPair()).toBe(false);
  expect(show().keys).toEqual(pair);
  expect(core.handSubmittedPair()).toBe(true);
  core.setWindow({ ...wide, width: 1000, height: 750 });
  until(core, () => core.layout().widthPx === 1000);
  settle(core, 1);
  expect(core.layout().family).toBe('ipad');
  const smaller = show();
  expect(smaller.keys).toEqual(pair);
  expect(core.handRest(smaller.page.controls.find(t => t.id === 'card:0' && t.enabled && !t.unseen)!)).toBe(true);
  core.setWindow({ ...wide, width: 768, height: 1024 });
  until(core, () => core.screen().id === 'pause' && core.turnsLaid() === 1);
  expect(core.act('run.pause.resume')).not.toBe('none');
  settle(core, 1);
  expect(core.handLift()).toBe('none');
  expect(picks()).toEqual([]);
  expect([core.layout().family, state.meta.capRow.name, core.ui().handOpen]).toEqual(['upright_phone', 'ipad', 0]);
  const { page, laid, plates, keys } = show();
  const targets = page.controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')));
  expect(targets.map(t => t.id).sort()).toEqual(['card:0', 'card:1', 'card:2',
    ...['banish', 'hold', 'reroll', 'skip'].map(t => 'run.card.tool_' + t)]);
  for (const t of targets) {
    expect(inside(t.hit, core.layout().safe) && !targets.some(b => b !== t && crosses(t.hit, b.hit)), t.id).toBe(true);
    expect(plates.some(p => crosses(p, t.hit) || crosses(p, t.drawn)), t.id).toBe(false);
  }
  const slots = page.items.flatMap(i => i.kind === 'rect' && i.piece?.part === 'slot.hud' && i.alpha > 0 ? [i.rect] : []);
  expect(slots).toHaveLength(12);
  expect(page.items.some(i => i.kind === 'rect' && i.art?.address === itemAddress(state.build.weapons[0]!.item)
    && slots.some(slot => inside(i.rect, slot)))).toBe(true);
  expect(laid.elements.filter(e => e.name === 'kills' && !e.hidden).map(e => e.vars?.kills)).toEqual([String(kills)]);
  expect(state.stats.kills).toBe(kills);
  for (const p of plates) {
    expect(plates.some(b => b !== p && crosses(p, b)) || slots.some(b => crosses(p, b))).toBe(false);
    const ink = page.items.filter(i => i.kind === 'text' && inside(i.rect, p) && i.alpha > 0);
    expect(ink).toHaveLength(1);
    const line = ink[0]!;
    if (line.kind !== 'text') throw new Error('Missing caption');
    expect([line.align, line.valign]).toEqual(['center', 'middle']);
    expect(Math.abs(line.rect.x + right(line.rect) - p.x - right(p))).toBeLessThanOrEqual(2);
    if (clean(line.text) === clean(words(CARD_TOOLS))) {
      expect(line.lines).toBe(2);
      expect(line.told).toHaveLength(2);
      expect(clean(line.told!.join(' '))).toBe(clean(words(CARD_TOOLS)));
      const unit = core.layout().pxPerUnit, size = line.sizePx / unit;
      expect([size, line.weight, line.fit ?? 1]).toEqual([20, 700, 1]);
      // As in words-by-capitals: the composer moves the two-line box so
      // the first capitals' top and last baseline straddle the plate centre.
      const step = line.sizePx * line.lineHeight;
      const base = line.rect.y + (line.rect.height - 2 * step) / 2 + baseUnder(step, {
        rise: Math.round(face.rise * size), fall: Math.round(face.fall * size), unit,
      });
      const caps = capsOf(line.sizePx, line.weight);
      expect(caps).not.toBeNull();
      const top = base - (Math.round(caps!) + 1);
      expect(Math.abs(top + (base + step) - p.y - foot(p))).toBeLessThanOrEqual(2);
    } else expect(Math.abs(line.rect.y + foot(line.rect) - p.y - foot(p))).toBeLessThanOrEqual(2);
  }
  const card = targets.find(t => t.id === 'card:0' && t.enabled)!;
  expect(core.handRest(card)).toBe(true);
  expect(core.handLift()).toBe('tap');
  expect(core.act(card.id)).toBe('input');
  settle(core, 2);
  expect(picks()).toEqual([0]);
  expect(pair.every(k => core.ui().lessonsSeen?.includes(k))).toBe(true);
  expect(show().plates).toHaveLength(0);
  expect(keys, 'visible instructions on the resumed first hand').toEqual(pair);
});
