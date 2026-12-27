// 037:4,12. Use the same renderer boundary as pc-mixed-13829, but
// measure against the submitted REST, never a possibly changed C0.
// A late device can neither reopen details nor stretch a falling card.
import { bodyLines, partnerLine, type Line } from '../../src/ui/card-lines';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import '../ui/fit/limit-loop';
import styles from '../../src/data/ui/styles.json';
import { parsePaint } from '../../src/ui/compose';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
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

const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/gu, ' ').trim();

const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const gold = parsePaint(styles.focus_ring.gold)!;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);

function observe(page: Composed, safe: Rect, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha }));
  const rings = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && visible(i) && slots.some(s => matches(i.rect, s.rect))).map(i => i.rect);
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const news = page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words('run.card.badge_new'))).length;
  return { slots: slots.map(s => s.rect), lit: slots.every(s => visible(s) && s.alpha === 1), art, rings, filled, news };
}

const say = (l: Line) => clean(words(l.key, l.vars));
const visibleWords = () => sink.rendered!.items.flatMap(i =>
  i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
    ? [{ word: clean(i.text), box: i.rect, alpha: i.alpha * i.color.alpha, clip: i.clip }] : []);

type Route = 'mouse' | 'touch' | 'pointer';
type Edge = 'inside' | 'outside';
for (const calm of [false, true]) for (const target of [1, 2]) {
  for (const route of ['mouse', 'touch', 'pointer'] as const) {
    it('PC125 compact departure H' + target + ' ' + route + ' calm=' + calm,
      () => ride(route, target, calm), RIDES_REAL_LOOP_MS);
  }
  for (const dpr of [1.5, 2]) for (const edge of ['inside', 'outside'] as const) {
    it('PC125 first mouse H' + target + ' bottom ' + edge + ' DPR' + dpr + ' calm=' + calm,
      () => ride('pointer', target, calm, dpr, edge), RIDES_REAL_LOOP_MS);
  }
}

async function ride(route: Route, target: number, calm: boolean, dpr = 1.5, edge?: Edge) {
  const width = 1920 / dpr, height = 1080 / dpr, pct = 125;
  expect(COMMITTED_FAULTS).toEqual([]);
  vi.stubGlobal('navigator', { userAgent: '' });
  const { createAppGame } = await import('../../src/app/game');
  const win = Object.assign(new EventTarget(), { innerWidth: width, innerHeight: height, devicePixelRatio: dpr,
    matchMedia: (q: string) => Object.assign(new EventTarget(), { matches: q === '(pointer: fine)' }) });
  const doc = Object.assign(new EventTarget(), { hidden: false, visibilityState: 'visible',
    documentElement: new EventTarget(), body: { appendChild() {} }, createElement: () => ({ style: {}, remove() {} }) });
  const canvas = Object.assign(new EventTarget(), { width: width * dpr, height: height * dpr, style: {}, clientWidth: width,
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
    win.dispatchEvent(Object.assign(new Event(type, { cancelable: true }), { code, repeat, shiftKey: code === 'ShiftLeft' && type === 'keydown' }));
  function pointer(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', clientX = 2, clientY = 2) {
    const move = type === 'pointermove', down = type === 'pointerdown';
    const finger = !move && route === 'touch';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: finger ? 2 : 1, pointerType: finger ? 'touch' : 'mouse',
      isPrimary: true, button: move ? -1 : 0, buttons: down ? 1 : 0,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + 0.1 });
    (down ? canvas : win).dispatchEvent(event);
  }
  try {
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    key('Enter');
    key('Enter', 'keyup');
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: width * dpr, heightPx: height * dpr });
    const choice = ticksOf(settingNumber('level_up_choice_s'));
    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    const picks = () => c.replay()!.inputs.filter(i => i.type === 'pick');
    const gear = () => c.state()!.build.weapons.map(w => [w.item, w.rank]);
    expect([canvas.width, canvas.height, fly, land, choice]).toEqual([width * dpr, height * dpr, 8, 23, 24]);
    const faults = new Set<string>();
    const fresh = clean(words('run.card.badge_new'));
    for (const [no, deal] of [[1, first], [2, second]] as const) {
      const probe = no === target ? edge : undefined;
      const pick = probe ? 0 : 1;
      const pointerOrigin = no === target && route === 'pointer';
      const id = deal[pick], code = 'Digit' + (pick + 1);
      const shot = () => observe(sink.rendered!, layout.safe, id);
      const reach = async () => {
        for (let n = 0; n < handLimit(); n++) {
          if (c.asking() || game.world().entering) await game.draw();
          const page = sink.rendered, combat = c.screen().id === 'hud';
          frame();
          const state = c.state(), hand = state?.run.overlay;
          if (!state || hand?.kind !== 'hand') continue;
          if (!combat || !page) throw Error('Missing pre-deal HUD');
          expect([hand.handNo, hand.op, state.stats.cards, c.window().touch, c.window().deviceScale,
            c.store.textSizePct(), c.options().reduceMotion, c.ui().lesson?.device])
            .toEqual([no, 1, no - 1, false, dpr, pct, calm, 'keys']);
          return { state, hand, before: observe(page, layout.safe, id) };
        }
        throw Error('Missing earned hand ' + no);
      };
      const { state, hand, before } = await reach();
      expect(hand.cards.map(k => k.item)).toEqual(deal);
      expect([before.lit, before.slots.length, before.art.length, before.filled[no]]).toEqual([true, 12, 0, 0]);
      const prior = picks(), start = gear(), tick = state.clock.tick;
      expect([prior.length, start.length]).toEqual([no - 1, no]);
      for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      const cards = deal.map((_, i) => sink.rendered!.controls.find(k => k.id === 'card:' + i && k.enabled && !k.unseen)!.drawn);
      const labels = visibleWords().filter(t => t.word === fresh);
      const offers = hand.cards.map((card, i) => {
        const [effect, ...rest] = bodyLines(card.kind, card.item!, card.rank, state.meta.level.land);
        const parent = cards[i];
        const rims = labels.filter(t => cx(t.box) >= parent.x && cx(t.box) < parent.x + parent.width
          && Math.abs(cy(t.box) - parent.y) < 1e-6);
        expect(rims).toHaveLength(1);
        return { rim: rims[0].box, base: say(effect), extra: [...rest, partnerLine(card.kind, card.item!)!].map(say) };
      });
      const rect = canvas.getBoundingClientRect();
      const box = cards[pick];
      const clientX = probe ? Math.round(cx(box) / dpr) : rect.left + cx(box) * rect.width / canvas.width;
      const clientY = probe ? Math.round((box.y + box.height) / dpr) + (probe === 'inside' ? -1 : 1)
        : rect.top + cy(box) * rect.height / canvas.height;
      if (probe === 'outside' && no === 2 && dpr === 2) expect([clientX, clientY]).toEqual([183, 329]);
      const x = (clientX - rect.left) / rect.width * canvas.width;
      const y = (clientY - rect.top) / rect.height * canvas.height;
      const hit = () => sink.rendered!.controls.filter(k => !k.unseen && x >= k.hit.x && x < k.hit.x + k.hit.width
        && y >= k.hit.y && y < k.hit.y + k.hit.height).map(k => k.id);
      const owner = probe === 'outside' ? [] : ['card:' + pick];
      expect(hit()).toEqual(owner);
      const balance = structuredClone(state.charges);
      const bounds = () => sink.rendered!.controls.filter(k => !k.unseen && k.id.startsWith('card:'))
        .map(k => [k.id, k.drawn, k.hit]);
      const expected = cards.map((r, i) => ['card:' + i, r, r]);
      if (probe) expect(bounds()).toEqual(expected);
      if (pointerOrigin) {
        pointer('pointerdown', clientX, clientY);
      } else key(code);
      frame();
      const held = shot();
      expect([c.ui().handMoment?.name, held.art.length, held.art[0]?.clear]).toEqual(['rest', 1, true]);
      const charges = structuredClone(state.charges);
      const origin = held.art[0].box, gate = state.run.gateTick;
      if (probe) {
        expect.soft(bounds(), 'held geometry').toEqual(expected);
        expect.soft(hit(), 'held owner').toEqual(owner);
        expect([gear(), picks(), state.charges]).toEqual([start, prior, balance]);
      } else expect(hit()).toEqual(owner);
      if (pointerOrigin) pointer('pointerup', clientX, clientY);
      else key(code, 'keyup');
      if (probe === 'outside') {
        for (let i = 0; i <= choice; i++) frame();
        expect.soft([gear(), picks(), state.charges, state.stats.cards], 'outside award')
          .toEqual([start, prior, balance, no - 1]);
        expect.soft(c.ui().handMoment?.name).toBe('rest');
        expect.soft(bounds(), 'released geometry').toEqual(expected);
        break;
      }
      const check = (step: number, ok: boolean, why: string) => {
        if (!ok) faults.add('H' + no + ' C' + step + ' ' + why);
      };
      let landing: Rect | undefined;
      for (let step = 0; step < choice; step++) {
        if (no === target && !probe) {
          if (step === 12 && !pointerOrigin) pointer('pointerdown');
          if (step === 13 && !pointerOrigin) pointer(route === 'touch' ? 'pointercancel' : 'pointerup');
          if (step === (pointerOrigin ? 12 : 17)) { key('ShiftLeft'); key('ShiftLeft', 'keyup'); }
        }
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step, steps: choice, by: 'pick', chosen: pick });
        expect(m.before?.map(k => k.item)).toEqual(deal);
        const p = shot(), source = Number(m.parts.cards[pick].light > 0);
        expect([state.clock.tick, state.stats.cards, gear(), picks()]).toEqual([tick, no - 1, start, prior]);
        expect([p.lit, p.slots, p.filled]).toEqual([true, before.slots, before.filled]);
        const flying = !calm && step >= fly && step <= land;
        const ink = visibleWords();
        const badges = ink.filter(t => t.word === fresh);
        check(step, !c.ui().handFocus && !c.ui().handDetail && !offers.some(o =>
          ink.some(t => o.extra.includes(t.word))), 'disclosure');
        let count = 0;
        // Cubic fall on the two departing rows; calm is a linear fade
        // without motion. Check the contents, not only the number of tags.
        for (const [i, offer] of offers.entries()) {
          const down = !calm && i !== pick ? (step / 9) ** 3 : 0;
          const light = calm ? 1 - step / 9 : i === pick ? m.parts.cards[i].light : 1 - down;
          if (light <= 0) continue;
          count++;
          const row = cards[i];
          const expected = { ...offer.rim, y: offer.rim.y + down * row.height / 4 };
          check(step, badges.filter(t => matches(t.box, expected) && inside(t.box, layout.safe)
            && (!t.clip || inside(t.box, t.clip)) && Math.abs(t.alpha - light) < 1e-6).length === 1, 'rim ' + i);
          check(step, ink.filter(t => t.word === offer.base && cx(t.box) >= row.x && cx(t.box) < row.x + row.width)
            .length === 1, 'effect ' + i);
        }
        check(step, badges.length === count, 'rank copies');
        check(step, p.art.length === source + Number(flying), 'art count');
        if (pointerOrigin && source) check(step, !!p.art[0]?.clear && matches(p.art[0].box, origin), 'mouse source');
        if (flying) {
          const copy = p.art[source];
          check(step, !!copy?.clear && copy.alpha === 1 && (step !== fly || matches(copy.box, origin)), 'flight');
          if (step === land) landing = copy?.box;
        }
        check(step, calm ? p.rings.length === 1 && matches(p.rings[0], before.slots[no])
          : p.rings.length === 0, 'slot');
      }
      frame();
      const hud = shot();
      expect([c.screen().id, state.run.overlay, state.stats.cards, gear(), state.build.relics, picks()])
        .toEqual(['hud', null, no, [...start, [id, 1]], [], [...prior, { type: 'pick', position: pick, tick: gate }]]);
      expect([hud.lit, hud.slots, hud.filled[no], hud.rings, hud.news, hud.art.length])
        .toEqual([true, before.slots, 1, [], 0, 1]);
      const end = hud.art[0].box;
      expect(hud.art[0].clear && hud.art[0].alpha === 1 && inside(end, hud.slots[no])).toBe(true);
      if (!calm) check(land, !!landing && matches(landing, end), 'handoff');
      expect(state.charges).toEqual(charges);
      if (no === target) break;
    }
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
