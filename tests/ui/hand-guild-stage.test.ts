// O2673 (2), specifically the next hand. Text 125 earns FIRST on the
// stock page; this is NOT a fix for the first hand at fixed Text 150.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import styles from '../../src/data/ui/styles.json';
import { xpNeed } from '../../src/sim/cards/xp';
import type { SimEvent } from '../../src/sim/contract/events';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment, HAND_STANDARD } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, codeOf, rampBands, rowOf, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, widths, wordWidth } from '../../src/ui/own-words';
import { unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'computer', pct);
    for (const moment of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], moment, 'computer', pct);
  }
});
const plain = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => [FIRST_CARD, CARD_TOOLS].includes(k));
const targets = (p: Composed) => p.controls.map(t => [t.id, t.hit, t.drawn, t.enabled]);
const shown = (p: Composed, key: string) => p.items.filter(ink).filter(t => plain(t.text) === plain(words(key)));
const right = (r: Rect) => r.x + r.width;
const foot = (r: Rect) => r.y + r.height;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && right(a) <= right(b) && foot(a) <= foot(b);
const apart = (a: Rect, b: Rect, g: number) => right(a) + g <= b.x || right(b) + g <= a.x ||
  foot(a) + g <= b.y || foot(b) + g <= a.y;
function box([x, y, width, height]: number[]) { return { x, y, width, height }; }
function hand(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function advance(c: Core, stop: () => boolean, steer = false) {
  const limit = handLimit();
  for (let n = 0; n < limit && !stop() && !c.state()!.run.end; n++) {
    if (steer) {
      const { field, rider } = c.state()!;
      let best = Infinity, x = 0, y = 0;
      for (const gem of field.gems) {
        const dx = gem.pos.x - rider.pos.x, dy = gem.pos.y - rider.pos.y, d = Math.hypot(dx, dy);
        if (d > 0 && d < best) { best = d; x = dx / d; y = dy / d; }
      }
      c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    }
    c.step();
  }
  if (steer) c.steer(0, 0);
  expect(stop(), JSON.stringify([c.screen(), c.state()!.xp])).toBe(true);
}
function deal(c: Core, events: SimEvent[], n: number) {
  const from = events.length, { level, current } = c.state()!.xp;
  expect(hand(c)).toBeNull();
  advance(c, () => !!hand(c), n > 1);
  advance(c, () => c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom);
  const paid = events.slice(from);
  const gain = paid.reduce((s, e) => e.type === 'xpGained' ? s + e.amount : s, 0);
  expect(gain).toBeGreaterThan(0);
  expect(current + gain).toBeCloseTo(xpNeed(level) + c.state()!.xp.current);
  expect(paid.filter(e => e.type !== 'xpGained')).toMatchObject([
    { type: 'levelEarned', level: level + 1 }, { type: 'handOpened', handNo: n, cards: hand(c)!.cards },
  ]);
  expect(hand(c)).toMatchObject({ handNo: n, level: n + 1, cost: xpNeed(level) });
  expect(c.screen()).toMatchObject(HAND_STANDARD);
  console.log('GUILD earned', JSON.stringify({ n, gain, shown: seen(c), paid, pct: c.store.textSizePct() }));
}
function fresh(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout(), pct = c.store.textSizePct();
  const held = (id: string, m: string) => loadedLayout(id, m, layout.family, pct);
  const sibling = (m: string) => held(screen.id, m);
  const source = sibling(formMoment(screen.id, screen.moment!, layout.family, pct))!;
  const room = roomUnderBanner(screen.id, source, screen.moment!, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const lesson = held(screens[0], HAND_MOMENTS.second);
  const stamp = () => JSON.stringify([state.run.overlay, ui, c.screen(), c.bindings(), c.store.textSizePct(), carried]);
  const start = stamp();
  const current = () => state === c.state() && ui === c.ui() && layout === c.layout() && start === stamp()
    && !c.fixed() && !c.holding() && !c.halted() && !c.asking() && c.refused() === null
    && c.formRefused() === null && c.banner() === null && c.fading() === null;
  return { screen, state, ui, layout, source: room.file, carried, lesson, held, view, flashing, current,
    bindings: c.bindings(), ownKeys, capCode };
}
type Request = ReturnType<typeof fresh>;
function offer(f: Request): LayoutFile {
  return f.carried;
}
function picture(c: Core) {
  const f = fresh(c);
  const snapshot = () => JSON.stringify([f, c.replay()]);
  const before = snapshot(), candidate = offer(f);
  expect(snapshot() === before).toBe(true);
  const laid = overRide(underBanner(f.screen.id, c.saveStands(), candidate, f.held)!);
  const key = JSON.stringify([f.screen, false, f.layout, c.store.textSizePct(), {}, c.saveStands(), laid.elements]);
  const seal = c.prepareHand(f.source, laid);
  const page = compose(laid, f.layout, { words, nameOf, overScene: true, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) });
  expect(COMMITTED_FAULTS).toEqual([]);
  // A ramp is intentional paint, not a missing texture. Only the two
  // bound HUD fills below take this route. No catch-all for a plain face.
  for (const [index, i] of page.items.entries()) {
    if (i.kind === 'text' || !i.piece) continue;
    const piece = i.piece, hit = rowOf(COMMITTED, piece), code = codeOf(COMMITTED, piece);
    const trace = JSON.stringify({ index, piece, rect: i.rect, alpha: i.alpha, well: i.well,
      picture: hit?.name, route: code?.row.kind, pct: c.store.textSizePct() });
    if (hit || piece.part.startsWith('plate.lesson')) {
      expect(hit, trace).not.toBeNull();
      expect(hit!.row, trace).toBe(COMMITTED.parts[hit!.name]);
      continue;
    }
    const track = piece.part === 'bar.fill.red' ? 'bar.health.track'
      : piece.part === 'bar.fill.cyan' ? 'bar.xp.track' : null;
    expect(track, trace).not.toBeNull();
    expect(i.well?.piece.part, trace).toBe(track);
    const parent = i.well!;
    expect(rowOf(COMMITTED, parent.piece)?.row.well, trace).toBeDefined();
    expect(page.items.slice(0, index).some(a => a.kind !== 'text' && a.piece?.part === track
      && inside(a.rect, parent.rect) && inside(parent.rect, a.rect)), trace).toBe(true);
    const well = wellOf(COMMITTED, parent.piece, parent.rect);
    expect(well, trace).not.toEqual(parent.rect);
    expect(i.rect.x, trace).toBeCloseTo(well.x);
    expect(i.rect.y, trace).toBeCloseTo(well.y);
    expect(i.rect.height, trace).toBeCloseTo(well.height);
    expect(i.rect.width, trace).toBeGreaterThan(0);
    expect(i.rect.width, trace).toBeLessThanOrEqual(well.width);
    expect(code?.name, trace).toBe(piece.part);
    if (code?.row.kind !== 'ramp') throw new Error(trace);
    const bands = rampBands(code.row, i.rect);
    expect(bands.length, trace).toBeGreaterThan(0);
    let y = i.rect.y;
    for (const band of bands) {
      expect(band.rect.y, trace).toBeCloseTo(y);
      expect(band.rect.height, trace).toBeGreaterThan(0);
      expect([band.rect.x, band.rect.width], trace).toEqual([i.rect.x, i.rect.width]);
      y = foot(band.rect);
    }
    expect(y, trace).toBeCloseTo(foot(i.rect));
  }
  return { f, key, page, laid, frame: seal?.(page) };
}
type Shot = ReturnType<typeof picture>;
function submit(c: Core, p: Shot) {
  const prior = seen(c), rendered: Composed[] = [];
  expect(p.frame?.current(p.f.source, p.page)).toBe(true);
  p.frame!.submit(p.page, {
    visible: () => !c.halted() && !c.holding() && !c.fading() && c.screen().id === HAND_STANDARD.id,
    render(page) { rendered.push(page); return page; },
  });
  expect(rendered[0]).toBe(p.page);
  expect(seen(c)).toEqual(prior);
}
function close(c: Core, events: SimEvent[], n: number) {
  expect(c.act('card:0')).toBe('input');
  advance(c, () => !hand(c));
  expect(events.filter(e => e.type === 'handPicked').at(-1)).toMatchObject({ handNo: n, position: 0 });
  expect(c.replay()!.inputs.filter(i => i.type === 'pick')).toHaveLength(n);
}
function second() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true });
  const events: SimEvent[] = [];
  c.onStep = (_s, batch) => {
    for (const e of batch) if (['xpGained', 'levelEarned', 'handOpened', 'handPicked', 'toolUsed'].includes(e.type)) events.push(e);
  };
  c.setTextSize(125);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  deal(c, events, 1);
  expect(seen(c)).toEqual([]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  const first = picture(c);
  expect(shown(first.page, FIRST_CARD)).toHaveLength(1);
  expect(shown(first.page, CARD_TOOLS)).toHaveLength(0);
  submit(c, first);
  close(c, events, 1);
  expect(seen(c)).toEqual([FIRST_CARD]);
  c.setTextSize(150);
  deal(c, events, 2);
  expect(c.store.textSizePct()).toBe(150);
  expect(firstHandLesson(c.state()!, c.ui())).toEqual({ moment: HAND_MOMENTS.second, keys: [CARD_TOOLS] });
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(first.frame!.current(first.f.source, first.page)).toBe(false);
  return { c, events };
}

it('Shows the deferred tools instruction on the second earned computer hand while all seven choices stay readable', () => {
  const { c, events } = second();
  const opening = picture(c), { page, f } = opening;
  const faces = captureHandFaces(f.state);
  const [lesson] = platesOf(f.lesson!.elements);
  const plate = box(lesson.plate.box!);
  console.log('GUILD open', JSON.stringify({ faces, plate, scale: f.layout, due: firstHandLesson(f.state, f.ui),
    moment: f.ui.handMoment, chain: f.ui.handChain, open: f.ui.handOpen, device: f.ui.lesson?.device,
    hand: hand(c), stock: f.carried.elements, targets: targets(page), demand: wordWidth(lesson.lines[0], f.lesson!),
    rendered: page.items.filter(ink).map(t => [t.text, t.told, t.rect, t.sizePx, t.fit, t.weight]) }));
  expect(shown(page, CARD_TOOLS), 'The second earned hand must show its tools instruction').toHaveLength(1);
  expect(shown(page, FIRST_CARD)).toHaveLength(0);
  submit(c, opening);
  const focus = new Focus(), order = page.controls.filter(t => t.enabled && t.id !== 'pause');
  expect(order).toHaveLength(7);
  const stamp = () => JSON.stringify([hand(c), c.state()!.charges, c.state()!.xp, seen(c), c.replay()!.inputs]);
  const initial = stamp(), keys = new Set<string>();
  const { dark_w, gold_w, offset } = styles.focus_ring;
  const gap = unitsPerPt('computer') * inputs.rule.rows_clear_pt;
  for (const [i, target] of order.entries()) {
    if (i) takeIntent(c, focus, page.controls, keyIntent('ArrowRight', 'hand', false, c.bindings())!);
    const ring = focus.on(c.screen(), page.controls);
    expect(ring).toBe(target.id);
    c.handFocus(target);
    const next = picture(c), wordsOn = next.page.items.filter(ink);
    keys.add(next.key);
    expect(targets(next.page)).toEqual(targets(page));
    expect(shown(next.page, CARD_TOOLS)).toHaveLength(1);
    expect(inside(shown(next.page, CARD_TOOLS)[0].rect, plate)).toBe(true);
    expect(next.page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'plate.lesson').map(i => i.rect)).toEqual([plate]);
    for (const t of next.page.controls) {
      for (const r of [t.hit, t.drawn]) expect(apart(r, plate, gap + dark_w + gold_w + offset)).toBe(true);
      for (const a of t.over) if (a.alpha > 0) expect(apart(a.rect, plate, gap)).toBe(true);
    }
    expect(handCards(next.laid.elements)).toHaveLength(3);
    for (const [j, data] of faces.entries()) {
      const card = next.page.controls.find(t => t.id === 'card:' + j)!.drawn;
      const contents = wordsOn.filter(w => inside(w.rect, card)).map(w => plain(w.text));
      expect(contents).toContain(plain(nameOf(data.card.item!)));
      for (const l of [data.effect, data.mount?.gains, data.mount?.benefit]) if (l) expect(contents).toContain(plain(words(l.key, l.vars)));
    }
    const strip = next.laid.elements.find(e => e.name === 'detail strip' && !e.hidden)!;
    expect(strip.children![0].name).toBe('detail of ' + target.name);
    const lines = wordsOn.filter(t => inside(t.rect, box(strip.box!)));
    const face = faces[i];
    const wanted = face ? [face.rankWord, face.element, ...face.body.slice(1), face.mount?.stageWord, face.partner]
      .flatMap(l => l ? [plain(words(l.key, l.vars))] : []) : [plain(words('run.card.help_' + target.name.slice('tool '.length)))];
    expect(lines.map(t => plain(t.text))).toEqual(wanted);
    for (const t of wordsOn.filter(t => t.rect.y >= Math.min(...handCards(next.laid.elements).map(e => e.box![1])))) {
      expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
      expect(t.clip).toBeUndefined();
      const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
      for (const line of t.told ?? [t.text]) expect(measure(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + 0.01);
    }
    submit(c, next);
    expect(stamp()).toBe(initial);
  }
  expect(keys.size).toBe(7);
  close(c, events, 2);
  expect(seen(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
});
