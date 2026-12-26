// A correct contain-fit still leaves a bright seam if the new ground misses the old page's dim.
// Observe the real app's submits at the renderer boundary, not a pixel readback.
import type { Container, Texture } from 'pixi.js';
import { parsePaint } from '../../../src/ui/compose';
import styles from '../../../src/data/ui/styles.json';
import { settingNumber } from '../../../src/data/index';
import '../../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import type { Composed } from '../../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../../src/ui/kit-register';
import { handLimit, SEED } from '../helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../../src/ui/binders/teach_captions';
import type { Rect } from '../../../src/ui/window-rule';

type Shade = { color: number; alpha: number };
const sink = vi.hoisted(() => ({
  shown: null as Composed | null, rendered: null as Composed | null,
  captures: [] as Texture[], grounds: 0, submits: 0,
  held: [] as { shades: Shade[]; nodes: Container[] }[],
}));
vi.mock('../../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const screen = { width: canvas.width, height: canvas.height };
    return {
      renderer: {
        screen, resolution: 1,
        resize(width: number, height: number) {
          canvas.width = screen.width = width;
          canvas.height = screen.height = height;
        },
        render(input: Container | { container: Container; target?: Texture }) {
          const { container, target } = input instanceof Container ? { container: input, target: undefined } : input;
          if (target) {
            sink.captures.push(target);
            return;
          }
          sink.submits++;
          const front = container.children.at(-1);
          if (!(front instanceof Sprite) || !sink.captures.includes(front.texture)) {
            sink.rendered = sink.shown;
            return;
          }
          expect(container.children[0].label).toBe('floor:' + screen.width + ':' + screen.height);
          expect([container.alpha, front.alpha, front.tint, front.visible, front.texture.destroyed])
            .toEqual([1, 1, 0xffffff, true, false]);
          const nodes = container.children.slice(1, -1);
          const shades = nodes.map(node => {
            if (!(node instanceof Sprite)) throw Error('Unexpected layer above ground');
            expect([node.visible, node.renderable, node.x, node.y, node.width, node.height])
              .toEqual([true, true, 0, 0, screen.width, screen.height]);
            return { color: node.tint, alpha: node.alpha };
          });
          sink.held.push({ shades, nodes });
        },
        destroy() {},
      },
      context: { lost: () => false, losses: () => 0, onChange() {} },
      gl: { isContextLost: () => false },
    };
  }, finish() {} };
});
vi.mock('../../../src/app/world', async load => {
  const real = await load<typeof import('../../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {},
    turnGround(w: number, h: number) {
      const root = new Container({ label: 'floor:' + w + ':' + h });
      sink.grounds++;
      return { root, drop() { sink.grounds--; root.destroy(); } };
    } }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container({ label: 'page' });
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

const pair = [FIRST_CARD, CARD_TOOLS];

it.each(['HUD', 'entrance fade', 'paid hand and Pause'])('extend only the submitted field shade: %s', async route => {
  sink.held.length = sink.captures.length = 0;
  const calm = true;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = 1024; height = 768; style = { width: '', height: '' };
    isConnected = true; hidden = false;
    checkVisibility() { return true; }
    get clientWidth() { return parseFloat(this.style.width) || this.width; }
    get clientHeight() { return parseFloat(this.style.height) || this.height; }
    getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  }
  const canvas = new Canvas();
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => padding);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || sink.submits === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, locked?: Rect) {
    if (id) {
      const b = locked ?? find(id).hit;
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
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    const restLight = settingNumber('level_up_field_light');
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (route === 'HUD' && c.screen().id === 'hud' && c.state()!.clock.tick > 100) break;
      const moment = c.ui().handMoment;
      if (route === 'entrance fade' && moment?.name === 'entrance'
        && moment.parts.field < 1 && moment.parts.field > restLight) break;
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const play = parsePaint(styles.dim_layer_play.color)!;
    async function turn(label: string, expected: Shade[], w: number, h: number) {
      const source = sink.rendered!.items.flatMap(i => i.kind === 'rect' && i.fill && !i.piece && !i.art
        && !i.rect.x && !i.rect.y && i.rect.width === canvas.width && i.rect.height === canvas.height
        ? [{ color: i.fill.color, alpha: i.fill.alpha * i.alpha }] : []);
      expect(source).toEqual(expected);
      const first = sink.held.length, count = sink.captures.length;
      Object.assign(win, { innerWidth: w, innerHeight: h });
      win.dispatchEvent(new Event('resize'));
      for (let step = 0; step < 12; step++) {
        frame();
        await game.draw();
      }
      const held = sink.held.slice(first);
      expect(held.length).toBeGreaterThanOrEqual(13);
      expect(sink.captures).toHaveLength(count + 1);
      console.log(label, JSON.stringify({ source, first: held[0].shades, draws: held.length }));
      expect.soft(held.filter(f => JSON.stringify(f.shades) !== JSON.stringify(source)).length, label).toBe(0);
      frame();
      await game.draw();
      expect([c.window().width, c.window().height, sink.grounds]).toEqual([w, h, 0]);
      expect(sink.captures.every(t => t.destroyed)).toBe(true);
      expect(held.every(f => f.nodes.every(n => n.destroyed))).toBe(true);
    }
    if (route === 'HUD') {
      expect(c.screen().id).toBe('hud');
      await turn('HUD', [], 768, 1024);
      return;
    }
    if (route === 'entrance fade') {
      const moment = c.ui().handMoment!;
      expect(moment.name).toBe('entrance');
      expect(moment.parts.field).toBeGreaterThan(restLight);
      expect(moment.parts.field).toBeLessThan(1);
      await turn('entrance', [{ color: play.color, alpha: 1 - moment.parts.field }], 768, 1024);
      return;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start).filter(i => i.type === 'reroll' || i.type === 'pick');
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
    send(3, 'card:0');
    await turn('Level Up', [{ color: play.color, alpha: 1 - restLight }], 768, 1024);
    expect(state.run.gateTick).toBe(697);
    expect(state.run.pause).toBeTruthy();
    reach(706);
    send(3);
    reach(708);
    unpicked();
    await turn('Pause', [play], 1024, 768);
    expect(state.run.gateTick).toBe(721);
    unpicked();
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
