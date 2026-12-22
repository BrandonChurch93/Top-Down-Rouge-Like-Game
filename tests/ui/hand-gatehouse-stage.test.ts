// Computer Text 125. Follow the page's outstanding press across pictures:
// taps.stays can drop the tap while the long read still stands until lift.
// Surface visibility is an input, not a claim of GPU residency or a paint.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { handPortico } from '../../src/app/hand-portico';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { layoutsOf, loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const family = 'computer', pct = 125;
const lessons = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k));
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const surface = { visible: () => true, render: (p: Composed) => p };
const reroll = 'run.card.tool_reroll', help = 'run.card.help_reroll';
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const shown = (p: Composed, k: string) => p.items.filter(ink).filter(i => i.text.replace(/\s+/g, ' ').trim() === words(k));
const right = (r: Rect) => r.x + r.width, foot = (r: Rect) => r.y + r.height;
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const hand = (c: Core) => {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
};
beforeAll(async () => {
  await widths();
  for (const [id, m] of layoutsOf([HAND_STANDARD.id, 'banish_confirm'], family, pct)) await loadLayout(id, m, family, pct);
  for (const m of Object.values(HAND_MOMENTS)) for (const size of [handRoomPct(), pct]) {
    await loadLayout('teach_captions', m, family, size);
  }
});

type Contact = Parameters<typeof handPortico>[0]['contact'];
function draw(core: Core, contact: Contact = null) {
  const screen = core.screen(), layout = core.layout(), ui = core.ui(), state = core.state()!;
  const get = (id: string, m: string) => loadedLayout(id, m, layout.family, core.store.textSizePct());
  const sibling = (m: string) => get(screen.id, m);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const options: ComposeOptions = {
    overScene: core.state() !== null, words, nameOf, deviceScale: core.window().deviceScale, scroll: {}, shut: core.shut,
    cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h),
  };
  const snapshot = () => JSON.stringify([room.file, state, ui, layout, options.scroll, contact,
    ...Object.values(HAND_MOMENTS).flatMap(m => [get('teach_captions', m), loadedLayout('teach_captions', m, family, handRoomPct())])]);
  const before = snapshot();
  const bare = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
  const carried = overRide(underBanner(screen.id, core.saveStands(), bare, get)!);
  const original = JSON.stringify(carried);
  const laid = handPortico({ core, screen, layout, ui, state, room, view, flashing, carried, options, contact });
  expect(JSON.stringify(carried) === original && snapshot() === before).toBe(true);
  expect(carried.elements.every((e, i) => laid.elements[i] === e)).toBe(true);
  const prior = compose(carried, layout, options);
  const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), options.scroll, core.saveStands(), laid.elements]);
  expect(key.includes('carried hand lesson/')).toBe(false);
  const seal = core.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  expect(COMMITTED_FAULTS).toEqual([]);
  for (const item of page.items) if (item.kind !== 'text' && item.piece && ['tooltip', 'plate.lesson'].includes(item.piece.part)) {
    expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
  }
  const frame = seal?.(page);
  expect(snapshot() === before).toBe(true);
  expect(page.controls).toEqual(prior.controls);
  expect(page.items.slice(0, prior.items.length)).toEqual(prior.items);
  return { page, frame, source: room.file, adopted: laid !== carried, key };
}
type Picture = ReturnType<typeof draw>;
function inspect(c: Core, pic: Picture, due: string[]) {
  const { page, frame, source } = pic;
  expect(pic.adopted).toBe(true);
  expect(frame?.current(source, page)).toBe(true);
  for (const k of lessons) expect(shown(page, k)).toHaveLength(due.includes(k) ? 1 : 0);
  const line = shown(page, CARD_TOOLS)[0]!;
  const plate = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson').at(-1)!.rect;
  const gap = inputs.rule.rows_clear_pt * unitsPerPt(family) * c.layout().pxPerUnit;
  const clearances = page.controls.flatMap(t => [t.hit, t.drawn, ...t.over.map(i => i.rect)]).map(r =>
    Math.max(plate.x - right(r), r.x - right(plate), plate.y - foot(r), r.y - foot(plate)));
  expect(Math.min(...clearances)).toBeGreaterThanOrEqual(gap);
  expect(line.fit ?? 1).toBe(1);
  expect(line.rect.x >= plate.x && line.rect.y >= plate.y && right(line.rect) <= right(plate) && foot(line.rect) <= foot(plate)).toBe(true);
  const faces = captureHandFaces(c.state()!);
  expect(faces).toHaveLength(settingNumber('hand_size'));
  console.log('Gatehouse', JSON.stringify({ deal: hand(c)!.handNo, op: hand(c)!.op, safe: c.layout().safe,
    offers: faces.map(o => [o.card.item, o.card.rank, o.badges, o.partners, o.mount?.id]),
    controls: page.controls.map(t => [t.id, t.hit]), words: page.items.filter(ink).map(i => [i.text, i.rect]),
    plate, gap, nearest: Math.min(...clearances) }));
}
function until(c: Core, done: () => boolean) {
  let steps = 0;
  const limit = handLimit();
  while (!done() && steps < limit) { c.step(); steps++; }
  expect(done()).toBe(true);
  return steps;
}
function ready(c: Core) {
  until(c, () => !!hand(c) && !c.state()!.run.frozen && !c.state()!.run.pause
    && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
}
function open() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: true });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  expect(c.ui().handMoment?.name).toBe('entrance');
  expect(draw(c).adopted).toBe(false);
  ready(c);
  expect([hand(c)?.handNo, seen(c)]).toEqual([FIRST, []]);
  return c;
}
function nextEarned(c: Core) {
  const steps = until(c, () => {
    if (hand(c) || c.state()!.run.end) return true;
    const { rider, field } = c.state()!;
    let nearest = Infinity, x = 0, y = 0;
    for (const { pos } of field.gems) {
      const dx = pos.x - rider.pos.x, dy = pos.y - rider.pos.y, distance = Math.hypot(dx, dy);
      if (distance > 0 && distance < nearest) { nearest = distance; x = dx / distance; y = dy / distance; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  expect(steps).toBeGreaterThan(0);
  expect(hand(c)?.handNo).toBe(FIRST + 1);
  ready(c);
}
function land(c: Core, page: Composed, id: string) {
  const target = page.controls.find(t => t.id === id)!;
  const point = centre(target.hit), screen = c.screen(), taps = new TapWatch();
  const rest = { pointer: 1, id, enabled: target.enabled };
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  expect(c.handRest(target)).toBe(true);
  taps.begin({ ...point, id, pointer: rest.pointer, screen: screen.id + '/' + screen.moment, along: undefined });
  const contact = (previous: Composed) => ({ previous, rest, tap: taps.waiting(rest.pointer) });
  const move = (p: typeof point) => taps.stays(rest.pointer, p.x, p.y, (dx, dy) => stick.rests(dx, dy));
  function lift(current: Composed, seconds: number, end = point) {
    move(end);
    const result = releaseHand(c, taps, rest, rest.pointer, true, seconds, p => [...current.controls].reverse().find(t =>
      !t.unseen && p.x >= t.hit.x && p.y >= t.hit.y && p.x < right(t.hit) && p.y < foot(t.hit)) ?? null, end);
    expect(taps.waits(rest.pointer)).toBe(false);
    return result;
  }
  return { contact, move, lift };
}
function readAndSlide(c: Core, initial: Picture, due: string[]) {
  const keep = () => structuredClone([hand(c), c.state()!.charges, c.state()!.build, c.state()!.xp, picks(c), seen(c)]);
  const before = keep();
  c.handFocus(initial.page.controls.find(t => t.id === reroll)!);
  const focus = draw(c);
  expect(shown(focus.page, help)).toHaveLength(1);
  inspect(c, focus, due);
  c.handFocus(null);
  const landing = draw(c);
  expect(landing.key).toBe(initial.key);
  const finger = land(c, landing.page, reroll);
  const pressed = draw(c, finger.contact(landing.page));
  expect(pressed.adopted).toBe(true);
  const { longPressS } = restData();
  c.handRested(longPressS);
  const held = draw(c, finger.contact(pressed.page));
  expect(held.adopted).toBe(true);
  expect(shown(held.page, help)).toHaveLength(1);
  held.frame!.submit(held.page, { ...surface, visible: () => false });
  const end = centre(held.page.controls.find(t => t.id === 'card:0')!.hit);
  expect(finger.move(end)).toBe(false);
  const slid = draw(c, finger.contact(held.page));
  expect(slid.adopted).toBe(false);
  expect(shown(slid.page, help)).toHaveLength(1);
  expect(shown(slid.page, CARD_TOOLS)).toHaveLength(0);
  expect(shown(slid.page, FIRST_CARD)).toHaveLength(due.includes(FIRST_CARD) ? 1 : 0);
  if (due.includes(FIRST_CARD)) slid.frame!.submit(slid.page, surface);
  else expect(slid.frame).toBeUndefined();
  expect(finger.lift(slid.page, longPressS, end)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  const fresh = draw(c);
  expect(shown(fresh.page, help)).toHaveLength(0);
  expect(fresh.key).toBe(initial.key);
  expect(fresh.adopted).toBe(true);
  for (const pic of [focus, landing, pressed, held, slid, fresh]) expect(pic.page.controls).toEqual(initial.page.controls);
  expect(keep()).toEqual(before);
  return fresh;
}
function pick(c: Core, pic: Picture) {
  const no = hand(c)!.handNo;
  const finger = land(c, pic.page, 'card:0');
  const tap = finger.lift(pic.page, 0);
  expect(tap?.id).toBe('card:0');
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  c.step();
  expect(c.ui().handMoment?.name).toBe('choice');
  expect(draw(c).adopted).toBe(false);
  until(c, () => hand(c)?.handNo !== no);
}

it('A slid Reroll read teaches only Choose until the next earned hand visibly submits charges after lift', () => {
  const c = open(), first = draw(c);
  inspect(c, first, lessons);
  const fresh = readAndSlide(c, first, lessons);
  expect(seen(c)).toEqual([]);
  pick(c, fresh);
  expect(seen(c)).toEqual([FIRST_CARD]);
  nextEarned(c);
  expect(fresh.frame!.current(fresh.source, fresh.page)).toBe(false);
  fresh.frame!.submit(fresh.page, surface);
  const second = draw(c);
  inspect(c, second, [CARD_TOOLS]);
  const last = readAndSlide(c, second, [CARD_TOOLS]);
  last.frame!.submit(last.page, surface);
  expect(seen(c)).toEqual([FIRST_CARD]);
  pick(c, last);
  expect(seen(c)).toEqual(lessons);
  expect(picks(c)).toEqual([0, 0]);
});

it('A resized interrupted or pre Banish receipt cannot teach on the replacement deal', () => {
  const c = open(), first = draw(c);
  const firstLayout = c.layout();
  const charges = structuredClone(c.state()!.charges);
  c.setWindow(windowOf('wide'));
  first.frame!.submit(first.page, surface);
  until(c, () => c.layout() !== firstLayout && !c.state()!.run.frozen);
  ready(c);
  const interrupted = draw(c);
  interrupted.frame!.submit(interrupted.page, { ...surface, render(p) { c.setControllerLost(true); return p; } });
  expect(c.act('run.ctrl.lost_resume')).toBe('screen');
  c.steer(0, 0);
  ready(c);
  const paused = draw(c);
  expect(c.act('pause')).toBe('input');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  paused.frame!.submit(paused.page, surface);
  expect(c.act('run.pause.resume')).toBe('input');
  c.step();
  expect(c.state()!.run.gateTick).toBeLessThan(hand(c)!.inputFrom);
  expect(draw(c).adopted).toBe(false);
  ready(c);
  const prior = draw(c), op = hand(c)!.op;
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(draw(c).adopted).toBe(false);
  expect(c.act('card:0')).toBe('input');
  c.step();
  expect(c.screen().id).toBe('banish_confirm');
  expect(c.state()!.charges).toEqual(charges);
  expect(c.act('run.card.banish_confirm')).toBe('input');
  c.step();
  ready(c);
  expect(hand(c)!.op).toBe(op + 1);
  expect(c.state()!.charges).toEqual({ ...charges, banish: charges.banish - 1 });
  expect(prior.frame!.current(prior.source, prior.page)).toBe(false);
  prior.frame!.submit(prior.page, surface);
  const replacement = draw(c);
  expect(seen(c)).toEqual([]);
  pick(c, replacement);
  expect(picks(c)).toEqual([0]);
  expect(seen(c)).toEqual([]);
});
