// A fresh painter.show does not prove that the app put that page on the glass.
// Follow the actual render argument, including a detached sprite of an older page.
// Clock and earned paid hand as in tablet-resume-10874, but resize the page alone.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import type { Container, RenderTexture, Sprite } from 'pixi.js';
import { watchContext } from '../../src/core/context';
import { FAULT_BACK, RIDE_STOPPED } from '../../src/ui/fault-plate';
import { OFFERS } from '../../src/ui/binders/save_notices';
import { lastingStore } from './save/kit';
import { browser, rules, within } from './save/web';

type Page = Composed['controls'];
type Layer = { controls: Page; texture?: RenderTexture };
type Render = Container | { container: Container; target?: RenderTexture };
const sink = vi.hoisted(() => ({
  painter: null as Container | null, shown: null as Composed | null,
  submits: [] as Layer[][], taken: new Map<RenderTexture, Page>(), closed: false,
}));

function read(root: Container, textures: Map<RenderTexture, Page>): Layer[] {
  const layers: Layer[] = [];
  function visit(node: Container) {
    if (!node.visible || !node.renderable || node.alpha <= 0 || node.destroyed) return;
    if (node === sink.painter && sink.shown) layers.push({ controls: sink.shown.controls });
    const texture = (node as Sprite).texture as RenderTexture | undefined;
    if (texture && textures.has(texture)) {
      const m = node.getGlobalTransform();
      if (m.a * m.d !== m.b * m.c) layers.push({ controls: textures.get(texture)!, texture });
    }
    node.children.forEach(visit);
  }
  visit(root);
  return layers;
}

function render(request: Render) {
  const layers = read('container' in request ? request.container : request, sink.taken);
  if ('target' in request && request.target) {
    sink.taken.set(request.target, structuredClone(layers.flatMap(layer => layer.controls)));
  } else sink.submits.push(layers);
}

vi.mock('../../src/core/renderer', () => ({
  createStage: async (canvas: HTMLCanvasElement) => {
    const context = watchContext(canvas);
    return {
      renderer: {
        resolution: 1, screen: canvas, render,
        resize(width: number, height: number) { Object.assign(canvas, { width, height }); },
        destroy() { context.stop(); sink.closed = true; },
      },
      context, gl: { isContextLost: context.lost },
    };
  },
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
      root = sink.painter = new Container();
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

const pair = [FIRST_CARD, CARD_TOOLS];
const resume = 'run.pause.resume', restart = 'run.pause.restart', leave = 'run.pause.leave';
const lost = 'run.ctrl.lost_resume';
const last = () => sink.submits.at(-1)!;
const enabled = (layers: Layer[], id: string) =>
  layers.flatMap(layer => layer.controls.filter(t => !t.unseen && t.id === id).map(t => t.enabled));
function fresh(layers: Layer[], id: string) {
  expect(layers.map(layer => !!layer.texture), 'one direct page, no borrowed picture').toEqual([false]);
  expect(enabled(layers, id), id).toEqual([true]);
}

it.each(['normal', 'controller', 'takeover', 'loss', 'fault', 'destroy'])('pending tablet turn: %s', async route => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const style = { width: '1024px', height: '768px' };
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style,
    clientWidth: 1024, clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: parseFloat(style.width), height: parseFloat(style.height) }) });
  Object.defineProperties(canvas, {
    clientWidth: { get: () => parseFloat(style.width) }, clientHeight: { get: () => parseFloat(style.height) },
  });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const store = lastingStore(), web = browser();
  const saves = createSaves({ door: store.door(), rules, tabs: web.tab().tabs });
  sink.closed = false;
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.submits.length;
    next(time += 16.667);
    if (c.halted() || sink.submits.length === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = last().flatMap(layer => layer.controls).filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * canvas.clientWidth / canvas.width,
        clientY: (b.y + b.height / 2) * canvas.clientHeight / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 125, 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const offset = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(offset).filter(i => i.type === 'reroll' || i.type === 'pick');
    expect([state.clock.tick, hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who(), state.charges.reroll]).toEqual([621, 1, 1, 2, 'rest', 'touch', true, [], 1]);
    expect(state.run.gateTick).toBe(642);
    const reach = (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) frame();
      expect(clock()).toEqual([621, gate]);
    };
    reach(649);
    send(2, 'run.card.tool_reroll');
    frame();
    expect([actions(), state.charges]).toEqual([[], before.charges]);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const spent = { ...before.charges, reroll: 0 }, paid = [{ type: 'reroll', tick: charge }];
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.build.weapons, state.stats.cards, who(), hand.handNo, hand.op,
        state.xp.handsShown]).toEqual([paid, spent, before.weapons, before.cards, [], 1, 2, 1]);
    };
    expect(charge).toBe(650);
    reach(684);
    unpicked();

    const resize = (width: number, height: number) => {
      Object.assign(win, { innerWidth: width, innerHeight: height });
      win.dispatchEvent(new Event('resize'));
    };
    const turns = c.turnsLaid();
    send(3, 'card:0');
    resize(768, 1024);
    frame();
    expect([state.run.gateTick, c.turnsLaid(), state.run.frozen]).toEqual([685, turns, true]);

    // A guard also applies to the old uncached renderer. If a picture WAS taken,
    // follow that very texture to the submit and require its release on interruption.
    function pending(id: string) {
      const pictures = [...sink.taken.keys()].filter(t => !t.destroyed);
      expect(pictures.length).toBeLessThanOrEqual(1);
      expect(last().length).toBe(1);
      expect(last()[0]!.texture).toBe(pictures[0]);
      expect(enabled(last(), id)).toHaveLength(1);
      return pictures[0];
    }
    const handPicture = pending('card:0');
    const released = () => {
      expect([...sink.taken.keys()].map(t => t.destroyed)).not.toContain(false);
    };
    // No texture even on a submit waiting for a layout. Check the actual
    // controls once the layout is ready, not a previous page still loading.
    const direct = (start: number, id: string) => {
      const shown = sink.submits.slice(start);
      expect(shown.length).toBeGreaterThan(0);
      for (const layers of shown) expect(layers.some(layer => layer.texture)).toBe(false);
      fresh(last(), id);
      released();
    };
    if (route === 'controller') {
      const start = sink.submits.length;
      c.setControllerLost(true);
      frame();
      await game.draw();
      frame();
      expect([c.screen().id, c.turnsLaid()]).toEqual(['controller_lost', turns]);
      direct(start, lost);
      const back = sink.submits.length;
      expect(c.act(lost)).toBe('screen');
      frame();
      await game.draw();
      frame();
      expect(c.turnsLaid()).toBe(turns);
      direct(back, 'card:0');
      unpicked();
      return;
    }

    // A cold family asks for layouts at resize. Yield AFTER checking the
    // first pending picture: draw waits for those files, not a clock step.
    await game.draw();
    expect([state.run.gateTick, c.turnsLaid(), state.run.frozen]).toEqual([685, turns, true]);
    expect(pending('card:0')).toBe(handPicture);
    reach(696);
    expect(c.turnsLaid()).toBe(turns);
    reach(697);
    await game.draw();
    expect([c.turnsLaid(), c.screen().id]).toEqual([turns + 1, 'pause']);
    fresh(last(), resume);
    released();
    reach(706);
    send(3);
    reach(708);
    unpicked();
    const old = structuredClone(last()[0]!.controls);
    resize(1024, 768);
    frame();
    expect([state.run.gateTick, c.turnsLaid(), state.run.frozen, c.screen().id, c.shut(resume)])
      .toEqual([709, turns + 1, true, 'pause', false]);
    const pausePicture = pending(resume);
    expect(enabled(last(), resume)).toEqual([true]);
    const start = sink.submits.length;
    switch (route) {
      case 'normal': {
        for (let g = 710; g <= 720; ++g) {
          frame();
          expect([state.run.gateTick, c.turnsLaid()]).toEqual([g, turns + 1]);
          expect(pending(resume)).toBe(pausePicture);
        }
        frame();
        await game.draw();
        expect([state.run.gateTick, c.turnsLaid()]).toEqual([721, turns + 2]);
        fresh(last(), resume);
        released();
        unpicked();
        expect(!!handPicture && !!pausePicture, 'both turns must actually present a captured page').toBe(true);
        break;
      }
      case 'takeover': {
        const other = createSaves({ door: store.door(), rules, tabs: web.tab().tabs });
        await other.open();
        expect((await within(other.takeOver())).status).toBe('saved');
        expect([c.screen().id, c.saveStands(), c.shut(resume)]).toEqual(['pause', 'elsewhere', true]);
        frame();
        await game.draw();
        frame();
        const offer = OFFERS.other_tab[0]!;
        direct(start, offer);
        expect([enabled(last(), resume), enabled(last(), restart), enabled(last(), leave)])
          .toEqual([[false], [false], [true]]);
        expect(c.act(resume)).toBe('none');

        // Negative witness, separate from the game and its submits. Even with
        // the fresh read-only page in the painter, presenting the previous
        // Pause via a real sprite must fail exactly the same check.
        const { Container, Sprite, RenderTexture } = await import('pixi.js');
        const stale = new Container(), target = RenderTexture.create({ width: 768, height: 1024 });
        stale.addChild(new Sprite(target));
        try {
          const layers = read(stale, new Map([[target, old]]));
          expect(enabled(layers, resume)).toEqual([true]);
          expect(enabled(layers, offer)).toEqual([]);
          expect(() => fresh(layers, offer)).toThrow(/one direct page/);
        } finally {
          stale.destroy({ children: true });
          target.destroy(true);
        }
        break;
      }
      case 'loss': {
        const event = new Event('webglcontextlost', { cancelable: true });
        canvas.dispatchEvent(event);
        expect([event.defaultPrevented, c.holding()]).toEqual([true, true]);
        released();
        canvas.dispatchEvent(new Event('webglcontextrestored'));
        await game.draw();
        frame();
        direct(start, resume);
        break;
      }
      case 'fault': {
        const fault = new Error('device disappeared during disconnect');
        const log = vi.spyOn(console, 'error').mockImplementation(() => {});
        try {
          const event = new Event('gamepaddisconnected');
          Object.defineProperty(event, 'gamepad', { get() { throw fault; } });
          win.dispatchEvent(event);
          expect(log.mock.calls).toEqual([[fault]]);
        } finally { log.mockRestore(); }
        expect([c.halted(), c.screen().id]).toEqual([true, RIDE_STOPPED]);
        direct(start, FAULT_BACK);
        break;
      }
      case 'destroy':
        game.destroy();
        expect([sink.closed, sink.submits.length]).toEqual([true, start]);
        released();
        break;
    }
    expect(c.turnsLaid()).toBe(turns + (route === 'normal' ? 2 : 1));
  } finally {
    if (!sink.closed) game.destroy();
    sink.shown = sink.painter = null;
    sink.submits.length = 0;
    sink.taken.clear();
    vi.unstubAllGlobals();
  }
});
