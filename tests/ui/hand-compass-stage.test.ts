// Real Core and tablet route. Supply primary pointer facts and a synchronous
// identity surface, not DOM events or a browser. Never seed a lesson or a hit.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletRoute, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { clean, saidBy, widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

const due = [FIRST_CARD, CARD_TOOLS];
const first = 'card:0', banish = 'run.card.tool_banish', confirm = 'run.card.banish_confirm';
const finger = (pointerId: number) => ({ pointerId, pointerType: 'touch', isPrimary: true });
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => due.includes(k));
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const geometry = (p: Composed) => p.controls.map(t => [t.id, t.name, t.enabled, t.unseen, t.hit, t.drawn, t.over.map(i => i.rect)]);
const visible = (p: Composed) => p.items.flatMap(t => t.kind === 'text' && t.alpha > 0 && t.color.alpha > 0
  && t.sizePx > 0 && t.rect.width > 0 && t.rect.height > 0 ? [clean(t.text)] : []);
const where = (p: Composed, id: string) => {
  const r = p.controls.find(t => !t.unseen && t.enabled && t.id === id)!.hit;
  return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
};
function hit(p: Composed, point: { x: number; y: number }) {
  const rows = [...p.controls].reverse().filter(t => !t.unseen && point.x >= t.hit.x && point.y >= t.hit.y
    && point.x < t.hit.x + t.hit.width && point.y < t.hit.y + t.hit.height);
  return rows.find(t => t.enabled) ?? rows[0] ?? null;
}

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit(); n++) c.step();
  expect(done()).toBe(true);
}

function deal(pct: number) {
  const c = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('touch');
  toHand(c);
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected a level up');
  const settled = () => c.ui().handMoment?.name === 'rest' && state.run.gateTick >= h.inputFrom;
  until(c, settled);
  const initial = structuredClone(h), cost = { ...state.charges };
  expect([h.handNo, h.op, cost.banish]).toEqual([1, 1, 1]);
  expect(c.act(banish)).toBe('screen');
  expect(c.act(first)).toBe('input');
  until(c, () => c.screen().id === 'banish_confirm' && settled());
  expect(h.banishAsk).toBe(0);
  const prompt = composed(c), at = where(prompt, confirm), taps = new TapWatch();
  const touch = tabletTouch(c, finger(11), prompt, null, at);
  expect(touch).toBeNull();
  const answer = hit(prompt, at)!;
  expect(c.handRest(answer)).toBe(false);
  taps.begin({ pointer: 11, ...at, id: answer.id, screen: c.screen().id + '/' + c.screen().moment, along: undefined });
  const up = taps.lift(11)!;
  expect([up.id, hit(prompt, up)?.id, c.pressed()]).toEqual([confirm, confirm, true]);
  expect(state.charges).toEqual(cost);
  expect(c.act(up.id)).toBe('input');
  c.step();
  expect(c.ui().handMoment).toMatchObject({ name: 'swap', by: 'confirm', chosen: 0 });
  until(c, settled);
  expect(state.run.overlay).toBe(h);
  expect([h.handNo, h.op, h.banishAsk]).toEqual([1, 2, null]);
  expect(state.build.banished).toEqual([initial.cards[0]!.item]);
  expect(state.charges).toEqual({ ...cost, banish: cost.banish - 1 });
  expect(h.cards.slice(1)).toEqual(initial.cards.slice(1));
  const item = h.cards[0]!.item!;
  expect(item).not.toBeNull();
  expect(item).not.toBe(initial.cards[0]!.item);
  expect(firstHandLesson(state, c.ui())?.keys).toEqual(due);
  expect(seen(c)).toEqual([]);

  type Input = ReturnType<Parameters<typeof tablet>[1]['command']>;
  const input: Input = { touch, taps, rest: null, lastDevice: 'pointer', fingerLast: true, mixed: false };
  let page: Composed | null = null, frame: HandFrame | null = null;
  const command = () => ({ ...input });
  const route = tabletRoute(c, () => ({ input: command(), page, frame, stale: false }));
  const screen = c.screen(), lay = c.layout();
  const sibling = (m: string) => loadedLayout(screen.id, m, lay.family, pct);
  const options: ComposeOptions = { overScene: true, nameOf, words, deviceScale: c.window().deviceScale, scroll: {},
    shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, n) => iconWidth(COMMITTED, p, n) };
  let renders = 0;
  function refresh(present: boolean) {
    const facts = c.ui(), view = c.view(), flashing = c.flashing();
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, c.banner(), sibling);
    const ordinary = bound(screen.id, room.file, state, facts, !c.fixed(), room.sibling, view, flashing);
    const keyOf = (f: LayoutFile) => JSON.stringify([screen, false, lay, pct, options.scroll, c.saveStands(), f.elements]);
    const snapshot = () => JSON.stringify([state, facts, ordinary, room.file, page, input]);
    const before = snapshot();
    const offer = tablet(ordinary, { core: c, state, facts, view, flashing, room, page, frame, command }, keyOf);
    expect(snapshot() === before).toBe(true);
    const laid = offer?.laid ?? ordinary;
    const seal = offer?.seal ?? c.prepareHand(room.file, laid);
    const picture = compose(laid, lay, options);
    const receipt = seal?.(picture);
    if (!receipt) throw new Error('No sealed replacement frame');
    expect(geometry(picture)).toEqual(geometry(compose(ordinary, lay, options)));
    page = picture;
    frame = receipt;
    if (present) {
      const n = renders;
      route.submit(receipt, picture, { visible: () => true, render(p) { expect(p).toBe(picture); renders++; return p; } });
      expect(renders).toBe(n + 1);
    }
    return { picture, receipt, laid };
  }
  return { c, h, state, item, initial, cost, input, route, refresh, renders: () => renders };
}

function readThenPick(pct: number) {
  const { c, state, item, initial, cost, h, refresh, input, route, renders } = deal(pct);
  const expected = due.map(k => clean(words(k)));
  const unchanged = () => JSON.stringify([state.run.overlay, state.charges, state.build, state.xp, c.replay()!.inputs]);
  const before = unchanged();
  const landing = refresh(true);
  const baseline = geometry(landing.picture), at = where(landing.picture, first);
  const heldFor = settingNumber('level_up_long_press_s');
  const stick = playerStick(k => c.store.setting(k));
  stick.fit(c.layout().scale * c.window().deviceScale);
  const checked = (shot: typeof landing, detail = false) => {
    const text = visible(shot.picture);
    expect(text.filter(t => expected.includes(t)), 'Compass submitted refill lessons at ' + pct).toEqual(expected);
    expect(platesOf(shot.laid.elements).map(p => p.lines[0]!.text_key)).toEqual(due);
    expect(geometry(shot.picture)).toEqual(baseline);
    expect(hit(shot.picture, at)?.id).toBe(first);
    expect(shot.picture.controls.find(t => t.id === banish)?.enabled).toBe(false);
    const sheets = shot.laid.elements.filter(e => !e.hidden && e.role === 'read' && e.name.startsWith('detail '));
    expect(sheets).toHaveLength(detail ? 1 : 0);
    if (detail) {
      const lines = sheets[0]!.children!.filter(e => !e.hidden).map(saidBy).map(clean).filter(Boolean);
      expect(lines).toContain(clean(nameOf(item)));
      for (const line of lines) expect(text).toContain(line);
    }
    expect(seen(c)).toEqual([]);
    expect(unchanged() === before).toBe(true);
    return shot;
  };
  checked(landing);
  function press(shot: typeof landing, pointer: number, read: boolean) {
    const event = finger(pointer);
    expect(route.down(event, at)).toBeUndefined();
    input.touch = tabletTouch(c, event, shot.picture, shot.receipt, at);
    expect(input.touch?.on?.id).toBe(first);
    const down = checked(refresh(false));
    const owner = hit(down.picture, at)!;
    expect(c.handRest(owner)).toBe(true);
    const rest = { pointer, id: owner.id, enabled: owner.enabled };
    input.taps.begin({ pointer, id: owner.id, ...at, along: undefined, screen: c.screen().id + '/' + c.screen().moment });
    input.rest = rest;
    checked(refresh(true));
    if (read) {
      c.handRested(heldFor);
      expect(c.ui().handDetail).toEqual({ card: 0 });
      checked(refresh(true), true);
    }
    input.rest = null;
    expect(input.taps.stays(pointer, at.x, at.y, (x, y) => stick.rests(x, y))).toBe(true);
    let lookups = 0;
    const tap = releaseHand(c, input.taps, rest, pointer, true, read ? heldFor : 0, point => {
      lookups++;
      return hit(checked(refresh(false)).picture, point);
    }, at);
    expect(lookups).toBe(read ? 0 : 2);
    expect(input.taps.waits(pointer)).toBe(false);
    expect(c.ui().handDetail).toBeNull();
    return tap;
  }
  expect(press(landing, 12, true)).toBeNull();
  expect(picks(c)).toEqual([]);
  expect(unchanged() === before).toBe(true);
  const restored = checked(refresh(true));
  const tap = press(restored, 13, false);
  expect(tap?.id).toBe(first);
  expect(seen(c)).toEqual([]);
  expect(picks(c)).toEqual([]);
  expect(c.act(tap!.id, tap!.along)).toBe('input');
  expect(seen(c)).toEqual([]);
  until(c, () => state.run.overlay?.kind !== 'hand');
  expect(picks(c)).toEqual([0]);
  expect(c.replay()!.inputs.filter(i => i.type === 'confirm')).toHaveLength(1);
  expect(state.build.banished).toEqual([initial.cards[0]!.item]);
  expect(state.charges).toEqual({ ...cost, banish: 0 });
  expect([...state.build.weapons, ...state.build.relics].filter(s => s.item === item)).toHaveLength(1);
  expect(seen(c)).toEqual(due);
  console.log('COMPASS', JSON.stringify({ pct, item, at, heldFor, op: h.op, renders: renders(), picks: picks(c),
    charges: state.charges, banished: state.build.banished, closed: seen(c) }));
}

it('keeps both submitted lessons through reading a replacement and taking it on a new tap at normal text', () => {
  readThenPick(100);
});

it('keeps both submitted lessons through reading a replacement and taking it on a new tap at larger text', () => {
  readThenPick(125);
});

it('credits neither replacement lesson when a hit refresh alone precedes a real close', () => {
  const { c, refresh, renders } = deal(125);
  const shot = refresh(false);
  const target = hit(shot.picture, where(shot.picture, first))!;
  expect(c.act(target.id)).toBe('input');
  until(c, () => c.state()!.run.overlay?.kind !== 'hand');
  expect(picks(c)).toEqual([0]);
  expect(renders()).toBe(0);
  expect(seen(c)).toEqual([]);
});
