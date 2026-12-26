// Screen 15, lines 907–914: the tools lesson is due on the return hand.
// A geometry-only hand without the live moment cannot cover this route.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { CARD_TOOLS, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import type { Composed } from '../../src/ui/compose';
import { firstHandLesson, handLessonLaid } from '../../src/ui/binders/first-hand-lesson';
import { handFits } from '../../src/ui/binders/level_up';
import { handCards } from '../../src/ui/binders/hand-parts';
import { handLimit, layoutFile } from './helpers';

// Same external stage, art and browser boundaries as tablet-reroll-rest-12446.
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

const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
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

const foot = (r: Rect) => r.y + r.height;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width && foot(a) <= foot(b);
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width && a.y < foot(b) && b.y < foot(a);
const targets = () => page().controls.filter(t => !t.unseen && t.name !== PANE && /^(card:|run\.card\.tool_)/.test(t.id));

function submitted(key: string, safe: Rect) {
  const plates = pieces('plate.lesson');
  const copy = ink(key);
  if (copy.length !== 1) return false;
  const line = copy[0]!;
  const carrier = plates.filter(p => inside(line.rect, p.rect) && inside(p.rect, safe)
    && (!p.clip || inside(p.rect, p.clip)) && !targets().some(t => meets(p.rect, t.hit)));
  if (carrier.length !== 1 || line.ends || line.fade || (line.clip && !inside(line.rect, line.clip))) return false;
  if (clean((line.told ?? [line.text]).join(' ')) !== clean(words(key))) return false;
  return !page().items.slice(page().items.indexOf(line) + 1).some(i => i.alpha > 0 && meets(i.rect, line.rect)
    && (!i.clip || meets(i.clip, line.rect)) && (i.kind === 'text' ? i.color.alpha > 0 && !!i.text.trim()
      : !!(i.piece || i.art || i.fill?.alpha || i.stroke?.alpha)));
}

it('the earned second upright hand submits the tools lesson before crediting it on close', async () => {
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

  let pointerId = 0;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointerId++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId, pointerType: 'touch', isPrimary: true, button: down || up ? 0 : -1, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
    if (c.halted()) throw new Error('Halted on ' + type);
  }
  const advance = (n: number) => { for (let i = 0; i < n; i++) frame(); };
  const clock = () => [c.state()?.run.gateTick, c.state()?.clock.tick];
  const credit = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
  const actions = () => c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll' || i.type === 'skip');
  const tap = (id: string, p: Point) => {
    const [x, y] = p;
    const under = [...page().controls].reverse().find(t => !t.unseen && t.enabled
      && x >= t.hit.x && x < t.hit.x + t.hit.width && y >= t.hit.y && y < foot(t.hit));
    expect(under?.id).toBe(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  await game.draw();
  frame();
  tap('menu.title.ride', [197, 746]);
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const state = c.state()!, first = state.run.overlay, { safe } = c.layout();
  if (first?.kind !== 'hand' || c.ui().handMoment?.name !== 'rest') throw new Error('No live first hand');
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(), c.ui().lesson?.device,
    first.handNo, first.cards[0]?.item, state.xp.handQueue]).toEqual([true, 1, 'upright_phone', 100, 'touch', 1, 'knight_lance', []]);
  expect([ink(FIRST_CARD).length, ink(CARD_TOOLS).length, credit()]).toEqual([1, 0, [[], []]]);
  advance(12);
  const lance = clock();
  tap('card:0', [197, 335]);
  const choice = ticksOf(settingNumber('level_up_choice_s'));
  advance(choice + 1);
  const hud = clock();
  expect([c.screen().id, state.stats.cards, state.build.weapons[1]?.item]).toEqual(['hud', 1, 'knight_lance']);
  advance(2);
  const down = clock();
  send('pointerdown', [197, 682]);
  const circle: Point[] = [[257,700], [229,734], [179,742], [145,714], [137,664], [165,630], [215,622], [249,650]];
  const moves = [];
  for (let i = 0; i < 21; i++) {
    advance(i === 0 ? 1 : i === 1 ? 20 : 19);
    moves.push(clock());
    send('pointermove', circle[i % circle.length]!);
  }
  for (let i = 0; i < handLimit() && !state.run.overlay && !state.run.end; i++) frame();
  const second = c.state()!.run.overlay;
  console.log('ride', JSON.stringify({ seed: state.meta.seed, lance, hud, down, moves, entrance: clock(),
    hp: state.rider.hp, kills: state.stats.kills, second, actions: actions(), credit: credit() }));
  if (second?.kind !== 'hand' || c.ui().handMoment?.name !== 'entrance') throw new Error('No live return hand');
  expect([second.handNo, second.op, second.cards.map(k => k.item), state.xp.handQueue])
    .toEqual([2, 1, ['censer', 'iron_bulwark', 'longbow'], []]);
  const observed = () => ({ at: clock(), step: c.ui().handMoment?.step, visible: submitted(CARD_TOOLS, safe),
    printed: ink(CARD_TOOLS).length, plates: pieces('plate.lesson').length, credit: credit() });
  const entrance = [observed()];
  send('pointerup', circle[20 % circle.length]!);
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
    frame();
    if (c.ui().handMoment?.name === 'entrance') entrance.push(observed());
  }
  expect(c.ui().handMoment?.name).toBe('rest');
  const rest = [observed()];
  for (let i = 0; i < 12; i++) { frame(); rest.push(observed()); }
  const due = firstHandLesson(state, c.ui());
  expect(due?.keys).toEqual([CARD_TOOLS]);
  expect([second.op, state.stats.cards, actions().map(i => i.type), c.ui().handMode]).toEqual([1, 1, ['pick'], 'pick']);
  expect(credit()).toEqual([[FIRST_CARD], [FIRST_CARD]]);

  // Measure the two shipped layouts against the actual offers. Neither
  // measurement is sent to the renderer or the lesson receipt mechanism.
  const standard = layoutFile('level_up', 'hand_standard', 'upright_phone');
  const lesson = layoutFile('teach_captions', 'teach_second_hand', 'upright_phone');
  const plate = platesOf(lesson.elements)[0]!.plate.box!;
  const budget = (file: typeof lesson) => {
    const rows = handCards(file.elements).map(e => e.box!);
    const end = rows.at(-1)![1]! + rows.at(-1)![3]!;
    const copy = structuredClone(file);
    const fits = handFits(copy.elements, { screen: c.screen().id, state, ui: c.ui(), file: copy, carried: file });
    return { rows, gapToPlate: plate[1]! - end, bodies: fits.map(f => [f.card, f.share, f.holds(1, true)]) };
  };
  const controls = targets();
  const cards = controls.filter(t => t.id.startsWith('card:'));
  const tools = controls.filter(t => t.id.startsWith('run.card.tool_'));
  const toolTop = Math.min(...tools.map(t => t.drawn.y));
  const gap = toolTop - Math.max(...cards.map(t => foot(t.drawn)));
  const bottom = foot(safe) - Math.max(...tools.map(t => foot(t.drawn)));
  console.log('return hand', JSON.stringify({ safe, due, laid: handLessonLaid(state, c.ui(), c.screen(), c.layout().family, 100),
    entrance: [entrance[0], entrance.at(-1)], appeared: entrance.filter(f => f.visible).map(f => f.step), rest,
    plate, steeringTop: safe.y + safe.height * 0.6, standard: budget(standard), compact: budget(lesson), gap, bottom,
    controls: controls.map(t => [t.id, t.name, box(t.drawn), box(t.hit)]),
    paint: page().items.flatMap(i => i.alpha > 0 && (i.kind === 'text' || i.piece)
      ? [[i.kind === 'text' ? clean(i.text) : i.piece?.part, box(i.rect), i.kind === 'text' ? i.sizePx : i.alpha]] : []) }));
  expect([cards.length, tools.length]).toEqual([3, 4]);
  const b = cards.find(t => t.id === 'card:0')!.hit;
  const centre: Point = [b.x + b.width / 2, b.y + b.height / 2];
  send('pointerdown', centre);
  advance(ticksOf(settingNumber('level_up_long_press_s')) + 1);
  expect(c.ui().handDetail).toMatchObject({ card: 0 });
  send('pointerup', centre);
  frame();
  expect([c.ui().handDetail ?? null, state.stats.cards, actions().length]).toEqual([null, 1, 1]);
  const restored = observed();
  tap('card:0', centre);
  advance(choice);
  expect([state.stats.cards, credit()]).toEqual([1, [[FIRST_CARD], [FIRST_CARD]]]);
  frame();
  const closed = credit();
  console.log('close', JSON.stringify({ restored, at: clock(), closed, actions: actions(), cards: state.stats.cards }));
  expect([c.screen().id, state.stats.cards, actions().map(i => i.type)]).toEqual(['hud', 2, ['pick', 'pick']]);
  // A missing lesson is never evidence of credit. A future presenting
  // implementation must also persist what it actually showed on close.
  const shown = [...entrance, ...rest, restored].some(f => f.visible);
  const earned = shown ? pair : [FIRST_CARD];
  expect(closed).toEqual([earned, earned]);
  expect([...rest, restored].filter(f => !f.visible).map(f => f.at),
    'No unobscured Charges lesson on these settled submissions').toEqual([]);
});
