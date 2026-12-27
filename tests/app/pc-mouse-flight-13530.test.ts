// PC150 Face keeps the keyboard lesson device, but neither mouse pick
// follows the keyboard departure. A grant alone misses a lost flight.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed, Item } from '../../src/ui/compose';
import { MOUSE_MODE } from '../../src/app/inputs/mouse';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { FIRST_CARD, CARD_TOOLS } from '../../src/ui/binders/teach_captions';
import { itemAddress } from '../../src/ui/item-art';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { loadedLayout } from '../../src/ui/layouts';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import { lineMeasure } from '../../src/ui/own-words';
import { hangOf, inkColumn, inkRow, stemRows, tailRow, wordInk } from '../../src/ui/strip-words';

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
const width = 960, height = 540;
const first = ['knight_lance', 'blight_curse', 'relic_trolls_heart'];
const second = ['thunder_bell', 'iron_bulwark', 'longbow'];
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const cx = (r: Rect) => r.x + r.width / 2;
const cy = (r: Rect) => r.y + r.height / 2;

type Label = Item & { kind: 'text' };
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const same = (a: Rect, b: Rect) => coords(a).every((v, i) => near(v, coords(b)[i]));
const touches = (a: Rect, b: Rect) => a.x < b.x + b.width && a.y < b.y + b.height
  && a.x + a.width > b.x && a.y + a.height > b.y;
const holds = (a: Rect, b: Rect) => cx(b) >= a.x && cx(b) < a.x + a.width
  && cy(b) >= a.y && cy(b) < a.y + a.height;

// The submitted word and its actual type size drive the letter envelopes.
// These are conservative face metrics, not claims about sampled canvas pixels.
// Keep the backing contact independent of the much narrower ink contact.
function letters(t: Label) {
  const text = clean(t.text), { sizePx: em, weight, rect } = t;
  const width = lineMeasure('small', weight, t.tracking), face = wordInk(text, em, weight);
  const stems = stemRows(em, weight);
  if (!width || !face || !stems || !text) throw Error('No face for ' + text);
  const span = width(text, em), fit = Math.min(1, rect.width / span);
  const base = inkRow(rect, face.caps, 0, fit) - (t.lift ?? 0);
  const start = inkColumn(rect, face, span - (t.tracking ?? 0) * em, fit);
  return [...text].flatMap((ch, i) => {
    if (!ch.trim()) return [];
    const side = wordInk(ch, em, weight);
    if (!side) throw Error('No bearings for ' + ch);
    const end = width(text.slice(0, i + 1), em);
    const x = start + (end - width(ch, em) + side.left) * fit;
    const right = start + (end - (t.tracking ?? 0) * em - side.right) * fit;
    const y = base - stems * fit;
    return [{ ch, box: { x, y, width: right - x, height: tailRow(base, (hangOf(ch, em, weight) ?? 0) * fit) + 1 - y } }];
  });
}

it('PC150 mouse: earned Blight and Bell fly from the held card under its labels to W2 and W3', async () => {
  const pct = 150;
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
  const pointer = (kind: 'move' | 'down' | 'up', x: number, y: number) => {
    const e = Object.assign(new Event('pointer' + kind, { cancelable: true }), {
      pointerType: 'mouse', pointerId: 1, isPrimary: true, clientX: x, clientY: y,
      movementX: 0, movementY: 0, button: kind === 'move' ? -1 : 0, buttons: kind === 'down' ? 1 : 0,
    });
    Object.defineProperty(e, 'timeStamp', { value: time + 0.1 });
    (kind === 'down' ? canvas : win).dispatchEvent(e);
    expect(c.halted()).toBe(false);
  };
  // The observer calls through; compare the submitted depths with their
  // original guest seats, even for a page composed before release.
  const composition = await import('../../src/ui/compose');
  const observed = vi.spyOn(composition, 'compose');
  try {
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    expect(c.store.setting(MOUSE_MODE)).toBe('face');
    // Title only. Neither hand uses a key to aim, press or release.
    key('Enter');
    key('Enter', 'keyup');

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
          c.ui().lesson?.device]).toEqual([no, 1, no === 1 ? first : second, no - 1, false, 1, pct, false, 'keys']);
        expect(hand.cards.every(k => k.isNew && k.rank === 1 && !k.held)).toBe(true);
        return state;
      }
      throw Error('Missing earned hand ' + no);
    };


    const flyFrom = settingNumber('level_up_choice_fly_from_s');
    const fly = ticksOf(flyFrom), land = ticksOf(flyFrom + settingNumber('level_up_choice_fly_s'));
    const fall = ticksOf(settingNumber('level_up_choice_fall_s'));
    expect([fly, fall, land]).toEqual([8, 9, 23]);
    const faults: string[] = [];
    const earned = ['greatsword'];
    for (const [no, ids, chosen] of [[1, first, 1], [2, second, 0]] as const) {
      const state = await reach(no), tick = state.clock.tick, id = ids[chosen];
      const saved = () => saves.account().first_ride.filter(k => pair.includes(k));
      const lessons = new Set<string>();
      const observe = () => {
        const { ink, lines } = views();
        for (const line of lines) {
          const key = pair.find(k => clean(words(k)) === clean(line.text));
          if (key && ink.some(k => k.piece?.part === 'plate.lesson' && inside(line.rect, k.rect))) lessons.add(key);
        }
      };
      const path = new Map<number, Rect>(), trace: unknown[] = [];
      const resting = new Map<string, Label>();
      const contacts = new Set<string>();
      const fresh = clean(words('run.card.badge_new'));
      const charges = structuredClone(state.charges);
      const gear = () => state.build.weapons.map(w => [w.item, w.rank]);
      const before = earned.map(item => [item, 1]);
      expect([gear(), state.build.relics, picks().length, state.xp.handQueue.length]).toEqual([before, [], no - 1, 0]);
      const number = String(chosen + 1);
      const views = () => {
        const { controls, items } = sink.rendered!;
        const cards = controls.filter(k => !k.unseen && k.id.startsWith('card:'));
        const ink = items.flatMap(k => k.kind !== 'text' && k.alpha > 0 ? [k] : []);
        const lines = items.flatMap(k => k.kind === 'text' && k.alpha * k.color.alpha > 0 && k.sizePx > 0 ? [k] : []);
        const pictures = ink.filter(k => k.art?.address === itemAddress(id));
        const slots = ink.filter(k => k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final');
        return { cards, ink, lines, pictures, slots, index: (item: Item) => items.indexOf(item) };
      };
      for (let i = 0; i < span; i++) {
        expect(c.ui().handMoment).toMatchObject({ name: 'entrance', step: i, steps: span });
        frame();
        observe();
      }
      expect(c.ui().handMoment?.name).toBe('rest');
      const card = () => views().cards.find(k => k.enabled && k.name === 'card ' + id)!;
      if (no === 1) {
        expect(game.focus()).not.toBeNull();
        expect(sink.rendered!.controls.some(k => k.enabled && !k.unseen && k.hit.x <= 2 && k.hit.y <= 2
          && k.hit.x + k.hit.width > 2 && k.hit.y + k.hit.height > 2)).toBe(false);
        pointer('down', 2, 2);
        pointer('up', 2, 2);
        frame();
        observe();
      }
      expect(game.focus()).toBeNull();
      expect(card().id).toBe('card:' + chosen);
      const x = cx(card().drawn), y = cy(card().drawn);
      pointer('move', x, y);
      frame();
      observe();
      const hit = card().hit;
      expect(x >= hit.x && x < hit.x + hit.width && y >= hit.y && y < hit.y + hit.height).toBe(true);
      const rack = loadedLayout('hud', 'hud_wave', 'computer', pct)!.elements
        .filter(e => /^(weapon|relic) slot [1-6]$/.test(e.name));
      expect(rack).toHaveLength(12);
      expect(rack[no].name).toBe('weapon slot ' + (no + 1));
      const homes = rack.map(e => {
        const [x, y, width, height] = e.box! as [number, number, number, number];
        return pinnedRect(layout, { x, y, width, height }, 'top_left');
      });
      const ready = views();
      expect(ready.pictures).toHaveLength(1);
      expect(ready.slots).toHaveLength(12);
      expect(ready.slots.map(k => k.rect)).toEqual(homes);
      const origin = ready.pictures[0].rect, slot = homes[no];
      const visible = (k: Item) => inside(k.rect, layout.safe) && (!k.clip || inside(k.rect, k.clip))
        && !k.fade && !k.ends && !k.turn;
      function audit(step: number) {
        const { cards, ink, lines, pictures, slots, index } = views();
        expect([c.store.setting(MOUSE_MODE), c.window().touch, c.window().deviceScale, c.options().reduceMotion,
          c.store.textSizePct(), c.ui().lesson?.device]).toEqual(['face', false, 1, false, 150, 'keys']);
        const check = (ok: boolean, why: string) => {
          if (!ok) faults.push('H' + no + ' step ' + step + ': ' + why);
        };
        // Control ids are enumerated anew after the two siblings vanish.
        // Resolve by the original deal and its pictures, not a new index.
        const active = step < fall ? ids : [id];
        expect(cards.map(k => k.name)).toEqual(active.map(item => 'card ' + item));
        const owner = cards.find(k => k.name === 'card ' + id)!;
        check(pictures.length === 1 + Number(step >= fly), 'flight count ' + pictures.length);
        const page = sink.rendered!;
        const base = observed.mock.results.find(r => r.type === 'return' && r.value.items.includes(pictures[0]));
        if (!base || base.type !== 'return') throw Error('Unobserved source');
        const raw = base.value;
        expect(page.controls).toEqual(raw.controls);
        expect(page.scrolls).toEqual(raw.scrolls);
        const cut = pictures[1] ? index(pictures[1]) : page.items.length;
        // A crossed plate may move together with its word. Keep every
        // other item's order and the full contents of each guest seat.
        expect(page.items).toHaveLength(raw.items.length);
        const last = raw.items.length - 1;
        if (pictures[1]) expect(raw.items[last]).toBe(pictures[1]);
        expect(page.depths).toEqual(raw.depths?.map(d => d.at < cut || d.at > last ? d
          : { ...d, at: d.at + 1, from: d.from + 1, to: d.to + 1 }));
        for (const [i, d] of (raw.depths ?? []).entries()) {
          const seat = page.depths![i];
          check(!(d.at < cut && cut < d.to), 'split depth');
          expect(page.items.slice(seat.at, seat.to)).toEqual(raw.items.slice(d.at, d.to));
        }
        const [source, cue] = pictures;
        const light = step < 0 ? 1 : c.ui().handMoment!.parts.cards[chosen].light;
        check(visible(source) && same(source.rect, origin) && inside(source.rect, owner.drawn)
          && near(source.alpha, light) && source.art!.darken === 0, 'stationary source');
        check(slots.length === ready.slots.length && slots.every((k, i) => visible(k)
          && k.alpha === 1 && same(k.rect, ready.slots[i].rect)), 'pinned rack');
        check(!ink.some(k => k.piece?.part === 'pips' && k.piece.state === 'diamond filled'
          && inside(k.rect, slot)), 'premature award');
        if (cue) {
          check(index(source) < index(cue) && visible(cue) && cue.alpha === 1
            && cue.art!.darken === 0 && cue.art!.fit === 'contain', 'separate bright flyer above source');
          path.set(step, cue.rect);
        }
        // The return's shortcuts sit astride the rim, not inside the picture.
        const onCard = (r: Rect, row: Rect) => touches(r, row) && cx(r) >= row.x && cx(r) < row.x + row.width;
        const allCaps = ink.filter(k => k.piece?.part === 'key.square' && cards.some(r => onCard(k.rect, r.drawn)));
        check(allCaps.length === active.length, 'card cap count');
        for (const card of cards) {
          const ordinal = ids.findIndex(item => card.name === 'card ' + item);
          const caps = allCaps.filter(k => onCard(k.rect, card.drawn));
          const digits = lines.filter(k => caps.some(cap => holds(cap.rect, k.rect)));
          check(caps.length === 1 && visible(caps[0]) && digits.length === 1 && visible(digits[0])
            && index(caps[0]) < index(digits[0]) && clean(digits[0].text) === String(ordinal + 1), 'shortcut ' + ordinal);
        }
        const cap = allCaps.find(k => onCard(k.rect, owner.drawn));
        if (!cap) {
          check(false, 'missing chosen shortcut');
          return;
        }
        // Match every rim label through its own backing. Do not count a tool
        // legend, a focus-strip word, the HUD or a numeral on another card.
        const marks = ink.filter(k => k === cap || ((k.piece?.part === 'pill.dark.plain' || k.piece?.part === 'ribbon.card')
          && cx(k.rect) >= owner.drawn.x && cx(k.rect) < owner.drawn.x + owner.drawn.width
          && k.rect.y < origin.y && k.rect.y + k.rect.height > owner.drawn.y - k.rect.height));
        const pairs = marks.flatMap(plate => lines.filter(t => holds(plate.rect, t.rect)).map(text => ({ plate, text })));
        check(pairs.filter(k => k.plate === cap && clean(k.text.text) === number).length === 1
          && pairs.filter(k => clean(k.text.text) === fresh).length === 1, 'chosen digit and rim New');
        // A flying item put underneath a complete opaque card or its well
        // is not a fix. Check actual intersections, not a list of bad steps.
        const obstructions = cue ? ink.filter(k => index(k) > index(cue) && !marks.includes(k)
          && touches(k.rect, cue.rect) && (k.art || k.piece || k.fill?.alpha)) : [];
        check(!obstructions.length, 'later picture over flight');
        const moved = new Set<Item>();
        const hits: unknown[] = [];
        for (const { plate, text } of pairs) {
          const label = clean(text.text);
          const required = plate === cap || label === fresh;
          if (required) {
            if (step === -2) resting.set(label, text);
            const held = resting.get(label);
            check(!!held && visible(plate) && visible(text) && same(text.rect, held.rect) && text.sizePx === held.sizePx
              && text.weight === held.weight && text.color.color === held.color.color && text.color.alpha === held.color.alpha
              && near(plate.alpha, light) && near(text.alpha, light) && index(plate) < index(text), 'intact ' + label);
          }
          check(index(text) === index(plate) + 1, 'detached backing ' + label);
          check(!ink.some(k => k !== cue && index(k) > index(text) && touches(k.rect, text.rect)
            && (k.art || k.piece || k.fill?.alpha)), 'covered ' + label);
          if (!cue) continue;
          const backing = touches(plate.rect, cue.rect), room = touches(text.rect, cue.rect);
          const measured = letters(text);
          const glyphs = measured.filter(g => touches(g.box, cue.rect)).map(g => g.ch).join('');
          if (!backing && !room && !glyphs) continue;
          if (glyphs) contacts.add(label);
          if (no === 2 && label === fresh) {
            moved.add(plate);
            moved.add(text);
          }
          check(index(cue) < index(plate) && index(plate) < index(text), 'flyer over ' + label + ' (ink bounds: ' + glyphs + ')');
          hits.push({ label, backing, room, glyphs, measured, order: [index(source), index(cue), index(plate), index(text)],
            plate: plate.rect, text: text.rect, alpha: [source.alpha, cue.alpha, plate.alpha, text.alpha * text.color.alpha] });
        }
        if (cue) moved.add(cue);
        for (const item of moved) expect(raw.items.includes(item)).toBe(true);
        if (no === 1 && step === -1) {
          // Only the painter sees the held rim. The flight source must stay unpressed.
          const rims = raw.items.flatMap(k => k.kind === 'rect' && k.alpha > 0
            && k.piece?.part.startsWith('card.frame.') && same(k.rect, owner.drawn) ? [k] : []);
          expect(rims).toHaveLength(1);
          const rim = rims[0];
          expect(rim.piece!.state).toBeUndefined();
          expect(page.items.filter(k => k.kind !== 'text' && k.piece?.state === 'pressed')).toHaveLength(1);
          const held = { ...rim, piece: { ...rim.piece, state: 'pressed' } };
          expect(page.items).toStrictEqual(raw.items.map(k => k === rim ? held : k));
        } else {
          expect(page.items.filter(k => !moved.has(k))).toEqual(raw.items.filter(k => !moved.has(k)));
        }
        trace.push({ step, depths: page.depths, cap: cap.rect, light, cue: cue?.rect, hits, owner: owner.name, source: source.rect,
          order: [index(source), cue ? index(cue) : null], marks: pairs.map(({ plate, text }) =>
            [clean(text.text), index(plate), index(text), plate.rect, text.rect]),
          obstructions: obstructions.map(k => [index(k), k.piece?.part ?? k.art?.address, k.rect, k.alpha]) });
      }
      audit(-2);
      pointer('down', x, y);
      frame();
      expect(c.ui().handMoment?.name).toBe('rest');
      audit(-1);
      const gate = state.run.gateTick, prior = picks();
      observe();
      expect([gate, tick]).toEqual(no === 1 ? [579, 555] : [1378, 1331]);
      expect(saved()).toEqual(pair.slice(0, no - 1));
      pointer('up', x, y);
      for (let step = 0; step < choice; step++) {
        frame();
        expect(c.ui().handMoment).toMatchObject({ name: 'choice', by: 'pick', chosen, step, steps: choice });
        expect([state.clock.tick, state.run.gateTick, state.stats.cards, picks()]).toEqual([tick, gate, no - 1, prior]);
        expect([c.ui().handMoment?.before?.map(k => k.item), gear(), state.build.relics, state.charges, seen()])
          .toEqual([ids, before, [], charges, pair.slice(0, no - 1)]);
        expect(saved()).toEqual(pair.slice(0, no - 1));
        expect(c.ui().handMoment?.parts.flight).toBe(step >= fly && step < land ? (step - fly) / (land - fly) : null);
        observe();
        audit(step);
      }
      frame();
      earned.push(id);
      expect([...lessons]).toEqual([pair[no - 1]]);
      const marked = [...pair.slice(0, no - 1), ...lessons].sort();
      expect(saved().sort()).toEqual(marked);
      expect([c.screen().id, state.run.overlay, state.clock.tick, state.stats.cards, picks(), state.build.weapons.map(w => w.item),
        seen().slice().sort()]).toEqual(['hud', null, tick + 1, no, [...prior, { type: 'pick', position: chosen, tick: gate }],
        earned, marked]);
      expect([c.ui().handMoment, state.run.gateTick, gear(), state.build.relics, state.charges])
        .toEqual([null, gate + 1, earned.map(item => [item, 1]), [], charges]);
      const hud = views();
      expect(hud.pictures).toHaveLength(1);
      expect(hud.slots.map(k => k.rect)).toEqual(homes);
      for (const [i, item] of earned.entries()) {
        expect(hud.ink.filter(k => k.art?.address === itemAddress(item) && k.alpha === 1
          && visible(k) && inside(k.rect, homes[i]))).toHaveLength(1);
        expect(hud.ink.filter(k => k.piece?.part === 'pips' && k.piece.state === 'diamond filled'
          && inside(k.rect, homes[i]))).toHaveLength(1);
      }
      const end = hud.pictures[0];
      expect(coords(end.rect)).toEqual([no === 1 ? 52 : 91, 66, 30, 30]);
      expect(visible(end) && end.alpha === 1 && inside(end.rect, slot) && end.rect.width < slot.width).toBe(true);
      for (let step = fly; step <= land; step++) {
        const t = (step - fly) / (land - fly), share = t * t * (3 - 2 * t);
        if (!path.has(step)) continue; // Already counted above; still inspect the next hand.
        expect(coords(path.get(step)!).every((v, i) => near(v, coords(origin)[i]
          + share * (coords(end.rect)[i] - coords(origin)[i])))).toBe(true);
      }
      console.log('PC13530', JSON.stringify({ marked, no, id, pct, tick, gate, origin, slot, trace, endpoint: end.rect,
        contacts: [...contacts], gear: gear(), picks: picks(), faults }));
      // The held return's digit is at the far end of its rim; New,
      // not the shortcut on the unfitted fallback, lies on Bell's arc.
      if (no === 2 && !contacts.has(fresh)) faults.push('H' + no + ': missing ink contact');
    }
    expect(faults).toEqual([]);
  } finally {
    observed.mockRestore();
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
});
