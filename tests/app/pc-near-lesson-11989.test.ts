// Same submitted keyboard route as 11846. A rounded one-pixel offset
// alone cannot distinguish the 964x541 overflow from an admitted bay.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import type { Rect } from '../../src/ui/window-rule';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';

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
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const lessons = [FIRST_CARD, CARD_TOOLS];
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;

function picture(page: Composed, safe: Rect) {
  const clear = (i: Composed['items'][number]) => i.alpha > 0 && inside(i.rect, safe)
    && (!i.clip || inside(i.rect, i.clip));
  const targets = page.controls.filter(t => !t.unseen && /^(card:|run\.card\.tool_)/.test(t.id));
  const bounds = targets.flatMap(t => [t.drawn, t.hit, ...t.over.filter(i => i.alpha > 0).map(i => i.rect)]);
  const plates = page.items.filter(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson' && i.alpha > 0);
  const lines = page.items.flatMap((i, index) => {
    if (i.kind !== 'text' || i.alpha <= 0 || i.sizePx <= 0 || i.color.alpha <= 0) return [];
    const key = lessons.find(k => clean(words(k)) === clean(i.text));
    if (!key) return [];
    const housed = plates.filter(p => clear(p) && inside(i.rect, p.rect));
    const covered = page.items.slice(index + 1).some(j => j.alpha > 0 && meets(j.rect, i.rect));
    return [{ key, box: i.rect, legible: clear(i) && housed.length === 1 && !covered }];
  });
  return structuredClone({
    lines, plates: plates.map(p => p.rect), clearOfControls: plates.every(p => !bounds.some(b => meets(p.rect, b))),
    cards: targets.filter(t => t.id.startsWith('card:') && t.enabled).length,
    tools: targets.filter(t => !t.id.startsWith('card:')).length,
    safeTargets: targets.every(t => inside(t.drawn, safe) && inside(t.hit, safe)),
    targets: targets.map(t => [t.id, t.drawn, t.hit]),
  });
}

for (const [width, height, fits] of [
  [960, 542, true], [992, 559, true], [992, 560, true], [994, 558, true],
  [960, 543, false], [995, 558, false], [964, 541, false],
] as const) it('PC150 keyboard lesson ' + width + 'x' + height + (fits ? ' in sequence' : ' deferred'), async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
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
  const marks = () => ({
    seen: (c.ui().lessonsSeen ?? []).filter(k => lessons.includes(k)),
    saved: saves.account().first_ride.filter(k => lessons.includes(k)),
  });
  const picks = () => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
  const moving = new Set<string>();
  // For the second deal collect actual drops. Use the ordinary keyboard,
  // releasing all movement when the overlay opens, never writing XP or input state.
  function ride() {
    const s = c.state()!;
    let x = 0, y = 0, nearest = Infinity;
    if (!s.run.overlay && !s.run.pause) for (const gem of s.field.gems) {
      const dx = gem.pos.x - s.rider.pos.x, dy = gem.pos.y - s.rider.pos.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < nearest) { nearest = d; x = dx; y = dy; }
    }
    const want = new Set<string>();
    if (Math.abs(x) > Math.abs(y) / 2) want.add(x > 0 ? 'ArrowRight' : 'ArrowLeft');
    if (Math.abs(y) > Math.abs(x) / 2) want.add(y > 0 ? 'ArrowDown' : 'ArrowUp');
    for (const code of moving) if (!want.has(code)) { key(code, 'keyup'); moving.delete(code); }
    for (const code of want) if (!moving.has(code)) { key(code); moving.add(code); }
  }

  async function deal(no: number) {
    const limit = handLimit();
    for (let i = 0; i < limit; i++) {
      if (c.asking() || game.world().entering) await game.draw();
      if (no === 2) ride();
      frame();
      const s = c.state(), h = s?.run.overlay;
      if (s?.run.end) break;
      if (s && h?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && s.run.gateTick >= h.inputFrom) break;
    }
    const s = c.state()!, h = s.run.overlay;
    if (h?.kind !== 'hand' || h.handNo !== no || c.ui().handMoment?.name !== 'rest'
        || s.run.gateTick < h.inputFrom) throw Error('Missing earned rest: ' + JSON.stringify([no, c.screen(), s.xp]));
    const layout = c.layout();
    const info = { no, layout, level: h.level, op: h.op, cards: h.cards.map(k => k.item),
      device: c.ui().lesson?.device, pct: c.store.textSizePct(), dpr: c.window().deviceScale,
      touch: c.window().touch, due: firstHandLesson(s, c.ui()) };
    const sample = () => ({
      submit: sink.renders, t: s.clock.tick, g: s.run.gateTick, moment: c.ui().handMoment?.name,
      focus: c.ui().handFocus, picks: picks(), marks: marks(), page: picture(sink.rendered!, layout.safe),
    });
    const opening = sample();
    frame();
    const rest = sample();
    key('Digit2');
    frame();
    const held = sample();
    key('Digit2', 'keyup');
    let choice = 0;
    for (let i = 0; i < limit; i++) {
      frame();
      if (c.ui().handMoment?.name === 'choice') {
        expect(c.ui().handMoment?.step).toBe(choice++);
        expect(s.stats.cards).toBe(no - 1);
        expect(marks()).toEqual(held.marks);
      }
      if (!s.run.overlay || s.run.end) break;
    }
    const close = { submit: sink.renders, t: s.clock.tick, g: s.run.gateTick, screen: c.screen().id,
      open: !!s.run.overlay, choice, picks: picks(), marks: marks(), cards: s.stats.cards };
    console.log(JSON.stringify({ info, stages: [opening, rest, held].map(s => [s.g, s.focus, s.page.lines, s.marks]), close }));
    if (close.open || s.run.end || close.picks.length !== no) throw Error('No safe return from hand ' + no);
    return { info, opening, rest, held, close };
  }
  try {
    game.setTextSize(150);
    await saves.retry();
    game.seedNextRun(20261215);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    for (const hand of fits ? [1, 2] : [1]) {
      const { info, opening, rest, held, close } = await deal(hand);
      const { no } = info, wanted = lessons[no - 1];
      const before = lessons.slice(0, no - 1), after = fits ? lessons.slice(0, no) : [];
      expect(info).toMatchObject({ device: 'keys', pct: 150, dpr: 1, touch: false, op: 1, level: no + 1,
        layout: { family: 'computer', safe: { x: 0, y: 0, width, height } } });
      expect(close.picks).toEqual(Array(no).fill(1));
      expect(close.choice).toBe(24);
      expect(close.cards).toBe(no);
      for (const [stage, shot] of Object.entries({ opening, rest, held })) {
        const label = 'hand ' + no + ' ' + stage;
        expect(shot.picks, label).toEqual(Array(no - 1).fill(1));
        expect(shot.moment, label).toBe('rest');
        expect.soft(shot.marks, label + ' not yet closed').toEqual({ seen: before, saved: before });
        expect.soft(shot.page.targets, label + ' stable controls').toEqual(opening.page.targets);
        expect.soft(shot.page, label + ' safe controls').toMatchObject({ safeTargets: true, cards: 3, tools: 4 });
        expect.soft(shot.page.plates, label + ' lesson plate').toHaveLength(fits ? 1 : 0);
        expect.soft(shot.page.clearOfControls, label + ' clear of controls').toBe(true);
        expect.soft(shot.page.lines.map(l => [l.key, l.legible]), label + ' visible instruction').toEqual(fits ? [[wanted, true]] : []);
      }
      expect.soft(close.marks, 'hand ' + no + ' account after close').toEqual({ seen: after, saved: after });
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
