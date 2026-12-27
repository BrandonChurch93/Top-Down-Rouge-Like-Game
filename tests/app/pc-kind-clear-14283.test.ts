// 037:4,6,12. A bright, correctly sized traveler can still go behind
// an opaque kind. Follow every printed plaque, even off the top rim.
import '../ui/fit/limit-loop';
import { expect, it, vi } from 'vitest';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Composed } from '../../src/ui/compose';
import { words } from '../../src/ui/words';
import { COMMITTED_FAULTS } from '../../src/ui/kit-register';
import { handLimit } from './helpers';
import { itemAddress } from '../../src/ui/item-art';
import { settingNumber } from '../../src/data/index';
import { ticksOf } from '../../src/sim/contract/index';
import pack from '../../public/assets/items/pack.json';
import type { Rect } from '../../src/ui/window-rule';
import { widths } from '../../src/ui/own-words';
import { PAD } from '../../src/app/inputs/gamepad';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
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
const coords = (r: Rect) => [r.x, r.y, r.width, r.height];
const matches = (a: Rect, b: Rect) => coords(a).every((v, i) => Math.abs(v - coords(b)[i]) < 1e-6);
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const gap = (a: Rect, b: Rect) => Math.max(a.x - right(b), b.x - right(a), a.y - foot(b), b.y - foot(a));
const badge = (key: string) => clean(words('run.card.badge_' + key));
const kind = [badge('weapon'), badge('relic')], fresh = badge('new'), mutation = badge('mutation');
const evo = clean(words('run.card.partner_evo'));

function view(page: Composed, id: string) {
  const ink = page.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 ? [i] : []);
  const slots = ink.filter(i => i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final');
  const art = ink.filter(i => i.art?.address === itemAddress(id));
  const owner = page.controls.find(k => !k.unseen && k.name === 'card ' + id)?.drawn;
  const labels = page.items.flatMap((i, n) => i.kind === 'text' && i.alpha * i.color.alpha > 0
    ? [{ name: clean(i.text), item: i, n }] : []);
  // Find by word first. A missing backing or a detached caption must
  // fail independently of the flight, not vanish from the detector.
  const marks = labels.filter(t => kind.includes(t.name) || t.name === mutation || t.name === fresh)
    .flatMap(({ name, item, n }) => {
      const p = page.items[n - 1];
      if (!p || p.kind === 'text' || !(p.alpha > 0) || !p.piece) return [];
      return [{ name, plate: p.rect, part: p.piece.part, word: item.rect, size: item.sizePx,
        clear: [p, item].every(k => !k.clip || inside(k.rect, k.clip)) && (item.fit ?? 1) === 1,
        alpha: item.alpha, backing: p.alpha }];
    });
  return { ink, slots, art, owner, labels, marks };
}

type Shot = ReturnType<typeof view>;
function checkFaces(page: Composed, shot: Shot, no: number,
  shares: readonly { light: number; rise: number; fall: number }[], check: (ok: boolean, why: string) => void) {
  // A rising card starts transparent even on the first lit tick. Fading
  // siblings give up their control ordinals, not their physical columns.
  const lit = shares.map(k => k.light > 0 && k.rise > 0 && k.fall < 1);
  const ids = no === 1 ? first : second;
  const { ink, labels, marks } = shot;
  const wells = ink.filter(i => i.piece?.part === 'well.art');
  const controls = page.controls.filter(c => c.id.startsWith('card:'));
  const frames = ink.filter(k => k.piece?.part.startsWith('card.frame.'));
  check(lit.length === ids.length && controls.length === lit.filter(Boolean).length
    && frames.length === controls.length, 'exact face count');
  check(wells.length === lit.filter(Boolean).length, 'lit wells');
  check(labels.filter(i => kind.includes(i.name)).length === wells.length, 'visible kinds');
  let count = 0;
  for (const [i, on] of lit.entries()) {
    const x = 78 + i * 594.5;
    const here = (r: Rect) => r.x >= x && right(r) <= x + 574.5;
    const well = wells.find(t => here(t.rect));
    const control = controls.find(c => c.name === 'card ' + ids[i]);
    if (!on) {
      check(!well && !control && !marks.some(t => here(t.plate)), 'unlit face ' + i);
      continue;
    }
    const ordinal = lit.slice(0, i).filter(Boolean).length;
    const { rise, fall } = shares[i];
    const top = (no === 1 ? 372 : 324.5) + (500.5 * (1 - rise) ** 3 + 330.5 * fall ** 3) / 4;
    const out = control ? x - control.drawn.x : 0;
    check(!!well && matches(well.rect, { x: x + 17.5, y: top + 61, width: 108.5, height: 104 })
      && !!control && !control.unseen && control.id === 'card:' + ordinal && matches(control.hit, control.drawn)
      && out >= 0 && matches(control.drawn, { x: x - out, y: top - out, width: 574.5 + 2 * out, height: 330.5 + 2 * out })
      && frames.some(k => matches(k.rect, control.drawn)), 'face and target ' + i);
    if (!well) continue;
    // Reference the fixed well, never the pulsing outside border.
    const y = well.rect.y - 61, relic = no === 1 && i === 2;
    const crowded = no === 1 ? i !== 2 : i !== 1;
    const expected = [kind[Number(relic)], fresh, ...(crowded ? [mutation] : [])];
    count += expected.length;
    const row = marks.filter(t => here(t.plate));
    check(row.length === expected.length && expected.every((name, j) => row[j]?.name === name), 'mark order ' + i);
    if (row.length !== expected.length) continue;
    for (const [j, m] of row.entries()) {
      check(m.clear && m.alpha === well.alpha && m.backing === well.alpha && m.size === 32.5
        && inside(m.word, m.plate) && m.plate.height === 45 && m.plate.width === [relic ? 98 : 147, 125, 240][j]
        && m.part === (j ? 'ribbon.card' : 'pill.dark.plain'), 'backing and type ' + i);
      if (j) check(Math.abs(m.plate.y + 22.5 - y) < 1e-6
        && gap(row[j - 1].plate, m.plate) >= 5.5 - 1e-6, 'rim ' + i);
    }
    const p = row[0].plate;
    const e = labels.find(t => t.name === evo && here(t.item.rect));
    const partner = e && page.items[e.n - 1];
    const title = labels.find(t => here(t.item.rect) && t.item.sizePx === 49.5);
    const pips = ink.filter(t => t.piece?.part === 'pips' && here(t.rect) && t.rect.y > well.rect.y);
    check(!!e && !!partner && partner.kind !== 'text' && !!partner.art && right(partner.rect) === e.item.rect.x
      && !!title && pips.length > 0 && [well.rect, partner.rect, e.item.rect, title.item.rect, ...pips.map(k => k.rect)]
        .every(r => gap(p, r) >= 5.5 - 1e-6), 'kind gutters ' + i);
    // Every face, including the two without Mutation, uses the same
    // content anchor. Neither a pulsing border nor a departing sibling
    // may move the kind back onto the rim or under the name.
    const at = (dx: number, dy: number, width: number, height: number) => ({ x: x + dx, y: y + dy, width, height });
    const w = relic ? 98 : 147;
    check(matches(p, at(347 - w / 2, 28.5, w, 45)) && row.every(m => matches(m.word, m.plate))
      && row.slice(1).every(m => p.y - foot(m.plate) >= 6 - 1e-6)
      && row[1].plate.x === x + (crowded ? 178.25 : relic ? 276.5 : 301)
      && (!crowded || row[2].plate.x === x + 308.75), 'fixed band ' + i);
    const rule = ink.find(t => matches(t.rect, at(17.5, 216.5, 539.5, 1)));
    // The bound box starts at 230.5. At submit, strip-words centers
    // two lines by ink: 35.75 / 2 - 26 + 23 / 2 = 3.375 lower.
    const effect = labels.find(t => (t.item.told?.length ?? 1) === (relic ? 1 : 2)
      && matches(t.item.rect, at(17.5, relic ? 230.5 : 233.875, 539.5, 76)));
    check(!!rule && !!effect && effect.item.sizePx === 32.5, 'rule and effect ' + i);
    check(pips.length === 5 && pips.sort((a, b) => a.rect.x - b.rect.x).every((k, j) =>
      matches(k.rect, at(252 + 40 * j, 179, 30, 30)) && !!k.piece?.state?.includes(j ? 'empty' : 'filled')),
    'rank strip ' + i);
    if (!title || !e || !partner || partner.kind === 'text' || !rule || !effect) continue;
    check(matches(title.item.rect, at(137, 123.5, 420, 49.5)) && matches(partner.rect, at(280.5, 79.5, 38, 38))
      && matches(e.item.rect, at(318.5, 79.5, 95, 38)) && e.item.sizePx === 32.5
      && p.y + p.height / 2 < well.rect.y && well.rect.y + well.rect.height / 2 < title.item.rect.y
      && [title, e, effect].every(t => (t.item.fit ?? 1) === 1 && t.item.alpha === well.alpha
        && (!t.item.clip || inside(t.item.rect, t.item.clip))), 'kind, icons, name order ' + i);
    // The partner and EVO are one joined unit; the main icon occupies
    // its own column. Check all pairs, not just neighbouring rows.
    const boxes = [...row.map(m => m.plate), well.rect, at(280.5, 79.5, 133, 38),
      title.item.rect, ...pips.map(k => k.rect), rule.rect, effect.item.rect];
    check(boxes.every((a, j) => boxes.slice(j + 1).every(b => gap(a, b) >= 5.5 - 1e-6)), 'face gutters ' + i);
  }
  check(marks.length === count, 'plaque count');
}

for (const [route, calm] of [['mouse', false], ['keys', false], ['pad', false], ['pad', true]] as const)
  it('dense PC125 keeps every kind and ribbon clear: ' + route + (calm ? ' reduced' : ''),
    () => ride(route, calm), RIDES_LOOP_MS);

async function ride(route: 'pad' | 'mouse' | 'keys', calm: boolean) {
  const dpr = 2, width = 960, height = 540;
  await widths();
  expect(COMMITTED_FAULTS).toEqual([]);
  let button = -1, polls = 0;
  vi.stubGlobal('navigator', route !== 'pad' ? { userAgent: '' } : { userAgent: '', getGamepads: () => {
    polls++;
    return [{ connected: true, id: 'Xbox Wireless Controller', mapping: 'standard', index: 0,
      axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) =>
        ({ pressed: i === button, touched: i === button, value: Number(i === button) })) }];
  } });
  const { createAppGame } = await import('../../src/app/game');
  const { wholeOf } = await import('../../src/ui/art-fill');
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
  function pointer(type: 'pointerdown' | 'pointermove' | 'pointerup' | 'pointercancel', clientX = 2, clientY = 2) {
    const move = type === 'pointermove', down = type === 'pointerdown';
    const event = Object.assign(new Event(type, { cancelable: true }), {
      clientX, clientY, pointerId: 1, pointerType: 'mouse',
      isPrimary: true, button: move ? -1 : 0, buttons: down ? 1 : 0,
      shiftKey: false, altKey: false, ctrlKey: false, metaKey: false,
    });
    Object.defineProperty(event, 'timeStamp', { value: time + 0.1 });
    (down ? canvas : win).dispatchEvent(event);
  }
  const names = ['greatsword'];
  try {
    const faults = new Set<string>();
    if (calm) c.setReduceMotion('on');
    game.setTextSize(pct);
    await saves.retry();
    await game.draw();
    frame();
    const layout = c.layout();
    expect(layout).toMatchObject({ family: 'computer', widthPx: 1920, heightPx: 1080 });
    if (route !== 'pad') { key('Enter'); key('Enter', 'keyup'); }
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
      const shot = () => {
        const page = sink.rendered!, p = view(page, id), moment = c.ui().handMoment;
        if (moment) checkFaces(page, p, no, moment.parts.cards, (ok, why) => {
          if (!ok) faults.add(no + ' ' + moment.name + ' ' + why);
        });
        return p;
      };
      shot();
      for (let n = 0; n <= span; n++) { frame(); shot(); }
      const ready = shot(), box = ready.owner!, code = 'Digit' + (chosen + 1);
      const mouse = route === 'mouse' && no === 2;
      const x = Math.round((box.x + box.width / 2) / dpr), y = Math.round((box.y + box.height) / dpr) - 1;
      if (mouse) expect([x, y]).toEqual([183, 327]);
      expect([box.width, box.height]).toEqual([574.5, 330.5]);
      if (route === 'pad') {
        if (chosen === 1) { press(PAD.right); shot(); press(-1); shot(); }
        expect(game.focus()).toBe(card);
        press(PAD.a);
      } else {
        if (mouse) pointer('pointerdown', x, y);
        else key(code);
        frame();
      }
      shot(); frame();
      const held = shot(), gate = state.run.gateTick;
      expect([picks(), gear(), held.art.length, held.slots.length]).toEqual([prior, before, 1, 12]);
      const image = pack.sheets.find(s => s.file === id + '.webp')!;
      expect(held.marks).toEqual(ready.marks);
      const origin = held.art[0].rect;
      const path: { step: number; raw: Rect; drawn: Rect; clearance: number }[] = [];
      if (route === 'pad') button = -1;
      else if (mouse) pointer('pointerup', x, y);
      else key(code, 'keyup');
      for (let step = 0; step < choice; step++) {
        frame();
        const m = c.ui().handMoment!;
        expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen, step, steps: choice });
        expect([picks(), gear()]).toEqual([prior, before]);
        const flying = !calm && step >= fly;
        const p = shot(), source = Number(m.parts.cards[chosen].light > 0);
        expect(p.art.length).toBe(source + Number(flying));
        if (source) expect(matches(p.art[0].rect, origin)).toBe(true);
        if (!flying) continue;
        const cue = p.art[source], raw = cue.rect;
        expect([cue.art?.fit, cue.alpha, !!cue.art?.darken, !!cue.turn, !!cue.fade, !!cue.ends,
          !cue.clip || inside(raw, cue.clip)]).toEqual(['contain', 1, false, false, false, false, true]);
        const drawn = wholeOf(raw, image).drawn;
        const clearance = Math.min(...p.marks.flatMap(m => [gap(raw, m.plate), gap(drawn, m.plate)]));
        if (clearance < 5.5 - 1e-6) faults.add(no + ' C' + step + ' clearance ' + clearance);
        path.push({ step, raw, drawn, clearance });
      }
      frame();
      names.push(id);
      expect([c.screen().id, state.run.overlay, c.ui().handMoment, state.clock.tick, state.run.gateTick,
        state.stats.cards, picks(), gear(), state.build.relics, state.charges])
        .toEqual(['hud', null, null, tick + 1, gate + 1, no, [...prior, { type: 'pick', position: chosen, tick: gate }],
          names.map(s => [s, 1]), [], charges]);
      const hud = shot();
      expect(hud.art).toHaveLength(1);
      expect(inside(hud.art[0].rect, hud.slots[no].rect)).toBe(true);
      const end = hud.art[0].rect;
      for (const { step, raw } of path) {
        const t = (step - fly) / (land - fly), mix = t * t * (3 - 2 * t);
        expect(coords(origin).every((v, i) =>
          Math.abs(coords(raw)[i] - (v + mix * (coords(end)[i] - v))) < 1e-6)).toBe(true);
      }
      console.log('PC14283', JSON.stringify({ route, calm, no, box, marks: ready.marks, origin, path, end, picks: picks() }));
    }
    expect([...faults]).toEqual([]);
  } finally {
    game.destroy();
    sink.shown = sink.rendered = null;
    vi.unstubAllGlobals();
  }
}
