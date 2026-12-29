// A fresh tap must carry the displayed deal even with the riding thumb
// still down. Compare the same earned deal with that thumb lifted.
import styles from '../../src/data/ui/styles.json';
import { words } from '../../src/ui/words';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { DIM_LAYER, parsePaint } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { itemAddress } from '../../src/ui/item-art';
import { type Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { handLimit, SEED, toDefeat } from './helpers';
// Only render publishes a page; show alone is not a presentation.
const sink = vi.hoisted(() => ({ renders: 0, shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { screen: { width: 852, height: 393 }, resolution: 1,
      resize() {}, render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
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

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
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

function images(id: string) {
  return page().items.flatMap((i, z) => i.kind === 'rect' && i.art?.address === itemAddress(id) && i.alpha > 0
    ? [{ z, rect: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, fit: i.art.fit,
      clear: !i.turn && (!i.clip || inside(i.rect, i.clip)) }] : []);
}

const gold = parsePaint(styles.focus_ring.gold)!;
const rings = () => page().items.flatMap(i => i.kind !== 'text' && !i.piece &&
  i.stroke?.color === gold.color && i.strokeW > 0 && i.alpha * i.stroke.alpha > 0
  ? [[...box(i.rect), i.alpha * i.stroke.alpha, i.strokeW]] : []);
const tips = (key: typeof FIRST_CARD | typeof CARD_TOOLS = CARD_TOOLS) => page().items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && (i.told ?? [i.text]).join(' ').replace(/\s+/gu, ' ').trim() === words(key).replace(/\s+/gu, ' ').trim()).length;
const center = (a: Rect) => [a.x + a.width / 2, a.y + a.height / 2];
const distance = (a: Rect, b: Rect) => Math.hypot(...center(a).map((v, j) => v - center(b)[j]));

const rims = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [i.rect] : []);
const nNew = () => page().items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.text === words('run.card.badge_new')).length;
const close = (a: number, b: number) => Math.abs(a - b) < 1e-5;
const match = (a: Rect, b: Rect) => box(a).every((v, j) => close(v, box(b)[j]));

async function sideways(held: boolean, profile = new Map<string, string>(), upright = false) {
  const width = upright ? 393 : 852, height = upright ? 852 : 393;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
    clientHeight: height, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(profile) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = (ticks = 1) => {
    const count = sink.renders;
    next(time += ticks * 16.666667);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  function send(kind: 'down' | 'move' | 'up', pointerId: number, [clientX, clientY]: Point) {
    const event = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      clientX, clientY, pointerId, pointerType: 'touch', isPrimary: pointerId < 11 || (!held && pointerId === 12),
      button: kind === 'move' ? -1 : 0, buttons: kind === 'up' ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (kind === 'up' ? 11 : 1) });
    (kind === 'down' ? canvas : win).dispatchEvent(event);
  }
  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.name !== 'card pane' && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [Math.round(hit.x + hit.width / 2), Math.round(hit.y + hit.height / 2)];
  }
  return { c, game, saves, frame, send, point, win, now: () => time };
}

it('drops a post-blur drag that loses capture before the first thumb reading', async () => {
  const { c, game, saves, send, frame, point, win } = await sideways(false);
  await saves.retry();
  await game.draw(); frame();
  const ride = point('menu.title.ride');
  send('down', 9, ride); send('up', 9, ride);
  for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 6; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const s = c.state()!;
  win.dispatchEvent(new Event('blur'));
  for (let i = 0; i < 120 && !game.controls().some(b => b.id === 'run.pause.resume' && b.enabled); i++) {
    await game.draw(); frame();
  }
  const resume = point('run.pause.resume');
  send('down', 9, resume); send('up', 9, resume);
  for (let i = 0; i < 60 && s.run.pause; i++) frame();
  expect(s.run.pause).toBeNull();
  send('down', 10, [130, 320]); send('move', 10, [225, 320]);
  win.dispatchEvent(Object.assign(new Event('lostpointercapture'), {
    pointerId: 10, pointerType: 'touch', isPrimary: true, buttons: 0,
  }));
  frame(); frame();
  expect(s.rider.steer.x).toBe(0);
  send('down', 10, [130, 320]); send('move', 10, [225, 320]);
  send('down', 11, [810, 240]); send('move', 11, [730, 240]); frame();
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
});

it.each(['retry', 'next'] as const)('takes fresh drags during Ride Out loading into the first field step after %s', async route => {
  const { c, game, saves, send, frame, point } = await sideways(false);
  async function tap(id: string) {
    await game.draw(); frame();
    for (let i = 0; i < 180 && !game.controls().some(b => b.id === id && b.enabled); i++) frame();
    const at = point(id);
    send('down', 9, at); send('up', 9, at);
  }
  await saves.retry();
  await tap('menu.title.ride');
  for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 6; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  // Old contacts remain on the glass while another finger navigates results.
  send('down', 8, [145, 300]); send('move', 8, [64, 300]); frame();
  expect(c.state()!.rider.steer.x).toBeLessThan(0);
  if (route === 'next') {
    send('down', 13, [725, 242]); send('move', 13, [810, 242]); frame();
    expect(c.state()!.rider.faceTold).toBe(1);
    c.state()!.clock.held = 'cleared'; // last boss down; play the settlement
    for (let i = 0; i < handLimit() && !c.state()!.run.end; i++) frame();
    expect(c.screen().id).toBe('victory');
  } else toDefeat(c);
  await saves.retry();
  await tap(route === 'next' ? 'run.victory.next' : 'run.result.retry');
  await tap('menu.loadout.ride_out');
  frame();
  expect(c.asking()).toBe(true);
  // A repeat on Ride Out must not take the aim slot ahead of the field drag.
  send('down', 12, point('menu.loadout.ride_out')); send('move', 12, [635, 343]);
  send('down', 10, [145, 300]); send('move', 10, [231, 300]);
  send('down', 11, [810, 242]); send('move', 11, [725, 242]);
  frame();
  for (let i = 0; i < 30 && (c.asking() || game.world().entering || !c.state()?.clock.tick); i++) {
    await game.draw(); frame();
  }
  const s = c.state()!;
  expect(LIVE_SCREENS).toContain(c.screen().id);
  expect(s.clock.tick).toBe(1);
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
  if (route === 'next') return;
  send('up', 8, [64, 300]); frame();
  expect(s.rider.steer.x).toBeGreaterThan(0);
  send('up', 10, [231, 300]); send('up', 11, [725, 242]); frame();
  expect([s.rider.steer.x, s.rider.faceTold]).toEqual([0, undefined]);
  send('up', 12, [635, 343]);
});

async function earnedCheckpoint() {
  const profile = new Map<string, string>();
  const first = await sideways(false, profile);
  await first.saves.retry();
  await first.game.draw(); first.frame();
  const ride = first.point('menu.title.ride');
  first.send('down', 9, ride); first.send('up', 9, ride);
  for (let i = 0; i < handLimit() && (first.c.state()?.clock.tick ?? 0) < 517; i++) {
    if (first.c.asking() || first.game.world().entering) await first.game.draw();
    first.frame();
  }
  first.send('down', 10, [183, 312]); first.frame();
  first.send('move', 10, [167, 312]);
  for (let i = 0; i < 80; i++) first.frame();
  first.send('up', 10, [167, 312]);
  const choice = first.point('card:0');
  first.send('down', 12, choice); first.frame(); first.send('up', 12, choice);
  for (let i = 0; i < 45; i++) { first.frame(); await Promise.resolve(); }
  await first.saves.retry();
  const save = first.saves.run();
  if (save.kind !== 'ready') throw Error('Expected an automatic post-pick save');
  const { clock, run, rider } = save.state;
  expect([clock.tick, run.pause, run.overlay]).toEqual([538, null, null]);
  const reopened = new Map(profile);
  destroy!();
  return { reopened, clock, rider };
}

it.each(['menu.title.ride', 'menu.title.resume'])('takes only fresh loading drags from %s', async id => {
  const saved = id === 'menu.title.resume' ? await earnedCheckpoint() : null;
  const { c, game, saves, frame, send, point, win } = await sideways(false, saved?.reopened);
  await saves.retry();
  await game.draw(); frame();
  const button = point(id);
  send('down', 9, button); send('up', 9, button);
  frame();
  expect(c.asking()).toBe(true);
  // A switch away discards these contacts. Neither the old drag nor
  // another press of the loading button may claim the new thumbs' slots.
  send('down', 8, [135, 320]); send('move', 8, [55, 320]);
  win.dispatchEvent(new Event('blur'));
  send('down', 9, button); send('move', 9, [540, 300]);
  send('down', 10, [130, 335]); send('move', 10, [214, 335]);
  send('down', 11, [810, 240]); send('move', 11, [730, 240]);
  frame();
  const before = saved?.clock.tick ?? 0;
  for (let i = 0; i < 30 && (c.state()?.clock.tick ?? before) === before; i++) {
    await game.draw(); frame();
  }
  const s = c.state()!;
  expect(LIVE_SCREENS).toContain(c.screen().id);
  expect(s.clock.tick).toBe(before + 1);
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
  send('up', 10, [214, 335]); send('up', 11, [730, 240]); frame();
  expect([s.rider.steer.x, s.rider.faceTold]).toEqual([0, undefined]);
  send('up', 9, [540, 300]);
});

it('rides and aims from the first field after loading a live checkpoint via Main Menu', async () => {
  const { reopened, clock, rider } = await earnedCheckpoint();
  const { c, game, send, frame, point } = await sideways(false, reopened);
  await game.draw(); frame();
  const tap = async (id: string) => {
    for (let i = 0; i < 60 && !page().controls.some(t => t.id === id && t.enabled && !t.unseen); i++) {
      await game.draw(); frame();
    }
    const at = point(id);
    send('down', 9, at); send('up', 9, at);
  };
  for (const id of ['menu.title.main_menu', 'resume_card']) {
    await tap(id); await game.draw(); frame();
  }
  await tap('menu.resume.resume');
  frame();
  expect(c.asking()).toBe(true);
  const left: Point = [130, 335], right: Point = [810, 240];
  for (const [x, y] of [left, right]) {
    expect(page().controls.filter(({ unseen, hit }) => !unseen &&
      x >= hit.x && x < hit.x + hit.width && y >= hit.y && y < hit.y + hit.height).map(t => t.id)).toEqual([]);
  }
  send('down', 10, left); send('move', 10, [214, 335]);
  send('down', 11, right); send('move', 11, [730, 240]);
  frame();
  await game.draw();
  frame();
  const s = c.state()!;
  expect([c.screen().id, s.clock.tick]).toEqual(['hud', clock.tick]);
  for (let i = 0; i < 10 && s.clock.tick === clock.tick; i++) { await game.draw(); frame(); }
  expect([c.screen().id, s.clock.tick]).toEqual(['hud', clock.tick + 1]);
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
  for (let i = 0; i < 8; i++) frame();
  expect(s.rider.pos.x).toBeGreaterThan(rider.pos.x);
  expect(s.rider.faceTold).toBe(-1);
  send('up', 10, [214, 335]); send('up', 11, [730, 240]); frame();
  expect([s.rider.steer.x, s.rider.faceTold]).toEqual([0, undefined]);
});

async function pausedWithBothThumbs() {
  const { c, game, saves, send, frame, point, win } = await sideways(false);
  async function target(id: string) {
    for (let i = 0; i < 180; i++) {
      await game.draw(); frame();
      if (page().controls.some(t => t.id === id && t.enabled && !t.unseen)) break;
    }
    return point(id);
  }
  async function tap(id: string) {
    const at = await target(id);
    send('down', 12, at); send('up', 12, at);
  }
  await saves.retry();
  await tap('menu.title.ride');
  for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 6; i++) {
    await game.draw(); frame();
  }
  send('down', 8, [145, 300]); send('move', 8, [64, 300]);
  send('down', 9, [725, 242]); send('move', 9, [810, 242]); frame();
  const old = c.state()!;
  expect([Math.sign(old.rider.steer.x), old.rider.faceTold]).toEqual([-1, 1]);
  await tap('pause');
  return { c, game, send, frame, old, tap, target, win };
}

it.each(['aim', 'steer', 'both', 'jitter', 'center'] as const)('on Resume takes only deliberate new motion of a held thumb: %s', async motion => {
  const { c, send, frame, old: s, tap } = await pausedWithBothThumbs();
  await tap('run.pause.resume');
  expect(c.resumeOwed()).toBe(true);
  const before = s.clock.tick;
  const aim = motion === 'aim' || motion === 'both';
  const steer = motion === 'steer' || motion === 'both';
  if (aim) send('move', 9, [725, 157]);
  if (steer) send('move', 8, [230, 300]);
  if (motion === 'center') send('move', 9, [725, 242]);
  if (motion === 'jitter') {
    send('move', 9, [810, 241]);
    send('move', 8, [65, 300]);
  }
  frame();
  expect([c.screen().id, s.clock.tick]).toEqual(['hud', before + 1]);
  expect(Math.sign(s.rider.steer.x)).toBe(steer ? 1 : 0);
  expect(s.rider.faceToldDir).toEqual(aim ? { x: 0, y: -1 } : undefined);
  send('up', 9, [725, 157]); send('up', 8, [230, 300]); frame();
  expect([s.rider.steer.x, s.rider.faceToldDir]).toEqual([0, undefined]);
});

it('takes fresh steer and aim on the first step after Pause → Restart', async () => {
  const { c, game, send, frame, old, tap } = await pausedWithBothThumbs();
  await tap('run.pause.restart');
  await tap('run.pause.restart_btn');
  frame();
  const s = c.state()!;
  expect(s).not.toBe(old);
  expect(s.clock.tick).toBe(0);
  send('down', 10, [130, 335]); send('move', 10, [214, 335]);
  send('down', 11, [810, 240]); send('move', 11, [730, 240]);
  for (let i = 0; i < 30 && !s.clock.tick; i++) { await game.draw(); frame(); }
  expect(s.clock.tick).toBe(1);
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
});

it('takes fresh steer and aim on the first step after End the Run and Ride Out', async () => {
  const { c, game, send, frame, old, tap } = await pausedWithBothThumbs();
  await tap('run.pause.leave');
  await tap('run.pause.leave_end_btn');
  await tap('run.pause.leave_end_btn');
  frame();
  expect(old.run.end?.route).toBe('endRun');
  expect(c.screen().id).toBe('main_menu');
  for (const id of ['level_select', 'menu.map.enter', 'menu.land.start', 'menu.loadout.ride_out']) await tap(id);
  frame();
  expect(c.asking()).toBe(true);
  send('down', 10, [130, 335]); send('move', 10, [214, 335]);
  send('down', 11, [810, 240]); send('move', 11, [730, 240]);
  for (let i = 0; i < 30 && !c.state()?.clock.tick; i++) { await game.draw(); frame(); }
  const s = c.state()!;
  expect(s.clock.tick).toBe(1);
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
  send('up', 8, [64, 300]); send('up', 9, [810, 242]); frame();
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
});

it('replaces held thumbs after Save and Leave in the same session', async () => {
  const { c, game, send, frame, old, tap } = await pausedWithBothThumbs();
  await tap('run.pause.leave');
  await tap('run.pause.leave_save_btn');
  await tap('resume_card');
  await tap('menu.resume.resume');
  frame();
  expect(c.asking()).toBe(true);
  send('down', 10, [130, 335]); send('move', 10, [214, 335]);
  send('down', 11, [810, 240]); send('move', 11, [730, 240]);
  for (let i = 0; i < 30; i++) {
    await game.draw(); frame();
  }
  expect(c.screen().id).toBe('pause');
  send('up', 10, [214, 335]); send('up', 11, [730, 240]);
  await tap('run.pause.resume');
  send('down', 14, [180, 360]); send('move', 14, [258, 360]);
  send('down', 15, [678, 360]); send('move', 15, [600, 360]); frame();
  const s = c.state()!;
  expect([c.screen().id, s.clock.tick]).toEqual(['hud', old.clock.tick + 1]);
  expect([Math.sign(s.rider.steer.x), s.rider.faceTold]).toEqual([1, -1]);
});

it.each(['touch', 'Escape'])('takes a fresh aiming thumb on the departing Resume button after %s without losing the dodge', async via => {
  const { c, send, frame, old: s, tap, target, win } = await pausedWithBothThumbs();
  send('up', 8, [64, 300]); send('up', 9, [810, 242]);
  if (via === 'touch') await tap('run.pause.resume');
  else {
    await target('run.pause.resume');
    for (const type of ['keydown', 'keyup']) {
      win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code: 'Escape', repeat: false, shiftKey: false }));
    }
  }
  expect(c.resumeOwed()).toBe(true);
  const before = s.clock.tick;
  const hit = page().controls.find(t => t.id === 'run.pause.resume' && t.enabled && !t.unseen)!.hit;
  // Only the right tip of the landscape Resume button is in the aiming half.
  const aim: Point = [Math.round(hit.x + hit.width - 8), Math.round(hit.y + hit.height / 2)];
  expect(aim[0]).toBeGreaterThan(852 / 2);
  send('down', 10, [130, 335]); send('move', 10, [214, 335]);
  send('down', 11, aim); send('move', 11, [aim[0], aim[1] - 64]);
  frame();
  expect(c.replay()!.inputs.filter(i => i.type === 'resume')).toHaveLength(1);
  expect([c.screen().id, s.clock.tick]).toEqual(['hud', before + 1]);
  expect(s.rider.steer.x).toBeGreaterThan(0);
  expect(s.rider.faceToldDir).toEqual({ x: 0, y: -1 });
  send('up', 11, [aim[0], aim[1] - 64]); send('up', 10, [214, 335]);
  frame();
  expect([s.rider.steer.x, s.rider.faceToldDir]).toEqual([0, undefined]);
});

it('dodges and aims on the first step after touch Resume from a hidden fight', async () => {
  const { c, game, saves, frame, send, point } = await sideways(false);
  await saves.retry();
  await game.draw(); frame();
  const ride = point('menu.title.ride');
  send('down', 9, ride); send('up', 9, ride);
  for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 504; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const s = c.state()!, rider = s.rider;
  send('down', 10, [180, 360]); send('move', 10, [258, 360]);
  send('down', 11, [750, 360]); send('move', 11, [678, 360]);
  frame();
  expect([Math.sign(rider.steer.x), rider.faceTold]).toEqual([1, -1]);
  const before = s.clock.tick;
  function hide(hidden: boolean) {
    Object.assign(document, { hidden, visibilityState: hidden ? 'hidden' : 'visible' });
    document.dispatchEvent(new Event('visibilitychange'));
  }
  hide(true);
  expect(s.run.pause?.stage).toBe('menu');
  hide(false);
  await game.draw(); frame();
  const resume = point('run.pause.resume');
  const x = rider.pos.x;
  send('down', 12, resume); send('up', 12, resume);
  send('down', 10, [180, 360]); send('move', 10, [102, 360]);
  send('down', 11, [678, 360]); send('move', 11, [750, 360]);
  for (let i = 0; i < 3; i++) {
    frame();
    expect([s.clock.tick, s.run.pause]).toEqual([before + i + 1, null]);
    expect([Math.sign(rider.steer.x), rider.faceTold]).toEqual([-1, 1]);
  }
  expect(rider.pos.x).toBeLessThan(x);
  send('up', 10, [102, 360]); send('up', 11, [750, 360]);
  frame();
  expect([rider.steer.x, rider.faceTold]).toEqual([0, undefined]);
});

it.each(['across', 'inside'])('takes a fresh upward aim %s the closing Rise button after a lethal hit', async where => {
  const { c, game, saves, frame, send, point } = await sideways(true);
  const { firstRideStart } = await import('../../src/sim/index');
  const start = firstRideStart();
  await saves.retry();
  await game.draw(); frame();
  game.startRun({ ...start, firstRun: false, purchases: { ...start.purchases, revive: true },
    loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, c.capRow());
  await game.draw();
  const s = c.state()!;
  for (let i = 0; i < handLimit() && s.clock.tick < 15; i++) frame();
  send('down', 10, [180, 312]); send('move', 10, [260, 312]);
  send('down', 15, [740, 300]); send('move', 15, [650, 300]);
  for (let i = 0; i < 12; i++) frame();
  expect(s.rider.faceToldDir).toEqual({ x: -1, y: 0 });
  s.rider.hp = 1;
  s.hazards.push({ id: -1, ownerId: -1, owner: 'boss', attack: 'strike', class: 'Hit', phase: 'live',
    shape: { kind: 'circle', ...s.rider.pos, r: 1 }, liveAt: s.clock.tick, endAt: s.clock.tick + 2, once: true, own: {} });
  for (let i = 0; i < 5 && !s.run.overlay; i++) frame();
  const prompt = s.run.overlay;
  if (prompt?.kind !== 'revive') throw Error('Expected Rise Again');
  send('up', 15, [650, 300]);
  for (let i = 0; i < handLimit() && s.run.gateTick <= prompt.inputFrom; i++) frame();
  const rise = point('run.revive.rise');
  send('down', 11, rise); send('up', 11, rise);
  expect(c.riseOwed()).toBe(true);
  const before = s.clock.tick;
  expect(s.rider.reviveLeft).toBe(1);
  const y = rise[1] + (where === 'inside' ? 0 : 65);
  send('down', 12, [rise[0], y]);
  send('move', 12, [rise[0], y - 65]);
  frame();
  expect(s.rider.reviveLeft).toBe(0);
  expect([s.run.overlay, s.clock.tick]).toEqual([null, before + 1]);
  expect(s.stats.rises).toBe(1);
  expect(s.rider.faceToldDir).toEqual({ x: 0, y: -1 });
  for (let i = 0; i < 120; i++) {
    const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
    if (lane?.kind === 'capsule') {
      expect(s.rider.vel.x).toBeGreaterThan(0);
      expect(lane.y1).toBeLessThan(lane.y0);
      expect(lane.x1).toBeCloseTo(lane.x0);
      return;
    }
    frame();
  }
  throw Error('No revived Lance strike');
});

it.each(['held', 'fresh on Rise'])('aims the first revived Lance with steering %s', async steering => {
  const fresh = steering === 'fresh on Rise';
  const { c, game, saves, frame, send, point } = await sideways(true, undefined, fresh);
  const { firstRideStart } = await import('../../src/sim/index');
  const start = firstRideStart();
  await saves.retry();
  await game.draw(); frame();
  game.startRun({ ...start, firstRun: false, purchases: { ...start.purchases, revive: true },
    loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, c.capRow());
  await game.draw();
  const s = c.state()!;
  for (let i = 0; i < handLimit() && s.clock.tick < 15; i++) frame();
  if (steering === 'held') {
    send('down', 10, [180, 312]);
    send('move', 10, [260, 312]);
    for (let i = 0; i < 12; i++) frame();
    expect(s.rider.vel.x).toBeGreaterThan(0);
  }
  s.rider.hp = 0;
  for (let i = 0; i < handLimit() && !s.run.overlay; i++) frame();
  const prompt = s.run.overlay;
  if (prompt?.kind !== 'revive') throw Error('Expected Rise Again');
  for (let i = 0; i < handLimit() && s.run.gateTick <= prompt.inputFrom; i++) frame();
  const rise = point('run.revive.rise');
  send('down', 11, rise);
  send('up', 11, rise);
  expect(c.riseOwed()).toBe(true);
  const before = s.clock.tick;
  const x = s.rider.pos.x;
  if (fresh) {
    send('down', 10, [rise[0] - 60, rise[1]]);
    send('move', 10, [rise[0] - 45, rise[1]]);
  }
  send('down', 12, fresh ? [360, 605] : [784, 300]);
  if (fresh) send('move', 10, rise);
  send('move', 12, fresh ? [251, 605] : [675, 300]);
  frame();
  expect(s.stats.rises).toBe(1);
  expect(s.rider.pos.x).toBeGreaterThan(x);
  expect(s.rider.faceTold).toBe(-1);
  for (let i = 0; i < 120; i++) {
    const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
    if (lane?.kind === 'capsule') {
      expect(s.rider.vel.x).toBeGreaterThan(0);
      expect(lane.x1).toBeLessThan(lane.x0);
      return;
    }
    frame();
  }
  throw Error('No revived Lance strike');
});

it('takes a new aim inside the departing Collect button while the left thumb keeps riding', async () => {
  const { c, game, saves, frame, send, point } = await sideways(true);
  const { firstRideStart, buildModules, createSim } = await import('../../src/sim/index');
  const start = firstRideStart();
  start.firstRun = false;
  start.loadout.starter = 'knight_lance';
  await saves.retry();
  await game.draw(); frame();
  game.startRun(start, SEED, c.capRow());
  await game.draw();
  const s = c.state()!, rider = s.rider;
  const { modules, ctx } = createSim(start, SEED, c.capRow(), buildModules());
  for (let i = 0; i < handLimit() && s.clock.tick < 15; i++) frame();
  send('down', 10, [155, 340]); send('move', 10, [230, 340]);
  send('down', 11, [770, 340]); send('move', 11, [685, 340]);
  for (let i = 0; i < 12; i++) frame();
  expect(rider.faceToldDir).toEqual({ x: -1, y: 0 });
  modules.chests.drop(s, ctx, { x: rider.pos.x + 1, y: rider.pos.y }, 'elite');
  for (let i = 0; i < 500 && !game.controls().some(t => t.id === 'run.chest.collect' && t.enabled); i++) frame();
  const chest = s.run.overlay;
  if (chest?.kind !== 'chest' || chest.stage !== 'summary') throw Error('Expected a chest summary');
  for (let i = 0; i < 60 && s.run.gateTick <= chest.inputFrom; i++) frame();
  send('up', 11, [685, 340]);
  const collect = point('run.chest.collect');
  send('down', 12, collect); send('up', 12, collect);
  expect(c.closeOwed()).toBe(true);
  const before = s.clock.tick, x = rider.pos.x;
  const [cx, cy] = collect;
  send('down', 13, [cx + 70, cy]);
  send('move', 13, [cx + 70, cy - 15]);
  send('move', 13, [cx + 70, cy - 95]);
  frame();
  expect([s.run.overlay, s.clock.tick]).toEqual([null, before + 1]);
  expect(rider.pos.x).toBeGreaterThan(x);
  expect(rider.faceToldDir).toEqual({ x: 0, y: -1 });
  for (let i = 0; i < 120; i++) {
    const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
    if (lane?.kind === 'capsule') {
      expect(rider.vel.x).toBeGreaterThan(0);
      expect(lane.x1).toBeCloseTo(lane.x0);
      expect(lane.y1).toBeLessThan(lane.y0);
      return;
    }
    frame();
  }
  throw Error('No new Lance strike after Collect');
});

it('takes both new drags on the first step out of the chest summary', async () => {
  const { c, game, saves, frame, send, point } = await sideways(false);
  const { firstRideStart } = await import('../../src/sim/index');
  const start = firstRideStart();
  await saves.retry();
  await game.draw(); frame();
  game.startRun({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, c.capRow());
  await game.draw();
  const s = c.state()!, rider = s.rider;
  for (let i = 0; i < handLimit() && s.clock.tick < 27; i++) frame();
  s.field.chests.push({ id: 1, pos: { ...rider.pos }, source: 'boss', baseGold: 60, opened: false, touched: false });
  frame();
  for (let i = 0; i < 500 && !game.controls().some(t => t.id === 'run.chest.collect' && t.enabled); i++) frame();
  const chest = s.run.overlay;
  if (chest?.kind !== 'chest' || chest.stage !== 'summary') throw Error('Expected a chest summary');
  for (let i = 0; i < 60 && s.run.gateTick <= chest.inputFrom; i++) frame();
  const collect = point('run.chest.collect');
  send('down', 12, collect); send('up', 12, collect);
  expect(c.closeOwed()).toBe(true);
  const before = s.clock.tick, x = rider.pos.x;
  send('down', 10, [155, 340]); send('move', 10, [230, 340]);
  send('down', 11, [770, 340]); send('move', 11, [685, 340]);
  frame();
  expect([s.run.overlay, s.clock.tick]).toEqual([null, before + 1]);
  expect.soft([Math.sign(rider.steer.x), rider.faceTold]).toEqual([1, -1]);
  expect.soft(rider.pos.x).toBeGreaterThan(x);
  for (let i = 0; i < 120; i++) {
    const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
    if (lane?.kind === 'capsule') {
      expect(rider.vel.x).toBeGreaterThan(0);
      expect(lane.x1).toBeLessThan(lane.x0);
      return;
    }
    frame();
  }
  throw Error('No new Lance strike after the summary');
});

it.each([
  { route: 'held', calm: false, held: true },
  { route: 'held calm', calm: true, held: true },
  { route: 'released', calm: false, held: false },
  { route: 'turnout', calm: false, held: false },
  { route: 'mixed', calm: false, held: true },
])('earned sideways Lance: $route', async ({ route, calm, held }) => {
  const { c, game, saves, frame, send, point, win, now } = await sideways(held);
  if (calm) c.setReduceMotion('on');
  game.setTextSize(125);
  await saves.retry();
  await game.draw();
  frame();
  const ride = point('menu.title.ride');
  send('down', 9, ride);
  send('up', 9, ride);
  for (let i = 0; i < handLimit() && (c.state()?.clock.tick ?? 0) < 517; i++) {
    if (c.asking() || game.world().entering) await game.draw();
    frame();
  }
  const state = c.state()!, { rider, clock, run } = state;
  const steps = (n: number) => { for (let i = 0; i < n; i++) frame(); };
  const discs = () => game.stick().drawn.filter(d => d.part === 'disc').length;
  const sword = 'greatsword', id = 'knight_lance';
  const attack = (tick: number, weapon: string, phase: 'live' | 'tell', sign: number) => {
    const a = state.shapes.find(s => s.weapon === weapon && s.phase === phase);
    const shape = a?.shape;
    const way = shape?.kind === 'capsule' ? shape.x1 - shape.x0
      : shape?.kind === 'sector' ? Math.cos(shape.dir) : 0;
    const facts = { route, tick: clock.tick, weapon, phase, shape: a, faced: state.build.weapons[0].own['faced'],
      steer: rider.steer, dir: rider.dir, told: rider.faceToldDir, discs: discs() };
    console.log('thumb attack', JSON.stringify(facts));
    expect.soft([clock.tick, shape?.kind, Math.sign(way)]).toEqual([tick, weapon === id ? 'capsule' : 'sector', sign]);
    if (weapon === id) expect.soft(way).toBeCloseTo(sign * 2.2);
  };

  expect([run.gateTick, clock.tick]).toEqual([517, 517]);
  send('down', 10, [183, 312]);
  frame();
  send('move', 10, [167, 312]);
  steps(2);
  send('down', 11, [649, 310]);
  frame();
  send('move', 11, [728, 310]);
  frame();
  expect([clock.tick, rider.dir.x, rider.faceTold, discs()]).toEqual([522, -1, 1, 2]);
  const steer = { ...rider.steer };
  expect(steer.x).toBeLessThan(0);
  steps(7);
  attack(529, sword, 'tell', 1);
  steps(8);
  const hand = run.overlay;
  if (hand?.kind !== 'hand') throw Error('Expected first offer at T537');
  const deal = [id, 'blight_curse', 'relic_trolls_heart'];
  console.log('thumb offer', JSON.stringify({ route, seed: state.meta.seed, hand, steer, ride, gate: run.gateTick }));
  expect([clock.tick, run.gateTick, rider.hp, state.xp.level, hand.handNo, hand.op, hand.cards.map(k => k.item)])
    .toEqual([537, 537, 60, 2, 1, 1, deal]);
  expect([c.window().touch, c.window().deviceScale, c.layout().family, c.store.textSizePct(),
    c.options().reduceMotion, c.ui().lesson?.device]).toEqual([true, 1, 'sideways_phone', 125, calm, 'touch']);
  attack(537, sword, 'live', 1);
  const cut = state.shapes.find(s => s.weapon === sword && s.phase === 'live')?.id;
  const rack = () => pieces('slot.hud').map(i => box(i.rect));
  const homes = Array.from({ length: 12 }, (_, i) => [16 + i % 6 * 30, i < 6 ? 59 : 91, 28, 28]);
  const picks = () => c.replay()!.inputs.filter(a => a.type === 'pick');
  const credits = () => [FIRST_CARD, CARD_TOOLS].map(key => !!c.ui().lessonsSeen?.includes(key));
  const charges = { reroll: 1, hold: 1, banish: 1, redraw: 0 };
  const inventory = () => [state.stats.cards, state.build.weapons.map(w => [w.item, w.rank]), state.build.relics.length];
  const before = [0, [[sword, 1]], 0];
  function ready() {
    expect([clock.tick, c.ui().handMoment?.name, c.ui().handOpen, tips(FIRST_CARD), tips(), nNew(), discs()])
      .toEqual([537, 'rest', 0, 1, 1, 3, 0]);
    expect([rack(), point('card:0'), credits(), inventory(), picks(), state.charges])
      .toEqual([homes, [214, 221], [false, false], before, [], charges]);
    expect(rims().map(center)).toEqual([[214, 220.75], [426, 220.75], [638, 220.75]]);
  }
  steps(60);
  ready();
  // Lift the aiming thumb alone in both reproductions. The control
  // additionally releases the rider, with the same combat history.
  const restGate = run.gateTick;
  send('up', 11, [728, 310]);
  if (!held) send('up', 10, [167, 312]);
  steps(4);
  ready();
  const target = point('card:0');
  // The same rest has already been submitted. Move a mouse off the
  // controls, then tap by touch before the next frame. Touch is last
  // again, but this is no longer a touch-only surface.
  if (route === 'mixed') {
    const move = Object.assign(new Event('pointermove', { cancelable: true }), {
      clientX: 830, clientY: 200, pointerId: 1, pointerType: 'mouse', isPrimary: true, button: -1, buttons: 0,
    });
    Object.defineProperty(move, 'timeStamp', { value: now() + 0.5 });
    win.dispatchEvent(move);
  }
  send('down', 12, target);
  frame();
  ready();
  const gate = run.gateTick;
  if (!calm) expect([restGate, gate]).toEqual([570, 575]);
  const rows = rims(), faces = deal.map(k => images(k)[0].rect);
  const prior = () => images(sword).map(i => [box(i.rect), i.alpha, i.dark, i.clear]);
  const gear = prior(), room = pieces('slot.hud')[1].rect;
  expect(gear).toHaveLength(1);
  const pips = () => pieces('pips').filter(k => inside(k.rect, room) && k.piece?.state === 'diamond filled').length;
  console.log('thumb rest', JSON.stringify({ route, restGate, gate, rows, faces, gear, target, stick: game.stick() }));
  const faults: Record<string, number[]> = {}, path: Rect[] = [];
  const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
  send('up', 12, target);
  for (let n = 0; n < 24; n++) {
    frame();
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'choice', step: n, steps: 24, chosen: 0, by: 'pick' });
    expect([run.gateTick, clock.tick, inventory(), picks(), state.charges, credits(), discs()])
      .toEqual([gate, 537, before, [], charges, [false, false], 0]);
    const check = (key: string, ok: boolean) => { if (!ok) (faults[key] ??= []).push(n); };
    const art = images(id), now = rims(), ring = rings();
    if (route === 'mixed') {
      // Reject the carried rack, not the pick. Do not prescribe how the
      // ordinary presenter should animate its own cards or badges.
      expect(rack()).toHaveLength(12);
      expect(rack()).not.toEqual(homes);
      console.log('mixed fallback', JSON.stringify({ n, rack: rack(), art, news: nNew() }));
      continue;
    }
    const live = m.parts.cards.flatMap((k, j) => k.light > 0 ? [j] : []);
    const sheet = page().items.some(i => i.kind !== 'text' && i.alpha > 0 && same(box(i.rect), [397, 82, 228, 287]));
    const dim = page().items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
    check('columns', now.length === live.length && now.every((r, j) => close(center(r)[0], center(rows[live[j]])[0])
      && (!calm || match(r, rows[live[j]]))));
    check('single badges', nNew() === live.length);
    check('no detail', !sheet);
    check('rack', same(rack(), homes) && dim >= 0 && pieces('slot.hud').every(i => page().items.indexOf(i) > dim && i.alpha === 1));
    check('gear', same(gear, prior()) && pips() === 0);
    check('tips retired', !tips(FIRST_CARD) && !tips());
    if (calm) {
      check('still', m.parts.slotLit && m.parts.flight === null && same(ring, [[...box(room), 1, 3]]));
      check('faces', deal.every((k, j) => {
        const a = images(k);
        return live.includes(j) ? a.length === 1 && match(a[0].rect, faces[j])
          && close(a[0].alpha, m.parts.cards[j].light) : !a.length;
      }));
    } else {
      check('source', !!art[0] && match(art[0].rect, faces[0]) && close(art[0].alpha, m.parts.cards[0].light));
      check('copies', art.length === (n < 8 ? 1 : 2) && !ring.length && !m.parts.slotLit);
      const cue = art[1];
      if (cue) {
        path.push(cue.rect);
        check('bright', cue.clear && cue.alpha === 1 && !cue.dark && inside(cue.rect, c.layout().safe));
      }
    }
    console.log('thumb choice', JSON.stringify({ route, n, now, news: nNew(), sheet, rack: rack(), gear: prior(), art, ring }));
  }
  // The chosen card has flown home, but its last picture still stands.
  // Start a fresh aim before the new Lance commits its first thrust.
  if (route === 'turnout') {
    send('down', 10, [183, 312]);
    send('move', 10, [135, 312]);
  }
  const earlyAim = route === 'held' || route === 'turnout';
  if (earlyAim) {
    send('down', 13, [649, 310]);
    send('move', 13, [728, 310]);
  }
  frame();
  const seated = images(id);
  console.log('thumb return', JSON.stringify({ route, gate: run.gateTick, tick: clock.tick, seated, faults, path,
    gap: path.length && seated.length ? distance(path.at(-1)!, seated[0].rect) : null, picks: picks(), stick: game.stick() }));
  expect([c.screen().id, run.overlay, run.gateTick, clock.tick, inventory(), state.charges, picks(), credits()])
    .toEqual(['hud', null, gate + 1, 538, [1, [[sword, 1], [id, 1]], 0], charges,
      [{ type: 'pick', position: 0, tick: gate }], [true, true]]);
  expect([rack(), pips(), rings(), seated.map(a => [box(a.rect), a.alpha, a.dark, a.clear])])
    .toEqual([homes, 1, [], [[[48, 61, 24, 24], 1, 0, true]]]);
  expect(state.shapes.find(s => s.weapon === sword && s.phase === 'live')?.id).toBe(cut);
  if (!earlyAim) expect([rider.faceTold, rider.faceToldDir]).toEqual([undefined, undefined]);
  attack(538, sword, 'live', 1);
  attack(538, id, 'tell', earlyAim ? 1 : -1);
  if (route === 'turnout') {
    // Neither thumb moves again: the drags during flight must reach combat.
    expect.soft(rider.steer.x).toBeLessThan(0);
    steps(6);
    attack(544, id, 'live', 1);
    expect([Math.sign(rider.steer.x), rider.faceTold, discs()]).toEqual([-1, 1, 2]);
    return;
  }
  if (route === 'mixed') {
    expect([discs(), rider.steer]).toEqual([1, steer]);
    send('up', 10, [167, 312]);
    return;
  }
  if (held) {
    if (route === 'held') {
      expect(rider.steer).toEqual(steer);
      steps(2);
    } else {
      expect([discs(), rider.steer]).toEqual([1, steer]);
      send('down', 13, [649, 310]);
      frame();
      send('move', 13, [728, 310]);
      frame();
    }
    attack(540, id, 'tell', 1);
    steps(4);
    attack(544, id, 'live', 1);
    expect([rider.dir.x, rider.faceTold, discs()]).toEqual([-1, 1, 2]);
    steps(2);
    attack(546, sword, 'tell', 1);
    steps(7);
    attack(553, sword, 'live', 1);
    frame();
    send('up', 13, [728, 310]);
    frame();
    expect([rider.steer, rider.faceTold, discs()]).toEqual([steer, undefined, 1]);
    attack(555, sword, 'live', 1);
    steps(40);
    attack(595, sword, 'tell', -1);
    steps(8);
    attack(603, sword, 'live', -1);
    steps(25);
    attack(628, id, 'tell', -1);
    steps(6);
    attack(634, id, 'live', -1);
    steps(6);
    expect([clock.tick, picks().length, rider.steer]).toEqual([640, 1, steer]);
    send('up', 10, [167, 312]);
  }
  expect(faults).toEqual({});
  if (!calm) {
    expect(path).toHaveLength(16);
    expect(path[0]).toEqual(faces[0]);
    expect(path.at(-1)).toEqual(seated[0].rect);
    const mean = distance(faces[0], seated[0].rect) / 15;
    const strides = path.slice(1).map((r, j) => distance(path[j], r));
    expect(strides.every(d => d > 0 && d <= 1.5 * mean + 1e-5)).toBe(true);
  }
});
