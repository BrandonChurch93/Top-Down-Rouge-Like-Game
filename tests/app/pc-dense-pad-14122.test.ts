// Dense PC: a controller can own the very first focus, or take it from keys.
// As in pc-pad-flight and pc-demand, observe the page submitted, not GPU pixels.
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
import inputs from '../../src/ui/lay-hand.inputs.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { PAD, fixedPlaces, ownButtons, padPlace, padCap } from '../../src/app/inputs/gamepad';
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

  // Even an unmoved focus owns disclosure once the core has heard it.
  const bottom = Math.max(...cards.map(c => foot(c.drawn)));
  const bands = ink.filter(i => i.kind === 'rect' && i.fill?.alpha && !i.piece
    && i.rect.width > layout.safe.width / 2 && i.rect.y >= bottom && clear(i, layout.safe)
    && text.some(t => inside(t.rect, i.rect) && offers.some(o => o.name === clean(t.text))));
  const rows = text.filter(t => bands.some(b => inside(t.rect, b.rect) && page.items.indexOf(t) > page.items.indexOf(b)));
  const said = rows.map(t => clean(t.text));
  // A separate rank on a reading is not a fourth face badge.
  const outside = text.filter(t => t.rect.y >= bottom && offers.some(o =>
    [o.name, fresh(), o.effect, ...o.extra].includes(clean(t.text))));
  if (outside.some(t => !rows.includes(t)) || (focus === null && outside.length))
    detail.add(at + ': unowned disclosure ' + outside.map(t => clean(t.text)).join(' | '));
  if (focus !== null) {
    const o = offers[focus];
    const missing = [o.name, clean(words('run.card.rank_new')), ...o.extra].filter(v => said.filter(s => s === v).length !== 1);
    if (bands.length !== 1 || missing.length || offers.some(k => k !== o && said.includes(k.name)))
      detail.add(at + ' ' + o.id + ': strips=' + bands.length + ' missing/duplicate=' + missing.join(' | '));
    for (const t of rows) fit(t, layout, t.lines, detail, at + ' detail');
  }
  if (at.endsWith('settled') || at.endsWith('right1') || at.endsWith('tool'))
    console.log('READ14122', JSON.stringify({ at, focus, said, measurements }));
}

for (const dpr of [2, 1.5]) for (const mixed of [false, true]) for (const calm of [false, true])
  it('PC125 DPR' + dpr + (mixed ? ' keys to Xbox' : ' Xbox') + ' reduced=' + calm,
    () => ride(dpr, mixed, calm), RIDES_LOOP_MS);

async function ride(dpr: number, mixed: boolean, calm: boolean) {
  const width = 1920 / dpr, height = 1080 / dpr;
  await widths();
  expect(COMMITTED_FAULTS).toEqual([]);
  let button = -1, polls = 0;
  vi.stubGlobal('navigator', { userAgent: '', getGamepads: () => {
    polls++;
    return [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }];
  } });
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
  const foreign: string[] = [];
  for (const target of [win, doc, canvas]) {
    for (const type of ['keydown', 'keyup', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel',
      'mousedown', 'mouseup', 'mousemove', 'touchstart', 'touchend', 'touchmove', 'click', 'wheel'])
      target.addEventListener(type, () => { foreign.push(type); });
  }
  const saves = createSaves({ door: memoryDoor(new Map()) });
  await saves.open();
  const game = createAppGame({ canvas: canvas as unknown as HTMLCanvasElement, drive: 'clock' }, saves);
  await game.ready;
  const c = game.core;

  const frame = () => {
    const n = sink.renders;
    next(time += 16.667);
    if (c.halted() || sink.renders !== n + 1 || !sink.rendered) throw new Error('Lost the live submit');
  };

  const press = (b: number) => {
    const n = polls;
    button = b;
    frame();
    expect(polls).toBeGreaterThan(n);
  };
  const key = (code: string, type = 'keydown', shiftKey = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat: false, shiftKey }));
  const picks = () => c.replay()!.inputs.filter(k => k.type === 'pick');
  const face: Faults = new Set(), detail: Faults = new Set(), caps: Faults = new Set();
  const names = ['greatsword'];
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: 1920, heightPx: 1080 });
    expect([c.screen().id, c.bindings().prompts, fixedPlaces(c.bindings().prompts).confirm])
      .toEqual(['title', 'xbox', PAD.a]);
    const bindings = c.bindings(), defaults = ownButtons('xbox');
    const capsFor = (a: string) => bindings.controller?.[a] ?? defaults[a];
    for (const j of [1, 2, 3]) expect(capsFor('quick_pick_' + j)).toEqual([null]);
    const legends = inputs.tools.order.map(action => {
      const label = capsFor(action)![0]!;
      const at = padPlace(label, 'xbox')!;
      expect(padCap(at, 'xbox')).toBe(label);
      expect([PAD.x, PAD.y, PAD.lb, PAD.rb]).toContain(at);
      return { action, label, part: at === PAD.x || at === PAD.y ? 'cap.round' : 'cap.bumper' };
    });
    console.log('BIND14122', JSON.stringify(legends));
    if (mixed) { key('Enter'); key('Enter', 'keyup'); }
    else press(PAD.a);
    button = -1;
    const span = ticksOf(settingNumber(calm ? 'level_up_reduce_motion_input_opens_s' : 'level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const from = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(from), land = ticksOf(from + settingNumber('level_up_choice_fly_s'));
    expect([span, choice, fly, land]).toEqual([calm ? 24 : 48, 24, 8, 23]);
    async function reach() {
      for (let i = 0; i < handLimit(); i++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state();
        if (state?.run.overlay?.kind === 'hand') return { state, hand: state.run.overlay };
      }
      throw Error('Missing earned hand at ' + c.screen().id);
    }
    for (const [no, ids, chosen] of [[1, first, 1], [2, second, 0]] as const) {
      const { state, hand } = await reach();
      const tick = state.clock.tick, id = ids[chosen], card = 'card:' + chosen;
      const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
      const before = names.map(s => [s, 1]), prior = picks();
      const charges = structuredClone(state.charges);
      expect([hand.handNo, hand.op, hand.cards.map(k => k.item), prior.length, state.stats.cards, gear(),
        c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion])
        .toEqual([no, 1, ids, no - 1, no - 1, before, false, dpr, pct, calm]);
      expect(hand.cards.every(k => k.rank === 1 && k.isNew && !k.held)).toBe(true);
      const offers = hand.cards.map((k, i) => offer(state, k, i));
      let pad = !mixed || no === 2;
      const read = (phase: string, focus: number | null = null, help?: string) => {
        const page = sink.rendered!, at = 'H' + no + ':' + phase, m = c.ui().handMoment!;
        expect([c.ui().lesson?.device, !!c.ui().controllerLost]).toEqual([pad ? 'controller' : 'keys', false]);
        const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
        const text = page.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [i] : []);
        const keys = ink.filter(i => i.piece?.part.startsWith('key.'));
        const physical = ink.filter(i => i.piece?.part.startsWith('cap.'));
        const cards = page.controls.filter(k => !k.unseen && k.id.startsWith('card:'));
        const labels = text.filter(t => clean(t.text) === fresh());
        const digits = cards.flatMap(k => text.filter(t => holds(k.drawn, t.rect) && /^[123]$/.test(clean(t.text))));
        if (pad && (keys.length || digits.length)) caps.add(at + ' leaked key caps/digits ' + keys.length + '/' + digits.length);
        if (pad && physical.length !== (m.parts.tools > 0 ? legends.length : 0))
          caps.add(at + ' physical count ' + physical.length);
        if (m.name === 'rest') {
          inspect(page, layout, offers, at, focus, face, detail);
          if (!pad && (digits.map(t => clean(t.text)).join('') !== '123' || physical.length))
            caps.add(at + ' wrong keyboard positions');
          const helps = inputs.tools.order.map(action => clean(words('run.card.help_' + action)));
          const shown = text.filter(t => helps.includes(clean(t.text)) && clear(t, layout.safe));
          if (help ? shown.length !== 1 || clean(shown[0].text) !== help : shown.length !== 0)
            detail.add(at + ' tool help ' + shown.map(t => t.text));
        } else if (labels.length !== ink.filter(i => i.piece?.part.startsWith('card.frame.')).length
          || text.some(t => offers.some(o => o.extra.includes(clean(t.text)))))
          face.add(at + ' excess disclosure or missing tag: New x' + labels.length);
        if (pad && m.parts.tools > 0) for (const { action, label, part } of legends) {
          const tool = page.controls.find(k => !k.unseen && k.id === 'run.card.tool_' + action);
          const hits = tool && physical.filter(i => inside(i.rect, tool.hit) && inside(i.rect, tool.drawn));
          const cap = hits?.[0], marks = cap && text.filter(t => inside(t.rect, cap.rect));
          if (!cap || hits?.length !== 1 || cap.piece?.part !== part || !clear(cap, layout.safe)
              || marks?.length !== 1 || clean(marks[0].text) !== label || !clear(marks[0], layout.safe)
              || page.items.indexOf(marks[0]) <= page.items.indexOf(cap) || (marks[0].fit ?? 1) !== 1)
            caps.add(at + ' missing ' + action + ' ' + label);
        }
        if (['cold', 'settled', 'right1', 'tool', 'choice0', 'choice23'].includes(phase))
          console.log('PAGE14122', JSON.stringify({ at, pad, focus: c.ui().handFocus, keys: keys.length,
            physical: physical.map(i => i.piece?.part), text: text.map(t => clean(t.text)) }));
      };
      expect(button).toBe(-1);
      for (let n = 0; n < span; n++) {
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: n, steps: span });
        if (pad) read('rise' + n);
        frame();
      }
      expect([game.focus(), c.ui().handMoment?.name]).toEqual(['card:0', 'rest']);
      const cold = c.ui().handFocus;
      read('cold', cold && 'card' in cold ? cold.card : null);
      frame();
      expect([game.focus(), c.ui().handFocus]).toEqual(['card:0', { card: 0 }]);
      read('settled', 0);
      const move = (b: number) => { press(b); press(-1); };
      const visit = (i: number, phase: string) => {
        expect([game.focus(), c.ui().handFocus]).toEqual(['card:' + i, { card: i }]);
        read(phase, i);
      };
      pad = true;
      move(PAD.right);
      visit(1, 'right1');
      move(PAD.right);
      visit(2, 'right2');
      let hops = 0;
      while (!game.focus()?.startsWith('run.card.tool_') && hops < sink.rendered!.controls.length) {
        move(PAD.down);
        hops++;
      }
      const tool = sink.rendered!.controls.find(k => k.id === game.focus() && k.enabled && !k.unseen);
      if (!tool?.id.startsWith('run.card.tool_')) throw Error('Missing reachable tool');
      expect(c.ui().handFocus).toEqual({ tool: tool.name });
      read('tool', null, clean(words(tool.id.replace('tool_', 'help_'))));
      while (hops-- > 0) move(PAD.up);
      visit(2, 'back');
      for (let i = 1; i >= chosen; i--) { move(PAD.left); visit(i, 'left' + i); }
      expect(game.focus()).toBe(card);
      press(PAD.a);
      read('down', chosen);
      press(PAD.a);
      read('held', chosen);
      expect([c.ui().handMoment?.name, picks(), gear()]).toEqual(['rest', prior, before]);
      const gate = state.run.gateTick;
      for (let step = 0; step < choice; step++) {
        press(-1);
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen, step, steps: choice });
        expect(c.ui().handMoment?.parts.flight).toBe(!calm && step >= fly && step < land ? (step - fly) / (land - fly) : null);
        expect([state.clock.tick, state.run.gateTick, state.stats.cards, picks(), gear(), state.charges])
          .toEqual([tick, gate, no - 1, prior, before, charges]);
        read('choice' + step);
      }
      frame();
      names.push(id);
      expect([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick, state.run.gateTick,
        state.stats.cards, picks(), gear(), state.build.relics, state.charges])
        .toEqual(['hud', null, null, tick + 1, gate + 1, no, [...prior, { type: 'pick', position: chosen, tick: gate }],
          names.map(s => [s, 1]), [], charges]);
      const hud = sink.rendered!;
      expect(hud.controls.some(k => k.id.startsWith('card:'))).toBe(false);
      expect(hud.items.filter(i => i.kind !== 'text' && i.alpha > 0 && i.art?.address === itemAddress(id))).toHaveLength(1);
      console.log('HUD14122', { no, tick, gate, gear: gear(), picks: picks() });
    }
    expect(foreign).toEqual(mixed ? ['keydown', 'keyup'] : []);
    expect.soft([...face], 'face').toEqual([]);
    expect.soft([...detail], 'detail').toEqual([]);
    expect.soft([...caps], 'legends').toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
