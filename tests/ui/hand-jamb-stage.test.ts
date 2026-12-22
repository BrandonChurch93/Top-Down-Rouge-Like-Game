// Detached outer composition. Test only the three measured frame rectangles;
// never draw the file's sample contents in place of a dealt card.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { settingNumber } from '../../src/data/index';
import { healthVars } from '../../src/ui/bind';
import { iconWidth } from '../../src/ui/beside';
import { bound, capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { ringAt } from '../../src/app/focus-ring';
import rules from '../../src/data/ui/rules.json';
import styles from '../../src/data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import type { CreditStamp } from '../../src/ui/binders/g2/hand-credit';
import { reserveHandJamb } from '../../src/ui/binders/g2/hand-jamb';
import type { HandToolInput } from '../../src/ui/binders/g2/hand-quote';
import { capsOf, lineBase } from '../../src/ui/strip-words';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
type Core = ReturnType<typeof makeCore>;
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const wait = settingNumber('level_up_long_press_s');
const ink = (items: Item[]) => items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);

function opening() {
  const c = makeCore('phoneSideways');
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  const file: LayoutFile = JSON.parse(readFileSync(
    'src/ui/laid/level_up/hand_standard_sideways_phone_t150.json', 'utf8'));
  return { c, file };
}

function stamp(c: Core, source: LayoutFile): CreditStamp {
  const state = c.state()!, h = state.run.overlay, f = c.ui().handMoment;
  if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
  return { ride: state, window: c.layout(), screen: c.screen().id, moment: c.screen().moment,
    source, scale: c.store.textSizePct() / 100, handNo: h.handNo, op: h.op, cards: h.cards.slice(),
    before: f?.before ?? null, by: f?.by ?? null, chosen: f?.chosen ?? null,
    frame: f?.name ?? null, step: f?.step ?? null, steps: f?.steps ?? null, swap: f?.parts.swap ?? null };
}

function frame(c: Core, file: LayoutFile, input: HandToolInput) {
  const reservation = reserveHandJamb(file, c.state()!, c.ui(), input, c.layout(), stamp(c, file));
  if (!reservation) throw new Error('No opening reservation');
  const { head, faces, tools, lessons, offer, rise, read } = reservation;
  const frames = faces.map(({ row }) => ({ ...row,
    box: [row.box![0], offer.y + rise, row.box![2], offer.height - rise] }));
  const base = [...head, ...frames, ...tools];
  return { lessons, faces, base, on: read ? [...base, read] : base, reservation };
}

function draw(c: Core, file: LayoutFile, input: HandToolInput = finger) {
  const state = c.state()!, layout = c.layout();
  const saved = structuredClone({ state, file, layout });
  const facts = JSON.stringify(c.ui());
  const { lessons, faces, base, on, reservation } = frame(c, file, input);
  const opts: ComposeOptions = { words, nameOf, overScene: true, deviceScale: c.window().deviceScale,
    cut: part => COMMITTED.parts[part] !== undefined, well: (piece, box) => wellOf(COMMITTED, piece, box),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h), shut: c.shut };
  function render(list: LayoutElement[]) {
    let at = 0;
    const elements = list.map(e => e.role !== 'row' ? e
      : { ...e, name: 'card ' + saidBy(faces[at++].title), children: undefined });
    return compose({ ...file, elements }, layout, opts);
  }
  const page = render(on), bare = render(base);
  expect({ state, file, layout }).toEqual(saved);
  expect(JSON.stringify(c.ui())).toEqual(facts);
  return { page, bare, faces, lessons, on, reservation };
}

it('Holding Reroll at largest type keeps the third dealt frame clear above the home bar', () => {
  const { c, file } = opening(), first = draw(c, file);
  const saved = structuredClone(c.state());
  const button = first.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  expect(button.enabled).toBe(true);
  const { hit, id, enabled } = button, pointer = 1, watch = new TapWatch();
  const end = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.handRest(button)).toBe(true);
  watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...end, along: undefined });
  c.handRested(wait);
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const held = draw(c, file), help = held.page.items.slice(held.bare.items.length);
  const cards = held.page.controls.filter(b => b.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  const k = c.layout().pxPerUnit, clear = inputs.rule.rows_clear_pt * k;
  const cover = help[0].rect, third = cards[2].drawn;
  expect(gap(cover, third), 'Reroll clearance in pixels: ' + JSON.stringify({ cover, third, k }))
    .toBeGreaterThanOrEqual(clear);
  expect(ink(help).join(' ')).toBe(words('menu.remap.reroll') + ' ' + words('run.card.help_reroll'));
  expect(held.page.controls).toEqual(first.page.controls);
  expect(held.bare).toEqual(first.page);
  expect(held.page.items.slice(0, held.bare.items.length)).toEqual(held.bare.items);
  for (const b of held.page.controls) {
    expect(gap(b.drawn, cover)).toBeGreaterThanOrEqual(clear);
    expect(gap(b.hit, cover)).toBeGreaterThanOrEqual(clear);
  }
  const seen = ink(held.page.items);
  expect(seen).toContain(words('run.hud.health', healthVars(c.state()!.rider)));
  expect(seen).toContain(words('run.card.title'));
  expect(held.lessons.map(e => e.text_key)).toEqual([FIRST_CARD]);
  expect(seen.filter(t => t === words(FIRST_CARD))).toHaveLength(1);
  expect(held.faces).toEqual(first.faces);
  expect(held.faces.some(f => f.mount)).toBe(true);
  expect(releaseHand(c, watch, { pointer, id, enabled }, pointer, true, wait, () => button, end)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  expect(draw(c, file).page).toEqual(first.page);
  expect(c.state()).toEqual(saved);
});

it('Both margins balance at painted capitals while all three tags clear the build and every rim keeps focus room', () => {
  const { c, file } = opening();
  const { page, reservation: r } = draw(c, file);
  const { safe, pxPerUnit: k, heightPx, insetsPx } = c.layout();
  const shape = rules.shapes.sideways_phone, { rule, lesson } = inputs;
  const get = (name: string) => r.head.find(e => e.name === name)!.box!;
  const top = (key: string) => {
    const item = page.items.find(i => i.kind === 'text' && i.text === words(key));
    if (item?.kind !== 'text') throw new Error(key);
    expect(item.fit ?? 1).toBe(1);
    const caps = capsOf(item.sizePx, item.weight)!;
    const baseline = item.caps ? Math.round(item.rect.y + item.rect.height / 2 + caps / 2) - (item.lift ?? 0)
      : lineBase(item, 1)!;
    return (baseline - caps) / k;
  };
  const title = top('run.card.title'), hint = top(FIRST_CARD);
  const pill = get('head pill'), shade = get('hint shade');
  const build = r.head.filter(e => /^(weapon|relic) slot /.test(e.name));
  const rowEnd = Math.max(...build.map(e => e.box![1] + e.box![3]));
  const group = page.controls.filter(b => b.id.startsWith('run.card.tool_'));
  expect(group).toHaveLength(inputs.tools.order.length);
  expect(insetsPx.bottom).toBeGreaterThan(0);
  expect(r.open).toEqual(c.ui().handOpen);
  const end = r.offer.y + r.offer.height;
  expect(r.offer.height).toBeGreaterThanOrEqual(178);
  expect(r.offer.width - (r.faces.length - 1) * r.cardGap).toBeGreaterThanOrEqual(686);
  expect(r.offer.y - rowEnd).toBeGreaterThanOrEqual(rule.rows_clear_pt);
  expect(r.offer.y - (shade[1] + shade[3])).toBeGreaterThanOrEqual(lesson.tight_clear_pt);
  expect(shade[1] - pill[1] - pill[3]).toBeGreaterThanOrEqual(lesson.pill_clear_pt);
  const upper = hint - pill[1] - pill[3];
  for (const [i, b] of group.entries()) {
    const { drawn, hit } = b;
    expect(hit).toEqual(drawn);
    expect(hit.height / k).toBeGreaterThanOrEqual(shape.touch_min[1]);
    expect(hit.width / k).toBeGreaterThanOrEqual(shape.touch_min[0]);
    const ring = ringAt(drawn, k);
    const reach = (drawn.y - ring.rect.y + ring.width * 1.5) / k + styles.focus_ring.dark_w;
    expect(r.offer.x - reach).toBeGreaterThanOrEqual(safe.x / k);
    expect(r.offer.x + r.offer.width + reach).toBeLessThanOrEqual((safe.x + safe.width) / k);
    expect(r.rise).toBeGreaterThanOrEqual(reach);
    expect(r.cardGap - reach).toBeGreaterThanOrEqual(shape.gap_min);
    const foot = drawn.y + drawn.height, lower = drawn.y / k - end;
    expect(lower - reach).toBeGreaterThanOrEqual(shape.gap_min);
    expect(foot + reach * k).toBeLessThanOrEqual(safe.y + safe.height);
    expect((heightPx - foot - insetsPx.bottom) / k).toBeGreaterThanOrEqual(rule.inset_plus_pt);
    expect(Math.abs(title - (heightPx - foot) / k)).toBeLessThanOrEqual(rule.within_pt);
    expect(Math.abs(upper - lower)).toBeLessThanOrEqual(rule.within_pt);
    if (i) expect(gap(group[i - 1].drawn, drawn) / k - reach).toBeGreaterThanOrEqual(shape.gap_min);
    const own = page.items.filter(p => p.kind !== 'text' && p.rect.y >= drawn.y
      && p.rect.x >= drawn.x && p.rect.x < drawn.x + drawn.width);
    const badge = own.find(p => p.kind !== 'text' && p.piece?.part.startsWith('badge.count'))!.rect;
    const rim = own.find(p => p.kind !== 'text' && p.piece?.part.startsWith('button.round.'))!.rect;
    expect(badge.y).toBe(drawn.y);
    expect(gap(badge, rim) / k).toBeGreaterThanOrEqual(shape.gap_min);
    expect(rim.y + rim.height).toBe(foot);
  }
});

it('Finger and keyboard keep one set of targets with live charges and the same Skip quote', () => {
  const { c, file } = opening(), first = draw(c, file);
  const state = c.state()!, h = state.run.overlay;
  if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
  const saved = structuredClone(state);
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(h.cost * settingNumber('skip_xp_share')));
  const wanted = [state.charges.reroll, state.charges.hold, state.charges.banish].map(String)
    .concat(words('run.card.tool_skip_xp', { xp }));
  c.setRideDevice('keys');
  const keys = { lastDevice: 'keys', bindings: c.bindings(), ownKeys, capCode } as const;
  const keyboard = draw(c, file, keys);
  expect(keyboard.page.controls).toEqual(first.page.controls);
  expect(keyboard.reservation.offer).toEqual(first.reservation.offer);
  for (const { page, reservation } of [first, keyboard]) {
    expect(reservation.tools.map(t => saidBy(t.children![2]))).toEqual(wanted);
    for (const label of wanted) expect(ink(page.items)).toContain(label);
  }
  const button = keyboard.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  c.handFocus(button);
  const focused = draw(c, file, keys);
  expect(focused.page.controls).toEqual(first.page.controls);
  expect(ink(focused.page.items.slice(focused.bare.items.length)).join(' ')).toContain(words('run.card.help_reroll'));
  c.handFocus(null);
  expect(c.state()).toEqual(saved);
});

it('Measured wide key slots cannot displace a target or hide a badge', () => {
  // A separate binding stress case, not a claim these are the saved keys.
  const { c, file } = opening(), plain = draw(c, file).reservation;
  const keyboard = bound(bound(ownKeys(), 'reroll', 0, 'PageDown'), 'hold', 0, 'Backspace');
  const input = { lastDevice: 'keys', bindings: { ...c.bindings(), keyboard }, ownKeys, capCode } as const;
  const ui = { ...c.ui(), toolKeys: keyboard }, before = structuredClone(keyboard);
  const wide = reserveHandJamb(file, c.state()!, ui, input, c.layout(), stamp(c, file))!;
  expect(wide.tools.map(t => t.box)).toEqual(plain.tools.map(t => t.box));
  const page = compose({ ...file, elements: wide.tools }, c.layout(),
    { words, nameOf, overScene: true, deviceScale: c.window().deviceScale });
  for (const key of ['PageDown', 'Backspace']) expect(ink(page.items)).toContain(key);
  for (const e of wide.tools) {
    const [, , badge, cap] = e.children!;
    const [x, y, w, h] = cap.box!;
    expect(x).toBeGreaterThanOrEqual(0);
    expect(x + w).toBeLessThanOrEqual(e.box![2]);
    expect(y + h).toBe(e.box![3]);
    expect(y - badge.box![1] - badge.box![3]).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt);
  }
  for (const item of page.items) if (item.kind === 'text') expect(item.fit ?? 1).toBe(1);
  expect(keyboard).toEqual(before);
});

it('A stale frame or interruption leaves the source and ride alone', () => {
  const { c, file } = opening(), state = c.state()!, ui = c.ui(), lay = c.layout(), now = stamp(c, file);
  const saved = structuredClone({ state, file, lay });
  expect(reserveHandJamb(null, state, ui, finger, lay, now)).toBeNull();
  expect(reserveHandJamb(file, state, ui, null, lay, now)).toBeNull();
  expect(reserveHandJamb(file, state, ui, finger, structuredClone(lay), now)).toBeNull();
  expect(reserveHandJamb(file, state, ui, finger, lay, { ...now, op: now.op + 1 })).toBeNull();
  expect(reserveHandJamb(file, state, { ...ui, controllerLost: true }, finger, lay, now)).toBeNull();
  expect(reserveHandJamb(file, state, { ...ui, handMode: 'banish' }, finger, lay, now)).toBeNull();
  const stale = structuredClone(file);
  stale.elements.find(e => e.name === 'head plate')!.depth = 'stale';
  expect(reserveHandJamb(stale, state, ui, finger, lay, { ...now, source: stale })).toBeNull();
  expect({ state, file, lay }).toEqual(saved);
});
