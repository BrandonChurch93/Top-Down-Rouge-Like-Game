// 037:4,11. Step zero and a parked hand both miss the stagger. Observe the
// submitted game frame, not the input refresh or a forced focus. The only
// surface doubles are the ones used by pc-first-pick-11694.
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
    const own = labels.filter(i => cx(i.rect) >= c.drawn.x && cx(i.rect) < c.drawn.x + c.drawn.width);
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

for (const [width, height, pct, route] of [
  [960, 540, 125, 'rise'], [960, 540, 150, 'rise'], [960, 540, 100, 'control'],
  [960, 540, 125, 'calm'], [960, 540, 150, 'calm'],
  [992, 558, 125, 'rise'], [992, 558, 150, 'rise'], [961, 540, 125, 'rise'],
  [1920, 1080, 125, 'reference'], [960, 540, 125, 'upgrade'],
  [962, 540, 125, 'edge'], [960, 542, 150, 'edge'],
  [994, 558, 125, 'edge'], [992, 560, 150, 'edge'],
  [963, 540, 125, 'gutter'], [960, 543, 150, 'gutter'], [964, 541, 125, 'gutter'],
] as const) it('first seats ' + width + 'x' + height + ' PC' + pct + ' ' + route, async () => {
  const calm = route === 'calm';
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
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(route === 'upgrade' ? SEED + 4 : SEED);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const steps: number[] = [], rows: unknown[] = [], parked: ReturnType<typeof sample>[] = [];
    const changes = createHash('sha256'), fixed = createHash('sha256');
    const faults = new Map<string, number[]>();
    const check = (at: number, ok: boolean, why: string) => {
      if (!ok) faults.set(why, [...(faults.get(why) ?? []), at]);
    };
    for (let n = 0; n < handLimit() && parked.length < 2; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const state = c.state(), h = state?.run.overlay, ui = c.ui(), m = ui.handMoment;
      if (!state || h?.kind !== 'hand' || !m) continue;
      const page = sink.rendered!;
      const shot = sample(page, c.layout().safe);
      const at = m.step ?? span + parked.length;
      const seen = (ui.lessonsSeen ?? []).filter(k => pair.includes(k));
      const stamp = [at, m.name, state.clock.tick, state.run.gateTick, h.op, ui.handFocus ?? null,
        shot.tips, c.handSubmittedPair(), seen, shot.rack, page.controls, page.items.filter(i =>
          i.kind !== 'text' || clean(i.text) !== clean(words('run.card.badge_new')))];
      // Separate seals allow a RED/GREEN comparison of everything apart
      // from the two identically spelled labels, and both parked pictures.
      fixed.update(JSON.stringify(stamp));
      if (m.name === 'rest' || route === 'gutter') changes.update(JSON.stringify(page.items));
      rows.push({ n, at, phase: m.name, gate: state.run.gateTick, focus: ui.handFocus ?? null,
        pair: c.handSubmittedPair(), seen, ...shot });
      check(at, h.handNo === 1 && h.op === 1 && h.level === 2 && !state.stats.cards
        && !state.xp.handQueue.length && !seen.length && !c.replay()!.inputs.some(i => i.type === 'pick'), 'unspent');
      if (m.name === 'rest') {
        parked.push(shot);
        continue;
      }
      if (m.name !== 'entrance' || m.step === null) throw Error('Unexpected first moment');
      steps.push(m.step);
      const seats = h.cards.flatMap((card, i) => {
        const part = m.parts.cards[i]!;
        return part.light > 0 && part.rise > 0 ? [{ card, i }] : [];
      });
      check(at, shot.faces.length === seats.length, 'scheduled seats');
      if (route === 'gutter' || route === 'edge') {
        // Beyond one pixel per side the stock reading is untouched. At
        // the boundary subtract only inner copies, keeping even the rim ink.
        const { id, moment } = HAND_STANDARD;
        const get = (name: string) => loadedLayout(id, name, 'computer', pct);
        const file = bound(id, get(moment)!, state, ui, true, get, c.view(), c.flashing(), 'presenter', false);
        const ordinary = compose(file, c.layout(), { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
          deviceScale: 1, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
          iconWidth: (p, height) => iconWidth(COMMITTED, p, height) });
        const stock = sample(ordinary, c.layout().safe);
        if (route === 'gutter') {
          check(at, JSON.stringify(shot) === JSON.stringify(stock), 'stock gutter');
          continue;
        }
        for (const face of stock.faces) {
          stock.count -= face.inner;
          face.labels -= face.inner;
          face.inner = 0;
        }
        check(at, JSON.stringify(shot) === JSON.stringify(stock), 'stock except inner New');
        const rims = ({ items }: Composed) => {
          const pills = items.filter(i => i.kind !== 'text' && i.alpha > 0
            && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
          return items.filter(i => i.kind === 'text' && clean(i.text) === clean(words('run.card.badge_new'))
            && pills.some(p => has(p.rect, i.rect)));
        };
        check(at, JSON.stringify(rims(page)) === JSON.stringify(rims(ordinary)), 'same rim ink');
      }
      const eligible = seats.filter(({ card }) => card.isNew);
      check(at, shot.count === eligible.length, 'one New per lit fresh seat');
      for (const { card, i } of seats) {
        const f = shot.faces.find(k => k.id === 'card:' + i);
        check(at, !!f && f.name === 'card ' + card.item && f.pips === 5, 'same card and pips ' + i);
        if (card.isNew) check(at, !!f && f.labels === 1 && f.rim === 1 && !f.inner, 'rim only ' + i);
        else check(at, !!f && !f.labels && f.ranks === 1, 'rank unchanged ' + i);
      }
    }
    const h = c.state()!.run.overlay;
    if (h?.kind !== 'hand') throw Error('No earned first hand');
    const deal = h.cards.map(k => [k.item, k.rank, k.isNew]);
    console.log(JSON.stringify({ width, height, pct, route, deal, fixed: fixed.digest('hex'),
      unchanged: changes.digest('hex'), faults: Object.fromEntries(faults), rows }));
    expect([c.layout().family, c.layout().widthPx, c.layout().heightPx, c.window().deviceScale, c.window().touch,
      c.ui().lesson?.device, c.options().reduceMotion, c.store.textSizePct()])
      .toEqual(['computer', width, height, 1, false, 'keys', calm, pct]);
    if (route === 'upgrade') expect(deal[2]).toEqual(['greatsword', 2, false]);
    else expect(h.cards.every(k => k.item && k.isNew && !k.held && k.rank === 1)).toBe(true);
    expect(steps).toEqual(Array.from({ length: span }, (_, i) => i));
    expect(parked).toHaveLength(2);
    // Never use the parked frame to infer the last entrance or require an
    // immediate focus: check the second, passive submission independently.
    if (width === 960 && height === 540 && pct === 125 && route !== 'upgrade') {
      expect(parked[0].count).toBe(3);
      expect(parked[1].faces.map(f => [f.labels, f.rim])).toEqual([[1, 1], [1, 1], [1, 1]]);
    }
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
