// The PC125 return has already taught both lessons. At PC150 the second
// hand still owes tools and the focused strip has its own rank word.
// Read submitted pages at the same boundary as pc-return-choice-13318.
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

const distance = (a: Rect, b: Rect) => Math.hypot(cx(a) - cx(b), cy(a) - cy(b));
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
  return { faces, labels: labels.length, detail, gap, tips, lessons, clear,
    tools: tools.map(t => [t.id, t.drawn, t.hit]), title: title.map(i => [i.rect, i.alpha * i.color.alpha]),
    head: head.map(i => [i.piece?.part ?? 'fill', i.rect, i.alpha]), slots: slots.map(i => i.rect),
    lit: slots.every(i => visible(i) && i.alpha === 1), filled, sword: art('greatsword'), blight: art(first[1]),
    bell: art(second[0]), offers: second.map(art) };
}

it('PC150 keyboard: return after Blight keeps one rim per offer and flies Bell to its HUD inset', async () => {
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
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');

    const span = ticksOf(settingNumber('level_up_input_opens_s'));
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    expect([span, choice]).toEqual([48, 24]);
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width, heightPx: height, scale: 0.5 });
    const seen = () => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const shot = () => sample(sink.rendered!, layout.safe);
    const reach = async (no: number) => {
      for (let n = 0; n < handLimit(); n++) {
        if (c.asking() || game.world().entering) await game.draw();
        frame();
        const state = c.state(), hand = state?.run.overlay;
        if (!state || hand?.kind !== 'hand') continue;
        expect([hand.handNo, hand.op, hand.cards.map(k => k.item), state.stats.cards,
          c.window().touch, c.window().deviceScale, c.store.textSizePct(), c.options().reduceMotion,
          c.ui().lesson?.device]).toEqual([no, 1, no === 1 ? first : second, no - 1, false, 1, pct, false, 'keys']);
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
    const field = new Map<number, Shot>();
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    const state = await reach(1);
    const homes = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
      .filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
        const [x, y, width, height] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
    expect(homes).toHaveLength(12);
    const wait = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(wait), land = ticksOf(wait + settingNumber('level_up_choice_fly_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect([fly, fall, land]).toEqual([8, 9, 23]);
    const charges = structuredClone(state.charges);
    const gates: number[] = [];
    for (const no of [1, 2]) {
      const live = no === 1 ? state : await reach(2);
      const deal = no === 1 ? first : second, pick = no === 1 ? 1 : 0, code = 'Digit' + (pick + 1);
      const tick = live.clock.tick, before = gear(), prior = picks(), previous = field.get(no - 1);
      const due = firstHandLesson(live, c.ui());
      expect([before.length, prior.length, live.stats.cards, live.xp.handQueue.length]).toEqual([no, no - 1, no - 1, 0]);
      expect(due?.keys).toEqual(no === 1 ? pair : [CARD_TOOLS]);
      const audit = (stage: string, ids: number[], detail?: number) => {
        const p = shot(), at = no + ':' + stage, ui = c.ui(), m = ui.handMoment!;
        expect([live.clock.tick, live.stats.cards, live.charges, gear(), picks(), seen()])
          .toEqual([tick, no - 1, charges, before, prior, pair.slice(0, no - 1)]);
        check(at, p.lit && matches(p.slots, homes), 'two pinned HUD rows');
        check(at, p.sword.length === 1 && p.sword[0].clear && inside(p.sword[0].box, homes[0]), 'starter');
        if (previous) {
          check(at, matches(p.sword, previous.sword) && matches(p.blight, previous.blight)
            && matches(p.filled, previous.filled), 'occupied slots and empty destination');
        }
        check(at, matches(p.faces.map(f => f.name), ids.map(i => 'card ' + deal[i])), 'identity');
        check(at, p.faces.every(f => f.rim.length === 1 && !f.inner.length)
          && p.labels - p.detail.length === ids.length, 'one rim and no inner New');
        check(at, p.faces.every(f => f.pips === 5), 'rank places');
        check(at, p.gap.every(n => n > 0), 'separate frames');
        if (no === 2) {
          check(at, p.offers.every((a, i) => {
            const face = p.faces.find(f => f.name === 'card ' + deal[i]);
            return face ? !!a[0] && inside(a[0].box, face.box) : !a.length;
          }), 'art on its offer');
          if (detail === undefined) check(at, !p.detail.length, 'no stray New');
          else check(at, p.detail.length === 1 && p.detail[0].clear
            && !!p.detail[0].text?.includes(clean(nameOf(deal[detail]))), 'separate named detail rank');
        }
        if (m.name === 'rest') {
          check(at, p.lessons.length === 1 && p.clear && matches(p.tips, no === 1 ? [1, 0] : [0, 1]), 'owed instruction');
          check(at, p.title.length === 1 && p.faces.every(f => f.enabled && inside(f.hit, layout.safe))
            && p.tools.length === 4, 'rest heading and controls');
        }
        trace.push({ at, t: tick, g: live.run.gateTick, seen: seen(), focus: ui.handFocus, due: due?.keys,
          moment: m.name, light: m.stage.words?.light, share: m.parts.flight, page: p });
        return p;
      };
      for (let step = 0; step < span; step++) {
        if (step) frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step, steps: span });
        const ids = deal.flatMap((_, i) => step > ticksOf(settingNumber('level_up_cards_from_s')
          + i * settingNumber('level_up_card_gap_s')) ? [i] : []);
        audit('rise' + step, ids);
      }
      frame();
      const ids = [0, 1, 2];
      const rest = audit('rest', ids);
      expect([c.ui().handMoment?.name, c.ui().handFocus ?? null]).toEqual(['rest', null]);
      if (no === 2) {
        for (const [arrow, index] of [['ArrowRight', 1], ['ArrowLeft', 0]] as const) {
          key(arrow);
          key(arrow, 'keyup');
          frame();
          const p = audit(arrow, ids, index);
          expect(c.ui().handFocus).toEqual({ card: index });
          check(arrow, matches(p.faces, rest.faces) && matches(p.tools, rest.tools), 'stationary focus targets');
        }
      }
      key(code);
      frame();
      const held = audit('held', ids, pick);
      expect([c.ui().handMoment?.name, c.ui().handFocus]).toEqual(['rest', { card: 0 }]);
      check(code, matches(held.faces, rest.faces) && matches(held.tools, rest.tools), 'stationary held targets');
      const chosen = (p: Shot) => no === 1 ? p.blight : p.bell;
      const art = chosen(held), origin = art[0].box, target = homes[no];
      expect(art.length === 1 && art[0].clear && inside(origin, held.faces[pick].box)).toBe(true);
      const gate = live.run.gateTick;
      gates.push(gate);
      let last = Infinity, landing: Rect | undefined;
      key(code, 'keyup');
      for (let step = 0; step < choice; step++) {
        frame();
        const m = c.ui().handMoment!, label = 'choice' + step, at = no + ':' + label;
        expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: pick, step, steps: choice });
        expect([m.before?.map(k => k.item), live.run.gateTick]).toEqual([deal, gate]);
        const p = audit(label, step < fall ? ids : [pick]);
        if (step === 0) check(at, p.faces.every((f, i) => same(f.box, held.faces[i].box)), 'release geometry jump');
        if (!p.title.length) check(at, !p.head.length, 'orphan heading decoration');
        const source = Number(m.parts.cards[pick].light > 0), pictures = chosen(p);
        check(at, pictures.length === source + Number(step >= fly), 'one extra glyph during flight and landing');
        if (step < fly) continue;
        const cue = pictures[source];
        check(at, !!cue?.clear, 'opaque unclipped cue');
        if (!cue) continue;
        const d = distance(cue.box, target);
        if (step === fly) check(at, distance(cue.box, origin) < 1e-9
          && cue.box.width === origin.width && cue.box.height === origin.height, 'launch from held artwork');
        if (step < land) check(at, d < last, 'continuous approach');
        if (step === land - 1) check(at, d < target.width / 2, 'near destination');
        if (step === land) {
          landing = cue.box;
          check(at, inside(cue.box, target), 'settled inside slot');
        }
        last = d;
      }
      frame();
      const hud = shot(), seated = chosen(hud);
      field.set(no, hud);
      expect([c.screen().id, live.run.overlay, c.ui().handMoment, live.clock.tick, live.run.gateTick, live.stats.cards,
        live.charges, gear(), live.build.relics, picks(), seen().slice().sort()])
        .toEqual(['hud', null, null, tick + 1, gate + 1, no, charges, [...before, [deal[pick], 1]], [],
          [...prior, { type: 'pick', position: pick, tick: gate }], pair.slice(0, no).sort()]);
      expect([hud.slots, hud.filled[no], seated.length]).toEqual([homes, 1, 1]);
      expect(seated[0].clear && inside(seated[0].box, target)).toBe(true);
      check(no + ':hud', !!landing && same(landing, seated[0].box), 'exact first HUD inset');
      trace.push({ at: no + ':hud', t: live.clock.tick, g: live.run.gateTick, seen: seen(), page: hud });
    }
    console.log('PC13355', JSON.stringify({ gates, picks: picks(), gear: gear(), homes, trace, faults }));
    expect(faults).toEqual({});
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
