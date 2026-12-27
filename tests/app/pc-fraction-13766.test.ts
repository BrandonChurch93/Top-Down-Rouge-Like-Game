// Compare real keyboard picks in backing pixels, not CSS points. Only the
// rendering boundary is a sink, as in pc-dense-hand-13707. Observe actual
// submissions, including frames with a correct simulation but missing art.
import '../ui/fit/limit-loop';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { nameOf, words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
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

const pair = [FIRST_CARD, CARD_TOOLS];
const pct = 125;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const gold = parsePaint(styles.focus_ring.gold)!;
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);

function sample({ controls, items }: Composed, safe: Rect) {
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const lines = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = lines('run.card.badge_new');
  const badges = ink.filter(i => visible(i) && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
  const holds = (b: Rect, r: Rect) => cx(r) >= b.x && cx(r) < b.x + b.width && cy(r) >= b.y && cy(r) < b.y + b.height;
  const offer = controls.filter(c => !c.unseen && c.id.startsWith('card:'));
  const owner = (r: Rect) => offer.find(c => cx(r) >= c.drawn.x && cx(r) < c.drawn.x + c.drawn.width
    && (holds(c.drawn, r) || badges.some(b => holds(b.rect, r) && Math.abs(cy(b.rect) - c.drawn.y) <= b.rect.height)));
  const faces = offer.map(c => {
    const own = labels.filter(i => owner(i.rect) === c);
    const rim = own.filter(i => visible(i) && badges.some(b => holds(b.rect, i.rect)));
    const pips = ink.filter(i => i.piece?.part === 'pips' && holds(c.drawn, i.rect));
    return { name: c.name, box: c.drawn, rim: rim.length, inner: own.length - rim.length,
      pips: pips.length };
  });
  // A named detail strip is not another rank printed on a card.
  const outside = labels.filter(i => !owner(i.rect));
  const detail = outside.filter(i => visible(i) && ink.some(b => b.kind === 'rect' && b.fill && !b.piece
    && b.rect.width > safe.width / 2 && faces.length && faces.every(f => b.rect.y >= f.box.y + f.box.height)
    && inside(i.rect, b.rect) && items.some(k => k.kind === 'text' && k.alpha * k.color.alpha > 0
      && inside(k.rect, b.rect) && faces.some(f => clean(k.text) === clean(nameOf(f.name.slice(5)))))));
  const frames = ink.filter(i => i.piece?.part.startsWith('card.frame.') && i.rect.width > 0 && i.rect.height > 0)
    .map(i => ({ box: i.rect, alpha: i.alpha }));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha }));
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && visible(i) && slots.some(s => matches(i.rect, s.rect))).map(i => i.rect);
  return { faces, frames, total: labels.length, detail: detail.length, stray: outside.length - detail.length,
    slots: slots.map(i => i.rect), lit: slots.every(i => visible(i) && i.alpha === 1), filled, rings,
    tips: pair.map(k => lines(k).filter(visible).length), art };
}

it.each([
  { width: 1280, height: 720, dpr: 1.5, calm: false },
  { width: 1280, height: 720, dpr: 1, calm: false },
  { width: 960, height: 540, dpr: 2, calm: false },
  { width: 960, height: 540, dpr: 1, calm: false },
  { width: 1280, height: 720, dpr: 1.5, calm: true },
  { width: 1280, height: 720, dpr: 1, calm: true },
])('PC125 keyboard $width x $height @$dpr calm=$calm: one New per offer and two delivered picks',
async ({ width, height, dpr, calm }) => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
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
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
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
    const rise = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const shot = () => sample(sink.rendered!, layout.safe);
    const reach = async (no: number) => {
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
        return { state, hand, before: sample(page, layout.safe) };
      }
      throw Error('Missing earned hand ' + no);
    };

    // Defer presentation failures so an absent first flyer cannot hide the second award.
    const faults: Record<string, string[]> = {};
    const check = (stage: string, ok: boolean, why: string) => {
      if (!ok) (faults[why] ??= []).push(stage);
    };
    for (const [no, deal, pick] of [[1, first, 1], [2, second, 0]] as const) {
      const { state, hand, before } = await reach(no);
      const id = deal[pick], code = 'Digit' + (pick + 1);
      const ranks = hand.cards.map(k => [k.item, k.rank, k.isNew, k.held]);
      expect(ranks).toEqual(deal.map(item => [item, 1, true, false]));
      const prior = picks(), start = gear(), tick = state.clock.tick;
      expect([before.slots.length, before.lit, before.filled[no], before.art(id).length,
        start.length, prior.length]).toEqual([12, true, 0, 0, no, no - 1]);
      const occupied = (p: ReturnType<typeof shot>) => start.map(([item]) => p.art(String(item)));
      const trace: unknown[] = [];
      const audit = (stage: string) => {
        const at = no + ':' + stage, p = shot(), m = c.ui().handMoment!;
        // At the start of a rise, light can be positive before any face is
        // submitted. Observe the frame AND its own picture, never a badge.
        const rising = m.name === 'entrance';
        const printed = rising ? deal.map(item => p.art(item).map(a => a.box)) : [];
        const active = rising
          ? deal.filter((_, i) => printed[i].some(box => p.frames.some(f => inside(box, f.box))))
          : m.name === 'rest' ? deal : deal.filter((_, i) => m.parts.cards[i].light > 0);
        if (rising) {
          check(at, p.frames.length === active.length && printed.flat().length === active.length
            && p.frames.every(f => printed.flat().filter(box => inside(box, f.box)).length === 1),
            'one picture per rising frame');
          check(at, p.total === active.length, 'no New before its frame or beyond it');
        }
        check(at, same(p.faces.map(f => f.name), active.map(k => 'card ' + k)), 'visible offers');
        check(at, !p.stray && p.detail <= 1 && p.total - p.detail === active.length
          && p.faces.every(f => f.rim === 1 && f.inner === 0), 'one New per face');
        check(at, p.lit && same(p.slots, before.slots) && same(p.filled, before.filled)
          && same(occupied(p), occupied(before)), 'stationary rack and empty destination');
        check(at, same([state.clock.tick, state.stats.cards, gear(), picks()], [tick, no - 1, start, prior]),
          'no early grant');
        trace.push({ stage, g: state.run.gateTick, t: state.clock.tick, active, printed, frames: p.frames, faces: p.faces, news: p.total,
          detail: p.detail, stray: p.stray, tips: p.tips, seen: seen(), share: m.parts.flight, slotLit: m.parts.slotLit,
          art: p.art(id), rings: p.rings, filled: p.filled, slots: p.slots, occupied: occupied(p) });
        return p;
      };
      for (let i = 0; i < rise; i++) {
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: rise });
        audit('E' + i);
        frame();
      }
      expect(c.ui().handMoment?.name).toBe('rest');
      audit('rest');
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
      key(code);
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      const held = audit('held');
      expect(held.art(id)).toHaveLength(1);
      const origin = held.art(id)[0].box;
      expect(inside(origin, held.faces[pick].box)).toBe(true);
      const gate = state.run.gateTick;
      key(code, 'keyup');
      const path: { step: number; box: Rect }[] = [];
      for (let step = 0; step < choice; step++) {
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step, steps: choice, by: 'pick', chosen: pick });
        expect(m.before?.map(k => k.item)).toEqual(deal);
        const at = no + ':C' + step, p = audit('C' + step), pictures = p.art(id);
        const source = Number(m.parts.cards[pick].light > 0);
        const flying = !calm && step >= fly && step <= land;
        check(at, pictures.length === source + Number(flying), 'submitted artwork count');
        if (calm) {
          check(at, m.parts.flight === null && m.parts.slotLit && p.rings.length === 1 && matches(p.rings[0], before.slots[no])
            && pictures.every(a => matches(a.box, origin)), 'stationary fade and receiving ring');
        } else if (flying) {
          const cue = pictures[source];
          check(at, !!cue?.clear && cue.alpha === 1, 'opaque unclipped flyer');
          if (cue) path.push({ step, box: cue.box });
        }
      }
      frame();
      const hud = shot(), seated = hud.art(id);
      expect([c.screen().id, state.run.overlay, state.stats.cards, gear(), state.build.relics, picks()])
        .toEqual(['hud', null, no, [...start, [id, 1]], [], [...prior, { type: 'pick', position: pick, tick: gate }]]);
      expect([hud.slots, hud.filled[no], seated.length, hud.rings]).toEqual([before.slots, 1, 1, []]);
      const end = seated[0].box;
      expect(seated[0].clear && seated[0].alpha === 1 && inside(end, hud.slots[no])).toBe(true);
      check(no + ':hud', hud.lit && !hud.total && same(occupied(hud), occupied(before)), 'clean first HUD');
      if (!calm) {
        // Measure in the projection actually used, from held art to first HUD.
        let last = Infinity;
        for (const { step, box } of path) {
          const d = Math.hypot(cx(box) - cx(end), cy(box) - cy(end));
          check(no + ':C' + step, d < last && (step !== fly || matches(box, origin))
            && (step !== land || matches(box, end)), 'continuous approach and exact endpoints');
          last = d;
        }
        check(no + ':hud', path.length === land - fly + 1, 'complete flight');
      }
      console.log('PC13766', JSON.stringify({ width, height, dpr, calm, no, layout, ranks, tick, gate, origin,
        previous: before.slots, trace, path, hud: hud.slots, hudNews: hud.total, filled: hud.filled, end,
        gear: gear(), picks: picks(), seen: seen(), faults }));
    }
    expect(faults).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
