// 037 rules 4, 6 and 12: first earned hand. Observe the actual submitted
// page, not the hit refresh or the scheduled flight share. Same external
// stage and clock boundary as tablet-paid-first-11637 and pc-first-pick-11694.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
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

const pair = [FIRST_CARD, CARD_TOOLS], lance = 'knight_lance';
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: Rect, b: Rect) => xywh(a).every((v, i) => v === xywh(b)[i]);
const launchError = (a: Rect, b: Rect) => Math.max(...xywh(a).map((v, i) => Math.abs(v - xywh(b)[i]!)));
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const distance = (a: Rect, b: Rect) => Math.hypot(cx(a) - cx(b), cy(a) - cy(b));

const deal = [lance, 'blight_curse', 'relic_trolls_heart'];
const width = 992, height = 558;
function picture({ controls, items }: Composed, safe: Rect, homes: Rect[]) {
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const lines = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  // Count each visible text item once, not each spelling key or the
  // snapshots also referenced by control.over. Include partially clipped
  // duplicates in the count; require the one true tag to be fully clear.
  const exposed = ({ rect: r, clip: k = safe }: { rect: Rect; clip?: Rect }) =>
    Math.max(r.x, safe.x, k.x) < Math.min(r.x + r.width, safe.x + safe.width, k.x + k.width)
    && Math.max(r.y, safe.y, k.y) < Math.min(r.y + r.height, safe.y + safe.height, k.y + k.height);
  const labels = [...new Set(lines('run.card.badge_new').filter(exposed))];
  const badges = ink.filter(i => visible(i) && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
  const holds = (b: Rect, r: Rect) => cx(r) >= b.x && cx(r) < b.x + b.width && cy(r) >= b.y && cy(r) < b.y + b.height;
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(c => {
    const own = labels.filter(i => cx(i.rect) >= c.drawn.x && cx(i.rect) < c.drawn.x + c.drawn.width);
    // The frame alone grows. compose's over list drops items when
    // they stop crossing the edge. Join against the submitted badge
    // background instead, including while the other two cards fall.
    const tags = own.filter(t => visible(t) && badges.some(b => holds(b.rect, t.rect)));
    const rank = own.filter(t => !tags.includes(t) && holds(c.drawn, t.rect));
    return { id: c.id, name: c.name, box: c.drawn, labels: own.length, rim: tags.length, inner: rank.length,
      words: own.map(t => ({ box: t.rect, alpha: t.alpha * t.color.alpha,
        badge: badges.filter(b => holds(b.rect, t.rect)).map(b => b.rect) })),
      pips: ink.filter(k => k.piece?.part === 'pips' && inside(k.rect, c.drawn)).length };
  });
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const pinned = homes.filter(h => slots.some(i => i.alpha === 1 && visible(i) && same(h, i.rect)));
  const plates = ink.filter(k => k.piece?.part === 'plate.lesson' && visible(k));
  const tips = pair.map(key => lines(key).filter(i => visible(i) && plates.some(k => inside(i.rect, k.rect))).length);
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, alpha: i.alpha, clear: i.alpha === 1 && visible(i) }));
  return structuredClone({ faces, labels: labels.length, tips, plates: plates.length,
    slots: slots.map(k => k.rect), pinned: pinned.length, sword: art('greatsword'), art: art(lance) });
}

for (const pct of [100, 125, 150]) it('earned Digit1 at 992x558 PC' + pct + ': one New and one Lance to W2', async () => {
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
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const h = c.state()?.run.overlay;
      if (h?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= h.inputFrom) break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height });
    expect([c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
      c.ui().lesson?.device, hand.handNo, hand.level, hand.op, state.xp.handQueue.length, state.stats.cards,
      hand.cards.map(k => k.item), c.ui().handMoment?.name])
      .toEqual([false, 1, pct, false, 'keys', 1, 2, 1, 0, 0, deal, 'rest']);
    expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
    const wave = loadedLayout('hud', 'hud_wave', 'computer', pct)!;
    const homes = wave.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
      const [x, y, width, height] = e.box! as [number, number, number, number];
      return pinnedRect(layout, { x, y, width, height }, 'top_left');
    });
    expect(homes).toHaveLength(12);
    const target = homes[1]!;
    const credit = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const page = () => ({ ...picture(sink.rendered!, layout.safe, homes),
      submittedPair: c.handSubmittedPair(), seen: credit() });
    const start = c.replay()!.inputs.length, inputs = () => c.replay()!.inputs.slice(start);
    const count = () => [state.clock.tick, state.stats.cards, state.charges, state.build.weapons, state.build.relics];
    const before = structuredClone(count()), faults = new Map<string, number[]>();
    function check(step: number, ok: boolean, reason: string) {
      if (!ok) faults.set(reason, [...(faults.get(reason) ?? []), step]);
    }
    type Shot = ReturnType<typeof page>;
    function rack(step: number, p: Shot) {
      check(step, p.slots.length === 12 && p.pinned === 12 && p.sword.some(a => a.clear && inside(a.box, homes[0]!)),
        'twelve pinned slots and starter');
    }
    function audit(step: number, p: Shot, visible: string[]) {
      rack(step, p);
      check(step, p.faces.length === visible.length && visible.every(id => p.faces.some(f => f.id === id)),
        'visible offers');
      check(step, p.labels === visible.length && p.faces.every(f => f.labels === 1), 'one New per visible offer');
      check(step, p.faces.every(f => f.rim === 1 && f.inner === 0), 'rim New without inner duplicate');
      // PC150's lesson capacity is a separate question. Record its
      // submitted plates, receipts and resulting credits without guessing.
      if (pct !== 150 && step < 0) {
        check(step, p.plates === 2 && p.tips.every(n => n === 1) && p.submittedPair && !p.seen.length,
          'both fresh lessons on submitted plates before release');
      }
    }
    const ids = deal.map((_, i) => 'card:' + i);
    const rest = page();
    audit(-2, rest, ids);
    key('Digit1');
    frame();
    const held = page();
    audit(-1, held, ids);
    expect([count(), inputs(), c.ui().handMoment?.name]).toEqual([before, [], 'rest']);
    expect(held.art).toHaveLength(1);
    const origin = held.art[0]!.box;
    expect(held.art[0]!.clear && inside(origin, held.faces.find(f => f.id === ids[0])!.box)).toBe(true);
    const gate = state.run.gateTick, prior = credit();
    const span = ticksOf(settingNumber('level_up_choice_s'));
    const wait = settingNumber('level_up_choice_fly_from_s'), fly = ticksOf(wait);
    const land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect([fly, fall, land, span]).toEqual([8, 9, 23, 24]);
    const shots: Shot[] = [];
    let previous = Infinity;
    key('Digit1', 'keyup');
    for (let step = 0; step < span; step++) {
      frame();
      const m = c.ui().handMoment!, p = page();
      shots.push(p);
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step, steps: span });
      expect([m.before?.map(k => k.item), state.run.gateTick, count(), inputs()]).toEqual([deal, gate, before, []]);
      audit(step, p, step < fall ? ids : ids.slice(0, 1));
      // The original is allowed to fade on the card. Count a separate
      // full-opacity, unclipped copy, including the last pre-combat frame.
      const source = Number(m.parts.cards[0]!.light > 0);
      check(step, p.art.length === source + Number(step >= fly), 'one extra Lance through landing');
      if (step < fly) continue;
      const cue = p.art[source], d = cue && distance(cue.box, target);
      check(step, !!cue?.clear, 'visible flight glyph');
      // Parent and child offsets cancel to numerical precision, not
      // always bit for bit. No such allowance for the final pinned box.
      if (step === fly) check(step, !!cue && launchError(cue.box, origin) <= 1e-9, 'launch');
      if (step > fly && step < land) {
        check(step, !!cue?.clear && distance(cue.box, origin) > 0 && distance(cue.box, target) > 0,
          'departed face and moving before settlement');
      }
      if (step < land) {
        check(step, d !== undefined && d < previous, 'continuous approach to W2');
        if (d !== undefined) previous = d;
      }
      if (step === land - 1) check(step, !!cue?.clear && d !== undefined && d < target.width / 2, 'near W2');
      if (step >= land) check(step, !!cue?.clear && inside(cue.box, target), 'settled in W2');
    }
    frame();
    const hud = page(), grant = state.build.weapons.map(w => [w.item, w.rank]);
    rack(span, hud);
    const settled = shots[land]!.art[1], equipped = hud.art[0];
    check(land, !!settled?.clear && !!equipped?.clear && same(settled.box, equipped.box), 'exact box of next HUD');
    if (pct !== 150) check(span, !prior.length && hud.seen.length === 2 && pair.every(k => hud.seen.includes(k)),
      'first pair credited on return');
    console.log('lessons', JSON.stringify({ pct, pair, rest: rest.tips, held: held.tips, prior,
      submitted: [rest.submittedPair, held.submittedPair], after: hud.seen }));
    console.log(JSON.stringify({ pct, deal, gate, target, fly, land, prior, credit: credit(), inputs: inputs(), grant,
      faults: Object.fromEntries(faults), rest, held, shots, hud }));
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, inputs(), state.clock.tick, state.run.gateTick,
      state.stats.cards, state.charges, grant, state.build.relics])
      .toEqual(['hud', null, null, [{ type: 'pick', position: 0, tick: gate }], Number(before[0]) + 1,
        gate + 1, 1, before[2], [['greatsword', 1], [lance, 1]], []]);
    expect(hud.slots).toEqual(homes);
    expect(hud.art).toHaveLength(1);
    expect(equipped!.clear && inside(equipped!.box, target)).toBe(true);
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
