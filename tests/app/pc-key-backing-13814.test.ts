// A real backing must map the middle card back to itself. At first flight
// two other cards are still falling. Neither a late pointer nor a late
// keyboard event changes the origin of the already committed selection.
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

const pct = 125;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;
const gold = parsePaint(styles.focus_ring.gold)!;
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);

const width = 1280, height = 720, dpr = 1.5;
function observe(page: Composed, safe: Rect, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const visible = (i: { rect: Rect; clip?: Rect }) => inside(i.rect, safe) && (!i.clip || inside(i.rect, i.clip));
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id))
    .map(i => ({ box: i.rect, clear: visible(i), alpha: i.alpha,
      bright: i.art?.fit === 'contain' && !i.art.darken && !i.fade && !i.turn && !i.ends }));
  const lights = ink.filter(i => !i.piece && i.stroke?.color === gold.color && i.stroke.alpha > 0 && i.strokeW > 0
    && slots.some(s => matches(i.rect, s.rect)));
  const rings = lights.filter(visible).map(i => i.rect);
  const clearLights = lights.every(i => visible(i) && i.alpha === 1 && i.stroke?.alpha === gold.alpha);
  const filled = slots.map(s => ink.filter(i => i.piece?.part === 'pips' && i.piece.state === 'diamond filled'
    && inside(i.rect, s.rect)).length);
  const news = page.items.filter(i => i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0
    && clean(i.text) === clean(words('run.card.badge_new'))).length;
  return { slots: slots.map(s => s.rect), lit: slots.every(s => visible(s) && s.alpha === 1), art, rings, clearLights, filled, news };
}

for (const calm of [false, true]) for (const route of ['steady', 'mouse', 'touch', 'pointer-origin'] as const) {
  it('PC125 backing: ' + route + ' calm=' + calm, async () => {
    // 037:6,12,14. The accepted mouse lift owns a cue. A later key must
    // neither supply it nor change it. Keep the cancel in both runs.
    const control = route === 'pointer-origin' ? await ride(route, calm, false) : null;
    const actual = await ride(route, calm, true);
    if (control) expect(actual.frames).toEqual(control.frames);
    expect({ control: control?.faults ?? [], actual: actual.faults }).toEqual({ control: [], actual: [] });
  }, RIDES_REAL_LOOP_MS);
}

async function ride(route: 'steady' | 'mouse' | 'touch' | 'pointer-origin', calm: boolean, lateShift: boolean) {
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
    expect([canvas.width, canvas.height, fly, land, choice]).toEqual([1920, 1080, 8, 23, 24]);
    const pointerOrigin = route === 'pointer-origin';
    const faults: string[] = [];
    const labels = () => sink.rendered!.items.flatMap(i => i.kind === 'text' && i.alpha * i.color.alpha > 0
      && i.sizePx > 0 && clean(i.text) === clean(words('run.card.badge_new'))
      ? [{ box: i.rect, alpha: i.alpha * i.color.alpha, clear: inside(i.rect, layout.safe)
        && (!i.clip || inside(i.rect, i.clip)) }] : []);
    const frames: { no: number; step: number; picture: ReturnType<typeof observe>; labels: ReturnType<typeof labels> }[] = [];
    for (const [no, deal, pick] of [[1, first, 1], [2, second, 0]] as const) {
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
      const rect = canvas.getBoundingClientRect();
      const clientX = rect.left + cx(cards[pick]) * rect.width / canvas.width;
      const clientY = rect.top + cy(cards[pick]) * rect.height / canvas.height;
      const x = (clientX - rect.left) / rect.width * canvas.width;
      const y = (clientY - rect.top) / rect.height * canvas.height;
      const hit = () => sink.rendered!.controls.filter(k => !k.unseen && x >= k.hit.x && x < k.hit.x + k.hit.width
        && y >= k.hit.y && y < k.hit.y + k.hit.height).map(k => k.id);
      expect(hit()).toEqual(['card:' + pick]);
      if (pointerOrigin) {
        pointer('pointerdown', clientX, clientY);
        frame();
        pointer('pointercancel', clientX, clientY);
        frame();
        expect([c.ui().handMoment?.name, picks(), gear(), hit()]).toEqual(['rest', prior, start, ['card:' + pick]]);
        pointer('pointerdown', clientX, clientY);
      } else key(code);
      frame();
      const held = shot();
      expect([c.ui().handMoment?.name, held.art.length, held.art[0]?.clear]).toEqual(['rest', 1, true]);
      const origin = held.art[0].box, gate = state.run.gateTick;
      if (pointerOrigin) {
        expect(held.art[0].bright && held.art[0].alpha === 1 && inside(origin, cards[pick])).toBe(true);
        frames.push({ no, step: -1, picture: held, labels: labels() });
      }
      expect(hit()).toEqual(['card:' + pick]);
      if (pointerOrigin) pointer('pointerup', clientX, clientY);
      else key(code, 'keyup');
      let startLabels: ReturnType<typeof labels> = [];

      const trace = [], path: { step: number; box: Rect }[] = [];
      const check = (step: number, ok: boolean, why: string) => {
        if (!ok) faults.push('H' + no + ' C' + step + ' ' + why);
      };
      expect(fly).toBeLessThan(10);
      expect(land).toBeGreaterThan(17);
      for (let step = 0; step < choice; step++) {
        // Send events between submitted frames: C11 is already committed before down.
        let event = '';
        const contact = route === 'mouse' || route === 'touch';
        if (step === 12 && contact) {
          const x = 2 * layout.widthPx / width, y = 2 * layout.heightPx / height;
          expect(sink.rendered!.controls.filter(k => !k.unseen && x >= k.hit.x && x < k.hit.x + k.hit.width
            && y >= k.hit.y && y < k.hit.y + k.hit.height)).toEqual([]);
          pointer('pointerdown'); event = 'down';
        }
        if (step === 14 && contact) {
          pointer(route === 'touch' ? 'pointercancel' : 'pointerup');
          event = route === 'touch' ? 'cancel' : 'up';
        }
        if ((step === 17 && contact) || (step === 12 && pointerOrigin && lateShift)) { key('ShiftLeft'); key('ShiftLeft', 'keyup'); event = 're-key'; }
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', step, steps: choice, by: 'pick', chosen: pick });
        expect(m.before?.map(k => k.item)).toEqual(deal);
        const p = shot(), source = Number(m.parts.cards[pick].light > 0);
        expect([state.clock.tick, state.stats.cards, gear(), picks()]).toEqual([tick, no - 1, start, prior]);
        expect([p.lit, p.slots, p.filled]).toEqual([true, before.slots, before.filled]);
        const flying = !calm && step >= fly && step <= land;
        const prints = labels();
        if (step === 0) startLabels = prints;
        if (step === 8 || step === 9) {
          // C8 = 8/9 through the cubic fall. The calm fade is linear
          // and neither moves nor singles out the chosen card.
          const expected = startLabels.flatMap(label => {
            const i = cards.findIndex(b => cx(label.box) >= b.x && cx(label.box) < b.x + b.width);
            if (i < 0) return [];
            const falling = !calm && i !== pick;
            if (step === 9 && (calm || falling)) return [];
            const down = falling ? (8 / 9) ** 3 : 0;
            return [{ box: { ...label.box, y: label.box.y + down * cards[i].height / 4 },
              alpha: calm ? 1 / 9 : 1 - down }];
          });
          check(step, startLabels.every(k => k.alpha === 1) && cards.every(b => startLabels.some(k =>
            cx(k.box) >= b.x && cx(k.box) < b.x + b.width)), 'missing reference label');
          check(step, expected.length === prints.length && expected.every(k => prints.filter(p =>
            p.clear && matches(p.box, k.box) && Math.abs(p.alpha - k.alpha) < 1e-6).length === 1), 'label geometry or alpha');
          check(step, prints.length === (step === 8 ? 3 : calm ? 0 : 1), 'duplicate New');
        }
        trace.push({ step, event, labels: [0, 8, 9, 12, 17].includes(step) ? prints : undefined, device: c.ui().lesson?.device, source, share: m.parts.flight,
          slotLit: m.parts.slotLit, art: p.art, rings: p.rings, news: p.news });
        // At landing the simulation has retired the flight; the settled picture is still owed.
        expect([m.parts.slotLit, m.parts.flight !== null]).toEqual([calm, flying && step < land]);
        if (pointerOrigin) {
          frames.push({ no, step, picture: p, labels: prints });
          const opacity = calm ? Math.max(0, 1 - step / 9) : Math.min(1, (choice - step) / 12);
          check(step, source === Number(opacity > 0) && p.art.length === source + Number(flying), 'mouse art count');
          if (source) {
            const face = p.art[0];
            check(step, !!face?.clear && face.bright && matches(face.box, origin)
              && Math.abs(face.alpha - opacity) < 1e-6, 'mouse source');
          }
          check(step, p.clearLights && (calm ? p.rings.length === 1 && matches(p.rings[0], before.slots[no])
            : p.rings.length === 0), 'mouse destination light');
          check(step, prints.length === (step < 9 ? 3 : calm ? 0 : 1) && prints.every(l => l.clear), 'mouse New');
          if (flying) {
            const cue = p.art[source];
            check(step, !!cue?.clear && cue.bright && cue.alpha === 1, 'mouse flight');
            if (cue) path.push({ step, box: cue.box });
          }
        } else if (calm) {
          expect(p.art).toHaveLength(source);
          expect(p.art.every(a => a.clear && matches(a.box, origin))).toBe(true);
          check(step, p.rings.length === 1 && matches(p.rings[0], before.slots[no]), 'ring');
        } else {
          expect(p.rings).toHaveLength(0);
          if (source) expect(p.art[0]?.clear).toBe(true);
          if (!flying) expect(p.art).toHaveLength(source);
          else {
            const cue = p.art[source];
            check(step, p.art.length === source + 1 && !!cue?.clear && cue.alpha === 1, 'flight');
            if (cue) path.push({ step, box: cue.box });
          }
        }
      }
      frame();
      const hud = shot();
      expect([c.screen().id, state.run.overlay, state.stats.cards, gear(), state.build.relics, picks()])
        .toEqual(['hud', null, no, [...start, [id, 1]], [], [...prior, { type: 'pick', position: pick, tick: gate }]]);
      expect([hud.lit, hud.slots, hud.filled[no], hud.rings, hud.news, hud.art.length])
        .toEqual([true, before.slots, 1, [], 0, 1]);
      const end = hud.art[0].box;
      expect(hud.art[0].clear && hud.art[0].alpha === 1 && inside(end, hud.slots[no])).toBe(true);
      if (pointerOrigin) {
        frames.push({ no, step: choice, picture: hud, labels: labels() });
        check(choice, hud.art[0].bright && hud.clearLights, 'mouse award');
        check(choice, path.length === (calm ? 0 : land - fly + 1), 'mouse flight length');
      }
      let last = Infinity;
      for (const { step, box } of path) {
        if (pointerOrigin) {
          // Check every submitted edge against the held picture and the
          // actual seated award, including the retired flight at C23.
          const t = (step - fly) / (land - fly), mix = t * t * (3 - 2 * t);
          check(step, coords(origin).every((v, i) =>
            Math.abs(coords(box)[i] - (v + mix * (coords(end)[i] - v))) < 1e-6), 'mouse path');
        }
        const distance = Math.hypot(cx(box) - cx(end), cy(box) - cy(end));
        check(step, distance < last && (step !== fly || matches(box, origin))
          && (step !== land || matches(box, end)), 'approach');
        last = distance;
      }
      console.log('PC13814', JSON.stringify({ route, calm, lateShift, no, origin, cards, clientX, clientY, x, y, trace, hud,
        picks: picks(), gear: gear(), faults: faults.filter(f => f.startsWith('H' + no + ' ')) }));
    }
    // Finish both real grants even when a presentation frame was missed.
    return { frames, faults };
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
