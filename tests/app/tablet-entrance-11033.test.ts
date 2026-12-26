// Motion-on entry exercises a stagger; it cannot catch a different hand
// appearing beneath the quiet crossfade. Compare live submits to first rest.
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';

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

const card = 'card:0', reroll = 'run.card.tool_reroll';
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

function picture(page: Composed, pair: boolean) {
  const faces = page.controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  const tools = page.controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_'));

  const fresh = page.items.filter(i => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
    && clean(i.text) === clean(words('run.card.badge_new')));
  const rows = faces.map(({ drawn: b }) => {
    const own = fresh.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && i.kind === 'text' && (i.fit ?? 1) >= 1);
    const interior = own.filter(i => i.rect.y >= b.y && i.rect.y < b.y + b.height);
    const pips = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'pips' && i.alpha > 0
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y >= b.y && i.rect.y + i.rect.height <= b.y + b.height ? [i.piece.state] : []);
    return [rim.length, interior.length, pips.length, pips.filter(s => s?.includes('filled')).length];
  });
  const targets = [...faces, ...tools].map(({ id, name, enabled, drawn, hit }) => ({ id, name, enabled, drawn, hit }));
  const title = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && clean(i.text) === clean(words('run.card.title')) ? [i.rect] : []);
  const lessons = [FIRST_CARD, CARD_TOOLS].filter(key => page.items.some(i => i.kind === 'text'
    && i.alpha * i.color.alpha > 0 && clean(i.text) === clean(words(key))));
  const icons = page.items.flatMap(i => i.kind !== 'text' && i.piece?.part.startsWith('icon.tool.') && i.alpha > 0 ? [i.alpha] : []);
  return structuredClone({ rows, total: fresh.length, targets, title, pair, lessons, icons, alpha: fresh.map(i => i.alpha) });
}

it.each([20261202, 20261203].flatMap(seed => [false, true].map(held => ({ seed, held }))))(
  'keeps one quiet earned face through the fade for $seed, held=$held', async ({ seed, held }) => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock', window: { width: 1024, height: 768, deviceScale: 1, touch: true } }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * 1024 / canvas.width,
        clientY: (b.y + b.height / 2) * 768 / canvas.height, isPrimary: down.size === 0 });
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
    c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(seed);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, true, 'reduced', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    const frames = [];
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'rest') break;
      if (m?.name !== 'entrance') continue;
      const shot = picture(sink.rendered!, c.handSubmittedPair());
      const light = m.stage.words?.light ?? 0;
      expect([m.step, m.steps, m.parts.tools, shot.pair]).toEqual([frames.length, 24, light, false]);
      expect(m.parts.cards.map(v => [v.rise, v.light])).toEqual(Array(3).fill([1, light]));
      expect(shot.lessons).toEqual([FIRST_CARD]);
      frames.push({ step: m.step, gate: c.state()!.run.gateTick, light, shot });
      if (held && m.step === 23) send(2, card);
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned deal');
    const ready = picture(sink.rendered!, c.handSubmittedPair());
    const first = state.run.gateTick, tick = state.clock.tick;
    console.log('quiet', JSON.stringify({ seed, held, tick, first, cards: hand.cards.map(v => v.item),
      locked: frames.at(-1), ready, track: frames.map(f => [f.step, f.gate, f.light, f.shot.total]) }));
    expect([frames.length, c.ui().handMoment?.name, hand.handNo, hand.op, state.charges.reroll])
      .toEqual([24, 'rest', 1, 1, 1]);
    expect([ready.total, ready.rows, ready.pair, ready.lessons, ready.targets.length])
      .toEqual([3, Array(3).fill([1, 0, 5, 1]), true, [FIRST_CARD, CARD_TOOLS], 7]);
    expect(ready.targets.slice(3).map(t => t.drawn.x)).toEqual([48.5, 132.5, 835.5, 919.5]);
    const drift = frames.filter(({ light, shot }) => {
      if (!light) return !!(shot.total || shot.icons.length || shot.targets.length || shot.title.length);
      const wanted = { ...ready, lessons: [FIRST_CARD], pair: false, icons: ready.icons.map(a => a * light),
        alpha: ready.alpha.map(a => a * light) };
      return JSON.stringify(shot) !== JSON.stringify(wanted);
    });
    expect.soft(drift.map(f => f.step)).toEqual([]);
    const inputs = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    if (held) send(2);
    frame();
    expect([inputs(), state.charges.reroll, state.stats.cards, state.clock.tick]).toEqual([[], 1, 0, tick]);
    expect(picture(sink.rendered!, c.handSubmittedPair())).toEqual(ready);
    send(3, reroll);
    frame();
    const gate = state.run.gateTick;
    send(3);
    frame();
    expect([inputs(), state.charges.reroll, state.stats.cards, state.clock.tick])
      .toEqual([[{ type: 'reroll', tick: gate }], 0, 0, tick]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
