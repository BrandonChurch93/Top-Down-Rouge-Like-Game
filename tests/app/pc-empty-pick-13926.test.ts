// The 125% fractional route and 150% native route do not exercise this
// rack. Observe the submitted page, not just the moment's flight fraction.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { groundOf } from '../../src/app/inputs/mouse';
import { STEER_GRID } from '../../src/sim/contract/index';
import type { Composed } from '../../src/ui/compose';
import { itemAddress } from '../../src/ui/item-art';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';
import { RIDES_REAL_LOOP_MS } from './hand-head';

// Same output boundary as pc-key-empty-13813: no GL or field assets.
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

for (const interrupt of [false, true]) {
  it('PC125 native: Digit2 to W2 ' + (interrupt ? 'with a blank click' : 'on keys'), async () => {
    vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
    const { createAppGame } = await import('../../src/app/game');
    const width = 960, height = 540;
    const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
      matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
    const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
      clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
      getBoundingClientRect: () => ({ left: 0, top: 0, width, height }) });
    let next!: FrameRequestCallback, time = 0;
    vi.stubGlobal('window', win);
    vi.stubGlobal('document', Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
      documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) }));
    vi.stubGlobal('getComputedStyle', () => ({}));
    vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    const key = (code: string, type = 'keydown') => win.dispatchEvent(Object.assign(
      new Event(type, { cancelable: true }), { code, repeat: false, shiftKey: false }));
    const pointer = (type: string, clientX = 2, clientY = 2) => {
      const e = Object.assign(new Event(type, { cancelable: true }), { pointerType: 'mouse', pointerId: 1,
        isPrimary: true, clientX, clientY, button: type === 'pointermove' ? -1 : 0,
        buttons: Number(type === 'pointerdown'), movementX: 0, movementY: 0 });
      Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
      (type === 'pointerdown' || type === 'click' ? canvas : win).dispatchEvent(e);
    };
    const saves = createSaves({ door: memoryDoor(new Map()) });
    await saves.open();
    const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
    const c = game.core;
    const frame = () => {
      const before = sink.renders;
      next(time += 16.667);
      if (c.halted() || sink.renders !== before + 1 || !sink.rendered) throw Error('Missing submission');
      return sink.rendered;
    };
    const art = (page: Composed) => page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0
      && i.art?.address === itemAddress('blight_curse') ? [{ box: i.rect, alpha: i.alpha, dark: i.art.darken }] : []);
    const labels = (page: Composed) => page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
      && i.sizePx > 0 && clean(i.text) === clean(words('run.card.badge_new'))).length;
    try {
      await game.ready;
      game.setTextSize(125);
      await saves.retry();
      await game.draw();
      frame();
      expect([c.layout().family, canvas.width, canvas.height, c.window().deviceScale, c.window().touch,
        c.store.textSizePct(), c.options().reduceMotion]).toEqual(['computer', 960, 540, 1, false, 125, false]);
      key('Enter'); key('Enter', 'keyup');
      for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
      }
      const state = c.state()!, hand = state.run.overlay;
      if (hand?.kind !== 'hand' || hand.handNo !== 1) throw Error('Missing first hand');
      expect(hand.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
      // The first rest submission opens the controls. Match the six passive
      // submissions and the 37 held submissions of the observed interaction.
      for (let n = 1; n < 6; n++) frame();
      expect(c.ui().handFocus).toEqual({ card: 0 });
      const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
      const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
      const charges = structuredClone(state.charges), prior = gear(), tick = state.clock.tick;
      key('Digit2');
      for (let n = 1; n < 37; n++) frame();
      const held = frame();
      expect([c.ui().handMoment?.name, labels(held), art(held).length]).toEqual(['rest', 3, 1]);
      const gate = state.run.gateTick, origin = art(held)[0].box;
      key('Digit2', 'keyup');
      const trace = [];
      for (let step = 0; step < 24; step++) {
        if (interrupt && step === 12) {
          expect(sink.rendered!.controls.filter(({ hit, unseen }) => !unseen && hit.x <= 2 && hit.y <= 2
            && hit.x + hit.width > 2 && hit.y + hit.height > 2)).toEqual([]);
          pointer('pointermove'); pointer('pointerdown');
        }
        if (interrupt && step === 13) { pointer('pointerup'); pointer('click'); }
        const page = frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', step, chosen: 1 });
        expect([state.run.gateTick, state.clock.tick, gear(), picks(), state.stats.cards, state.charges])
          .toEqual([gate, tick, prior, [], 0, charges]);
        trace.push({ step, badges: labels(page), pictures: art(page) });
      }
      const hud = frame(), seat = art(hud);
      expect([c.screen().id, state.run.overlay, state.clock.tick, state.run.gateTick, state.stats.cards,
        gear(), state.build.relics, picks(), state.charges]).toEqual(['hud', null, tick + 1, gate + 1, 1,
        [...prior, ['blight_curse', 1]], [], [{ type: 'pick', position: 1, tick: gate }], charges]);
      expect(seat).toEqual([{ box: { x: 52, y: 66, width: 30, height: 30 }, alpha: 1, dark: 0 }]);
      expect(c.faceLaid()).toBeNull();
      expect(c.replay()!.inputs.filter(i => i.type === 'face')).toEqual([]);
      if (interrupt) {
        const target = groundOf({ x: 805, y: 235 }, canvas, state.view);
        const dx = target.x - state.rider.pos.x, dy = target.y - state.rider.pos.y;
        const scale = STEER_GRID / Math.hypot(dx, dy);
        const aim = { side: Math.sign(dx), x: Math.round(dx * scale) + 0, y: Math.round(dy * scale) + 0 };
        pointer('pointermove', 805, 235);
        frame();
        expect(c.faceLaid()).toEqual(aim);
        expect(c.replay()!.inputs.filter(i => i.type === 'face')).toEqual([{ type: 'face', tick: gate + 1, ...aim }]);
      }
      console.log('PC13926', JSON.stringify({ interrupt, gate, tick, trace, seat, gear: gear(), picks: picks(), aim: c.faceLaid() }));
      for (const { step, badges, pictures } of trace) {
        expect.soft(badges, 'New C' + step).toBe(step < 9 ? 3 : 1);
        expect.soft(pictures[0].box, 'face C' + step).toEqual(origin);
        expect.soft(pictures.length, 'art C' + step).toBe(step < 8 ? 1 : 2);
        if (step >= 8) expect.soft(pictures[1], 'bright C' + step).toEqual(
          expect.objectContaining({ alpha: 1, dark: 0 }));
      }
      const middle = trace[16].pictures[1]?.box;
      expect.soft(!!middle && middle.x < origin.x && middle.x > seat[0].box.x,
        'C16 between source and destination').toBe(true);
      expect.soft(trace[23].pictures.slice(1), 'last flight matches first HUD').toEqual(seat);
    } finally {
      game.destroy();
      sink.shown = sink.rendered = null;
      vi.unstubAllGlobals();
    }
  }, RIDES_REAL_LOOP_MS);
}
