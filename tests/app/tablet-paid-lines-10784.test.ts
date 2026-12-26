// 037 rule 4 / 038 rules 2–5. The paid continuity test checks the rim
// and hit geometry but does not enforce the wide card's two-line limit.
// Follow the same application clock and real pointer listeners; stand in
// only for external presentation, storage and device services.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { lineMeasure } from '../../src/ui/own-words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import { COMMITTED, COMMITTED_FAULTS, frameIn } from '../../src/ui/kit-register';
import rules from '../../src/data/ui/rules.json';
import { handLimit, SEED } from './helpers';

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

const reroll = 'run.card.tool_reroll';
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

function targets(page: Composed) {
  return page.controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')))
    .map(({ id, hit, drawn }) => ({ id, hit, drawn }));
}

function descriptions(page: Composed, items: readonly (string | null)[]) {
  const measure = lineMeasure('ink_text')!;
  const visible = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [i] : []);
  for (const key of [FIRST_CARD, CARD_TOOLS]) {
    expect(visible.filter(i => clean(i.text) === clean(words(key)))).toHaveLength(1);
  }
  return items.map((item, index) => {
    const card = targets(page).find(t => t.id === 'card:' + index)!.drawn;
    expect(card.width).toBe([324, 324, 310][index]);
    const frames = page.items.flatMap(i => i.kind === 'rect' && i.piece?.part.startsWith('card.frame.')
      && i.alpha > 0 && i.rect.x === card.x && i.rect.width === card.width ? [i.piece] : []);
    expect(frames).toHaveLength(1);
    const frame = frames[0]!;
    const band = frameIn(COMMITTED, frame.part, frame.slice_pt)!.band;
    const pad = rules.label_inset_pt * rules.shapes.ipad.scale;
    const normal = Math.ceil(band + pad);
    // LR321(3) as amended by LR481: keep the painted band plus a
    // quarter pad. Only the long description needs the spare air.
    const floor = Math.ceil(Math.max(pad, band + pad / 4));
    expect([normal, floor]).toEqual([16, 10]);
    const body = words('card.weapon.' + item + '.desc');
    const matching = visible.filter(i => clean(i.text) === clean(body));
    expect(matching).toHaveLength(1);
    const text = matching[0]!, box = text.rect;
    const lines = text.told ?? [text.text];
    expect(clean(lines.join(' '))).toBe(clean(body));
    expect([text.weight, text.sizePx, text.fit ?? 1]).toEqual([700, 22.5, 1]);
    expect(text.clip || text.fade || text.ends).toBeFalsy();
    const left = box.x - card.x, right = card.x + card.width - box.x - box.width;
    expect(left).toBeCloseTo(right);
    expect(text.align).toBe('center');
    expect(Math.min(left, right)).toBeGreaterThanOrEqual(floor);
    if (index !== 0) expect([left, right]).toEqual([normal, normal]);
    expect(box.y).toBeGreaterThanOrEqual(card.y);
    expect(box.y + box.height).toBeLessThanOrEqual(card.y + card.height);
    const widths = lines.map(line => measure(line, text.sizePx));
    expect(Math.max(...widths)).toBeLessThanOrEqual(box.width);
    if (index === 0 && lines.length === 2) {
      const tokens = clean(body).split(' ');
      const best = Math.min(...tokens.slice(1).map((_, i) => Math.max(
        measure(tokens.slice(0, i + 1).join(' '), text.sizePx),
        measure(tokens.slice(i + 1).join(' '), text.sizePx))));
      expect(best).toBeGreaterThan(card.width - 2 * normal);
      expect(Math.max(...widths)).toBeCloseTo(best);
      expect([left, right]).toEqual([floor, floor]);
    }
    return { item, lines, widths, card: card.width, room: box.width, left, right, size: text.sizePx };
  });
}

it('keeps each earned tablet replacement description whole on at most two wide-card lines', async () => {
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
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock', window: { width: 1024, height: 768, deviceScale: 1, touch: true } }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string, enabled: boolean) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || matches[0]!.enabled !== enabled) throw new Error('Wrong live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string, enabled = true) {
    if (id) {
      const b = find(id, enabled).hit;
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
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, false, 'on', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const m = c.ui().handMoment;
      if (m?.name === 'entrance' && m.step === 45) break;
      if (m?.name === 'rest') throw new Error('Skipped the locked press');
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    const initial = structuredClone({ hand, charges: state.charges, build: state.build, seen: c.ui().lessonsSeen });
    const still = () => {
      expect(state.run.overlay).toBe(hand);
      expect({ hand, charges: state.charges, build: state.build, seen: c.ui().lessonsSeen }).toEqual(initial);
      expect(actions()).toEqual([]);
    };
    const reach = (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) frame();
      expect([state.clock.tick, state.run.gateTick]).toEqual([621, gate]);
    };
    expect([c.ui().handMoment?.step, hand.op, hand.inputFrom, state.charges.reroll]).toEqual([45, 1, 641, 1]);
    reach(649);
    still();
    const first = structuredClone(targets(sink.rendered!));
    expect(first).toHaveLength(7);
    expect(c.handSubmittedPair()).toBe(true);
    send(3, reroll);
    frame();
    still();
    expect(state.run.gateTick).toBe(650);
    send(3);
    frame();
    const paid = () => {
      expect(c.ui().handFocus ?? null).toBeNull();
      expect(actions()).toEqual([{ type: 'reroll', tick: 650 }]);
      expect(state.charges).toEqual({ ...initial.charges, reroll: 0 });
      expect(state.build).toEqual(initial.build);
      expect(c.ui().lessonsSeen).toEqual(initial.seen);
      expect([hand.handNo, hand.op, hand.inputFrom, state.xp.handsShown]).toEqual([1, 2, 671, 1]);
      expect(state.run.overlay).toBe(hand);
    };
    paid();
    const items = hand.cards.map(v => v.item);
    expect(items).not.toEqual(initial.hand.cards.map(v => v.item));
    expect(hand.cards.every(v => v.isNew && v.rank === 1 && !v.held)).toBe(true);
    expect(items).toEqual(['iron_bulwark', 'longbow', 'spiked_flail']);
    const evidence = [672, 683].map(gate => {
      reach(gate);
      paid();
      expect(c.ui().handMoment?.name).toBe('rest');
      expect(c.handSubmittedPair()).toBe(true);
      const page = sink.rendered!;
      expect(targets(page)).toEqual(first);
      return { gate, faces: descriptions(page, items) };
    });
    expect(evidence[1]!.faces).toEqual(evidence[0]!.faces);
    const overflow = evidence.flatMap(({ gate, faces }) =>
      faces.filter(f => f.lines.length > 2).map(f => ({ gate, ...f })));
    expect(overflow, JSON.stringify(evidence)).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
