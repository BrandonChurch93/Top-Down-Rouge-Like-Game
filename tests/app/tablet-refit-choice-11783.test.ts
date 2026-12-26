// 037:6,8,12. The existing handoff check sees the last cue, not which
// labels remain on the moving faces or the whole path at higher density.
// Same external stage and clock as tablet-pick-handoff-11721.
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { PANE } from '../../src/ui/binders/hand-detail';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

const sink = vi.hoisted(() => ({ renders: 0, inspect: null as ((page: Composed) => void) | null, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize() {}, render() { sink.renders++; sink.rendered = sink.shown;
      if (sink.shown) sink.inspect?.(sink.shown); }, destroy() {} },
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
const pair = [FIRST_CARD, CARD_TOOLS];
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const flat = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const near = (a: number[], b: number[]) => a.length === b.length && a.every((v, i) => Math.abs(v - b[i]!) < 1e-5);

function snapshot({ items, controls }: Composed, safe: Rect, dpr: number) {
  const clear = (i: Composed['items'][number]) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const slots = pieces('slot.hud');
  const icons = (name: string) => items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(name) && i.alpha > 0
    ? [{ box: flat(i.rect), bright: i.alpha === 1 && !i.art.darken && i.art.fit === 'contain' && clear(i) }] : []);
  const wordsOf = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = wordsOf('run.card.badge_new');
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:') && c.name !== PANE).map(c => {
    const b = c.drawn;
    const rim = labels.filter(i => clear(i) && !i.fade && !i.ends && (i.fit ?? 1) >= 1
      && i.rect.x >= b.x && i.rect.x + i.rect.width <= b.x + b.width
      && i.rect.y < b.y && i.rect.y + i.rect.height > b.y);
    return { name: c.name, box: flat(b), rim: rim.length, interior: labels.filter(i => inside(i.rect, b)).length };
  });
  const targets = controls.filter(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_')));
  return { slots: slots.map(i => [flat(i.rect), clear(i) && i.alpha === 1]),
    rank: pieces('pips').filter(i => slots[1] && inside(i.rect, slots[1].rect) && clear(i)).map(i => i.piece?.state),
    sword: icons('greatsword'), lance: icons(deal[0]!), faces, labels: labels.map(i => flat(i.rect)),
    lessons: pair.filter(key => wordsOf(key).some(clear)),
    hits: targets.map(t => ({ id: t.id, enabled: t.enabled, min: Math.min(t.hit.width, t.hit.height) / dpr })) };
}

it.each([1, 2])('earned 125% refit DPR %i: submitted Lance tap through first live slot', async dpr => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024 * dpr, height: 768 * dpr, style: {}, clientWidth: 1024,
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
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(125);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('Missing earned opening');
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const actions = () => c.replay()!.inputs.filter(a => a.type === 'pick' || a.type === 'reroll');
    const advance = async (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) {
        frame();
        if (c.asking()) await game.draw();
      }
    };
    await advance(646);
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().widthPx, c.layout().heightPx,
      c.store.textSizePct(), c.options().reduceMotion, state.clock.tick, state.run.gateTick, c.ui().handMoment?.name])
      .toEqual([true, dpr, 'ipad', 1024 * dpr, 768 * dpr, 125, false, 621, 646, 'rest']);
    expect([hand.handNo, hand.op, hand.level, hand.cards.map(k => k.item), actions(), seen()]).toEqual([1, 1, 2, deal, [], []]);
    expect(hand.cards.every(k => k.isNew && !k.held && k.rank === 1)).toBe(true);
    const native = snapshot(sink.rendered!, c.layout().safe, dpr);
    const account = () => [state.charges, state.build.weapons, state.build.relics, state.stats.cards, state.clock.tick];
    const before = structuredClone(account()), cards = state.stats.cards;
    const offers = [...hand.cards];
    const earnedPair = c.handSubmittedPair();
    console.log('native', JSON.stringify({ dpr, earnedPair, native }));
    Object.assign(win, { innerWidth: 1000, innerHeight: 750 });
    Object.assign(canvas, { width: 1000 * dpr, height: 750 * dpr, clientWidth: 1000, clientHeight: 750 });
    win.dispatchEvent(new Event('resize'));
    await advance(663);
    const lay = c.layout(), k = 1000 * dpr / 1024;
    expect([lay.family, lay.widthPx, lay.heightPx, lay.pxPerUnit, c.window().deviceScale, state.run.gateTick,
      state.run.gateTick >= hand.inputFrom, state.run.frozen, state.run.pause, c.ui().handMoment?.name, c.ui().lesson?.device])
      .toEqual(['ipad', 1000 * dpr, 750 * dpr, k, dpr, 663, true, false, null, 'rest', 'touch']);
    expect(state.run.overlay).toBe(hand);
    const faults = new Map<string, number[]>();
    let step = -2;
    const requireAt = (condition: boolean, why: string) => {
      if (!condition) faults.set(why, [...(faults.get(why) ?? []), step]);
    };
    const rest = snapshot(sink.rendered!, lay.safe, dpr);
    const hit = find('card:0');
    expect(hit.name).toBe('card ' + deal[0]);
    const point = [hit.hit.x + hit.hit.width / 2, hit.hit.y + hit.hit.height / 2];
    const visible = sink.rendered!.controls.filter(({ unseen, hit: b }) => !unseen && point[0]! >= b.x
      && point[0]! < b.x + b.width && point[1]! >= b.y && point[1]! < b.y + b.height);
    expect(visible.map(t => t.id)).toEqual(['card:0']);
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s')), steps = ticksOf(settingNumber('level_up_choice_s'));
    const rack = [104, 154].flatMap(y => Array.from({ length: 6 }, (_, j) => [[10 + j * 48, y, 44, 44].map(v => v * k), true]));
    const source = rest.lance[0]?.box, target = [62, 108, 36, 36].map(v => v * k);
    const submitted: ReturnType<typeof snapshot>[] = [];
    sink.inspect = page => submitted.push(snapshot(page, lay.safe, dpr));
    const check = (p: typeof rest) => {
      console.log('submitted', JSON.stringify({ dpr, step, gate: state.run.gateTick, tick: state.clock.tick,
        seen: seen(), pair: c.handSubmittedPair(), actions: actions(), ...p }));
      requireAt(same(p.slots, rack) && same(p.sword, [{ box: [14, 108, 36, 36].map(v => v * k), bright: true }]), 'rack or sword');
      if (step === steps) return;
      const standing = step < fall ? deal : deal.slice(0, 1);
      requireAt(same(p.faces.map(f => f.name), standing.map(item => 'card ' + item)), 'exposed cards');
      requireAt(p.labels.length === standing.length && p.faces.every(f => f.rim === 1 && !f.interior), 'New per rim, none inside');
      requireAt(!p.rank.length, 'premature rank');
      if (step < 0) {
        requireAt(p.hits.length === 7 && p.hits.every(h => h.min >= 48), '48 CSS targets');
        requireAt(p.lance.length === 1 && !!source && p.lance[0]!.bright && near(p.lance[0]!.box, source), 'source icon');
      } else {
        const travelling = step >= fly;
        requireAt(p.lance.length === 1 + Number(travelling), 'cue count');
        if (travelling && source) {
          const t = Math.min(1, (step - fly) / (land - fly)), u = t * t * (3 - 2 * t);
          const box = target.map((v, j) => source[j]! * (1 - u) + v * u);
          requireAt(p.lance.some(i => i.bright && near(i.box, box)), 'Lance flight from touched art through settlement');
        }
      }
    };
    const submit = () => {
      submitted.length = 0;
      frame();
      if (!submitted.length) throw new Error('No rendered page');
      for (const page of submitted) check(page);
      return submitted[submitted.length - 1]!;
    };
    const pending = () => {
      requireAt(state.run.overlay === hand && hand.op === 1 && same(account(), before)
        && !actions().length && !seen().length, 'early grant, action, credit or clock');
      requireAt(!earnedPair || c.handSubmittedPair(), 'lost submitted pair');
    };
    check(rest);
    pending();
    expect(rest.hits.filter(h => h.enabled)).toHaveLength(7);
    expect(rest.lance).toHaveLength(1);
    const [x, y, width, height] = source!;
    expect(inside({ x: x!, y: y!, width: width!, height: height! }, hit.drawn)).toBe(true);
    send(2, 'card:0');
    console.log('press', JSON.stringify({ dpr, point, actual: down.get(2), hit: hit.hit }));
    step = -1;
    submit();
    pending();
    const gate = state.run.gateTick, submittedPair = c.handSubmittedPair();
    send(2);
    for (step = 0; step < steps; step++) {
      submit();
      const m = c.ui().handMoment;
      requireAt(m?.name === 'choice' && m.by === 'pick' && m.chosen === 0 && m.step === step && m.steps === steps
        && m.before?.length === offers.length && offers.every((o, i) => m.before![i] === o)
        && state.run.gateTick === gate, 'choice or offer receipt');
      pending();
    }
    const hud = submit();
    const receipt = () => [actions(), state.build.weapons.map(w => [w.item, w.rank]), state.build.relics,
      state.stats.cards, state.charges, seen()];
    console.log('combat', JSON.stringify({ dpr, receipt: receipt(), faults: Object.fromEntries(faults) }));
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick, c.handSubmittedPair()])
      .toEqual(['hud', null, null, 622, false]);
    expect(receipt().slice(0, 5)).toEqual([[{ type: 'pick', position: 0, tick: gate }],
      [['greatsword', 1], [deal[0], 1]], before[2], cards + 1, before[0]]);
    if (submittedPair) expect(seen()).toEqual(pair);
    expect(hud.rank).toEqual(['diamond filled', ...Array(4).fill('diamond empty')]);
    expect(hud.lance).toEqual([{ box: target, bright: true }]);
    sink.inspect = null;
    const once = structuredClone(receipt());
    frame();
    expect(receipt()).toEqual(once);
    expect(Object.fromEntries(faults), 'submitted rest -2, press -1, each choice, first HUD').toEqual({});
  } finally {
    sink.inspect = null;
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
