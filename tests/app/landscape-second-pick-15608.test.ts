// 037, 044, 057. At phone density the second pick used to switch from
// the three submitted columns to the sample rail on the very first paint.
// Observe the app at render (as in 15447), not just its logical award.
import { itemAddress } from '../../src/ui/item-art';
import { words } from '../../src/ui/words';
import { DIM_LAYER, type Composed } from '../../src/ui/compose';
import type { Container, Mesh } from 'pixi.js';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { levelUpPip } from '../../src/world/effects/levelup';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { stepHz, ticksOf } from '../../src/sim/contract/index';
import { settingNumber } from '../../src/data/index';
import '../ui/fit/limit-loop';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { afterEach, expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Rect } from '../../src/ui/window-rule';
import { handLimit } from './helpers';
// Only render publishes a page; show alone is not a presentation.
const sink = vi.hoisted(() => ({
  renders: 0, shown: null as Composed | null, rendered: null as Composed | null,
  guests: new Map<string, Container>(),
}));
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
      guest(name: string, layer: Container) { sink.guests.set(name, layer); }
      ahead() {}
      move() {}
      show(page: Composed | null) { sink.shown = page; }
      destroy() {}
    },
  };
});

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
  sink.guests.clear();
  vi.unstubAllGlobals();
});
const centre = (r: Rect) => r.x + r.width / 2;

const rack = () => pieces('slot.hud').map(i => [...box(i.rect), i.alpha]);

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const same = (a: Rect, b: Rect) => box(a).every((v, i) => Math.abs(v - box(b)[i]) < 1e-5);
const ink = (key: string) => page().items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
  && (i.told ?? [i.text]).join(' ').replace(/\s+/gu, ' ') === words(key).replace(/\s+/gu, ' ') ? [i] : []);
const tips = () => [pieces('plate.lesson').length, ink(FIRST_CARD).length, ink(CARD_TOOLS).length];
const offers = () => page().items.flatMap(i => i.kind !== 'text' && i.alpha > 0 &&
  /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? '') ? [i.rect] : []);
const tools = () => [...pieces('button.round.gold'), ...pieces('button.round.iron')];
const stars = () => pieces('pips').filter(i => i.piece?.state === 'star filled' && i.rect.y > 393)
  .sort((a, b) => a.rect.x - b.rect.x);
const art = (id: string) => page().items.flatMap(i =>
  i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id)
    ? [{ rect: { ...i.rect }, alpha: i.alpha, dark: i.art.darken, clear: !i.clip || inside(i.rect, i.clip) }] : []);
const hud = () => ['bar.health.track', 'icon.coin', 'icon.boss_skull', 'button.iconbox.pause']
  .map(name => pieces(name).map(i => box(i.rect)));

it('keeps the earned landscape row and carries Lance then Longbow to the next combat slot with steering held at DPR3', async () => {
  const dpr = 3;
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 852, innerHeight: 393, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 852 * dpr, height: 393 * dpr, style: {}, clientWidth: 852,
    clientHeight: 393, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: win.innerWidth, height: win.innerHeight }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({ paddingLeft: '0px' }));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  destroy = () => game.destroy();
  await game.ready;
  const c = game.core;
  const frame = () => {
    const count = sink.renders;
    next(time += 1000 / stepHz() + 0.000001);
    if (sink.renders === count || !sink.rendered || c.halted()) throw new Error('No live submission');
  };

  let pointer = 1, primary = 1;
  function send(type: 'pointerdown' | 'pointermove' | 'pointerup', [clientX, clientY]: Point, other?: number) {
    const down = type === 'pointerdown', up = type === 'pointerup';
    if (down && other === undefined) primary = ++pointer;
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: other ?? primary, pointerType: 'touch',
      isPrimary: other === undefined,
      button: type === 'pointermove' ? -1 : 0, buttons: up ? 0 : 1,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + (up ? 11 : 1) });
    (down ? canvas : win).dispatchEvent(event);
  }
  function point(id: string): Point {
    const hit = page().controls.find(t => t.id === id && t.enabled && !t.unseen)?.hit;
    if (!hit) throw new Error('No submitted target: ' + id);
    return [centre(hit) / dpr, (hit.y + hit.height / 2) / dpr];
  }
  const tap = (id: string, secondThumb = false) => {
    const p = point(id);
    const other = secondThumb ? ++pointer : undefined;
    send('pointerdown', p, other);
    send('pointerup', p, other);
  };

  await game.draw();
  frame();
  tap('menu.title.ride');
  // Replay the two steering legs on each side of the first grant using
  // field ticks. Never create a hand or issue a game action directly.
  async function earn(n: number) {
    let held: Point | null = null;
    for (let i = 0; i < handLimit(); i++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      const s = c.state();
      if (!s) continue;
      if (s.run.end) break;
      const h = s.run.overlay;
      if (h?.kind === 'hand') {
        expect(h.handNo).toBe(n);
        for (let e = 0; e < handLimit() && c.ui().handMoment?.name === 'entrance'; e++) frame();
        expect(c.ui().handMoment?.name).toBe('rest');
        expect(held && !!game.stick().middle).toBe(true);
        if (n === 1) {
          send('pointerup', held!);
          held = null;
        }
        frame();
        expect(!!game.stick().middle).toBe(held !== null);
        expect(c.ui().handMoment?.name).toBe('rest');
        return { hand: h, held };
      }
      const tick = s.clock.tick;
      if (tick === (n === 1 ? 144 : 1328) || tick === (n === 1 ? 1263 : 1799)) {
        send('pointerdown', [160, 265]);
        held = [tick === 144 || tick === 1799 ? 225 : 91, 265];
        send('pointermove', held);
      } else if (held && tick === (n === 1 ? 1083 : 1650)) {
        send('pointerup', held);
        held = null;
      }
    }
    throw new Error('Missing earned hand ' + n + ' at ' + c.state()?.clock.tick);
  }

  const { lightsArrays } = await import('../../src/app/level-up-show');
  const { behindPip, pip } = HAND_DEPTHS;
  const steps = ticksOf(settingNumber('level_up_choice_s'));
  const fly = ticksOf(settingNumber('level_up_choice_fly_from_s'));
  const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
  expect([steps, fly, fall]).toEqual([24, 8, 9]);
  const faults: Record<string, number[]> = {};
  const deals = [['knight_lance', 'blight_curse', 'relic_trolls_heart'], ['censer', 'iron_bulwark', 'longbow']];
  for (const [index, deal] of deals.entries()) {
    const n = index + 1, chosen = index ? 2 : 0, item = deal[chosen];
    const { hand, held } = await earn(n), s = c.state()!;
    expect(hand.cards.map(card => card.item)).toEqual(deal);
    expect([c.window().deviceScale, canvas.width, canvas.height, c.layout().family, c.store.textSizePct(),
      c.ui().lesson?.device, c.flashing(), c.options().reduceMotion])
      .toEqual([3, 2556, 1179, 'sideways_phone', 100, 'touch', 'on', false]);
    expect(tips()).toEqual(index ? [1, 0, 1] : [1, 1, 0]);
    const homes = rack(), strip = hud(), rows = offers(), marks = stars().map(i => i.rect);
    const rims = tools().map(i => i.rect), source = art(item);
    expect([homes.length, rows.length, marks.length, rims.length, source.length, ink('run.card.badge_new').length])
      .toEqual([12, 3, 3, 4, 1, 3]);
    expect(homes.every(([x, y, , , a], j) => a === 1 && x === homes[j % 6][0] && y === homes[j < 6 ? 0 : 6][1]
      && (j % 6 === 0 || x > homes[j - 1][0])) && homes[6][1] > homes[0][1]).toBe(true);
    expect(rows.every((r, j) => r.y === rows[0].y && inside(marks[j], r)
      && (!j || r.x > rows[j - 1].x + rows[j - 1].width))).toBe(true);
    const owned = ['greatsword', 'knight_lance'].slice(0, n);
    const worn = () => owned.map((id, j) => art(id).filter(a => inside(a.rect, pieces('slot.hud')[j].rect)));
    const gear = worn();
    expect(gear.every(a => a.length === 1)).toBe(true);
    const gate = s.run.gateTick, tick = s.clock.tick, actions = c.replay()!.inputs.length;
    const inventory = () => [s.build.weapons, s.build.relics, s.charges, s.stats.cards];
    const before = structuredClone(inventory());
    const path: Rect[] = [], counts: number[] = [];
    const mesh = sink.guests.get(behindPip)!.children.find(i => i.label === 'pip') as Mesh;
    const anchor = game.stick().middle, startX = s.rider.pos.x;
    tap('card:' + chosen, held !== null);
    for (let step = 0; step < steps; step++) {
      frame();
      const check = (why: string, pass: boolean) => {
        if (!pass) (faults['H' + n + ' ' + why] ??= []).push(step);
      };
      const m = c.ui().handMoment!;
      expect(m).toMatchObject({ name: 'choice', by: 'pick', step, chosen });
      expect([s.run.gateTick, s.clock.tick, c.replay()!.inputs.length, inventory()]).toEqual([gate, tick, actions, before]);
      const { items } = page(), shade = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
      check('rack', JSON.stringify(rack()) === JSON.stringify(homes) && shade >= 0
        && pieces('slot.hud').every(i => items.indexOf(i) > shade) && JSON.stringify(worn()) === JSON.stringify(gear));
      check('hud', JSON.stringify(hud()) === JSON.stringify(strip));
      check('tips retired', tips().every(k => !k));
      const buttons = tools();
      check('tools', buttons.length === (m.parts.tools ? 4 : 0)
        && buttons.every((b, j) => same(b.rect, rims[j]) && b.alpha === m.parts.tools));
      const owners = step < fall ? [0, 1, 2] : [chosen];
      const faces = offers(), fresh = ink('run.card.badge_new'), visible = stars();
      counts.push(fresh.length);
      check('columns', faces.length === owners.length && faces.every((r, j) => Math.abs(centre(r) - centre(rows[owners[j]])) < 1e-5));
      check('one New per card', fresh.length === owners.length && faces.every(r => fresh.filter(t =>
        centre(t.rect) >= r.x && centre(t.rect) < r.x + r.width).length === 1));
      const depths = game.handShow().depths.filter(d => d.name === pip && d.to > d.at);
      check('rank stars', visible.length === owners.length && visible.every((star, j) => {
        const k = owners[j], face = faces[j];
        return !!face && inside(star.rect, face) && Math.abs(star.rect.x - marks[k].x) < 1e-5
          && (k !== chosen || same(star.rect, marks[k]))
          && star.alpha === m.parts.cards[k].light * (1 - m.parts.cards[k].fall ** 3);
      }));
      check('halo positions', depths.length === visible.length && depths.every((d, j) => same(d.rect, visible[j].rect)));
      let vertex = 0, indexCount = 0;
      for (const { rect, alpha } of visible) {
        const raw = levelUpPip(m.parts.pipBreath!, { x: centre(rect), y: rect.y + rect.height / 2, size: rect.width }, c.flashing() as 'on')!;
        const expected = lightsArrays({ ...raw, strength: raw.strength.map(v => v * alpha) });
        for (const key of ['positions', 'uvs'] as const)
          check('pip ' + key, expected[key].every((v, i) => mesh.geometry[key][vertex + i] === v));
        vertex += expected.positions.length;
        indexCount += expected.indices.length;
      }
      check('no stray light', mesh.visible && mesh.geometry.positions.length === vertex && mesh.geometry.indices.length === indexCount);
      const images = art(item), original = images[0], cue = images[1];
      check('original', !!original && same(original.rect, source[0].rect) && original.alpha === m.parts.cards[chosen].light);
      check('copy count', images.length === (step < fly ? 1 : 2));
      if (step >= fly && cue) {
        check('copy', cue.clear && cue.alpha === 1 && cue.dark === 0 && inside(cue.rect, c.layout().safe));
        check('travel', path.length ? !same(cue.rect, path.at(-1)!) : same(cue.rect, source[0].rect));
        path.push(cue.rect);
      }
      check('vacant', !pieces('pips').some(i => inside(i.rect, pieces('slot.hud')[n].rect)));
    }
    frame();
    const seated = art(item), home = pieces('slot.hud')[n].rect;
    expect([c.screen().id, s.run.overlay, s.clock.tick, s.stats.cards, c.replay()!.inputs.slice(actions).filter(i => i.type === 'pick')])
      .toEqual(['hud', null, tick + 1, n, [{ type: 'pick', position: chosen, tick: gate }]]);
    expect(s.build.weapons.map(w => [w.item, w.rank])).toEqual([...owned, item].map(id => [id, 1]));
    expect(s.build.weapons[n].since).toBe(tick);
    expect(seated).toHaveLength(1);
    expect(inside(seated[0].rect, home) && seated[0].alpha === 1).toBe(true);
    expect(pieces('pips').filter(i => inside(i.rect, home) && i.piece?.state === 'diamond filled')).toHaveLength(1);
    expect(rack()).toEqual(homes);
    if (path.length !== steps - fly || !same(path.at(-1)!, seated[0].rect)) faults['H' + n + ' landing'] = [steps - 1];
    if (held) {
      expect(game.stick().middle).toEqual(anchor);
      expect(s.rider.steer.x).toBeGreaterThan(0);
      expect(s.rider.pos.x).toBeGreaterThan(startX);
      send('pointerup', held);
      frame();
      expect(game.stick().middle).toBeNull();
      expect(s.rider.steer).toEqual({ x: 0, y: 0 });
    }
    await saves.retry();
    expect(saves.account().first_ride.filter(k => k === FIRST_CARD || k === CARD_TOOLS)).toEqual([FIRST_CARD, CARD_TOOLS].slice(0, n));
    console.log(JSON.stringify({ n, gate, tick, counts, path, seated, home }));
  }
  expect(faults).toEqual({});
}, RIDES_REAL_LOOP_MS);
