// Addendum 037:6,10,12. Exercise the chosen card itself as the very
// first mouse press after keyboard Ride. Boundary doubles from PC13530;
// compare an otherwise identical account with one preliminary bare click.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed, Item } from '../../src/ui/compose';
import { MOUSE_HOLD, MOUSE_MODE, MOUSE_STEER } from '../../src/app/inputs/mouse';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { loadedLayout } from '../../src/ui/layouts';
import { settingNumber } from '../../src/data/index';
import { addHazard, ticksOf } from '../../src/sim/contract/index';
import { reviveSingle } from './save/review-codes';
const sink = vi.hoisted(() => ({ renders: 0, fields: 0, sizes: [] as [number, number][], runReady: undefined as Promise<void> | undefined,
  shown: null as Composed | null, rendered: null as Composed | null }));
vi.mock('../../src/core/renderer', () => ({
  createStage: async () => ({
    renderer: { resize(w: number, h: number) { sink.sizes.push([w, h]); },
      render() { sink.renders++; sink.rendered = sink.shown; }, destroy() {} },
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
    resize() {}, draw() { sink.fields++; }, destroy() {} }) };
});
vi.mock('../../src/ui/paint', async () => {
  const { Container } = await import('pixi.js');
  const { COMMITTED } = await import('../../src/ui/kit-register');
  return {
    committedKit: () => ({ register: COMMITTED, ready: Promise.resolve(), stamp: () => 0, face: () => 'Vollkorn',
      hold: (word: string) => word === 'run' ? sink.runReady : undefined,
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

const pair = [FIRST_CARD, CARD_TOOLS];
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const same = (a: Rect, b: Rect) => coords(a).every((v, i) => near(v, coords(b)[i]));

it('PC150 Blight control: empty click then hovered pick flies to W2', () => ride(true));
it('PC150 Blight direct: first click after keyboard Ride flies to W2', () => ride(false));
it('keeps the loading picture until the first field can accompany the HUD', () => ride('loading'));
it('keeps the loading picture through a phone turn before the field is ready', () => ride('loading-turn'));

it('keeps the first free aim between a Resume click and its input tick, even with A held', () => ride('resume'));
it('counts only free mouse travel after Escape leaves Pause with A held', () => ride('escape'));
it('takes fresh aim after Enter on Resume with A held and ignores a parked hover on Space', () => ride('confirm'));
it('takes the first free move after a Rise Again click on the revival tick with A held', () => ride('rise'));
it('takes the first free move after Enter on Rise Again with A held', () => ride('raise'));

it('takes the first free mouse move after Collect on the closing tick with A held', () => ride('collect'));
it('takes the first free mouse move after keyboard Collect without a click', () => ride('claim'));
it.each(['escape', 'confirm', 'raise', 'claim'] as const)('aims on the closing tick when the very first mouse move follows %s',
  action => ride(action, 'first'));
it('ignores a first mouse drag across Escape until a free move', () => ride('escape', 'drag'));
it('steers on a fresh drag from the closing Collect button', () => ride('steerCollect'));
it('steers on a fresh drag from the closing Rise Again button', () => ride('steerRise'));
it('steers on a fresh drag from the chosen card before its flight', () => ride('steerPick'));
it('steers on a fresh drag from the closing Resume button', () => ride('steerResume'));

it('lifts the painted Hold icon and lowers it on cancel without moving the target', () => ride('tool'));

it('recoils the Reroll and Skip icons within the existing hand transitions', () => ride('redraw'));

it('returns the ring and card detail to the Banish target on Escape', () => ride('banish'));

it('previews a mouse move during Reroll when the new hand unlocks without picking', () => ride('hover'));

it('cancels a drag off Reroll and leaves the held card playable after a fresh redraw', () => ride('drag'));

async function ride(bare: boolean | 'loading' | 'loading-turn' | 'resume' | 'escape' | 'confirm' | 'rise' | 'raise' | 'collect' | 'claim' | 'tool' | 'redraw' | 'banish' | 'hover' | 'drag' | 'steerCollect' | 'steerRise' | 'steerPick' | 'steerResume',
  mouseStart: 'hover' | 'first' | 'drag' = 'hover') {
  const noPriorMouse = mouseStart !== 'hover';
  const turn = bare === 'loading-turn';
  const [width, height, pct] = turn ? [393, 852, 100] as const
    : typeof bare === 'string' ? [1440, 810, 100] as const : [960, 540, 150] as const;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: !turn && q === '(pointer: fine)' }) });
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
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  if (bare === 'rise' || bare === 'raise' || bare === 'steerRise') await saves.changeAccount(a => { a.purchases.push(reviveSingle()); });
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
  const pointer = (kind: 'move' | 'down' | 'up', x: number, y: number, held = false) => {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX: x, clientY: y,
      movementX: 0, movementY: 0, button: kind === 'move' ? -1 : 0, buttons: kind === 'down' || held ? 1 : 0,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
    return e.defaultPrevented;
  };
  const freshDrag = (x: number, y: number) => {
    const s = c.state()!, before = s.clock.tick;
    pointer('down', x, y);
    pointer('move', 1169, 340, true);
    for (let n = 0; n < handLimit() && s.clock.tick === before; n++) frame();
    expect([s.run.overlay, s.clock.tick]).toEqual([null, before + 1]);
    expect(s.rider.steer.x).toBeGreaterThan(0);
    expect(s.rider.steer.y).toBeLessThan(0);
    const moved = s.rider.pos.x;
    frame();
    expect(s.rider.pos.x).toBeGreaterThan(moved);
    pointer('up', 1169, 340); frame();
    expect(s.rider.steer).toMatchObject({ x: 0, y: 0 });
  };
  try {
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    expect(c.store.setting(MOUSE_MODE)).toBe('face');
    if (bare === 'steerCollect' || bare === 'steerRise' || bare === 'steerPick' || bare === 'steerResume') {
      c.store.setSetting(MOUSE_MODE, MOUSE_STEER);
      c.store.setSetting(MOUSE_HOLD, 'on');
    }
    const handCase = bare === 'tool' || bare === 'redraw' || bare === 'banish' || bare === 'hover' || bare === 'drag' || bare === 'steerPick';
    if (bare === 'collect' || bare === 'claim' || bare === 'steerCollect' || handCase) {
      const { firstRideStart } = await import('../../src/sim/index');
      const start = firstRideStart();
      game.startRun({ ...start, firstRun: false, loadout: { ...start.loadout, starter: 'knight_lance' } }, SEED, 'computer');
      await game.draw();
      const s = c.state()!;
      for (let n = 0; n < handLimit() && s.clock.tick < 27; n++) frame();
      if (handCase) {
        const { xpNeed } = await import('../../src/sim/cards/xp');
        s.field.gems.push({ id: 1, xp: xpNeed(s.xp.level), tier: 1, pos: { ...s.rider.pos } });
        const button = () => sink.rendered?.controls.find(k => k.id === 'run.card.tool_hold' && k.enabled);
        for (let i = 0; i < handLimit() && (!button() || c.ui().handMoment?.name !== 'rest'); i++) frame();
        if (bare === 'steerPick') {
          const card = sink.rendered!.controls.find(k => k.id === 'card:0' && k.enabled)!.hit;
          const x = cx(card), y = cy(card);
          pointer('move', x, y); frame();
          pointer('down', x, y); pointer('up', x, y);
          expect(c.pickOwed()).toBe(true);
          freshDrag(x, y);
          expect(s.stats.cards).toBe(1);
          return;
        }
        if (bare === 'drag') {
          const at = (id: string) => sink.rendered!.controls.find(k => k.id === id && k.enabled)!.hit;
          const click = (id: string, release = id) => {
            const start = at(id), end = at(release);
            pointer('move', cx(start), cy(start)); frame();
            pointer('down', cx(start), cy(start)); frame();
            if (release !== id) { pointer('move', cx(end), cy(end), true); frame(); }
            pointer('up', cx(end), cy(end)); frame();
          };
          click('run.card.tool_hold');
          click('card:0');
          const hand = s.run.overlay;
          if (hand?.kind !== 'hand') throw Error('Expected a hand');
          expect(s.xp.held).toBe('greatsword');
          click('run.card.tool_reroll', 'card:1');
          expect([hand.op, s.charges.reroll, s.stats.cards]).toEqual([1, 1, 0]);
          click('run.card.tool_reroll');
          for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
          expect([hand.op, s.charges.reroll, hand.cards[0]?.held, s.xp.held]).toEqual([2, 0, true, 'greatsword']);
          click('card:0');
          for (let i = 0; i < handLimit() && !s.stats.cards; i++) frame();
          expect(s.build.weapons.map(w => w.item)).toContain('greatsword');
          expect([s.stats.cards, s.charges.hold, s.xp.held]).toEqual([1, 1, null]);
          return;
        }
        if (bare === 'banish' || bare === 'hover') {
          const tap = (code: string) => { key(code); key(code, 'keyup'); frame(); };
          tap('ArrowRight');
          const ring = game.ring();
          expect(ring).not.toBeNull();
          expect(c.ui().handFocus).toEqual({ card: 1 });
          tap('KeyB');
          tap('Enter');
          expect(c.screen().id).toBe('banish_confirm');
          expect(game.focus()).toBe('run.card.cancel');
          tap('Escape');
          expect([game.ring(), c.ui().handFocus, game.focus(), s.charges.banish])
            .toEqual([ring, { card: 1 }, 'card:1', 1]);
          if (bare === 'hover') {
            tap('KeyR');
            for (let i = 0; i < handLimit() && (c.ui().handMoment?.parts.swap ?? 0) < 0.6; i++) frame();
            const h = s.run.overlay;
            if (h?.kind !== 'hand' || s.run.gateTick >= h.inputFrom) throw Error('Expected locked redraw');
            const hit = sink.rendered!.controls.find(k => k.id === 'card:2')!.hit;
            pointer('move', cx(hit), cy(hit));
            for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
            frame();
            expect([c.ui().handFocus, game.ring(), s.stats.cards]).toEqual([{ card: 2 }, null, 0]);
            pointer('down', cx(hit), cy(hit)); frame();
            pointer('up', cx(hit), cy(hit)); frame();
            for (let i = 0; i < handLimit() && !s.stats.cards; i++) frame();
            expect(s.build.weapons.map(w => w.item)).toContain(h.cards[2]!.item);
            return;
          }
          tap('Enter');
          for (let i = 0; i < handLimit() && !s.stats.cards; i++) frame();
          expect(s.build.weapons.map(w => w.item)).toContain('blight_curse');
          return;
        }
        if (bare === 'redraw') {
          for (const tool of ['reroll', 'skip'] as const) {
            const control = () => sink.rendered!.controls.find(k => k.id === 'run.card.tool_' + tool);
            const icon = () => sink.rendered!.items.find(i => i.kind === 'rect'
              && i.piece?.part.startsWith('icon.tool.' + tool) && i.alpha > 0);
            const target = control()!.hit, base = icon()!.rect.y;
            for (const kind of ['move', 'down', 'up'] as const) {
              pointer(kind, cx(target), cy(target)); frame();
            }
            const offsets: number[] = [];
            for (let i = 0; i < handLimit(); i++) {
              const moment = c.ui().handMoment;
              if (!moment || moment.name === 'rest') break;
              const glyph = icon();
              if (glyph) {
                offsets.push(glyph.rect.y - base);
                if (control()) expect(control()!.hit).toEqual(target);
              }
              frame();
            }
            expect(offsets[0], tool).toBeGreaterThan(0);
            expect(Math.min(...offsets), tool).toBeLessThan(0);
            expect(offsets.at(-1)!, tool).toBeGreaterThan(Math.min(...offsets));
            if (tool === 'reroll') expect(icon()!.rect.y).toBe(base);
          }
          return;
        }
        const target = button()!.hit;
        const height = () => {
          const icon = sink.rendered!.items.find(i => i.kind === 'rect' && i.piece?.part === 'icon.tool.hold');
          if (icon?.kind !== 'rect' || !icon.alpha) throw Error('Missing Hold icon');
          return icon.rect.y;
        };
        const toggle = () => {
          for (const kind of ['move', 'down', 'up'] as const) {
            pointer(kind, cx(target), cy(target)); frame();
          }
          return Array.from({ length: 15 }, () => { frame(); return height(); });
        };
        const base = height(), up = toggle();
        expect(c.ui().handMode).toBe('hold');
        expect(button()!.hit).toEqual(target);
        expect(new Set(up).size).toBeGreaterThan(2);
        expect(up.at(-1)!).toBeLessThan(base);
        const down = toggle();
        expect(c.ui().handMode).toBe('pick');
        expect(new Set(down).size).toBeGreaterThan(2);
        expect(down.at(-1)).toBe(base);
        c.setDeviceReduceMotion(true);
        expect(c.options().reduceMotion).toBe(true);
        expect(new Set([...toggle(), ...toggle()])).toEqual(new Set([base]));
        return;
      }
      if (bare !== 'steerCollect') {
        key('KeyA'); frame();
        expect(s.rider.steer.x).toBeLessThan(0);
      }
      s.field.chests.push({ id: 1, pos: { ...s.rider.pos }, source: 'elite', baseGold: 60, opened: false, touched: false });
      const collect = () => sink.rendered!.controls.find(k => k.id === 'run.chest.collect' && k.enabled);
      for (let n = 0; n < 500 && !collect(); n++) frame();
      const chest = s.run.overlay;
      if (chest?.kind !== 'chest' || chest.stage !== 'summary') throw Error('Expected the chest summary');
      for (let n = 0; n < 60 && s.run.gateTick <= chest.inputFrom; n++) frame();
      const button = collect()!.hit;
      const x = cx(button), y = cy(button);
      if (!noPriorMouse) { pointer('move', x, y); frame(); }
      const before = s.clock.tick;
      if (bare === 'claim') { key('Enter'); key('Enter', 'keyup'); }
      else { pointer('down', x, y); pointer('up', x, y); }
      expect(c.closeOwed()).toBe(true);
      if (bare === 'steerCollect') {
        freshDrag(x, y);
        expect(c.replay()!.inputs.filter(i => i.type === 'prompt' && i.prompt === 'chestCollect')).toHaveLength(1);
        return;
      }
      pointer('move', 1169, 340); frame();
      expect([s.run.overlay, s.clock.tick]).toEqual([null, before + 1]);
      expect(s.rider.faceTold).toBe(1);
      for (let n = 0; n < ticksOf(2); n++) {
        const lane = s.shapes.find(a => a.weapon === 'knight_lance' && a.phase === 'live' && a.from > before)?.shape;
        if (lane?.kind === 'capsule') {
          expect(lane.x1).toBeGreaterThan(lane.x0);
          expect(lane.y1).toBeLessThan(lane.y0);
          return;
        }
        frame();
      }
      throw Error('No new lance strike after Collect');
    }
    // Title only. No card uses a key to aim, press or release.
    key('Enter');
    key('Enter', 'keyup');

    if (bare === 'loading' || turn) {
      let release!: () => void;
      sink.runReady = new Promise<void>(resolve => { release = resolve; });
      try {
        frame(); // Show the pressed Ride button.
        expect({ screen: c.screen().id, asking: c.asking(), mark: game.taken() })
          .toMatchObject({ screen: 'title', asking: true, mark: { pressed: true } });
        frame(); // Start the request.
        // A cold Ride imports the run screens before it can accept the start.
        await vi.waitFor(() => expect([!!c.state(), c.asking(), !!c.refused()]).toEqual([true, false, false]),
          { timeout: 8000, interval: 10 });
        expect(game.world().entering).toBe(true);
        const { renders, fields } = sink;
        const sizes = sink.sizes.length;
        if (turn) {
          Object.assign(win, { innerWidth: height, innerHeight: width });
          win.dispatchEvent(new Event('resize'));
          expect(c.windowPending()).toBe(true);
          expect(canvas.style).toMatchObject({ width: '852px', height: '393px', objectFit: 'contain' });
        }
        for (let i = 0; i < 6; i++) next(time += 16.667);
        expect(c.halted()).toBe(false);
        expect(game.taken()).toBeNull();
        expect(game.controls().some(k => k.id === 'menu.title.ride')).toBe(false);
        expect([sink.renders, sink.fields, c.state()!.clock.tick]).toEqual([renders, fields, 0]);
        expect(sink.sizes).toHaveLength(sizes);
        release();
        await vi.waitFor(() => expect(game.world().entering).toBe(false), { interval: 10 });
        frame();
        expect([sink.renders, sink.fields, c.state()!.clock.tick]).toEqual([renders + 1, fields + 1, 0]);
        if (turn) {
          expect(sink.sizes.slice(sizes)).toEqual([[852, 393]]);
          expect(canvas.style).toMatchObject({ objectFit: '' });
          return; // The turn's automatic Pause follows the first field.
        }
        for (let i = 0; i < 3; i++) frame();
        expect(c.state()!.clock.tick).toBeGreaterThan(0);
      } finally {
        release();
        sink.runReady = undefined;
      }
      return;
    }

    if (typeof bare === 'string') {
      for (let n = 0; n < handLimit() && (c.state()?.clock.tick ?? 0) < 65; n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
      }
      const state = c.state()!;
      if (bare === 'rise' || bare === 'raise' || bare === 'steerRise') {
        if (bare === 'raise') key('KeyA');
        state.rider.hp = 1; // One pool hit from Fallen, before an unrelated level-up can open.
        addHazard(state, { owner: 'enemies', ownerId: -1, attack: 'pool', class: 'Hit', phase: 'live',
          shape: { kind: 'circle', ...state.rider.pos, r: 10 }, liveAt: state.clock.tick, endAt: 2000, once: false, own: {} });
        const rise = () => sink.rendered!.controls.find(k => k.id === 'run.revive.rise' && k.enabled);
        for (let n = 0; n < 1800 && !rise(); n++) frame();
        const button = rise()!.hit;
        const x = cx(button), y = cy(button);
        if (!noPriorMouse) { pointer('move', x, y); frame(); }
        if (bare === 'rise') key('KeyA');
        const begin = c.replay()!.inputs.length;
        if (bare === 'raise') { key('Enter'); key('Enter', 'keyup'); }
        else { pointer('down', x, y); pointer('up', x, y); }
        if (bare === 'steerRise') {
          expect(c.riseOwed()).toBe(true);
          freshDrag(x, y);
          expect(state.stats.rises).toBe(1);
          return;
        }
        pointer('move', 1169, 340); frame();
        const inputs = c.replay()!.inputs.slice(begin);
        expect(state.stats.rises).toBe(1);
        const tick = inputs.find(i => i.type === 'prompt' && i.prompt === 'revive')!.tick;
        expect(inputs.find(i => i.type === 'face')).toMatchObject({ side: 1, tick });
        expect(state.rider.facing).toBe(1);
        const firstCut = () => state.shapes.find(s => s.weapon === 'greatsword' && s.phase === 'live' && s.from >= state.clock.tick - 1);
        for (let n = 0; n < ticksOf(2) && !firstCut(); n++) frame();
        expect(firstCut()).toBeDefined();
        const bearings = state.build.weapons[0]!.own['faced'] as number[];
        expect(bearings.at(-1)).toBeLessThan(0);
        expect(bearings.at(-1)).toBeGreaterThan(-Math.PI / 2);
        return;
      }
      const resume = async (parked = false) => {
        key('Escape'); frame(); key('Escape', 'keyup'); frame();
        await saves.retry(); frame();
        const id = bare === 'escape' ? 'run.pause.settings' : 'run.pause.resume';
        const button = sink.rendered!.controls.find(k => k.id === id && k.enabled)!.hit;
        const x = cx(button), y = cy(button);
        if (parked || !noPriorMouse) { pointer('move', x, y); frame(); }
        if (bare === 'escape' || bare === 'confirm') {
          if (bare === 'confirm') {
            // Keyboard focus starts on Build, then Stats, then Resume.
            for (let n = 0; n < 2; n++) { key('Tab'); key('Tab', 'keyup'); frame(); }
          }
          const code = bare === 'escape' ? 'Escape' : parked ? 'Space' : 'Enter';
          key(code); key(code, 'keyup');
          return;
        }
        pointer('down', x, y); pointer('up', x, y);
        if (bare === 'steerResume') freshDrag(x, y);
      };
      if (bare === 'confirm' || mouseStart === 'drag') key('KeyA');
      await resume();
      if (bare === 'steerResume') {
        expect(state.run.pause).toBeNull();
        expect(c.replay()!.inputs.filter(i => i.type === 'resume')).toHaveLength(1);
        return;
      }
      const begin = c.replay()!.inputs.length;
      if (mouseStart === 'drag') {
        pointer('down', 1240, 465);
        pointer('move', 1300, 140, true);
        pointer('up', 1300, 140);
        frame();
        expect(state.run.pause).toBeNull();
        expect(c.replay()!.inputs.slice(begin).some(i => i.type === 'face' && i.side === 1)).toBe(false);
        pointer('move', 1169, 340); frame();
        expect(state.rider.faceTold).toBe(1);
        expect(state.rider.pos.x).toBeLessThan(0);
        return;
      }
      pointer('move', 1169, 340);
      if (bare !== 'confirm') key('KeyA');
      for (let n = 0; n < 75; n++) frame();
      const inputs = c.replay()!.inputs.slice(begin);
      const aim = inputs.find(i => i.type === 'face');
      expect(aim).toMatchObject({ side: 1, tick: inputs.find(i => i.type === 'resume')!.tick });
      expect(state.rider.pos.x).toBeLessThan(0);
      expect(state.rider.facing).toBe(1);
      key('KeyA', 'keyup'); frame();
      // An already active mouse must not aim at the parked menu control.
      await resume(true);
      frame(); frame();
      expect(state.run.pause).toBeNull();
      expect(state.rider.facing).toBe(1);
      return;
    }

    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice]).toEqual([48, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, first, no - 1, false, 1, pct, false, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };
    const state = await reach(1), tick = state.clock.tick;
    const id = first[1], art = itemAddress(id);
    const mode = bare ? 'control' : 'direct';
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    expect([fly, land]).toEqual([8, 23]);
    for (let i = 0; i < span; ++i) {
      expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: span });
      frame();
    }
    const owner = () => sink.rendered!.controls.find(k => !k.unseen && k.name === 'card ' + id);
    const hits = (x: number, y: number) => sink.rendered!.controls.filter(({hit:r,unseen,enabled}) =>
      !unseen && enabled && x >= r.x && y >= r.y && x < r.x+r.width && y < r.y+r.height).map(k => k.id);
    const visible = (k: Item) => k.alpha > 0 && inside(k.rect,layout.safe) && (!k.clip || inside(k.rect,k.clip))
      && !k.fade && !k.ends && !k.turn;
    const pictures = () => sink.rendered!.items.flatMap((k, order) =>
      k.kind !== 'text' && k.art?.address === art && visible(k)
        ? [{ order, rect: { ...k.rect }, alpha: k.alpha, fit: k.art.fit, dark: k.art.darken }] : []);
    const rack = loadedLayout('hud','hud_wave','computer',pct)!.elements.filter(e => /^weapon slot [1-6]$/.test(e.name));
    const [sx,sy,sw,sh] = rack.find(k => k.name === 'weapon slot 2')!.box!;
    const slot = pinnedRect(layout,{x:sx,y:sy,width:sw,height:sh},'top_left');
    const slotInk = () => sink.rendered!.items.filter(k => k.kind !== 'text' && visible(k)
      && k.piece?.part === 'pips' && k.piece.state === 'diamond filled' && inside(k.rect,slot)).length;
    const moment = () => {
      const m = c.ui().handMoment;
      return { sim:state.clock.tick, gate:state.run.gateTick, cards:state.stats.cards,
        gear:state.build.weapons.map(w => [w.item,w.rank]), picks:picks().map(p => ({...p})),
        name:m?.name, step:m?.step, chosen:m?.chosen, by:m?.by, phase:m?.parts.flight, light:m?.parts.cards[1]?.light };
    };
    const picture = () => ({ render:sink.renders,
      target:owner()?.id, hit:owner()?.hit, drawn:owner()?.drawn, images:pictures(), pips:slotInk() });
    expect(c.ui().handMoment?.name).toBe('rest');
    expect(game.focus()).not.toBeNull();
    expect(hits(2,2)).toEqual([]);
    const rest = picture();
    if (bare) { pointer('down',2,2); pointer('up',2,2); }
    frame();
    const beforeMove = picture();
    const x = cx(owner()!.drawn), y = cy(owner()!.drawn);
    pointer('move',x,y);
    frame();
    const hover = {...picture(), hits:hits(x,y)};
    expect(hover.hits).toEqual(['card:1']);
    const down = { prevented:pointer('down',x,y), ...picture() };
    frame();
    const held = { ...picture(), hits:hits(x,y), ...moment() };
    const gate = held.gate;
    const up = { prevented:pointer('up',x,y), ...picture(), ...moment() };
    console.log('Y13585 input',JSON.stringify({mode,x,y,rest,beforeMove,hover,down,held,up}));
    const trace = [];
    for (let step=0; step<choice; ++step) {
      frame();
      trace.push({ ...moment(), ...picture() });
    }
    frame();
    const hud = {screen:c.screen().id, ...moment(), slot, ...picture(), seen:seen()};
    // Emit each submission independently so runner log truncation cannot
    // drop a whole sequence. No award assertion before recording the HUD.
    for (const row of trace) console.log('Y13585 frame',JSON.stringify({mode,...row}));
    console.log('Y13585 hud',JSON.stringify({mode,...hud}));
    expect([down.prevented,held.hits,held.name,held.sim,held.cards,held.picks]).toEqual(
      [true,['card:1'],'rest',tick,0,[]]);
    expect(held.images).toHaveLength(1);
    const origin = held.images[0].rect;
    expect(inside(origin,held.drawn!)).toBe(true);
    expect([hud.screen,state.run.overlay,c.ui().handMoment,hud.sim,hud.cards,hud.picks,hud.gear,state.build.relics]).toEqual(
      ['hud',null,null,tick+1,1,[{type:'pick',position:1,tick:gate}],[['greatsword',1],[id,1]],[]]);
    expect(hud.images).toHaveLength(1);
    const end = hud.images[0].rect;
    expect([coords(end),inside(end,slot),hud.pips]).toEqual([[52,66,30,30],true,1]);
    const faults: string[] = [];
    for (const [step,row] of trace.entries()) {
      expect([row.name,row.by,row.chosen,row.step,row.sim,row.cards,row.picks,row.gear])
        .toEqual(['choice','pick',1,step,tick,0,[],[['greatsword',1]]]);
      expect(row.phase).toBe(step >= fly && step < land ? (step-fly)/(land-fly) : null);
      const [source,cue] = row.images;
      if (row.pips || !source || !same(source.rect,origin) || !near(source.alpha,row.light!))
        faults.push('C'+step+' source/pips');
      if (row.images.length !== (step<fly ? 1 : 2)) faults.push('C'+step+' visible count '+row.images.length);
      if (step<fly || !cue) continue;
      const u=(step-fly)/(land-fly), f=u*u*(3-2*u);
      if (cue.order<=source.order || cue.alpha!==1 || cue.dark || cue.fit!=='contain'
        || !coords(cue.rect).every((n,i)=>near(n,coords(origin)[i]+f*(coords(end)[i]-coords(origin)[i]))))
        faults.push('C'+step+' flyer geometry or visibility');
    }
    expect(faults).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
