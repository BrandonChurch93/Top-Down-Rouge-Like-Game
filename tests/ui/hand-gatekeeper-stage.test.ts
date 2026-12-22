// Tablet trial only. Exercise the actual submitted hand, refreshed hit list,
// core rest and lift, and replay. This is not a browser event or a GPU test.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import type { HandFrame } from '../../src/app/hand-submit';
import { tablet, tabletTouch, tabletRoute, tabletThumbs, type TabletLift } from '../../src/app/hand-terrace';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick, Thumbs, SECOND_THUMB } from '../../src/app/inputs/touch';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerLine } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { COMMITTED, COMMITTED_FAULTS, rowOf, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { flagWords } from '../../src/ui/settings-rows';
import { blockRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

type Point = Pick<Rect, 'x' | 'y'>;
type Input = ReturnType<Parameters<typeof tablet>[1]['command']> & { rest: {
  pointer: number; id: string; enabled: boolean; allow?: TabletLift;
} | null };
type Event = Parameters<typeof tabletTouch>[1];
type Picture = { page: Composed; frame: HandFrame | null; file: LayoutFile; key: string; laid: LayoutFile;
  route: 'tablet' | 'ordinary'; stock: Composed };
const primary = { pointerId: 3, isPrimary: true, pointerType: 'touch' };
const second = { pointerId: 4, isPrimary: false, pointerType: 'touch' };
const pair = [FIRST_CARD, CARD_TOOLS];
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => pair.includes(k));
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const target = (page: Composed, id: string) => page.controls.find(c => c.id === id)!;
function at(page: Composed, point: Point, dimmed = false) {
  return [...page.controls].reverse().find(c => !c.unseen && (dimmed || c.enabled)
    && point.x >= c.hit.x && point.x < c.hit.x + c.hit.width
    && point.y >= c.hit.y && point.y < c.hit.y + c.hit.height) ?? null;
}
function advance(c: Core, done: () => boolean) {
  for (let i = 0; !done() && i < handLimit(); ++i) c.step();
  expect(done()).toBe(true);
}

beforeAll(async () => {
  await widths();
  for (const pct of [100, 125]) {
    await loadLayout('level_up', 'hand_standard', 'ipad', pct);
    await loadLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct);
  }
});

function ride(pct: number, visible = true) {
  const core = createCore({ seed: SEED, window: windowOf('ipad'), handMoment: true });
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const stick = playerStick(k => core.store.setting(k));
  stick.fit(core.layout().scale * core.window().deviceScale);
  const input: Input = { lastDevice: 'pointer', fingerLast: true, mixed: false, rest: null,
    taps: new TapWatch(), touch: tabletTouch(core, primary, null, null, core.layout().safe) };
  toHand(core);
  advance(core, () => core.ui().handMoment?.name === 'rest');
  expect(firstHandLesson(core.state()!, core.ui())?.keys).toEqual(pair);
  let current: Picture | undefined;
  const surface = { stale: false, visible };
  const thumbs = new Thumbs(1, k => core.store.setting(k));
  thumbs.fit(core.layout().scale * core.window().deviceScale);
  const command = () => ({ ...input, mixed: input.mixed || tabletThumbs(thumbs) });
  const route = tabletRoute(core, () => ({ page: current?.page ?? null, frame: current?.frame ?? null,
    stale: surface.stale, input: command() }));
  function refresh(): Picture {
    const state = core.state()!, screen = core.screen(), lay = core.layout(), facts = core.ui();
    const view = core.view(), flashing = core.flashing();
    const get = (id: string, m: string) => loadedLayout(id, m, lay.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const original = bound(screen.id, room.file, state, facts, !core.fixed(), room.sibling, view, flashing);
    const carried = overRide(underBanner(screen.id, core.saveStands(), original, get)!);
    const options: ComposeOptions = { overScene: true, nameOf, words, shut: core.shut, scroll: {},
      deviceScale: core.window().deviceScale, cut: id => !!COMMITTED.parts[id],
      iconWidth: (id, h) => iconWidth(COMMITTED, id, h), well: (id, r) => wellOf(COMMITTED, id, r) };
    const draw = { core, state, room, facts, view, flashing, command,
      page: current?.page ?? null, frame: current?.frame ?? null };
    const snapshot = () => JSON.stringify([state, facts, room.file, carried, draw.page, input,
      get('teach_captions', HAND_MOMENTS.first), loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', 100)]);
    const before = snapshot();
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, lay, pct, {}, core.saveStands(), host.elements]);
    const choice = tablet(carried, draw, keyOf);
    expect(snapshot() === before).toBe(true);
    const laid = choice?.laid ?? carried, key = choice?.key ?? keyOf(laid);
    const seal = choice?.seal ?? core.prepareHand(room.file, laid);
    if (current?.key === key && (seal ? current.frame?.current(room.file, current.page) : !current.frame)) return current;
    const page = compose(laid, lay, options);
    expect(COMMITTED_FAULTS).toEqual([]);
    for (const item of page.items) if (item.kind !== 'text' && item.piece?.part === 'plate.lesson') {
      expect(rowOf(COMMITTED, item.piece)).not.toBeNull();
    }
    const frame = seal?.(page) ?? null;
    // Independent ordinary composition for measuring overlap, never routed as a substitute.
    const stock = choice ? compose(carried, lay, options) : page;
    current = { page, frame, key, file: room.file, laid, stock, route: choice ? 'tablet' : 'ordinary' };
    return current;
  }
  function submit(p: Picture) {
    let returned: Composed | null = null;
    route.submit(p.frame!, p.page, {
      visible: () => surface.visible && !core.halted() && !core.holding()
        && !core.asking() && !core.fading() && core.screen().id === p.file.screen_id,
      render(page) { returned = page; return page; },
    });
    expect(returned === p.page).toBe(true);
  }
  const landing = refresh();
  expect(landing.route).toBe('tablet');
  submit(landing);
  if (visible) expect(landing.frame!.current(landing.file, landing.page)).toBe(true);
  else expect(landing.frame!.current(landing.file, landing.page)).toBe(false);
  const contacts: unknown[] = [];
  // waitBackAt refreshes even without a pending Back. controlAt refreshes again.
  function controlAt(p: Point, dimmed = false) {
    const picture = refresh(), hit = at(picture.page, p, dimmed);
    contacts.push([picture.route, hit?.id, hit?.hit]);
    return hit;
  }
  function press(e: Event, p: Point) {
    const prior = current!;
    expect(core.pressed(p)).toBe(true);
    const gate = route.down(e, p);
    if (gate === null) return;
    core.setRideDevice('touch');
    if (!gate) input.touch = input.rest ? null : tabletTouch(core, e, prior.page, prior.frame, p);
    const waited = refresh();
    expect(core.asking()).toBe(false);
    expect(waited.page.scrolls).toHaveLength(0);
    const under = controlAt(p) ?? controlAt(p, true);
    const contact = gate?.(e, p, under);
    if (gate && !contact) return;
    if (!under || !core.handRest(under)) return;
    if (contact) input.touch = contact.touch;
    const screen = core.screen();
    input.taps.begin({ ...p, pointer: e.pointerId, id: under.id, screen: screen.id + '/' + screen.moment,
      along: (p.x - under.drawn.x) / under.drawn.width });
    input.rest = { pointer: e.pointerId, id: under.id, enabled: under.enabled, allow: contact?.allow };
  }
  function lift(e: Event, end: Point | null, seconds: number) {
    const held = input.rest;
    if (held?.pointer !== e.pointerId) return null;
    input.rest = null;
    if (end) input.taps.stays(e.pointerId, end.x, end.y, (dx, dy) => stick.rests(dx, dy));
    const tap = releaseHand(core, input.taps, held, e.pointerId, end !== null, seconds,
      p => {
        const hit = controlAt(p) ?? controlAt(p, true);
        return hit && held.allow && !held.allow(e, hit) ? null : hit;
      }, end);
    if (tap?.id === 'run.card.tool_banish') {
      expect(core.act(tap.id, tap.along)).toBe('screen');
    } else if (tap) {
      expect(core.act(tap.id, tap.along)).toBe('input');
      advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
    }
    return tap?.id ?? null;
  }
  return { core, landing, input, press, lift, refresh, submit, contacts, route, thumbs, surface };
}

function challenge(pct: number, occupied: boolean) {
  const { core, landing, input, press, lift, refresh, submit, contacts } = ride(pct);
  const owner = centre(target(landing.page, 'card:0').hit);
  if (occupied) {
    press(primary, owner);
    expect(input.taps.waiting(primary.pointerId)?.id).toBe('card:0');
    submit(refresh());
  }
  const face = target(landing.stock, 'card:1').hit;
  const plates = platesOf(landing.laid.elements);
  expect(plates.map(p => p.lines[0]!.text_key)).toEqual(pair);
  const [x, y, width, height] = plates[1]!.plate.box!;
  const plate = blockRect(core.layout(), { x: x!, y: y!, width: width!, height: height! });
  const top = Math.max(face.y, plate.y), bottom = Math.min(face.y + face.height, plate.y + plate.height);
  const point = { x: centre(plate).x, y: (top + bottom) / 2 };
  expect(bottom).toBeGreaterThan(top);
  expect(at(landing.page, point, true)).toBeNull();
  expect(at(landing.stock, point)?.id).toBe('card:1');
  const e = occupied ? second : primary;
  const prior = refresh();
  expect(at(prior.page, point, true)).toBeNull();
  expect(tabletTouch(core, e, prior.page, prior.frame, point)).toBeNull();
  const before = structuredClone(core.state()!.charges);
  press(e, point);
  const rest = input.rest;
  core.step();
  const next = refresh();
  if (next.frame) submit(next);
  const lifted = lift(e, point, 0);
  const result = { lifted, rest: rest?.id ?? null, picks: picks(core), seen: seen(core) };
  const evidence = JSON.stringify({ pct, point, plate, face, displayed: target(prior.page, 'card:1').hit,
    contacts, next: next.route, result });
  expect(result, evidence).toEqual({ lifted: null, rest: occupied ? 'card:0' : null, picks: [], seen: [] });
  expect(core.state()!.charges).toEqual(before);
  if (occupied) {
    const hold = settingNumber('level_up_long_press_s');
    core.handRested(hold);
    expect(core.ui().handDetail).toMatchObject({ card: 0 });
    expect(lift(primary, owner, hold)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
  }
  const fresh = refresh();
  if (fresh.frame) submit(fresh);
  const choice = centre(target(fresh.page, 'card:2').hit);
  press(primary, choice);
  expect(lift(primary, choice, 0)).toBe('card:2');
  expect(picks(core)).toEqual([2]);
  expect(seen(core)).toEqual(pair);
}

it('keeps a submitted hand intact after a tap on the lower lesson at normal tablet text', () => {
  challenge(100, false);
});
it('keeps a submitted hand intact after a tap on the lower lesson at larger tablet text', () => {
  challenge(125, false);
});
it('preserves the first reader when a second finger lands on the normal tablet lesson', () => {
  challenge(100, true);
});
it('preserves the first reader when a second finger lands on the larger tablet lesson', () => {
  challenge(125, true);
});

const clean = (s: string) => s.replace(/[\s\u2060]+/g, ' ').trim();
const geometry = (p: Picture) => p.page.controls.map(c => [c.id, c.enabled, c.unseen, c.hit, c.drawn,
  c.over.map(i => i.rect)]);
const reads = (p: Picture) => p.laid.elements.filter(e => e.role === 'read' && e.name.startsWith('detail ')
  && !e.hidden && (e.opacity ?? 1) > 0);
function instructions(p: Picture, pct: number) {
  const model = loadedLayout('teach_captions', HAND_MOMENTS.first, 'ipad', pct)!;
  const plates = platesOf(p.laid.elements);
  expect(plates.map(t => t.plate.box)).toEqual(platesOf(model.elements).map(t => t.plate.box));
  expect(plates.map(t => t.lines[0]!.text_key)).toEqual(pair);
  for (const { lines } of plates) {
    const line = lines[0]!;
    const range = p.page.depths!.find(d => d.name === line.depth)!;
    const ink = p.page.items.slice(range.from, range.to).flatMap(i =>
      i.kind === 'text' && i.alpha * i.color.alpha > 0 && i.sizePx > 0 ? [clean(i.text)] : []);
    expect(ink).toEqual([clean(words(line.text_key!))]);
  }
}

function compare(pct: number) {
  const { core, input, landing, refresh, submit, press, lift } = ride(pct);
  const state = core.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing earned deal');
  const ids = landing.page.controls.map(c => c.id).filter(id => /^(card:|run\.card\.tool_)/.test(id));
  expect(ids).toHaveLength(7);
  const original = structuredClone([hand, state.charges]);
  const hold = settingNumber('level_up_long_press_s');
  const paint = () => {
    const p = refresh();
    expect(p.route).toBe('tablet');
    submit(p);
    expect(p.frame!.current(p.file, p.page)).toBe(true);
    expect(geometry(p)).toEqual(geometry(landing));
    instructions(p, pct);
    return p;
  };
  for (const id of ids) {
    const before = paint(), at = centre(target(before.page, id).hit);
    expect(reads(before)).toHaveLength(0);
    press(primary, at);
    expect(input.rest?.id).toBe(id);
    expect(input.rest?.allow).toBeTypeOf('function');
    core.step();
    expect(reads(paint())).toHaveLength(0);
    core.handRested(hold);
    core.step();
    const detail = paint();
    expect(reads(detail)).toHaveLength(1);
    const ink = detail.page.items.flatMap(i => i.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
      ? [clean(i.text)] : []);
    for (const card of hand.cards) {
      const partner = partnerLine(card.kind, card.item);
      const body = bodyLines(card.kind, card.item, card.rank, state.meta.level.land);
      for (const line of partner ? [...body, partner] : body) expect(ink).toContain(clean(words(line.key, line.vars)));
    }
    if (id.startsWith('run.card.tool_')) expect(ink).toContain(clean(words(id.replace('tool_', 'help_'))));
    expect(lift(primary, at, hold)).toBeNull();
    expect(core.ui().handDetail).toBeNull();
    expect(seen(core)).toEqual([]);
    expect(picks(core)).toEqual([]);
    expect([state.run.overlay, state.charges]).toEqual(original);
    core.step();
  }
  const choice = centre(target(paint().page, 'card:2').hit);
  press(primary, choice);
  core.step();
  paint();
  expect(seen(core)).toEqual([]);
  expect(lift(primary, choice, 0)).toBe('card:2');
  expect(picks(core)).toEqual([2]);
  expect(seen(core)).toEqual(pair);
}

it('keeps both instructions on screen through seven moving reads and an intentional normal text pick', () => {
  compare(100);
});
it('keeps both instructions on screen through seven moving reads and an intentional larger text pick', () => {
  compare(125);
});

it('drops a slide and a cancellation without lending their release to the next press', () => {
  const { core, input, press, lift, submit, refresh, route } = ride(125);
  for (const cancel of [true, false]) {
    const p = refresh();
    submit(p);
    const start = centre(target(p.page, 'card:0').hit), away = centre(target(p.page, 'card:2').hit);
    press(primary, start);
    expect(input.taps.waits(primary.pointerId)).toBe(true);
    if (!cancel) {
      const stick = playerStick(k => core.store.setting(k));
      stick.fit(core.layout().scale * core.window().deviceScale);
      expect(input.taps.stays(primary.pointerId, away.x, away.y, (x, y) => stick.rests(x, y))).toBe(false);
      expect(route.down(second, away)).toBeNull();
    }
    expect(lift(primary, cancel ? null : start, 0)).toBeNull();
    expect(picks(core)).toEqual([]);
  }
  const next = refresh();
  submit(next);
  const p = centre(target(next.page, 'card:1').hit);
  press(primary, p);
  expect(lift(primary, p, 0)).toBe('card:1');
  expect(picks(core)).toEqual([1]);
});

it('keeps the riding and aiming fingers and refuses stale or mismatched landings', () => {
  const { core, route, thumbs, input, landing, surface, refresh, submit } = ride(100);
  const control = target(landing.page, 'card:0'), p = centre(control.hit);
  const pause = landing.page.controls.find(c => !c.unseen && c.role === 'pause');
  if (pause) expect(route.down(primary, centre(pause.hit))).toBeUndefined();
  const token = route.down(primary, p)!;
  expect(token({ ...primary }, p, control)).toBeNull();
  expect(token(primary, p, control)).toBeNull();
  expect(route.down(primary, p)!(primary, p, target(landing.stock, control.id))).toBeNull();
  for (const pointerType of ['mouse', 'pen']) expect(route.down({ ...primary, pointerType }, p)).toBeNull();
  surface.stale = true;
  expect(route.down(primary, p)).toBeNull();
  surface.stale = false;
  surface.visible = false;
  expect(route.down(primary, p)).toBeNull();
  surface.visible = true;
  const win = core.window();
  core.store.setSetting(SECOND_THUMB, flagWords()[0]);
  thumbs.lands(8, win.width / 4, win.height, win.height);
  thumbs.lands(9, win.width * 3 / 4, win.height / 4, win.height);
  thumbs.step(core.layout().safe);
  expect([thumbs.rides(), thumbs.aims()]).toEqual([8, 9]);
  expect(route.down(primary, p)).toBeNull();
  thumbs.lifts(8);
  expect(thumbs.aims()).toBe(9);
  expect(route.down(primary, p)).toBeNull();
  thumbs.lifts(9);
  expect(input.rest).toBeNull();
  core.step();
  expect(route.down(primary, p)).toBeNull();
  const boundOnly = refresh();
  expect(route.down(primary, p)).toBeNull();
  submit(boundOnly);
  const fresh = route.down(primary, p)!;
  core.setWindow({ ...win, name: null, width: win.width * 2, height: win.height * 2 });
  expect(fresh(primary, p, target(boundOnly.page, control.id))).toBeNull();
  expect(picks(core)).toEqual([]);
});

it('never completes a tap through a hidden surface or an intervening ordinary binding', () => {
  const { core, input, landing, route, surface, press, lift, refresh, submit } = ride(125);
  const p = centre(target(landing.page, 'card:1').hit);
  press(primary, p);
  expect(input.rest?.id).toBe('card:1');
  surface.visible = false;
  expect(lift(primary, p, 0)).toBeNull();
  surface.visible = true;
  submit(refresh());
  press(primary, p);
  expect(input.rest?.id).toBe('card:1');
  input.mixed = true;
  const stock = refresh();
  expect(stock.route).toBe('ordinary');
  expect(route.down(second, p)).toBeNull();
  expect(lift(primary, p, 0)).toBeNull();
  expect(seen(core)).toEqual([]);
  expect(picks(core)).toEqual([]);
});

it('does not intercept the controller warning or revive a contact after resume', () => {
  const { core, route, landing, input, press, lift } = ride(100);
  const p = centre(target(landing.page, 'card:2').hit);
  press(primary, p);
  expect(input.rest?.id).toBe('card:2');
  core.setControllerLost(true);
  input.taps.drop();
  expect(core.screen().id).toBe('controller_lost');
  expect(route.down(primary, p)).toBeUndefined();
  expect(core.act('run.ctrl.lost_resume')).toBe('screen');
  expect(lift(primary, p, 0)).toBeNull();
  expect(route.down(primary, p)).toBeNull();
  expect(picks(core)).toEqual([]);
  expect(seen(core)).toEqual([]);
});

it('leaves both ordinary confirmation buttons to the Banish prompt without spending on Cancel', () => {
  const { core, route, landing, press, lift } = ride(125);
  const before = structuredClone(core.state()!.charges);
  const tool = target(landing.page, 'run.card.tool_banish'), point = centre(tool.hit);
  const pending = route.down(primary, point)!;
  press(primary, point);
  expect(lift(primary, point, 0)).toBe(tool.id);
  expect(pending(primary, point, tool)).toBeNull();
  core.step();
  expect(core.act('card:0')).toBe('input');
  core.step();
  expect(core.screen().id).toBe('banish_confirm');
  const { id: screen, moment } = core.screen(), lay = core.layout();
  const source = formMoment(screen, moment!, lay.family, core.store.textSizePct());
  const get = (m: string) => layoutFile(screen, m, lay.family, landing.file.text_scale);
  const laid = overRide(bound(screen, get(source), core.state(), core.ui(), true, get, core.view(), core.flashing()));
  const prompt = compose(laid, lay, { overScene: true, nameOf, words, shut: core.shut, scroll: {},
    deviceScale: core.window().deviceScale, cut: id => !!COMMITTED.parts[id],
    iconWidth: (id, h) => iconWidth(COMMITTED, id, h), well: (id, r) => wellOf(COMMITTED, id, r) });
  for (const id of ['run.card.banish_confirm', 'run.card.cancel']) {
    const c = target(prompt, id), p = centre(c.hit);
    expect(at(prompt, p)?.id).toBe(id);
    expect(route.down(primary, p)).toBeUndefined();
    expect(route.down(second, p)).toBeUndefined();
    expect(core.handRest(c)).toBe(false);
  }
  expect(core.act('run.card.cancel')).toBe('input');
  core.step();
  expect(core.state()!.charges).toEqual(before);
  expect(picks(core)).toEqual([]);
});

it('gives an invisible submission neither a landing nor lesson credit on a separate choice', () => {
  const { core, landing, route, surface } = ride(100, false);
  surface.visible = true;
  const card = target(landing.page, 'card:0');
  expect(route.down(primary, centre(card.hit))).toBeNull();
  expect(core.act(card.id)).toBe('input');
  advance(core, () => core.state()!.run.overlay?.kind !== 'hand');
  expect(picks(core)).toEqual([0]);
  expect(seen(core)).toEqual([]);
});
