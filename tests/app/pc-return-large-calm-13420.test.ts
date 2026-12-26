// The calm path owes a stationary fade and a receiving stroke, not the
// moving hand's extra icon. Compare submitted pages across both awards.
import styles from '../../src/data/ui/styles.json';
import { parsePaint, DIM_LAYER } from '../../src/ui/compose';
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { nameOf, words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { loadedLayout } from '../../src/ui/layouts';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const pair = [FIRST_CARD, CARD_TOOLS];
const width = 960, height = 540, pct = 150;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;

const gold = parsePaint(styles.focus_ring.gold)!;
const same = (a: Rect, b: Rect) => a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height;

function sample({ controls, items }: Composed, safe: Rect) {
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const ink = items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const lines = (key: string) => items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
    && i.sizePx > 0 && clean(i.text) === clean(words(key)) ? [i] : []);
  const labels = lines('run.card.badge_new');
  const badges = ink.filter(i => visible(i) && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
  const holds = (b: Rect, r: Rect) => cx(r) >= b.x && cx(r) < b.x + b.width && cy(r) >= b.y && cy(r) < b.y + b.height;
  const offer = controls.filter(c => !c.unseen && c.id.startsWith('card:'));
  const owner = (r: Rect) => offer.find(c => cx(r) >= c.drawn.x && cx(r) < c.drawn.x + c.drawn.width
    && (holds(c.drawn, r) || badges.some(b => holds(b.rect, r) && Math.abs(cy(b.rect) - c.drawn.y) <= b.rect.height)));
  const faces = offer.map(c => {
    const own = labels.filter(i => owner(i.rect) === c);
    const rim = own.filter(i => visible(i) && badges.some(b => holds(b.rect, i.rect)));
    const pips = ink.filter(i => i.piece?.part === 'pips' && holds(c.drawn, i.rect));
    return { id: c.id, name: c.name, box: c.drawn, hit: c.hit, enabled: c.enabled,
      rim: rim.map(i => i.rect), inner: own.filter(i => !rim.includes(i)).map(i => i.rect),
      pips: pips.length, pipTop: Math.min(...pips.map(i => i.rect.y)) };
  });
  // A separate full-width reading beneath the row may repeat the rank.
  // Require its own ground, outside the three cards, not just another x.
  const bottom = Math.max(...faces.map(f => f.box.y + f.box.height));
  const strips = ink.filter(i => i.kind === 'rect' && i.fill && !i.piece && i.rect.width > safe.width / 2
    && i.rect.y >= bottom && visible(i));
  const outside = labels.filter(i => !owner(i.rect));
  const detail = outside.map(i => {
    const band = strips.find(s => inside(i.rect, s.rect));
    const text = band && items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0
      && inside(k.rect, band.rect) ? [clean(k.text)] : []);
    return { label: i.rect, band: band?.rect, text, clear: visible(i) };
  });
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const plates = ink.filter(k => k.piece?.part === 'plate.lesson' && visible(k));
  const tips = pair.map(key => lines(key).filter(i => visible(i) && plates.some(k => inside(i.rect, k.rect))).length);
  const art = (id: string) => ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i) && i.alpha === 1, alpha: i.alpha }));
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const title = lines('run.card.title');
  const head = ink.filter(i => ['header.plate', 'panel.crest', 'seal.star.wax', 'seal'].includes(i.piece?.part ?? '')
    && cx(i.rect) > safe.width / 3 && cx(i.rect) < 2 * safe.width / 3
    || (!i.piece && i.kind === 'rect' && i.fill && i.rect.width < safe.width / 2
      && title.some(k => holds(i.rect, k.rect))));
  const tools = controls.filter(k => !k.unseen && k.id.startsWith('run.card.tool_'));
  const gap = faces.slice(1).map((f, i) => f.box.x - faces[i].box.x - faces[i].box.width);
  const lessons = plates.map(i => i.rect);
  const clear = lessons.every(r => [...tools, ...offer].every(c => [c.drawn, c.hit, ...c.over.map(i => i.rect)]
    .every(b => b.x + b.width <= r.x || r.x + r.width <= b.x || b.y + b.height <= r.y || r.y + r.height <= b.y)));
  const dim = items.findIndex(i => i.kind === 'rect' && i[DIM_LAYER]);
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0)
    .map(i => ({ box: i.rect, width: i.strokeW, alpha: i.alpha * i.stroke!.alpha,
      clear: visible(i), kind: i.kind, above: items.indexOf(i) > dim }));
  const frames = ink.filter(i => i.piece?.part.startsWith('card.frame.'))
    .map(i => ({ box: i.rect, alpha: i.alpha }));
  return { faces, labels: labels.length, detail, gap, tips, lessons, clear, rings, frames,
    textCounts: pair.map(k => lines(k).length), tools: tools.map(t => t.id),
    titles: title.length, decorations: head.length, slots: slots.map(i => i.rect),
    lit: slots.every(i => visible(i) && i.alpha === 1 && items.indexOf(i) > dim), dim,
    filled, sword: art('greatsword'), blight: art(first[1]), bell: art(second[0]),
    offers: [first.map(art), second.map(art)] };
}

it('PC150 calm keyboard: both earned picks fade in place and mark the next combat weapon plate', async () => {
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: 1,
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
  const key = (code: string, type = 'keydown', repeat = false) =>
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: false }));
  try {
    c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');

    const fade = ticksOf(settingNumber('level_up_reduce_motion_fade_s'));
    const start = ticksOf(settingNumber('level_up_heading_from_s'));
    const span = ticksOf(settingNumber('level_up_reduce_motion_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice, start, fade]).toEqual([24, 24, 5, 9]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const shot = () => sample(sink.rendered!, layout.safe);
    let combat: ReturnType<typeof shot> | undefined;
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        const prev = sink.rendered;
        const inField = c.screen().id === 'hud';
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        if (!prev || !inField) throw Error('No preceding combat HUD');
        combat = sample(prev, layout.safe);
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, no === 1 ? first : second, no - 1, false, 1, pct, true, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };

    const faults: Record<string, string[]> = {}, trace: unknown[] = [];
    function check(where: string, ok: boolean, why: string) {
      if (!ok) (faults[why] ??= []).push(where);
    }
    type Shot = ReturnType<typeof shot>;
    const matches = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    const state = await reach(1);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    const charges = structuredClone(state.charges);
    const gates: number[] = [];
    const stroke = styles.focus_ring.gold_w * layout.scale;
    for (const no of [1, 2]) {
      const live = no === 1 ? state : await reach(2);
      const deal = no === 1 ? first : second, pick = no === 1 ? 1 : 0, code = 'Digit' + (pick + 1);
      const tick = live.clock.tick, before = gear(), prior = picks(), previous = combat!;
      const due = firstHandLesson(live, c.ui())?.keys ?? [];
      const credits = seen(), pages: Shot[] = [];
      expect([before.length, prior.length, live.stats.cards, live.xp.handQueue.length]).toEqual([no, no - 1, no - 1, 0]);
      trace.push({ at: no + ':before', page: previous, credits, due, before });
      check(no + ':before', previous.lit && matches(previous.slots, homes)
        && previous.filled[no] === 0 && !previous.rings.length, 'actual empty combat plate');
      const audit = (stage: string, alpha: number) => {
        const p = shot(), at = no + ':' + stage, ui = c.ui(), m = ui.handMoment!;
        const choosing = m.name === 'choice', shown = alpha > 0, count = shown ? deal.length : 0;
        const images = p.offers[no - 1];
        check(at, matches([live.clock.tick, live.stats.cards, live.charges, gear(), picks(), seen()],
          [tick, no - 1, charges, before, prior, credits]), 'frozen state until grant');
        check(at, p.lit && matches(p.slots, previous.slots) && matches(p.filled, previous.filled)
          && matches(p.sword, previous.sword) && (no === 1 || matches(p.blight, previous.blight)), 'fixed 6+6 gear');
        check(at, matches(p.faces.map(f => f.name), shown ? deal.map(id => 'card ' + id) : []), 'identity');
        check(at, p.faces.every(f => f.rim.length === 1 && !f.inner.length)
          && p.labels - p.detail.length === count, 'one rim and no inner New');
        check(at, p.detail.length === 0 || (shown && !choosing && p.detail.length === 1
          && p.detail[0].clear && !!p.detail[0].text?.includes(clean(nameOf(deal[pick])))), 'named separate detail');
        check(at, p.frames.length === count && p.frames.every(f => Math.abs(f.alpha - alpha) < 1e-6),
          'face fade');
        check(at, m.parts.flight === null && m.parts.slotLit === choosing
          && m.parts.cards.every(k => k.pulse === null && k.fall === 0 && Math.abs(k.light - alpha) < 1e-6),
          'calm shares');
        check(at, images.every((art, i) => art.length === Number(shown) && (!shown ||
          (!!p.faces[i] && inside(art[0].box, p.faces[i].box) && Math.abs(art[0].alpha - alpha) < 1e-6))),
          'only offer artwork, no flight');
        check(at, matches(p.textCounts, p.tips) && p.clear && p.tips.every((n, i) =>
          n === 0 || (n === 1 && due.includes(pair[i]))), 'clear owed instructions');
        if (!choosing) check(at, !p.rings.some(r => homes.some(h => same(h, r.box))), 'premature receiving stroke');
        else {
          pages.push(p);
          check(at, !p.lessons.length && !p.textCounts.some(Boolean), 'no instruction during choice');
        }
        trace.push({ at, t: live.clock.tick, g: live.run.gateTick, seen: seen(), focus: ui.handFocus,
          due, submittedPair: c.handSubmittedPair(), moment: m.name, alpha, slot: m.parts.slotLit,
          flight: m.parts.flight, page: p });
        return p;
      };
      for (let step = 0; step < span; step++) {
        if (step) frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: span });
        audit('E' + step, Math.max(0, Math.min(1, (step - start) / fade)));
      }
      frame();
      const rest = audit('rest', 1);
      expect(c.ui().handMoment?.name).toBe('rest');
      key(code);
      frame();
      const held = audit('held', 1);
      expect(c.ui().handMoment?.name).toBe('rest');
      check(code, matches(rest.tips, held.tips) && matches(rest.frames, held.frames), 'held instruction and geometry');
      const printed = pair.filter((_, i) => rest.tips[i] === 1);
      const gate = live.run.gateTick;
      gates.push(gate);
      key(code, 'keyup');
      for (let step = 0; step < choice; step++) {
        frame();
        const m = c.ui().handMoment!, at = no + ':C' + step;
        expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: pick, step, steps: choice });
        expect([m.before?.map(k => k.item), live.run.gateTick]).toEqual([deal, gate]);
        const p = audit('C' + step, Math.max(0, 1 - step / fade));
        if (step < fade) {
          check(at, p.frames.every((f, i) => !!held.frames[i] && same(f.box, held.frames[i].box))
            && p.offers[no - 1].every((a, i) => !!a[0] && !!held.offers[no - 1][i][0]
              && same(a[0].box, held.offers[no - 1][i][0].box)), 'stationary fade from held');
        }
      }
      frame();
      const hud = shot(), seated = no === 1 ? hud.blight : hud.bell;
      const target = hud.slots[no], at = no + ':hud';
      for (const [step, p] of pages.entries()) {
        const [r] = p.rings;
        check(no + ':C' + step, p.rings.length === 1 && r.kind === 'rect' && r.clear && r.above
          && r.alpha === gold.alpha && r.width === stroke && !!target && same(r.box, target),
          'single scaled gold stroke on actual next HUD');
      }
      check(at, matches([c.screen().id, live.run.overlay, c.ui().handMoment, live.clock.tick,
        live.run.gateTick, live.stats.cards, live.charges, gear(), live.build.relics, picks()],
        ['hud', null, null, tick + 1, gate + 1, no, charges, [...before, [deal[pick], 1]], [],
          [...prior, { type: 'pick', position: pick, tick: gate }]]), 'one award and replay');
      check(at, matches(seen().slice().sort(), [...credits, ...printed].sort()), 'credit only printed lessons');
      check(at, matches(hud.slots, homes) && hud.lit && !hud.rings.length && hud.filled[no] === 1
        && seated.length === 1 && seated[0].clear && !!target && inside(seated[0].box, target)
        && matches(hud.sword, previous.sword) && (no === 1 || matches(hud.blight, previous.blight)), 'seated award');
      trace.push({ at, t: live.clock.tick, g: live.run.gateTick, seen: seen(), printed, gear: gear(),
        picks: picks(), page: hud });
    }
    console.log('PC13420', JSON.stringify({ gates, picks: picks(), gear: gear(), homes, stroke, trace, faults }));
    expect(faults).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
