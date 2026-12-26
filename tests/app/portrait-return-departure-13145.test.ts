// 037:6,7,12,14 and 056. Continue the earned route of 13066 beyond the
// submitted second rest: only the outgoing pictures can expose a lost rack.
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { itemAddress } from '../../src/ui/item-art';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from './helpers';
// Only render publishes a page; show alone is not a presentation.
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
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
const readings = ['bar.health.track', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause'];
const rack = () => pieces('slot.hud').map(i => box(i.rect));
const strip = () => readings.map(part => pieces(part).map(i => box(i.rect)));

type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});


const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const art = (id: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id)
    ? [{ rect: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, clear: !i.clip || inside(i.rect, i.clip) }] : []);
const frames = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [{ ...i.rect }] : []);
const gold = parsePaint(styles.focus_ring.gold)!;
const rings = () => page().items.flatMap(i => i.kind !== 'text' && !i.piece &&
  i.stroke?.color === gold.color && i.strokeW > 0 && i.alpha * i.stroke.alpha > 0
  ? [[...box(i.rect), i.alpha * i.stroke.alpha, i.strokeW]] : []);
const bright = (a: ReturnType<typeof art>[number]) => a.alpha === 1 && a.clear && a.dark === 0;

it.each([false, true])('keeps the second earned portrait departure over its own HUD (calm %s)', async calm => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 393, innerHeight: 852, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 393, height: 852, style: {}, clientWidth: 393,
    clientHeight: 852, isConnected: true, hidden: false, checkVisibility: () => true,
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
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  let pointer = 0;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || up ? 0 : -1, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }

  if (calm) {
    c.setReduceMotion('on');
    await saves.retry();
  }
  function tap(id: string) {
    const r = page().controls.find(t => t.id === id && t.enabled && !t.unseen)!.hit;
    const p: Point = [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
    send('pointerdown', p);
    send('pointerup', p);
  }
  await game.draw();
  frame();
  tap('menu.title.ride');
  // Reproduce the field stroke in simulation time. Choice pictures don't advance T.
  const turns: Point[] = [[257, 700], [229, 734], [179, 742], [145, 714],
    [137, 664], [165, 630], [215, 622], [249, 650]];
  let picked = false, moves = 0, held = false;
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const s = c.state();
    if (!s) continue;
    const h = s.run.overlay;
    if (h?.kind === 'hand' && h.handNo === 2) break;
    if (!picked && h?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && s.run.gateTick >= 652) {
      expect(h.cards[0]?.item).toBe('knight_lance');
      tap('card:0');
      picked = true;
    } else if (picked && !h && !held && s.clock.tick === 622) {
      send('pointerdown', [197, 682]);
      held = true;
    } else if (held && moves < 21 && s.clock.tick === (moves === 0 ? 623 : 624 + 19 * moves)) {
      send('pointermove', turns[moves % turns.length]!);
      moves++;
    }
  }
  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand' || hand.handNo !== 2 || !held) throw new Error('Missing earned return');
  send('pointerup', turns[(moves - 1) % turns.length]!);
  expect([moves, c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    c.ui().lesson?.device, hand.op, state.xp.handQueue.length]).toEqual([21, true, 1, 'upright_phone', 100, 'touch', 1, 0]);
  expect(hand.cards).toHaveLength(3);
  expect(hand.cards.every(k => k.item && k.isNew && !k.held)).toBe(true);

  for (let i = 0; i < handLimit(); i++) {
    frame();
    if (c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand.inputFrom) break;
  }
  // Use the last submission of the settled hold, not a lookup before paint.
  for (let i = 0; i < ticksOf(settingNumber('level_up_choice_lift_from_s')); i++) frame();
  expect(c.ui().handMoment?.name).toBe('rest');
  expect([c.options().reduceMotion, hand.level, c.ui().handOpen, c.ui().handChain]).toEqual([calm, 3, null, { from: 1, to: 1 }]);
  expect(Object.values(c.window().insets).every(v => v === 0)).toBe(true);
  const ids = hand.cards.map(k => k.item!), pick = ids.indexOf('censer');
  expect(pick).toBe(0);
  const target = state.build.weapons.length;
  const ready = rack(), field = strip(), rows = frames(), prior = ids.map(id => art(id));
  const worn = () => state.build.weapons.map(w => art(w.item));
  const kept = worn();
  expect([target, ready.length, new Set(ready.map(b => b.join(','))).size, rows.length]).toEqual([2, 12, 12, 3]);
  expect(prior.every(a => a.length === 1) && kept.every(a => a.length === 1 && bright(a[0]))).toBe(true);
  expect(field.every(a => a.length === 1)).toBe(true);
  const gate = state.run.gateTick, tick = state.clock.tick, count = state.stats.cards;
  const changes = () => [state.build.weapons, state.build.relics, state.charges, state.stats.cards, c.replay()!.inputs];
  const before = structuredClone(changes());
  const actions = c.replay()!.inputs.length;
  const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
  const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
  const steps = ticksOf(settingNumber('level_up_choice_s')), fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
  const faults: Record<string, number[]> = {}, trace: unknown[] = [];
  const path: Rect[] = [];
  const start = prior[pick][0].rect;
  tap('card:' + pick);
  for (let n = 0; n < steps; n++) {
    frame();
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'choice', step: n, steps, chosen: pick, by: 'pick' });
    expect([state.run.gateTick, state.clock.tick, changes()]).toEqual([gate, tick, before]);
    const check = (name: string, ok: boolean) => { if (!ok) (faults[name] ??= []).push(n); };
    const { items, controls } = page();
    const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
    const shade = items[dim];
    const under = items.slice(0, dim).flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 ? [clean(i.text)] : []);
    check('dim', dim >= 0 && shade?.kind === 'rect' && shade.fill?.alpha === 1 - m.parts.field);
    check('kills', under.includes(String(state.stats.kills)));
    check('field', same(field, strip()) && readings.every(k => items.indexOf(pieces(k)[0]) < dim));
    check('pause', !controls.some(t => t.role === 'pause' && t.enabled));
    check('rack', same(ready, rack()) && same(worn(), kept) && pieces('slot.hud').every(i =>
      i.alpha === 1 && items.indexOf(i) > dim && (!i.clip || inside(i.rect, i.clip))));
    check('no old tips', !pieces('plate.lesson').length && !items.some(i => i.kind === 'text' && i.alpha > 0
      && [FIRST_CARD, CARD_TOOLS].some(k => clean(words(k)) === clean(i.text))));
    const visible = calm ? n < fade : true;
    const faces = frames(), images = art(ids[pick]), extra = !calm && n >= fly;
    check('faces', faces.length === (calm ? visible ? rows.length : 0 : n < fall ? rows.length : 1));
    check('stationary offer', !visible || (!!images[0] && box(start).every((v, j) =>
      Math.abs(v - box(images[0].rect)[j]) < 1e-5) && Math.abs(images[0].alpha - m.parts.cards[pick].light) < 1e-6));
    check('pulse', !visible || (!!faces[pick] && (m.parts.cards[pick].pulse
      ? faces[pick].width > rows[pick].width : same(faces[pick], rows[pick]))));
    for (let j = 1; j < rows.length; j++) {
      const a = art(ids[j]), old = prior[j][0];
      check('other rows ' + j, n >= (calm ? fade : fall) ? !a.length : a.length === 1 &&
        (calm || !n ? same(a[0].rect, old.rect) : a[0].rect.y > old.rect.y && a[0].rect.x === old.rect.x) &&
        (calm ? Math.abs(a[0].alpha - (1 - n / fade)) < 1e-6 : !n || a[0].alpha < old.alpha));
    }
    check('one cue', images.length === Number(visible) + Number(extra));
    check('ring', same(rings(), calm ? [[...ready[target], gold.alpha, styles.focus_ring.gold_w]] : []));
    if (extra && images.length === 2) {
      const cue = images[1];
      check('clear cue', bright(cue) && inside(cue.rect, c.layout().safe));
      path.push(cue.rect);
    }
    if ([0, fly, land - 1, land].includes(n)) trace.push({ n, under, slots: rack(), faces, images, rings: rings() });
  }
  frame();
  const seated = art(ids[pick]), slot = pieces('slot.hud')[target].rect;
  expect([c.screen().id, state.run.overlay, state.clock.tick, state.stats.cards, c.replay()!.inputs.slice(actions),
    state.build.weapons.map(w => [w.item, w.rank]), state.build.relics, rings()]).toEqual(['hud', null, tick + 1,
    count + 1, [{ type: 'pick', position: pick, tick: gate }], [['greatsword', 1], ['knight_lance', 1], ['censer', 1]], [], []]);
  expect(seated).toHaveLength(1);
  const to = seated[0].rect;
  expect(bright(seated[0]) && inside(to, slot) && to.width < slot.width).toBe(true);
  expect(pieces('pips').filter(i => inside(i.rect, slot) && i.piece?.state === 'diamond filled')).toHaveLength(1);
  if (!same(rack(), ready)) faults.hud = [steps];
  if (!calm && !same(path.at(-1), to)) faults.landing = [land];
  if (!calm && path.length === steps - fly) {
    for (const [i, rect] of path.entries()) {
      const t = i / (land - fly), k = t * t * (3 - 2 * t);
      if (!box(rect).every((v, j) => Math.abs(v - (box(start)[j] + (box(to)[j] - box(start)[j]) * k)) < 1e-5))
        (faults.route ??= []).push(i + fly);
    }
  }
  console.log(JSON.stringify({ calm, gate, tick, ready, field, rows, start, trace, slot, to, path, faults }));
  expect(faults).toEqual({});
});
