import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import styles from '../../src/data/ui/styles.json';
import { parsePaint, type Composed } from '../../src/ui/compose';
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
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function read({ items, controls }: Composed, id: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'slot.hud' && i.alpha > 0
    ? [{ box: xywh(i.rect), alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
        rank: items.flatMap(p => p.kind !== 'text' && p.alpha > 0 && p.piece?.part === 'pips'
          && inside(p.rect, i.rect) ? [p.piece.state] : []) }] : []);
  const art = (name: string) => items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(name) && i.alpha > 0
    ? [{ box: xywh(i.rect), alpha: i.alpha, darken: i.art.darken, fit: i.art.fit, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i.rect] : []);
  const labels = ink('run.card.badge_new');
  const faces = controls.filter(k => !k.unseen && k.id.startsWith('card:')).map(k => {
    const b = k.drawn;
    const own = labels.filter(r => r.x >= b.x && r.x + r.width <= b.x + b.width);
    return { name: k.name, box: xywh(b), rim: own.filter(r => r.y < b.y && r.y + r.height > b.y).length,
      interior: own.filter(r => inside(r, b)).length };
  });
  const rings = items.flatMap(i => i.kind === 'rect' && !i.piece && i.alpha === 1 && !i.fill && !i.clip
    && i.stroke?.color === parsePaint(styles.focus_ring.gold)!.color && i.strokeW > 0 ? [xywh(i.rect)] : []);
  return structuredClone({ rings, slots, art: art(id), sword: art('greatsword'), faces, labels: labels.map(xywh),
    lessons: [FIRST_CARD, CARD_TOOLS].map(key => ink(key).length) });
}

it.each([
  { scale: 1, calm: false, stale: false },
  { scale: 1, calm: true, stale: false },
  { scale: 2, calm: true, stale: false },
  { scale: 2, calm: false, stale: true },
])('native control DPR$scale calm=$calm stale=$stale', async ({ scale, calm, stale }) => {
  const item = deal[0]!, pct = 100;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: scale,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024*scale, height: 768*scale, style: {}, clientWidth: 1024,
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
  const find = (id: string, enabled = true) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id && t.name !== PANE);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, cancel = false, enabled = true) {
    if (id) {
      const b = find(id, enabled).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * win.innerWidth / canvas.width,
        clientY: (b.y + b.height / 2) * win.innerHeight / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : cancel ? 'pointercancel' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: cancel ? -1 : 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);

  }
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, scale, 'ipad', scale, pct, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    expect([hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item), state.charges.reroll])
      .toEqual([1, 1, 2, deal, 1]);
    expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
    const shot = () => read(sink.rendered!, item);

    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll');
    const build = () => structuredClone({ charges: state.charges, weapons: state.build.weapons.map(w => [w.item, w.rank]),
      relics: state.build.relics.map(w => [w.item, w.rank]), cards: state.stats.cards, tick: state.clock.tick, picks: picks() });
    function sample() {
      const m = c.ui().handMoment;
      return { page: shot(), moment: m?.name, step: m?.step, steps: m?.steps, chosen: m?.chosen, by: m?.by,
        pulse: m?.parts.cards.map(x => x.pulse), flight: m?.parts.flight, gate: state.run.gateTick, build: build() };
    }
    const inputFrom = hand.inputFrom;
    const settled = () => !state.run.frozen && !state.run.pause && !c.asking() && !c.windowPending()
      && c.ui().handMoment?.name === 'rest' && state.run.gateTick >= inputFrom;
    for (let n = 0; n < 120 && !settled(); n++) { if (c.asking()) await game.draw(); frame(); }
    if (!settled()) throw new Error('No native settled hand');
    const native = Array.from({ length: 6 }, () => { frame(); return sample(); });
    const rest = native[5]!;
    const row = find('card:0');
    const touch = structuredClone({ name: row.name, hit: row.hit, drawn: row.drawn });
    const layout = c.layout();
    const viewport = [layout.family, layout.widthPx, layout.heightPx, layout.pxPerUnit, c.window().deviceScale];
    send(2, 'card:0');
    const point = down.get(2);
    frame();
    const pressed = sample();
    if (stale) {
      Object.assign(win, { innerWidth: 1000, innerHeight: 750 });
      Object.assign(canvas, { width: 2000, height: 1500, clientWidth: 1000, clientHeight: 750 });
      win.dispatchEvent(new Event('resize'));
      send(2);
      for (let n = 0; n < 30; n++) {
        frame();
        if (c.asking()) await game.draw();
        expect(c.ui().handMoment?.name).not.toBe('choice');
        expect(build()).toEqual(rest.build);
      }
      expect([c.layout().widthPx, c.ui().handMoment?.name]).toEqual([2000, 'rest']);
      return;
    }
    send(2);
    const shots = Array.from({ length: 24 }, () => { frame(); return sample(); });
    frame();
    const hud = sample(), combat = [c.screen().id, state.run.overlay, c.ui().handMoment];
    frame();
    const follow = build();
    console.log('control11848', JSON.stringify({ native, viewport, touch, point, pressed, shots, hud, combat, follow }));

    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    const pulse = ticksOf(settingNumber('level_up_choice_pulse_s'));
    const homes = (k: number) => [104,154].flatMap(y => Array.from({length: 6}, (_, i) =>
      [10 + 48*i, y, 44, 44].map(v => v*k)));
    const faults = new Map<string, string[]>();
    function check(label: string, stage: string, ok: boolean) {
      if (!ok) faults.set(label, [...(faults.get(label) ?? []), stage]);
    }
    const rack = (p: ReturnType<typeof shot>) => p.slots.map(s => s.box);
    function inspect(s: ReturnType<typeof sample>, stage: string, k: number, faces: number) {
      const p = s.page;
      check('12 anchored slots', stage, same(rack(p), homes(k)) && p.slots.every(b => b.clear && b.alpha === 1));
      check('one New per exposed face', stage, p.faces.length === faces && p.labels.length === faces
        && p.faces.every(f => f.rim === 1 && f.interior === 0));
      check('no early award', stage, same(s.build, rest.build) && !p.slots[1]?.rank.length);
      check('sword anchor', stage, same(p.sword, hud.page.sword));
    }
    for (const [i, s] of native.entries()) inspect(s, 'native'+i, scale, 3);
    expect.soft(native.every(s => same(s.page.lessons, [1, 1])), 'both lessons throughout native rest').toBe(true);
    inspect(pressed, 'press', scale, 3);
    for (const [n,s] of shots.entries()) {
      const stage = String(n);
      if (calm) {
        expect([s.moment,s.step,s.steps,s.chosen,s.by]).toEqual(['choice',n,24,0,'pick']);
        expect(s.page.rings).toEqual([homes(scale)[1]]);
        expect(s.pulse).toEqual([null,null,null]);
        expect(s.flight).toBeNull();
        expect(s.page.art.map(a => a.box)).toEqual(n < fade ? rest.page.art.map(a => a.box) : []);
        expect(s.page.labels.length).toBe(n < fade ? 3 : 0);
        expect(rack(s.page)).toEqual(homes(scale));
        expect(s.page.slots[1]?.rank).toEqual([]);
        expect(s.build).toEqual(rest.build);
        continue;
      }
      inspect(s, stage, scale, n < fall ? 3 : 1);
      check('choice progression', stage, same([s.moment,s.step,s.steps,s.chosen,s.by], ['choice',n,24,0,'pick']));
      check('pulse on chosen only', stage, (s.pulse?.[0] != null) === (n < pulse)
        && s.pulse?.slice(1).every(x => x === null) === true);
      check('flight share', stage, (s.flight ?? null) === (n >= 8 && n < 23 ? (n - 8) / 15 : null));
      check('traveller', stage, s.page.art.length === (n < 8 ? 1 : 2)
        && (n < 8 || s.page.art.some((a,i) => i > 0 && a.alpha === 1 && a.clear)));
    }
    const bright = (n: number) => shots[n]!.page.art.filter(a => a.alpha === 1);
    const target = [62,108,36,36].map(x => x*scale);
    const last = bright(22);
    const gap = last.length === 1 ? Math.hypot(...last[0]!.box.map((x,i) => x-target[i]!)) : Infinity;
    if (!calm) check('22 approaching weapon two', '22', gap > 0 && gap < (2048+1536)*43/3375 && same(last[0]?.box.slice(2),target.slice(2)));
    if (!calm) check('23 equals first HUD', '23', same(bright(23), hud.page.art));
    console.log('faults11848', JSON.stringify([...faults]));
    expect.soft(viewport).toEqual(['ipad',1024*scale,768*scale,scale,scale]);
    expect.soft(point && point.clientX * scale >= touch.drawn.x && point.clientX * scale < touch.drawn.x + touch.drawn.width
      && point.clientY * scale >= touch.drawn.y && point.clientY * scale < touch.drawn.y + touch.drawn.height).toBe(true);
    expect.soft(touch.name).toBe('card ' + item);
    expect.soft([...native,pressed].every(s => s.moment === 'rest')).toBe(true);
    expect.soft(combat).toEqual(['hud',null,null]);
    expect.soft(rack(hud.page)).toEqual(homes(scale));
    expect.soft(hud.page.art).toEqual([{box:target, alpha:1, darken:0, clear:true, fit:'contain'}]);
    expect.soft(hud.page.slots[1]?.rank).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    expect.soft(hud.build).toEqual({...rest.build, cards:rest.build.cards+1, tick:rest.build.tick+1,
      picks:[{type:'pick',position:0,tick:pressed.gate}], weapons:[['greatsword',1],[item,1]]});
    expect.soft({...follow,tick:hud.build.tick}).toEqual(hud.build);
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
