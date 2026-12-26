// 037:4,6,12,14. First paid level, no reroll: read one offer, buy a different one.
// Renderer boundary and clock listener from tablet-choice-10698. Observe renders,
// not hit refreshes; the fallback can send the right event to the wrong picture.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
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

const pair = [FIRST_CARD, CARD_TOOLS], lance = 'knight_lance';
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';

const gold = parsePaint(styles.focus_ring.gold)!;
function picture({ controls, items }: Composed, chosen: string) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = ink('run.card.badge_new');
  const pips = (r: Rect) => pieces('pips').filter(i => inside(i.rect, r)).map(i => i.piece?.state);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(({ id, name, drawn: b }) => {
    const own = labels.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && (i.fit ?? 1) >= 1);
    return { id, name, box: xywh(b), rim: rim.length, interior: own.filter(i => inside(i.rect, b)).length, pips: pips(b) };
  });
  const plates = pieces('plate.lesson').filter(i => !i.clip || inside(i.rect, i.clip));
  const lessons = pair.flatMap(key => ink(key).flatMap(i => {
    const under = plates.filter(p => inside(i.rect, p.rect));
    return under.length === 1 && (!i.clip || inside(i.rect, i.clip))
      ? [{ key, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const art = (id: string) => items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id)
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const slots = pieces('slot.hud').map(i => ({ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
    rank: pips(i.rect) }));
  const rings = items.flatMap(i => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0 ? [{ box: i.rect, alpha: i.alpha, clip: !!i.clip }] : []);
  return structuredClone({ labels: labels.length, faces, slots, lessons, rings, art: art(chosen), sword: art('greatsword') });
}

const deal = [lance, 'blight_curse', 'relic_trolls_heart'];
const homes = [104, 154].flatMap(y => Array.from({ length: 6 }, (_, i) =>
  ({ x: 10 + 48 * i, y, width: 44, height: 44 })));
const rank = ['diamond filled', ...Array(4).fill('diamond empty')];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
it.each([
  { read: 1, position: 0, calm: false },
  { read: 0, position: 1, calm: false },
  { read: 0, position: 2, calm: false },
  { read: 0, position: 1, calm: true },
])('iPad 100 first paid level: read $read, pick $position, calm $calm', async ({ read, position, calm }) => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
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
    if (calm) c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 100, calm, calm ? 'reduced' : 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    const card = 'card:' + position;
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const item = deal[position]!, slot = position === 2 ? 6 : 1, target = homes[slot]!;
    const page = () => picture(sink.rendered!, item);
    const credit = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const start = c.replay()!.inputs.length, inputs = () => c.replay()!.inputs.slice(start);
    const count = () => [state.clock.tick, state.stats.cards, state.charges, state.build.weapons, state.build.relics];
    const before = structuredClone(count());
    expect([hand.handNo, hand.level, hand.op, hand.cards.map(k => k.item), c.ui().lesson?.device,
      c.ui().handMoment?.name, c.handSubmittedPair(), credit(), state.charges.reroll])
      .toEqual([1, 2, 1, deal, 'touch', 'rest', true, [], 1]);
    expect(hand.cards.every(k => k.item && k.rank === 1 && k.isNew && !k.held)).toBe(true);
    const rest = page();
    console.log('rest', JSON.stringify({ read, position, calm, gate: state.run.gateTick, rest }));
    expect(rest.slots.map(s => s.box)).toEqual(homes);
    expect(rest.slots.every(s => s.alpha === 1 && s.clear)).toBe(true);
    expect(rest.slots[slot]!.rank).toEqual([]);
    expect(rest.lessons.map(l => l.key)).toEqual(pair);
    expect(rest.faces.map(f => [f.name, f.rim, f.interior, f.pips.length]))
      .toEqual(deal.map(id => ['card ' + id, 1, 0, 5]));
    expect(rest.labels).toBe(3);
    const targets = () => deal.map((_, i) => {
      const { id, name, hit, drawn } = find('card:' + i);
      return [id, name, hit, drawn];
    });
    const hit = structuredClone(targets());
    send(2, 'card:' + read);
    frame();
    for (let n = 0; n < ticksOf(settingNumber('level_up_long_press_s')); n++) frame();
    expect(c.ui().handDetail).toEqual({ card: read });
    expect([inputs(), credit(), count()]).toEqual([[], [], before]);
    send(2);
    frame();
    expect([c.ui().handDetail ?? null, targets(), page().faces, page().slots, page().lessons])
      .toEqual([null, hit, rest.faces, rest.slots, rest.lessons]);
    send(3, card);
    frame();
    expect([targets(), inputs(), credit(), count()]).toEqual([hit, [], [], before]);
    const gate = state.run.gateTick;
    send(3);
    const span = ticksOf(settingNumber('level_up_choice_s'));
    const fade = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_fade_s' : 'level_up_choice_fall_s'));
    const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
    const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    expect([span, fade]).toEqual([24, 9]);
    const bad = new Map<string, number[]>(), shots: ReturnType<typeof picture>[] = [];
    for (let step = 0; step < span; step++) {
      frame();
      const m = c.ui().handMoment!, p = page();
      shots.push(p);
      const check = (ok: boolean, reason: string) => {
        if (!ok) bad.set(reason, [...(bad.get(reason) ?? []), step]);
      };
      expect(m).toMatchObject({ name: 'choice', by: 'pick', step, steps: span, chosen: position });
      expect([state.run.gateTick, m.before?.map(k => k.item), m.parts.slotLit, count(), inputs(), credit()])
        .toEqual([gate, deal, calm, before, [], []]);
      const standing = step < fade ? rest.faces : calm ? [] : [rest.faces[position]!];
      check(same(p.faces.map(f => [f.name, f.pips]), standing.map(f => [f.name, f.pips])), 'face or pips');
      check(p.labels === standing.length && p.faces.every(f => f.rim === 1 && f.interior === 0), 'one New per rim');
      check(same(p.slots, rest.slots) && same(p.sword, rest.sword), 'one stationary full-light HUD');
      if (calm) {
        check(m.parts.flight === null && m.parts.cards.every(k => k.pulse === null && !k.fall)
          && p.art.length === Number(step < fade), 'fade without flight');
        check(same(p.rings, [{ box: target, alpha: 1, clip: false }]), 'lit receiving home');
      } else {
        check(!p.rings.length && p.art.length === 1 + Number(step >= fly && step <= land), 'one scheduled flight');
        if (step >= fly && step < land) {
          const cue = p.art.at(-1);
          check(!!cue?.clear && cue.alpha === 1 && m.parts.flight !== null, 'visible flight');
        }
      }
    }
    frame();
    const hud = page();
    console.log('handoff', JSON.stringify({ read, position, calm, gate, fly, land, credit: credit(),
      inputs: inputs(), received: hud.art, faults: Object.fromEntries(bad),
      frames: shots.map(p => [p.labels, p.lessons.length, p.faces.map(f => [f.id, f.name, f.rim, f.interior]),
        p.slots.length, p.slots[0]?.box, p.slots[1]?.alpha, p.art, p.rings]) }));
    const granted = position === 2 ? state.build.relics : state.build.weapons;
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, inputs(), credit(), state.clock.tick,
      state.run.gateTick, state.stats.cards, state.charges, granted.at(-1)?.item, granted.at(-1)?.rank])
      .toEqual(['hud', null, null, [{ type: 'pick', position, tick: gate }], pair, Number(before[0]) + 1,
        gate + 1, Number(before[1]) + 1, before[2], item, 1]);
    expect(hud.slots.map(s => s.box)).toEqual(homes);
    expect(hud.slots[slot]!.rank).toEqual(rank);
    expect(hud.art.filter(a => a.clear && a.alpha === 1 && inside(a.box, target))).toHaveLength(1);
    if (!calm && !shots[land]!.art.some(a => a.clear && a.alpha === 1 && inside(a.box, target)))
      bad.set('arrival at actual home before HUD', [land]);
    const at = (n: number) => {
      const p = shots[n]!;
      return [n, p.labels, p.faces.map(f => [f.name, f.rim, f.interior]), p.lessons.map(l => l.key),
        p.slots.length, p.slots[0]?.box, p.slots[1]?.alpha, p.rings, p.art];
    };
    console.log('native departure', JSON.stringify({ read, position, calm, item, gate, fly, land,
      poses: [0, fade - 1, fade, land, span - 1].map(at), inputs: inputs(), credit: credit(), target,
      received: hud.art, faults: Object.fromEntries(bad) }));
    expect(Object.fromEntries(bad)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
