// Tablet, second earned hand. In particular, the press arrives AFTER
// controlAt has composed and sealed a picture. That is not an unbound host.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, releaseHand, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { armMerlon } from '../../src/app/hand-merlon';
import { restData } from '../../src/app/hand-moment/data';
import { TapWatch } from '../../src/app/inputs/tap';
import { playerStick } from '../../src/app/inputs/touch';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { cardTold } from '../../src/sim/cards/told';
import { STEER_GRID } from '../../src/sim/contract/inputs';
import { stepHz, ticksOf } from '../../src/sim/contract/ticks';
import type { HandOverlay } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { coins, count, healthVars, named, xpShare } from '../../src/ui/bind';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { PANE } from '../../src/ui/binders/hand-detail';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines, partnerItems, partnerLine } from '../../src/ui/card-lines';
import { pctOf } from '../../src/ui/chest-extras';
import { compose, type ComposeOptions, type Composed, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import input from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout } from '../../src/ui/layouts';
import { textScales, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const family = 'ipad', scale = Math.max(...textScales()), pct = pctOf(scale);
const forms = formsOf();
beforeAll(async () => {
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
});

const rows = (p: Composed) => p.controls.filter(t => t.id.startsWith('card:') && t.name !== PANE);
const bay = (p: Composed) => p.controls.find(t => t.name === PANE)!;
const targets = (p: Composed) => p.controls.map(t => [t.name, t.id, t.enabled, t.unseen, t.drawn, t.hit]);
const centre = (r: Rect) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width &&
  a.y < b.y + b.height && b.y < a.y + a.height;
const ink = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const picks = (c: Core) => c.replay()!.inputs.flatMap(i => i.type === 'pick' ? [i.position] : []);
const seen = (c: Core) => c.ui().lessonsSeen?.filter(k => k === FIRST_CARD || k === CARD_TOOLS) ?? [];
const visible = { visible: () => true, render: (p: Composed) => p };
type Frame = Parameters<typeof armMerlon>[0];
type Reader = ReturnType<typeof armMerlon>;

function bind(core: Core, contact: Frame['contact'] = null): Frame {
  const state = core.state()!, screen = core.screen(), ui = core.ui(), layout = core.layout();
  const size = core.store.textSizePct();
  const sibling = (m: string) => loadedLayout(screen.id, m, layout.family, size);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
  const view = core.view(), flashing = core.flashing();
  const carried = overRide(bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing));
  const options: ComposeOptions = { words, nameOf, scroll: {}, overScene: true, deviceScale: core.window().deviceScale,
    cut: part => !!COMMITTED.parts[part], well: (part, r) => wellOf(COMMITTED, part, r),
    iconWidth: (part, h) => iconWidth(COMMITTED, part, h), shut: core.shut };
  return { core, screen, layout, state, ui, room, carried, options, view, flashing, contact,
    held: forms.state(layout.family, size) === 'held' };
}

// The kit gate and visible synchronous return are modeled, not a browser.
// Keep only the page and receipt, never the depth-tagged hosts for rebinding.
function picture(f: Frame, read?: Reader) {
  const { core, layout, screen, options, room, carried } = f;
  const nested = () => JSON.stringify([f.state, f.ui, layout, room.file, carried, f.contact]);
  const before = nested(), laid = read ? read(f) : carried;
  expect(nested()).toBe(before);
  const key = JSON.stringify([screen, false, layout, core.store.textSizePct(), options.scroll, core.saveStands(), laid.elements]);
  const seal = core.prepareHand(room.file, laid);
  const page = compose(laid, layout, options);
  const kitHolds = (p: Composed, k: string) => f.held && p === page && k === key;
  const frame = kitHolds(page, key) ? seal?.(page) ?? null : null;
  return { page, key, frame, laid, changed: laid !== carried };
}
type Picture = ReturnType<typeof picture>;
function show(shot: Picture) {
  expect(shot.frame).not.toBeNull();
  shot.frame!.submit(shot.page, visible);
  return shot;
}
function refresh(c: Core, prior: Picture) {
  const f = bind(c), next = picture(f);
  return prior.key === next.key && prior.frame?.current(f.room.file, prior.page) ? prior : next;
}
function hit(page: Composed, p: { x: number; y: number }) {
  return [...page.controls].reverse().find(t => !t.unseen && t.enabled && p.x >= t.hit.x && p.y >= t.hit.y &&
    p.x < t.hit.x + t.hit.width && p.y < t.hit.y + t.hit.height) ?? null;
}

function settle(c: Core, no: number): HandOverlay {
  const s = c.state()!;
  for (let i = 0; i < handLimit(); i++) {
    const h = s.run.overlay;
    if (h?.kind === 'hand' && h.handNo === no && !s.run.frozen && s.run.gateTick >= h.inputFrom &&
        c.ui().handMoment?.name === 'rest') return h;
    if (no > FIRST && !h && !s.run.pause) {
      const here = s.rider.pos;
      let distance = Infinity, x = 0, y = 0;
      for (const { pos } of s.field.gems) {
        const dx = pos.x - here.x, dy = pos.y - here.y, d = Math.hypot(dx, dy);
        if (!d || d >= distance) continue;
        distance = d;
        x = Math.round(dx / d * STEER_GRID) + 0;
        y = Math.round(dy / d * STEER_GRID) + 0;
      }
      c.steer(x, y);
    }
    if (!c.step()) break;
  }
  throw new Error('No settled hand ' + no);
}
function earn() {
  const c = createCore({ window: windowOf(family), handMoment: true, seed: SEED });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  stepTo(c, HAND_STANDARD.id);
  settle(c, FIRST);
  const first = show(picture(bind(c)));
  expect(first.page.items.filter(ink).filter(i => clean(i.text) === words(FIRST_CARD))).toHaveLength(1);
  expect(seen(c)).toEqual([]);
  expect(c.act(rows(first.page)[0]!.id)).toBe('input');
  const hand = settle(c, FIRST + 1);
  c.steer(0, 0);
  expect(c.replay()!.inputs.some(i => i.type === 'steer' && (i.x || i.y))).toBe(true);
  expect(picks(c)).toEqual([0]);
  expect(seen(c)).toEqual([FIRST_CARD]);
  expect(hand.cards).toHaveLength(settingNumber('hand_size'));
  expect(c.ui().handOpen).toBe(0);
  return { c, hand, taps: new TapWatch() };
}
type Ride = ReturnType<typeof earn>;
const account = ({ c, hand }: Ride) => JSON.stringify([hand, c.state()!.charges, c.state()!.build, picks(c), seen(c)]);

function down({ c, taps }: Ride, at: number) {
  const shown = show(picture(bind(c)));
  const pointer = 1, p = centre(rows(shown.page)[at]!.hit);
  expect(c.pressed(p)).toBe(true);
  c.setRideDevice('touch');
  let last = refresh(c, shown);
  expect(last.page).toBe(shown.page);
  const under = hit(last.page, p)!;
  expect(under).toBe(rows(last.page)[at]);
  expect(c.handRest({ id: under.id, name: under.name })).toBe(true);
  const along = (p.x - under.drawn.x) / under.drawn.width;
  taps.begin({ pointer, id: under.id, screen: c.screen().id + '/' + c.screen().moment, ...p, along });
  const rest = { pointer, id: under.id, enabled: under.enabled };
  const tap = taps.waiting(pointer)!;
  const current = () => bind(c, { rest, tap: taps.waiting(pointer), previous: last.page });
  const landing = current();
  expect(platesOf(landing.carried.elements)[0]!.lines[0]!.depth).toBeUndefined();
  expect(landing.ui.handDetail ?? null).toBeNull();
  const read = armMerlon(landing);
  expect(read(landing)).toBe(landing.carried);
  const stick = playerStick(name => c.store.setting(name));
  stick.fit(c.layout().scale * c.window().deviceScale);
  function move(point: typeof p) {
    return taps.stays(pointer, point.x, point.y, (dx, dy) => stick.rests(dx, dy));
  }
  function draw() {
    const f = current();
    expect(f.contact!.rest).toBe(rest);
    if (taps.waits(pointer)) expect(f.contact!.tap).toBe(tap);
    const shot = picture(f, read);
    last = show(shot);
    return shot;
  }
  function lift(seconds: number, end: typeof p | null = p) {
    if (end) move(end);
    const result = releaseHand(c, taps, rest, pointer, end !== null, seconds, point => {
      last = refresh(c, last);
      return hit(last.page, point);
    }, end);
    expect(taps.waiting(pointer)).toBeNull();
    if (result) expect(result).toBe(tap);
    return result && c.act(result.id, result.along);
  }
  return { shown, draw, read, move, lift, current, p };
}
function take(ride: Ride, at: number) {
  const { c, hand } = ride;
  const before = account(ride);
  if (c.ui().handOpen !== at) {
    expect(down(ride, at).lift(0)).toBe('screen');
    expect(c.step()).toBe(true);
    expect(c.ui().handOpen).toBe(at);
    expect(account(ride)).toBe(before);
  }
  expect(down(ride, at).lift(0)).toBe('input');
  for (let i = 0; i < handLimit() && c.state()!.run.overlay === hand; i++) if (!c.step()) break;
  expect(picks(c)).toEqual([0, at]);
  expect(seen(c)).toEqual([FIRST_CARD, CARD_TOOLS]);
}

function checkRead({ c, hand }: Ride, shot: Picture, at: number) {
  const { page, laid } = shot, state = c.state()!, pane = bay(page);
  expect(shot.changed).toBe(true);
  expect(pane.id).toBe('card:' + c.ui().handOpen);
  expect(laid.elements.some(e => !e.hidden && e.name.startsWith('detail '))).toBe(false);
  const text = page.items.filter(ink), labels = (r: Rect) => text.filter(i => meets(i.rect, r)).map(i => clean(i.text));
  const card = hand.cards[at]!, { item, kind, rank, isNew } = card;
  const said = labels(pane.drawn), mount = cardTold(state, card).mount, partner = partnerLine(kind, item);
  const facts = [nameOf(item!), isNew ? words('run.card.rank_new') : words('run.card.rank_change', { from: rank - 1, to: rank })];
  for (const line of bodyLines(kind, item, rank, state.meta.level.land)) facts.push(words(line.key, line.vars));
  if (mount) facts.push(words('card.mutation.stage', { n: mount.stage }), words('card.mutation.' + mount.id + '.name'),
    words('card.mutation.' + mount.id + '.line'));
  if (partner) facts.push(words('run.card.partner_evo'), words(partner.key, partner.vars));
  for (const fact of facts) expect(said).toContain(clean(fact));
  const parts = named(laid.elements, PANE)!.children!;
  expect(parts.flatMap(e => e.picture ? [itemOf(e.picture)] : []).sort()).toEqual([item, ...partnerItems(kind, item)].sort());
  expect(parts.flatMap(e => e.children ?? []).filter(p => p.part === 'pips' && p.state?.includes('filled'))).toHaveLength(rank);
  expect(pane.over.filter(ink).map(i => clean(i.text))).toEqual(handCards(laid.elements)[at]!.children!
    .filter(e => !e.hidden && e.name.startsWith('badge ')).map(e => clean(words(e.text_key!))));
  const all = rows(page);
  expect(all).toHaveLength(hand.cards.length);
  for (const [i, row] of all.entries()) {
    expect(labels(row.drawn)).toContain(clean(nameOf(hand.cards[i]!.item!)));
    expect(hit(page, centre(row.hit))).toBe(row);
    expect(Math.min(row.hit.width, row.hit.height)).toBeGreaterThanOrEqual(input.floors.finger_pt * c.layout().pxPerUnit);
  }
  const lesson = page.items.find(i => i.kind === 'rect' && i.piece?.part === 'plate.lesson')!.rect;
  expect(labels(lesson)).toContain(words(CARD_TOOLS));
  for (const t of page.controls) for (const r of [t.drawn, t.hit, ...t.over.map(i => i.rect)]) expect(meets(lesson, r)).toBe(false);
  const hud = [words('run.hud.health', healthVars(state.rider)), words('run.hud.level', { run_level: state.xp.level }),
    words('run.hud.gold', { gold: coins(state.gold.collected) }), words('run.hud.kills', { kills: count(state.stats.kills) })];
  for (const label of hud) expect(text.map(i => clean(i.text))).toContain(clean(label));
  expect(named(laid.elements, 'experience bar fill')!.amount).toBe(state.xp.handQueue.length ? 1 : xpShare(state));
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  for (const id of ['reroll', 'hold', 'banish', 'skip'] as const) {
    const tool = page.controls.find(t => t.name === 'tool ' + id)!;
    expect(labels(tool.drawn)).toContain(id === 'skip' ? clean(words('run.card.tool_skip_xp', { xp })) : String(state.charges[id]));
  }
  console.log('Tower', JSON.stringify({ at, item, rank, mount, said, tags: pane.over.filter(ink).map(i => i.text),
    hud, lesson, xp, charges: state.charges, targets: targets(page), scale, unit: c.layout().pxPerUnit,
    text: text.filter(i => meets(i.rect, pane.drawn)).map(i => [i.text, i.sizePx, i.rect]) }));
}

it('reads each earned selector after the hit refresh without moving or choosing the open card', () => {
  const ride = earn(), { c } = ride, before = account(ride);
  const seconds = restData().longPressS, steps = ticksOf(seconds);
  for (const at of [1, 2, 0]) {
    const finger = down(ride, at);
    for (let n = 1; n < steps; n++) {
      c.handRested(n / stepHz());
      expect(c.step()).toBe(true);
    }
    expect(finger.draw().changed).toBe(false);
    // Page time can win before the next step; steps alone can win too.
    if (at === 1) c.handRested(seconds);
    else expect(c.step()).toBe(true);
    expect(c.ui().handDetail).toEqual({ card: at });
    const open = finger.draw();
    expect(targets(open.page)).toEqual(targets(finger.shown.page));
    checkRead(ride, open, at);
    expect(c.step()).toBe(true);
    const next = finger.draw();
    expect(next.changed).toBe(true);
    expect(targets(next.page)).toEqual(targets(finger.shown.page));
    expect(finger.lift(seconds)).toBeNull();
    expect(c.ui().handDetail).toBeNull();
    expect(c.ui().handOpen).toBe(0);
    expect(account(ride)).toBe(before);
  }
  take(ride, 1);
});

it('drops a slipped tap permanently and isolates cancellation from the next press on the same pointer', () => {
  const ride = earn(), { c } = ride, before = account(ride), seconds = restData().longPressS;
  const finger = down(ride, 1);
  c.handRested(seconds);
  const open = finger.draw();
  expect(open.changed).toBe(true);
  expect(finger.move(centre(rows(open.page)[2]!.hit))).toBe(false);
  expect(finger.move(finger.p)).toBe(false);
  const slid = finger.current();
  expect(finger.read(slid)).toBe(slid.carried);
  expect(c.ui().handDetail).toEqual({ card: 1 });
  expect(finger.lift(seconds)).toBeNull();
  const next = down(ride, 1);
  c.handRested(seconds);
  const current = next.current();
  expect(finger.read(current)).toBe(current.carried);
  expect(armMerlon(current)(current)).toBe(current.carried);
  expect(next.draw().changed).toBe(true);
  expect(next.lift(seconds, null)).toBeNull();
  expect(account(ride)).toBe(before);
  take(ride, 1);
});

it('respects a real focus switch on either side of the threshold and keeps the next pick separate', () => {
  const ride = earn(), { c } = ride, before = account(ride), seconds = restData().longPressS;
  const early = down(ride, 1);
  c.handFocus(rows(early.shown.page)[2]!);
  expect(c.ui().handOpen).toBe(2);
  expect(early.lift(seconds / 2)).toBeNull();
  expect(account(ride)).toBe(before);
  c.handFocus(null);
  const late = down(ride, 1);
  c.handRested(seconds);
  const open = late.draw();
  expect(open.changed).toBe(true);
  c.handFocus(rows(open.page)[0]!);
  const focus = late.current();
  expect(late.read(focus)).toBe(focus.carried);
  expect(c.ui().handFocus).toEqual({ card: 0 });
  expect(late.lift(seconds)).toBeNull();
  expect(account(ride)).toBe(before);
  c.handFocus(null);
  take(ride, 1);
});

it('invalidates the submitted view and the armed reader on a same size tablet turn', () => {
  const ride = earn(), { c } = ride, before = account(ride);
  const finger = down(ride, 1);
  c.handRested(restData().longPressS);
  const held = finger.draw(), old = finger.current();
  expect(held.changed).toBe(true);
  expect(finger.lift(restData().longPressS, null)).toBeNull();
  c.setWindow(windowOf(family));
  expect(held.frame!.current(old.room.file, held.page)).toBe(false);
  for (let n = 0; n < handLimit() && c.layout() === old.layout; n++) if (!c.step()) break;
  expect(c.layout()).not.toBe(old.layout);
  settle(c, FIRST + 1);
  const now = bind(c, old.contact);
  expect(finger.read(now)).toBe(now.carried);
  expect(account(ride)).toBe(before);
  take(ride, 1);
});
