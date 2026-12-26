// 037:14. A steady slot alone does not prove the hand stayed in place.
// Same app clock and device boundaries as tablet-calm-10843; inspect
// the submitted card copy and tools through both fades, not a model.
import { nameOf, words } from '../../src/ui/words';
import type { Item } from '../../src/ui/compose';
import faceInk from '../../src/ui/face-ink.json';
import { baseUnder, capsOf, hangOf } from '../../src/ui/strip-words';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit, SEED } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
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

const pair = [FIRST_CARD, CARD_TOOLS];
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.width <= b.x + b.width
  && a.y + a.height <= b.y + b.height;

const gold = parsePaint(styles.focus_ring.gold)!;
function read({ items }: Composed, weapon: string) {
  const slots = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'slot.hud' ? [i.rect] : []);
  const rings = items.flatMap((i, j) => i.kind !== 'text' && !i.piece && i.stroke?.color === gold.color
    && i.alpha * i.stroke.alpha > 0 && i.strokeW > 0
    ? [{ box: i.rect, kind: i.kind, fill: i.fill, stroke: i.stroke, width: i.strokeW, alpha: i.alpha,
      clear: !i.clip && !items.slice(j + 1).some(k => k.alpha > 0 && k.rect.x < i.rect.x + i.rect.width
        && k.rect.x + k.rect.width > i.rect.x && k.rect.y < i.rect.y + i.rect.height && k.rect.y + k.rect.height > i.rect.y) }] : []);
  const art = items.flatMap(i => i.kind !== 'text' && i.art?.address === itemAddress(weapon) && i.alpha > 0
    ? [{ box: i.rect, alpha: i.alpha, clear: !i.clip || inside(i.rect, i.clip) }] : []);
  const rank = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips'
    && slots[1] && inside(i.rect, slots[1]) ? [i.piece.state] : []);
  return structuredClone({ slots, rings, art, rank });
}


const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const xywh = (r: Rect) => [r.x, r.y, r.width, r.height];

// Match hand-tablet-earned-tools: the later, opaque sheet owns the middle
// choice, not the original ribbon fully underneath it. Composed geometry
// proves draw order and submitted alpha, not the GPU texture's pixels.
function covers(i: Item, r: Rect) {
  if (!(i.alpha > 0)) return false;
  if (i.kind === 'text') {
    if (!i.icon && !(i.color.alpha > 0 && i.sizePx > 0 && i.text.trim())) return false;
  } else if (!i.piece && !i.art && !i.wash && !i.glow && !(i.fill?.alpha || i.stroke?.alpha)) return false;
  const b = i.rect, c = i.clip ?? b;
  const right = Math.min(r.x + r.width, b.x + b.width, c.x + c.width);
  const bottom = Math.min(r.y + r.height, b.y + b.height, c.y + c.height);
  return right - Math.max(r.x, b.x, c.x) > Number.EPSILON * right
    && bottom - Math.max(r.y, b.y, c.y) > Number.EPSILON * bottom;
}
function neighbors({ items, controls }: Composed) {
  return ['iron_bulwark', 'spiked_flail'].map((id, index) => {
    const face = controls.find(c => c.id === 'card:' + index * 2)!.drawn;
    const text = items.flatMap((t, order) => t.kind === 'text' && inside(t.rect, face)
      && t.alpha * t.color.alpha > 0 && t.sizePx > 0 ? [{
        word: clean(t.text), lines: t.told ?? [t.text], order, rect: t.rect, size: t.sizePx,
        weight: t.weight, fit: t.fit ?? 1, lineHeight: t.lineHeight, unit: t.unit,
        alpha: t.alpha, color: t.color, whole: t.alpha === 1, clip: t.clip, fade: t.fade, ends: t.ends,
        blocked: items.slice(order + 1).flatMap((k, j) => covers(k, t.rect) ? [{
          order: order + j + 1, name: k.kind === 'text' ? k.text : k.piece?.part ?? k.kind, rect: k.rect, alpha: k.alpha,
        }] : []),
      }] : []);
    const pips = items.flatMap((k, order) => k.kind !== 'text' && k.piece?.part === 'pips'
      && inside(k.rect, face) && k.alpha > 0 ? [{ state: k.piece.state, rect: k.rect, alpha: k.alpha, clip: k.clip, order }] : []);
    return { id, face, text, pips };
  });
}

function detailInk(page: Composed, baseline: ReturnType<typeof neighbors>) {
  const { items, controls } = page, now = neighbors(page);
  console.log('comparison', JSON.stringify({ baseline, now }));
  const frames = items.filter(i => i.kind !== 'text' && i.alpha > 0 && /^card\.frame\.(default|gold)$/.test(i.piece?.part ?? ''));
  expect(frames).toHaveLength(4);
  const sheet = frames[3]!, cut = items.indexOf(sheet);
  const whole = (i: Item) => i.alpha === 1 && !i.fade && !i.ends && (!i.clip || inside(i.rect, i.clip));
  expect(whole(sheet)).toBe(true);
  const rows = controls.filter(t => !t.unseen && t.id.startsWith('card:'));
  expect(rows.map(t => t.name)).toEqual(['card iron_bulwark', 'card longbow', 'card spiked_flail']);
  const middle = rows[1]!;
  expect([middle.drawn, ...middle.over.filter(i => i.alpha > 0).map(i => i.rect)].every(b => inside(b, sheet.rect))).toBe(true);
  const ink = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [i] : []);
  const labels = ink.filter(i => clean(i.text) === clean(words('run.card.badge_new')));
  const visible = (i: Item) => whole(i) && !items.slice(items.indexOf(i) + 1).some(k => covers(k, i.rect));
  const host = labels.filter(i => items.indexOf(i) < cut && inside(i.rect, sheet.rect));
  expect(host).toHaveLength(1);
  expect(visible(host[0]!)).toBe(false);
  expect(items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'pips' && inside(i.rect, sheet.rect))).toEqual([]);
  const foreground = ink.filter(i => items.indexOf(i) > cut && inside(i.rect, sheet.rect));
  const names = foreground.filter(visible).map(i => clean(i.text));
  expect(names).toContain(nameOf('longbow'));
  expect(names).toContain('Frost Breath');
  expect(names.filter(n => n === clean(words('run.card.rank_new')))).toHaveLength(1);
  expect(labels).toHaveLength(4);
  expect(labels.filter(visible)).toHaveLength(3);
  for (const i of [0, 2]) {
    const face = rows[i]!.drawn;
    expect(covers(sheet, face)).toBe(false);
    expect(labels.filter(t => visible(t) && t.rect.x >= face.x && t.rect.x + t.rect.width <= face.x + face.width)).toHaveLength(1);
    const title = (p: typeof now) => p[i / 2]!.text.filter(t => t.word === clean(nameOf(p[i / 2]!.id)));
    const old = title(baseline), live = title(now);
    expect(old).toHaveLength(1);
    expect(live).toHaveLength(1);
    const t = live[0]!, ref = old[0]!;
    expect(clean(t.lines.join(' '))).toBe(ref.word);
    expect([t.lines, t.rect, t.size, t.alpha, t.color]).toEqual([ref.lines, ref.rect, ref.size, ref.alpha, ref.color]);
    expect(t.alpha * t.color.alpha).toBeGreaterThan(0);
    expect(!t.fade && !t.ends && (!t.clip || inside(t.rect, t.clip))).toBe(true);
    // Compare the peer in its own paint order, not by global indices
    // shifted by the replacement middle sheet. Only its partner is added.
    const resting = baseline[i / 2]!, peer = now[i / 2]!;
    const extra = peer.text.at(-1)!;
    expect(extra.word).toBe(i ? 'Evolves with Whetstone' : 'Evolves with Barding');
    expect([extra.alpha, extra.blocked, extra.clip]).toEqual([1, [], undefined]);
    const layers = (p: typeof peer, rows: typeof peer.text) => [...rows, ...p.pips]
      .sort((a, b) => a.order - b.order).map(k => {
        if ('word' in k) return [k.word, k.lines, k.rect, k.size, k.weight, k.fit, k.lineHeight, k.unit,
          k.alpha, k.color, k.clip, k.fade, k.ends];
        return [k.state, k.rect, k.alpha, k.clip];
      });
    expect(layers(peer, peer.text.slice(0, -1))).toEqual(layers(resting, resting.text));
    expect(peer.pips).toHaveLength(5);
    expect(t.blocked).toEqual(peer.pips.map(k => ({ name: 'pips', order: k.order, rect: k.rect, alpha: k.alpha })));
    expect(ref.blocked).toEqual(resting.pips.map(k => ({ name: 'pips', order: k.order, rect: k.rect, alpha: k.alpha })));
    // sheet-inset.inkAir and paint.wordPlace: second line baseline
    // on a whole point. Test actual letter hangs as well as line boxes.
    const pitch = t.lineHeight * t.size, last = t.lines.at(-1)!;
    expect([t.whole, t.unit, t.fit, t.lines.length, pitch, t.rect.height]).toEqual([true, 1, 1, 2, 35, 70]);
    expect(capsOf(t.size, t.weight)).not.toBeNull();
    const base = Math.round(t.rect.y + pitch + baseUnder(pitch, {
      rise: Math.round(faceInk.rise * t.size), fall: Math.round(faceInk.fall * t.size), unit: 1,
    }));
    const hang = hangOf(last, t.size, t.weight) ?? 0;
    console.log('ink', JSON.stringify({ last, weight: t.weight, pitch, base, hang, pips: peer.pips }));
    expect([base, hang]).toEqual([424, 0]);
    for (const k of t.blocked) {
      expect([k.rect.y, t.rect.y + t.rect.height - k.rect.y]).toEqual([430.5, 2]);
      expect(k.rect.y).toBeGreaterThan(base + hang);
    }
  }
  console.log('sheet', JSON.stringify({ cut, frame: sheet.rect, alpha: sheet.alpha, names, host: host[0]!.rect }));
}

function layout({ controls, items }: Composed) {
  const pieces = (part: string) => items.flatMap(i =>
    i.kind !== 'text' && i.piece?.part === part && i.alpha > 0 ? [i] : []);
  const ink = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = ink('run.card.badge_new');
  const pips = (r: Rect) => pieces('pips').filter(i => inside(i.rect, r)).map(i => i.piece?.state);
  const faces = controls.filter(c => !c.unseen && c.id.startsWith('card:')).map(({ name, drawn: b }) => {
    const own = labels.filter(({ rect: r }) => r.x >= b.x && r.x + r.width <= b.x + b.width);
    const rim = own.filter(i => i.rect.y < b.y && i.rect.y + i.rect.height > b.y
      && !i.clip && (i.fit ?? 1) >= 1);
    return { name, box: xywh(b), rim: rim.length, interior: own.filter(i => inside(i.rect, b)).length, pips: pips(b) };
  });
  const tools = controls.filter(c => !c.unseen && c.id.startsWith('run.card.tool_'))
    .map(c => [c.id, ...xywh(c.drawn)]);
  const icons = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part.startsWith('icon.tool.')
    ? [{ name: i.piece.part, box: xywh(i.rect), alpha: i.alpha }] : []);
  const plates = pieces('plate.lesson').filter(i => !i.clip || inside(i.rect, i.clip));
  const lessons = pair.flatMap(key => ink(key).flatMap(i => {
    const under = plates.filter(p => inside(i.rect, p.rect));
    return under.length === 1 && (!i.clip || inside(i.rect, i.clip))
      ? [{ key, panel: xywh(under[0]!.rect), line: xywh(i.rect) }] : [];
  }));
  const text = items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    ? [{ word: clean(i.text), box: i.rect }] : []);
  const slots = pieces('slot.hud').map(i => i.rect);
  return structuredClone({ faces, total: labels.length, labels: labels.map(i => [...xywh(i.rect), i.alpha]),
    tools, icons, lessons, slots, text, rank: slots[1] ? pips(slots[1]) : [] });
}


it.each(['iron_bulwark', 'longbow', 'spiked_flail', 'after detail'])('quiet paid tablet keeps its pair, rims and tools for %s', async route => {
  const detail = route === 'after detail', weapon = detail ? 'spiked_flail' : route;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: 1024, innerHeight: 768, devicePixelRatio: 1,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: coarse)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: 1024, height: 768, style: {}, clientWidth: 1024,
    clientHeight: 768, isConnected: true, hidden: false, checkVisibility: () => true,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1024, height: 768 }) });
  let next!: FrameRequestCallback, time = 0;
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  vi.stubGlobal('getComputedStyle', () => ({}));
  vi.stubGlobal('requestAnimationFrame', (f: FrameRequestCallback) => { next = f; return 1; });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock', window: { width: 1024, height: 768, deviceScale: 1, touch: true } }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders === n) throw new Error('Lost the live submit');
  };
  const find = (id: string) => {
    const matches = sink.rendered!.controls.filter(t => !t.unseen && t.id === id);
    if (matches.length !== 1 || !matches[0]!.enabled) throw new Error('Missing live target ' + id);
    return matches[0]!;
  };
  const down = new Map<number, { clientX: number; clientY: number; isPrimary: boolean }>();
  function send(pointerId: number, id?: string) {
    if (id) {
      const b = find(id).hit;
      down.set(pointerId, { clientX: (b.x + b.width / 2) * 1024 / canvas.width,
        clientY: (b.y + b.height / 2) * 768 / canvas.height, isPrimary: down.size === 0 });
    }
    const point = down.get(pointerId);
    if (!point) throw new Error('Lift without a down');
    const e = Object.assign(new Event(id ? 'pointerdown' : 'pointerup', { cancelable: true }),
      { pointerId, pointerType: 'touch', button: 0, buttons: id ? 1 : 0, ...point });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.5 });
    (id ? canvas : win).dispatchEvent(e);
    if (!id) down.delete(pointerId);
    expect(c.halted()).toBe(false);
  }
  try {
    game.setTextSize(125);
    c.setReduceMotion('on');
    await saves.retry();
    game.seedNextRun(SEED);
    await game.draw();
    frame();
    expect([c.window().touch, c.window().deviceScale, c.layout().family, c.layout().pxPerUnit,
      c.store.textSizePct(), c.options().reduceMotion, c.flashing(), c.data.number('card_input_delay_s')])
      .toEqual([true, 1, 'ipad', 1, 125, true, 'reduced', 0.35]);
    send(1, 'menu.title.ride');
    send(1);
    for (let n = 0; n < handLimit(); n++) {
      if (c.asking() || game.world().entering) await game.draw();
      frame();
      if (c.ui().handMoment?.name === 'rest') break;
    }
    const state = c.state()!, hand = state.run.overlay;
    if (hand?.kind !== 'hand') throw new Error('No earned hand');
    const who = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const clock = () => [state.clock.tick, state.run.gateTick];
    const before = structuredClone({ charges: state.charges, weapons: state.build.weapons, cards: state.stats.cards });
    const pos = before.weapons.length, start = c.replay()!.inputs.length;
    const actions = () => c.replay()!.inputs.slice(start);
    expect([state.clock.tick, hand.handNo, hand.op, hand.level, c.ui().handMoment?.name, c.ui().lesson?.device,
      c.handSubmittedPair(), who(), state.charges.reroll]).toEqual([621, 1, 1, 2, 'rest', 'touch', true, [], 1]);
    const first = state.run.gateTick;
    const landing = () => read(sink.rendered!, weapon);
    const gear = landing().slots;
    expect([pos, gear.length, landing().rings]).toEqual([1, 12, []]);
    const target = gear[pos]!;
    expect(!!target && inside(target, c.layout().safe)).toBe(true);
    const reroll = 'run.card.tool_reroll';
    const shot = () => layout(sink.rendered!);
    const opening = shot(), faults = new Map<string, string[]>();
    expect([opening.total, opening.lessons.map(l => l.key), opening.tools.length, opening.faces.length])
      .toEqual([3, pair, 4, 3]);
    const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const boxes = (p: typeof opening) => p.faces.map(f => f.box);
    const copy = (p: typeof opening) => p.faces.map(f => {
      const [x, y, width, height] = f.box;
      return p.text.filter(i => inside(i.box, { x, y, width, height }));
    });
    let peers: ReturnType<typeof neighbors> = [];
    const observe = (phase: string, light: number, basis?: typeof opening) => {
      const p = shot();
      const fail = (why: string) => faults.set(why, [...(faults.get(why) ?? []), phase]);
      if (!same(p.slots, gear)) fail('gear');
      if (!same(p.lessons, opening.lessons)) fail('plated tips ' + p.lessons.map(l => l.key));
      if (light > 0) {
        if (!same(p.tools, opening.tools)) fail('tool x ' + p.tools.map(v => v[1]));
        if (!same(boxes(p), boxes(opening))) fail('card motion');
        const held = c.ui().handDetail;
        const reading = held && 'card' in held && held.card === 1;
        if (reading) detailInk(sink.rendered!, peers);
        const exposed = p.faces.filter((_, i) => !reading || i !== 1);
        if ((!reading && p.total !== 3) || exposed.some(f => f.rim !== 1 || f.interior)) fail('New ' + p.total);
        if (exposed.some(f => f.pips.length !== 5 || f.pips.filter(v => v === 'star filled').length !== 1)) fail('rank');
        if (basis && !same(copy(p), copy(basis))) fail('copy moved');
      } else if (p.total || p.icons.length) fail('still visible at zero light');
      if (phase === 'rest' || phase === 'choice:0' || phase === 'swap:0')
        console.log(phase, JSON.stringify({ weapon, labels: p.total, tools: p.tools, lessons: p.lessons, boxes: boxes(p) }));
    };
    const reach = (gate: number) => {
      for (let n = 0; n < handLimit() && state.run.gateTick < gate; n++) frame();
      expect(clock()).toEqual([621, gate]);
    };
    reach(649);
    send(2, reroll);
    frame();
    expect([actions(), state.charges]).toEqual([[], before.charges]);
    const charge = state.run.gateTick;
    send(2);
    frame();
    const spent = { ...before.charges, reroll: 0 }, paid = [{ type: 'reroll', tick: charge }];
    const unpicked = () => {
      expect(state.run.overlay).toBe(hand);
      expect([actions(), state.charges, state.build.weapons, state.stats.cards, who(), hand.handNo, hand.op,
        state.xp.handsShown]).toEqual([paid, spent, before.weapons, before.cards, [], 1, 2, 1]);
    };
    const swaps = new Set<string>();
    for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) {
      unpicked();
      const m = c.ui().handMoment!, swap = m.parts.swap;
      swaps.add(m.name);
      observe(m.name + ':' + m.step, swap === null ? 1 : Math.abs(1 - 2 * swap),
        swap !== null && swap < 0.5 ? opening : undefined);
      expect(landing().rings).toEqual([]);
      frame();
    }
    expect([...swaps]).toEqual(['swap', 'settle']);
    expect(c.ui().handMoment?.name).toBe('rest');
    const fresh = state.run.gateTick;
    expect(fresh).toBeGreaterThanOrEqual(hand.inputFrom);
    unpicked();
    const replacement = shot();
    observe('rest', 1);
    for (let n = 0; n < handLimit() && state.run.gateTick < 684; n++) {
      frame();
      unpicked();
      observe('idle:' + state.run.gateTick, 1, replacement);
    }
    expect([first, charge, hand.inputFrom, fresh]).toEqual([642, 650, 671, 672]);
    expect(sink.rendered!.controls.find(t => t.id === reroll)?.enabled).toBe(false);
    if (detail) {
      peers = neighbors(sink.rendered!);
      send(4, 'card:1');
      for (let i = 0; i < ticksOf(settingNumber('level_up_long_press_s')) + 1; i++) {
        frame();
        unpicked();
        expect(landing().rings).toEqual([]);
        observe('hold:' + i, 1);
      }
      expect(c.ui().handDetail).toEqual({ card: 1 });
      send(4);
      frame();
      unpicked();
      expect(c.ui().handDetail ?? null).toBeNull();
      expect(shot()).toEqual(replacement);
    }
    const position = hand.cards.findIndex(k => k.item === weapon), card = 'card:' + position;
    expect(hand.cards[position]).toMatchObject({ kind: 'weapon', isNew: true, rank: 1 });
    expect(find(card).name).toBe('card ' + weapon);
    const rest = landing();
    expect(rest.rings).toEqual([]);
    expect(rest.slots).toEqual(gear);
    expect(rest.art).toHaveLength(1);
    expect(inside(rest.art[0]!.box, find(card).drawn)).toBe(true);
    const steps = ticksOf(settingNumber('level_up_choice_s')), fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    send(3, card);
    frame();
    unpicked();
    expect(landing().rings).toEqual([]);
    observe('down', 1, replacement);
    const gate = state.run.gateTick;
    expect(gate).toBe(detail ? 687 + ticksOf(settingNumber('level_up_long_press_s')) : 685);
    send(3);
    const frames: ReturnType<typeof landing>[] = [];
    for (let step = 0; step < steps; step++) {
      frame();
      const m = c.ui().handMoment;
      expect(m).toMatchObject({ name: 'choice', chosen: position, by: 'pick', step, steps,
        parts: { flight: null, slotLit: true, pipBreath: null, sparks: null } });
      expect(m!.parts.cards.every(k => k.pulse === null && k.fall === 0 && k.rise === 1)).toBe(true);
      expect(clock()).toEqual([621, gate]);
      unpicked();
      observe('choice:' + step, Math.max(0, 1 - step / fade), replacement);
      frames.push(landing());
    }
    frame();
    const hud = landing();
    expect([c.screen().id, state.run.overlay, c.ui().handMoment, actions(), who(), state.charges, state.stats.cards])
      .toEqual(['hud', null, null, [...paid, { type: 'pick', position, tick: gate }], pair, spent, before.cards + 1]);
    expect(clock()).toEqual([622, gate + 1]);
    expect(state.build.weapons.slice(0, pos)).toEqual(before.weapons);
    expect(state.build.weapons).toHaveLength(pos + 1);
    expect(state.build.weapons[pos]).toMatchObject({ item: weapon, rank: 1 });
    console.log('calm', JSON.stringify({ weapon, first, charge, fresh, gate, steps, fade, target,
      light: frames.map(f => f.rings.length), art: frames.map(f => f.art.map(a => a.alpha)), arrival: hud.art }));
    expect([hud.slots, hud.rings]).toEqual([gear, []]);
    expect(hud.art).toHaveLength(1);
    const arrival = hud.art[0]!;
    expect([arrival.clear, arrival.alpha, inside(arrival.box, target), hud.rank])
      .toEqual([true, 1, true, ['diamond filled', ...Array(4).fill('diamond empty')]]);
    for (const [step, page] of frames.entries()) {
      expect(page.slots).toEqual(gear);
      expect(page.rank).toEqual([]);
      expect(page.art).toHaveLength(step < fade ? 1 : 0);
      if (step < fade) {
        expect(page.art[0]!.box).toEqual(rest.art[0]!.box);
        expect(page.art[0]!.alpha).toBeCloseTo(1 - step / fade);
      }
      expect(page.rings, 'visible receiving strokes at choice step ' + step).toEqual([
        { box: target, kind: 'rect', fill: null, stroke: gold, width: styles.focus_ring.gold_w, alpha: 1, clear: true },
      ]);
    }
    console.log('quiet faults', JSON.stringify([...faults]));
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
