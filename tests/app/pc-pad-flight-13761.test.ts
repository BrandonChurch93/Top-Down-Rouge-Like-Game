// One connected Xbox from Title to both first HUDs. A successful pick does not prove any flight.
// Clock and submitted composition boundary as in pc-mouse-flight-13530; no hardware or pixel claim.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import inputs from '../../src/ui/lay-hand.inputs.json';
import styles from '../../src/data/ui/styles.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { parsePaint, DIM_LAYER } from '../../src/ui/compose';
import type { Composed, Item } from '../../src/ui/compose';
import { PAD, fixedPlaces, ownButtons, padPlace, padCap } from '../../src/app/inputs/gamepad';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { loadedLayout } from '../../src/ui/layouts';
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
const width = 960, height = 540;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const same = (a: Rect, b: Rect) => coords(a).every((v, i) => near(v, coords(b)[i]));

it('PC150 Xbox: Blight and Bell fly into W2 and W3 before single grants', () => ride(false), RIDES_LOOP_MS);
it('PC150 Xbox Reduce Motion: each receiving slot lights without flight', () => ride(true), RIDES_LOOP_MS);

async function ride(calm: boolean) {
  const gold = parsePaint(styles.focus_ring.gold)!;
  expect(COMMITTED_FAULTS).toEqual([]);
  let button = -1, polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    return [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }];
  } });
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
  const foreign: string[] = [];
  for (const target of [win, doc, canvas]) {
    for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel',
      'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchend', 'touchmove', 'click', 'wheel'])
      target.addEventListener(type, () => { foreign.push(type); });
  }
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

  const press = (b: number) => {
    const n = polls;
    button = b;
    frame();
    expect(polls).toBeGreaterThan(n);
  };
  const picks = () => c.replay()!.inputs.filter(k => k.type === 'pick');
  const credits = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
  const saved = () => saves.account().first_ride.filter(k => pair.includes(k));
  const faults: string[] = [];
  const names = ['greatsword'];
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(150);
    await saves.retry();
    await game.draw();
    frame();
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    expect([c.screen().id, c.bindings().prompts, fixedPlaces(c.bindings().prompts).confirm])
      .toEqual(['title', 'xbox', PAD.a]);
    const bindings = c.bindings(), defaults = ownButtons('xbox');
    const capsFor = (a: string) => bindings.controller?.[a] ?? defaults[a];
    for (const j of [1, 2, 3]) expect(capsFor('quick_pick_' + j)).toEqual([null]);
    const legends = inputs.tools.order.map(action => {
      const label = capsFor(action)![0]!;
      const at = padPlace(label, 'xbox')!;
      expect(padCap(at, 'xbox')).toBe(label);
      expect([PAD.x, PAD.y, PAD.lb, PAD.rb]).toContain(at);
      return { action, label, part: at === PAD.x || at === PAD.y ? 'cap.round' : 'cap.bumper' };
    });
    press(PAD.a);
    button = -1;
    const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const from = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(from), land = ticksOf(from + settingNumber('level_up_choice_fly_s'));
    expect([span, choice, fly, land]).toEqual([calm ? 24 : 48, 24, 8, 23]);
    async function reach() {
      for (let i = 0; i < handLimit(); i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state();
        if (state?.run.overlay?.kind === 'hand') return { state, hand: state.run.overlay };
      }
      throw Error('Missing earned hand at ' + c.screen().id);
    }
    for (const [no, ids, chosen] of [[1, first, 1], [2, second, 0]] as const) {
      const { state, hand } = await reach();
      const tick = state.clock.tick, id = ids[chosen], card = 'card:' + chosen;
      const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
      const before = names.map(s => [s, 1]), prior = picks(), seen = credits(), stored = saved();
      const charges = structuredClone(state.charges);
      expect([hand.handNo, hand.op, hand.cards.map(k => k.item), prior.length, state.stats.cards, gear(),
        c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion])
        .toEqual([no, 1, ids, no - 1, no - 1, before, false, 1, 150, calm]);
      expect(hand.cards.every(k => k.rank === 1 && k.isNew && !k.held)).toBe(true);
      const rack = loadedLayout('hud', 'hud_wave', 'computer', 150)!.elements
        .filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name));
      expect(rack).toHaveLength(12);
      expect(rack[no].name).toBe('weapon slot ' + (no + 1));
      const homes = rack.map(e => {
        const [x, y, width, height] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
      const slot = homes[no], notes = new Set<string>();
      const path = new Map<number, Rect>();
      const record = (at: string, step?: number) => {
        const page = sink.rendered!;
        const ink = page.items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
        const text = page.items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0 && k.sizePx > 0 ? [k] : []);
        const labels = text.filter(t => clean(t.text) === clean(words('run.card.badge_new')));
        const plates = ink.filter(k => k.piece?.part === 'plate.lesson');
        const taught = pair.filter(key => text.some(t => clean(t.text) === clean(words(key))
          && plates.some(p => inside(t.rect, p.rect))));
        for (const key of taught) notes.add(key);
        const art = ink.filter(k => k.art?.address === itemAddress(id));
        const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
        const filled = ink.filter(k => k.piece?.part === 'pips' && k.piece.state === 'diamond filled'
          && inside(k.rect, slot));
        const fixed = slots.length === homes.length && slots.every((k, i) => same(k.rect, homes[i]) && k.alpha === 1);
        const cards = page.controls.filter(k => !k.unseen && k.id.startsWith('card:'));
        const motion = c.ui().handMoment;
        const address = (k: Item) => page.items.indexOf(k);
        const bad = (why: string) => faults.push('H' + no + ' ' + at + ': ' + why);
        if (at !== 'hud') {
          expect([c.ui().lesson?.device, c.bindings().prompts, !!c.ui().controllerLost, foreign])
            .toEqual(['controller', 'xbox', false, []]);
          if (filled.length) bad('premature filled pip');
        }
        if (!at.startsWith('rise') && !fixed) bad('rack differs from HUD');
        const dim = page.items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
        const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0);
        const caps = ink.filter(i => /^(key\.|cap\.)/.test(i.piece?.part ?? ''));
        const frames = ink.filter(i => i.piece?.part.startsWith('card.frame.'));
        if (at !== 'hud' && labels.length !== frames.length) bad('New x' + labels.length + ' on ' + frames.length);
        if (step === undefined && !at.startsWith('rise') && at !== 'hud') {
          if (plates.length !== 1 || taught.length !== 1 || taught[0] !== pair[no - 1]) bad('wrong lesson');
          if (caps.length !== legends.length) bad('wrong number of physical caps');
          for (const { action, label, part } of legends) {
            const tool = page.controls.find(k => !k.unseen && k.id === 'run.card.tool_' + action);
            const hit = tool && caps.filter(i => inside(i.rect, tool.hit) && inside(i.rect, tool.drawn));
            const cap = hit?.[0], marks = cap && text.filter(t => inside(t.rect, cap.rect));
            if (!cap || hit?.length !== 1 || cap.piece?.part !== part || !inside(cap.rect, layout.safe)
              || (cap.clip && !inside(cap.rect, cap.clip)) || marks?.length !== 1 || clean(marks[0].text) !== label
              || address(marks[0]) <= address(cap) || (marks[0].fit ?? 1) !== 1) bad('missing ' + action + ' ' + label);
          }
        }
        if (step !== undefined && calm) {
          const ring = rings[0], alpha = Math.max(0, 1 - step / ticksOf(settingNumber('level_up_reduce_motion_fade_s')));
          if (!ring || rings.length !== 1 || !same(ring.rect, slot) || address(ring) <= dim
              || ring.strokeW !== styles.focus_ring.gold_w * layout.scale || ring.alpha * ring.stroke!.alpha !== gold.alpha)
            bad('missing stationary receiving stroke');
          if (art.length !== Number(alpha > 0) || art.some(i => !near(i.alpha, alpha))) bad('not fading in place');
        } else if (rings.some(i => same(i.rect, slot))) bad('unexpected receiving stroke');
        if (step !== undefined && !calm) {
          const cue = art[1];
          if (art.length !== (step < fly ? 1 : 2)) bad('chosen art count ' + art.length + ', expected ' + (step < fly ? 1 : 2));
          if (cue) {
            path.set(step, cue.rect);
            if (cue.alpha !== 1 || cue.art?.darken !== 0 || cue.art?.fit !== 'contain'
              || !inside(cue.rect, layout.safe) || (cue.clip && !inside(cue.rect, cue.clip))
              || cue.fade || cue.ends || cue.turn || address(cue) <= address(art[0])) bad('not a visible bright copy');
            if (ink.some(k => address(k) > address(cue) && inside(cue.rect, k.rect)
              && (k.art || k.fill?.alpha === 1))) bad('copy covered');
          }
        }
        if (at === 'held' || at === 'rest' || at === 'choice14' || at === 'hud')
          console.log('PAD13761', JSON.stringify({ calm, no, at, button, frame: sink.renders, polls,
            tick, gate: state.run.gateTick, focus: c.ui().handFocus, before: c.ui().handLessonBefore,
            device: c.ui().lesson?.device, flight: motion?.parts.flight, chosen: motion?.chosen,
            frames: frames.length, labels: labels.length, taught, slots: slots.map(k => coords(k.rect)),
            caps: caps.map(k => [k.piece?.part, coords(k.rect)]), words: text.map(k => clean(k.text)),
            copies: art.map(k => coords(k.rect)), rings: rings.map(k => coords(k.rect)) }));
        return { art, filled, cards };
      };
      for (let n = 0; n < span; n++) {
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: n, steps: span });
        record('rise' + n);
        frame();
      }
      expect(c.ui().handMoment?.name).toBe('rest');
      record('rest');
      const due = firstHandLesson(state, c.ui());
      console.log('OPEN13761', JSON.stringify({ no, due, focus: game.focus(), homes, id }));
      for (let j = 0; j < 8 && game.focus() !== card; j++) {
        press(PAD.right);
        record('right');
        press(-1);
        record('neutral');
      }
      expect(game.focus()).toBe(card);
      const target = record('selected').cards.find(k => k.id === card);
      expect(target).toMatchObject({ enabled: true, name: 'card ' + id });
      press(PAD.a);
      record('down');
      press(PAD.a);
      const held = record('held');
      expect(c.ui().handMoment?.name).toBe('rest');
      expect([picks(), gear(), credits(), saved()]).toEqual([prior, before, seen, stored]);
      expect(game.focus()).toBe(card);
      expect(held.art).toHaveLength(1);
      const origin = held.art[0].rect, gate = state.run.gateTick;
      for (let step = 0; step < choice; step++) {
        press(-1);
        const shot = record('choice' + step, step);
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen, step, steps: choice });
        expect(c.ui().handMoment?.parts.flight).toBe(!calm && step >= fly && step < land ? (step - fly) / (land - fly) : null);
        expect([state.clock.tick, state.run.gateTick, state.stats.cards, picks(), gear(), state.build.relics,
          state.charges, credits(), saved()]).toEqual([tick, gate, no - 1, prior, before, [], charges, seen, stored]);
        if (shot.art[0] && !same(shot.art[0].rect, origin)) faults.push('H' + no + ' source moved ' + step);
      }
      frame();
      const hud = record('hud');
      names.push(id);
      expect([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick, state.run.gateTick,
        state.stats.cards, picks(), gear(), state.build.relics, state.charges])
        .toEqual(['hud', null, null, tick + 1, gate + 1, no, [...prior, { type: 'pick', position: chosen, tick: gate }],
          names.map(s => [s, 1]), [], charges]);
      expect([hud.art.length, hud.filled.length]).toEqual([1, 1]);
      const end = hud.art[0];
      expect([coords(end.rect), end.alpha, inside(end.rect, slot)]).toEqual([[no === 1 ? 52 : 91, 66, 30, 30], 1, true]);
      for (let s = fly; s <= land; s++) {
        const t = (s - fly) / (land - fly), k = t * t * (3 - 2 * t), got = path.get(s);
        if (got && !coords(got).every((v, i) => near(v, coords(origin)[i] + k * (coords(end.rect)[i] - coords(origin)[i]))))
          faults.push('H' + no + ' wrong flight rectangle ' + s);
      }
      if (JSON.stringify(credits()) !== JSON.stringify(pair.slice(0, no))
          || JSON.stringify(saved()) !== JSON.stringify(pair.slice(0, no))) faults.push('wrong credit ' + no);
      console.log('END13761', JSON.stringify({ calm, no, id, tick, gate, slot, origin, end: end.rect,
        path: [...path], notes: [...notes], seen, stored, credit: credits(), saved: saved(), foreign, polls }));
    }
    expect(foreign).toEqual([]);
    console.log('FAULTS13761', JSON.stringify(faults));
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
