// Addendum 065 rules 2 and 5. Same display, assets, DOM and frame delivery boundary
// as viewport/turn-cursor-11293. No changes to game, inputs, clock, camera or combat.
import '../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { STEER_GRID } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import { LIVE_SCREENS } from '../../src/ui/flow';
import type { Composed } from '../../src/ui/compose';
import { handLimit, SEED, toDefeat } from './helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, held: null as Texture | null, submits: 0, presenting: false,
}));
vi.mock('../../src/core/renderer', async () => {
  const { Container, Sprite } = await import('pixi.js');
  return { createStage: async (canvas: HTMLCanvasElement) => {
    const screen = { width: canvas.width, height: canvas.height };
    return {
      renderer: {
        screen, resolution: 1,
        resize(width: number, height: number) {
          canvas.width = screen.width = width;
          canvas.height = screen.height = height;
        },
        render(input: Container | { container: Container; target?: Texture }) {
          const { container, target } = input instanceof Container ? { container: input, target: undefined } : input;
          if (target) { sink.held = target; return; }
          sink.submits++;
          sink.presenting = container.children.some(n => n instanceof Sprite && n.visible && n.texture === sink.held);
        },
        destroy() {},
      },
      context: { lost: () => false, losses: () => 0, onChange() {} },
      gl: { isContextLost: () => false },
    };
  }, finish() {} };
});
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
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      texture: () => undefined, faults: () => [] }),
    ScreenPainter: class {
      root = new Container({ label: 'page' });
      guest() {}
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

async function desktop() {
  const width = 1280, d = 1;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: 768, devicePixelRatio: d,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const padding = { paddingLeft: '0', paddingTop: '0' };
  class Canvas extends EventTarget {
    width = win.innerWidth; height = win.innerHeight; style = { width: '', height: '' };
    isConnected = true; hidden = false;
    checkVisibility() { return true; }
    get clientWidth() { return parseFloat(this.style.width) || this.width; }
    get clientHeight() { return parseFloat(this.style.height) || this.height; }
    getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  }
  const canvas = new Canvas();
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => padding);
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;
  function frame(pictures = 1) {
    const n = sink.submits;
    next(time += 16.667 * pictures);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }
  // 1 mouse, 2 touch. Moves and releases go
  // to the window just as they do outside the canvas with a held contact.
  function send(kind: 'down' | 'move' | 'up', id: number, x: number, y: number, held = true) {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerId: id, pointerType: id === 1 ? 'mouse' : 'touch', isPrimary: id !== 3 && id !== 4,
      clientX: x, clientY: y, button: kind === 'move' ? -1 : 0, buttons: kind === 'up' || !held ? 0 : 1,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  const close = () => {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  };
  return { game, c, saves, win, width, d, frame, send, close };
}

async function ride(together: boolean) {
  const { game, c, saves, win, width, d, frame, send, close } = await desktop();
  try {
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
    if (!ride) throw Error('No ride on Title');
    for (const kind of ['down', 'up'] as const)
      send(kind, 1, (ride.x + ride.width / 2) / d, (ride.y + ride.height / 2) / d);
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 6; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBe(6);
    await game.draw();
    frame();
    const live = () => {
      expect([LIVE_SCREENS.includes(c.screen().id), state.run.pause, state.run.overlay, c.layout().family])
        .toEqual([true, null, null, 'computer']);
    };
    live();
    const { rider, view } = state;
    function advance(steps = 1) {
      const tick = state.clock.tick;
      frame(steps);
      live();
      expect(state.clock.tick).toBe(tick + steps);
    }
    const sword = () => state.shapes.find(s => s.weapon === 'greatsword' && s.shape.kind === 'sector');
    function arc(phase: 'tell' | 'live') {
      const cut = sword();
      if (!cut || cut.phase !== phase || cut.shape.kind !== 'sector') throw Error('No ' + phase + ' sword sector at ' + state.clock.tick);
      return { tick: state.clock.tick, from: cut.from, until: cut.until, angle: cut.shape.dir };
    }
    // Just the mouse, no button. Wake across the live field, not by the Title click.
    send('move', 1, 620, 450, false);
    advance();
    send('move', 1, 1080, 450, false);
    advance();
    expect(rider.faceTold).toBe(1);
    for (let n = 0; n < handLimit() && sword()?.phase !== 'live'; n++) advance();
    const committed = arc('live');
    const dead = settingNumber('mouse_steer_deadzone_L');
    const client = (dx: number, dy: number) => ({
      x: width * (0.5 + (rider.pos.x + dx - view.x) / view.w),
      y: win.innerHeight * (0.5 + (rider.pos.y + dy - view.y) / view.h),
    });
    const parked = client(-dead / 500, -1.5 * dead);
    send('move', 1, parked.x, parked.y, false);
    advance();
    expect(rider.faceToldDir!.y).toBeLessThan(0);
    for (let n = 0; n < handLimit() && state.clock.tick < committed.until - 1; n++) advance();
    expect(state.clock.tick).toBe(committed.until - 1);
    expect(arc('live').angle).toBe(committed.angle);

    // Sample at step entry, not from a drawn/interpolated mount or the step's end.
    // Independently put the client point on the current plane, then on the input grid.
    function target() {
      const x = view.x + (parked.x / width - 0.5) * view.w - rider.pos.x;
      const y = view.y + (parked.y / win.innerHeight - 0.5) * view.h - rider.pos.y;
      const length = Math.hypot(x, y);
      expect(length).toBeGreaterThan(dead);
      const gx = Math.round(x * STEER_GRID / length), gy = Math.round(y * STEER_GRID / length);
      const norm = Math.hypot(gx, gy);
      return { tick: state.clock.tick + 1, mountX: rider.pos.x, cameraX: view.x, x, y, grid: [gx, gy],
        dir: [gx / norm, gy / norm] };
    }
    const facing = () => [rider.faceToldDir!.x, rider.faceToldDir!.y];
    const first = target();
    const count = c.replay()!.inputs.length;
    win.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }),
      { code: 'KeyD', repeat: false, shiftKey: false }));
    let second: ReturnType<typeof target> | undefined;
    if (together) advance(2);
    else {
      advance();
      expect(arc('live').angle).toBe(committed.angle);
      first.dir.forEach((value, axis) => expect(facing()[axis]).toBeCloseTo(value, 10));
      second = target();
      expect(second.grid).not.toEqual(first.grid);
      advance();
      second.dir.forEach((value, axis) => expect(facing()[axis]).toBeCloseTo(value, 10));
    }
    expect(rider.steer.x).toBeGreaterThan(0);
    expect(rider.pos.x).toBeGreaterThan(first.mountX);
    const tell = arc('tell');
    expect(tell.from).toBe(tell.tick);
    const input = c.replay()!.inputs.slice(count);
    const dir = facing(), side = rider.faceTold, x = rider.pos.x;
    // Inside the dead zone, hold the last used direction. Then leave the zone:
    // the new aim should move but must not rewrite the already committed cut.
    const near = client(0, 0);
    send('move', 1, near.x, near.y, false);
    advance(2);
    expect(facing()).toEqual(dir);
    send('move', 1, 1080, 450, false);
    advance();
    expect(facing()).not.toEqual(dir);
    for (let n = 0; n < handLimit() && state.clock.tick <= tell.until; n++) advance();
    const strike = arc('live');
    expect(strike.angle).toBe(tell.angle);
    return { parked, first, second, input, x, dir, side, tell, strike };
  } finally {
    close();
  }
}

it('aims the next Lance at a field release that carries the last mouse position without a move', async () => {
  const { game, c, saves, frame, send, close } = await desktop();
  try {
    const { firstRideStart } = await import('../../src/sim/index');
    const start = firstRideStart();
    await saves.retry();
    await game.draw(); frame();
    game.startRun({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, 'computer');
    await game.draw();
    const s = c.state()!;
    for (let n = 0; n < handLimit() && s.clock.tick < 15; n++) frame();
    send('move', 1, 750, 520, false); frame();
    send('down', 1, 810, 520); frame();
    expect(s.rider.faceToldDir?.x).toBeGreaterThan(0);
    send('up', 1, 450, 520);
    const from = s.clock.tick;
    for (let n = 0; n < 25; n++) {
      frame(4);
      const lane = s.shapes.find(q => q.weapon === 'knight_lance' && q.phase === 'live' && q.from > from)?.shape;
      if (lane?.kind !== 'capsule') continue;
      expect(lane.x1).toBeLessThan(lane.x0);
      expect(lane.y1).toBeGreaterThan(lane.y0);
      return;
    }
    throw Error('No next live Lance');
  } finally { close(); }
});

it('keeps riding and accepts a fresh aim drag between boss Collect and its closing tick', async () => {
  const { game, c, saves, frame, send, close } = await desktop();
  try {
    const { firstRideStart } = await import('../../src/sim/index');
    const start = firstRideStart();
    await saves.retry();
    await game.draw(); frame();
    game.startRun({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, 'computer');
    await game.draw();
    const s = c.state()!;
    for (let n = 0; n < handLimit() && s.clock.tick < 15; n++) frame();
    send('down', 2, 160, 570);
    send('move', 2, 320, 570);
    for (let n = 0; n < 12; n++) frame();
    expect(s.rider.vel.x).toBeGreaterThan(0);
    s.field.chests.push({ id: 1, pos: { ...s.rider.pos }, source: 'boss', baseGold: 60, opened: false, touched: false });
    frame();
    const collect = () => game.controls().find(b => b.id === 'run.chest.collect' && b.enabled);
    for (let i = 0; i < 500 && !collect(); i++) frame();
    for (let i = 0; i < 60 && s.run.overlay?.kind === 'chest' && s.run.gateTick <= s.run.overlay.inputFrom; i++) frame();
    const hit = collect()!;
    const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
    send('down', 3, x, y); send('up', 3, x, y);
    expect(c.closeOwed()).toBe(true);
    const before = s.clock.tick, startX = s.rider.pos.x;
    send('down', 4, 1140, 520);
    send('move', 4, 960, 520);
    frame();
    expect(s.run.overlay).toBeNull();
    for (let n = 0; n < 120; n++) {
      const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
      if (lane?.kind === 'capsule') {
        expect(s.rider.pos.x).toBeGreaterThan(startX);
        expect(s.rider.vel.x).toBeGreaterThan(0);
        expect(lane.x1).toBeLessThan(lane.x0);
        return;
      }
      frame();
    }
    throw Error('No fresh Lance strike after Collect');
  } finally { close(); }
});

it('mouse Collect keeps the live Lance aim until the first free point', async () => {
  const { game, c, saves, frame, send, close } = await desktop();
  try {
    const { firstRideStart } = await import('../../src/sim/index');
    const start = firstRideStart();
    await saves.retry();
    await game.draw(); frame();
    game.startRun({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, 'computer');
    await game.draw();
    const s = c.state()!;
    for (let n = 0; n < handLimit() && s.clock.tick < 15; n++) frame();
    send('move', 1, 650, 380, false); frame();
    send('move', 1, 180, 120, false); frame();
    const before = c.faceLaid();
    expect(before?.side).toBe(-1);
    s.field.chests.push({ id: 1, pos: { ...s.rider.pos }, source: 'elite', baseGold: 60, opened: false, touched: false });
    frame();
    expect(s.run.overlay?.kind).toBe('chest');
    const collect = () => game.controls().find(b => b.id === 'run.chest.collect' && b.enabled);
    for (let i = 0; i < 500 && !collect(); i++) frame();
    for (let i = 0; i < 60 && s.run.overlay?.kind === 'chest' && s.run.gateTick <= s.run.overlay.inputFrom; i++) frame();
    const hit = collect()!;
    const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
    send('move', 1, x, y, false); frame();
    send('down', 1, x, y); send('up', 1, x, y); frame();
    expect(s.run.overlay).toBeNull();
    expect(c.faceLaid()).toEqual(before);
    send('move', 1, x, y, false); frame();
    expect(c.faceLaid()).toEqual(before);
    send('move', 1, 1110, 188, false); frame();
    const after = c.faceLaid()!;
    expect(after.side).toBe(1);
    expect(after.y).toBeLessThan(0);
    const turned = s.clock.tick;
    for (let n = 0; n < 120; n++) {
      frame();
      const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > turned)?.shape;
      if (lane?.kind !== 'capsule') continue;
      expect(Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0)).toBeCloseTo(Math.atan2(after.y!, after.x!), 2);
      return;
    }
    throw Error('No fresh Lance strike after Collect');
  } finally { close(); }
});

it.each(['release', 'fall', 'parked', 'click', 'click and aim'] as const)('first earned Lance takes only free aim after the pick: %s', async when => {
  const { game, c, saves, win, frame, send, close } = await desktop();
  try {
    const key = (code: string, type = 'keydown') => win.dispatchEvent(Object.assign(
      new Event(type, { cancelable: true }), { code, repeat: false, shiftKey: false }));
    await saves.retry();
    await game.draw(); frame();
    key('Enter'); key('Enter', 'keyup');
    for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame(c.state()?.run.overlay ? 1 : 5);
    }
    const s = c.state()!, hand = s.run.overlay;
    if (hand?.kind !== 'hand') throw Error('No first hand');
    expect(hand.cards[0]?.item).toBe('knight_lance');
    const before = s.clock.tick;
    // A silent pointer can cross the whole menu without taking over from D.
    if (when !== 'release') { send('move', 1, 140, 115, false); frame(); }
    key('KeyD');
    if (when === 'click' || when === 'click and aim') {
      const hit = sink.shown!.controls.find(i => i.id === 'card:0' && i.enabled && !i.unseen)!.hit;
      const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
      send('down', 1, x, y);
      send('up', 1, x, y);
      // A pixel of jitter is still a click, not a decision to aim left.
      send('move', 1, x + 1, y, false);
      if (when === 'click and aim') send('move', 1, 210, 650, false);
    } else {
      key('Digit1'); key('Digit1', 'keyup');
    }
    if (when === 'release') send('move', 1, 210, 650, false);
    frame();
    expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen: 0 });
    if (when === 'fall') { frame(4); send('move', 1, 210, 650, false); }
    for (let i = 0; i < 150; i++) {
      frame();
      const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
      if (lane?.kind !== 'capsule') continue;
      expect(s.rider.vel.x).toBeGreaterThan(0);
      if (when === 'parked' || when === 'click') {
        expect(s.rider.faceTold).toBeUndefined();
        expect(lane.x1).toBeGreaterThan(lane.x0);
      } else {
        expect(lane.x1).toBeLessThan(lane.x0);
        expect(lane.y1).toBeGreaterThan(lane.y0);
      }
      return;
    }
    throw Error('No live Lance after the first hand');
  } finally { close(); }
});

it.each(['loading', 'field', 'click'] as const)('first live cut after Retry and Ride Out: %s', async when => {
  const { game, c, saves, win, frame, send, close } = await desktop();
  try {
    async function click(id: string) {
      await game.draw();
      for (let i = 0; i < 180; i++) {
        const hit = game.controls().find(b => b.id === id && b.enabled);
        if (hit) {
          const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
          send('move', 1, x, y, false);
          send('down', 1, x, y); send('up', 1, x, y);
          return { x, y };
        }
        frame();
      }
      throw Error('No ' + id + ' on ' + c.screen().id);
    }
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw(); frame();
    await click('menu.title.ride');
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 6; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const old = c.state()!;
    toDefeat(c);
    await saves.retry();
    await click('run.result.retry');
    expect(c.screen().id).toBe('loadout');
    const button = await click('menu.loadout.ride_out');
    expect(c.asking()).toBe(true);
    frame();
    expect(c.asking()).toBe(true);
    // A single free move may be the only pointer event before the first attack.
    // A second click and a one-pixel echo at its release are still menu input.
    if (when === 'loading') send('move', 1, 1020, 145, false);
    if (when === 'click') {
      send('down', 1, button.x, button.y);
      send('up', 1, 1020, 145);
      send('move', 1, 1021, 145, false);
    }
    for (let n = 0; n < handLimit() && (!c.state() || c.state() === old || game.world().entering); n++) {
      frame(); await game.draw();
    }
    await game.draw();
    const state = c.state()!;
    expect(state).not.toBe(old);
    expect(state.clock.tick).toBe(0);
    expect(LIVE_SCREENS).toContain(c.screen().id);
    expect(c.faceLaid()).toBeNull();
    if (when === 'field') send('move', 1, 1020, 145, false);
    win.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }),
      { code: 'KeyA', repeat: false, shiftKey: false }));
    for (let i = 0; i < 150; i++) {
      frame();
      const cut = state.shapes.find(s => s.weapon === 'greatsword' && s.phase === 'live');
      if (cut?.shape.kind !== 'sector') continue;
      expect(state.rider.vel.x).toBeLessThan(0);
      if (when === 'click') {
        expect(state.rider.faceTold).toBeUndefined();
        expect(Math.cos(cut.shape.dir)).toBeLessThan(0);
        return;
      }
      expect(state.rider.faceTold).toBe(1);
      expect(state.rider.faceToldDir!.y).toBeLessThan(0);
      const { view, rider } = state;
      const angle = Math.atan2(view.y + view.h * (145 / win.innerHeight - .5) - rider.pos.y,
        view.x + view.w * (1020 / win.innerWidth - .5) - rider.pos.x);
      expect(Math.cos(cut.shape.dir - angle)).toBeGreaterThan(Math.cos(cut.shape.halfAngle));
      return;
    }
    throw Error('No live cut after Retry');
  } finally { close(); }
});

it.each(['field', 'title'] as const)('one mouse move on the %s before riding left with A', async where => {
  const { game, c, saves, win, frame, send, close } = await desktop();
  try {
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const point = () => send('move', 1, 1040, 140, false);
    if (where === 'title') point();
    for (const type of ['keydown', 'keyup']) win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }),
      { code: 'Enter', repeat: false, shiftKey: false }));
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 6; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBe(6);
    const start = state.rider.pos.x;
    if (where === 'field') point();
    win.dispatchEvent(Object.assign(new Event('keydown', { cancelable: true }),
      { code: 'KeyA', repeat: false, shiftKey: false }));
    let tell: number | undefined;
    for (let n = 0; n < handLimit(); n++) {
      const { view, rider } = state;
      const toward = where === 'title' ? Math.PI : Math.atan2(
        view.y + view.h * (140 / win.innerHeight - .5) - rider.pos.y,
        view.x + view.w * (1040 / win.innerWidth - .5) - rider.pos.x);
      frame();
      const cut = state.shapes.find(s => s.weapon === 'greatsword' && s.shape.kind === 'sector');
      if (cut?.shape.kind !== 'sector') continue;
      if (cut.phase === 'tell' && cut.from === state.clock.tick) {
        expect(rider.steer.x).toBeLessThan(0);
        expect(rider.pos.x).toBeLessThan(start);
        if (where === 'field') {
          expect(rider.faceTold).toBe(1);
          expect(rider.faceToldDir!.y).toBeLessThan(0);
        } else expect(rider.faceTold).toBeUndefined();
        tell = cut.shape.dir;
        // Each side cut crosses the aimed line. Test the sector, not just the rider sprite.
        expect(Math.cos(tell - toward)).toBeGreaterThan(Math.cos(cut.shape.halfAngle));
        expect(Math.cos(tell - toward - Math.PI)).toBeLessThan(Math.cos(cut.shape.halfAngle));
      }
      if (cut.phase === 'live' && tell !== undefined) {
        expect(cut.shape.dir).toBe(tell);
        return;
      }
    }
    throw Error('No new Greatsword tell and strike after the first point');
  } finally {
    close();
  }
});

it('keyboard Ride Out after Defeat aims the equipped Lance at the parked mouse on first impact', async () => {
  const { game, c, saves, win, width, frame, send, close } = await desktop();
  try {
    const { tileControl, RIDE_OUT } = await import('../../src/ui/binders/loadout');
    const click = async (id: string) => {
      await game.draw();
      for (let i = 0; i < 180; i++) {
        const b = game.controls().find(k => k.id === id && k.enabled);
        if (b) {
          const x = b.x + b.width / 2, y = b.y + b.height / 2;
          send('move', 1, x, y, false);
          send('down', 1, x, y); send('up', 1, x, y);
          return;
        }
        frame();
      }
      throw Error('No ' + id + ' on ' + c.screen().id);
    };
    const key = (code: string) => {
      for (const type of ['keydown', 'keyup']) win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }),
        { code, repeat: false, shiftKey: false }));
      frame();
    };
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw(); frame();
    await click('menu.title.ride');
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 6; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const old = c.state()!;
    send('move', 1, 1050, 420, false); frame();
    expect(old.rider.faceTold).toBe(1);
    toDefeat(c);
    await saves.retry();
    await saves.changeAccount(a => { a.unlocks.weapons.push('knight_lance'); });
    await click('run.result.retry');
    await click(tileControl('starter', 'knight_lance'));
    await saves.retry();
    await game.draw(); frame();
    const parked = { x: 155, y: 130 };
    send('move', 1, parked.x, parked.y, false); frame();
    for (let i = 0; i < 40 && game.focus() !== RIDE_OUT; i++) key('Tab');
    expect(game.focus()).toBe(RIDE_OUT);
    key('Enter');
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state();
      if (!s || s === old) continue;
      expect(s.meta.start.loadout).toMatchObject({ starter: 'knight_lance', mount: 'mount_destrier' });
      const lane = s.shapes.find(k => k.weapon === 'knight_lance' && k.phase === 'live')?.shape;
      if (lane?.kind !== 'capsule') continue;
      const { view, rider } = s;
      const dx = view.x + view.w * (parked.x / width - .5) - rider.pos.x;
      const dy = view.y + view.h * (parked.y / win.innerHeight - .5) - rider.pos.y;
      expect(Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0)).toBeCloseTo(Math.atan2(dy, dx), 2);
      return;
    }
    throw Error('Missing first Lance impact on Retry');
  } finally { close(); }
});

it('keyboard Restart aims the first Lance at the parked mouse without another move', async () => {
  const { game, c, saves, win, width, frame, send, close } = await desktop();
  try {
    const { firstRideStart } = await import('../../src/sim/index');
    const start = firstRideStart();
    await saves.retry();
    await game.draw();
    frame();
    game.startRun({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, 'computer');
    await game.draw();
    for (let n = 0; n < handLimit() && c.state()!.clock.tick < 15; n++) frame();
    send('move', 1, 578, 477, false); frame();
    send('move', 1, 1010, 574, false); frame();
    const prior = c.state()!;
    expect(prior.rider.faceTold).toBe(1);
    const key = (code: string) => {
      for (const type of ['keydown', 'keyup']) win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }),
        { code, repeat: false, shiftKey: false }));
      frame();
    };
    key('Escape');
    await game.draw(); frame();
    const hit = game.controls().find(b => b.id === 'run.pause.restart')!;
    for (const kind of ['down', 'up'] as const) send(kind, 1, hit.x + hit.width / 2, hit.y + hit.height / 2);
    frame(); await game.draw(); frame();
    expect(c.screen().id).toBe('restart_confirm');
    const parked = { x: 230, y: 128 };
    send('move', 1, parked.x, parked.y, false); frame();
    key('ArrowRight');
    expect(game.focus()).toBe('run.pause.restart_btn');
    key('Enter');
    await game.draw();
    for (let n = 0; n < handLimit(); n++) {
      frame();
      const state = c.state();
      if (!state || state === prior) continue;
      expect(state.rider.steer).toEqual({ x: 0, y: 0 });
      const lane = state.shapes.find(s => s.weapon === 'knight_lance' && s.phase === 'live')?.shape;
      if (lane?.kind !== 'capsule') continue;
      const { view, rider } = state;
      const x = view.x + view.w * (parked.x / width - .5) - rider.pos.x;
      const y = view.y + view.h * (parked.y / win.innerHeight - .5) - rider.pos.y;
      expect(Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0)).toBeCloseTo(Math.atan2(y, x), 2);
      return;
    }
    throw Error('No live Lance after Restart');
  } finally {
    close();
  }
});

it('065: a parked awake mouse follows the moving rider and camera on step two, including the new Greatsword cut', async () => {
  const split = await ride(false);
  const pair = await ride(true);
  expect(pair.parked).toEqual(split.parked);
  expect(pair.first).toEqual(split.first);
  expect(pair.x).toBe(split.x);
  const result = ({ dir, side, tell, strike }: typeof split) => ({ dir, side, tell, strike });
  expect(result(pair), JSON.stringify({ split, pair })).toEqual(result(split));
});
