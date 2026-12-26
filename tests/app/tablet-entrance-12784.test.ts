// Y12784. Reuse the tablet-early-cancel-12530 host and real Settings touches.
// A moving lesson can pass every test starting at the first armed rest.
// Capture each submitted composition before an optional caps refresh.
import '../ui/fit/limit-loop';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { PANE } from '../../src/ui/binders/hand-detail';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import type { Composed } from '../../src/ui/compose';
import type { Rect } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { handLimit } from './helpers';

// Same external stage, art and browser boundaries as tablet-key-seats-12363.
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const page = () => sink.rendered!;
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
const pieces = (part: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.piece?.part === part ? [i] : []);
type Point = [number, number];
let destroy: (() => void) | undefined;
afterEach(() => {
  destroy?.();
  destroy = undefined;
  sink.shown = sink.rendered = null;
  vi.unstubAllGlobals();
});

async function witness(readCaps: boolean, cadence: boolean) {
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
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
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = (ticks = 1, ms = ticks * 16.667) => {
    const count = sink.renders;
    next(time += ms);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };
  let pointer = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', [clientX, clientY]: Point, stamp?: number) {
    const down = type === 'pointerdown', move = type === 'pointermove';
    if (down) pointer++;
    const event = Object.assign(new Event(type, { cancelable: type !== 'pointercancel' }), {
      clientX, clientY, pointerId: pointer, pointerType: 'touch', isPrimary: true,
      button: down || type === 'pointerup' ? 0 : -1, buttons: down || move ? 1 : 0,
    });
    Object.defineProperty(event, 'timeStamp', { value: stamp ?? time + (down || move ? 1 : 11) });
    (down ? canvas : win).dispatchEvent(event);
    if (stamp !== undefined) {
      const notify = (name: string) => {
        const notice = Object.assign(new Event(name), name === 'lostpointercapture'
          ? { pointerId: pointer, pointerType: 'touch', isPrimary: true, clientX, clientY }
          : { changedTouches: [{ clientX, clientY, identifier: pointer }] });
        Object.defineProperty(notice, 'timeStamp', { value: stamp });
        canvas.dispatchEvent(notice);
      };
      if (down) notify('touchstart');
      else if (type === 'pointercancel') { notify('lostpointercapture'); notify('touchcancel'); }
      console.log('contact', JSON.stringify({ type, pointer, clientX, clientY, stamp, buttons: event.buttons }));
    }
    if (c.halted()) throw new Error('Halted on ' + type);
  }
  function centre(id: string): Point {
    const targets = page().controls.filter(t => t.id === id && t.name !== PANE && !t.unseen && t.enabled);
    if (targets.length !== 1) throw new Error('No unique enabled ' + id);
    const b = targets[0]!.hit;
    return [b.x + b.width / 2, b.y + b.height / 2];
  }
  function tap(id: string) {
    const p = centre(id);
    console.log('tap', id, p);
    send('pointerdown', p);
    send('pointerup', p);
  }
  async function menu() {
    await game.draw();
    for (let n = 0; n < 3; n++) frame();
  }
  await menu();
  tap('settings');
  await menu();
  tap('menu.settings.group_display');
  await menu();
  // Drag the label gutter, not a slider. All subsequent targets are live hits.
  send('pointerdown', [398, 656]);
  for (let i = 1; i <= 8; i++) {
    frame();
    send('pointermove', [398, 656 - i * 45]);
  }
  frame();
  send('pointerup', [398, 296]);
  await menu();
  for (const pct of [125, 150]) {
    tap('setting:text_size_pct:more');
    await menu();
    expect(c.store.textSizePct()).toBe(pct);
  }
  tap('back');
  await menu();
  expect([c.layout().family, c.window().touch, c.window().deviceScale, c.store.textSizePct()])
    .toEqual(['ipad', true, 1, 150]);
  tap('menu.title.ride');

  const out = [];
  let picture = 689, settled = 0;
  for (let n = 0; n < handLimit() && settled < 3; n++) {
    if (c.asking() || game.world().entering) await game.draw();
    const near = (c.state()?.run.gateTick ?? 0) >= 620;
    if (near) picture++;
    const ms = !cadence || !near || picture === 690 ? 16.667 : [17,17,16][picture % 3]!;
    const before = sink.renders;
    frame(1, ms);
    const s = c.state(), h = s?.run.overlay;
    if (!s || h?.kind !== 'hand') continue;
    const m = c.ui().handMoment;
    const line = ink(FIRST_CARD)[0], plate = pieces('plate.lesson').find(p => !!line && inside(line.rect,p.rect));
    const cards = page().controls.filter(t => !t.unseen && t.id.startsWith('card:'));
    const v = { picture, ms, delta: sink.renders-before, G:s.run.gateTick, T:s.clock.tick, input:h.inputFrom,
      moment:m?.name, step:m?.step, open:c.ui().handOpen, kills:s.stats.kills, hp:s.rider.hp,
      credit:c.ui().lessonsSeen?.filter(k => k===FIRST_CARD || k===CARD_TOOLS), tools:ink(CARD_TOOLS).length,
      first:ink(FIRST_CARD).length, plate:plate?.rect, text:line?.rect, lines:line?.told ?? [line?.text], size:line?.sizePx,
      cards:cards.map(t=>[t.id,t.name===PANE,t.drawn]), slots:pieces('slot.hud').length,
      awards:s.stats.cards, seed:s.meta.seed, hand:h.handNo, device:c.ui().lesson?.device };
    out.push(structuredClone(v));
    if (m?.name === 'rest') settled++;
    if (readCaps) {
      const beforeRead = sink.renders;
      const caps = game.capsShown();
      if (sink.renders!==beforeRead || caps.length) throw Error('Unexpected submission or caps');
    }
    if (out.length > 80) break;
  }
  console.log('submitted',JSON.stringify({readCaps,cadence,out}));
  const entrance=out.filter(v=>v.moment==='entrance'), rest=out.filter(v=>v.moment==='rest');
  expect(rest).toHaveLength(3);
  expect(out.every(v=>v.delta===1 && v.seed===20261202 && v.T===621 && v.kills===18 && v.hp===45 && v.hand===1 && v.device==='touch')).toBe(true);
  if (!cadence) expect(entrance.map(v=>v.step)).toEqual(Array.from({length:48},(_,i)=>i));
  const exposed = out.filter(v=>v.cards.length>0);
  expect(exposed.length).toBeGreaterThan(3);
  expect(exposed.every(v=>v.first===1 && v.tools===0 && v.awards===0 && !!v.plate)).toBe(true);
  const lane = rest.map(v=>JSON.stringify([v.text,v.lines,v.size]))[0];
  const changes = exposed.filter(v=>JSON.stringify([v.text,v.lines,v.size])!==lane).map(v=>v.step);
  expect(changes,'visible first lesson changes location or wrapping at rest').toEqual([]);
}
it('single-step entrance to rest, no reader',()=>witness(false,false));
it('single-step entrance to rest, caps after each hand submission',()=>witness(true,false));
it('triplet entrance to rest, no reader',()=>witness(false,true));
it('triplet entrance to rest, caps after each hand submission',()=>witness(true,true));
