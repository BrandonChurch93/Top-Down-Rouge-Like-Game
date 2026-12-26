// 037:4,6,12. Same first earned tap after a released unbound title key.
// 11721 checks pure handoffs, 10345 refuses synthetic mixed contacts.
// Keep the external stage seams of 11783, but exercise both real event paths.
import { keyIntent } from '../../src/app/inputs/keyboard';
import type { Item } from '../../src/ui/compose';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

const sink = vi.hoisted(() => ({ renders: 0, inspect: null as ((page: Composed) => void) | null, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown;
      if (sink.shown) sink.inspect?.(sink.shown); }, destroy() {} },
    context: { lost: () => false, losses: () => 0, onChange() {} },
    gl: { isContextLost: () => false },
  }),
  finish() {},
}));
vi.mock('../../src/app/world', async load => {
  const real = await load<typeof import('../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container(), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const deal = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const flat = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const near = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < 1e-5);

function covers(i: Item, r: Rect) {
  if (!(i.alpha > 0)) return false;
  if (i.kind === 'text') {
    if (!i.icon && !(i.color.alpha > 0 && i.sizePx > 0 && i.text.trim())) return false;
  } else if (!i.piece && !i.art && !i.wash && !i.glow && !(i.fill?.alpha || i.stroke?.alpha)) return false;
  const b = i.rect, c = i.clip ?? b;
  const right = Math.min(r.x + r.width, b.x + b.width, c.x + c.width);
  const bottom = Math.min(r.y + r.height, b.y + b.height, c.y + c.height);
  return right - Math.max(r.x, b.x, c.x) > Number.EPSILON * right
    && bottom - Math.max(r.y, b.y, c.y) > Number.EPSILON * bottom;
}

function snapshot({ items, controls }: Composed, safe: Rect, dpr: number) {
  const clear = (i: Composed['items'][number]) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const slots = pieces('slot.hud');
  const icons = (name: string) => items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(name) && i.alpha > 0
    ? [{ box: flat(i.rect), bright: i.alpha === 1 && !i.art.darken && i.art.fit === 'contain' && clear(i) }] : []);
  const wordsOf = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = wordsOf('run.card.badge_new');
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:') && c.name !== PANE).map(c => {
    const b = c.drawn;
    const rim = labels.filter(i => clear(i) && !i.fade && !i.ends && (i.fit ?? 1) >= 1
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y < b.y && i.rect.y + i.rect.height > b.y);
    return { name: c.name, box: flat(b), rim: rim.length, interior: labels.filter(i => inside(i.rect, b)).length };
  });
  const targets = controls.filter(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_')));
  const plates = pieces('plate.lesson').filter(clear);
  const visible = pair.flatMap(key => wordsOf(key).filter(i => clear(i)
    && plates.filter(p => inside(i.rect, p.rect)).length === 1
    && !items.slice(items.indexOf(i) + 1).some(v => covers(v, i.rect))).map(() => key));
  return { slots: slots.map(i => [flat(i.rect), clear(i) && i.alpha === 1]),
    rank: pieces('pips').filter(i => slots[1] && inside(i.rect, slots[1].rect) && clear(i)).map(i => i.piece?.state),
    sword: icons('greatsword'), lance: icons(deal[0]!), faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)),
    hits: targets.map(t => ({ id: t.id, enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}

it.each([false, true])('native 125 first Lance by touch, title F13 released: %s', async mixed => {
  const pct = 125;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id && t.name !== PANE);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, cancel = false, enabled = true) {
    if (id) {
      const b = find(id, enabled).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * win.innerWidth / canvas.width,
        clientY: (b.y + b.height / 2) * win.innerHeight / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : cancel ? 'pointercancel' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: cancel ? -1 : 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, pct, false, 'on', 0.35]);
    const title = () => JSON.stringify([c.screen(), c.state(), c.bindings(), c.options(), saves.account(),
      find('menu.title.ride').hit, c.store.textSizePct()]);
    const opening = title();
    expect([c.screen().id, c.state(), keyIntent('F13', 'page', false, c.bindings())]).toEqual(['title', null, null]);
    if (mixed) {
      // Read-only event access witnesses: keyIntent reads shift after the
      // app accepts the press. No calls to setAttached or setRideDevice.
      for (const type of ['keydown', 'keyup']) {
        let reads = 0, shifts = 0;
        const event = Object.assign(new Event(type, { cancelable: true }), {
          key: 'F13', repeat: false, altKey: false, ctrlKey: false, metaKey: false,
        });
        Object.defineProperties(event, {
          code: { get() { reads++; return 'F13'; } },
          shiftKey: { get() { shifts++; return false; } },
          timeStamp: { value: time + (type === 'keydown' ? 0.25 : 0.75) },
        });
        win.dispatchEvent(event);
        console.log('title', JSON.stringify({ type, reads, shifts, unchanged: title() === opening }));
        expect(reads).toBeGreaterThan(0);
        if (type === 'keydown') expect(shifts).toBeGreaterThan(0);
        expect([event.defaultPrevented, c.halted(), title() === opening]).toEqual([false, false, true]);
      }
    }
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const take = () => snapshot(sink.rendered!, c.layout().safe, 1);
    const faults = new Map<string, string[]>();
    const verify = (at: string, ok: boolean, why: string) => {
      if (!ok) faults.set(why, [...(faults.get(why) ?? []), at]);
    };
    const rise: unknown[] = [];
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'entrance') {
        const p = take();
        rise.push([m.step, p.faces.map(f => [f.rim, f.interior]), p.labels.length, p.printed, p.visible, c.handSubmittedPair()]);
        verify('rise:' + m.step, !seen().length && !c.handSubmittedPair(), 'premature lesson credit');
      }
      if (m?.name === 'rest') break;
    }
    console.log('rise', JSON.stringify({ mixed, rise }));
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    expect([hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item), state.charges.reroll])
      .toEqual([1, 1, 2, deal, 1]);
    expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
    const actions = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    const account = () => [state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick];
    const before = structuredClone(account()), cards = state.stats.cards, tick = state.clock.tick;
    const rack = [104, 154].flatMap(y => Array.from({ length: 6 }, (_, j) => [[10 + j * 48, y, 44, 44], true]));
    const home = [62, 108, 36, 36];
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s')), steps = ticksOf(settingNumber('level_up_choice_s'));
    expect([fly, land, steps]).toEqual([8, 23, 24]);
    const first = take();
    const submitted: typeof first[] = [];
    sink.inspect = page => submitted.push(snapshot(page, c.layout().safe, 1));
    let receipt = false;
    const shown = new Set<string>();
    const check = (p: typeof first, at: string, step = -1) => {
      const paired = c.handSubmittedPair();
      console.log('page', JSON.stringify({ mixed, at, step, gate: state.run.gateTick, tick: state.clock.tick,
        device: c.ui().lesson?.device, paired, seen: seen(), actions: actions(), ...p }));
      verify(at, same(rack, p.slots) && same(p.sword, [{ box: [14,108,36,36], bright: true }]), 'pinned equipment');
      verify(at, same(before, account()) && state.run.overlay === hand && !actions().length && !seen().length
        && !p.rank.length, 'early action, rank, clock or credit');
      const offered = step < fall ? deal : deal.slice(0, 1);
      verify(at, same(p.faces.map(f => f.name), offered.map(id => 'card ' + id)), 'exposed seats');
      verify(at, p.labels.length === offered.length && p.faces.every(f => f.rim === 1 && f.interior === 0), 'one New on each rim');
      if (step < 0) {
        for (const key of p.visible) shown.add(key);
        verify(at, same(p.visible, [FIRST_CARD]) || same(p.visible, pair), 'first tip on visible plate');
        verify(at, same(p.printed, p.visible), 'covered or double tip');
        verify(at, p.lance.length === 1 && p.lance[0]!.bright, 'source artwork');
      }
      verify(at, !paired || pair.every(key => shown.has(key)), 'unshown pair receipt');
      verify(at, !receipt || paired, 'lost receipt');
      receipt ||= paired;
    };
    check(first, 'first rest');
    const submit = (at: string, step = -1) => {
      submitted.length = 0;
      frame();
      if (!submitted.length) throw new Error('No submission ' + at);
      submitted.forEach((p, i) => check(p, at + ':' + i, step));
      return submitted[submitted.length - 1]!;
    };
    let rest = first;
    for (let i = 0; i < 3; i++) rest = submit('settled' + i);
    const lay = c.layout(), card = find('card:0');
    expect([lay.widthPx, lay.heightPx, c.ui().lesson?.device, c.ui().handMoment?.name, hand.inputFrom <= state.run.gateTick,
      card.name, state.run.pause, state.run.frozen]).toEqual([1024, 768, 'touch', 'rest', true, 'card knight_lance', null, false]);
    const source = rest.lance[0]!.box;
    expect(inside({ x: source[0]!, y: source[1]!, width: source[2]!, height: source[3]! }, card.drawn)).toBe(true);
    send(3, 'card:0');
    submit('down');
    const gate = state.run.gateTick;
    send(3);
    for (let step = 0; step < steps; step++) {
      const at = 'choice' + step;
      submit(at, step);
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step, steps });
      for (const p of submitted) {
        verify(at, p.lance.length === 1 + Number(step >= fly), 'separate cue count');
        if (step < fly) continue;
        const t = Math.min(1, (step - fly) / (land - fly)), u = t * t * (3 - 2 * t);
        const goal = home.map((v, i) => source[i]! * (1 - u) + v * u);
        verify(at, p.lance.some(a => a.bright && near(a.box, goal)), 'bright travel to W2');
      }
    }
    frame();
    const hud = take();
    const grant = [c.screen().id, state.run.overlay, c.ui().handMoment, actions(),
      state.build.weapons.map(w => [w.item, w.rank]), state.build.relics, state.stats.cards, state.clock.tick, state.charges];
    console.log('grant', JSON.stringify({ mixed, gate, grant, hud, seen: seen(), receipt, shown: [...shown],
      faults: Object.fromEntries(faults) }));
    expect(grant).toEqual(['hud', null, null, [{ type: 'pick', position: 0, tick: gate }],
      [['greatsword', 1], [deal[0], 1]], before[2], cards + 1, tick + 1, before[0]]);
    expect(hud.slots).toEqual(rack);
    expect(hud.lance).toEqual([{ box: home, bright: true }]);
    expect(hud.rank).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    expect(c.handSubmittedPair()).toBe(false);
    expect.soft(seen(), 'credit only submitted words, Tools may defer').toEqual(pair.filter(key => shown.has(key)));
    expect.soft(receipt).toBe(shown.has(CARD_TOOLS) && shown.has(FIRST_CARD));
    expect.soft(Object.fromEntries(faults)).toEqual({});
  } finally {
    sink.inspect = null;
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
