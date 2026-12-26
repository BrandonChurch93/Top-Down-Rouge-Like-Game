// pc-return-labels stops at rest; pc-first-labels stops at the first grant.
// Observe the actual second release, not just the scheduled flight share.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { HAND_STANDARD } from '../../src/ui/flow';
import { bound } from '../../src/ui/bound';
import { firstArcadePick } from '../../src/ui/binders/g2/hand-arcade-wide';
import type { RunUiFacts } from '../../src/ui/run-moments';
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

const distance = (a: Rect, b: Rect) => Math.hypot(cx(a) - cx(b), cy(a) - cy(b));
const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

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
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i) && i.alpha === 1, alpha: i.alpha }));
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  return { sword: art('greatsword'), blight: art('blight_curse'), bell: art('thunder_bell'),
    filled, pinned: slots.every(i => visible(i) && i.alpha === 1), faces, labels: labels.length, tips, plates: plates.length, slots: slots.map(i => i.rect) };
}

it('PC125 keyboard: one New per outgoing face and one Thunder Bell to W3 after Blight Curse', async () => {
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
    const faults: string[] = [], fixed = createHash('sha256');
    const check = (step: number, ok: boolean, why: string) => {
      if (!ok) faults.push(step + ': ' + why);
    };
    const targetWords = (step: number, p: ReturnType<typeof shot>, ids: number[]) => {
      expect(p.faces.map(f => f.id)).toEqual(ids.map(i => 'card:' + i));
      check(step, p.labels === ids.length && p.faces.every(f => f.labels === 1 && f.rim === 1 && !f.inner),
        'New ' + p.labels + '/' + ids.length);
    };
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

    const state = await reach(1);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect([fly, fall, land]).toEqual([8, 9, 23]);
    for (let i = 0; i < span; i++) frame();
    expect(c.handSubmittedPair()).toBe(true);
    expect(shot().tips).toEqual([1, 1]);
    const before = state.clock.tick, charges = structuredClone(state.charges);
    key('Digit2');
    for (let i = 0; i < 3; i++) frame();
    const gate = state.run.gateTick;
    const opening = [];
    key('Digit2', 'keyup');
    for (let step = 0; step < choice; step++) {
      frame();
      const p = shot();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 1, by: 'pick', step, steps: choice });
      expect([p.tips, picks(), state.stats.cards, state.clock.tick]).toEqual([[0, 0], [], 0, before]);
      // Drawn rows are enumerated again after the fall. These are
      // dormant controls, not indices into the original deal.
      const faces = step < fall ? first : first.slice(1, 2);
      expect.soft(p.faces.map(f => f.name)).toEqual(faces.map(item => 'card ' + item));
      expect.soft(p.labels).toBe(faces.length);
      expect.soft(p.faces.every(f => f.labels === 1 && f.rim === 1 && !f.inner)).toBe(true);
      for (const f of p.faces) expect(c.act(f.id)).toBe('none');
      const owner = p.faces.find(f => f.name === 'card blight_curse');
      expect.soft(!!owner && !!p.blight[0] && inside(p.blight[0].box, owner.box)).toBe(true);
      opening.push({ step, rows: p.faces.map(f => [f.id, f.name]), blight: p.blight });
      if (step >= fly) expect.soft(p.blight.at(-1)?.clear).toBe(true);
      if (step === land) expect.soft(inside(p.blight.at(-1)!.box, homes[1]!)).toBe(true);
    }
    frame();
    const grant = () => state.build.weapons.map(w => [w.item, w.rank]);
    expect([c.screen().id, state.clock.tick, state.stats.cards, state.charges, grant(), state.build.relics,
      picks(), seen().slice().sort()]).toEqual(['hud', before + 1, 1, charges, [['greatsword', 1], ['blight_curse', 1]],
      [], [{ type: 'pick', position: 1, tick: gate }], pair.slice().sort()]);
    const field = shot(), target = homes[2]!;
    expect.soft(target).toEqual({ x: 88, y: 63, width: 36, height: 36 });
    expect(field.slots).toEqual(homes);
    expect(field.bell).toEqual([]);
    const rack = (p: ReturnType<typeof shot>) => {
      expect.soft([p.pinned, p.slots, p.sword, p.blight, p.filled]).toEqual([true, homes, field.sword, field.blight, field.filled]);
    };
    const nextHand = await reach(2);
    const tick = nextHand.clock.tick, prior = picks(), gear = grant();
    expect.soft(tick).toBe(1331);
    const rising: number[] = [];
    for (let i = 0; i <= span; i++) {
      if (i) frame();
      const p = shot();
      expect(c.ui().handMoment?.name).toBe(i < span ? 'entrance' : 'rest');
      expect([p.plates, seen().slice().sort(), c.ui().handFocus ?? null]).toEqual([0, pair.slice().sort(), null]);
      targetWords(i, p, [0, 1, 2].filter(k => i > 23 + 5 * k));
      rising.push(p.labels);
      rack(p);
    }
    const rest = shot();
    // A stale lift from the first hand cannot select the second card.
    key('Digit2', 'keyup');
    frame();
    expect([c.ui().handMoment?.name, picks(), shot()]).toEqual(['rest', prior, rest]);
    key('Digit1');
    frame();
    const held = shot();
    expect([c.ui().handMoment?.name, c.ui().handFocus, picks(), held]).toEqual(['rest', { card: 0 }, prior, rest]);
    expect(held.bell).toHaveLength(1);
    const origin = held.bell[0]!.box;
    expect(held.bell[0]!.clear && inside(origin, held.faces[0]!.box)).toBe(true);
    const gate2 = nextHand.run.gateTick;
    const frames = [];
    let previous = Infinity;
    key('Digit1', 'keyup');
    for (let step = 0; step < choice; step++) {
      frame();
      const p = shot(), m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step, steps: choice });
      expect([m.before?.map(k => k.item), nextHand.clock.tick, nextHand.run.gateTick, picks(), grant(),
        nextHand.stats.cards, nextHand.charges, seen().slice().sort(), p.plates, p.tips])
        .toEqual([second, tick, gate2, prior, gear, 1, charges, pair.slice().sort(), 0, [0, 0]]);
      rack(p);
      targetWords(step, p, step < fall ? [0, 1, 2] : [0]);
      expect.soft(p.faces.every(f => f.pips === 5)).toBe(true);
      // Keep all controls, slots, non-New words and the fading source in
      // the comparison. Only a separate flight and duplicate ink may differ.
      const source = Number(m.parts.cards[0]!.light > 0);
      let bells = 0;
      const page = sink.rendered!;
      fixed.update(JSON.stringify([page.controls, page.items.filter(i => i.kind === 'text'
        ? clean(i.text) !== clean(words('run.card.badge_new'))
        : i.art?.address !== itemAddress('thunder_bell') || ++bells <= source)]));
      frames.push({ step, labels: p.labels, faces: p.faces, bell: p.bell, t: m.parts.flight,
        focus: c.ui().handFocus, chain: c.ui().handChain });
      check(step, p.bell.length === source + Number(step >= fly), 'separate Bell count');
      if (step === land) {
        // Detached refusals only. Use the earned deal, keep the outgoing
        // references paired, and never feed a probe back to the game.
        const { id, moment } = HAND_STANDARD, ui = c.ui() as RunUiFacts;
        const get = (key: string) => loadedLayout(id, key, 'computer', pct);
        const host = get(moment)!;
        const base = bound(id, host, nextHand, ui, true, get, c.view(), c.flashing(), 'presenter', false);
        check(step, !!firstArcadePick(base, layout, nextHand, ui, host, pct), 'native return projection');
        for (const reason of ['late', 'queued', 'held', 'loan', 'upgrade', 'cancelled']) {
          const other = structuredClone(nextHand), h = other.run.overlay;
          if (h?.kind !== 'hand') throw Error('lost hand');
          if (reason === 'late') h.op++;
          if (reason === 'queued') other.xp.handQueue.push({ level: h.level + 1, cost: h.cost });
          if (reason === 'held') h.cards[1].held = true;
          if (reason === 'loan') other.meta.start.loan = h.cards[1].item;
          if (reason === 'upgrade') Object.assign(h.cards[1], { rank: 2, isNew: false });
          if (reason === 'cancelled') h.inputFrom = other.run.gateTick + 1;
          const facts = { ...ui, handMoment: { ...m, before: h.cards } };
          expect(firstArcadePick(base, layout, other, facts, host, pct), reason).toBeNull();
        }
      }
      if (step < fly) continue;
      const cue = p.bell[source];
      check(step, !!cue?.clear, 'bright Bell');
      if (!cue) continue;
      const d = distance(cue.box, target);
      if (step === fly) check(step, distance(cue.box, origin) < 1e-9
        && cue.box.width === origin.width && cue.box.height === origin.height, 'launch');
      if (step < land) check(step, d < previous, 'continuous approach');
      if (step === land - 1) check(step, d < target.width / 2, 'near W3');
      if (step === land) check(step, inside(cue.box, target), 'inside W3');
      previous = d;
    }
    frame();
    const hud = shot(), equipped = hud.bell[0], settled = frames[land]!.bell.at(-1);
    expect([c.screen().id, nextHand.run.overlay, c.ui().handMoment, nextHand.clock.tick, nextHand.run.gateTick,
      picks(), nextHand.stats.cards, nextHand.charges, grant(), nextHand.build.relics])
      .toEqual(['hud', null, null, tick + 1, gate2 + 1, [...prior, { type: 'pick', position: 0, tick: gate2 }],
        2, charges, [...gear, ['thunder_bell', 1]], []]);
    expect([hud.slots, hud.bell.length, hud.filled[2]]).toEqual([homes, 1, 1]);
    expect(equipped?.clear && inside(equipped.box, target)).toBe(true);
    check(land, !!settled?.clear && same(settled.box, equipped!.box), 'exact next HUD inset');
    console.log('PC13318', JSON.stringify({ before, gate, tick, gate2, picks: picks(), grant: grant(), seen: seen(),
      fixed: fixed.digest('hex'), opening, rising, rest, held, frames, hud, faults }));
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
