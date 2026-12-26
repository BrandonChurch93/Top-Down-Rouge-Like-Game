// Same stage boundary and keyboard route as pc-first-labels-11835.
// 037: a focused reading can repeat the rank outside its face.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { loadedLayout } from '../../src/ui/layouts';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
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


const inside = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y
  && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
const holds = (b: Rect, r: Rect) => r.x + r.width / 2 >= b.x && r.x + r.width / 2 < b.x + b.width
  && r.y + r.height / 2 >= b.y && r.y + r.height / 2 < b.y + b.height;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

function picture({ items, controls }: Composed, safe: Rect, homes: Rect[]) {
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const lines = (key: string) => items.flatMap(i => {
    if (i.kind !== 'text' || i.alpha * i.color.alpha <= 0 || i.sizePx <= 0 || clean(i.text) !== clean(words(key))) return [];
    const r = i.rect, k = i.clip ?? safe;
    return Math.max(r.x, k.x, safe.x) < Math.min(r.x + r.width, k.x + k.width, safe.x + safe.width)
      && Math.max(r.y, k.y, safe.y) < Math.min(r.y + r.height, k.y + k.height, safe.y + safe.height) ? [i] : [];
  });
  const marks = [...new Set(lines('run.card.badge_new'))], outside = new Set(marks);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => {
    // A rim straddles the frame. Join through its submitted pill; a separate
    // reading in the same column is neither a pill nor inside the face.
    const badges = ink.filter(i => (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card')
      && (c.over.includes(i) || holds(c.drawn, i.rect)));
    const rim = marks.filter(i => badges.some(b => holds(b.rect, i.rect)));
    const inner = marks.filter(i => !rim.includes(i) && holds(c.drawn, i.rect));
    for (const i of [...rim, ...inner]) outside.delete(i);
    return { id: c.id, name: c.name, hit: c.hit, drawn: c.drawn, enabled: c.enabled,
      rim: rim.length, inner: inner.length, pips: ink.filter(i => i.piece?.part === 'pips' && inside(i.rect, c.drawn)).length };
  });
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const pinned = homes.filter(h => slots.some(i => inside(i.rect, h) && inside(h, i.rect))).length;
  const plates = ink.filter(i => i.piece?.part === 'plate.lesson');
  const tips = [FIRST_CARD, CARD_TOOLS].map(k => lines(k).filter(i => plates.some(p => inside(i.rect, p.rect))).length);
  return { faces, tips, gear: [slots.length, pinned], offFace: [...outside].map(i => i.rect) };
}

for (const [width, height, pct] of [
  [960, 540, 125], [992, 558, 125], [960, 540, 150], [992, 558, 150],
  [961, 540, 125], [962, 540, 125], [960, 542, 150],
] as const) it('one New per settled face ' + width + 'x' + height + ' PC' + pct, async () => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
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
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  try {
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    const entrance: number[][] = [];
    const sample = () => {
      const ui = c.ui(), layout = c.layout(), wave = loadedLayout('hud', 'hud_wave', 'computer', pct)!;
      const homes = wave.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, w, h] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width: w, height: h }, 'top_left');
      });
      return structuredClone({ ...picture(sink.rendered!, layout.safe, homes), focus: ui.handFocus ?? null,
        mode: ui.handMode, moment: ui.handMoment?.name, step: ui.handMoment?.step, gate: c.state()!.run.gateTick });
    };
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const h = c.state()?.run.overlay;
      if (h?.kind !== 'hand') continue;
      if (c.ui().handMoment?.name === 'entrance') {
        const p = sample();
        entrance.push([p.step!, ...p.faces.map(f => f.rim + f.inner)]);
      }
      if (c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= h.inputFrom) break;
    }
    const first = sample();
    key('Digit1');
    frame();
    const held = sample();
    console.log('near-rest', JSON.stringify({ width, height, pct, entrance, first, held }));
    const hand = c.state()!.run.overlay;
    if (hand?.kind !== 'hand') throw Error('No earned hand');
    expect(COMMITTED_FAULTS).toEqual([]);
    expect(c.layout()).toMatchObject({ family: 'computer', widthPx: width, heightPx: height });
    expect([c.store.textSizePct(), c.ui().lesson?.device, hand.handNo, hand.op, first.gate >= hand.inputFrom])
      .toEqual([pct, 'keys', 1, 1, true]);
    expect(hand.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    for (const p of [first, held]) {
      expect([p.mode, p.moment, p.gear]).toEqual(['pick', 'rest', [12, 12]]);
      expect(p.faces.map(f => f.id).sort()).toEqual(['card:0', 'card:1', 'card:2']);
      expect.soft(p.faces.map(f => [f.rim, f.inner]), p === first ? 'first rest' : 'held rest')
        .toEqual([[1, 0], [1, 0], [1, 0]]);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
