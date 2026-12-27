// LR239 and 037:10. A pick waits for lift; a steady pointer must still see
// its down. Observe actual submitted ink, not a press flag or ambient lights.
// Same external stage, world and texture boundaries as pc-hand-buttons-14626.
import { itemAddress } from '../../src/ui/item-art';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { PAINTED_DEAD, type Composed } from '../../src/ui/compose';
import { COMMITTED, COMMITTED_FAULTS, lay, rowOf } from '../../src/ui/kit-register';
import { PRESSED } from '../../src/ui/press-taken';
import { lookOf, stateLook } from '../../src/ui/state-look';
import { handLimit } from './helpers';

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

const width = 960, height = 540;

// Match the live frame to the submitted control, not a list position,
// an input flag, a badge, or a possible second rendering of its picture.
// As in hand-bay-continuity-stage, a stand-in cannot prove a kit filter.
function rims(page: Composed) {
  return page.controls.filter(c => c.id.startsWith('card:')).map(c => {
    const r = c.drawn;
    const frames = page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0
      && i.piece?.part.startsWith('card.frame.') && i.rect.x === r.x && i.rect.y === r.y
      && i.rect.width === r.width && i.rect.height === r.height
      ? [{ piece: i.piece, alpha: i.alpha, rect: { ...i.rect } }] : []);
    expect(frames, 'one visible frame for ' + c.id).toHaveLength(1);
    const { piece, alpha, rect } = frames[0];
    const row = rowOf(COMMITTED, piece), laid = lay(COMMITTED, piece, rect);
    if (!row || row.name !== piece.part || laid.kind !== 'slices' || laid.part !== piece.part
        || PAINTED_DEAD.includes(piece.part) || (piece.state && row.row.painted_as === piece.state))
      throw Error('Frame cannot show a style: ' + c.id);
    return { id: c.id, rect, alpha, part: piece.part, look: stateLook(piece.state) };
  });
}

for (const pct of [100, 125, 150]) for (const dpr of [1, 2]) for (const calm of [false, true])
  it('H1 PC' + pct + ' DPR' + dpr + (calm ? ' calm' : ' full') + ' left gives static relief until lift',
    () => ride(pct, dpr, calm, false), RIDES_REAL_LOOP_MS);
for (const [pct, dpr, calm] of [[100, 2, false], [125, 2, true], [150, 1, true]] as const)
  it('H1 PC' + pct + ' reject, drag away, miss and cancel restore unpressed frames',
    () => ride(pct, dpr, calm, true), RIDES_REAL_LOOP_MS);

async function ride(pct: number, dpr: number, calm: boolean, controls: boolean) {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => [] });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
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
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  type Point = readonly [number, number];
  function mouse(type: string, [clientX, clientY]: Point, button = 0, buttons = type === 'pointerdown' ? 1 : 0) {
    const e = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse', isPrimary: true,
      button, buttons, shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (type === 'pointerdown' ? canvas : win).dispatchEvent(e);
    frame();
  }
  const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
  const centre = (id: string): Point => {
    const control = sink.rendered!.controls.find(k => !k.unseen && k.id === id);
    if (!control?.enabled) throw Error('No enabled ' + id);
    const { x, y, width, height } = control.hit;
    return [(x + width / 2) / dpr, (y + height / 2) / dpr];
  };
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    tap('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.state()?.run.overlay?.kind === 'hand') break;
    }
    const state = c.state()!, h = state.run.overlay;
    if (h?.kind !== 'hand') throw Error('Missing earned hand');
    expect([c.layout().family, c.window().touch, c.store.textSizePct(), c.options().reduceMotion,
      h.handNo, h.op, h.cards[1].item]).toEqual(['computer', false, pct, calm, 1, 1, 'blight_curse']);
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
    frame();
    frame();
    expect(c.ui().handMoment?.name).toBe('rest');
    const tick = state.clock.tick;
    const middle = centre('card:1'), right = centre('card:2');
    mouse('pointermove', middle, -1);
    const page = () => sink.rendered!;
    const targets = () => page().controls.filter(k => k.id.startsWith('card:'))
      .map(k => ({ id: k.id, hit: k.hit, drawn: k.drawn, enabled: k.enabled, unseen: k.unseen }));
    const before = structuredClone(targets());
    expect(before.map(k => k.id)).toEqual(['card:0', 'card:1', 'card:2']);
    const hover = rims(page());
    const pressed = stateLook(PRESSED);
    expect(pressed?.matrix).toBeTruthy();
    expect(pressed?.matrix).not.toEqual(lookOf('brightness(1)')?.matrix);
    for (const frame of hover) expect(frame.look).not.toEqual(pressed);
    const portraits = () => page().items.flatMap(k => k.kind !== 'text' && k.alpha === 1
      && k.art?.address === itemAddress('blight_curse') ? [k.rect] : []);
    const origin = structuredClone(portraits());
    expect(origin).toHaveLength(1);
    const rest = () => {
      expect([c.ui().handMoment?.name, state.stats.cards, state.clock.tick, c.replay()!.inputs])
        .toEqual(['rest', 0, tick, []]);
    };
    const neutral = () => { rest(); expect(rims(page())).toEqual(hover); };
    neutral();
    if (controls) {
      mouse('pointerdown', middle, 2, 2);
      neutral();
      mouse('pointermove', middle, -1, 2);
      neutral();
      mouse('pointerup', middle, 2);
      neutral();
      // Cross the actual hit edge while still holding left. Neither
      // the original target nor the new one may own the pressed look.
      mouse('pointerdown', middle);
      mouse('pointermove', right, -1, 1);
      neutral();
      mouse('pointerup', right);
      neutral();
      mouse('pointermove', middle, -1);
      mouse('pointerdown', middle);
      mouse('pointercancel', middle, -1);
      neutral();
      frame();
      neutral();
      return;
    }

    const pending = () => {
      rest();
      expect(targets()).toEqual(before);
      expect(portraits()).toEqual(origin);
      return rims(page());
    };
    mouse('pointerdown', middle);
    const down = pending();
    // Hold beyond the touch-only long-press interval, without a move.
    for (let i = 0; i < 26; i++) {
      frame();
      expect(pending()).toEqual(down);
    }
    mouse('pointerup', middle);
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', chosen: 1, step: 0 });
    for (const item of page().items) {
      if (item.kind === 'rect' && item.piece?.part.startsWith('card.frame.'))
        expect(stateLook(item.piece.state)).not.toEqual(pressed);
    }
    for (let i = 0; i < 24; i++) frame();
    expect([c.screen().id, state.stats.cards, c.replay()!.inputs])
      .toEqual(['hud', 1, [{ type: 'pick', position: 1, tick: expect.any(Number) }]]);
    expect(down, 'only the armed card should show the kit pressed treatment')
      .toEqual(hover.map(frame => frame.id === 'card:1' ? { ...frame, look: pressed } : frame));
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
