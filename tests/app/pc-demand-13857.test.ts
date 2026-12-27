// 037:2d,4,8 and 059. Unlike a badge count, a page-wide text match cannot
// distinguish a leaked face line from the same words on a legitimate strip.
// Reuse pc-fraction-13766's boundary: real app, layout, text, input and sim;
// observe what is submitted, not GPU pixels or a constructed UI state.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { nameOf, words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import type { HandCard, State } from '../../src/sim/contract/index';
import { cardTold } from '../../src/sim/cards/told';
import { factsOf } from '../../src/sim/weapons/recipes';
import { bodyLines, partnerItems, partnerLine, type Line } from '../../src/ui/card-lines';
import type { Item } from '../../src/ui/compose';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { twoLines } from '../../src/ui/line-break';
import { unitsPerPt, type Rect, type WindowLayout } from '../../src/ui/window-rule';
import { RIDES_REAL_LOOP_MS } from './hand-head';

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

const pct = 125;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const holds = (r: Rect, i: Rect) => cx(i) >= r.x && cx(i) < r.x + r.width && cy(i) >= r.y && cy(i) < r.y + r.height;
const foot = (r: Rect) => r.y + r.height;
const clear = (i: Item, safe: Rect) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip)) && !i.fade && !i.ends;
const copy = (l: Line) => clean(words(l.key, l.vars));
const mark = () => clean(words('run.card.partner_evo'));
const fresh = () => clean(words('run.card.badge_new'));
type Text = Extract<Item, { kind: 'text' }>;
type Faults = Set<string>;

function offer(state: State, card: HandCard, index: number) {
  const id = card.item!;
  const [effect, ...stats] = bodyLines(card.kind, id, card.rank, state.meta.level.land).map(copy);
  const partner = partnerLine(card.kind, id);
  const art = partnerItems(card.kind, id);
  expect(partner).not.toBeNull();
  expect(art.length).toBeGreaterThan(0);
  expect(effect).toBeTruthy();
  if (card.kind === 'relic') expect(stats).toHaveLength(2);
  const mount = cardTold(state, card).mount;
  const extra = [...stats, copy(partner!)];
  const badges = [words('run.card.badge_' + card.kind), fresh()];
  if (card.kind === 'weapon') extra.push(words('card.element.' + factsOf(id)!.element.toLowerCase()));
  if (mount) {
    badges.push(words('run.card.badge_mutation'));
    const prefix = 'card.mutation.' + mount.id;
    extra.push(words('card.mutation.stage', { n: mount.stage }),
      words('run.card.mutation_line', { stage: words(prefix + '.name') }), words(prefix + '.line'));
  }
  return { index, id, effect, art, badges: badges.map(clean), name: clean(nameOf(id)), extra: extra.map(clean) };
}
type Offer = ReturnType<typeof offer>;

// Measure the submitted lines, including tracking and actual weight. For
// painter-wrapped copy with no explicit rows, test the engine's two-line fit.
function fit(t: Text, layout: WindowLayout, max: number, faults: Faults, at: string) {
  const measure = lineMeasure('ink_text', t.weight, t.tracking);
  if (!measure) throw Error('Missing real width table for ' + t.text);
  const wide = (s: string) => measure(s, t.sizePx);
  const rows = t.told ?? (max === 2 && t.lines > 1 && wide(t.text) > t.rect.width
    ? twoLines(t.text, wide)?.lines : undefined) ?? [t.text];
  const used = Math.max(...rows.map(wide));
  const pt = t.sizePx / (unitsPerPt(layout.family) * layout.pxPerUnit);
  if (rows.length > Math.min(max, t.lines) || clean(rows.join(' ')) !== clean(t.text)
      || used > t.rect.width + 0.01 || pt < 11 || (t.fit ?? 1) !== 1 || !clear(t, layout.safe))
    faults.add(at + ': fit ' + t.text + ' ' + used + '/' + t.rect.width + ' at ' + pt + 'pt');
  return [clean(t.text), rows.length, used, t.rect.width, pt];
}

function inspect(page: Composed, layout: WindowLayout, offers: Offer[], at: string, focus: number | null,
  face: Faults, detail: Faults) {
  const cards = page.controls.filter(c => !c.unseen && c.id.startsWith('card:'));
  expect(cards.map(c => c.name)).toEqual(offers.map(o => 'card ' + o.id));
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const text = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [i] : []);
  const badges = ink.filter(i => (i.piece?.part === 'ribbon.card' || i.piece?.part === 'pill.dark.plain')
    && clear(i, layout.safe));
  const measurements = offers.map(o => {
    const r = cards[o.index].drawn;
    const rim = (t: Text) => badges.some(b => holds(b.rect, t.rect) && Math.abs(cy(b.rect) - r.y) <= b.rect.height
      && cx(b.rect) >= r.x && cx(b.rect) < r.x + r.width);
    const local = text.filter(t => holds(r, t.rect) || rim(t));
    const art = ink.filter(i => holds(r, i.rect) && clear(i, layout.safe));
    const check = (ok: boolean, why: string) => { if (!ok) face.add(at + ' ' + o.id + ': ' + why); };
    const permitted = [o.name, o.effect, String(o.index + 1), mark(), ...o.badges];
    const other = local.map(t => clean(t.text)).filter(v => !permitted.includes(v));
    check(!other.length, 'extra ' + other.join(' | '));
    for (const v of [o.name, o.effect, ...o.badges]) {
      const found = local.filter(t => clean(t.text) === v);
      const j = o.badges.indexOf(v);
      check(found.length === 1 && (j <= 0 || rim(found[0])), 'name/effect/tag ' + v);
      if (j < 0 || found.length !== 1) continue;
      // 037:4. Only state ribbons straddle the edge. The word of kind
      // stands below them, above the icons, on its own full plate.
      const t = found[0], b = badges.find(i => page.items.indexOf(i) + 1 === page.items.indexOf(t));
      const relic = v === clean(words('run.card.badge_relic'));
      const width = j === 0 ? (relic ? 98 : 147) : j === 1 ? 125 : 240;
      const left = j === 0 ? 347 - width / 2 : j === 2 ? 308.75
        : o.badges.length === 3 ? 178.25 : o.badges[0] === clean(words('run.card.badge_relic')) ? 276.5 : 301;
      check(!!b && b.piece?.part === (j ? 'ribbon.card' : 'pill.dark.plain')
        && b.alpha === 1 && t.alpha === 1 && t.sizePx === 32.5 && inside(t.rect, b.rect) && inside(b.rect, t.rect)
        && b.rect.width === width && b.rect.height === 45 && b.rect.x === r.x + left
        && b.rect.y === r.y + (j ? -22.5 : 28.5), 'state or kind plate ' + v);
      if (!j) check(local.some(m => clean(m.text) === mark() && m.rect.y === foot(t.rect) + 6
        && m.rect.height === 38 && local.some(n => clean(n.text) === o.name && n.rect.y === foot(m.rect) + 6))
        && art.some(i => i.piece?.part === 'well.art' && i.rect.y > cy(t.rect)
          && i.rect.x + i.rect.width + 5.5 <= t.rect.x), 'kind above icons then name');
    }
    const pips = art.filter(i => i.piece?.part === 'pips').sort((a, b) => a.rect.x - b.rect.x);
    check(pips.length === 5 && pips.every((i, n) => i.piece!.state?.includes(n ? 'empty' : 'filled')), 'rank pips');
    check(art.filter(i => i.art?.address === itemAddress(o.id)).length === 1, 'main art');
    const marks = local.filter(t => clean(t.text) === mark());
    check(marks.length === o.art.length, 'partner mark count ' + marks.length);
    for (const id of o.art) {
      const icons = art.filter(i => i.art?.address === itemAddress(id));
      check(icons.length === 1, 'partner art ' + id);
      if (icons.length === 1) {
        const box = icons[0].rect;
        check(marks.some(t => Math.abs(cx(t.rect) - cx(box)) <= (box.width + t.rect.width) / 2
          && Math.abs(cy(t.rect) - cy(box)) <= box.height + t.rect.height), 'unmarked ' + id);
      }
    }
    const sizes = local.filter(t => permitted.includes(clean(t.text))).map(t =>
      fit(t, layout, [o.name, o.effect].includes(clean(t.text)) ? 2 : 1, face, at + ' ' + o.id));
    return { id: o.id, width: r.width, sizes, other };
  });

  // A default keyboard focus may already have its own strip. Its rank and
  // name are not on the card. Only a real move below requires disclosure.
  const bottom = Math.max(...cards.map(c => foot(c.drawn)));
  const bands = ink.filter(i => i.kind === 'rect' && i.fill?.alpha && !i.piece
    && i.rect.width > layout.safe.width / 2 && i.rect.y >= bottom && clear(i, layout.safe)
    && text.some(t => inside(t.rect, i.rect) && offers.some(o => o.name === clean(t.text))));
  const rows = text.filter(t => bands.some(b => inside(t.rect, b.rect) && page.items.indexOf(t) > page.items.indexOf(b)));
  const said = rows.map(t => clean(t.text));
  const initial = at.endsWith(':passive');
  const outside = text.filter(t => t.rect.y >= bottom && offers.some(o =>
    [o.name, fresh(), o.effect, ...o.extra].includes(clean(t.text))));
  if (outside.some(t => !rows.includes(t)) || (focus === null && outside.length))
    detail.add(at + ': unowned disclosure ' + outside.map(t => clean(t.text)).join(' | '));
  if (focus !== null && (!initial || outside.length)) {
    const o = offers[focus];
    const missing = [o.name, clean(words('run.card.rank_new')), ...o.extra].filter(v => said.filter(s => s === v).length !== 1);
    if (bands.length !== 1 || missing.length || offers.some(k => k !== o && said.includes(k.name)))
      detail.add(at + ' ' + o.id + ': strips=' + bands.length + ' missing/duplicate=' + missing.join(' | '));
    for (const t of rows) fit(t, layout, t.lines, detail, at + ' detail');
  }
  console.log('13857', JSON.stringify({ at, focus, said, faces: initial ? measurements : undefined }));
}

it('PC125: two earned hands keep disclosure off faces, move it with keyboard focus and close it on a single pick',
async () => {
  const width = 1280, height = 720, dpr = 1.5;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width, height, style: {}, clientWidth: width,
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
  const key = (code: string, type = 'keydown', shiftKey = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey }));
  const tab = (back = false) => {
    key('Tab', 'keydown', back);
    key('Tab', 'keyup', back);
    frame();
  };
  try {
    await widths();
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width * dpr, heightPx: height * dpr });
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const rise = ticksOf(settingNumber('level_up_input_opens_s'));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    const face: Faults = new Set(), detail: Faults = new Set(), close: Faults = new Set();
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, state.stats.cards, c.window().touch, c.window().deviceScale,
          c.store.textSizePct(), c.options().reduceMotion, c.ui().lesson?.device])
          .toEqual([no, 1, no - 1, false, dpr, pct, false, 'keys']);
        return { state, hand };
      }
      throw Error('Missing earned hand ' + no);
    };
    for (const [no, deal, pick] of [[1, first, 1], [2, second, 0]] as const) {
      const { state, hand } = await reach(no);
      const tick = state.clock.tick, prior = picks(), start = gear();
      expect(hand.cards.map(k => [k.item, k.rank, k.isNew, k.held])).toEqual(deal.map(id => [id, 1, true, false]));
      const offers = hand.cards.map((k, i) => offer(state, k, i));
      for (let i = 0; i < rise; i++) {
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i });
        frame();
      }
      expect(state.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
      expect(c.ui().handMoment?.name).toBe('rest');
      const read = (at: string, on: number | null) => inspect(sink.rendered!, layout, offers, 'H' + no + ':' + at, on, face, detail);
      expect(game.focus()).toBe('card:0');
      read('passive', 0);
      frame();
      const initial = c.ui().handFocus;
      read('settled', initial && 'card' in initial ? initial.card : null);
      let from = 0;
      for (const target of (pick === 1 ? [1, 2, 1, 0, 1] : [1, 2, 1, 0])) {
        const arrow = target > from ? 'ArrowRight' : 'ArrowLeft';
        key(arrow);
        key(arrow, 'keyup');
        frame();
        expect([game.focus(), c.ui().handFocus, c.ui().handMoment?.name]).toEqual(['card:' + target, { card: target }, 'rest']);
        read('focus' + target, target);
        from = target;
        if (target === 2) {
          // Let the real tab order choose a tool. A lingering card strip or
          // a focus flag without that tool's help is not a disclosure.
          let hops = 0;
          while (hops < sink.rendered!.controls.length && !game.focus()?.startsWith('run.card.tool_')) {
            tab();
            hops++;
          }
          const tool = sink.rendered!.controls.find(k => k.id === game.focus() && k.enabled && !k.unseen);
          if (!tool?.id.startsWith('run.card.tool_')) throw Error('No earned tool reached by Tab');
          expect(c.ui().handFocus).toEqual({ tool: tool.name });
          read('tool', null);
          const help = clean(words(tool.id.replace('tool_', 'help_')));
          const countHelp = () => sink.rendered!.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
            && clean(i.text) === help && clear(i, layout.safe)).length;
          if (!help || countHelp() !== 1) detail.add('H' + no + ': missing tool help ' + tool.id);
          for (let i = 0; i < hops; i++) tab(true);
          expect(game.focus()).toBe('card:2');
          if (countHelp()) detail.add('H' + no + ': stale tool help');
          read('return', target);
        }
      }
      const code = 'Digit' + (pick + 1);
      key(code);
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      const gate = state.run.gateTick;
      key(code, 'keyup');
      const named = offers.flatMap(o => [o.name, o.effect, ...o.extra, fresh()]);
      for (let step = 0; step < choice; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', step, by: 'pick', chosen: pick });
        expect([state.clock.tick, state.stats.cards, gear(), picks()]).toEqual([tick, no - 1, start, prior]);
        const page = sink.rendered!;
        const boxes = page.controls.filter(k => !k.unseen && k.id.startsWith('card:')).map(k => k.drawn);
        const floor = Math.max(...boxes.map(foot));
        const stray = page.items.some(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
          && named.includes(clean(i.text)) && i.rect.y >= floor);
        if (stray || c.ui().handDetail || c.ui().handFocus) close.add('H' + no + ':C' + step);
      }
      frame();
      expect([c.screen().id, state.run.overlay, state.stats.cards, gear(), state.build.relics, picks()])
        .toEqual(['hud', null, no, [...start, [deal[pick], 1]], [], [...prior, { type: 'pick', position: pick, tick: gate }]]);
      const hud = sink.rendered!;
      expect(hud.items.some(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && named.includes(clean(i.text)))).toBe(false);
      const slots = hud.items.filter(i => i.kind !== 'text' && i.alpha > 0 && ['slot.hud', 'slot.hud.final'].includes(i.piece?.part ?? ''));
      expect(slots).toHaveLength(12);
      const art = hud.items.filter(i => i.kind !== 'text' && i.alpha === 1 && i.art?.address === itemAddress(deal[pick]));
      expect(art).toHaveLength(1);
      expect(inside(art[0].rect, slots[no].rect)).toBe(true);
      console.log('award13857', JSON.stringify({ no, tick, gate, gear: gear(), picks: picks(), slot: no + 1 }));
    }
    expect.soft([...face], '037 passive and focused face / 059 partner').toEqual([]);
    expect.soft([...detail], '037 positive moved-focus strip').toEqual([]);
    expect([...close], '037 disclosure closes on choice').toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}, RIDES_REAL_LOOP_MS);
