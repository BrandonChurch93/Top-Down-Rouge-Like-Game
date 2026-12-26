// 037:4,11. One pixel of centred displacement is two spare pixels.
// Use the submitted frames, including the first lit seat and the last rise.
// Same external clock and drawing boundary as pc-opening-badges-11862.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { compose, type Composed } from '../../src/ui/compose';
import { nameOf, words } from '../../src/ui/words';
import { COMMITTED, COMMITTED_FAULTS, wellOf } from '../../src/ui/kit-register';
import { bound } from '../../src/ui/bound';
import { iconWidth } from '../../src/ui/beside';
import { loadedLayout } from '../../src/ui/layouts';
import { HAND_STANDARD } from '../../src/ui/flow';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { createHash } from 'node:crypto';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (b: Rect) => b.x + b.width / 2;
const cy = (b: Rect) => b.y + b.height / 2;
const has = (b: Rect, r: Rect) => cx(r) >= b.x && cx(r) < b.x + b.width && cy(r) >= b.y && cy(r) < b.y + b.height;

function sample({ items, controls }: Composed, safe: Rect) {
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const lines = (value: string) => items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(value) ? [i] : []);
  const labels = lines(words('run.card.badge_new'));
  const badges = ink.filter(i => visible(i) && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
  const upgrades = lines(words('run.card.rank_change', { from: 1, to: 2 }));
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => {
    const own = labels.filter(i => has(c.drawn, i.rect)
      || badges.some(b => c.over.includes(b) && has(b.rect, i.rect)));
    const rim = own.filter(i => visible(i) && badges.some(b => has(b.rect, i.rect)));
    return { id: c.id, name: c.name, y: c.drawn.y, labels: own.length, rim: rim.length,
      inner: own.filter(i => !rim.includes(i) && has(c.drawn, i.rect)).length,
      ranks: upgrades.filter(i => has(c.drawn, i.rect)).length,
      pips: ink.filter(i => i.piece?.part === 'pips' && has(c.drawn, i.rect)).length };
  });
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const plates = ink.filter(i => i.piece?.part === 'plate.lesson' && visible(i));
  const tips = pair.map(key => lines(words(key)).filter(i => visible(i) && plates.some(p => inside(i.rect, p.rect))).length);
  return { faces, count: labels.length, rack: slots.length, tips };
}

for (const [width, height, pct, admitted] of [
  [960, 540, 125, true], [960, 540, 150, true], [992, 558, 125, true], [992, 558, 150, true],
  [961, 540, 125, true], [962, 540, 125, true], [960, 542, 150, true],
  [963, 540, 125, false], [960, 543, 150, false], [964, 541, 125, false],
] as const) it('native rise ' + width + 'x' + height + ' PC' + pct, async () => {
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
  try {
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    const steps: number[] = [], counts: number[] = [], failed: number[] = [];
    const parked: ReturnType<typeof sample>[] = [];
    const fixed = createHash('sha256');
    for (let n = 0; n < handLimit() && parked.length < 2; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const state = c.state(), h = state?.run.overlay, ui = c.ui(), m = ui.handMoment;
      if (!state || h?.kind !== 'hand' || !m) continue;
      const page = sink.rendered!;
      const shot = sample(page, c.layout().safe);
      if (m.name === 'rest') {
        parked.push(shot);
        continue;
      }
      if (m.name !== 'entrance' || m.step === null) throw Error('Unexpected first moment');
      steps.push(m.step);
      counts.push(shot.count);
      const seats = h.cards.flatMap((card, i) => {
        const part = m.parts.cards[i]!;
        return part.light > 0 && part.rise > 0 ? [{ card, i }] : [];
      });
      expect(shot.faces).toHaveLength(seats.length);
      fixed.update(JSON.stringify([m.step, state.run.gateTick, state.clock.tick, c.handSubmittedPair(),
        ui.lessonsSeen, page.controls.map(t => [t.id, t.enabled, t.drawn, t.hit]), page.items.filter(i =>
          i.kind !== 'text' || clean(i.text) !== clean(words('run.card.badge_new')))]));
      if (!admitted) {
        const { id, moment } = HAND_STANDARD;
        const get = (name: string) => loadedLayout(id, name, 'computer', pct);
        const file = bound(id, get(moment)!, state, ui, true, get, c.view(), c.flashing(), 'presenter', false);
        const ordinary = compose(file, c.layout(), { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
          deviceScale: 1, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
          iconWidth: (p, height) => iconWidth(COMMITTED, p, height) });
        expect(shot).toEqual(sample(ordinary, c.layout().safe));
        continue;
      }
      if (shot.count !== seats.length || seats.some(({ card, i }) => {
        const face = shot.faces.find(f => f.id === 'card:' + i);
        return !card.isNew || !face || face.name !== 'card ' + card.item || face.pips !== 5
          || face.rim !== 1 || face.inner !== 0 || face.labels !== 1;
      })) failed.push(m.step);
    }
    console.log('rise', JSON.stringify({ width, height, pct, counts, failed, fixed: fixed.digest('hex'),
      rests: parked.map(p => [p.count, p.tips]) }));
    expect([c.store.textSizePct(), c.layout().widthPx, c.layout().heightPx, c.ui().lesson?.device])
      .toEqual([pct, width, height, 'keys']);
    expect(steps).toEqual(Array.from({ length: span }, (_, i) => i));
    expect(parked).toHaveLength(2);
    expect(failed, 'one rim New and no inner duplicate on each exposed card').toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
