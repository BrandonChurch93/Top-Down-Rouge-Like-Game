// First-hand and parked checks miss duplicate New ink during the second stagger.
// Observe the submitted page, using the stage boundary of pc-first-labels-11835.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { createHash } from 'node:crypto';
import { loadedLayout } from '../../src/ui/layouts';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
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
const width = 960, height = 540, pct = 125;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;

function sample({ controls, items }: Composed, safe: Rect) {
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const lines = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = lines('run.card.badge_new');
  const badges = ink.filter(i => visible(i) && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
  const holds = (b: Rect, r: Rect) => cx(r) >= b.x && cx(r) < b.x + b.width && cy(r) >= b.y && cy(r) < b.y + b.height;
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => {
    const own = labels.filter(i => cx(i.rect) >= c.drawn.x && cx(i.rect) < c.drawn.x + c.drawn.width);
    const rim = own.filter(i => visible(i) && badges.some(b => holds(b.rect, i.rect)));
    return { id: c.id, name: c.name, box: c.drawn, labels: own.length, rim: rim.length,
      inner: own.filter(i => !rim.includes(i) && holds(c.drawn, i.rect)).length,
      pips: ink.filter(i => i.piece?.part === 'pips' && holds(c.drawn, i.rect)).length };
  });
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const plates = ink.filter(k => k.piece?.part === 'plate.lesson' && visible(k));
  const tips = pair.map(key => lines(key).filter(i => visible(i) && plates.some(k => inside(i.rect, k.rect))).length);
  return { faces, labels: labels.length, tips, plates: plates.length, slots: slots.map(i => i.rect) };
}

it('PC125 keyboard: one rim New per rising weapon on the earned hand after Blight Curse', async () => {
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
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');

    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice]).toEqual([48, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const shot = () => sample(sink.rendered!, layout.safe);
    const fixed = createHash('sha256'), rest = createHash('sha256');
    const faults: string[] = [], rows: unknown[] = [];
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, no === 1 ? first : second, no - 1, false, 1, pct, false, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };

    function audit(no: number, step: number) {
      const m = c.ui().handMoment!, page = sink.rendered!, p = shot();
      if (step < span) expect(m).toMatchObject({ name: 'entrance', step, steps: span });
      else expect(m.name).toBe('rest');
      const ids = no === 1 ? first : second;
      const ready = ids.filter((_, i) => step > [23, 28, 33][i]!);
      expect(p.faces.map(f => f.id)).toEqual(ready.map((_, i) => 'card:' + i));
      if (no === 2) expect(p.slots).toEqual(homes);
      expect(p.tips).toEqual(no === 2 ? [0, 0] : step < span ? [1, 0] : [1, 1]);
      expect([p.plates, seen().length, picks().length, c.state()!.stats.cards])
        .toEqual([p.tips[0]! + p.tips[1]!, no === 1 ? 0 : 2, no - 1, no - 1]);
      for (const [i, f] of p.faces.entries()) {
        if (no === 1) continue; // The opening lesson has its own fitted rest projection.
        const r = f.box;
        expect([f.name, f.pips, r.x, r.width, r.height])
          .toEqual(['card ' + ids[i], 5, 39 + i * 297.25, 287.25, 250.25]);
        const wait = settingNumber('level_up_cards_from_s') + i * settingNumber('level_up_card_gap_s');
        const from = ticksOf(wait), end = ticksOf(wait + settingNumber('level_up_card_rise_s'));
        const rise = Math.min(1, (step - from) / (end - from));
        expect(m.parts.cards[i]!.rise).toBeCloseTo(rise, 10);
        if (rise === 1) expect(r.y).toBe(162.25);
        else expect(r.y).toBeGreaterThan(162.25);
      }
      const ui = c.ui();
      fixed.update(JSON.stringify([no, step, page.controls, page.items.filter(i =>
        i.kind !== 'text' || clean(i.text) !== clean(words('run.card.badge_new')))]));
      if (step >= span) rest.update(JSON.stringify(page.items));
      rows.push([no, step, p.labels, p.faces.map(f => [f.rim, f.inner, f.box.y]), p.tips,
        ui.handFocus, ui.handChain, c.handSubmittedPair()]);
      if (p.labels !== ready.length || p.faces.some(f => f.rim !== 1 || f.inner !== 0 || f.labels !== 1))
        faults.push('H' + no + ':' + step + ' New=' + p.labels + '/' + ready.length);
    }

    const state = await reach(1);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    for (let step = 0; step <= span; step++) {
      if (step) frame();
      audit(1, step);
    }
    expect(c.handSubmittedPair()).toBe(true);
    const before = state.clock.tick, charges = structuredClone(state.charges);
    key('Digit2');
    for (let i = 1; i <= 3; i++) { frame(); audit(1, span + i); }
    const gate = state.run.gateTick;
    key('Digit2', 'keyup');
    for (let step = 0; step < choice; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 1, by: 'pick', step, steps: choice });
      expect([shot().tips, picks(), state.stats.cards, state.clock.tick]).toEqual([[0, 0], [], 0, before]);
    }
    frame();
    const grant = () => state.build.weapons.map(w => [w.item, w.rank]);
    expect([c.screen().id, state.clock.tick, state.stats.cards, state.charges, grant(), state.build.relics,
      picks(), seen().slice().sort()]).toEqual(['hud', before + 1, 1, charges, [['greatsword', 1], ['blight_curse', 1]],
      [], [{ type: 'pick', position: 1, tick: gate }], pair.slice().sort()]);
    const secondState = await reach(2);
    for (let step = 0; step < span + 4; step++) {
      if (step) frame();
      audit(2, step);
    }
    expect(secondState.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['blight_curse', 1]]);
    console.log('PC13242', JSON.stringify({ before, gate, tick: secondState.clock.tick, picks: picks(), grant: grant(),
      seen: seen(), fixed: fixed.digest('hex'), rest: rest.digest('hex'), rows, faults }));
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
