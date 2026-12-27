// 037: the rack alone cannot prove the deal. Follow the live touch submission
// through the last locked frame, when the gate is already open. As in 14958,
// replace the graphics boundary, not the binder, lesson ledger or touch route.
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
    const rows = items.flatMap(i => {
      if (i.kind !== 'text' || i.alpha * i.color.alpha <= 0 || !inside(i.rect, b)) return [];
      return [[clean(i.text), i.sizePx, i.rect.x - b.x, Math.round((i.rect.y - b.y) * 1e4)]];
    });
    const pips = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
      && inside(i.rect, b) ? [i.piece.state] : []);
    const art = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art && inside(i.rect, b)
      ? [[i.art.address, i.rect.x - b.x, Math.round((i.rect.y - b.y) * 1e4), i.rect.width, i.rect.height]] : []);
    return { id: t.id, rows, pips, art, box: xywh(b), rim: own.filter(r => r.y < b.y && r.y + r.height > b.y).length,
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
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.alpha > 0
    && i.piece?.part === part ? [xywh(i.rect)] : []);
  const tools = controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_')).map(t => {
    const ink = items.filter(i => i.kind !== 'text' && i.piece && i.alpha > 0 && overlaps(i.rect, t.drawn)
      && i.rect.width <= t.drawn.width && i.rect.height <= t.drawn.height);
    return { id: t.id, box: xywh(t.drawn), alpha: Math.max(...ink.map(i => i.alpha)) };
  });
  return { slots, cues, faces, labels: labels.map(xywh), title: ink('run.card.title').map(xywh),
    targets, tools, xp: pieces('bar.xp.track'), banner: pieces('header.plate'), sprigs: pieces('panel.crest') };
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
    c.setReduceMotion('off');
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
      .toEqual([true, 2, 'ipad', 2, 2048, 1536, 100, false, 'touch']);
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
    for (let n = 0; n <= 50; n++) {
      if (n) frame();
      inert();
      const m = c.ui().handMoment!;
      const rest = n >= 48;
      expect([m.name, m.step, m.steps]).toEqual(rest ? ['rest', null, null] : ['entrance', n, 48]);
      expect([m.parts.slotLit, m.parts.flight]).toEqual([false, null]);
      // A held contact is not evidence for the first idle lesson receipt.
      if (!release) {
        expect(sink.renders - hudRender).toBe(n + 1);
        expect(c.handSubmittedPair()).toBe(rest);
      }

      history.push(structuredClone({ step: m.step, gate: state.run.gateTick, pair: c.handSubmittedPair(),
        tools: m.parts.tools, shares: m.parts.cards, words: m.stage.words, page: picture(sink.rendered!) }));
      if (pressLast && n === 47) {
        release = contact('card:0');
        inert();
      }
    }
    expect([history[0]!.gate, history[47]!.gate, history[48]!.gate]).toEqual([621, 641, 642]);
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

it('keeps the first native high-density touch deal on its resting faces throughout the stagger', async () => {
  const { hud, history } = await opening(false);
  const rest = history[48]!.page;
  expect(hud.slots).toHaveLength(12);
  expect(hud.xp).toHaveLength(1);
  expect(rest.faces).toHaveLength(3);
  expect(rest.tools).toHaveLength(4);
  expect(rest.title).toHaveLength(1);
  for (const [i, face] of rest.faces.entries()) {
    expect(face.rows.some(row => row[0] === words('run.card.partner_evo'))).toBe(true);
    expect(face.art.some(row => row[0] === itemAddress(deal[i]!))).toBe(true);
    expect(face.pips).toHaveLength(5);
  }
  const faults = new Map<string, number[]>();
  const check = (what: string, n: number, ok: boolean) => {
    if (!ok) faults.set(what, [...(faults.get(what) ?? []), n]);
  };
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  for (const [n, { page, shares, tools, words: heading }] of history.entries()) {
    check('gear and XP', n, same(page.slots, hud.slots) && same(page.xp, hud.xp));
    check('cue schedule', n, same(page.cues, [rest.cues[0], n < 48 ? [] : rest.cues[1]])
      && page.cues[0]!.length === 1 && page.cues[1]!.length === Number(n >= 48));
    check('heading', n, !page.banner.length && !page.sprigs.length && page.title.length === Number(!!heading?.light)
      && (heading?.fall !== 1 || heading.scale !== 1 || same(page.title, rest.title)));
    const count = shares.filter(v => v.light * v.rise > 0).length;
    check('stagger', n, page.faces.length === count && page.labels.length === count);
    for (const [i, face] of page.faces.entries()) {
      const final = rest.faces[i]!, [x, y, w, h] = final.box;
      const rise = shares[i]!.rise;
      check('face ' + i, n, same({ ...face, box: final.box }, final) && face.rim === 1 && !face.interior);
      check('rise ' + i, n, face.box[0] === x && face.box[2] === w && face.box[3] === h
        && Math.abs(face.box[1]! - y! - h! * (1 - rise) ** 3 / 4) < 1e-6);
    }
    check('tool fade', n, page.tools.length === (tools > 0 ? 4 : 0) && page.tools.every((tool, i) =>
      same(tool.box, rest.tools[i]!.box) && Math.abs(tool.alpha - tools) < 1e-6));
  }
  console.log('15069', JSON.stringify(history.filter((_, i) => [0, 24, 46, 47, 48, 50].includes(i))));
  expect(Object.fromEntries(faults)).toEqual({});
});

it('does not convert the last locked down to a pick on release at rest', async () => {
  const { history } = await opening(true);
  expect(history[47]!.page.faces.map(f => f.id)).toEqual(['card:0', 'card:1', 'card:2']);
});
