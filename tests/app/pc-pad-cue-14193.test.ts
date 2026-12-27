// 037:6,12,14. The clock and grant can both be correct while the submitted
// page has no cue. Observe actual ink at render, including the settled step.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { widths } from '../../src/ui/own-words';
import { PAD } from '../../src/app/inputs/gamepad';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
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
const pct = 125;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const gold = parsePaint(styles.focus_ring.gold)!;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);
function observe(page: Composed, safe: Rect, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha,
      bright: i.art?.fit === 'contain' && !i.art.darken && !i.fade && !i.turn && !i.ends }));
  const lights = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && slots.some(s => matches(i.rect, s.rect)));
  const rings = lights.filter(visible).map(i => i.rect);
  const clearLights = lights.every(i => visible(i) && i.alpha === 1 && i.stroke?.alpha === gold.alpha);
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const news = page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words('run.card.badge_new'))).length;
  return { slots: slots.map(s => s.rect), lit: slots.every(s => visible(s) && s.alpha === 1), art, rings, clearLights, filled, news };
}

for (const dpr of [2, 1.5]) for (const mixed of [false, true]) for (const calm of [false, true])
  it('PC125 DPR' + dpr + (mixed ? ' keys to Xbox' : ' Xbox') + ' reduced=' + calm,
    () => ride(dpr, mixed, calm), RIDES_LOOP_MS);

async function ride(dpr: number, mixed: boolean, calm: boolean) {
  const width = 1920 / dpr, height = 1080 / dpr;
  await widths();
  expect(COMMITTED_FAULTS).toEqual([]);
  let button = -1, polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    return [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }];
  } });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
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
    if (c.halted() || sink.renders !== n + 1 || !sink.rendered) throw new Error('Lost the live submit');
  };

  const press = (b: number) => {
    const n = polls;
    button = b;
    frame();
    expect(polls).toBeGreaterThan(n);
  };
  const key = (code: string, type = 'keydown', shiftKey = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey }));
  const picks = () => c.replay()!.inputs.filter(k => k.type === 'pick');
  const faults: string[] = [];
  const names = ['greatsword'];
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: 1920, heightPx: 1080 });
    if (mixed) { key('Enter'); key('Enter', 'keyup'); }
    else press(PAD.a);
    button = -1;
    const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const from = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(from), land = ticksOf(from + settingNumber('level_up_choice_fly_s'));
    expect([span, choice, fly, land]).toEqual([calm ? 24 : 48, 24, 8, 23]);
    async function reach() {
      for (let i = 0; i < handLimit(); i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state();
        if (state?.run.overlay?.kind === 'hand') return { state, hand: state.run.overlay };
      }
      throw Error('Missing earned hand at ' + c.screen().id);
    }
    for (const [no, ids, chosen] of [[1, first, 1], [2, second, 0]] as const) {
      const { state, hand } = await reach();
      const tick = state.clock.tick, id = ids[chosen], card = 'card:' + chosen;
      const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
      const before = names.map(s => [s, 1]), prior = picks();
      const charges = structuredClone(state.charges);
      expect([hand.handNo, hand.op, hand.cards.map(k => k.item), prior.length, state.stats.cards, gear(),
        c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion])
        .toEqual([no, 1, ids, no - 1, no - 1, before, false, dpr, pct, calm]);
      expect(hand.cards.every(k => k.rank === 1 && k.isNew && !k.held)).toBe(true);
      for (let n = 0; n <= span; n++) frame();
      expect([game.focus(), c.ui().handMoment?.name, c.ui().lesson?.device])
        .toEqual(['card:0', 'rest', mixed && no === 1 ? 'keys' : 'controller']);
      if (chosen === 1) { press(PAD.right); press(-1); }
      expect(game.focus()).toBe(card);
      const shot = () => observe(sink.rendered!, layout.safe, id);
      press(PAD.a);
      press(PAD.a);
      const held = shot(), gate = state.run.gateTick;
      expect([c.ui().handMoment?.name, c.ui().lesson?.device, picks(), gear(), held.slots.length,
        held.filled[no], held.rings, held.art.length, held.art[0]?.clear])
        .toEqual(['rest', 'controller', prior, before, 12, 0, [], 1, true]);
      const origin = held.art[0].box;
      expect(inside(origin, sink.rendered!.controls.find(k => k.id === card)!.drawn)).toBe(true);
      const trace = [], path: { step: number; box: Rect }[] = [];
      const check = (step: number, ok: boolean, why: string) => {
        if (!ok) faults.push('H' + no + ' C' + step + ' ' + why);
      };
      for (let step = 0; step < choice; step++) {
        // On the second mixed departure a late key cannot create or
        // replace the accepted controller's picture.
        if (mixed && no === 2 && step === 12) { key('ShiftLeft'); key('ShiftLeft', 'keyup'); }
        press(-1);
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen, step, steps: choice });
        expect([m.parts.slotLit, m.parts.flight]).toEqual([calm,
          !calm && step >= fly && step < land ? (step - fly) / (land - fly) : null]);
        expect([state.clock.tick, state.run.gateTick, state.stats.cards, picks(), gear(), state.charges])
          .toEqual([tick, gate, no - 1, prior, before, charges]);
        const p = shot(), flying = !calm && step >= fly;
        const source = Number(m.parts.cards[chosen].light > 0);
        trace.push({ step, device: c.ui().lesson?.device, art: p.art, rings: p.rings, new: p.news });
        expect([p.lit, p.slots, p.filled]).toEqual([true, held.slots, held.filled]);
        check(step, p.clearLights && (calm ? p.rings.length === 1 && matches(p.rings[0], held.slots[no])
          : !p.rings.length), 'slot light');
        check(step, p.news === m.parts.cards.filter(c => c.light > 0).length, 'New');
        check(step, p.art.length === source + Number(flying), 'picture count');
        if (source) check(step, !!p.art[0]?.clear && matches(p.art[0].box, origin), 'card source');
        if (flying) {
          const cue = p.art[source];
          check(step, !!cue?.clear && cue.bright && cue.alpha === 1, 'bright flight');
          if (cue) path.push({ step, box: cue.box });
        }
      }
      frame();
      names.push(id);
      expect([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick, state.run.gateTick,
        state.stats.cards, picks(), gear(), state.build.relics, state.charges])
        .toEqual(['hud', null, null, tick + 1, gate + 1, no, [...prior, { type: 'pick', position: chosen, tick: gate }],
          names.map(s => [s, 1]), [], charges]);
      const hud = shot();
      expect([hud.lit, hud.slots, hud.filled, hud.rings, hud.news, hud.art.length])
        .toEqual([true, held.slots, held.filled.map((n, i) => i === no ? 1 : n), [], 0, 1]);
      const end = hud.art[0];
      expect(end.bright && end.clear && end.alpha === 1 && inside(end.box, hud.slots[no])).toBe(true);
      for (const { step, box } of path) {
        const t = (step - fly) / (land - fly), mix = t * t * (3 - 2 * t);
        check(step, coords(origin).every((v, i) =>
          Math.abs(coords(box)[i] - (v + mix * (coords(end.box)[i] - v))) < 1e-6), 'trajectory');
      }
      console.log('PC14193', JSON.stringify({ dpr, mixed, calm, no, tick, gate, id, origin, trace, hud, picks: picks() }));
    }
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
