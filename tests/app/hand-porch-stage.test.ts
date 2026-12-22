// Earn the first deal and use the held PC125 owner called by game.refresh.
// The display is synchronous. No DOM, renderer or texture-residency claim.
import '../ui/fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { formsOf } from '../../src/app/forms';
import { handPressKey } from '../../src/app/hand-baton';
import { handPortico } from '../../src/app/hand-portico';
import type { HandFrame } from '../../src/app/hand-submit';
import { Focus } from '../../src/app/inputs/intents';
import { keyIntent, ownKeys, QUICKS } from '../../src/app/inputs/keyboard';
import { underBanner } from '../../src/app/leave-banner';
import { LiftChoice } from '../../src/app/lift-choice';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { cardTold } from '../../src/sim/cards/told';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom, handRoomPct } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { bodyLines } from '../../src/ui/card-lines';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, clearOf, lay, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import { loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { capsOf, lineBase, paintedClear } from '../../src/ui/strip-words';
import { blockRect, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from './helpers';

const family = 'computer', pct = 125, code = 'Enter';
const pair = [FIRST_CARD, CARD_TOOLS];
const forms = formsOf();
beforeAll(async () => {
  await forms.hold(family, pct);
  expect(forms.state(family, pct)).toBe('held');
});

function deal(c: Core) {
  const h = c.state()?.run.overlay;
  return h?.kind === 'hand' ? h : null;
}
const seen = (c: Core) => (c.ui().lessonsSeen ?? []).filter(k => pair.includes(k));
function until(c: Core, ready: () => boolean) {
  const limit = handLimit();
  for (let i = 0; i < limit && !ready(); i++) c.step();
  expect(ready()).toBe(true);
}
function earn() {
  const c = createCore({ window: windowOf('wide'), seed: SEED, handMoment: true, forms: forms.state });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true });
  c.setRideDevice('keys');
  toHand(c);
  until(c, () => !!deal(c) && c.ui().handMoment?.name === 'rest' && !c.state()!.run.frozen
    && !c.state()!.run.pause && c.state()!.run.gateTick >= deal(c)!.inputFrom);
  expect([c.layout().family, c.store.textSizePct(), c.ui().lesson?.device, deal(c)?.handNo,
    deal(c)?.op, deal(c)?.cards.length, seen(c)]).toEqual([family, pct, 'keys', FIRST, FIRST, 3, []]);
  expect(firstHandLesson(c.state()!, c.ui())?.keys).toEqual(pair);
  return c;
}

type Picture = { page: Composed; frame: HandFrame; source: LayoutFile; laid: LayoutFile };
function owner(core: Core) {
  const focus = new Focus(), lifts = new LiftChoice();
  let current: Picture | null = null;
  function draw(): Picture {
    const screen = core.screen(), state = core.state()!, layout = core.layout(), ui = core.ui();
    const view = core.view(), flashing = core.flashing();
    expect(forms.state(layout.family, core.store.textSizePct())).toBe('held');
    const get = (id: string, m: string) => loadedLayout(id, m, layout.family, pct);
    const sibling = (m: string) => get(screen.id, m);
    const room = roomUnderBanner(screen.id, sibling(screen.moment!)!, screen.moment, core.banner(), sibling);
    const file = bound(screen.id, room.file, state, ui, !core.fixed(), room.sibling, view, flashing);
    const carried = overRide(underBanner(screen.id, core.saveStands(), file, get)!);
    const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
      scroll: {}, shut: core.shut, cut: p => COMMITTED.parts[p] !== undefined,
      well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
    const input = { core, screen, state, layout, ui, room, carried, view, flashing, options, contact: null };
    const keyOf = (host: LayoutFile) => JSON.stringify([screen, false, layout, pct, options.scroll,
      core.saveStands(), host === room.file ? 0 : host.elements]);
    const laid = handPortico(input);
    const key = keyOf(laid);
    const seal = core.prepareHand(room.file, laid);
    expect(key).not.toContain('carried hand lesson/');
    const page = compose(laid, layout, options);
    const frame = seal?.(page);
    if (!frame) throw new Error('No receipt for the earned keyboard deal');
    current = { source: room.file, laid, page, frame };
    focus.sees(screen);
    focus.on(screen, page.controls);
    expect(frame.current(room.file, page)).toBe(true);
    return current;
  }
  function tell() {
    const all = current!.page.controls, id = focus.peek(core.screen(), all);
    const target = all.find(t => t.id === id && t.enabled && !t.unseen)!;
    expect(target.id).toMatch(/^card:/);
    core.handFocus(target);
    return target.id;
  }
  const handKey = () => handPressKey(core.screen(), core.state()!.run.overlay);
  function press() {
    expect(core.pressed()).toBe(true);
    expect(keyIntent(code, 'hand', false, core.bindings())?.kind).toBe('confirm');
    const id = tell();
    lifts.press(code, id, handKey());
    expect(lifts.holds(code)).toBe(true);
    return id;
  }
  function release(id: string) {
    expect(lifts.lift(code, handKey())).toBe(id);
    expect(core.pressed()).toBe(true);
    expect(tell()).toBe(id);
    lifts.clear();
    focus.press(core.screen(), id);
    expect(core.act(id)).toBe('input');
    until(core, () => deal(core)?.handNo !== FIRST);
    expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => 'card:' + i.position)).toEqual([id]);
  }
  return { draw, tell, press, release };
}

function submit({ source, frame, page }: Picture, delivered: boolean) {
  expect(frame.current(source, page)).toBe(true);
  const calls: Composed[] = [];
  frame.submit(page, { visible: () => true, render(p) { calls.push(p); return delivered ? p : null; } });
  expect(calls).toHaveLength(1);
  expect(calls[0]).toBe(page);
}

const foot = (r: Rect) => r.y + r.height;
const mid = (r: Rect) => r.x + r.width / 2;
const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && foot(a) <= foot(b);
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const lit = (i: Item): i is Extract<Item, { kind: 'text' }> => i.kind === 'text'
  && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0 && (!i.clip || inside(i.rect, i.clip));
function pieces(items: Item[], ...names: string[]) {
  return items.flatMap(i => i.kind !== 'text' && i.piece && names.includes(i.piece.part)
    && i.alpha > 0 && i.rect.width > 0 && i.rect.height > 0 && (!i.clip || inside(i.rect, i.clip))
    ? [{ piece: i.piece, rect: i.rect }] : []);
}
function hard({ piece, rect }: ReturnType<typeof pieces>[number]) {
  const d = lay(COMMITTED, piece, rect);
  const trim = paintedClear(d, rect, clearOf(COMMITTED, piece, rect) ?? (d.kind === 'slices'
    ? { kind: 'plate', left: d.cut.left * d.scale, right: d.cut.right * d.scale } : { kind: 'piece' }))?.paint;
  if (!trim) throw new Error('Missing painted bounds: ' + piece.part);
  return { top: rect.y + trim.top, bottom: foot(rect) - trim.foot };
}

function inspect(c: Core, { page, laid }: Picture) {
  const state = c.state()!, hand = deal(c)!, layout = c.layout(), { items, controls } = page;
  const unit = unitsPerPt(layout.family) * layout.pxPerUnit, rule = inputs.rule;
  const box = ([x, y, width, height]: number[]) => blockRect(layout, { x, y, width, height });
  const ink = items.filter(lit);
  const textIn = (r: Rect) => ink.filter(i => inside(i.rect, r)).map(i => clean(i.text));
  const target = (id: string) => {
    const found = controls.filter(t => t.id === id && !t.unseen && t.enabled && inside(t.drawn, layout.safe));
    expect(found, id).toHaveLength(1);
    return found[0]!;
  };
  const cards = hand.cards.map((_, i) => target('card:' + i));
  expect(controls.filter(t => t.id.startsWith('card:') && !t.unseen)).toHaveLength(3);
  const lesson = (n: number) => loadedLayout('teach_captions', HAND_MOMENTS.first, family, n)!;
  const minimum = handRoom(lesson(handRoomPct()))!;
  expect(minimum).toBeGreaterThan(0);
  const plates = pieces(items, 'plate.lesson');
  for (const k of pair) expect(ink.filter(i => clean(i.text) === words(k)), k).toHaveLength(1);
  const first = plates.filter(p => textIn(p.rect).includes(words(FIRST_CARD)));
  expect(first).toHaveLength(1);
  const fixed = platesOf(lesson(pct).elements).find(p => p.lines.some(l => l.text_key === FIRST_CARD))!;
  expect(first[0]!.rect).toEqual(box(fixed.plate.box!));
  const tags = cards.flatMap(t => {
    const ribbons = pieces(t.over, 'ribbon.card');
    expect(ribbons.length, t.id).toBeGreaterThan(0);
    return ribbons;
  });
  // Native clearance is in family units, to the fixed plate box, not in points or hit-target space.
  const room = (Math.min(...tags.map(t => t.rect.y)) - foot(first[0]!.rect)) / layout.pxPerUnit;
  expect.soft(room, 'FIRST_CARD to nearest visible tag, versus native Text 100').toBeGreaterThanOrEqual(minimum);
  const tag = Math.min(...tags.map(t => hard(t).top));
  const slots = pieces(items, 'slot.hud', 'slot.hud.final').map(hard);
  expect(slots.length).toBeGreaterThan(0);
  expect.soft((tag - Math.max(...slots.map(p => p.bottom))) / unit).toBeGreaterThanOrEqual(rule.rows_clear_pt);

  const cap = (key: string) => (c.bindings().keyboard?.[key] ?? ownKeys()[key])!.find(Boolean);
  for (const [i, card] of hand.cards.entries()) {
    const cell = cards[i]!.drawn, shown = textIn(cell);
    const effect = bodyLines(card.kind, card.item, card.rank, state.meta.level.land)[0]!;
    expect.soft(shown, 'choice ' + i).toEqual(expect.arrayContaining([
      nameOf(card.item!), clean(words(effect.key, effect.vars)), cap(QUICKS[i]!),
    ]));
    const mount = cardTold(state, card).mount;
    if (mount) {
      const gain = words('run.card.mutation_line', { stage: words('card.mutation.' + mount.id + '.name') });
      expect.soft(ink.some(t => clean(t.text) === clean(gain) && mid(t.rect) >= cell.x
        && mid(t.rect) <= cell.x + cell.width), 'mount on choice ' + i).toBe(true);
    }
  }
  const bank = (['reroll', 'hold', 'banish', 'skip'] as const).map(id => {
    const cell = target('run.card.tool_' + id).drawn;
    const inColumn = (p: { rect: Rect }) => mid(p.rect) >= cell.x && mid(p.rect) <= cell.x + cell.width
      && foot(p.rect) >= cell.y && p.rect.y <= foot(cell);
    const badges = pieces(items, id === 'skip' ? 'badge.count.wide' : 'badge.count').filter(inColumn);
    const caps = pieces(items, 'key.square', 'key.wide').filter(inColumn);
    expect(badges, id).toHaveLength(1);
    expect(caps, id).toHaveLength(1);
    expect(pieces(items, 'button.round.gold', 'button.round.iron', 'button.round.lit').filter(inColumn), id).toHaveLength(1);
    const value = id === 'skip' ? words('run.card.tool_skip_xp',
      { xp: Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id]);
    expect.soft(textIn(badges[0]!.rect), id).toContain(clean(value));
    expect.soft(textIn(caps[0]!.rect), id).toContain(cap(id));
    return { bottom: hard(caps[0]!).bottom, top: hard(badges[0]!).top };
  });
  const titles = ink.filter(i => i.text === words('run.card.title'));
  expect(titles).toHaveLength(1);
  const title = titles[0]!, size = capsOf(title.sizePx, title.weight)!;
  expect(size).toBeGreaterThan(0);
  expect(title.fit ?? 1).toBe(1);
  const base = title.caps || title.ink ? Math.round(title.rect.y + (title.rect.height + size) / 2) : lineBase(title, 1);
  expect(base).not.toBeNull();
  const upper = (base! - size - (title.lift ?? 0)) / unit;
  const lower = (layout.heightPx - Math.max(...bank.map(t => t.bottom))) / unit;
  expect.soft(Math.min(upper, lower)).toBeGreaterThanOrEqual(layout.insetsPx.bottom / unit + rule.inset_plus_pt);
  expect.soft(Math.abs(upper - lower), '038: title ink vs tool caps (pt)').toBeLessThanOrEqual(rule.within_pt);
  const pills = pieces(items, 'pill.dark').filter(p =>
    textIn(p.rect).includes(clean(words('run.hud.level', { run_level: state.xp.level }))));
  const strip = laid.elements.find(e => !e.hidden && e.name === 'detail strip' && e.box);
  expect.soft(pills, 'painted level pill').toHaveLength(1);
  expect.soft(strip, 'focused card detail strip').toBeDefined();
  if (!strip || pills.length !== 1) return;
  const detail = box(strip.box!);
  expect(items.some(i => i.kind === 'rect' && i.alpha > 0 && i.fill && i.fill.alpha > 0
    && inside(i.rect, detail) && inside(detail, i.rect))).toBe(true);
  expect(textIn(detail).length).toBeGreaterThan(0);
  const above = (tag - hard(pills[0]!).bottom) / unit;
  const below = (Math.min(...bank.map(t => t.top)) - foot(detail)) / unit;
  expect(Math.min(above, below)).toBeGreaterThan(0);
  expect(Math.abs(above - below), '038: pill to tags vs detail strip to counts (pt)').toBeLessThanOrEqual(rule.within_pt);
}

it('The earned PC125 opening keeps its lesson clearance and both margins through a held keyboard choice', () => {
  const c = earn(), live = owner(c);
  live.draw();
  live.tell();
  const opening = live.draw();
  submit(opening, true);
  const id = live.press();
  const held = live.draw();
  submit(held, true);
  const targets = (p: Picture) => p.page.controls.map(t => [t.id, t.enabled, t.unseen, t.drawn, t.hit]);
  expect(targets(held)).toEqual(targets(opening));
  expect(seen(c)).toEqual([]);
  inspect(c, held);
  live.release(id);
  expect(seen(c)).toEqual(pair);
});

it('A prepared opening whose display returns no picture earns neither lesson at close', () => {
  const c = earn(), live = owner(c);
  live.draw();
  live.tell();
  submit(live.draw(), false);
  expect(seen(c)).toEqual([]);
  expect(c.act('card:0')).toBe('input');
  until(c, () => deal(c)?.handNo !== FIRST);
  expect(seen(c)).toEqual([]);
});
