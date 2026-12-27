// Unlike the idle opening in 15069, keep a real steering contact across
// unlock. Compare what the renderer received, not just the active layout.
import '../ui/fit/limit-loop';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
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

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];
const pair = [FIRST_CARD, CARD_TOOLS];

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
    return [{ ...shown(i), contents: over.map(p => p.kind === 'text' ? p.text : p.art?.address ?? p.piece?.state) }];
  });
  const clean = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i.rect] : []);
  const labels = ink('run.card.badge_new');
  const faces = controls.filter(t => !t.unseen && t.id.startsWith('card:')).map(t => {
    const b = t.drawn;
    const own = labels.filter(r => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rows = items.flatMap(i => {
      if (i.kind !== 'text' || i.alpha * i.color.alpha <= 0 || !inside(i.rect, b)) return [];
      return [[clean(i.text), i.sizePx, i.rect.x - b.x, Math.round((i.rect.y - b.y) * 1e4)]];
    });
    const pips = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
      && inside(i.rect, b) ? [i.piece.state] : []);
    const art = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.art && inside(i.rect, b)
      ? [[i.art.address, i.rect.x - b.x, Math.round((i.rect.y - b.y) * 1e4), i.rect.width, i.rect.height]] : []);
    return { id: t.id, rows, pips, art, box: xywh(b), rim: own.filter(r => r.y < b.y && r.y + r.height > b.y).length,
      interior: own.filter(r => inside(r, b)).length };
  });
  const plates = items.flatMap(i => i.kind !== 'text' && i.piece?.part === 'plate.lesson'
    && i.alpha === 1 && (!i.clip || inside(i.rect, i.clip)) ? [i.rect] : []);
  const cues = pair.map(key => items.flatMap(i => {
    if (i.kind !== 'text' || i.alpha * i.color.alpha <= 0 || i.sizePx <= 0
        || clean(i.text) !== clean(words(key))) return [];
    return [{ ...shown(i), lines: i.told ?? [i.text], size: i.sizePx,
      panels: plates.filter(p => inside(i.rect, p)).map(xywh) }];
  }));
  const targets = controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')))
    .map(t => ({ id: t.id, drawn: xywh(t.drawn), hit: xywh(t.hit) }));
  const pieces = (part: string) => items.flatMap(i => i.kind !== 'text' && i.alpha > 0
    && i.piece?.part === part ? [xywh(i.rect)] : []);
  const tools = controls.filter(t => !t.unseen && t.id.startsWith('run.card.tool_')).map(t => {
    const ink = items.filter(i => i.kind !== 'text' && i.piece && i.alpha > 0 && overlaps(i.rect, t.drawn)
      && i.rect.width <= t.drawn.width && i.rect.height <= t.drawn.height);
    return { id: t.id, box: xywh(t.drawn), alpha: Math.max(...ink.map(i => i.alpha)) };
  });
  return { slots, cues, faces, labels: labels.map(xywh), title: ink('run.card.title').map(xywh),
    targets, tools, xp: pieces('bar.xp.track'), banner: pieces('header.plate'), sprigs: pieces('panel.crest') };
}

it('keeps the native first deal through a steering lift and takes only the next Lance tap', async () => {
  const k = 2;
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

  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', pointerId: number, clientX: number, clientY: number) {
    const event = Object.assign(new Event(type, { cancelable: true }), {
      pointerType: 'touch', pointerId, isPrimary: true, button: type === 'pointermove' ? -1 : 0,
      buttons: type === 'pointerup' ? 0 : 1, clientX, clientY,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (type === 'pointerup' ? 2 : 1) });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(event);
    expect(c.halted()).toBe(false);
  }

  try {
    game.setTextSize(100);
    c.setReduceMotion('off');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect(COMMITTED_FAULTS).toEqual([]);
    send('pointerdown', 1, 252, 326);
    send('pointerup', 1, 252, 326);
    const moves = [[8, 225, 575], [10, 337, 575], [172, 130, 667], [220, 180, 460],
      [229, 102, 571], [345, 324, 516], [390, 282, 466]] as const;
    let sent = 0;
    let hud: ReturnType<typeof picture> | undefined;
    let hudRender = -1;
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment) break;
      if (c.screen().id === 'hud') {
        const move = moves[sent];
        if (move && c.state()!.clock.tick >= move[0]) {
          send(sent++ ? 'pointermove' : 'pointerdown', 2, move[1], move[2]);
        }
        hud = structuredClone(picture(sink.rendered!));
        hudRender = sink.renders;
      }
    }
    const state = c.state()!, h = state.run.overlay, layout = c.layout();
    if (!hud || h?.kind !== 'hand') throw new Error('Expected combat followed by a live hand');
    expect([c.window().touch, c.window().deviceScale, layout.family, layout.pxPerUnit,
      layout.widthPx, layout.heightPx, c.store.textSizePct(), c.options().reduceMotion, c.ui().lesson?.device])
      .toEqual([true, 2, 'ipad', 2, 2048, 1536, 100, false, 'touch']);
    expect(sent).toBe(moves.length);
    expect([h.handNo, h.op, h.level, h.cards[0]!.item]).toEqual([1, 1, 2, 'knight_lance']);
    const tick = state.clock.tick;
    expect(h.cards.every(v => v.isNew && v.rank === 1 && !v.held)).toBe(true);
    const before = structuredClone({ build: state.build, charges: state.charges, cards: h.cards });
    const start = c.replay()!.inputs.length;
    const lean = game.stick().steer;
    expect(lean).not.toEqual({ x: 0, y: 0 });
    expect(c.replay()!.inputs.slice().reverse().find(i => i.type === 'steer')).toMatchObject(lean);
    // Off the field the thumb tells neutral once. The entrance keeps
    // stick bodies for 48 - 21 steps, then sends them at the original gate.
    const neutral = { type: 'steer', x: 0, y: 0, tick: 1659 };
    expect(state.run.gateTick).toBe(neutral.tick);
    function inert() {
      const s = c.state()!, ui = c.ui();
      expect(s.run.overlay).toBe(h);
      if (s.run.overlay?.kind !== 'hand') throw new Error('Hand left early');
      expect([s.clock.tick, s.stats.cards, s.run.overlay.op, ui.handDetail ?? null, ui.handFocus ?? null])
        .toEqual([tick, 0, 1, null, null]);
      expect({ build: s.build, charges: s.charges, cards: s.run.overlay.cards }).toEqual(before);
      expect(c.replay()!.inputs.slice(start)).toEqual(s.run.gateTick === neutral.tick ? [] : [neutral]);
      expect((ui.lessonsSeen ?? []).filter(key => pair.includes(key))).toEqual([]);
    }
    const history = [];
    for (let n = 0; n <= 50; n++) {
      if (n) frame();
      inert();
      expect(state.run.gateTick).toBe(neutral.tick + Math.max(0, n - 27));
      expect(game.stick().steer).toEqual(lean);
      expect(sink.renders - hudRender).toBe(n + 1);
      const m = c.ui().handMoment!;
      expect([m.name, m.step, m.steps]).toEqual(n >= 48 ? ['rest', null, null] : ['entrance', n, 48]);
      history.push(structuredClone({ gate: state.run.gateTick, tools: m.parts.tools, shares: m.parts.cards,
        words: m.stage.words, page: picture(sink.rendered!) }));
    }
    const held = history[50]!.page;
    const [x, y, width, height] = held.faces[0]!.box;
    const cx = (x! + width! / 2) / k, cy = (y! + height! / 2) / k;
    send('pointerup', 2, 282, 466);
    inert();
    frame();
    inert();
    const rest = structuredClone(picture(sink.rendered!));
    const summary = (p: typeof rest) => ({
      slots: p.slots.length, xp: p.xp, cues: p.cues.map(c => c.length), title: p.title,
      cards: p.faces.map(f => f.box), lance: p.faces[0]?.rows.map(row => row[0]), tools: p.tools[0],
    });
    console.log('15137', tick, JSON.stringify([history[47]!.page, history[48]!.page, held, rest].map(summary)));
    expect(c.handSubmittedPair()).toBe(true);
    for (let n = 0; n < 2; n++) {
      frame();
      inert();
      expect(picture(sink.rendered!)).toEqual(rest);
    }
    send('pointerdown', 3, cx, cy);
    inert();
    const gate = state.run.gateTick;
    send('pointerup', 3, cx, cy);
    for (let step = 0; step < 24; step++) {
      frame();
      expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0, step, steps: 24 });
      expect([state.clock.tick, state.stats.cards, state.build.weapons]).toEqual([tick, 0, before.build.weapons]);
      expect(c.replay()!.inputs.slice(start)).toEqual([neutral]);
    }
    frame();
    expect(state.build.weapons.map(w => [w.item, w.rank])).toEqual([['greatsword', 1], ['knight_lance', 1]]);
    expect(c.replay()!.inputs.slice(start)).toEqual([neutral, { type: 'pick', position: 0, tick: gate }]);
    expect([state.charges, state.stats.cards, state.clock.tick]).toEqual([before.charges, 1, tick + 1]);
    expect((c.ui().lessonsSeen ?? []).filter(key => pair.includes(key))).toEqual(pair);
    expect(hud.slots).toHaveLength(12);
    expect(hud.xp).toHaveLength(1);
    expect(rest.faces).toHaveLength(3);
    expect(rest.tools).toHaveLength(4);
    expect(rest.title).toHaveLength(1);
    expect(rest.faces[0]!.rows.map(row => row[0])).toEqual(expect.arrayContaining([
      words('run.card.badge_weapon'), words('run.card.partner_evo'),
    ]));
    expect(rest.faces[0]!.art.some(row => row[0] === itemAddress('knight_lance'))).toBe(true);
    const faults = new Map<string, number[]>();
    const check = (what: string, n: number, ok: boolean) => {
      if (!ok) faults.set(what, [...(faults.get(what) ?? []), n]);
    };
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    for (const [n, { page, shares, tools, words: heading }] of history.entries()) {
      check('gear and XP', n, same(page.slots, hud.slots) && same(page.xp, hud.xp));
      check('cue schedule', n, same(page.cues, [rest.cues[0], n < 48 ? [] : rest.cues[1]])
        && page.cues[0]!.length === 1 && page.cues[1]!.length === Number(n >= 48));
      check('heading', n, !page.banner.length && !page.sprigs.length && page.title.length === Number(!!heading?.light)
        && (heading?.fall !== 1 || heading.scale !== 1 || same(page.title, rest.title)));
      const count = shares.filter(v => v.light * v.rise > 0).length;
      check('stagger', n, page.faces.length === count && page.labels.length === count);
      for (const [i, face] of page.faces.entries()) {
        const final = rest.faces[i]!, [x, y, w, h] = final.box;
        const rise = shares[i]!.rise;
        check('face ' + i, n, same({ ...face, box: final.box }, final) && face.rim === 1 && !face.interior);
        check('rise ' + i, n, face.box[0] === x && face.box[2] === w && face.box[3] === h
          && Math.abs(face.box[1]! - y! - h! * (1 - rise) ** 3 / 4) < 1e-6);
      }
      check('tool fade', n, page.tools.length === (tools > 0 ? 4 : 0) && page.tools.every((tool, i) =>
        same(tool.box, rest.tools[i]!.box) && Math.abs(tool.alpha - tools) < 1e-6));
    }
    expect(Object.fromEntries(faults)).toEqual({});
    expect(held).toEqual(rest);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
