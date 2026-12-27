// 14897 idles after Ride; 14886 starts checking the hand at rest.
// A rider can lift after the first draw but before any card is lit.
// Keep the same external renderer, scene and clock boundaries as 14897.
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { nativeFirst } from '../../src/ui/lay-transept';
import { words } from '../../src/ui/words';
import '../ui/fit/limit-loop';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { parsePaint, type Composed } from '../../src/ui/compose';
import styles from '../../src/data/ui/styles.json';
import { itemAddress } from '../../src/ui/item-art';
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
const centre = (r: Rect) => r.x + r.width / 2;
const rack = () => pieces('slot.hud').map(i => [...box(i.rect), i.alpha]);

// CSS points at event delivery, not the earlier dispatch of coalesced moves.
// Both traces are single-finger rides. No overlay, XP or moment is injected.
const routes = [
  { motion: 'off', tick: 429, pointer: 3, moves: [
    [10, 269, 311], [172, 117, 376], [220, 149, 226], [229, 93, 313], [345, 250, 274],
  ] },
  { motion: 'on', tick: 456, pointer: 8, moves: [
    [10, 269, 311], [128, 117, 376], [172, 149, 226], [221, 93, 313], [344, 250, 274], [449, 234, 373],
  ] },
] as const;

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
function textBoxes(key: string) {
  return page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean((i.told ?? [i.text]).join(' ')) === clean(words(key)) ? [box(i.rect)] : []);
}

for (const route of routes) for (const through of [false, true]) {
  it('earned landscape ' + route.motion + ': riding thumb lifts ' + (through ? 'after E0' : 'before H1'),
    () => ride(route, through), RIDES_REAL_LOOP_MS);
}

const probes = ['pen', 'outside', 'second', 'replacement', 'cancel', 'mouse', 'key', 'lift E1', 'hold to rest'] as const;
for (const probe of probes) {
  it('native riding preview: ' + probe, () => ride(routes[1], true, probe), RIDES_REAL_LOOP_MS);
}
it('native riding preview: hold to rest full', () => ride(routes[0], true, 'hold to rest'), RIDES_REAL_LOOP_MS);
for (const route of routes)
  it('native riding rest: cancel at R2 ' + route.motion, () => ride(route, true, 'cancel at R2'), RIDES_REAL_LOOP_MS);
const interruptions = ['cancel at rest', 'cancel before repaint', 'hidden cancel', 'second at rest', 'pen at rest', 'mouse then touch', 'before repaint',
  'hidden lift', 'lift on reroll', 'Digit1', 'KeyR'] as const;
for (const probe of interruptions)
  it('native riding rest: ' + probe, () => ride(routes[1], true, probe), RIDES_REAL_LOOP_MS);

async function ride(route: typeof routes[number], through: boolean,
    probe?: typeof probes[number] | typeof interruptions[number] | 'cancel at R2') {
  const { motion, tick, moves } = route, dpr = 3;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852 * dpr, height: 393 * dpr, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({ paddingLeft: '0px' }));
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
    next(time += ticks * (1000 / 60 + 0.000001));
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  let pointer = route.pointer - 2;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: pointer, pointerType: probe === 'pen' && pointer === route.pointer ? 'pen' : 'touch',
      isPrimary: true,
      button: type === 'pointermove' ? -1 : 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }

  function competing(type: 'pointerdown' | 'pointerup' | 'pointercancel' | 'pointermove', id: number,
      primary: boolean, target: EventTarget = win) {
    target.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
      clientX: 830, clientY: 200, pointerId: id, pointerType: type === 'pointermove' ? 'mouse' : 'touch',
      isPrimary: primary, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerdown' ? 1 : 0,
    }));
  }

  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [centre(hit) / dpr, (hit.y + hit.height / 2) / dpr];
  }
  const tap = (id: string) => {
    const p = point(id);
    send('pointerdown', p);
    send('pointerup', p);
  };
  c.setReduceMotion(motion);
  await saves.retry();
  await game.draw();
  frame();
  tap('menu.title.ride');

  let cursor = 0, landed = false, lifted = false, liftTick = -1;
  let last: Point = [178, 311], homes: number[][] = [];
  const lift = () => {
    expect(game.stick().middle).not.toBeNull();
    liftTick = c.state()!.clock.tick;
    send('pointerup', last);
    expect(game.stick().middle).toBeNull();
    lifted = true;
  };
  for (let i = 0; i < handLimit(); i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
    const s = c.state();
    if (!s) continue;
    if (s.run.overlay?.kind === 'hand' || s.run.end) break;
    const t = s.clock.tick;
    // The steering lesson is already a live ride. Only the rack sample needs HUD.
    if (c.screen().id === 'hud') homes = rack();
    if (t === 8 && !landed) {
      console.info('ride-down', t, c.screen().id);
      send('pointerdown', last);
      expect(pointer).toBe(route.pointer);
      landed = true;
    }
    const move = moves[cursor];
    if (move && t === move[0]) {
      last = [move[1], move[2]];
      send('pointermove', last);
      cursor++;
    }
    if (!through && !lifted && t === tick - 1) lift();
    if (probe === 'outside' && t === tick - 1) {
      competing('pointerdown', pointer + 1, false);
      competing('pointerup', pointer + 1, false);
    }
  }

  const state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing earned H1 at T' + state.clock.tick);
  const controls = () => page().controls.filter(t => t.enabled && !t.unseen).map(t => t.id).sort();
  const picks = () => c.replay()!.inputs.filter(x => x.type === 'pick' || x.type === 'skip' || x.type === 'reroll');
  const pair = [FIRST_CARD, CARD_TOOLS];
  const seen = () => [c.ui().lessonsSeen ?? [], saves.account().first_ride].map(a => a.filter(k => pair.includes(k)));
  const span = motion === 'off' ? 48 : 24, h1 = state.clock.tick;
  const charges = { ...state.charges };
  const atEntry = { motion, through, h1, gate: hand.inputFrom, lifted, liftTick,
    stick: game.stick().middle, steer: c.replay()!.inputs.filter(x => x.type === 'steer'),
    native: nativeFirst(c), seed: state.meta.seed, cards: hand.cards.map(k => k.item), kills: state.stats.kills };
  console.info('ride-entry', JSON.stringify(atEntry));
  expect([landed, cursor, pointer, lifted, !!atEntry.stick]).toEqual([true, moves.length, route.pointer, !through, through]);
  expect(atEntry.steer.some(e => e.type === 'steer' && (e.x !== 0 || e.y !== 0))).toBe(true);
  expect([atEntry.native, hand.handNo, hand.op, hand.level, c.options().reduceMotion, c.ui().lesson?.device])
    .toEqual([true, 1, 1, 2, motion === 'on', 'touch']);
  expect([c.window().name, c.window().insets, c.layout().widthPx, c.layout().heightPx, c.layout().scale,
    c.layout().pxPerUnit, c.store.textSizePct(), homes.length])
    .toEqual([null, { top: 0, right: 0, bottom: 0, left: 0 }, 2556, 1179, 1, 3, 100, 12]);
  expect(atEntry.cards).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  // A pre-entry lift can change the last simulation step. Record the
  // resulting tick independently; never force a match by advancing the hand.
  if (through) expect(h1).toBe(tick);
  else expect(liftTick).toBe(h1 - 1);

  const snapshot = () => ({
    slots: rack().length, xp: pieces('bar.xp.track').length, title: textBoxes('run.card.title'),
    first: textBoxes(FIRST_CARD), tools: textBoxes(CARD_TOOLS), pair: c.handSubmittedPair(),
    cards: frames().sort((a, b) => a.x - b.x).map(box), active: controls(),
  });
  if (probe) {
    const pose = (step: number, fitted: boolean) => {
      const p = snapshot();
      expect([c.ui().handMoment?.name, c.ui().handMoment?.step, state.clock.tick, state.stats.cards,
        picks(), seen(), p.pair]).toEqual(['entrance', step, tick, 0, [], [[], []], false]);
      expect([p.slots, p.xp]).toEqual(fitted ? [12, 1] : [0, 0]);
      if (fitted) {
        expect(rack()).toEqual(homes);
        expect([p.active, p.first.length, p.tools.length]).toEqual([[], 1, 0]);
      }
    };
    const started = probe !== 'pen' && probe !== 'outside';
    pose(0, started);
    if (probe === 'hold to rest' || probe === 'lift E1' || probe === 'cancel at R2' || interruptions.some(key => key === probe)) {
      for (let i = 1; i < span; i++) {
        frame();
        pose(i, true);
        if (i === 1 && probe === 'lift E1') lift();
      }
      const end = snapshot();
      expect(end.cards.map(([x, , w]) => (x + w / 2) / dpr)).toEqual([214, 426, 638]);
      frame();
      expect([c.ui().handMoment?.name, state.run.gateTick, picks(), seen()])
        .toEqual(['rest', hand.inputFrom + 1, [], [[], []]]);
      const rest = snapshot();
      if (probe !== 'lift E1') {
        const still = (held: boolean) => {
          const p = snapshot();
          expect([!!game.stick().middle, state.clock.tick, c.ui().handMoment?.name, c.ui().handDetail ?? null,
            state.stats.cards, picks(), state.charges, seen(), p.pair])
            .toEqual([held, tick, 'rest', null, 0, [], charges, [[], []], false]);
          expect([p.slots, p.xp, p.cards, p.title, p.first, p.tools])
            .toEqual([12, 1, end.cards, end.title, end.first, []]);
          expect(rack()).toEqual(homes);
          expect(p.active).toHaveLength(held ? 0 : 7);
        };
        console.info('held R0', JSON.stringify({ motion, end, rest }));
        still(true);
        const [x, y, w, h] = end.cards[0];
        const original: Point = [(x + w / 2) / dpr, (y + h / 2) / dpr];
        if (probe !== 'cancel at R2') {
          last = original;
          send('pointermove', last);
        }
        frame();
        still(true);
        if (probe === 'cancel at R2' || probe === 'cancel at rest' || probe === 'cancel before repaint' || probe === 'hidden cancel') {
          if (probe === 'cancel at R2') {
            frame();
            still(true);
            if (motion === 'off') expect(last).toEqual([250, 274]);
          }
          expect(original).toEqual([214, 220.25]);
          expect(homes.every(r => r[4] === 1)).toBe(true);
          const renders = sink.renders, inputs = c.replay()!.inputs.length;
          canvas.hidden = probe === 'hidden cancel';
          win.dispatchEvent(Object.assign(new Event('pointercancel'), {
            clientX: last[0], clientY: last[1], pointerId: pointer, pointerType: 'touch',
            isPrimary: true, button: motion === 'off' ? -1 : 0, buttons: 0,
          }));
          canvas.hidden = false;
          expect([game.stick().middle, controls(), sink.renders]).toEqual([null, [], renders]);
          if (probe === 'cancel before repaint') {
            pointer--;
            send('pointerdown', original);
            send('pointerup', original);
          }
          frame();
          // Even over Lance, a trailing release alone has no press.
          send('pointerup', original);
          frame();
          expect([c.replay()!.inputs.slice(inputs), c.ui().handMoment?.name, state.stats.cards,
            state.charges, seen(), c.handSubmittedPair(), c.ui().handDetail ?? null])
            .toEqual([[], 'rest', 0, charges, [[], []], false, null]);
          if (probe === 'hidden cancel' || probe === 'cancel before repaint') {
            expect(rack()).toHaveLength(0);
            return;
          }
          still(false);
          if (motion === 'on') pointer--;
          await choose(original);
          return;
        }
        if (probe === 'Digit1' || probe === 'KeyR') {
          // A new keyboard command is independent of the old steering
          // contact. A quick waits for its OWN up; reroll acts once.
          const key = (type: string) => win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }),
            { code: probe, key: probe === 'Digit1' ? '1' : 'r', repeat: false }));
          key('keydown');
          if (probe === 'Digit1') expect([picks(), c.ui().handMoment?.name]).toEqual([[], 'rest']);
          key('keyup');
          frame();
          if (probe === 'Digit1') {
            expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 0 });
            expect([state.charges, state.stats.cards, picks()]).toEqual([charges, 0, []]);
          } else {
            expect(picks().map(i => i.type)).toEqual(['reroll']);
            expect(state.charges.reroll).toBe(charges.reroll - 1);
          }
          const before = structuredClone([picks(), state.charges, state.stats.cards]);
          send('pointerup', last);
          frame();
          expect([picks(), state.charges, state.stats.cards]).toEqual(before);
          return;
        }
        if (probe === 'lift on reroll') {
          const r = page().controls.find(t => t.id === 'run.card.tool_reroll' && !t.enabled && !t.unseen)!.drawn;
          last = [centre(r) / dpr, (r.y + r.height / 2) / dpr];
          send('pointermove', last);
        }
        if (probe !== 'hold to rest' && probe !== 'lift on reroll') {
          const before = sink.renders;
          const press = (pointerType: string, isPrimary: boolean, id: number) => {
            for (const type of ['pointerdown', 'pointerup']) {
              const down = type === 'pointerdown';
              (down ? canvas : win).dispatchEvent(Object.assign(new Event(type, { cancelable: true }), {
                clientX: last[0], clientY: last[1], pointerId: id, pointerType, isPrimary,
                button: 0, buttons: down ? 1 : 0,
              }));
            }
          };
          if (probe === 'second at rest') press('touch', false, pointer + 1);
          if (probe === 'pen at rest') press('pen', true, pointer + 1);
          if (probe === 'mouse then touch') press('mouse', true, 1);
          canvas.hidden = probe === 'hidden lift';
          send('pointerup', last);
          canvas.hidden = false;
          // A synchronous lookup may already have installed the ordinary
          // stack. Its middle row lies under this point but was never shown.
          if (probe === 'before repaint' || probe === 'mouse then touch' || probe === 'hidden lift')
            press('touch', true, pointer);
          expect(sink.renders).toBe(before);
          frame();
          expect([game.stick().middle, c.ui().handMoment?.name, c.ui().handDetail ?? null, state.stats.cards,
            picks(), state.charges, seen(), c.handSubmittedPair(), rack().length])
            .toEqual([null, 'rest', null, 0, [], charges, [[], []], false, 0]);
          return;
        }
        lift();
        expect([state.stats.cards, picks(), seen(), state.charges]).toEqual([0, [], [[], []], charges]);
        frame();
        still(false);
        if (motion === 'on') pointer--; // browsers can reuse an id after pointerup
        await choose();
      } else expect([rest.cards, rest.slots, rest.xp]).toEqual([end.cards, 12, 1]);
      return;
    }
    // End the competing gesture before the next paint: neither an empty
    // pointer set nor the original rider still being down restores ownership.
    if (probe === 'replacement' || probe === 'second') {
      const replace = probe === 'replacement';
      if (replace) lift();
      competing('pointerdown', pointer + 1, replace, canvas);
      competing('pointerup', pointer + 1, replace);
    } else if (probe === 'cancel') competing('pointercancel', pointer, true);
    else if (probe === 'mouse') competing('pointermove', 1, true);
    else if (probe === 'key') {
      for (const type of ['keydown', 'keyup'])
        win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code: 'KeyQ', key: 'q', repeat: false }));
    }
    expect(!!game.stick().middle).toBe(probe !== 'cancel' && probe !== 'replacement');
    frame();
    pose(1, false);
    frame();
    pose(2, false);
    return;
  }
  const faults = new Map<string, number[]>();
  const check = (ok: boolean, key: string, step: number) => {
    if (!ok) faults.set(key, [...(faults.get(key) ?? []), step]);
  };
  let terminal: ReturnType<typeof snapshot> | undefined;
  for (let step = 0; step < span; ++step) {
    const m = c.ui().handMoment!;
    expect([m.name, m.step, m.steps, state.clock.tick]).toEqual(['entrance', step, span, h1]);
    const p = snapshot();
    if (step === 0) {
      console.info('E0', JSON.stringify(p));
      if (through) {
        lift();
        expect(liftTick).toBe(tick);
      }
    }
    expect([lifted, game.stick().middle, state.stats.cards, picks(), seen(), c.ui().handDetail ?? null])
      .toEqual([true, null, 0, [], [[], []], null]);
    const lit = m.parts.cards.flatMap((v, i) => v.light > 0 && v.rise > 0 ? [214 + 212 * i] : []);
    check(JSON.stringify(rack()) === JSON.stringify(homes), 'field slots', step);
    check(p.xp === 1, 'XP', step);
    check(p.first.length === 1 && p.tools.length === 0 && !p.pair, 'first cue only, no submitted pair', step);
    check(p.cards.length === lit.length && p.cards.every(([x, , w], i) =>
      (x + w / 2) / dpr === lit[i] && w === 196 * dpr), 'column homes', step);
    if (step === span - 1) {
      expect(state.run.gateTick).toBe(hand.inputFrom);
      terminal = p;
    }
    frame();
  }
  const rest = snapshot();
  console.info('ride-landing', JSON.stringify({ motion, through, liftTick, terminal, rest, faults: Object.fromEntries(faults) }));
  expect([c.ui().handMoment?.name, state.run.gateTick, state.stats.cards, picks(), seen()])
    .toEqual(['rest', hand.inputFrom + 1, 0, [], [[], []]]);
  expect(rack()).toEqual(homes);
  expect(rest.cards.map(([x, , w]) => (x + w / 2) / dpr)).toEqual([214, 426, 638]);
  expect([rest.title.length, rest.xp, rest.first.length, rest.tools.length, rest.pair, rest.active.length])
    .toEqual([1, 1, 1, 0, false, 7]);
  expect.soft(terminal?.cards, 'last pose to rest').toEqual(rest.cards);
  expect.soft(terminal?.title, 'title home').toEqual(rest.title);
  expect.soft(terminal?.first, 'first cue home').toEqual(rest.first);
  expect.soft(Object.fromEntries(faults)).toEqual({});
  // A control flag on a fallback page is not evidence of input authority.
  // The original rider lift never picks. A separate landing at rest can.
  await choose();

  async function choose(original?: Point) {
    const p = original ?? point('card:0');
    send('pointerdown', p);
    frame();
    expect([c.ui().handMoment?.name, picks()]).toEqual(['rest', []]);
    send('pointerup', p);
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', step: 0, by: 'pick', chosen: 0 });
    const limit = ticksOf(settingNumber('level_up_choice_s'));
    const lance = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha === 1
      && i.art?.address === itemAddress('knight_lance') && !i.art.darken ? [box(i.rect)] : []);
    const gold = parsePaint(styles.focus_ring.gold)!;
    let arrival: number[] | undefined;
    for (let i = 0; i <= limit && state.run.overlay; i++) {
      if (original) {
        expect(c.ui().handMoment).toMatchObject({ step: i, steps: 24, chosen: 0 });
        expect([rack(), picks(), state.stats.cards, state.charges]).toEqual([homes, [], 0, charges]);
        if (motion === 'on') {
          const rings = page().items.flatMap(t => t.kind !== 'text' && !t.piece && t.stroke?.color === gold.color
            && t.strokeW > 0 && t.alpha * t.stroke.alpha > 0 ? [box(t.rect)] : []);
          expect(rings).toEqual([homes[1].slice(0, 4)]);
        } else if (i >= 8) {
          arrival = lance().at(-1);
          expect(arrival).toBeDefined();
        }
      }
      frame();
    }
    if (original) {
      expect(rack()).toEqual(homes);
      const seat = lance();
      expect(seat).toHaveLength(1);
      const [x, y, w, h] = seat[0], [a, b, width, height] = homes[1];
      expect(x >= a && y >= b && x + w <= a + width && y + h <= b + height).toBe(true);
      if (motion === 'off') expect(arrival).toEqual(seat[0]);
    }
    expect([c.screen().id, state.stats.cards, state.build.weapons[1]?.item]).toEqual(['hud', 1, 'knight_lance']);
    expect(picks()).toEqual([{ type: 'pick', position: 0, tick: expect.any(Number) }]);
    await saves.retry();
    console.info('ride-close', JSON.stringify({ motion, through, picks: picks(), seen: seen() }));
    expect(seen()).toEqual([[FIRST_CARD], [FIRST_CARD]]);
  }
}
