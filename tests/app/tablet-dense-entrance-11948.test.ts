// Rule 037.6: the live build stays lit once, at home, even before the first card rises.
// Same clock and renderer boundary as 11840, but stop on the very first rest submission.
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';



import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import type { Rect } from '../../src/ui/window-rule';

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

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const deal = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function picture({ items, controls }: Composed) {
  const overlaps = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
    && a.y < b.y + b.height && b.y < a.y + a.height;
  const shown = (i: Composed['items'][number]) => ({
    box: xywh(i.rect), alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip),
  });
  const slots = items.flatMap((i, n) => {
    if (i.kind === 'text' || i.piece?.part !== 'slot.hud' || i.alpha <= 0) return [];
    const over = items.slice(n + 1).filter(p => p.alpha > 0 && overlaps(i.rect, p.rect)
      && (!p.clip || overlaps(i.rect, p.clip)));
    const ranks = over.flatMap(p => p.kind !== 'text' && p.piece?.part === 'pips' && inside(p.rect, i.rect)
      ? [{ ...shown(p), state: p.piece.state }] : []);
    const art = over.flatMap(p => p.kind !== 'text' && p.art && inside(p.rect, i.rect)
      ? [{ ...shown(p), id: p.art.address, fit: p.art.fit, darken: p.art.darken }] : []);
    const covers = over.filter(p => p.kind === 'text' || !inside(p.rect, i.rect)
      || (!p.art && p.piece?.part !== 'pips')).map(shown);
    return [{ ...shown(i), ranks, art, covers }];
  });
  const clean = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i.rect] : []);
  const labels = ink('run.card.badge_new');
  const faces = controls.filter(t => !t.unseen && t.id.startsWith('card:')).map(t => {
    const b = t.drawn;
    const own = labels.filter(r => r.x >= b.x && r.x + r.width <= b.x + b.width);
    return { id: t.id, box: xywh(b), rim: own.filter(r => r.y < b.y && r.y + r.height > b.y).length,
      interior: own.filter(r => inside(r, b)).length };
  });
  return { slots, labels: labels.map(xywh), faces, lessons: [FIRST_CARD, CARD_TOOLS].map(key => ink(key).length) };
}

it.each([1, 2])('earned touch entrance keeps the combat rack through first rest at DPR%d', async k => {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: k,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024 * k, height: 768 * k, style: {}, clientWidth: 1024,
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

  try {
    game.setTextSize(100);
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.rendered!.controls.find(t => !t.unseen && t.enabled && t.id === 'menu.title.ride')!.hit;
    for (const pressed of [true, false]) {
      const e = Object.assign(new Event(pressed ? 'pointerdown' : 'pointerup', { cancelable: true }), {
        pointerType: 'touch', pointerId: 1, isPrimary: true, button: 0, buttons: pressed ? 1 : 0,
        clientX: (ride.x + ride.width / 2) * win.innerWidth / canvas.width,
        clientY: (ride.y + ride.height / 2) * win.innerHeight / canvas.height,
      });
      Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
      (pressed ? canvas : win).dispatchEvent(e);
    }

    function sample() {
      const s = c.state()!, m = c.ui().handMoment;
      return structuredClone({ render: sink.renders, phase: m?.name, step: m?.step, steps: m?.steps,
        gate: s.run.gateTick, pair: c.handSubmittedPair(), shares: m?.parts.cards.map(v => [v.light, v.rise]),
        build: { tick: s.clock.tick, weapons: s.build.weapons.map(w => [w.item, w.rank]),
          relics: s.build.relics.map(r => [r.item, r.rank]), cards: s.stats.cards, charges: s.charges,
          picks: c.replay()!.inputs.filter(i => i.type === 'pick' || i.type === 'reroll') },
        ...picture(sink.rendered!) });
    }
    const history: ReturnType<typeof sample>[] = [];
    let hud: ReturnType<typeof picture> | undefined, hudRender = -1;
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const phase = c.ui().handMoment?.name;
      if (phase === 'entrance' || phase === 'rest') history.push(sample());
      else if (!history.length && c.screen().id === 'hud') {
        hud = picture(sink.rendered!);
        hudRender = sink.renders;
      }
      if (phase === 'rest') break;
    }
    const state = c.state()!, h = state.run.overlay, layout = c.layout();
    const viewport = [c.window().touch, c.window().deviceScale, layout.family, layout.pxPerUnit,
      layout.widthPx, layout.heightPx, c.store.textSizePct(), c.options().reduceMotion];
    const earned = h?.kind === 'hand' ? [h.handNo, h.op, h.level, h.cards.map(v => v.item), h.inputFrom] : null;
    console.log('raw11948', JSON.stringify({ k, viewport, earned, hudRender, hud, history }));

    const homes = [104, 154].flatMap(y => Array.from({ length: 6 }, (_, j) => [10 + 48*j, y, 44, 44].map(v => v*k)));
    const reference = hud?.slots ?? [];
    const faults = new Map<string, string[]>();
    function check(label: string, stage: string, ok: boolean) {
      if (!ok) faults.set(label, [...(faults.get(label) ?? []), stage]);
    }
    const clear = (v: { alpha: number; clear: boolean }) => v.alpha === 1 && v.clear;
    const rack = (slots: typeof reference, stage: string) => {
      check('12 HUD homes once', stage, same(slots.map(s => s.box), homes));
      check('opaque unobscured gear', stage, slots.length === 12 && slots.every(s =>
        clear(s) && !s.covers.length && s.ranks.every(clear) && s.art.every(clear)));
      check('rank one only in weapon one', stage, same(slots.map(s => s.ranks.map(r => r.state)),
        homes.map((_, i) => i ? [] : ['diamond filled', ...Array(4).fill('diamond empty')])));
      check('Greatsword at home only', stage, same(slots.flatMap(s => s.art), [{
        box: [14,108,36,36].map(v => v*k), alpha: 1, clear: true, id: itemAddress('greatsword'), fit: 'contain', darken: 0,
      }]));
      check('identical to combat submission', stage, same(slots, reference));
    };
    rack(reference, 'HUD');
    for (const [n, s] of history.entries()) {
      const rest = n === 48, stage = rest ? 'rest' : String(n);
      const count = [24,29,34].filter(from => n >= from).length;
      check('moment', stage, same([s.phase, s.step, s.steps], rest ? ['rest', null, null] : ['entrance', n, 48]));
      check('lessons', stage, same(s.lessons, [1, Number(rest)]) && s.pair === rest);
      check('one New per rising face', stage, s.labels.length === count && s.faces.length === count
        && s.faces.every((f, i) => f.id === 'card:' + i && f.rim === 1 && f.interior === 0));
      check('unchanged build and clock', stage, same(s.build, history[0]!.build) && !s.build.picks.length);
      rack(s.slots, stage);
    }
    console.log('summary11948', JSON.stringify({ k, faults: [...faults], counts: history.map(s =>
      [s.phase, s.step, s.slots.length, s.labels.length, ...s.lessons, s.pair, s.gate]) }));
    expect.soft(COMMITTED_FAULTS).toEqual([]);
    expect.soft(viewport).toEqual([true, k, 'ipad', k, 1024*k, 768*k, 100, false]);
    expect.soft(earned?.slice(0, 4)).toEqual([1, 1, 2, deal]);
    expect.soft(history).toHaveLength(49);
    expect.soft(history.map(s => s.gate).filter((_, i) => [0,30,47,48].includes(i))).toEqual([621,624,641,642]);
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
