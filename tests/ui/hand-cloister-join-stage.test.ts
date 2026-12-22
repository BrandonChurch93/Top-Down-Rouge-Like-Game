// Real earned tablet selection and tabletRoute submission. Synchronous
// surface model only; kit inventory is the piece/address demand, not a
// texture load, GPU paint, browser or kit readiness assertion.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { bindHud } from '../../src/ui/bind';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { cloisterField } from '../../src/ui/binders/g2/hand-cloister';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { topFileOf } from '../../src/ui/hud-top';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

type Draw = Parameters<typeof tablet>[1];
const due = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => due.includes(k));
const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const norm = (text: string) => text.replace(/[\s\u2060]+/gu, ' ').trim();
const positions = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn, t.over.map(i => i.rect)]);
const unchanged = (c: Core) => JSON.stringify([c.state()!.run.overlay, c.state()!.charges, c.state()!.build, c.replay()!.inputs]);
const site = (p: Composed, id: string) => {
  const target = p.controls.find(t => t.id === id && t.enabled && !t.unseen)!;
  const { x, y, width, height } = target.hit;
  return { target, at: { x: x + width / 2, y: y + height / 2 } };
};
function advance(c: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); i++) c.step();
  expect(done()).toBe(true);
}
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function session(refill = false, pct = 100) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const input: ReturnType<Draw['command']> = { lastDevice: 'pointer', fingerLast: true, rest: null,
    mixed: false, taps: new TapWatch(), touch: tabletTouch(core, finger(1), null, null, core.layout().safe) };
  toHand(core);
  const state = core.state()!, overlay = state.run.overlay;
  if (overlay?.kind !== 'hand') throw new Error('Missing earned hand');
  const hand = overlay;
  const ready = () => core.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand.inputFrom;
  advance(core, ready);
  expect([hand.handNo, hand.op, hand.cards[0]!.item]).toEqual([1, 1, 'knight_lance']);
  if (refill) {
    const charges = { ...state.charges };
    expect(core.act('run.card.tool_banish')).toBe('screen');
    expect(core.act('card:0')).toBe('input');
    advance(core, () => ready() && core.screen().id === 'banish_confirm');
    const page = composed(core), confirm = 'run.card.banish_confirm';
    input.touch = tabletTouch(core, finger(2), page, null, site(page, confirm).at);
    expect(input.touch).toBeNull();
    expect(core.act(confirm)).toBe('input');
    core.step();
    advance(core, ready);
    expect([hand.op, state.build.banished]).toEqual([2, ['knight_lance']]);
    expect(state.charges).toEqual({ ...charges, banish: charges.banish - 1 });
  }
  let screen: Pick<Draw, 'page' | 'frame'> = { page: null, frame: null };
  const route = tabletRoute(core, () => ({ ...screen, input, stale: false }));
  function picture(host: LayoutFile) {
    return compose(host, core.layout(), { overScene: true, nameOf, words, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: id => !!COMMITTED.parts[id], well: (p, r) => wellOf(COMMITTED, p, r),
      iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  }
  function bind(field: Draw['field'] | null = cloisterField) {
    const info = core.screen(), facts = core.ui(), view = core.view(), flashing = core.flashing(), layout = core.layout();
    const sibling = (m: string) => loadedLayout(info.id, m, layout.family, pct);
    const room = roomUnderBanner(info.id, sibling(info.moment!)!, info.moment, core.banner(), sibling);
    const ordinary = bound(info.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const hud = topFileOf(layout, pct)!;
    const draw: Draw = { ...screen, core, room, state, facts, view, flashing, command: () => input };
    if (field) draw.field = field;
    const stable = () => JSON.stringify([room.file, hud, ordinary, facts, state, view, input, screen.page, core.replay()!.inputs]);
    const before = stable();
    const keyOf = (host: LayoutFile) => JSON.stringify([info, false, layout, pct, {}, core.saveStands(), host.elements]);
    const selected = tablet(ordinary, draw, keyOf);
    expect(stable() === before).toBe(true);
    expect(!!selected).toBe(true);
    const { laid, key, seal } = selected!;
    const page = picture(laid), frame = seal(page)!;
    expect(!!frame && frame.current(room.file, page)).toBe(true);
    expect(stable() === before).toBe(true);
    screen = { page, frame };
    const native = structuredClone(hud.elements);
    bindHud(native, state);
    const sample = picture({ ...hud, elements: native.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)) });
    return { page, frame, key, sample, file: room.file };
  }
  // A hit refresh changes the binding, not the last picture rendered.
  // As in game.ts the surface can disappear without any new submission.
  let displayed: ReturnType<typeof bind> | null = null;
  function submit(p: ReturnType<typeof bind>) {
    const rendered: Composed[] = [];
    const layout = core.layout(), owner = core.screen();
    const current = () => p.page === screen.page && p.frame === screen.frame;
    expect(current()).toBe(true);
    route.submit(p.frame, p.page, {
      visible: () => core.layout() === layout && core.screen().id === owner.id && core.screen().moment === owner.moment
        && (rendered.length ? displayed === p && rendered[0] === p.page : current()),
      render(page) {
        expect(current() && page === p.page).toBe(true);
        rendered.push(page);
        displayed = p;
        return page;
      },
    });
    expect(current() && displayed === p).toBe(true);
    expect(rendered.length === 1 && rendered[0] === p.page && p.frame.current(p.file, p.page)).toBe(true);
    const sent = rendered[0]!;
    const text = sent.items.flatMap(v => v.kind === 'text' && v.sizePx > 0 && v.color.alpha * v.alpha > 0 ? [norm(v.text)] : []);
    for (const name of due) expect(text.filter(t => t === norm(words(name)))).toHaveLength(1);
    expect(seen(core)).toEqual([]);
    const slot = (i: Composed['items'][number]) => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha === 1;
    const start = sent.items.findIndex(slot);
    const rows = start < 0 ? [] : sent.items.slice(start, start + p.sample.items.length);
    const requests = rows.flatMap(i => {
      if (i.kind === 'text') return [];
      if (i.art) return [i.art.address];
      const piece = lay(COMMITTED, i.piece, i.rect);
      return piece.kind === 'stand_in' ? [] : [piece.address];
    });
    const slots = sent.items.filter(slot).length;
    const included = p.key.includes('"weapon slot 1"') && p.key.includes('"relic slot 6"') && !p.key.includes('"build strip panel"');
    const whole = included && slots === 12 && JSON.stringify(rows) === JSON.stringify(p.sample.items);
    console.log('JOIN', JSON.stringify({ op: hand.op, slots, included, whole, requests: requests.length, files: [...new Set(requests)] }));
    return whole;
  }
  return { core, route, input, bind, submit, displayed: () => displayed, withdraw() { displayed = null; } };
}
type Session = ReturnType<typeof session>;
function press(s: Session, p: ReturnType<Session['bind']>, id: string, pointer: number) {
  const { target, at } = site(p.page, id), event = finger(pointer);
  const admit = s.route.down(event, at);
  const contact = admit?.(event, at, target);
  expect(contact?.touch.on?.id).toBe(id);
  expect(s.core.handRest(target)).toBe(true);
  const held = { pointer, id, enabled: target.enabled };
  s.input.touch = contact!.touch;
  s.input.taps.begin({ pointer, id, ...at, along: (at.x - target.drawn.x) / target.drawn.width,
    screen: s.core.screen().id + '/' + s.core.screen().moment });
  s.input.rest = held;
  return { held, at, allow: contact!.allow };
}

it('submits field equipment with both opening lessons through contact and credits only the fresh pick', () => {
  const s = session(), { core, input, bind, submit } = s;
  const first = bind(), id = 'card:0';
  expect(s.route.down(finger(2), site(first.page, id).at)).toBeNull();
  const results = [submit(first)], before = unchanged(core);
  const held = press(s, first, id, 3), pending = bind();
  results.push(submit(pending));
  const delay = settingNumber('level_up_long_press_s');
  core.step();
  core.handRested(delay);
  expect(core.ui().handDetail).toEqual({ card: 0 });
  const read = bind();
  results.push(submit(read));
  expect(read.key === first.key).toBe(false);
  expect(positions(read.page)).toEqual(positions(first.page));
  input.rest = null;
  expect(releaseHand(core, input.taps, held.held, 3, true, delay, () => site(read.page, id).target, held.at)).toBeNull();
  expect(unchanged(core)).toBe(before);
  const back = bind();
  results.push(submit(back));
  expect(positions(back.page)).toEqual(positions(first.page));
  const tap = press(s, back, id, 4);
  input.rest = null;
  const hit = () => {
    const next = bind();
    expect(next.page !== back.page && next.frame !== back.frame && s.displayed() === back).toBe(true);
    const target = site(next.page, id).target;
    return tap.allow(finger(4), target) ? target : null;
  };
  const action = releaseHand(core, input.taps, tap.held, 4, true, 0, hit, tap.at);
  expect(action?.id).toBe(id);
  expect(core.act(action!.id, action!.along)).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(due);
  expect(core.replay()!.inputs.filter(e => e.type === 'pick')).toHaveLength(1);
  expect(core.state()!.build.weapons.map(w => w.item)).toContain('knight_lance');
  expect(results, 'Opening and read must submit native field rows').toEqual(results.map(() => true));
});

it('submits the same field equipment in the protected confirmed replacement and its held read', () => {
  const { core, input, bind, submit } = session(true), first = bind();
  const { target, at } = site(first.page, 'card:0'), { id, enabled } = target;
  const event = finger(3), pointer = event.pointerId;
  expect(tabletTouch(core, event, first.page, first.frame, at)).toBeNull();
  const results = [submit(first)], before = unchanged(core);
  input.touch = tabletTouch(core, event, first.page, first.frame, at);
  expect(input.touch?.on?.id).toBe(id);
  expect(core.handRest(target)).toBe(true);
  const held = { pointer, id, enabled };
  input.rest = held;
  input.taps.begin({ pointer, id, ...at, screen: core.screen().id + '/' + core.screen().moment, along: undefined });
  core.step();
  const moving = bind();
  results.push(submit(moving));
  advance(core, () => core.ui().handDetail != null);
  const read = bind();
  results.push(submit(read));
  expect(positions(read.page)).toEqual(positions(first.page));
  input.rest = null;
  expect(releaseHand(core, input.taps, held, pointer, true, undefined, () => site(read.page, id).target, at)).toBeNull();
  expect(unchanged(core)).toBe(before);
  const back = bind();
  results.push(submit(back));
  expect(back.page.controls).toEqual(first.page.controls);
  expect(core.act(id)).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(seen(core)).toEqual(due);
  expect(results, 'Refill and read must submit native field rows').toEqual(results.map(() => true));
});

it('rejects a release when the submitted surface has gone even if the next hit binding is current', () => {
  const s = session(), id = 'card:0', p = s.bind();
  s.submit(p);
  const before = unchanged(s.core), pressAt = press(s, p, id, 5);
  s.withdraw();
  s.input.rest = null;
  let checked = false;
  const action = releaseHand(s.core, s.input.taps, pressAt.held, 5, true, 0, () => {
    const fresh = s.bind();
    expect(s.displayed()).toBeNull();
    expect(fresh.page !== p.page && fresh.frame.current(fresh.file, fresh.page)).toBe(true);
    const target = site(fresh.page, id).target;
    checked = true;
    return pressAt.allow(finger(5), target) ? target : null;
  }, pressAt.at);
  expect(checked).toBe(true);
  expect(action).toBeNull();
  expect(unchanged(s.core)).toBe(before);
  expect(seen(s.core)).toEqual([]);
  console.log('Withdrawn surface refused on a fresh hit');
});

it('preserves the omitted selector on refusal and never promotes an existing stock press', () => {
  const s = session(), base = s.bind(null);
  let calls = 0;
  const declined = s.bind(() => { calls++; return null; });
  expect(calls).toBe(1);
  expect(declined.key === base.key).toBe(true);
  expect(declined.page).toEqual(base.page);
  s.submit(declined);
  const before = unchanged(s.core);
  press(s, declined, 'card:0', 7);
  const held = s.bind();
  expect(held.key === base.key).toBe(true);
  expect(held.page).toEqual(base.page);
  expect(unchanged(s.core)).toBe(before);
  expect(seen(s.core)).toEqual([]);
  console.log('Identical stock key and picture on refusal and continued press');
});

it('does not call the field pass at the larger native tablet size', () => {
  const s = session(false, 125), original = s.bind(null);
  let calls = 0;
  const fresh = s.bind((...args) => { calls++; return cloisterField(...args); });
  expect(calls).toBe(0);
  expect(fresh.key === original.key).toBe(true);
  expect(fresh.page).toEqual(original.page);
  expect(positions(fresh.page)).toEqual(positions(original.page));
  console.log('Unchanged larger size with zero field calls');
});

it('refuses the unsubmitted field picture after a new window epoch', () => {
  const s = session(), p = s.bind(), before = unchanged(s.core);
  expect(p.key.includes('"weapon slot 1"')).toBe(true);
  s.core.setWindow({ ...s.core.window() });
  expect(p.frame.current(p.file, p.page)).toBe(false);
  s.route.submit(p.frame, p.page, { visible: () => true, render: page => page });
  expect(s.route.down(finger(2), site(p.page, 'card:0').at)).toBeNull();
  expect(unchanged(s.core)).toBe(before);
  expect(seen(s.core)).toEqual([]);
  console.log('Window epoch retired the candidate');
});

it('loses the refill receipt when controller loss interrupts actual submission', () => {
  const s = session(true), p = s.bind(), before = unchanged(s.core);
  expect(p.key.includes('"relic slot 6"')).toBe(true);
  let draws = 0;
  s.route.submit(p.frame, p.page, { visible: () => true, render(page) {
    expect(page === p.page).toBe(true);
    draws++;
    s.core.setControllerLost(true);
    return page;
  } });
  expect(draws).toBe(1);
  expect(p.frame.current(p.file, p.page)).toBe(false);
  expect(tabletTouch(s.core, finger(4), p.page, p.frame, site(p.page, 'card:0').at)).toBeNull();
  expect(unchanged(s.core)).toBe(before);
  expect(seen(s.core)).toEqual([]);
  console.log('Interrupted refill neither landed nor spent');
});
