// 037:4. The mouse pair in 14330 observes rest and departure. Inspect the
// intervening submissions too: a stationary mouse must not open every face.
// Use that test's live clock, sim and render boundary, not a fabricated deal.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { bodyLines } from '../../src/ui/card-lines';
import { cardTold } from '../../src/sim/cards/told';
import { nameOf, words } from '../../src/ui/words';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const dpr = 2, width = 960, height = 540, x = 480, y = 269;
const fresh = clean(words('run.card.badge_new'));

for (const calm of [false, true]) for (const idle of [false, true])
  it('PC125 stationary mouse through both entrances: calm=' + calm + ' idle=' + idle,
    () => ride(calm, idle), RIDES_REAL_LOOP_MS);

async function ride(calm: boolean, idle: boolean) {
  expect(COMMITTED_FAULTS).toEqual([]);
  let polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    return idle ? [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () =>
        ({ pressed: false, touched: false, value: 0 })) }] : [];
  } });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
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
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  function mouse(down: boolean, clientX = x, clientY = y, move = false) {
    const e = Object.assign(new Event(move ? 'pointermove' : down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button: move ? -1 : 0, buttons: down ? 1 : 0, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (down && !move ? canvas : win).dispatchEvent(e);
  }

  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(125);
    await saves.retry();
    await game.draw();
    frame();
    const titlePolls = polls;
    key('Enter');
    key('Enter', 'keyup');
    const layout = c.layout();
    const setup = [layout.family, layout.widthPx, layout.heightPx, canvas.width, canvas.height,
      c.window().deviceScale, c.window().touch, c.store.textSizePct(), c.options().reduceMotion];
    expect(setup).toEqual(['computer', 1920, 1080, 1920, 1080, 2, false, 125, calm]);
    const faults = new Set<string>(), trace: unknown[] = [];
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const span = calm ? 24 : 48;
    let priorPolls = titlePolls;
    for (const no of [1, 2]) {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        if (c.state()?.run.overlay?.kind === 'hand') break;
      }
      const state = c.state()!, h = state.run.overlay;
      if (h?.kind !== 'hand') throw Error('Missing hand ' + no);
      expect([h.handNo, h.op, h.cards.map(k => k.item), c.ui().lesson?.device, state.stats.cards])
        .toEqual([no, 1, no === 1 ? first : second, 'keys', no - 1]);
      const tick = state.clock.tick;
      const faces = h.cards.map(card => {
        const id = card.item!, line = bodyLines(card.kind, id, card.rank, state.meta.level.land)[0];
        return [nameOf(id), words(line.key, line.vars), words('run.card.badge_' + card.kind),
          words('run.card.partner_evo'), fresh,
          ...(cardTold(state, card).mount ? [words('run.card.badge_mutation')] : [])].map(clean);
      });
      for (let step = 0; step <= span; step++) {
        if (step) frame();
        const m = c.ui().handMoment!, page = sink.rendered!;
        if (step < span) expect(m).toMatchObject({ name: 'entrance', step, steps: span });
        else expect(m.name).toBe('rest');
        expect([state.clock.tick, state.stats.cards, picks().length]).toEqual([tick, no - 1, no - 1]);
        const lit = m.parts.cards.map(s => s.light > 0 && s.rise > 0 && s.fall < 1);
        const cards = page.controls.filter(k => !k.unseen && k.id.startsWith('card:'));
        const labels = page.items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0 && k.sizePx > 0
          ? [{ text: clean(k.text), x: k.rect.x + k.rect.width / 2, y: k.rect.y + k.rect.height / 2 }] : []);
        const news = labels.filter(k => k.text === fresh).length;
        const count = lit.filter(Boolean).length;
        const issue = (msg: string) => faults.add('H' + no + ' ' + m.name + ' ' + msg);
        if (cards.length !== count || news !== count) issue('lit=' + count + ' cards=' + cards.length + ' New=' + news);
        const pose: unknown[] = [];
        for (const [i, on] of lit.entries()) {
          if (!on) continue;
          const id = h.cards[i].item;
          const r = cards.find(k => k.name === 'card ' + id)?.drawn;
          if (!r) { issue('missing ' + id); continue; }
          const left = 78 + i * 594.5, out = left - r.x;
          const top = (no === 1 ? 372 : 324.5) + 500.5 * (1 - m.parts.cards[i].rise) ** 3 / 4;
          const local = labels.filter(k => k.x >= left && k.x < left + 574.5
            && k.y >= r.y - 22.5 && k.y < r.y + r.height).map(k => k.text);
          const extra = local.filter(v => v !== String(i + 1) && !faces[i].includes(v));
          if (extra.length) issue(id + ' extra: ' + extra.join(' | '));
          for (const v of faces[i]) if (local.filter(s => s === v).length !== 1) issue(id + ' expected one ' + v);
          if (out < 0 || Math.abs(r.width - 2 * out - 574.5) > 1e-6 || Math.abs(r.y + out - top) > 1e-6
              || Math.abs(r.height - 2 * out - 330.5) > 1e-6) issue(id + ' pose height=' + (r.height - 2 * out));
          pose.push([r.y, r.height]);
        }
        trace.push([no, step, count, news, pose]);
      }
      expect(polls).toBeGreaterThan(priorPolls);
      priorPolls = polls;
      if (no === 2) break;
      mouse(false, x, y, true);
      for (let n = 0; n < 4; n++) frame();
      mouse(true);
      for (let n = 0; n < 5; n++) frame();
      expect([c.ui().handMoment?.name, picks()]).toEqual(['rest', []]);
      const gate = state.run.gateTick;
      mouse(false);
      for (let step = 0; step < 24; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, chosen: 1, by: 'pick' });
        expect(state.stats.cards).toBe(0);
      }
      frame();
      expect([c.screen().id, state.stats.cards, state.build.weapons.map(w => [w.item, w.rank]), picks()])
        .toEqual(['hud', 1, [['greatsword', 1], [first[1], 1]], [{ type: 'pick', position: 1, tick: gate }]]);
    }
    console.log('PC14442', JSON.stringify({ calm, idle, polls, trace, faults: [...faults] }));
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
