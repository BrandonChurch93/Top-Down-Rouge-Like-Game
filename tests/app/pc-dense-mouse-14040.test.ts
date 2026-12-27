// 037:12. A first mouse contact gets its own traveler, not a keyboard
// receipt. Use 13917's renderer boundary; compare every submitted box to
// the held portrait and the first occupied HUD, not an inferred slot inset.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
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
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const gold = parsePaint(styles.focus_ring.gold)!;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);

function observe(page: Composed, safe: Rect, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha, bright: i.art?.fit === 'contain' && !i.art.darken && !i.fade && !i.turn && !i.ends }));
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && visible(i) && slots.some(s => matches(i.rect, s.rect))).map(i => i.rect);
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const news = page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words('run.card.badge_new'))).length;
  return { slots: slots.map(s => s.rect), lit: slots.every(s => visible(s) && s.alpha === 1), art, rings, filled, news };
}

type Route = 'edge' | 'miss-center' | 'cancel' | 'calm';
for (const target of [1, 2]) for (const dpr of [1.5, 2]) {
  for (const route of ['edge', 'miss-center', 'cancel', 'calm'] as const)
    it('PC125 mouse H' + target + ' DPR' + dpr + ' ' + route,
      () => ride(target, dpr, route), RIDES_REAL_LOOP_MS);
}

async function ride(target: number, dpr: number, route: Route) {
  const calm = route === 'calm';
  const width = 1920 / dpr, height = 1080 / dpr, pct = 125;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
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
  function pointer(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', clientX = 2, clientY = 2) {
    const move = type === 'pointermove', down = type === 'pointerdown';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse',
      isPrimary: true, button: move ? -1 : 0, buttons: down ? 1 : 0,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + 0.1 });
    (down ? canvas : win).dispatchEvent(event);
  }
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width * dpr, heightPx: height * dpr });
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    expect([canvas.width, canvas.height, fly, land, choice]).toEqual([width * dpr, height * dpr, 8, 23, 24]);
    for (const [no, deal] of [[1, first], [2, second]] as const) {
      const mouse = no === target, pick = mouse ? 0 : 1;
      const id = deal[pick], code = 'Digit' + (pick + 1);
      const shot = () => observe(sink.rendered!, layout.safe, id);
      const reach = async () => {
        for (let n = 0; n < handLimit(); n++) {
          if (c.asking() || game.world().entering) await game.draw();
          const page = sink.rendered, combat = c.screen().id === 'hud';
          frame();
          const state = c.state(), hand = state?.run.overlay;
          if (!state || hand?.kind !== 'hand') continue;
          if (!combat || !page) throw Error('Missing pre-deal HUD');
          expect([hand.handNo, hand.op, state.stats.cards, c.window().touch, c.window().deviceScale,
            c.store.textSizePct(), c.options().reduceMotion, c.ui().lesson?.device])
            .toEqual([no, 1, no - 1, false, dpr, pct, calm, 'keys']);
          return { state, hand, before: observe(page, layout.safe, id) };
        }
        throw Error('Missing earned hand ' + no);
      };
      const { state, hand, before } = await reach();
      expect(hand.cards.map(k => k.item)).toEqual(deal);
      expect([before.lit, before.slots.length, before.art.length, before.filled[no]]).toEqual([true, 12, 0, 0]);
      const prior = picks(), start = gear(), tick = state.clock.tick;
      expect([prior.length, start.length]).toEqual([no - 1, no]);
      for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      const cards = deal.map((_, i) => sink.rendered!.controls.find(k => k.id === 'card:' + i && k.enabled && !k.unseen)!.drawn);
      const box = cards[pick], balance = structuredClone(state.charges);
      const bounds = () => sink.rendered!.controls.filter(k => !k.unseen && k.id.startsWith('card:'))
        .map(k => [k.id, k.drawn, k.hit]);
      const expected = cards.map((r, i) => ['card:' + i, r, r]);
      const origin = shot().art[0].box;
      expect(inside(origin, box)).toBe(true);
      const press = (x: number, y: number, outside: boolean) => {
        const owner = () => sink.rendered!.controls.filter(k => !k.unseen
          && x * dpr >= k.hit.x && x * dpr < k.hit.x + k.hit.width
          && y * dpr >= k.hit.y && y * dpr < k.hit.y + k.hit.height).map(k => k.id);
        expect(owner()).toEqual(outside ? [] : ['card:' + pick]);
        pointer('pointerdown', x, y);
        for (let i = 0; i < 5; i++) {
          frame();
          expect(bounds()).toEqual(expected);
          expect(owner()).toEqual(outside ? [] : ['card:' + pick]);
          expect(c.ui().handMoment?.name).toBe('rest');
          expect(shot().art).toEqual([{ box: origin, clear: true, alpha: 1, bright: true }]);
          expect([gear(), picks(), state.charges]).toEqual([start, prior, balance]);
        }
      };
      let x = Math.round(cx(box) / dpr), y = Math.round((box.y + box.height) / dpr) - 1;
      if (mouse) {
        expect(bounds()).toEqual(expected);
        if (no === 1 && dpr === 1.5) expect([x, y]).toEqual([244, 467]);
        if (no === 2 && dpr === 2) expect([x, y]).toEqual([183, 327]);
        if (route === 'cancel' || route === 'miss-center') {
          const miss = route === 'miss-center';
          if (miss) y += 2;
          press(x, y, miss);
          pointer(miss ? 'pointerup' : 'pointercancel', x, y);
          for (let i = 0; i < 32; i++) {
            frame();
            expect(c.ui().handMoment?.name).toBe('rest');
            expect(bounds()).toEqual(expected);
            expect(shot().art).toEqual([{ box: origin, clear: true, alpha: 1, bright: true }]);
            expect([gear(), picks(), state.charges, state.stats.cards]).toEqual([start, prior, balance, no - 1]);
          }
          if (!miss) return;
          x = cx(box) / dpr;
          y = cy(box) / dpr;
          pointer('pointermove', x, y);
          frame();
        }
        press(x, y, false);
      } else {
        key(code);
        frame();
      }
      const gate = state.run.gateTick;
      if (mouse) pointer('pointerup', x, y);
      else key(code, 'keyup');
      const trace = [];
      for (let step = 0; step < choice; step++) {
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step, steps: choice, by: 'pick', chosen: pick });
        expect(m.before?.map(k => k.item)).toEqual(deal);
        const p = shot(), source = Number(m.parts.cards[pick].light > 0);
        expect([state.clock.tick, state.stats.cards, gear(), picks()]).toEqual([tick, no - 1, start, prior]);
        expect([p.lit, p.slots, p.filled]).toEqual([true, before.slots, before.filled]);
        const flying = !calm && step >= fly && step <= land;
        expect([m.parts.slotLit, m.parts.flight]).toEqual([calm, flying && step < land ? (step - fly) / (land - fly) : null]);
        if (source) expect(matches(p.art[0].box, origin)).toBe(true);
        trace.push({ step, source, art: p.art });
        if (mouse) expect.soft(p.rings).toEqual(calm ? [before.slots[no]] : []);
      }
      frame();
      const hud = shot();
      expect([c.screen().id, state.run.overlay, state.stats.cards, gear(), state.build.relics, picks()])
        .toEqual(['hud', null, no, [...start, [id, 1]], [], [...prior, { type: 'pick', position: pick, tick: gate }]]);
      expect([hud.lit, hud.slots, hud.filled[no], hud.rings, hud.news, hud.art.length])
        .toEqual([true, before.slots, 1, [], 0, 1]);
      const end = hud.art[0].box;
      expect(hud.art[0].clear && hud.art[0].alpha === 1 && inside(end, hud.slots[no])).toBe(true);
      expect(state.charges).toEqual(balance);
      if (!mouse) continue;
      const faults = [];
      for (const { step, source, art } of trace) {
        const traveling = !calm && step >= fly;
        const t = (step - fly) / (land - fly), mix = t * t * (3 - 2 * t);
        const path = coords(origin).map((v, i) => v + mix * (coords(end)[i] - v));
        const copy = art[source];
        if (art.length !== source + Number(traveling) || (traveling && (!copy?.clear || !copy.bright
            || copy.alpha !== 1 || !coords(copy.box).every((v, i) => Math.abs(v - path[i]) < 1e-6))))
          faults.push({ step, source, actual: art.length, copy, expected: traveling ? path : null });
      }
      console.log('PC14040', JSON.stringify({ no, dpr, route, origin, end, trace }));
      expect(faults).toEqual([]);
      return;
    }
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
