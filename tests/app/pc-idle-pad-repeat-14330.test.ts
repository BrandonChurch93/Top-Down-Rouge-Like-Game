// A fresh mouse pick after an ordinary pointer attempt must keep the same
// submitted picture as without a controller. As in 14288, measure the
// rendered page, not just the animation plan or the eventual inventory.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';

const sink = vi.hoisted(() => ({ renders: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const gold = parsePaint(styles.focus_ring.gold)!;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);

function observe(page: Composed, safe: Rect, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha, bright: i.art?.fit === 'contain' && !i.art.darken && !i.fade && !i.turn && !i.ends }));
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && slots.some(s => matches(i.rect, s.rect))).map(i => ({ box: i.rect, clear: visible(i) && i.alpha === 1 && i.stroke?.alpha === gold.alpha }));
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const news = page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words('run.card.badge_new'))).length;
  return { slots: slots.map(s => s.rect), lit: slots.every(s => visible(s) && s.alpha === 1), art, rings, filled, news };
}

const dpr = 2, width = 960, height = 540, x = 183, y = 327;
const choice = ticksOf(settingNumber('level_up_choice_s'));
const from = settingNumber('level_up_choice_fly_from_s');
const fly = ticksOf(from), land = ticksOf(from + settingNumber('level_up_choice_fly_s'));

type Route = 'miss' | 'drag' | 'mouse pair' | 'interrupt';
type Pad = 'none' | 'idle' | 'active' | 'replug' | 'loss';
async function ride(route: Route, pad: Pad, calm: boolean) {
  let pulse = false, pulses = 0;
  let polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    if (pulse) pulses++;
    return pad !== 'none' && !(pulse && pad === 'loss') ? [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, pulse && pad === 'active' ? 1 : 0, 0], buttons: Array.from({ length: 17 }, () =>
        ({ pressed: false, touched: false, value: 0 })) }] : [];
  } });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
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
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  function mouse(down: boolean, clientX = x, clientY = y, move = false) {
    const e = Object.assign(new Event(move ? 'pointermove' : down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: move ? -1 : 0, buttons: down ? 1 : 0, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (down && !move ? canvas : win).dispatchEvent(e);
  }

  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(125);
    await saves.retry();
    await game.draw();
    frame();
    const titlePolls = polls;
    key('Enter');
    key('Enter', 'keyup');
    const layout = c.layout();
    const setup = [layout.family, layout.widthPx, layout.heightPx, canvas.width, canvas.height,
      c.window().deviceScale, c.window().touch, c.store.textSizePct(), c.options().reduceMotion];
    const status = () => {
      const s = c.state()!;
      return structuredClone({ tick: s.clock.tick, gate: s.run.gateTick, cards: s.stats.cards, charges: s.charges,
        gear: s.build.weapons.map(w => [w.item, w.rank]), relics: s.build.relics,
        picks: c.replay()!.inputs.filter(i => i.type === 'pick') });
    };
    async function reach(id: string) {
      for (let i = 0; i < handLimit(); i++) {
        if (c.asking() || game.world().entering) await game.draw();
        const page = sink.rendered, combat = c.screen().id === 'hud';
        frame();
        const hand = c.state()?.run.overlay;
        if (hand?.kind !== 'hand') continue;
        if (!combat || !page) throw Error('Missing pre-deal HUD');
        const deal = [hand.handNo, hand.op, hand.cards.map(k => k.item), c.ui().lesson?.device];
        const before = structuredClone(observe(page, layout.safe, id));
        for (let j = 0; j < handLimit() && c.ui().handMoment?.name !== 'rest'; j++) frame();
        return { deal, before, start: status() };
      }
      throw Error('Missing earned hand for ' + id);
    }
    const h1 = await reach(first[1]);
    const pair = route === 'mouse pair';
    const middle = sink.rendered!.controls.find(k => k.id === 'card:1' && !k.unseen && k.enabled)!.drawn;
    const mx = cx(middle) / dpr, my = (middle.y + middle.height / 2) / dpr;
    if (pair) mouse(true, mx, my);
    else key('Digit2');
    frame();
    const firstGate = c.state()!.run.gateTick;
    if (pair) mouse(false, mx, my);
    else key('Digit2', 'keyup');
    const firstSteps = Array.from({ length: choice }, () => {
      frame();
      const m = c.ui().handMoment;
      return [m?.name, m?.step, m?.chosen];
    });
    frame();
    const prior = status();
    const firstHud = structuredClone(observe(sink.rendered!, layout.safe, first[1]));
    const h2 = await reach(second[0]);
    const shot = () => structuredClone(observe(sink.rendered!, layout.safe, second[0]));
    const rest = () => {
      const controls = sink.rendered!.controls.filter(k => !k.unseen);
      const bounds = controls.filter(k => k.id.startsWith('card:')).map(k => [k.id, k.drawn, k.hit]);
      const owners = controls.filter(k => x * dpr >= k.hit.x && x * dpr < k.hit.x + k.hit.width
        && y * dpr >= k.hit.y && y * dpr < k.hit.y + k.hit.height).map(k => k.id);
      return structuredClone({ bounds, owners, name: c.ui().handMoment?.name, state: status(), art: shot().art });
    };
    const cards = [0, 1, 2].map(i =>
      sink.rendered!.controls.find(k => k.id === 'card:' + i && k.enabled && !k.unseen)!.drawn);
    const blank = () => sink.rendered!.controls.filter(k => !k.unseen && 2 * dpr >= k.hit.x && 2 * dpr < k.hit.x + k.hit.width
      && 2 * dpr >= k.hit.y && 2 * dpr < k.hit.y + k.hit.height).map(k => k.id);
    const initial = rest(), misses = blank(), attempts: ReturnType<typeof rest>[] = [];
    const wait = () => { frame(); attempts.push(rest()); };
    if (!pair) {
      if (route === 'drag') {
        mouse(true);
        wait();
        mouse(true, 2, 2, true);
        wait();
      } else {
        mouse(true, 2, 2);
        wait();
      }
      mouse(false, 2, 2);
      wait();
    }
    mouse(false, x, y, true);
    wait();
    const ready = rest(), restPolls = polls;
    mouse(true);
    const held = Array.from({ length: 5 }, (_, i) => {
      pulse = pad === 'loss' ? i >= 1 : i === 1 && (pad === 'active' || pad === 'replug');
      if (pulse && pad === 'replug') {
        const id = 'Xbox Wireless Controller';
        win.dispatchEvent(Object.assign(new Event('gamepaddisconnected'), { gamepad: { id, index: 0, connected: false } }));
        win.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: { id, index: 0, connected: true } }));
      }
      frame();
      if (pad !== 'loss') pulse = false;
      return rest();
    });
    const downPolls = polls;
    mouse(false);
    const trace = Array.from({ length: choice }, (_, i) => {
      if (route === 'interrupt' && i === 12) { mouse(true); mouse(false); }
      frame();
      const m = c.ui().handMoment;
      return { moment: [m?.name, m?.step, m?.steps, m?.by, m?.chosen, m?.before?.map(k => k.item)],
        light: m?.parts.cards[0]?.light, slotLit: m?.parts.slotLit, flight: m?.parts.flight,
        state: status(), page: shot() };
    });
    frame();
    const hud = shot(), previous = structuredClone(observe(sink.rendered!, layout.safe, first[1]));
    const handoff = [c.screen().id, c.state()!.run.overlay, c.ui().handMoment];
    const granted = status();
    // A repeated press after the award cannot create another pick.
    mouse(true);
    frame();
    mouse(false);
    frame();
    const repeated = status();
    console.log('PC14330', JSON.stringify({ route, pad, calm, setup, firstGate, pulses, misses, ready,
      attempts: attempts.map(a => [a.name, a.state.gate, a.state.tick]), held: held.map(a => [a.name, a.state.gate]),
      trace: trace.map(s => [s.moment[1], s.page.art.map(a => a.box), s.page.rings.map(a => a.box),
        s.state.tick, s.state.gate, s.state.cards]), granted, repeated }));
    return { setup, titlePolls, restPolls, downPolls, polls, pulses, h1, firstGate, firstSteps, prior,
      firstHud, h2, cards, initial, misses, attempts, ready, held, trace, hud, previous, handoff, granted, repeated };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

type Run = Awaited<ReturnType<typeof ride>>;
function verify(r: Run, route: Route, calm: boolean, label: Pad) {
  const cleanPick = label === 'idle' || label === 'none';
  expect(r.pulses > 0).toBe(!cleanPick);
  expect(r.setup).toEqual(['computer', 1920, 1080, 1920, 1080, 2, false, 125, calm]);
  expect(r.restPolls).toBeGreaterThan(r.titlePolls);
  expect(r.downPolls).toBeGreaterThan(r.restPolls);
  expect(r.polls).toBeGreaterThan(r.downPolls);
  expect(r.h1.deal).toEqual([1, 1, first, 'keys']);
  expect(r.h2.deal).toEqual([2, 1, second, 'keys']);
  expect(r.firstSteps).toEqual(Array.from({ length: choice }, (_, i) => ['choice', i, 1]));
  expect([r.h1.start.cards, r.h1.start.picks, r.h1.start.gear.length]).toEqual([0, [], 1]);
  const priorPick = { type: 'pick', position: 1, tick: r.firstGate };
  const priorGear = [...r.h1.start.gear, [first[1], 1]];
  expect([r.prior.cards, r.prior.gear, r.prior.picks, r.prior.charges])
    .toEqual([1, priorGear, [priorPick], r.h1.start.charges]);
  const { start, before } = r.h2;
  expect(r.misses).toEqual([]);
  expect(r.attempts).toHaveLength(route === 'mouse pair' ? 1 : route === 'drag' ? 4 : 3);
  expect([start.cards, start.gear, start.picks, start.relics]).toEqual([1, priorGear, [priorPick], []]);
  expect([before.lit, before.slots.length, before.filled[1], before.filled[2], before.art])
    .toEqual([true, 12, 1, 0, []]);
  const box = r.cards[0], origin = r.ready.art[0].box;
  expect([Math.round(cx(box) / dpr), Math.round((box.y + box.height) / dpr) - 1]).toEqual([x, y]);
  expect(inside(origin, box)).toBe(true);
  for (const [elapsed, p] of [r.initial, ...r.attempts, ...r.held].entries()) {
    expect(p.bounds).toEqual(r.cards.map((b, i) => ['card:' + i, b, b]));
    expect([p.owners, p.name, p.state, p.art]).toEqual([['card:0'], 'rest', { ...start, gate: start.gate + elapsed },
      [{ box: origin, clear: true, alpha: 1, bright: true }]]);
  }
  expect(r.ready).toEqual(r.attempts.at(-1));
  const lift = { ...start, gate: start.gate + r.attempts.length + 5 };
  expect(r.handoff).toEqual(['hud', null, null]);
  expect(r.granted).toEqual({ ...start, tick: start.tick + 1, gate: lift.gate + 1, cards: 2,
    gear: [...priorGear, [second[0], 1]], picks: [priorPick, { type: 'pick', position: 0, tick: lift.gate }] });
  expect([r.repeated.cards, r.repeated.picks, r.repeated.gear, r.repeated.charges])
    .toEqual([2, r.granted.picks, r.granted.gear, r.granted.charges]);
  expect(r.previous.art).toEqual(r.firstHud.art);
  expect(r.previous.art).toHaveLength(1);
  expect(inside(r.previous.art[0].box, before.slots[1])).toBe(true);
  const { hud } = r;
  expect([hud.lit, hud.slots, hud.filled, hud.rings, hud.news, hud.art.length])
    .toEqual([true, before.slots, before.filled.map((n, i) => i === 2 ? 1 : n), [], 0, 1]);
  const end = hud.art[0];
  expect(end.bright && end.clear && end.alpha === 1 && inside(end.box, hud.slots[2])).toBe(true);

  const faults: string[] = [];
  for (const [step, s] of r.trace.entries()) {
    const p = s.page, at = label + ' C' + step;
    expect(s.moment, at).toEqual(['choice', step, choice, 'pick', 0, second]);
    expect(s.state, at).toEqual(lift);
    expect([p.lit, p.slots, p.filled], at).toEqual([true, before.slots, before.filled]);
    const live = cleanPick && (route !== 'interrupt' || step < 12);
    const planned = !calm && step >= fly && step <= land;
    const flying = live && planned;
    expect([s.slotLit, s.flight], at).toEqual([calm, planned && step < land ? (step - fly) / (land - fly) : null]);
    const source = Number(s.light! > 0);
    if (source && (!p.art[0]?.clear || !matches(p.art[0].box, origin))) faults.push(at + ' source');
    if (p.rings.length !== Number(live && calm) || (live && calm && (!p.rings[0]?.clear || !matches(p.rings[0].box, before.slots[2]))))
      faults.push(at + ' gold outlines ' + p.rings.length + '/' + Number(live && calm));
    if (p.art.length !== source + Number(flying))
      faults.push(at + ' bell art ' + p.art.length + '/' + (source + Number(flying)));
    if (!flying) continue;
    const cue = p.art[source], t = (step - fly) / (land - fly), mix = t * t * (3 - 2 * t);
    if (!cue?.clear || !cue.bright || cue.alpha !== 1 || !coords(origin).every((v, i) =>
      Math.abs(coords(cue.box)[i] - (v + mix * (coords(end.box)[i] - v))) < 1e-6))
      faults.push(at + ' missing or misplaced bright traveler');
  }
  expect.soft(faults, label).toEqual([]);
}

for (const calm of [false, true]) {
  const mode = calm ? 'calm' : 'full';
  for (const route of ['miss', 'drag', 'mouse pair', 'interrupt'] as const) {
    it('PC125 repeat ' + route + ' ' + mode, async () => {
      expect(COMMITTED_FAULTS).toEqual([]);
      expect([fly, land, choice]).toEqual([8, 23, 24]);
      const control = await ride(route, 'none', calm);
      const idle = await ride(route, 'idle', calm);
      verify(control, route, calm, 'none');
      verify(idle, route, calm, 'idle');
      expect(idle.ready).toEqual(control.ready);
      expect(idle.held).toEqual(control.held);
      expect(idle.granted).toEqual(control.granted);
      expect(idle.hud).toEqual(control.hud);
      const differences = idle.trace.flatMap(({ page }, step) =>
        JSON.stringify(page) === JSON.stringify(control.trace[step].page) ? [] : ['C' + step]);
      expect(differences, 'submitted differences').toEqual([]);
    }, RIDES_REAL_LOOP_MS);
  }
  for (const pad of ['active', 'replug', 'loss'] as const) {
    it('PC125 repeat excludes ' + pad + ' ' + mode, async () => {
      verify(await ride('miss', pad, calm), 'miss', calm, pad);
    }, RIDES_REAL_LOOP_MS);
  }
}
