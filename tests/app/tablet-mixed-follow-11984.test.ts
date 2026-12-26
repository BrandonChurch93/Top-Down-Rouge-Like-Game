// 11913 proves a weapon pick but stops at HUD. Check the other row,
// the deferred lesson on the next earned hand, and cancellation independently.
// The renderer seams are the same; steer to real gems with a floating thumb.
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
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
    rank: pieces('pips').filter(i => slots[6] && inside(i.rect, slots[6].rect) && clear(i)).map(i => i.piece?.state),
    sword: icons('greatsword'), heart: icons(deal[2]!), bow: icons('longbow'), faces, labels: labels.map(i => flat(i.rect)),
    visible, printed: pair.flatMap(key => wordsOf(key).map(() => key)),
    hits: targets.map(t => ({ id: t.id, enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}

it.each(['heart', 'paid', 'cancel'])('released title F13, native touch follow-through: %s', async route => {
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
    {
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
    const kept = () => saves.account().first_ride.filter(k => pair.includes(k));
    const paid = route === 'paid';
    const steps = ticksOf(settingNumber('level_up_choice_s'));
    const delay = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(delay), land = ticksOf(delay + settingNumber('level_up_choice_fly_s'));
    expect([fly, land, steps]).toEqual([8, 23, 24]);
    send(1, 'menu.title.ride');
    send(1);
    const handNow = () => {
      const h = c.state()?.run.overlay;
      return h?.kind === 'hand' ? h : null;
    };
    const settled = (n: number) => {
      const h = handNow();
      return h?.handNo === n && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= h.inputFrom;
    };
    for (let n = 0; n < handLimit() && !settled(1); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    expect(settled(1)).toBe(true);
    const state = c.state()!, h = handNow()!;
    const actions = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    const health = () => [state.rider.hp, state.rider.maxHp, state.build.derived.maxHp, state.build.derived.regenPerS];
    const build = () => [state.stats.cards, state.clock.tick, state.build.weapons, state.build.relics, health()];
    const original = structuredClone(build()), charges = { ...state.charges }, tick = state.clock.tick;
    const baseHp = health(), cards = state.stats.cards;
    const before = take();
    expect([h.handNo, h.op, h.level, h.cards.map(k => k.item), charges.reroll, tick, baseHp[1]])
      .toEqual([1, 1, 2, deal, 1, 621, 100]);
    expect([c.ui().lesson?.device, before.visible, before.printed, seen(), kept(), c.handSubmittedPair()])
      .toEqual(['touch', [FIRST_CARD], [FIRST_CARD], [], [], false]);
    expect(before.faces.map(f => [f.rim, f.interior])).toEqual([[1,0],[1,0],[1,0]]);
    const submitted: typeof before[] = [];
    sink.inspect = page => submitted.push(snapshot(page, c.layout().safe, 1));
    const faults: string[] = [];
    const check = (ok: boolean, why: string) => { if (!ok) faults.push(why); };
    function step(at: string, second = false) {
      submitted.length = 0;
      frame();
      expect(submitted.length, at).toBeGreaterThan(0);
      check(!c.handSubmittedPair(), at + ': unearned pair');
      check(same(seen(), second ? [FIRST_CARD] : []), at + ': premature credit');
      for (const page of submitted) {
        check(same(page.printed, page.visible), at + ': hidden words');
        check(page.printed.every(k => k === (second ? CARD_TOOLS : FIRST_CARD)) && page.printed.length <= 1,
          at + ': repeated or wrong lesson');
      }
      return submitted[submitted.length - 1]!;
    }
    const trace = (at: string, p: typeof before) => console.log('follow', JSON.stringify({
      route, at, gate: state.run.gateTick, tick: state.clock.tick, hp: health(), charges: state.charges,
      actions: actions(), lessons: p.visible, printed: p.printed, seen: seen(), pair: c.handSubmittedPair(),
      faces: p.faces.map(f => [f.name, f.rim, f.interior]), art: paid ? p.bow : p.heart, R1: p.rank,
    }));
    trace('first', before);
    if (route === 'cancel') {
      send(2, 'card:2');
      step('press');
      send(2, undefined, true);
      for (let n = 0; n <= steps; n++) {
        const page = step('cancel ' + n);
        expect([c.ui().handMoment?.name, actions(), build(), state.charges, page.heart, page.rank])
          .toEqual(['rest', [], original, charges, before.heart, []]);
      }
      trace('cancelled', take());
      expect([kept(), faults]).toEqual([[], []]);
      return;
    }
    let charge = -1;
    if (paid) {
      send(2, 'run.card.tool_reroll');
      step('reroll down');
      expect([actions(), state.charges, build(), h.op]).toEqual([[], charges, original, 1]);
      charge = state.run.gateTick;
      send(2);
      const swap = ticksOf(settingNumber('level_up_chain_swap_s'));
      const settle = ticksOf(settingNumber('level_up_chain_input_opens_s'));
      expect([swap, settle]).toEqual([15,18]);
      for (let i = 0; i <= swap + settle; i++) {
        const p = step('redraw ' + i), m = c.ui().handMoment!;
        expect([m.name, h.handNo, h.op, build(), actions(), state.charges])
          .toEqual([i < swap ? 'swap' : i < swap + settle ? 'settle' : 'rest', 1, 2, original,
            [{ type: 'reroll', tick: charge }], { ...charges, reroll: 0 }]);
        if ([0, 7, 8, 15, 33].includes(i)) trace('redraw ' + i, p);
      }
      expect(h.cards.map(k => k.item).sort()).toEqual(['iron_bulwark','longbow','spiked_flail']);
      expect(take().visible).toEqual([FIRST_CARD]);
    }
    const balance = { ...charges, reroll: paid ? 0 : 1 };
    const prior = paid ? [{ type: 'reroll', tick: charge }] : [];
    const item = paid ? 'longbow' : deal[2]!, position = h.cards.findIndex(k => k.item === item);
    expect(position).toBeGreaterThanOrEqual(0);
    const id = 'card:' + position, card = find(id);
    expect(card.name).toBe('card ' + item);
    const art = paid ? take().bow : take().heart;
    expect(art).toHaveLength(1);
    const source = art[0]!.box;
    expect(art[0]!.bright && inside({x:source[0]!, y:source[1]!, width:source[2]!, height:source[3]!}, card.drawn)).toBe(true);
    const goal = [14,158,36,36];
    send(3, id);
    trace('press', step('press'));
    const gate = state.run.gateTick;
    send(3);
    for (let n = 0; n < steps; n++) {
      const page = step('choice ' + n);
      trace('choice ' + n, page);
      expect(c.ui().handMoment).toMatchObject({name:'choice', by:'pick', chosen:position, step:n, steps});
      expect([actions(), build(), state.charges]).toEqual([prior, original, balance]);
      for (const p of submitted) {
        if (paid) continue;
        check(same(p.slots, before.slots) && same(p.sword, before.sword) && !p.rank.length, 'rack ' + n);
        check(p.faces.every(f => f.rim === 1 && !f.interior), 'duplicate ' + n);
        check(p.heart.length === 1 + Number(n >= fly), 'cue count ' + n);
        if (n < fly) continue;
        const t = (n - fly) / (land - fly), u = t * t * (3 - 2 * t);
        const target = goal.map((v, i) => source[i]! * (1 - u) + v * u);
        check(p.heart.some(a => a.bright && near(a.box, target)), 'R1 travel ' + n);
      }
    }
    frame();
    const hud = take(), firstActions = [...prior, {type:'pick', position, tick:gate}];
    trace('hud', hud);
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), state.charges, state.stats.cards,
      state.clock.tick, c.handSubmittedPair(), seen()]).toEqual(['hud', null, null, firstActions, balance,
        cards + 1, tick + 1, false, [FIRST_CARD]]);
    expect([state.build.weapons.length, state.build.relics.length]).toEqual(paid ? [2,0] : [1,1]);
    expect(paid ? state.build.weapons[1] : state.build.relics[0]).toMatchObject({item, rank:1});
    if (!paid) {
      expect(hud.heart).toEqual([{box:goal,bright:true}]);
      expect(hud.slots[6]).toEqual([[10,154,44,44],true]);
      expect(hud.rank).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
      expect(health()[1]).toBeCloseTo(110, 8);
      expect(health()[2]).toBeCloseTo(110, 8);
      expect(health()[3]).toBeCloseTo(baseHp[3]! + 0.1, 8);
      expect(health()[0]).toBeCloseTo(Math.min(110, baseHp[0]! + 10 + health()[3]! / 60), 6);
    }
    sink.inspect = null;
    // Follow the earned-tools route through the game's window events. Never
    // place gems, enqueue a hand, set a device, step the core or award XP.
    const thumb = (type: string, x: number, y: number) => {
      const e = Object.assign(new Event(type, {cancelable:true}), {pointerId:4, pointerType:'touch',
        isPrimary:true, button:type === 'pointermove' ? -1 : 0, buttons:type === 'pointerup' ? 0 : 1,
        clientX:x, clientY:y});
      Object.defineProperty(e, 'timeStamp', {value:time + 0.5});
      (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
    };
    let x = 256, y = 600;
    thumb('pointerdown', x, y);
    frame();
    const {middle, reachPx} = game.stick();
    if (!middle) throw new Error('No floating thumb');
    for (let n = 0; n < handLimit() && !state.run.overlay && !state.run.end && !state.run.pause; n++) {
      let best = Infinity;
      x = middle.x; y = middle.y;
      for (const gem of state.field.gems) {
        const dx = gem.pos.x - state.rider.pos.x, dy = gem.pos.y - state.rider.pos.y, distance = Math.hypot(dx,dy);
        if (distance && distance < best) {
          best = distance;
          x = middle.x + reachPx * dx / best;
          y = middle.y + reachPx * dy / best;
        }
      }
      thumb('pointermove', x, y);
      frame();
    }
    thumb('pointerup', x, y);
    console.log('arrival', JSON.stringify({route,tick:state.clock.tick,screen:c.screen(),hand:handNow()?.handNo,
      level:state.xp.level,steered:c.replay()!.inputs.filter(k => k.type === 'steer').length,seen:seen(),faults}));
    expect(c.replay()!.inputs.some(k => k.type === 'steer' && (k.x || k.y))).toBe(true);
    expect(handNow()?.handNo).toBe(2);
    sink.inspect = page => submitted.push(snapshot(page, c.layout().safe, 1));
    for (let n = 0; n < handLimit() && !settled(2); n++) step('second entrance ' + n, true);
    const second = handNow()!;
    expect([settled(2), second.op, actions(), seen(), firstHandLesson(state, c.ui())?.keys])
      .toEqual([true, 1, firstActions, [FIRST_CARD], [CARD_TOOLS]]);
    const rest = step('second rest', true);
    trace('second rest', rest);
    check(same(rest.visible, [CARD_TOOLS]), 'owed Tools not visible at second rest');
    send(5, 'card:0');
    trace('second press', step('second press', true));
    const nextGate = state.run.gateTick;
    send(5);
    for (let n = 0; n < steps; n++) {
      step('second choice ' + n, true);
      expect(c.ui().handMoment).toMatchObject({name:'choice', by:'pick', chosen:0, step:n, steps});
      expect(actions()).toEqual(firstActions);
    }
    frame();
    trace('second hud', take());
    expect([c.screen().id, actions(), state.stats.cards, c.handSubmittedPair()])
      .toEqual(['hud', [...firstActions, {type:'pick', position:0, tick:nextGate}], cards + 2, false]);
    await saves.retry();
    console.log('end', JSON.stringify({route, kept:kept(), seen:seen(), faults}));
    expect([seen(), kept(), faults]).toEqual([pair, pair, []]);
  } finally {
    sink.inspect = null;
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
