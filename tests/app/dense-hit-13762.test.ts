// LR493 and 037: a first click belongs to the submitted page, not to a
// different hand laid out synchronously once the input device changes.
// Same stage boundary as pc-dense-hand-13707; the canvas must also be 2x
// for real mouse coordinates, as the renderer would size it on resize.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';

import { type Rect } from '../../src/ui/window-rule';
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


const width = 960, height = 540, dpr = 2;
const deals = [['knight_lance', 'blight_curse', 'relic_trolls_heart'], ['thunder_bell', 'iron_bulwark', 'longbow']];
const tool = 'run.card.tool_';
type Point = [number, number];
const middle = (b: Rect): Point => [b.x + b.width / 2, b.y + b.height / 2];
const has = (b: Rect, [x, y]: Point) => x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height;
const flat = (b: Rect) => [b.x, b.y, b.width, b.height];
function targets() {
  return sink.rendered!.controls.filter(k => k.enabled && !k.unseen)
    .map(k => ({ id: k.id, name: k.name, hit: { ...k.hit }, drawn: { ...k.drawn } }));
}
type Row = ReturnType<typeof targets>;
type Probe = { label: string; where: (shown: Row) => Point };
const owner = (row: Row, at: Point) => row.filter(k => has(k.hit, at)).map(k => k.id);
const summary = (row: Row) => row.map(k => [k.id, k.name, flat(k.drawn), flat(k.hit)]);

async function ride(pct: number, probe: Probe) {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 2,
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
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  try {
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');

    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice]).toEqual([48, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width * 2, heightPx: height * 2, scale: 0.5, pxPerUnit: 1 });
    expect([canvas.width, canvas.height]).toEqual([layout.widthPx, layout.heightPx]);
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.ui().lesson?.device])
          .toEqual([no, 1, deals[no - 1], no - 1, false, dpr, pct, 'keys']);
        for (let i = 0; i < span; ++i) frame();
        expect(c.ui().handMoment?.name).toBe('rest');
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };
    await reach(1);
    key('Digit2');
    frame();
    key('Digit2', 'keyup');
    for (let i = 0; i <= choice; i++) frame();
    expect(c.screen().id).toBe('hud');
    const state = await reach(2);
    const actions = () => c.replay()!.inputs.filter(i => ['pick', 'reroll', 'banish', 'hold', 'skip'].includes(i.type));
    expect(actions()).toEqual([{ type: 'pick', position: 1, tick: expect.any(Number) }]);
    const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
    const before = gear(), balance = { ...state.charges };
    expect(before).toEqual([['greatsword', 1], ['blight_curse', 1]]);
    const shown = targets(), page = sink.rendered!;
    const cards = shown.filter(k => k.id.startsWith('card:'));
    expect(cards.map(k => k.name)).toEqual(deals[1].map(i => 'card ' + i));
    expect(shown.filter(k => k.id.startsWith(tool))).toHaveLength(4);
    for (const [i, card] of cards.entries()) {
      expect(page.items.some(k => k.kind !== 'text' && k.alpha > 0
        && k.art?.address === itemAddress(deals[1][i]) && has(card.drawn, middle(k.rect)))).toBe(true);
    }
    const priorLessons = (c.ui().lessonsSeen ?? []).filter(k => k === FIRST_CARD || k === CARD_TOOLS);
    const at = probe.where(shown);
    const [clientX, clientY] = at.map(n => n / dpr);
    const hits = owner(shown, at);
    expect(hits.length).toBeLessThanOrEqual(1);
    const target = hits[0] ?? null;
    const sample = () => {
      const h = state.run.overlay, m = c.ui().handMoment;
      return { g: state.run.gateTick, t: state.clock.tick, moment: m?.name, step: m?.step, mode: c.ui().handMode,
        focus: c.ui().handFocus, op: h?.kind === 'hand' ? h.op : null, actions: actions().slice(1),
        cards: state.stats.cards, charges: { ...state.charges }, gear: gear(), screen: c.screen().id };
    };
    const press = (down: boolean) => {
      const e = Object.assign(new Event(down ? 'pointerdown' : 'pointerup', { cancelable: true }), {
        pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX, clientY, movementX: 0, movementY: 0,
        button: 0, buttons: Number(down), altKey: false, ctrlKey: false, shiftKey: false, metaKey: false,
      });
      Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
      (down ? canvas : win).dispatchEvent(e);
      return e.defaultPrevented;
    };
    const prior = sample();
    const down = press(true), landing = sample();
    frame();
    const held = sample(), after = targets();
    const up = press(false);
    frame();
    const lifted = sample();
    const phases: unknown[] = [];
    for (let i = 0; i < span + choice; i++) {
      const m = c.ui().handMoment;
      if (m?.name !== 'choice' && m?.name !== 'swap') break;
      if (m.name === 'choice' && (m.step === 0 || m.step === choice - 1)) {
        const art = sink.rendered!.items.flatMap(k => k.kind !== 'text' && k.alpha > 0 && k.art
          ? [[k.art.address, flat(k.rect), k.alpha]] : []);
        phases.push({ step: m.step, by: m.by, chosen: m.chosen, art });
      }
      frame();
    }
    const final = sample(), label = pct + ' ' + probe.label;
    const hud = final.screen === 'hud' ? sink.rendered!.items.flatMap(k =>
      k.kind !== 'text' && k.alpha > 0 && k.art ? [[k.art.address, flat(k.rect)]] : []) : [];
    console.log('DENSE', JSON.stringify({ label, at, clientX, clientY, target,
      drawn: shown.filter(k => has(k.drawn, at)).map(k => k.id), prior, down, landing, held,
      pressedHits: owner(after, at), up, lifted, final, phases, hud }));
    if (probe.label === 'background') console.log('ROWS', JSON.stringify({ pct, shown: summary(shown),
      after: summary(after), lessons: priorLessons, tools: page.items.flatMap(k => k.kind !== 'text'
        && k.alpha > 0 && (k.piece?.part?.startsWith('button.round.') || k.piece?.part === 'plate.lesson')
        ? [[k.piece?.part, flat(k.rect)]] : []) }));
    const position = cards.findIndex(k => k.id === target);
    const expected = position >= 0 ? [{ type: 'pick', position, tick: held.g }]
      : target === tool + 'reroll' || target === tool + 'skip'
        ? [{ type: target.slice(tool.length), tick: prior.g }] : [];
    const mode = target === tool + 'hold' ? 'hold' : target === tool + 'banish' ? 'banish' : 'pick';
    const charges = target === tool + 'reroll' ? { ...balance, reroll: balance.reroll - 1 } : balance;
    // Wrong owner and a swallowed click are distinct. Record both, never
    // infer a spend from a different held layout or the preventDefault flag.
    expect.soft(final.actions, label + ' ledger').toEqual(expected);
    expect.soft(final.charges, label + ' charges').toEqual(charges);
    expect.soft(final.mode, label + ' tool selection').toBe(mode);
    expect.soft(final.gear, label + ' award').toEqual(position < 0 ? before : [...before, [deals[1][position], 1]]);
    if (position >= 0) {
      expect.soft(held.actions, label + ' release only').toEqual([]);
      expect.soft([final.screen, final.cards], label + ' HUD').toEqual(['hud', 2]);
    }
    if (target === tool + 'reroll') expect.soft(final.op, label + ' replaced once').toBe(2);
    return { shown, after };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

for (const pct of [125, 150]) {
  it('PC ' + pct + '% at DPR2: H2 first mouse click must match the submitted keyboard hand', async () => {
    // Establish where the mouse lays its controls with a separate bare
    // landing. Each probe then earns the same two hands from a fresh save.
    const { shown, after } = await ride(pct, { label: 'background', where: () => [4, 4] });
    const points = new Map<string, Probe>();
    function add(label: string, at: Point) {
      const integral = at.map(n => dpr * Math.round(n / dpr)) as Point;
      if (!points.has(String(integral))) points.set(String(integral), { label, where: row => {
        expect(summary(row)).toEqual(summary(shown));
        return integral;
      } });
    }
    for (const c of shown) {
      if (!c.id.startsWith('card:') && !c.id.startsWith(tool)) continue;
      const [x, y] = middle(c.drawn);
      add(c.id + ' center', [x, y]);
      const moved = after.find(k => k.id === c.id);
      if (moved) add(c.id + ' mouse center', middle(moved.drawn));
      if (c.id === 'card:0' || c.id === tool + 'reroll' || c.id === tool + 'hold') {
        for (const d of [-dpr, dpr]) {
          const side = d < 0 ? ' outside' : ' inside';
          add(c.id + ' top' + side, [x, c.hit.y + d]);
          add(c.id + ' bottom' + side, [x, c.hit.y + c.hit.height - d]);
          if (c.id.startsWith(tool)) add(c.id + ' right' + side, [c.hit.x + c.hit.width - d, y]);
        }
      }
    }
    for (const probe of points.values()) await ride(pct, probe);
  }, RIDES_REAL_LOOP_MS);
}
