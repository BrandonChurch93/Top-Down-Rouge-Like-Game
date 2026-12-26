// SCREENS-run 899,907–908; 037:15. A refit of the still-open first hand,
// not a choice. External stage seams and clock from tablet-paid-first-11637.
import { blockRect, type Rect, type WindowLayout } from '../../src/ui/window-rule';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import inputs from '../../src/ui/lay-hand.inputs.json';
import styles from '../../src/data/ui/styles.json';
import { lineMeasure } from '../../src/ui/own-words';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';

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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const { offset, gold_w, dark_w } = styles.focus_ring;
const air = inputs.rule.rows_clear_pt + offset + gold_w + dark_w;
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
const flat = (r: Rect) => [r.x, r.y, r.width, r.height];

function read(page: Composed, layout: WindowLayout) {
  const { items, controls } = page;
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0
    ? [i] : []);
  const clear = (i: Composed['items'][number]) => inside(i.rect, layout.safe) && (!i.clip || inside(i.rect, i.clip));
  const panels = pieces('plate.lesson').filter(clear);
  const glyphs = pair.flatMap(key => items.flatMap((i, at) => {
    if (i.kind !== 'text' || i.sizePx <= 0 || i.alpha * i.color.alpha <= 0 || clean(i.text) !== clean(words(key))) return [];
    const under = panels.filter(p => inside(i.rect, p.rect));
    const blocked = items.slice(at + 1).some(j => j.alpha > 0 && gap(i.rect, j.rect) < 0);
    return [{ key, text: clean(i.text), box: i.rect, size: i.sizePx, fit: i.fit ?? 1, blocked,
      clear: clear(i) && !i.fade && !i.ends && under.length === 1 && !blocked && (i.fit ?? 1) >= 1 }];
  }));
  const targets = controls.filter(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_')))
    .map(c => ({ id: c.id, name: c.name, enabled: c.enabled, hit: c.hit, drawn: c.drawn, over: c.over.map(i => i.rect) }));
  const slots = pieces('slot.hud').filter(i => clear(i) && i.alpha === 1).map(i => i.rect);
  const sword = items.filter(i => i.kind !== 'text' && i.art?.address === itemAddress('greatsword')
    && i.alpha === 1 && clear(i) && slots[0] && inside(i.rect, slots[0])).length;
  const visible = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [clean(i.text)] : []);
  return structuredClone({ glyphs, targets, slots, sword, panels: panels.map(p => p.rect), visible });
}

// Existence proof, never submitted or fed to the game. Project the actual
// native rest (including badges, tool counts and payout) through the new
// rounded block. Measure against the actual freshly pinned equipment.
function room(before: ReturnType<typeof read>, current: ReturnType<typeof read>, lay: WindowLayout, dpr: number) {
  const k = lay.pxPerUnit;
  const project = (b: Rect) => blockRect(lay, { x: b.x / dpr, y: b.y / dpr, width: b.width / dpr, height: b.height / dpr });
  const panels = before.panels.map(project);
  const hits = before.targets.map(t => project(t.hit));
  const parts = before.targets.flatMap(t => [t.hit, t.drawn, ...t.over].map(project));
  const measure = lineMeasure('small_bold');
  const lines = before.glyphs.map(g => ({ box: project(g.box), width: measure?.(g.text, g.size / dpr) ?? Infinity,
    size: g.size / dpr * lay.scale }));
  const finger = Math.min(...hits.flatMap(b => [b.width, b.height])) / dpr;
  const clearance = Math.min(...panels.flatMap(p => parts.map(b => gap(p, b)))) / k;
  const rack = Math.min(...current.slots.flatMap(s => panels.map(b => gap(s, b)))) / k;
  const fits = panels.length === 2 && lines.length === 2 && gap(panels[0]!, panels[1]!) >= air * k
    && lines.every(l => l.size >= inputs.floors.text_pt && l.width <= l.box.width / k
      && panels.filter(p => inside(l.box, p)).length === 1)
    && [...panels, ...parts].every(b => inside(b, lay.safe))
    && hits.every((h, i) => hits.slice(i + 1).every(b => gap(h, b) >= air * k))
    && finger >= inputs.floors.finger_pt && clearance >= air && rack >= inputs.rule.rows_clear_pt;
  return { fits, panels, lines, finger, clearance, rack };
}

it.each([1, 2])('earned iPad Text 100 idle refit at DPR %i retains both lessons where they fit', async dpr => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024 * dpr, height: 768 * dpr, style: {}, clientWidth: 1024,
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
    game.setTextSize(100);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const original = structuredClone([hand, state.charges, state.build, state.stats.cards]);
    const start = c.replay()!.inputs.length;
    const reach = async (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) {
        frame();
        if (c.asking()) await game.draw();
      }
    };
    const inspect = (gate: number, width: number, before?: ReturnType<typeof read>) => {
      const layout = c.layout(), page = read(sink.rendered!, layout), k = layout.pxPerUnit;
      const credit = [c.handSubmittedPair(), (c.ui().lessonsSeen ?? []).filter(key => pair.includes(key)),
        firstHandLesson(state, c.ui())?.keys];
      console.log('rest', JSON.stringify({ dpr, width, gate: state.run.gateTick, tick: state.clock.tick, lock: hand.inputFrom,
        credit, glyphs: page.glyphs, panels: page.panels, slots: page.slots, sword: page.sword,
        controls: page.targets.map(t => [t.id, t.enabled, t.hit]), visible: page.visible }));
      const proof = before && room(before, page, layout, dpr);
      if (proof) console.log('room', JSON.stringify({ dpr, ...proof }));
      expect([state.run.gateTick, state.clock.tick, state.run.gateTick >= hand.inputFrom, state.run.frozen,
        state.run.pause, c.ui().handMoment?.name, c.ui().lesson?.device]).toEqual([gate, 621, true, false, null, 'rest', 'touch']);
      expect([layout.family, layout.widthPx, layout.heightPx, k, c.window().deviceScale, c.store.textSizePct()])
        .toEqual(['ipad', width * dpr, width * 3 / 4 * dpr, width / 1024 * dpr, dpr, 100]);
      expect(state.run.overlay).toBe(hand);
      expect([hand, state.charges, state.build, state.stats.cards]).toEqual(original);
      expect(c.replay()!.inputs.slice(start).filter(t => t.type === 'pick' || t.type === 'reroll')).toEqual([]);
      expect(credit).toEqual([true, [], pair]);
      expect(page.targets.filter(t => t.enabled).map(t => t.id).sort()).toEqual(['card:0', 'card:1', 'card:2',
        ...['banish', 'hold', 'reroll', 'skip'].map(s => 'run.card.tool_' + s)]);
      expect(page.targets.filter(t => t.id.startsWith('card:')).map(t => t.name))
        .toEqual(['card knight_lance', 'card blight_curse', 'card relic_trolls_heart']);
      expect(page.slots.map(flat)).toEqual([104, 154].flatMap(y =>
        Array.from({ length: 6 }, (_, i) => [10 + 48 * i, y, 44, 44].map(n => n * k))));
      expect(page.sword).toBe(1);
      expect(page.targets.every((t, i) => Math.min(t.hit.width, t.hit.height) >= inputs.floors.finger_pt * dpr
        && page.targets.slice(i + 1).every(u => gap(t.hit, u.hit) >= 0)
        && [t.drawn, t.hit, ...t.over].every(b => inside(b, layout.safe)
          && page.panels.every(p => gap(b, p) >= 0) && page.slots.every(s => gap(b, s) >= 0)))).toBe(true);
      return { page, proof };
    };
    await reach(646);
    const { page: before } = inspect(646, 1024);
    const said = (p: typeof before) => p.glyphs.filter(g => g.clear).map(g => g.text);
    const required = pair.map(key => clean(words(key)));
    expect(said(before)).toEqual(required);
    Object.assign(win, { innerWidth: 1000, innerHeight: 750 });
    Object.assign(canvas, { width: 1000 * dpr, height: 750 * dpr, clientWidth: 1000, clientHeight: 750 });
    win.dispatchEvent(new Event('resize'));
    await reach(663);
    const { page: after, proof } = inspect(663, 1000, before);
    expect(said(after)[0]).toBe(required[0]);
    // A hand without room is not required to lay the tools plate (LR497).
    if (proof?.fits) {
      expect(said(after), 'both submitted lessons still fit on the same open hand').toEqual(required);
      expect(after.panels).toHaveLength(2);
      expect(after.glyphs).toHaveLength(2);
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
