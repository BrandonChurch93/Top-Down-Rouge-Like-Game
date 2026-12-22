// 037:6 / 038:5. Measure the final selection BEFORE its key and credit
// depths. The existing route owns its own independent submission and every
// contact; no changed picture is ever handed to a stock sample's seal.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletTouch } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { xpNeed } from '../../src/sim/cards/xp';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { iconWidth } from '../../src/ui/beside';
import { bindHud, rankPlaces } from '../../src/ui/bind';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { cloister } from '../../src/ui/binders/g2/hand-cloister';
import { generatedHudTarget } from '../../src/ui/binders/g2/hand-hud';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { topFileOf } from '../../src/ui/hud-top';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutElement, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { SLOT_PART } from '../../src/ui/strip-words';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { composed, handLimit, SEED, toHand, windowOf } from '../app/helpers';

type Draw = Parameters<typeof tablet>[1];
const pct = 100, pair = [FIRST_CARD, CARD_TOOLS];
const finger = { pointerId: 1, isPrimary: true, pointerType: 'touch' };
const row = (e: LayoutElement) => /^(weapon|relic) slot \d+$/.test(e.name);
const visible = (e: LayoutElement) => !e.hidden && (e.opacity ?? 1) === 1;
const middle = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const targets = (p: Composed) => p.controls.map(c => [c.id, c.enabled, c.unseen, c.hit, c.drawn, c.over.map(i => i.rect)]);
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const normalize = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
function hand(c: Core) {
  const h = c.state()!.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
function until(c: Core, done: () => boolean) {
  for (let n = 0; !done() && n < handLimit() && !c.state()!.run.end; n++) c.step();
  expect(done()).toBe(true);
}
const settled = (c: Core) => !!hand(c) && c.ui().handMoment?.name === 'rest' && c.state()!.run.gateTick >= hand(c)!.inputFrom;
function picture(c: Core, f: LayoutFile) {
  return compose(f, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
    scroll: {}, shut: c.shut, cut: id => !!COMMITTED.parts[id], iconWidth: (id, h) => iconWidth(COMMITTED, id, h),
    well: (id, r) => wellOf(COMMITTED, id, r) });
}
beforeAll(async () => {
  await widths();
  await loadLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct);
  await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
});

// The second hand is earned by pursuing gems. No queue, charge, build,
// seed outcome, lesson or time is written by the test.
function earnNext(c: Core) {
  const s = c.state()!, { level, current } = s.xp;
  let gained = 0;
  c.onStep = (_, events) => { for (const e of events) if (e.type === 'xpGained') gained += e.amount; };
  until(c, () => {
    if (hand(c)) return true;
    let least = Infinity, x = 0, y = 0;
    for (const gem of s.field.gems) {
      const dx = gem.pos.x - s.rider.pos.x, dy = gem.pos.y - s.rider.pos.y, d = Math.hypot(dx, dy);
      if (d && d < least) { least = d; x = dx / d; y = dy / d; }
    }
    c.steer(Math.round(x * STEER_GRID), Math.round(y * STEER_GRID));
    return false;
  });
  c.steer(0, 0);
  until(c, () => settled(c));
  expect(gained).toBeGreaterThan(0);
  expect(current + gained).toBeCloseTo(xpNeed(level) + s.xp.current);
  expect([s.xp.level, hand(c)!.handNo]).toEqual([3, 2]);
}

function ride(refill = false) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const input: ReturnType<Draw['command']> = { taps: new TapWatch(), rest: null, lastDevice: 'pointer',
    fingerLast: true, mixed: false, touch: refill ? null : tabletTouch(core, finger, null, null, core.layout().safe) };
  toHand(core);
  until(core, () => settled(core));
  const state = core.state()!, initial = hand(core)!;
  expect(initial.cards[0]!.item).toBe('knight_lance');
  if (refill) {
    const charges = { ...state.charges };
    expect(core.act('run.card.tool_banish')).toBe('screen');
    expect(core.act('card:0')).toBe('input');
    until(core, () => core.screen().id === 'banish_confirm' && settled(core));
    const prompt = composed(core), confirm = 'run.card.banish_confirm';
    const hit = prompt.controls.find(t => !t.unseen && t.enabled && t.id === confirm)!.hit;
    input.touch = tabletTouch(core, finger, prompt, null, middle(hit));
    expect(core.act(confirm)).toBe('input');
    core.step();
    until(core, () => settled(core));
    expect([initial.op, initial.banishAsk, state.build.banished]).toEqual([2, null, ['knight_lance']]);
    expect(state.charges).toEqual({ ...charges, banish: charges.banish - 1 });
  }
  const last: { page: Composed | null; frame: HandFrame | null } = { page: null, frame: null };
  function paint(label?: string, present = true, challenge?: (host: LayoutFile, draw: Draw, hud: LayoutFile) => void) {
    const facts = core.ui(), view = core.view(), flashing = core.flashing(), screen = core.screen();
    const sibling = (m: string) => loadedLayout(screen.id, m, 'ipad', pct);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const ordinary = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const draw: Draw = { core, state, facts, view, flashing, room, ...last, command: () => ({ ...input }) };
    const hud = topFileOf(core.layout(), pct)!;
    const snapshot = () => JSON.stringify([state, facts, view, room.file, ordinary, hud, last.page, input, core.replay()!.inputs]);
    const old = snapshot();
    const observations = new Map<LayoutFile, LayoutFile>();
    const keyOf = (host: LayoutFile) => {
      if (label) {
        const original = JSON.stringify(host);
        const result = cloister(host, draw, hud);
        challenge?.(host, draw, hud);
        observations.set(host, structuredClone(result));
        expect(JSON.stringify(host) === original).toBe(true);
      }
      return JSON.stringify([screen, false, core.layout(), pct, {}, core.saveStands(), host.elements]);
    };
    const pick = tablet(ordinary, draw, keyOf);
    expect(snapshot() === old).toBe(true);
    const host = pick?.laid ?? ordinary;
    const key = pick?.key ?? keyOf(host);
    const seal = pick?.seal ?? core.prepareHand(room.file, host);
    const page = picture(core, host), frame = seal?.(page) ?? null;
    if (pick) expect(frame !== null).toBe(true);
    last.page = page;
    last.frame = frame;
    if (present) {
      const drawn: Composed[] = [];
      const render = (p: Composed) => { drawn.push(p); return p; };
      if (frame) frame.submit(page, { render, visible: () => last.page === page && last.frame === frame });
      else render(page);
      expect(drawn.length === 1 && drawn[0] === page).toBe(true);
    }
    const measured = label ? measure(label, draw, observations.get(host)!, hud, page, !!pick) : null;
    return { page, frame, key, measured };
  }
  return { core, state, input, paint };
}

function measure(label: string, draw: Draw, f: LayoutFile, hud: LayoutFile, baseline: Composed, fitted: boolean) {
  const { core } = draw, lay = core.layout(), state = core.state()!, h = hand(core)!;
  const natural = structuredClone(hud.elements);
  bindHud(natural, state);
  const slots = natural.filter(row);
  expect(slots).toHaveLength(12);
  for (const [i, e] of slots.entries()) {
    const slot = i < 6 ? state.build.weapons[i] : state.build.relics[i - 6];
    if (!slot) expect(e.children).toBeUndefined();
    else {
      expect(itemOf(e.children!.find(k => k.picture)!.picture!)).toBe(slot.item);
      expect(rankPlaces(e).filter(k => k.state?.includes('filled'))).toHaveLength(slot.rank);
    }
  }
  const actual = picture(core, f);
  expect(targets(actual)).toEqual(targets(baseline));
  const labels = (p: Composed) => p.items.flatMap(i => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
    ? [[normalize(i.text), i.rect, i.sizePx]] : []);
  expect(labels(actual)).toEqual(labels(baseline));
  if (h.handNo === 1) {
    expect(fitted).toBe(true);
    expect(platesOf(f.elements).map(p => p.lines[0]!.text_key)).toEqual(pair);
    for (const k of pair) expect(labels(actual).filter(([s]) => s === normalize(words(k)))).toHaveLength(1);
  }
  const boxes = slots.map(e => {
    const [x, y, width, height] = e.box!;
    return pinnedRect(lay, { x, y, width, height }, 'top_left');
  });
  const placed = actual.items.filter(i => i.kind !== 'text' && i.piece?.part === SLOT_PART && i.alpha === 1);
  const roots = f.elements.filter(e => row(e) && visible(e));
  const dim = f.elements.findIndex(e => e.dim === 'play');
  const legacy = f.elements.filter(e => visible(e) && e.name === 'build strip panel');
  const foreground = picture(core, { ...f, elements: f.elements.filter((e, i) =>
    !(i === 0 && e.bleed) && e.dim !== 'play' && !e.name.startsWith('build strip') && !/^(weapon|relic) slot /.test(e.name)) });
  const air = Math.min(...boxes.flatMap(r => foreground.items.filter(i => i.alpha > 0).map(i => gap(r, i.rect)))) / lay.pxPerUnit;
  const nearest = foreground.items.filter(i => i.alpha > 0 && boxes.some(r => gap(r, i.rect) <= air * lay.pxPerUnit))
    .map(i => [i.kind === 'text' ? i.text : i.piece?.part, i.rect]);
  const hitAir = Math.min(...boxes.flatMap(r => actual.controls.flatMap(t => [t.hit, t.drawn, ...t.over.map(i => i.rect)]
    .map(b => gap(r, b))))) / lay.pxPerUnit;
  const painted = picture(core, { ...hud, elements: slots }).items;
  const actualRows = actual.items.filter(i => i.alpha > 0 && boxes.some(r => gap(i.rect, r) < 0)
    && i.rect.width <= boxes[0]!.width && i.rect.height <= boxes[0]!.height);
  const destinations = h.cards.map(c => generatedHudTarget(f.elements, state, c));
  const result = { label, level: state.xp.level, items: state.build.weapons.map(s => s.item),
    rows: roots.length, placed: placed.length, legacy: legacy.length, air, nearest, hitAir,
    painted: [painted.length, actualRows.length], landing: destinations.map(t => t?.to) };
  console.log('CLOISTER', JSON.stringify(result));
  const protectedNames = ['experience bar', 'level plate', 'health bar', 'gold plate'];
  const margins = f.elements.filter(e => protectedNames.includes(e.name)).map(e => {
    const [x, y, width, height] = e.box!;
    const b = pinnedRect(lay, { x, y, width, height }, e.pin as Parameters<typeof pinnedRect>[2]);
    return [e.name, Math.min(...boxes.map(r => gap(r, b))) / lay.pxPerUnit];
  });
  expect(margins).toHaveLength(protectedNames.length);
  expect(actual.controls).toEqual(baseline.controls);
  if (label === 'opening' || label === 'refill' || label === 'next') console.log('Protected', label, JSON.stringify(margins));
  return roots.length === slots.length && same(roots, slots) && dim >= 0 && roots.every(e => f.elements.indexOf(e) > dim)
    && same(actualRows, painted) && legacy.length === 0 && air >= 2 && hitAir >= 9 && placed.length === slots.length && boxes.every(r =>
      placed.filter(i => gap(r, i.rect) < 0 && same(i.rect, r)).length === 1)
    && destinations.every((t, i) => t !== null && same(t, generatedHudTarget(natural, state, h.cards[i]!)));
}

it('keeps the lit field equipment through all seven reads and releases of the opening tablet hand', () => {
  const { core, input, paint, state } = ride();
  const start = paint('opening'), witnesses = [start.measured];
  const held = settingNumber('level_up_long_press_s');
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(core.layout().scale * core.window().deviceScale);
  const unchanged = () => JSON.stringify([state.run.overlay, state.build, state.charges, state.xp]);
  const before = unchanged();
  const ids = start.page.controls.filter(t => !t.unseen && (t.id.startsWith('card:') || t.id.startsWith('run.card.tool_'))).map(t => t.id);
  expect(ids).toHaveLength(7);
  for (const id of ids) {
    const base = paint(), at = middle(base.page.controls.find(t => t.id === id && !t.unseen)!.hit);
    expect(core.pressed(at)).toBe(true);
    core.setRideDevice('touch');
    input.touch = tabletTouch(core, finger, base.page, base.frame, at);
    expect(input.touch?.on?.id).toBe(id);
    const owner = paint(undefined, false).page.controls.find(t => !t.unseen && t.id === id)!;
    expect(core.handRest(owner)).toBe(true);
    const pointer = finger.pointerId, rest = { pointer, id, enabled: owner.enabled };
    input.taps.begin({ pointer, id, ...at, along: undefined, screen: core.screen().id + '/' + core.screen().moment });
    input.rest = rest;
    paint();
    core.step();
    paint();
    core.handRested(held);
    core.step();
    const read = paint(id);
    witnesses.push(read.measured);
    expect(targets(read.page)).toEqual(targets(start.page));
    expect(core.ui().handDetail).not.toBeNull();
    input.rest = null;
    expect(input.taps.stays(pointer, at.x, at.y, (dx, dy) => stick.rests(dx, dy))).toBe(true);
    expect(releaseHand(core, input.taps, rest, pointer, true, held, () => owner, at)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
    expect(unchanged() === before).toBe(true);
    expect(seen(core)).toEqual([]);
    core.step();
    paint();
  }
  witnesses.push(paint('restored').measured);
  expect(witnesses, 'Opening, every detail and restored hand must keep the field slots').toEqual(witnesses.map(() => true));
});

it('keeps real equipment and both lessons on the replacement after confirming Banish', () => {
  const { paint, core } = ride(true);
  const refill = paint('refill');
  expect(seen(core)).toEqual([]);
  expect(refill.measured, 'Replacement must show the current field rows').toBe(true);
});

it('shows the earned Lance and its pips in the field rows on the next tablet level', () => {
  const { core, paint, state } = ride();
  paint();
  expect(core.act('card:0')).toBe('input');
  until(core, () => !hand(core));
  expect(seen(core)).toEqual(pair);
  expect(state.build.weapons.map(s => s.item)).toContain('knight_lance');
  earnNext(core);
  const next = paint('next');
  expect(next.measured, 'Equipped Lance must replace the floating strip with field rows').toBe(true);
});

it('declines incompatible held sources, ambiguous equipment and occupied field space without mutating any host', () => {
  const { paint, core } = ride();
  let refusals = 0;
  const observed = paint('guard', false, (host, draw, hud) => {
    const refuse = (f: LayoutFile, d = draw, held: LayoutFile | null = hud) => {
      const before = JSON.stringify([f, held]);
      expect(cloister(f, d, held) === f).toBe(true);
      expect(JSON.stringify([f, held]) === before).toBe(true);
      refusals++;
    };
    refuse(host, draw, null);
    refuse(host, draw, structuredClone(hud));
    refuse(host, draw, topFileOf(core.layout(), 125));
    refuse({ ...host, shape: 'sideways_phone' });
    refuse({ ...host, text_scale: 1.25 });
    refuse(draw.room.file);
    refuse(host, { ...draw, state: null });
    refuse(host, { ...draw, facts: { ...draw.facts } });
    refuse(host, { ...draw, command: () => ({ ...draw.command(), mixed: true }) });
    const panel = host.elements.find(e => e.name === 'build strip panel')!;
    const site = hud.elements.find(row)!;
    const add = (e: LayoutElement) => ({ ...host, elements: [...host.elements, structuredClone(e)] });
    refuse(add(panel));
    refuse(add(site));
    const plate = platesOf(host.elements)[0]!.plate;
    refuse(add({ name: 'interference', box: site.box, pin: site.pin, part: panel.part }));
    refuse({ ...host, elements: host.elements.filter(e => e !== plate) });
    const applied = cloister(host, draw, hud);
    expect(applied !== host).toBe(true);
    refuse(applied);
    expect(applied.elements.every(e => !host.elements.includes(e) && !hud.elements.includes(e))).toBe(true);
    console.log('Declined unchanged', refusals);
  });
  expect(observed.measured).toBe(true);
  expect(refusals).toBe(14);
  const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct)!;
  expect(observed.frame!.current(file, observed.page)).toBe(true);
  core.setWindow({ ...core.window() });
  expect(observed.frame!.current(file, observed.page)).toBe(false);
  observed.frame!.submit(observed.page, { visible: () => true, render: page => page });
  expect(seen(core)).toEqual([]);
});

it('retains the independent tablet receipt and charges across cancelled Banish and an interrupted render', () => {
  const { paint, core, state, input } = ride();
  const charges = structuredClone(state.charges);
  const start = paint('before cancellation');
  const id = 'run.card.tool_banish', pointer = finger.pointerId;
  const target = start.page.controls.find(t => t.id === id && !t.unseen)!;
  const at = middle(target.hit);
  expect(core.pressed(at)).toBe(true);
  input.touch = tabletTouch(core, finger, start.page, start.frame, at);
  expect(core.handRest(target)).toBe(true);
  input.taps.begin({ ...at, pointer, id, screen: core.screen().id + '/' + core.screen().moment, along: undefined });
  input.rest = { pointer, id, enabled: target.enabled };
  const hold = input.rest;
  core.handRested(settingNumber('level_up_long_press_s'));
  core.step();
  const read = paint('cancelled Banish', false);
  expect(read.measured).toBe(true);
  const file = loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, 'ipad', pct)!;
  read.frame!.submit(read.page, { visible: () => true, render(page) { core.setControllerLost(true); return page; } });
  expect(read.frame!.current(file, read.page)).toBe(false);
  input.rest = null;
  expect(releaseHand(core, input.taps, hold, pointer, false, 0, () => null, null)).toBeNull();
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(core.act('pause')).not.toBe('none');
  core.step();
  expect(state.run.pause).not.toBeNull();
  expect(state.charges).toEqual(charges);
  expect(seen(core)).toEqual([]);
  console.log('Interrupted before credit; Banish retained', charges.banish);
});

it('spends nothing when sliding off the Lance and accepts a fresh tablet tap on the same target', () => {
  const { core, state, input, paint } = ride();
  const pointer = finger.pointerId, id = 'card:0';
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(core.layout().scale * core.window().deviceScale);
  const before = JSON.stringify([state.build, state.charges, state.run.overlay]);
  const down = () => {
    const page = paint(), target = page.page.controls.find(t => t.id === id && t.enabled && !t.unseen)!;
    const at = middle(target.hit);
    expect(core.pressed(at)).toBe(true);
    core.setRideDevice('touch');
    input.touch = tabletTouch(core, finger, page.page, page.frame, at);
    expect(input.touch?.on?.id).toBe(id);
    expect(core.handRest(target)).toBe(true);
    input.taps.begin({ ...at, pointer, id, screen: core.screen().id + '/' + core.screen().moment, along: undefined });
    input.rest = { pointer, id, enabled: target.enabled };
    return at;
  };
  down();
  const seconds = settingNumber('level_up_long_press_s');
  core.handRested(seconds);
  core.step();
  const reading = paint('sliding');
  expect(reading.measured).toBe(true);
  const edge = core.layout().safe;
  expect(input.taps.stays(pointer, edge.x, edge.y, (dx, dy) => stick.rests(dx, dy))).toBe(false);
  const old = input.rest;
  input.rest = null;
  expect(releaseHand(core, input.taps, old, pointer, true, seconds, () => null, edge)).toBeNull();
  expect(JSON.stringify([state.build, state.charges, state.run.overlay])).toBe(before);
  expect(seen(core)).toEqual([]);
  const point = down(), now = paint('fresh down');
  expect(now.measured).toBe(true);
  expect(targets(now.page)).toEqual(targets(reading.page));
  const rest = input.rest;
  input.rest = null;
  const tap = releaseHand(core, input.taps, rest, pointer, true, 0, q => now.page.controls.find(t => t.enabled && !t.unseen
    && q.x >= t.hit.x && q.x < t.hit.x + t.hit.width && q.y >= t.hit.y && q.y < t.hit.y + t.hit.height) ?? null, point)!;
  expect(tap.id).toBe(id);
  expect(core.act(tap.id, tap.along)).toBe('input');
  until(core, () => !hand(core));
  expect(seen(core)).toEqual(pair);
  expect(core.replay()!.inputs.filter(e => e.type === 'pick')).toHaveLength(1);
  expect(state.build.weapons.map(s => s.item)).toContain('knight_lance');
});
