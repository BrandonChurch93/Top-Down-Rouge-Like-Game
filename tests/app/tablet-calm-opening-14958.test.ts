// 11948 checks the full-motion rack. The calm dense entrance has a different
// dispatch and must show the second lesson before it can earn the pair.
import '../ui/fit/limit-loop';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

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

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const deal = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const pair = [FIRST_CARD, CARD_TOOLS];

function picture({ items, controls }: Composed) {
  const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
    && a.y < b.y + b.height && b.y < a.y + a.height;
  const shown = (i: Composed['items'][number]) => ({
    box: xywh(i.rect), alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
  });
  const slots = items.flatMap((i, n) => {
    if (i.kind === 'text' || i.piece?.part !== 'slot.hud' || i.alpha <= 0) return [];
    const over = items.slice(n + 1).filter(p => p.alpha > 0 && overlaps(i.rect, p.rect)
      && (!p.clip || overlaps(i.rect, p.clip)));
    const ranks = over.flatMap(p => p.kind !== 'text' && p.piece?.part === 'pips' && inside(p.rect, i.rect)
      ? [{ ...shown(p), state: p.piece.state }] : []);
    const art = over.flatMap(p => p.kind !== 'text' && p.art && inside(p.rect, i.rect)
      ? [{ ...shown(p), id: p.art.address, fit: p.art.fit, darken: p.art.darken }] : []);
    const covers = over.filter(p => p.kind === 'text' || !inside(p.rect, i.rect)
      || (!p.art && p.piece?.part !== 'pips')).map(shown);
    return [{ ...shown(i), ranks, art, covers }];
  });
  const clean = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i.rect] : []);
  const labels = ink('run.card.badge_new');
  const faces = controls.filter(t => !t.unseen && t.id.startsWith('card:')).map(t => {
    const b = t.drawn;
    const own = labels.filter(r => r.x >= b.x && r.x + r.width <= b.x + b.width);
    return { id: t.id, box: xywh(b), rim: own.filter(r => r.y < b.y && r.y + r.height > b.y).length,
      interior: own.filter(r => inside(r, b)).length };
  });
  const plates = items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'plate.lesson'
    && i.alpha === 1 && (!i.clip || inside(i.rect, i.clip)) ? [i.rect] : []);
  const cues = pair.map(key => items.flatMap(i => {
    if (i.kind !== 'text' || i.alpha * i.color.alpha <= 0 || i.sizePx <= 0
        || clean(i.text) !== clean(words(key))) return [];
    return [{ ...shown(i), lines: i.told ?? [i.text], size: i.sizePx,
      panels: plates.filter(p => inside(i.rect, p)).map(xywh) }];
  }));
  const targets = controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')))
    .map(t => ({ id: t.id, drawn: xywh(t.drawn), hit: xywh(t.hit) }));
  const art = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art
    && deal.some(id => i.art!.address === itemAddress(id)) ? [[i.art.address, xywh(i.rect)]] : []);
  return { slots, cues, faces, labels: labels.map(xywh), title: ink('run.card.title').map(xywh), targets, art };
}

async function opening(pressLast: boolean) {
  const k = 2;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: k,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024 * k, height: 768 * k, style: {}, clientWidth: 1024,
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

  function contact(id: string) {
    const targets = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    expect(targets).toHaveLength(1);
    const b = targets[0]!.hit;
    expect(b.width > 0 && b.height > 0).toBe(true);
    const send = (pressed: boolean) => {
      const event = Object.assign(new Event(pressed ? 'pointerdown' : 'pointerup', { cancelable: true }), {
        pointerType: 'touch', pointerId: id === 'menu.title.ride' ? 1 : 2, isPrimary: true,
        button: 0, buttons: pressed ? 1 : 0,
        clientX: (b.x + b.width / 2) / k, clientY: (b.y + b.height / 2) / k,
      });
      Object.defineProperty(event, 'timeStamp', { value: time + (pressed ? 1 : 2) });
      (pressed ? canvas : win).dispatchEvent(event);
      expect(c.halted()).toBe(false);
    };
    send(true);
    return () => send(false);
  }

  try {
    game.setTextSize(100);
    c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect(COMMITTED_FAULTS).toEqual([]);
    contact('menu.title.ride')();
    let hud: ReturnType<typeof picture> | undefined;
    let hudRender = -1;
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment) break;
      if (c.screen().id === 'hud') {
        hud = structuredClone(picture(sink.rendered!));
        hudRender = sink.renders;
      }
    }
    const state = c.state()!, h = state.run.overlay, layout = c.layout();
    if (!hud || h?.kind !== 'hand') throw new Error('Expected combat followed by a live hand');
    expect([c.window().touch, c.window().deviceScale, layout.family, layout.pxPerUnit,
      layout.widthPx, layout.heightPx, c.store.textSizePct(), c.options().reduceMotion, c.ui().lesson?.device])
      .toEqual([true, 2, 'ipad', 2, 2048, 1536, 100, true, 'touch']);
    expect([h.handNo, h.op, h.level, h.cards.map(v => v.item), h.inputFrom]).toEqual([1, 1, 2, deal, 641]);
    expect(h.cards.every(v => v.isNew && v.rank === 1 && !v.held)).toBe(true);
    const before = structuredClone({ build: state.build, charges: state.charges, cards: h.cards });
    const start = c.replay()!.inputs.length;
    function inert() {
      const s = c.state()!, ui = c.ui();
      expect(s.run.overlay).toBe(h);
      if (s.run.overlay?.kind !== 'hand') throw new Error('Hand left early');
      expect([s.clock.tick, s.stats.cards, s.run.overlay.op, ui.handDetail ?? null, ui.handFocus ?? null])
        .toEqual([621, 0, 1, null, null]);
      expect({ build: s.build, charges: s.charges, cards: s.run.overlay.cards }).toEqual(before);
      expect(c.replay()!.inputs.slice(start)).toEqual([]);
      expect((ui.lessonsSeen ?? []).filter(key => pair.includes(key))).toEqual([]);
    }
    const history = [];
    let release: (() => void) | undefined;
    for (let n = 0; n <= 24; n++) {
      if (n) frame();
      inert();
      const m = c.ui().handMoment!;
      const rest = n === 24;
      expect([m.name, m.step, m.steps]).toEqual(rest ? ['rest', null, null] : ['entrance', n, 24]);
      expect([m.parts.slotLit, m.parts.flight]).toEqual([false, null]);
      // A held contact is not evidence for the first idle lesson receipt.
      if (!release) {
        expect(sink.renders - hudRender).toBe(n + 1);
        expect(c.handSubmittedPair()).toBe(rest);
      }
      expect(m.parts.cards.every(v => v.rise === 1 && v.light === m.parts.tools)).toBe(true);
      history.push(structuredClone({ step: m.step, gate: state.run.gateTick, pair: c.handSubmittedPair(),
        light: m.parts.tools, page: picture(sink.rendered!) }));
      if (pressLast && n === 23) {
        release = contact('card:0');
        inert();
      }
    }
    expect([history[0]!.gate, history[23]!.gate, history[24]!.gate]).toEqual([621, 641, 642]);
    if (release) {
      release();
      inert();
      frame();
      inert();
      expect(c.ui().handMoment?.name).toBe('rest');
    }
    return { hud, history };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

it('does not turn a final locked down into a choice when the finger lifts at rest', async () => {
  const { history } = await opening(true);
  expect(history[23]!.page.faces.map(f => f.id)).toEqual(['card:0', 'card:1', 'card:2']);
});

it('keeps both gear rows and two visible cues through all 24 calm submissions without a rest jump', async () => {
  const { hud, history } = await opening(false);
  const rest = history[24]!.page;
  console.log('calm14958', JSON.stringify({ hud, history }));
  const homes = [104, 154].flatMap(y =>
    Array.from({ length: 6 }, (_, j) => [10 + 48 * j, y, 44, 44].map(v => v * 2)));
  expect(hud.slots.map(s => s.box)).toEqual(homes);
  expect(hud.slots.every(s => s.alpha === 1 && s.clear && !s.covers.length
    && s.ranks.every(r => r.alpha === 1 && r.clear))).toBe(true);
  expect(hud.slots.map(s => s.ranks.map(r => r.state))).toEqual(
    homes.map((_, i) => i ? [] : ['diamond filled', ...Array(4).fill('diamond empty')]));
  expect(hud.slots.flatMap(s => s.art)).toEqual([{ box: [28, 216, 72, 72],
    alpha: 1, clear: true, id: itemAddress('greatsword'), fit: 'contain', darken: 0 }]);
  expect(hud.cues).toEqual([[], []]);
  expect(rest.slots).toEqual(hud.slots);
  expect(rest.cues.map(lines => lines.length)).toEqual([1, 1]);
  for (const line of rest.cues.flat()) {
    expect([line.alpha, line.clear, line.panels.length]).toEqual([1, true, 1]);
  }
  expect(rest.title).toHaveLength(1);
  expect(rest.faces.map(f => f.id)).toEqual(['card:0', 'card:1', 'card:2']);
  expect(rest.targets.filter(t => t.id.startsWith('run.card.tool_'))).toHaveLength(4);
  const changes = { rack: [] as number[], cues: [] as number[], badges: [] as number[] };
  for (const [i, { page, light }] of history.entries()) {
    if (JSON.stringify(page.slots) !== JSON.stringify(hud.slots)) changes.rack.push(i);
    if (JSON.stringify(page.cues) !== JSON.stringify(rest.cues)) changes.cues.push(i);
    const count = light > 0 ? 3 : 0;
    if (page.labels.length !== count || page.faces.length !== count
        || page.faces.some(f => f.rim !== 1 || f.interior !== 0)) changes.badges.push(i);
  }
  expect.soft(changes).toEqual({ rack: [], cues: [], badges: [] });
  const geometry = ({ targets, title, art, labels }: ReturnType<typeof picture>) => ({ targets, title, art, labels });
  expect(geometry(history[23]!.page), 'last locked geometry → first rest').toEqual(geometry(rest));
});
