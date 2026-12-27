// 037: the keyboard lift owns the departure, not the most recent input.
// Use the same external rendering and browser boundaries as pc-mixed-13829.
import { PAD } from '../../src/app/inputs/gamepad';
import { groundOf } from '../../src/app/inputs/mouse';
import { STEER_GRID } from '../../src/sim/contract/index';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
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


const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const gold = parsePaint(styles.focus_ring.gold)!;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);

function observe(page: Composed, safe: Rect, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha, dark: i.art?.darken }));
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && visible(i) && slots.some(s => matches(i.rect, s.rect))).map(i => i.rect);
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  return { slots: slots.map(s => s.rect), art, rings, filled };
}

for (const dpr of [2, 1.5]) {
  for (const target of [1, 2]) for (const shift of [true, false]) {
    it('PC125 Digit2 blank click DPR' + dpr + ' H' + target + ' Shift=' + shift,
      () => ride(dpr, target, 'keys', shift, false), RIDES_REAL_LOOP_MS);
  }
  it('PC125 calm keyboard ring DPR' + dpr, () => ride(dpr, 1, 'keys', true, true), RIDES_REAL_LOOP_MS);
}
for (const source of ['mouse', 'pad'] as const) {
  it('PC125 late Shift cannot lend keyboard art to ' + source, async () => {
    const unchanged = await ride(2, 1, source, false, false);
    expect(await ride(2, 1, source, true, false)).toEqual(unchanged);
  }, RIDES_REAL_LOOP_MS);
}

async function ride(dpr: number, target: number, source: 'keys' | 'mouse' | 'pad', shift: boolean, calm: boolean) {
  const width = 1920 / dpr, height = 1080 / dpr, pct = 125;
  let button = -1;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => source !== 'pad' ? [] :
    [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }] });
  expect(COMMITTED_FAULTS).toEqual([]);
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
    if (c.halted() || sink.renders !== n + 1 || !sink.rendered) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  function pointer(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'click', clientX = 2, clientY = 2) {
    const move = type === 'pointermove', down = type === 'pointerdown';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse',
      isPrimary: true, button: move ? -1 : 0, buttons: down ? 1 : 0,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + 0.1 });
    (down || type === 'click' ? canvas : win).dispatchEvent(event);
  }
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    if (source === 'pad') { button = PAD.a; frame(); button = -1; }
    else { key('Enter'); key('Enter', 'keyup'); }
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width * dpr, heightPx: height * dpr });
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    expect([canvas.width, canvas.height, fly, land, choice]).toEqual([width * dpr, height * dpr, 8, 23, 24]);
    expect([c.window().deviceScale, c.window().touch, c.store.textSizePct(), c.options().reduceMotion])
      .toEqual([dpr, false, pct, calm]);
    const faults: string[] = [];
    for (let no = 1; no <= target; no++) {
      for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
      }
      const state = c.state()!, hand = state.run.overlay;
      if (hand?.kind !== 'hand' || hand.handNo !== no) throw Error('Missing earned H' + no);
      const id = hand.cards[1].item!;
      expect(id).toBe(no === 1 ? 'blight_curse' : 'iron_bulwark');
      const shot = () => observe(sink.rendered!, layout.safe, id);
      const prior = picks(), start = gear(), tick = state.clock.tick, charges = structuredClone(state.charges);
      for (let i = 1; i < 6; i++) frame();
      const before = shot();
      expect([before.slots.length, before.filled[no], prior.length, start.length]).toEqual([12, 0, no - 1, no]);
      const card = sink.rendered!.controls.find(k => k.id === 'card:1' && k.enabled && !k.unseen)!.drawn;
      const x = cx(card) / dpr, y = cy(card) / dpr;
      if (source === 'mouse') pointer('pointerdown', x, y);
      else if (source === 'pad') {
        for (let i = 0; i < 8 && game.focus() !== 'card:1'; i++) {
          button = PAD.right; frame(); button = -1; frame();
        }
        expect(game.focus()).toBe('card:1');
        button = PAD.a;
      } else {
        expect(c.ui().lesson?.device).toBe('keys');
        key('Digit2');
      }
      for (let i = 0; i < 37; i++) frame();
      const held = shot(), gate = state.run.gateTick;
      expect([c.ui().handMoment?.name, held.art.length, held.art[0]?.clear, gear(), picks()])
        .toEqual(['rest', 1, true, start, prior]);
      const origin = held.art[0].box;
      if (source === 'mouse') pointer('pointerup', x, y);
      else if (source === 'pad') button = -1;
      else key('Digit2', 'keyup');

      const trace = [];
      for (let step = 0; step < choice; step++) {
        if (no === target) {
          if (source === 'keys' && step === 12) {
            const p = 2 * dpr;
            expect(sink.rendered!.controls.filter(({ hit, unseen }) => !unseen && hit.x <= p && hit.y <= p
              && hit.x + hit.width > p && hit.y + hit.height > p)).toEqual([]);
            pointer('pointermove'); pointer('pointerdown');
          }
          if (source === 'keys' && step === 13) { pointer('pointerup'); pointer('click'); }
          if (shift && step === 17) key('ShiftLeft');
        }
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step, steps: choice, by: 'pick', chosen: 1 });
        expect([state.clock.tick, state.run.gateTick, state.stats.cards, gear(), picks(), state.charges])
          .toEqual([tick, gate, no - 1, start, prior, charges]);
        const { art, slots, filled, rings } = shot();
        expect([slots, filled]).toEqual([before.slots, before.filled]);
        const copies = Number(m.parts.cards[1].light > 0);
        trace.push({ step, device: c.ui().lesson?.device, sourceCount: copies, art, rings });
      }
      frame();
      const hud = shot();
      expect([c.screen().id, state.run.overlay, state.stats.cards, gear(), state.build.relics, picks(),
        state.clock.tick, state.run.gateTick, state.charges]).toEqual(['hud', null, no, [...start, [id, 1]], [],
          [...prior, { type: 'pick', position: 1, tick: gate }], tick + 1, gate + 1, charges]);
      expect([hud.slots, hud.filled[no], hud.art.length, hud.rings]).toEqual([before.slots, 1, 1, []]);
      const end = hud.art[0];
      expect([inside(end.box, hud.slots[no]), end.alpha, end.dark, end.clear]).toEqual([true, 1, 0, true]);
      if (no === target && shift) key('ShiftLeft', 'keyup');
      expect(c.faceLaid()).toBeNull();
      if (no === target && source === 'keys') {
        const point = { x: width * 41 / 48, y: height * 31 / 54 };
        // The event is in client pixels, not backing pixels.
        const aim = groundOf(point, { width, height }, state.view);
        const dx = aim.x - state.rider.pos.x, dy = aim.y - state.rider.pos.y;
        const scale = STEER_GRID / Math.hypot(dx, dy);
        pointer('pointermove', point.x, point.y);
        frame();
        expect(c.faceLaid()).toEqual({ side: Math.sign(dx), x: Math.round(dx * scale) + 0, y: Math.round(dy * scale) + 0 });
        expect(c.replay()!.inputs.filter(i => i.type === 'face')).toEqual([{ type: 'face', tick: gate + 1, ...c.faceLaid() }]);
      }
      console.log('PC14039', JSON.stringify({ dpr, no, target, source, shift, calm, tick, gate, id, origin,
        trace, end, gear: gear(), picks: picks(), aim: c.faceLaid() }));
      // A non-key departure can have its own presentation. A later key
      // must not introduce a traveler or ring that was not there before.
      if (source !== 'keys') return trace.map(({ art, rings }) => ({ art, rings }));
      let last = Infinity;
      for (const { step, sourceCount, art, rings } of trace) {
        const flying = !calm && step >= fly && step <= land;
        const at = 'H' + no + ' C' + step;
        if (art.length !== sourceCount + Number(flying)) faults.push(at + ' art count');
        if (calm ? rings.length !== 1 || !matches(rings[0], hud.slots[no]) : rings.length) faults.push(at + ' ring');
        if (!flying) continue;
        const cue = art[sourceCount];
        if (!cue || !cue.clear || cue.alpha !== 1 || cue.dark !== 0) { faults.push(at + ' brightness'); continue; }
        const dist = Math.hypot(cx(cue.box) - cx(end.box), cy(cue.box) - cy(end.box));
        if (dist >= last || (step === fly && !matches(cue.box, origin))
          || (step === land && !matches(cue.box, end.box))) faults.push(at + ' trajectory');
        last = dist;
      }
    }
    expect(faults).toEqual([]);
    return [];
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
