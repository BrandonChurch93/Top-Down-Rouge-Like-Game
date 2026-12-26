import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { underBanner } from '../../src/app/leave-banner';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { overRide } from '../../src/app/title-art';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, parsePaint, type Composed, type Control, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import measures from '../../src/ui/lay-hand.inputs.json';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { lineMeasure, widths } from '../../src/ui/own-words';
import { capsOf, deepTail, inkRow, stemRows } from '../../src/ui/strip-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo } from '../app/helpers';

const family = 'sideways_phone', scale = 125, forms = formsOf();
const { id, moment } = HAND_STANDARD;
const lookup = (screen: string, pose: string) => loadedLayout(screen, pose, family, scale);
const right = (b: Rect) => b.x + b.width;
const bottom = (b: Rect) => b.y + b.height;
const contains = (outer: Rect, inner: Rect) => inner.x >= outer.x && inner.y >= outer.y
  && right(inner) <= right(outer) && bottom(inner) <= bottom(outer);
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const letters = (p: Composed, label: string) => p.items.filter((i): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 && clean(i.text) === clean(label));
const pieces = (p: Composed, ...parts: string[]) => p.items.flatMap(i =>
  i.kind === 'rect' && i.alpha > 0 && i.piece && parts.includes(i.piece.part) ? [i.rect] : []);
const targets = (p: Composed) => p.controls.filter(t => !t.unseen &&
  (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_')));

beforeAll(async () => {
  await widths();
  await loadLayout('title', 'first_ride', family, scale);
  await forms.hold(family, scale, true);
  expect(forms.state(family, scale)).toBe('held');
});

// The ordinary presenter has no native fitting permit. Submit the same
// composition that supplies each contact, and resolve the lift on its successor.
function surface(c: Core) {
  let shown: Composed;
  const taps = new TapWatch();
  function draw() {
    const room = roomUnderBanner(id, lookup(id, moment)!, moment, c.banner(), m => lookup(id, m));
    const file = bound(id, room.file, c.state()!, c.ui(), !c.fixed(), room.sibling, c.view(), c.flashing(),
      'presenter', false, stock => { expect(stock.screen_id).toBe(id); });
    const dressed = overRide(underBanner(id, c.saveStands(), file, lookup)!);
    const prepare = c.prepareHand(room.file, dressed);
    shown = compose(dressed, c.layout(), { words, nameOf, shut: c.shut, scroll: {}, overScene: true,
      deviceScale: c.window().deviceScale, cut: key => !!COMMITTED.parts[key],
      well: (part, rect) => wellOf(COMMITTED, part, rect), iconWidth: (part, h) => iconWidth(COMMITTED, part, h) });
    const frame = prepare?.(shown);
    const render = (p: Composed) => { expect(p).toBe(shown); return p; };
    if (frame) frame.submit(shown, { visible: () => c.screen().id === id, render });
    else render(shown);
    return shown;
  }
  function press(control: Control) {
    const hit = control.hit, point = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
    expect(control.enabled && c.pressed(point) && c.handRest(control)).toBe(true);
    const finger = { pointer: 1, id: control.id, enabled: control.enabled };
    taps.begin({ pointer: 1, id: control.id, screen: id + '/' + moment, ...point, along: .5 });
    return (seconds: number) => releaseHand(c, taps, finger, 1, true, seconds, q =>
      targets(shown).find(t => t.id === finger.id && t.name === control.name && t.enabled &&
        q.x >= t.hit.x && q.x < right(t.hit) && q.y >= t.hit.y && q.y < bottom(t.hit)) ?? null, point);
  }
  return { draw, press };
}

function rideUntil(c: Core, done: () => boolean, collect = false) {
  const s = c.state()!;
  for (let remaining = handLimit(); remaining && !done() && !s.run.end; remaining--) {
    if (collect) {
      let distance = Infinity, aimX = 0, aimY = 0;
      for (const { pos } of s.field.gems) {
        const x = pos.x - s.rider.pos.x, y = pos.y - s.rider.pos.y, d = Math.hypot(x, y);
        if (d > 0 && d < distance) { distance = d; aimX = x / d; aimY = y / d; }
      }
      c.steer(Math.round(aimX * STEER_GRID), Math.round(aimY * STEER_GRID));
    }
    c.step();
  }
  if (collect) c.steer(0, 0);
  expect(done()).toBe(true);
}

// A reading sheet is outside the row, even though it uses the same paint.
// Only a single-line backing spanning the centre can belong to the reminder.
function layers(p: Composed) {
  const label = words('run.card.hint_read_all');
  const size = measures.floors.text_pt * scale / 100;
  const width = lineMeasure('small_bold')!(label, size);
  const [dx, dy] = measures.picks.shade_pad_pt.map(n => n * scale / 100);
  const paint = parsePaint(measures.picks.shade_fill)!;
  const fills = p.items.flatMap(i => i.kind === 'rect' && !i.piece && i.alpha > 0 &&
    i.fill?.color === paint.color && i.fill.alpha === paint.alpha ? [i] : []);
  const backing = fills.filter(({ rect: b }) => b.x < 426 && right(b) > 426
    && Math.abs(b.height - size - 2 * dy) < 1 && Math.abs(b.width - width - 2 * dx) < 1);
  const panels = fills.filter(i => i.radius > 0 && (right(i.rect) < 426 || i.rect.x > 426)
    && i.rect.height > size + 2 * dy);
  return { text: letters(p, label), backing, panels };
}

function measure(p: Composed, safe: Rect) {
  const { text: [line], backing: [shade] } = layers(p);
  const b = shade.rect;
  expect(p.items.indexOf(shade)).toBeLessThan(p.items.indexOf(line));
  expect(contains(safe, b) && contains(b, line.rect)).toBe(true);
  expect(line.rect.x + line.rect.width / 2).toBeCloseTo(b.x + b.width / 2);
  expect(line.rect.y + line.rect.height / 2).toBeCloseTo(b.y + b.height / 2);
  expect([line.lines, line.fit ?? 1, line.align]).toEqual([1, 1, 'center']);
  expect(!line.clip && !line.fade && !line.ends && !shade.clip).toBe(true);
  expect(line.sizePx).toBeGreaterThanOrEqual(measures.floors.text_pt * scale / 100);
  const base = inkRow(line.rect, capsOf(line.sizePx, line.weight)!, 0, 1) - (line.lift ?? 0);
  const top = base - stemRows(line.sizePx, line.weight)!;
  expect(top).toBeGreaterThanOrEqual(b.y);
  expect(base + deepTail(line.sizePx, line.weight)!).toBeLessThanOrEqual(bottom(b));
  const pill = pieces(p, 'pill.dark').find(r => Math.abs(r.x + r.width / 2 - 426) < 1)!;
  expect(bottom(pill)).toBeLessThan(b.y);
  const cards = targets(p).filter(t => t.id.startsWith('card:')).map(t => t.drawn);
  const tags = pieces(p, 'pill.dark.plain').filter(r => cards.some(c =>
    r.x >= c.x && right(r) <= right(c) && r.y < c.y && bottom(r) > c.y));
  for (const slot of pieces(p, 'slot.hud')) {
    expect(right(slot) <= b.x || bottom(slot) <= b.y).toBe(true);
    for (const tag of tags) expect(tag.y - bottom(slot)).toBeGreaterThanOrEqual(measures.rule.rows_clear_pt);
  }
  for (const r of cards.concat(tags)) expect(r.y - bottom(b)).toBeGreaterThanOrEqual(measures.rule.rows_clear_pt);
  return { b, cards, tags, above: top - bottom(pill) };
}

async function play(calm: boolean) {
  const saves = createSaves({ door: memoryDoor(new Map()) });
  expect(await saves.open()).toMatchObject({ local: 'new', status: 'saved' });
  const c = createCore({ saves, seed: SEED, handMoment: true, forms: (f, n) => forms.state(f, n),
    window: { name: null, touch: true, width: 852, height: 393, deviceScale: 1,
      insets: { left: 0, top: 0, right: 0, bottom: 0 } } });
  c.setTextSize(scale);
  c.store.setSetting('flashing', calm ? 'off' : 'on');
  c.setReduceMotion(calm ? 'on' : 'off');
  c.onLandAsk = () => {};
  c.setRideDevice('touch');
  c.act('menu.title.ride');
  c.landAnswer(true);
  stepTo(c, id);
  expect(c.layout()).toMatchObject({ family, widthPx: 852, heightPx: 393, pxPerUnit: 1 });
  const s = c.state()!, first = surface(c);
  first.draw();
  rideUntil(c, () => c.ui().handMoment?.name === 'rest');
  const teaching = first.draw();
  const lessons = (p: Composed) => [FIRST_CARD, CARD_TOOLS].map(k => letters(p, words(k)).length);
  expect(lessons(teaching)).toEqual([1, 1]);
  expect(layers(teaching).text).toHaveLength(0);
  expect(layers(teaching).backing).toHaveLength(0);
  const lance = targets(teaching).find(t => t.id === 'card:0' && t.name !== 'card pane')!;
  expect(first.press(lance)(0)?.id).toBe(lance.id);
  expect(c.act(lance.id)).toBe('input');
  rideUntil(c, () => s.run.overlay?.kind !== 'hand');
  expect((await saves.retry()).saved).toBe(true);
  rideUntil(c, () => s.run.overlay?.kind === 'hand', true);
  const deal = s.run.overlay;
  if (deal?.kind !== 'hand') throw Error('Second hand not earned');
  expect(deal).toMatchObject({ handNo: 2, level: 3, op: 1 });
  expect(c.ui().lessonsSeen).toEqual(expect.arrayContaining([FIRST_CARD, CARD_TOOLS]));
  const faces = captureHandFaces(s);
  expect(faces.map(f => f.card.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const details = faces.map(f => [f.partner!, ...f.body.slice(1), ...(f.element ? [f.element] : []),
    ...(f.mount ? [f.mount.stageWord, f.mount.benefit, f.mount.gains] : [])].map(l => words(l.key, l.vars)));
  const audit = () => JSON.stringify([s.build, s.charges, s.xp, deal.cards, c.ui().lessonsSeen,
    c.replay()!.inputs.filter(i => i.type === 'pick'), saves.account().first_ride]);
  const baseline = audit(), hand = surface(c);
  const missing: string[] = [], gate: number[] = [];
  const inspect = (p: Composed, phase: string, light: number, owner?: Control) => {
    expect(audit()).toBe(baseline);
    expect(lessons(p)).toEqual([0, 0]);
    const slots = pieces(p, 'slot.hud');
    expect(slots).toHaveLength(12);
    expect(pieces(p, 'bar.xp.track')).toHaveLength(1);
    expect(p.items.filter(i => i.kind === 'rect' && i.alpha === 1 && i.art?.address === itemAddress('knight_lance')
      && slots.some(r => contains(r, i.rect)))).toHaveLength(1);
    const at = faces.findIndex((_, i) => owner?.id === 'card:' + i);
    for (const text of new Set(details.flat())) expect(letters(p, text)).toHaveLength(details[at]?.includes(text) ? 1 : 0);
    for (const tool of measures.tools.order) expect(letters(p, words('run.card.help_' + tool)))
      .toHaveLength(owner?.id === 'run.card.tool_' + tool ? 1 : 0);
    expect(c.ui().handDetail ?? null).toEqual(!owner ? null : at < 0 ? { tool: owner.name } : { card: at });
    const { text, backing, panels } = layers(p);
    if (owner) expect(panels).toHaveLength(1);
    if (!light) {
      expect([text.length, backing.length], phase).toEqual([0, 0]);
      return;
    }
    if (!text.length || !backing.length) {
      missing.push([phase, light, text.length, backing.length].join(':'));
      return;
    }
    expect(text.map(i => i.alpha)).toEqual([light]);
    expect(backing.map(i => i.alpha)).toEqual([light]);
    const { b, cards, tags, above } = measure(p, c.layout().safe);
    if (phase !== 'ready') return;
    expect(tags).toHaveLength(faces.flatMap(f => f.badges).length);
    const counts = pieces(p, 'badge.count', 'badge.count.wide'), rims = pieces(p, 'button.round.gold', 'button.round.iron');
    expect([counts.length, rims.length]).toEqual([4, 4]);
    const below = Math.min(...counts.map(r => r.y)) - Math.max(...cards.map(bottom));
    const title = letters(p, words('run.card.title'))[0], cap = capsOf(title.sizePx, title.weight)!;
    const north = inkRow(title.rect, cap, 0, 1) - Math.round(cap) - (title.lift ?? 0);
    const south = 393 - Math.max(...rims.map(bottom));
    console.info('Measured reminder', JSON.stringify({ calm, b, above, below, north, south }));
    expect(Math.min(above, below)).toBeGreaterThan(0);
    expect(Math.max(Math.abs(above - below), Math.abs(north - south))).toBeLessThanOrEqual(measures.rule.within_pt);
  };

  const steps = c.ui().handMoment!.steps!;
  const geometry = (p: Composed) => targets(p).map(t => [t.id, t.drawn, t.hit]);
  let last: Composed | undefined;
  for (let n = 0; n < steps; n++) {
    const m = c.ui().handMoment!;
    expect([m.name, m.step]).toEqual(['entrance', n]);
    if (s.run.gateTick === deal.inputFrom) gate.push(n);
    last = hand.draw();
    inspect(last, 'locked ' + n, m.parts.tools);
    for (const t of targets(last)) expect(t.enabled || c.handRest(t)).toBe(false);
    expect(c.step()).toBe(true);
  }
  expect(gate).toEqual([steps - 1]);
  expect(c.ui().handMoment?.name).toBe('rest');
  const ready = hand.draw(), stable = geometry(ready);
  expect(geometry(last!)).toEqual(stable);
  inspect(ready, 'ready', 1);
  expect(targets(ready)).toHaveLength(7);
  function read(phase: string, owner?: Control) {
    const page = hand.draw();
    expect(geometry(page)).toEqual(stable);
    for (const [i, face] of faces.entries()) {
      const box = targets(page).find(t => t.id === 'card:' + i)!.drawn;
      for (const word of [nameOf(face.card.item!), words(face.effect.key, face.effect.vars)]) {
        expect(letters(page, word).filter(t => contains(box, t.rect) && (t.fit ?? 1) === 1)).toHaveLength(1);
      }
    }
    inspect(page, phase, owner ? 0 : 1, owner);
  }
  const delay = restData().longPressS;
  for (const owner of targets(ready)) {
    const release = hand.press(owner);
    c.handRested(delay / 2);
    read('before ' + owner.id);
    c.handRested(delay);
    read('reading ' + owner.id, owner);
    expect(release(delay)).toBeNull();
    read('after ' + owner.id);
  }
  console.info('Submitted reminder', JSON.stringify({ calm, steps, gate, missing }));
  expect(missing, 'missing touch reminder (phase:light:text:backing)').toEqual([]);
}

it('places a single shaded reminder through the rise, gate and seven finger lifts', () => play(false));
it('restores the same reminder after each reading on the calm deal', () => play(true));
