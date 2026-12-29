// Title → Ride, real pointer listeners, real clock relay, real rider and painted circles.
import '../../ui/fit/limit-loop';
import type { Container, Texture } from 'pixi.js';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../../src/app/save/index';
import { LIVE_SCREENS } from '../../../src/ui/flow';
import type { Composed } from '../../../src/ui/compose';
import { handLimit, SEED } from '../helpers';

const sink = vi.hoisted(() => ({
  shown: null as Composed | null, held: null as Texture | null, submits: 0, presenting: false,
}));
vi.mock('../../../src/core/renderer', async () => {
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
vi.mock('../../../src/app/world', async load => {
  const real = await load<typeof import('../../../src/app/world')>();
  return { ...real, WorldBoot: class extends real.WorldBoot {
    constructor() {
      super(() => ({ ready: Promise.resolve(true), enter: async () => true, leave() {}, faults: () => [] }));
    }
  } };
});
vi.mock('../../../src/app/scene', async () => {
  const { Container } = await import('pixi.js');
  return { createLevelScene: () => ({ root: new Container({ label: 'field' }), setReduceMotion() {}, reset() {}, tick() {},
    resize() {}, draw() {}, destroy() {} }) };
});
vi.mock('../../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../../src/ui/kit-register');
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


it.each(['stationary', 'one thumb', 'fresh landing', 'neutral then beyond', 'unsettled', 'resume', 'committed cut',
  'aim after card detail', 'steer on departing card', 'aim first on departing card', 'aim after giant Collect',
  'both thumbs on departing Collect', 'steer through Collect into queued hand',
  'both thumbs before choice frame', 'drag across queued hand'])(
  'contact lifetime at physical fit: %s', async route => {
  const width = 1024;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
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
  function frame() {
    const n = sink.submits;
    next(time += 16.667);
    if (c.halted() || n === sink.submits) throw Error('Lost the live submit');
  }
  // 2 riding thumb (or tap), 3 aim thumb. Moves and releases go
  // to the window just as they do outside the canvas with a held contact.
  function send(kind: 'down' | 'move' | 'up' | 'cancel', id: number, x: number, y: number) {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerId: id, pointerType: 'touch', isPrimary: route === 'aim after giant Collect' ? id === 2 : id !== 3,
      clientX: x, clientY: y, button: kind === 'move' ? -1 : 0, buttons: kind === 'up' || kind === 'cancel' ? 0 : 1,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  }
  try {
    await saves.retry();
    const freshCollect = route === 'both thumbs on departing Collect';
    const queuedCollect = route === 'steer through Collect into queued hand';
    if (route === 'aim after giant Collect' || freshCollect || queuedCollect) {
      const { firstRideStart } = await import('../../../src/sim/index');
      await game.draw(); frame();
      game.startRun({ ...firstRideStart(), firstRun: false }, SEED, 'ipad');
      await game.draw();
      const s = c.state()!;
      for (let i = 0; i < handLimit() && s.clock.tick < 31; i++) frame();
      if (route === 'aim after giant Collect') {
        send('down', 2, 170, 620); frame();
        send('move', 2, 248, 620);
        send('down', 3, 960, 384); frame();
        send('move', 3, 949, 384); frame();
        expect(s.rider.faceToldDir).toEqual({ x: -1, y: 0 });
      } else if (queuedCollect) {
        const { xpNeed } = await import('../../../src/sim/cards/xp');
        s.field.gems.push({ id: 1, xp: xpNeed(s.xp.level), tier: 1, pos: { ...s.rider.pos } });
      }
      // SEED's boss drop 18 has five places, making the tablet summary scroll.
      s.field.chests.push({ id: 18, source: 'boss', pos: { ...s.rider.pos }, baseGold: 250, opened: false, touched: false });
      const collect = () => sink.shown?.controls.find(k => k.id === 'run.chest.collect' && k.enabled && !k.unseen);
      for (let i = 0; i < 600 && !collect(); i++) frame();
      const chest = s.run.overlay;
      if (chest?.kind !== 'chest' || chest.count !== 5) throw Error('Expected five rewards');
      for (let i = 0; i < 60 && s.run.gateTick <= chest.inputFrom; i++) frame();
      const tick = s.clock.tick, b = collect()!.hit;
      if (freshCollect || queuedCollect) {
        expect(s.xp.handQueue.length).toBe(queuedCollect ? 1 : 0);
        const x = b.x + b.width * .75, y = b.y + b.height / 2;
        expect(x).toBeGreaterThan(width / 2);
        send('down', 2, x, y); send('up', 2, x, y);
        expect(c.closeOwed()).toBe(true);
        // Nothing has painted since the tap. The next landing is directly over Collect.
        send('down', 4, x, y); send('move', 4, x, y - 72);
        send('down', 3, 170, 620); send('move', 3, 250, 620);
        frame();
        expect(c.replay()!.inputs.filter(i => i.type === 'prompt' && i.prompt === 'chestCollect')).toHaveLength(1);
        expect([s.stats.chests, s.gold.lines.chest_gold]).toEqual([1, 250]);
        if (queuedCollect) {
          const hand = s.run.overlay;
          expect(hand?.kind).toBe('hand');
          for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
          const pick = sink.shown!.controls.find(k => k.id === 'card:0' && !k.unseen)!.hit;
          const px = pick.x + pick.width / 2, py = pick.y + pick.height / 2;
          send('up', 3, px, py); send('up', 4, x, y - 72); frame();
          expect(s.run.overlay).toBe(hand);
          expect([s.clock.tick, s.stats.cards]).toEqual([tick, 0]);
          send('down', 2, px, py); frame(); send('up', 2, px, py);
          for (let n = 0; n < handLimit() && s.clock.tick === tick; n++) frame();
          expect([s.clock.tick, s.run.overlay, s.stats.cards, s.rider.steer.x]).toEqual([tick + 1, null, 1, 0]);
        } else {
          expect([s.clock.tick, s.run.overlay, s.rider.steer.x]).toEqual([tick + 1, null, 1000]);
          expect(s.rider.faceToldDir).toEqual({ x: 0, y: -1 });
        }
        return;
      }
      const list = sink.shown!.scrolls.find(row => row.over > 0)!.rect;
      const x = list.x + list.width * 0.85, y = list.y + list.height * 0.75;
      send('move', 2, 170, 540); frame();
      send('down', 4, b.x + b.width / 2, b.y + b.height / 2);
      expect(c.closeOwed()).toBe(true);
      send('cancel', 3, 949, 384);
      send('up', 4, b.x + b.width / 2, b.y + b.height / 2);
      send('down', 5, x, y); send('move', 5, x, y - 64);
      send('move', 2, 100, 620); frame();
      expect([s.clock.tick, s.run.overlay]).toEqual([tick + 1, null]);
      expect(c.replay()!.inputs.filter(i => i.type === 'prompt' && i.prompt === 'chestCollect')).toHaveLength(1);
      expect(s.rider.steer.x).toBeLessThan(0);
      expect(s.rider.faceToldDir).toEqual({ x: 0, y: -1 });
      return;
    }
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    const ride = sink.shown?.controls.find(t => t.id === 'menu.title.ride' && t.enabled && !t.unseen)!.hit;
    if (!ride) throw Error('No ride on Title');
    for (const kind of ['down', 'up'] as const)
      send(kind, 2, ride.x + ride.width / 2, ride.y + ride.height / 2);
    for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 30; n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
    }
    const state = c.state()!;
    expect(state.clock.tick).toBe(30);
    await game.draw();
    frame();
    const live = () => {
      expect([LIVE_SCREENS.includes(c.screen().id), state.run.pause, state.run.overlay, c.layout().family])
        .toEqual([true, null, null, 'ipad']);
    };
    live();
    const card = (position: number) => sink.shown!.controls.find(k => k.id === 'card:' + position && !k.unseen)!.hit;
    const immediate = route === 'both thumbs before choice frame', chained = route === 'drag across queued hand';
    if (immediate || chained || route === 'steer on departing card' || route === 'aim first on departing card') {
      const { xpNeed } = await import('../../../src/sim/cards/xp');
      const xp = xpNeed(state.xp.level) + (chained ? xpNeed(state.xp.level + 1) : 0);
      state.field.gems.push({ id: 1, xp, tier: 1, pos: { ...state.rider.pos } });
      for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
      const tick = state.clock.tick, pick = card(1);
      const px = pick.x + pick.width / 2, py = pick.y + pick.height / 2;
      send('down', 2, px, py);
      frame();
      send('up', 2, px, py);
      if (chained) {
        expect(c.pickOwed()).toBe(false);
        frame();
        expect(c.ui().handMoment?.name).toBe('swap');
        const nextHand = state.run.overlay;
        send('down', 4, px, py);
        send('move', 4, px - 72, py);
        for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
        send('up', 4, px, py);
        frame();
        expect(state.run.overlay).toBe(nextHand);
        expect([state.stats.cards, c.ui().handMoment?.name]).toEqual([1, 'rest']);
        const next = card(0);
        for (const kind of ['down', 'up'] as const) {
          send(kind, 5, next.x + next.width / 2, next.y + next.height / 2);
          frame();
        }
        for (let n = 0; n < handLimit() && state.clock.tick === tick; n++) frame();
        live();
        expect([state.stats.cards, state.rider.steer.x, state.rider.steer.y]).toEqual([2, 0, 0]);
        return;
      }
      if (immediate) expect([c.ui().handMoment?.name, c.pickOwed()]).toEqual(['rest', true]);
      else { frame(); expect(c.ui().handMoment?.name).toBe('choice'); }
      const aimFirst = immediate || route === 'aim first on departing card';
      if (aimFirst) {
        const right = card(2), x = right.x + right.width / 2, y = right.y + right.height - 8;
        send('down', 4, x, y);
        send('move', 4, x, y - 70);
      }
      const left = card(0), x = left.x + left.width / 2, y = left.y + left.height - 8;
      const rider = aimFirst ? 3 : 4;
      send('down', rider, x, y);
      send('move', rider, x - 80, y);
      for (let n = 0; n < handLimit() && state.clock.tick === tick; n++) frame();
      live();
      expect([state.clock.tick, state.stats.cards, state.rider.steer.x]).toEqual([tick + 1, 1, -1000]);
      if (aimFirst) expect(state.rider.faceToldDir).toEqual({ x: 0, y: -1 });
      return;
    }
    send('down', 2, 170, 620);
    frame();
    send('move', 2, 248, 620);
    const single = route === 'one thumb', paused = route === 'resume';
    const fresh = route === 'fresh landing', queued = route === 'unsettled';
    const cut = route === 'committed cut';
    if (!single) send('down', 3, 960, 384);
    if (!queued) {
      frame();
      if (!single) send('move', 3, route === 'stationary' || route === 'aim after card detail' ? 949 : 990, 384);
      frame();
    }
    if (route === 'aim after card detail') {
      const { xpNeed } = await import('../../../src/sim/cards/xp');
      expect(state.rider.faceToldDir).toEqual({ x: -1, y: 0 });
      state.field.gems.push({ id: 1, xp: xpNeed(state.xp.level), tier: 1, pos: { ...state.rider.pos } });
      for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) frame();
      const tick = state.clock.tick;
      const over = (kind: Parameters<typeof send>[0], position: number) => {
        const hit = card(position);
        send(kind, 3, hit.x + hit.width / 2, hit.y + hit.height / 2);
        frame();
      };
      over('move', 1); over('up', 1);
      over('down', 1);
      for (let n = 0; n < handLimit() && !c.ui().handDetail; n++) frame();
      expect(c.ui().handDetail).toEqual({ card: 1 });
      over('cancel', 1);
      expect([c.ui().handDetail, state.stats.cards]).toEqual([null, 0]);
      over('down', 0); over('up', 0);
      expect(c.ui().handMoment?.name).toBe('choice');
      const right = card(2), x = right.x + right.width / 2, y = right.y + right.height - 8;
      send('down', 3, x, y); frame();
      send('move', 3, x, y - 60);
      for (let n = 0; n < handLimit() && state.clock.tick === tick; n++) frame();
      live();
      expect([state.clock.tick, state.stats.cards, state.rider.steer.x]).toEqual([tick + 1, 1, 1000]);
      expect(state.rider.faceToldDir).toEqual({ x: 0, y: -1 });
      return;
    }
    const sword = state.build.weapons[0]!;
    const attack = () => sword.own['attackNo'];
    if (cut) {
      expect(sword.item).toBe('greatsword');
      const prior = attack();
      for (let i = 0; i < 180 && attack() === prior; ++i) frame();
      expect(attack()).not.toEqual(prior);
      expect(sword.own['faced']).toEqual([0]);
    }
    const armed = attack(), tick = state.clock.tick, gate = state.run.gateTick;
    const layout = c.layout(), hp = state.rider.hp, pos = { ...state.rider.pos };
    const held: boolean[] = [];
    const before = structuredClone(game.stick().steer);
    expect(before.x).toBeGreaterThan(0);
    win.innerWidth = paused ? 768 : 1000;
    if (paused) win.innerHeight = 1024;
    win.dispatchEvent(new Event('resize'));
    if (queued) send('move', 3, 949, 384);
    for (let n = 0; n < 12; ++n) {
      frame();
      if (paused) await game.draw();
      // LR515(h) holds the play, not a particular renderer primitive.
      // The immediately preceding landing can change samePicture eligibility.
      held.push(sink.presenting);
      if (!queued) expect(sink.presenting).toBe(true);
      expect(c.layout()).toBe(layout);
      expect([state.run.gateTick, state.clock.tick, state.run.frozen, state.rider.pos, state.rider.hp,
        c.window().width, canvas.width, attack()]).toEqual([gate + n + 1, tick, true, pos, hp, width, win.innerWidth, armed]);
      if (n !== 2) continue;
      if (paused || cut) send('move', 3, 949, 384);
      if (fresh) {
        send('up', 3, 949, 384);
        // A new landing on the held picture must not own the next ring.
        send('down', 4, 640, 380);
        send('move', 4, 580, 380);
      }
      if (route === 'neutral then beyond') {
        send('move', 3, 958, 384);
        send('move', 3, 949, 384);
        send('move', 3, 960, 384);
      }
    }
    frame();
    const discs = () => game.stick().drawn.filter(d => d.part === 'disc');
    if (paused) {
      await game.draw();
      expect(state.run.pause).not.toBeNull();
      for (let i = 0; i < 36; i++) frame();
      const resume = sink.shown?.controls.find(t => t.id === 'run.pause.resume' && t.enabled && !t.unseen)?.hit;
      if (!resume) throw Error('No live Resume after the large turn');
      for (const kind of ['down', 'up'] as const) {
        send(kind, 4, resume.x + resume.width / 2, resume.y + resume.height / 2);
        frame();
      }
      for (let i = 0; i < 160 && state.run.pause; ++i) frame();
      await game.draw();
      frame();
      expect(state.run.pause).toBeNull();
      for (const kind of ['move', 'up'] as const) {
        send(kind, 2, 400, 760);
        send(kind, 3, 440, 460);
        frame();
        expect([state.rider.faceTold ?? null, state.rider.steer.x, state.rider.steer.y,
          game.stick().middle, discs().length]).toEqual([null, 0, 0, null, 0]);
      }
      return;
    }
    live();
    expect([state.clock.tick, state.run.frozen, c.window().width]).toEqual([tick + 1, false, 1000]);
    expect(game.stick().steer).toEqual(before);
    expect(state.rider.steer.x).toBeGreaterThan(0);
    expect(state.rider.steer.y).toBe(0);
    if (single || fresh) {
      expect([state.rider.faceTold ?? null, discs().length]).toEqual([null, 1]);
      if (fresh) {
        send('up', 4, 580, 380);
        send('down', 3, 660, 380);
        frame();
        expect([state.rider.faceTold ?? null, discs()[1]?.x]).toEqual([null, 660]);
        send('move', 3, 690, 380);
        frame();
        expect([state.rider.faceTold, discs()[1]?.x]).toEqual([1, 690]);
      }
      return;
    }
    if (queued) {
      console.log('first thaw', JSON.stringify({ held, gate: state.run.gateTick, tick: state.clock.tick,
        steer: state.rider.steer, aim: state.rider.faceToldDir, discs: discs().map(d => [d.x, d.y]),
        attack: attack(), faced: sword.own['faced'] }));
      expect(game.stick().drawn.filter(d => d.part === 'inside').map(d => [d.x, d.y]))
        .toEqual([[170, 620], [960, 384]]);
    }
    expect(state.rider.faceToldDir).toEqual({ x: -1, y: 0 });
    expect(discs()[1]?.x).toBeCloseTo(route === 'neutral then beyond' ? 960 : 949, 6);
    if (queued) {
      for (let i = 0; i < 180 && attack() === armed; i++) frame();
      console.log('next cut', state.run.gateTick, state.clock.tick, attack(), sword.own['faced']);
      expect(attack()).not.toEqual(armed);
      expect(sword.own['faced']).toEqual([Math.PI]);
      send('up', 3, 949, 384);
      frame();
      expect([state.rider.faceTold ?? null, game.stick().steer, discs().length]).toEqual([null, before, 1]);
      send('up', 2, 248, 620);
      frame();
      expect([state.rider.steer.x, discs().length]).toEqual([0, 0]);
    }
    if (cut) {
      expect(attack()).toBe(armed);
      expect(sword.own['faced']).toEqual([0]);
      for (let n = 0; n < 45 && (sword.own['faced'] as number[]).length === 1; n++) frame();
      expect([attack(), sword.own['faced']]).toEqual([armed, [0, Math.PI]]);
    }
  } finally {
    game.destroy();
    sink.shown = sink.held = null;
    vi.unstubAllGlobals();
  }
});
