// 037, 057. Observe every submitted opening, not just the touchable rest.
// Same clock and renderer boundary as landscape-bow-13459.
import '../ui/fit/limit-loop';
import { nameOf, words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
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
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

const frames = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [{ ...i.rect }] : []);
const ink = (value: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean((i.told ?? [i.text]).join(' ')) === clean(value) ? [i] : []);
const centre = (r: Rect) => r.x + r.width / 2;

const close = (a: number, b: number) => Math.abs(a - b) < 1e-5;

for (const motion of ['off', 'on'] as const) it('sideways 125 earned entrances, Reduce Motion ' + motion, async () => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852, height: 393, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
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
  function send(type: 'pointerdown' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }

  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [Math.round(centre(hit)), Math.round(hit.y + hit.height / 2)];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  c.setReduceMotion(motion);
  game.setTextSize(125);
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');
  async function earn(n: number) {
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state(), h = s?.run.overlay;
      if (h?.kind === 'hand' && h.handNo === n) return h;
      if (s?.run.end) break;
    }
    throw new Error('Missing idle hand ' + n + ' at T=' + c.state()?.clock.tick);
  }

  const calm = motion === 'on';
  const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
  const pair = [FIRST_CARD, CARD_TOOLS];
  const homes = Array.from({ length: 12 }, (_, i) => [16 + i % 6 * 30, i < 6 ? 59 : 91, 28, 28]);
  const faults = new Map<string, number[]>();
  for (const n of [1, 2]) {
    const hand = await earn(n), state = c.state()!;
    const deal = n === 1 ? ['knight_lance', 'blight_curse', 'relic_trolls_heart'] : ['censer', 'iron_bulwark', 'longbow'];
    expect(hand.cards.map(card => card.item)).toEqual(deal);
    expect(hand.cards.every(card => card.isNew && !card.held && card.rank === 1)).toBe(true);
    expect([hand.op, c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
      c.options().reduceMotion, c.ui().lesson?.device]).toEqual([1, true, 1, 'sideways_phone', 125, calm, 'touch']);
    let final: number[][] = [];
    const positions = deal.map(() => new Set<number>());
    for (let step = 0; step <= span; step++) {
      const rest = step === span, m = c.ui().handMoment!;
      expect([m.name, m.step, m.steps]).toEqual(rest ? ['rest', null, null] : ['entrance', step, span]);
      function check(ok: boolean, reason: string) {
        const id = 'H' + n + ' ' + reason;
        if (!ok) faults.set(id, [...(faults.get(id) ?? []), step]);
      }
      const light = m.stage.words?.light ?? 0;
      const title = ink(words('run.card.title'));
      const plates = page().items.flatMap(i => i.kind === 'rect' && !i.piece && i.radius && i.fill?.color === 0x0c0906
        && i.fill.alpha > 0 && i.alpha > 0 && i.rect.y < 60 && i.rect.width < 426 ? [i] : []);
      const pills = pieces('pill.dark').filter(i => close(centre(i.rect), 426) && i.rect.y < 90);
      for (const [label, items] of [['heading', title], ['backing', plates], ['level', pills]] as const)
        check(items.length === Number(light > 0) && items.every(i => close(centre(i.rect), 426)
          && close(i.alpha, light)), label);
      check(JSON.stringify(pieces('slot.hud').map(i => box(i.rect))) === JSON.stringify(homes)
        && pieces('slot.hud').every(i => i.alpha === 1), 'two lit HUD rows');
      const hint = m.parts.tools;
      for (const key of [...pair, 'run.card.hint_read_all']) {
        const due = n === 1 ? key !== 'run.card.hint_read_all' : key === 'run.card.hint_read_all';
        const lines = ink(words(key));
        check(lines.length === Number(due && hint > 0) && lines.every(i => close(i.alpha, hint)), key);
      }
      const lesson = pieces('plate.lesson');
      check(lesson.length === Number(n === 1 && hint > 0) && lesson.every(i => close(i.alpha, hint)), 'lesson fade');
      const lit = m.parts.cards.flatMap((a, i) => a.light > 0 && a.rise > 0 ? [i] : []);
      const rows = frames().sort((a, b) => a.x - b.x);
      const badges = ink(words('run.card.badge_new'));
      check(rows.length === lit.length && badges.length === lit.length, 'visible faces and New count');
      for (const [j, i] of lit.entries()) {
        const row = rows[j];
        if (!row) continue;
        positions[i].add(row.y);
        check(row.width === 196 && centre(row) === 214 + 212 * i
          && ink(nameOf(deal[i])).filter(t => inside(t.rect, row)).length === 1, deal[i]);
        const share = m.parts.cards[i];
        check(badges.filter(t => t.rect.x >= row.x && t.rect.x + t.rect.width <= row.x + row.width
          && close(t.alpha, share.light * (1 - (1 - share.rise) ** 3))).length === 1, 'one lit New ' + deal[i]);
      }
      if (step === span - 1) final = rows.map(box);
      if (rest) {
        check(final.length === 3 && JSON.stringify(rows.map(box)) === JSON.stringify(final), 'unlock geometry');
        expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
        expect(c.handSubmittedPair()).toBe(n === 1);
        break;
      }
      check(!page().controls.some(t => t.enabled && !t.unseen && /^(card:|run\.card\.tool_)/.test(t.id)), 'input');
      check(!c.handSubmittedPair() && pair.every(k => !!c.ui().lessonsSeen?.includes(k) === (n === 2)
        && saves.account().first_ride.includes(k) === (n === 2)), 'lesson credit');
      expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(n - 1);
      expect(state.stats.cards).toBe(n - 1);
      frame();
    }
    console.info('sideways-entry', motion, n, span, final, positions.map(p => p.size));
    if (calm) expect(positions.every(p => p.size === 1)).toBe(true);
    if (n === 1) tap('card:0');
  }
  expect(Object.fromEntries(faults)).toEqual({});
}, 120000);
