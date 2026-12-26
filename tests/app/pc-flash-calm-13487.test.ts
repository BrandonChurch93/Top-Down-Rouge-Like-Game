// At Text 150 the same effective Reduced word describes two distinct
// preferences. Compare what the app submitted with the ordinary presenter
// for that very frame. Never install the comparison page or a receipt.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { compose, parsePaint, type Composed } from '../../src/ui/compose';
import { nameOf, words } from '../../src/ui/words';
import { COMMITTED, COMMITTED_FAULTS, wellOf } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { loadedLayout } from '../../src/ui/layouts';
import type { Rect } from '../../src/ui/window-rule';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { bound } from '../../src/ui/bound';
import { overRide } from '../../src/app/title-art';
import { HAND_STANDARD } from '../../src/ui/flow';
import { iconWidth } from '../../src/ui/beside';
import styles from '../../src/data/ui/styles.json';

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
const width = 960, height = 540, pct = 150;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const gold = parsePaint(styles.focus_ring.gold)!;

function readPage({ items }: Composed, safe: Rect) {
  const clear = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const plates = ink.filter(i => i.piece?.part === 'plate.lesson' && clear(i));
  const tips = pair.map(k => items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(k)) && clear(i) && plates.some(p => inside(i.rect, p.rect))).length);
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final')
    .map(i => i.rect);
  const faces = ink.filter(i => i.piece?.part.startsWith('card.frame.')).map(i => i.rect);
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id) && clear(i))
    .map(i => ({ box: i.rect, alpha: i.alpha }));
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0)
    .map(i => ({ box: i.rect, width: i.strokeW, alpha: i.alpha * i.stroke!.alpha, clear: clear(i) }));
  return { tips, slots, faces, rings, curse: art(first[1]), bell: art(second[0]) };
}

type Flash = 'on' | 'reduced' | 'off';
const stamp = (p: Composed) => JSON.stringify([p.items, p.controls]);

async function ride(calm: boolean, stored: Flash) {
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
    c.store.setSetting('flashing', stored);
    c.setReduceMotion(calm ? 'on' : 'off');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');

    const effective = calm && stored === 'on' ? 'reduced' : stored;
    const setting = () => expect([c.store.setting('flashing'), c.flashing(), c.options().reduceMotion])
      .toEqual([stored, effective, calm]);
    const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice]).toEqual([calm ? 24 : 48, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k)).sort();
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    const shot = () => readPage(sink.rendered!, layout.safe);
    const { id, moment } = HAND_STANDARD;
    const sibling = (key: string) => loadedLayout(id, key, 'computer', pct);
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        const previous = sink.rendered, field = c.screen().id === 'hud';
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        if (!field || !previous) throw Error('Missing preceding field');
        setting();
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.ui().lesson?.device,
          state.xp.handQueue.length, firstHandLesson(state, c.ui())?.keys])
          .toEqual([no, 1, no === 1 ? first : second, no - 1, false, 1, pct, 'keys', 0, pair.slice(no - 1)]);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return { state, hand, rack: readPage(previous, layout.safe) };
      }
      throw Error('Missing earned hand ' + no);
    };

    const route = [], differences: string[] = [];
    let comparisons = 0;
    for (const no of [1, 2]) {
      const { state, hand, rack } = await reach(no);
      const tick = state.clock.tick, index = no === 1 ? 1 : 0, digit = 'Digit' + (index + 1);
      const before = gear(), prior = picks(), charges = structuredClone(state.charges);
      const expected = no === 1 ? [1, 0] : [0, 1];
      expect([prior.length, before.length, rack.slots.length, seen()]).toEqual([no - 1, no, 12, pair.slice(0, no - 1)]);
      const frozen = () => {
        setting();
        expect([state.clock.tick, state.stats.cards, state.charges, picks(), gear(), seen(), c.ui().lesson?.device])
          .toEqual([tick, no - 1, charges, prior, before, pair.slice(0, no - 1), 'keys']);
      };
      // Recompose without Portico. This is a live hand on both sides,
      // including its true dim, effective flashing and current cue shares.
      const compare = (stage: string) => {
        const page = sink.rendered!, ui = c.ui();
        expect([c.screen().id, c.screen().moment, c.state() === state, state.run.overlay?.kind === hand.kind])
          .toEqual([id, moment, true, true]);
        const file = overRide(bound(id, sibling(moment)!, state, ui, true, sibling, c.view(), c.flashing(), 'presenter', false));
        const ordinary = compose(file, layout, { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
          deviceScale: 1, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
          iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
        const same = stamp(page) === stamp(ordinary);
        comparisons++;
        if (!same) differences.push(stage);
        if (stored !== 'on') expect(same, stored + ' ' + stage + ' should retain ordinary binding').toBe(true);
        else if (stage === 'E' + (span - 1) || stage === 'C0') {
          // Witness an actual change in the row itself, not a serialization
          // difference or unrelated decorations elsewhere on the page.
          expect(readPage(page, layout.safe).faces).not.toEqual(readPage(ordinary, layout.safe).faces);
        }
        const sample = readPage(page, layout.safe);
        expect([sample.slots, sample.curse]).toEqual([rack.slots, rack.curse]);
        return sample;
      };
      let incoming: Rect[] = [];
      for (let step = 0; step < span; step++) {
        if (step) frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: span });
        frozen();
        if (no === 2) {
          const p = compare('E' + step);
          if (step === span - 1) {
            expect(p.faces).toHaveLength(3);
            incoming = p.faces;
          }
        }
      }
      frame();
      frozen();
      const rest = shot();
      expect([c.ui().handMoment?.name, rest.tips, rest.faces.length]).toEqual(['rest', expected, 3]);
      if (no === 2 && stored === 'on' && calm) expect(incoming).toEqual(rest.faces);
      key(digit);
      frame();
      frozen();
      const held = shot();
      expect([c.ui().handMoment?.name, held.tips, held.faces]).toEqual(['rest', expected, rest.faces]);
      const gate = state.run.gateTick;
      key(digit, 'keyup');
      let landing: Rect | undefined;
      for (let step = 0; step < choice; step++) {
        frame();
        frozen();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step, steps: choice, by: 'pick', chosen: index });
        expect([state.run.gateTick, m.parts.slotLit, m.before?.map(k => k.item)])
          .toEqual([gate, calm, no === 1 ? first : second]);
        if (no !== 2) continue;
        const p = compare('C' + step);
        expect(p.tips).toEqual([0, 0]);
        if (calm) expect(m.parts.flight).toBeNull();
        if (stored !== 'on') continue;
        if (step === 0) expect(p.faces).toEqual(held.faces);
        if (calm) {
          expect(p.rings).toEqual([{ box: rack.slots[2], width: styles.focus_ring.gold_w * layout.scale,
            alpha: gold.alpha, clear: true }]);
          const visible = step < ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
          expect(p.faces).toEqual(visible ? held.faces : []);
          expect(p.bell.map(k => k.box)).toEqual(visible ? [held.bell[0].box] : []);
        } else {
          if (step === 8) {
            expect(p.bell).toHaveLength(2);
            expect(p.bell[1].alpha).toBe(1);
            for (const k of ['x', 'y', 'width', 'height'] as const)
              expect(p.bell[1].box[k]).toBeCloseTo(held.bell[0].box[k], 9);
          }
          if (step === choice - 1) landing = p.bell.at(-1)?.box;
        }
      }
      frame();
      const hud = shot(), seated = no === 1 ? hud.curse : hud.bell;
      const grant = no === 1 ? first[1] : second[0];
      expect([c.screen().id, state.run.overlay, state.clock.tick, state.run.gateTick, state.stats.cards,
        state.charges, gear(), state.build.relics, picks(), seen(), hud.slots, seated.length])
        .toEqual(['hud', null, tick + 1, gate + 1, no, charges, [...before, [grant, 1]], [],
          [...prior, { type: 'pick', position: index, tick: gate }], pair.slice(0, no).sort(), rack.slots, 1]);
      expect(seated[0].alpha === 1 && inside(seated[0].box, hud.slots[no])).toBe(true);
      if (no === 2 && stored === 'on' && !calm) expect(landing).toEqual(seated[0].box);
      route.push({ tick, gate, before, gear: gear(), picks: picks(), credits: seen(), tips: held.tips,
        seated, slots: hud.slots });
    }
    expect(comparisons).toBe(span + choice);
    if (stored === 'on') {
      expect(differences.some(s => s.startsWith('E'))).toBe(true);
      expect(differences.some(s => s.startsWith('C'))).toBe(true);
    }
    console.log('PC13487', JSON.stringify({ calm, stored, effective, comparisons, differences, route }));
    return route;
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}

async function paired(calm: boolean) {
  const on = await ride(calm, 'on');
  expect(await ride(calm, 'reduced')).toEqual(on);
  expect(await ride(calm, 'off')).toEqual(on);
}

it('PC150 keyboard calm: distinguish stored flashing at the earned second hand', () => paired(true), 90000);
it('PC150 keyboard full: distinguish stored flashing at the earned second hand', () => paired(false), 90000);
