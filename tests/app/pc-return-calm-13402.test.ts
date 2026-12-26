// 037:14. With motion reduced, the second natural deal must show the actual
// equipment and light the receiving slot, not a sample strip. Use the same
// renderer boundaries as pc-return-default-13327; observe only submitted pages.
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
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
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

const gold = parsePaint(styles.focus_ring.gold)!;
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
  // A promise of slotLit is not light. Count the actual bare gold strokes,
  // including those landing on a foreign rack. Check that later ink cannot
  // paint across the four edges of the receiving stroke.
  const rings = items.flatMap((i, j) => i.kind === 'rect' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0
    ? [{ box: i.rect, fill: i.fill, stroke: i.stroke, width: i.strokeW, alpha: i.alpha,
      clear: visible(i) && !i.clip && !items.slice(j + 1).some(k => k.alpha > 0 && k.rect.x < i.rect.x + i.rect.width
        && k.rect.x + k.rect.width > i.rect.x && k.rect.y < i.rect.y + i.rect.height && k.rect.y + k.rect.height > i.rect.y) }] : []);
  const title = lines('run.card.title').filter(visible).map(i => [...box(i.rect), i.sizePx]);
  return { faces, rings, title, labels: labels.length, tips, plates: plates.length, art, filled,
    clear: slots.every(i => i.alpha === 1 && visible(i)), slots: slots.map(i => ({ ...i.rect })) };
}

const box = (r: Rect) => [r.x, r.y, r.width, r.height];
// The replay crosses a structured-clone boundary. Compare values in the
// same realm without depending on which property was inserted first.
const same = (a: unknown, b: unknown) => isDeepStrictEqual(structuredClone(a), structuredClone(b));

it('PC100 Reduce Motion: after Curse the earned Bell fades on its card and lights W3', async () => {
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
    // No seeded run, saved preference, settings setter or direct act. Tab
    // brings a row that is initially below the scroll window into view.
    async function tap(code: string) {
      key(code);
      key(code, 'keyup');
      await game.draw();
      frame();
    }
    async function focus(id: string) {
      for (let n = 0; n < 60; n++) {
        if (game.focus() === id && sink.rendered!.controls.some(k => k.id === id && !k.unseen && k.enabled)) return;
        await tap('Tab');
      }
      throw Error('No visible keyboard target ' + id + ' on ' + c.screen().moment);
    }
    expect([c.screen().id, c.store.textSizePct(), c.options().reduceMotion]).toEqual(['title', pct, false]);
    await tap('KeyG');
    const more = 'setting:reduce_motion:more';
    for (let n = 0; n < 6 && !sink.rendered!.controls.some(k => k.id === more); n++) await tap('KeyE');
    expect(c.screen().id).toBe('settings');
    await focus(more);
    await tap('Enter');
    expect([c.store.setting('reduce_motion'), c.options().reduceMotion, c.flashing()]).toEqual(['on', true, 'reduced']);
    await tap('Escape');
    expect(c.screen().id).toBe('title');
    await focus('menu.title.ride');
    key('Enter');
    key('Enter', 'keyup');

    const span = ticksOf(settingNumber('level_up_reduce_motion_input_opens_s'));
    const start = ticksOf(settingNumber('level_up_heading_from_s'));
    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, start, fade, choice]).toEqual([24, 5, 9, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const shot = () => sample(sink.rendered!, layout.safe);
    const faults = new Map<string, number[]>();
    const expected: ReturnType<typeof picks> = [];
    const gear = ['greatsword', 'blight_curse', 'thunder_bell'];
    const rack = [63, 103.5].flatMap(y => [10, 49, 88, 127, 166, 205].map(x => [x, y, 36, 36]));
    const reach = async (no: number, ids: string[]) => {
      let combat: ReturnType<typeof shot> | undefined;
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (state && !hand && c.screen().id === 'hud') combat = shot();
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, ids, no - 1, false, 1, pct, true, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        if (!combat) throw Error('No prior combat submit');
        return { state, combat };
      }
      throw Error('Missing earned hand ' + no);
    };

    for (const [no, ids, chosen, wait, hold] of [[1, first, 1, 5, 14], [2, second, 0, 3, 7]] as const) {
      const { state, combat } = await reach(no, ids);
      const homes = combat.slots;
      expect(homes.map(box)).toEqual(rack);
      const target = homes[no]!, selected = ids[chosen]!;
      const tick = state.clock.tick, entry = state.run.gateTick, hand = state.run.overlay;
      if (hand?.kind !== 'hand') throw Error('Lost the deal');
      const changes = () => [state.build.weapons, state.build.relics, state.charges, state.stats.cards];
      const before = structuredClone(changes()), replay = c.replay()!;
      const weapons = () => state.build.weapons.map(w => [w.item, w.rank]);
      const equipped = gear.slice(0, no);
      const worn = (p: ReturnType<typeof shot>) => equipped.map(id => p.art(id));
      const prior = worn(combat);
      expect(weapons()).toEqual(equipped.map(id => [id, 1]));
      expect(picks()).toEqual(expected);
      const check = (phase: string, n: number, reason: string, ok: boolean) => {
        const key = 'H' + no + ' ' + phase + ' ' + reason;
        if (!ok) faults.set(key, [...(faults.get(key) ?? []), n]);
      };
      const frames: unknown[] = [];
      const resting = new Map<string, number[]>();
      let title: number[][] | undefined;
      function audit(phase: string, n: number, light: number) {
        const p = shot(), m = c.ui().handMoment!;
        const ok = (why: string, pass: boolean) => check(phase, n, why, pass);
        const choosing = phase === 'choice';
        const exposed = light > 0 ? ids : [];
        if (p.title.length) title ??= p.title;
        ok('heading size', m.stage.words ? p.title.length === 1 && same(p.title, title) : !p.title.length);
        ok('card set', same(p.faces.map(f => f.name), exposed.map(id => 'card ' + id)));
        ok('New total', p.labels === exposed.length);
        for (const [i, id] of ids.entries()) {
          const face = p.faces.find(f => f.name === 'card ' + id);
          const art = p.art(id);
          if (light > 0) {
            ok(id + ' New', !!face && face.labels === 1 && face.rim === 1 && !face.inner);
            ok(id + ' face', !!face && face.id === 'card:' + i && face.pips === 5 && inside(face.box, layout.safe));
            if (face && art[0]) {
              const geometry = [...box(face.box), ...box(art[0].box)];
              if (!resting.has(id)) resting.set(id, geometry);
              ok(id + ' stationary', same(geometry, resting.get(id)) && inside(art[0].box, face.box));
            }
          }
          ok(id + ' art fade', art.length === Number(light > 0)
            && (!light || Math.abs(art[0]!.alpha - light) < 1e-6));
        }
        ok('6+6', p.clear && same(p.slots.map(box), rack));
        ok('gear', same(worn(p), prior) && equipped.every((id, i) => {
          const a = p.art(id);
          return a.length === 1 && a[0]!.bright && inside(a[0]!.box, homes[i]!) && p.filled(homes[i]!) === 1;
        }));
        ok('empty seat', p.filled(target) === 0);
        ok('slot light', same(p.rings, choosing ? [{ box: target, fill: null, stroke: gold,
          width: styles.focus_ring.gold_w * layout.scale, alpha: 1, clear: true }] : []));
        ok('calm', m.parts.flight === null && m.parts.slotLit === choosing && m.parts.pipBreath === null
          && m.parts.sparks === null && m.parts.ring === null && m.parts.raysTurn === null
          && m.parts.roll === 1 && (!m.stage.words || m.stage.words.scale === 1)
          && m.parts.cards.every(k => k.pulse === null && k.fall === 0 && k.rise === 1 && Math.abs(k.light - light) < 1e-6));
        const teaching = no === 1 && !choosing;
        ok('lessons', same(p.tips, teaching ? [1, 1] : [0, 0]) && p.plates === (teaching ? 2 : 0));
        ok('credit', same(seen(), no === 1 ? [] : pair));
        ok('unspent', state.run.overlay === hand && same(changes(), before)
          && state.clock.tick === tick && same(c.replay()!.inputs, replay.inputs));
        frames.push([phase, n, state.run.gateTick, state.clock.tick, p.labels, p.faces.map(f => [f.name, f.rim, f.inner]),
          p.tips, c.handSubmittedPair(), p.art(selected), p.rings, p.slots.map(box), worn(p)]);
      }

      for (let step = 0; step <= span + wait; step++) {
        if (step) frame();
        const m = c.ui().handMoment!;
        if (step < span) expect(m).toMatchObject({ name: 'entrance', step, steps: span });
        else expect(m.name).toBe('rest');
        audit(step < span ? 'rise' : 'rest', step, Math.min(1, Math.max(0, step - start) / fade));
      }
      if (no === 1) expect(c.handSubmittedPair()).toBe(true);
      const press = state.run.gateTick, code = 'Digit' + (chosen + 1);
      expect(press).toBeGreaterThanOrEqual(hand.inputFrom);
      key(code);
      for (let n = 1; n <= hold; n++) {
        frame();
        expect(c.ui().handMoment?.name).toBe('rest');
        audit('held', n, 1);
      }
      const gate = state.run.gateTick, frozen = c.replay()!;
      check('held', hold, 'timing', gate === press + hold && press === hand.inputFrom + wait + 1);
      key(code, 'keyup');
      for (let n = 0; n < choice; n++) {
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step: n, steps: choice, chosen, by: 'pick' });
        expect(m.before?.map(k => k.item)).toEqual(ids);
        audit('choice', n, Math.max(0, 1 - n / fade));
        check('choice', n, 'frozen', state.run.gateTick === gate && same(c.replay(), frozen));
      }
      frame();
      const hud = shot(), art = hud.art(selected);
      expected.push({ type: 'pick', position: chosen, tick: gate });
      const returned = c.replay()!;
      check('hud', choice, 'grant', same([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick,
        state.run.gateTick, state.stats.cards, state.charges, weapons(), state.build.relics, picks()],
        ['hud', null, null, tick + 1, gate + 1, no, before[2], gear.slice(0, no + 1).map(id => [id, 1]), [], expected]));
      check('hud', choice, 'inputs', same(returned.inputs, [...frozen.inputs, expected[no - 1]]));
      check('hud', choice, 'credit', same(seen(), pair));
      check('hud', choice, 'rack', hud.clear && same(hud.slots.map(box), rack) && same(worn(hud), prior)
        && !hud.rings.length && !hud.faces.length && !hud.labels);
      check('hud', choice, 'seat W' + (no + 1), art.length === 1 && art[0]!.bright && inside(art[0]!.box, target)
        && art[0]!.box.width < target.width && hud.filled(target) === 1);
      console.log('PC13402', JSON.stringify({ no, entry, tick, from: hand.inputFrom, press, gate, target, prior,
        hud: [state.run.gateTick, state.clock.tick, hud.slots, art, weapons(), returned.inputs, seen()] }));
      console.log('submits', JSON.stringify(frames));
    }
    console.log('mismatches', JSON.stringify(Object.fromEntries(faults)));
    expect(Object.fromEntries(faults)).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
