// PC125 stops at rest. At default size a real second quick pick can return
// to the sample strip, despite a correct grant. Observe render, not show.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { isDeepStrictEqual } from 'node:util';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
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

const pair = [FIRST_CARD, CARD_TOOLS];
const width = 960, height = 540, pct = 100;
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
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id)).map(i =>
    ({ box: { ...i.rect }, alpha: i.alpha, bright: visible(i) && i.alpha === 1 && i.art!.darken === 0 }));
  const filled = (slot: Rect) => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, slot)).length;
  return { faces, labels: labels.length, tips, plates: plates.length, art, filled,
    clear: slots.every(i => i.alpha === 1 && visible(i)), slots: slots.map(i => ({ ...i.rect })) };
}

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
// The replay crosses a structured-clone boundary. Compare values in the
// same realm without depending on which property was inserted first.
const same = (a: unknown, b: unknown) => isDeepStrictEqual(structuredClone(a), structuredClone(b));

it('PC100 keyboard: the earned Bell keeps one New and flies to W3 after Blight Curse', async () => {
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
    const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    const land = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
    expect([fly, fall, land]).toEqual([8, 9, 23]);
    const faults = new Map<string, number[]>();
    const rows: unknown[] = [];
    const expected: ReturnType<typeof picks> = [];
    const gear = ['greatsword', 'blight_curse', 'thunder_bell'];
    const reach = async (no: number, ids: string[]) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, ids, no - 1, false, 1, pct, false, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };

    for (const [no, ids, chosen, wait, hold] of [[1, first, 1, 5, 14], [2, second, 0, 3, 7]] as const) {
      const state = await reach(no, ids);
      const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
        .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
          const [x, y, width, height] = e.box! as [number, number, number, number];
          return pinnedRect(layout, { x, y, width, height }, 'top_left');
        });
      expect(homes).toHaveLength(12);
      expect(homes.every((s, j) => s.x === homes[j % 6].x && s.y === homes[j < 6 ? 0 : 6].y
        && (!(j % 6) || s.x > homes[j - 1].x)) && homes[6].y > homes[0].y).toBe(true);
      const tick = state.clock.tick, entry = state.run.gateTick;
      const changes = () => [state.build.weapons, state.build.relics, state.charges, state.stats.cards];
      const before = structuredClone(changes()), replay = c.replay()!;
      const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
      const equipped = gear.slice(0, no);
      const worn = (p: ReturnType<typeof shot>) => equipped.map(id => p.art(id));
      const check = (phase: string, n: number, reason: string, ok: boolean) => {
        const key = 'H' + no + ' ' + phase + ' ' + reason;
        if (!ok) faults.set(key, [...(faults.get(key) ?? []), n]);
      };
      check('entry', 0, 'G/T', same([entry, tick], no === 1 ? [555, 555] : [1371, 1331]));
      expect(weapons()).toEqual(equipped.map(id => [id, 1]));
      expect(picks()).toEqual(expected);

      function audit(phase: string, n: number, eligible: number[]) {
        const p = shot(), ui = c.ui();
        const ok = (why: string, pass: boolean) => check(phase, n, why, pass);
        // After the fall the sole surviving row may be enumerated as
        // card:0 even for Digit2. Match the offer, not its new ordinal.
        ok('card set', same(p.faces.map(f => f.name), eligible.map(i => 'card ' + ids[i])));
        if (phase !== 'choice') ok('controls', same(p.faces.map(f => f.id), eligible.map(i => 'card:' + i)));
        ok('New total', p.labels === eligible.length);
        for (const i of eligible) {
          const f = p.faces.find(t => t.name === 'card ' + ids[i]);
          if (phase === 'choice') ok(ids[i] + ' column', !!f && Math.abs(cx(f.box) - cx(held.faces[i].box)) < 1e-6);
          ok(ids[i] + ' New', !!f && f.labels === 1 && f.rim === 1 && !f.inner);
        }
        ok('6+6', p.clear && same(p.slots.map(box), homes.map(box)));
        ok('equipped', worn(p).every((a, i) => a.length === 1 && a[0].bright && inside(a[0].box, homes[i])));
        // At default text both plates fit from the first frame.
        const tips = no === 2 || phase === 'choice' ? [0, 0] : [1, 1];
        ok('lessons', same(p.tips, tips) && p.plates === tips[0] + tips[1]);
        ok('lesson credit', seen().length === (no === 1 ? 0 : 2));
        ok('no early award', same(changes(), before) && state.clock.tick === tick && same(c.replay()!.inputs, replay.inputs));
        ok('empty seat', !p.filled(homes[no]));
        rows.push([no, phase, n, state.run.gateTick, state.clock.tick, ui.handFocus, ui.handChain,
          p.labels, p.faces.map(f => [f.id, f.rim, f.inner, f.box.y]), p.tips, c.handSubmittedPair()]);
        return p;
      }

      for (let step = 0; step <= span + wait; step++) {
        if (step) frame();
        const m = c.ui().handMoment!;
        if (step < span) expect(m).toMatchObject({ name: 'entrance', step, steps: span });
        else expect(m.name).toBe('rest');
        const phase = step < span ? 'rise' : 'rest';
        const p = audit(phase, step, [0, 1, 2].filter(i => step > [23, 28, 33][i]));
        if (no === 2) for (const [i, f] of p.faces.entries()) {
          const r = f.box;
          check(phase, step, 'face ' + i, same([f.name, f.pips, r.x, r.width, r.height],
            ['card ' + ids[i], 5, 127.25 + i * 238.5, 228.5, 210.5]));
          const start = settingNumber('level_up_cards_from_s') + i * settingNumber('level_up_card_gap_s');
          const from = ticksOf(start), end = ticksOf(start + settingNumber('level_up_card_rise_s'));
          const rise = Math.min(1, (step - from) / (end - from));
          check(phase, step, 'rise ' + i, Math.abs(m.parts.cards[i].rise - rise) < 1e-10
            && (rise === 1 ? r.y === 214.25 : r.y > 214.25));
        }
      }
      if (no === 1) expect(c.handSubmittedPair()).toBe(true);
      const ready = shot(), kept = worn(ready), code = 'Digit' + (chosen + 1);
      const selected = ids[chosen];
      const press = state.run.gateTick;
      key(code);
      for (let n = 1; n <= hold; n++) {
        frame();
        expect(c.ui().handMoment?.name).toBe('rest');
        const p = audit('held', n, [0, 1, 2]);
        check('held', n, 'focus', same(c.ui().handFocus, { card: 0 }));
        check('held', n, 'rack', same(p.slots, ready.slots) && same(worn(p), kept));
      }
      const held = shot(), origin = held.art(selected);
      expect(origin).toHaveLength(1);
      const start = origin[0].box;
      expect(inside(start, held.faces[chosen].box)).toBe(true);
      const gate = state.run.gateTick, frozen = c.replay()!;
      check('keys', 0, 'G down/up', same([press, gate], no === 1 ? [581, 595] : [1395, 1402]));
      const path = new Map<number, Rect>();
      key(code, 'keyup');
      for (let n = 0; n < choice; n++) {
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step: n, steps: choice, chosen, by: 'pick' });
        expect(m.before?.map(k => k.item)).toEqual(ids);
        const p = audit('choice', n, n < fall ? [0, 1, 2] : [chosen]);
        const ok = (why: string, pass: boolean) => check('choice', n, why, pass);
        ok('frozen', state.run.gateTick === gate && same(c.replay(), frozen));
        ok('pre-pick slots', same(p.slots, ready.slots));
        ok('kept art', same(worn(p), kept));
        const images = p.art(selected), source = Number(m.parts.cards[chosen].light > 0);
        ok('image count', images.length === source + Number(n >= fly));
        if (source) ok('stationary art', !!images[0] && box(start).every((v, j) =>
          Math.abs(v - box(images[0].box)[j]) < 1e-6));
        if (n >= fly) {
          const cue = images[source];
          ok('bright cue', !!cue?.bright);
          if (cue) path.set(n, cue.box);
        }
        rows.push([no, n, images, p.slots, worn(p)]);
      }
      frame();
      const hud = shot(), art = hud.art(selected), to = art[0]?.box;
      expected.push({ type: 'pick', position: chosen, tick: gate });
      const returned = c.replay()!;
      check('hud', choice, 'grant', same([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick,
        state.run.gateTick, state.stats.cards, state.charges, weapons(), state.build.relics, picks()],
        ['hud', null, null, tick + 1, gate + 1, no, before[2], gear.slice(0, no + 1).map(id => [id, 1]), [], expected]));
      check('hud', choice, 'inputs', same(returned.inputs, [...frozen.inputs, expected[no - 1]]));
      check('hud', choice, 'pair', same(seen().slice().sort(), pair.slice().sort()));
      check('hud', choice, 'rack', hud.clear && same(hud.slots, ready.slots) && same(worn(hud), kept));
      check('hud', choice, 'seat W' + (no + 1), art.length === 1 && art[0].bright && inside(to, homes[no])
        && to.width < homes[no].width && hud.filled(homes[no]) === 1);
      // Measure the destination from the first combat submit, not a layout
      // projection or the branch which decided where to fly.
      for (let n = fly; n <= land; n++) {
        const r = path.get(n), t = (n - fly) / (land - fly), share = t * t * (3 - 2 * t);
        check('choice', n, 'route', !!r && !!to && box(r).every((v, j) =>
          Math.abs(v - (box(start)[j] + (box(to)[j] - box(start)[j]) * share)) < 1e-6));
      }
      check('choice', land, 'exact landing', !!path.get(land) && !!to && same(box(path.get(land)!), box(to)));
      console.log('PC13327', JSON.stringify({ no, entry, tick, press, gate, start, held: held.faces,
        ready: ready.slots, kept, path: [...path], art, weapons: weapons(), inputs: returned.inputs, seen: seen() }));
    }
    console.log('submissions', JSON.stringify(rows));
    console.log('mismatches', JSON.stringify(Object.fromEntries(faults)));
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
