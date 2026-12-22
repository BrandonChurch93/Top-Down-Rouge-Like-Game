// One detached generated frame, NOT the carried rail. Only the actual finger
// and the open deal supply the read. A compose isn't a kit or a submission.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { handLimit, makeCore, toHand, windowOf } from '../app/helpers';
import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { healthVars } from '../../src/ui/bind';
import { iconWidth } from '../../src/ui/beside';
import type { CreditStamp } from '../../src/ui/binders/g2/hand-credit';
import { measureHandKeel } from '../../src/ui/binders/g2/hand-keel';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { planHandSeam } from '../../src/ui/binders/g2/hand-seam';
import { handCards } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { words, nameOf } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
type Core = ReturnType<typeof makeCore>;
const source = (): LayoutFile => JSON.parse(readFileSync(
  'src/ui/laid/level_up/hand_standard_sideways_phone.json', 'utf8'));
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const wait = settingNumber('level_up_long_press_s');
const ink = (items: Item[]) => items.flatMap(i =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0 ? [i.text] : []);
const gap = (a: Rect, b: Rect) => Math.max(a.x - b.x - b.width, b.x - a.x - a.width,
  a.y - b.y - b.height, b.y - a.y - a.height);
function stamp(c: Core, source: LayoutFile): CreditStamp {
  const state = c.state()!, h = state.run.overlay, f = c.ui().handMoment;
  if (h?.kind !== 'hand') throw new Error('Expected an earned hand');
  return { ride: state, window: c.layout(), screen: c.screen().id, moment: c.screen().moment,
    source, scale: source.text_scale, handNo: h.handNo, op: h.op, cards: h.cards.slice(),
    before: f?.before ?? null, by: f?.by ?? null, chosen: f?.chosen ?? null,
    frame: f?.name ?? null, step: f?.step ?? null, steps: f?.steps ?? null, swap: f?.parts.swap ?? null };
}
function options(c: Core): ComposeOptions {
  return { overScene: c.state() !== null, deviceScale: c.window().deviceScale, words, nameOf, scroll: {},
    cut: part => COMMITTED.parts[part] !== undefined, well: (piece, box) => wellOf(COMMITTED, piece, box),
    iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h), shut: c.shut };
}

function start(c: Core, file: LayoutFile) {
  const measured = measureHandKeel(structuredClone(file.elements), file, c.state()!, c.ui(), c.layout())!;
  return (now: CreditStamp, opts: ComposeOptions, sweep?: Rect) =>
    measured(c.state()!, c.ui(), c.layout(), now, finger, opts, sweep);
}

function open() {
  const c = makeCore('phoneSideways'), file = source();
  c.setRideDevice('touch');
  toHand(c);
  const state = c.state()!, saved = structuredClone({ state, file });
  const bind = start(c, file);
  function draw() {
    const now = stamp(c, file), opts = options(c), lay = c.layout(), facts = JSON.stringify(c.ui());
    const { on, credit, base, faces } = bind(now, opts)!;
    const laid = { ...file, elements: on };
    const key = JSON.stringify([c.screen(), false, lay, c.store.textSizePct(), {}, c.saveStands(), on]);
    // This generated source cannot take the carried submission route. Keep
    // the candidate seal private; no kit, renderer, save or positive receipt.
    expect(c.prepareHand(file, laid)).toBeNull();
    const page = compose(laid, lay, opts);
    const submitted = credit.seal(on, page);
    expect({ state, file }).toEqual(saved);
    expect(JSON.stringify(c.ui())).toBe(facts);
    return { on, now, credit, page, base, key, faces, submitted };
  }
  return { c, file, saved, draw, bind };
}

it('Holding an earned Reroll leaves the third choice and its words in sight', () => {
  const { c, draw, saved, file } = open(), first = draw();
  const button = first.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  expect(button.enabled).toBe(true);
  const { hit, id, enabled } = button, pointer = 1, watch = new TapWatch();
  const end = { x: hit.x + hit.width / 2, y: hit.y + hit.height / 2 };
  expect(c.handRest(button)).toBe(true);
  watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, ...end, along: undefined });
  c.handRested(wait);
  expect(c.ui().handDetail).toEqual({ tool: button.name });
  const held = draw(), help = held.page.items.slice(held.base.items.length);
  const cards = held.page.controls.filter(b => b.id.startsWith('card:'));
  expect(cards).toHaveLength(3);
  expect(ink(help).join(' ')).toContain(words('run.card.help_reroll'));
  const k = c.layout().pxPerUnit, margin = inputs.rule.rows_clear_pt * k;
  const cover = help[0].rect, third = cards[2].drawn;
  expect(gap(cover, third), 'Reroll clearance in pixels: ' + JSON.stringify({ cover, third }))
    .toBeGreaterThanOrEqual(margin);
  expect(ink(help).join(' ')).toBe(words('menu.remap.reroll') + ' ' + words('run.card.help_reroll'));
  expect(held.key).not.toBe(first.key);
  expect(held.page.controls).toEqual(first.page.controls);
  expect(held.base).toEqual(first.page);
  expect(held.page.items.slice(0, held.base.items.length)).toEqual(held.base.items);
  for (const b of held.page.controls) {
    expect(gap(b.drawn, cover)).toBeGreaterThanOrEqual(margin);
    expect(gap(b.hit, cover)).toBeGreaterThanOrEqual(margin);
  }
  for (const i of held.base.items) {
    if (i.kind === 'rect' && !i.piece && !i.stroke && i.fill && !i.rect.x && !i.rect.y &&
        i.rect.width === c.layout().widthPx && i.rect.height === c.layout().heightPx) continue;
    if (i.alpha > 0) expect(gap(i.rect, cover)).toBeGreaterThanOrEqual(margin);
  }
  const seen = ink(held.page.items);
  expect(seen).toContain(words('run.hud.health', healthVars(c.state()!.rider)));
  expect(seen).toContain(words('run.card.title'));
  expect(held.credit.refs.map(r => r.text_key)).toEqual([FIRST_CARD]);
  expect(held.credit.refs[0]).not.toBe(first.credit.refs[0]);
  expect(seen.filter(t => t === words(FIRST_CARD))).toHaveLength(1);
  expect(held.page.depths?.filter(d => d.name === held.credit.refs[0].depth)).toHaveLength(1);
  const rows = handCards(held.on);
  expect(rows).toEqual(handCards(first.on));
  expect(held.faces.some(f => f.mount)).toBe(true);
  for (const [i, f] of held.faces.entries()) {
    const wanted = [f.kind, f.title, f.effect, ...f.tags, ...f.evo ? [f.evo] : [], ...f.mount ? [f.mount.gains] : []];
    expect(ink(compose({ ...file, elements: [rows[i]] }, c.layout(), options(c)).items).sort())
      .toEqual(wanted.map(e => saidBy(e)).sort());
    for (const e of wanted) expect(seen).toContain(saidBy(e));
  }
  const tools = held.on.filter(e => e.kind === 'tool');
  expect(tools).toHaveLength(4);
  for (const tool of tools) expect(seen).toContain(saidBy(tool.children!.at(-1)!));
  expect(releaseHand(c, watch, { pointer, id, enabled }, pointer, true, wait, () => button, end)).toBeNull();
  expect(c.ui().handDetail).toBeNull();
  const after = draw();
  expect(after.key).toBe(first.key);
  expect(after.page).toEqual(first.page);
  expect({ state: c.state(), file }).toEqual(saved);
  c.setWindow(windowOf('phoneSideways'));
  for (let i = 0; i < handLimit() && c.layout() === held.now.window; ++i) c.step();
  expect(c.layout()).not.toBe(held.now.window);
  expect(held.submitted({ current: stamp(c, file), submitted: held.page, normal: false,
    stale: true, persistent: false, visible: false, pause: false, controllerLost: false, fade: false })).toEqual([]);
});

it('The first lesson keeps its indexed lane and the protected strip through a fresh tool read', () => {
  const { c, file, draw, bind } = open(), state = c.state()!, lay = c.layout();
  const before = draw(), indexed = structuredClone(file.elements);
  const original = bindGeneratedLesson(indexed, file, state, c.ui());
  const plan = planHandSeam(structuredClone(file.elements), file, state, c.ui())!;
  expect(handCards(before.on)).toEqual(plan.rows);
  const tool = before.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  expect(c.handRest(tool)).toBe(true);
  c.handRested(wait);
  const held = draw(), k = lay.pxPerUnit;
  expect(handCards(held.on)).toEqual(plan.rows);
  expect(held.faces.map(f => f.row)).toEqual(handCards(indexed));
  expect(held.credit.refs[0].box).toEqual(original[0].box);
  const box = (name: string) => {
    const e = held.on.find(e => e.name === name && !e.hidden)!;
    const [x, y, width, height] = e.box!;
    return pinnedRect(lay, { x, y, width, height }, e.pin as Parameters<typeof pinnedRect>[2]);
  };
  const hp = box('health bar'), plate = box('head plate'), shade = box('hint shade');
  expect(gap(plate, hp)).toBeGreaterThanOrEqual(inputs.heading.clear_pt * k);
  expect(gap(plate, box('gold plate'))).toBeGreaterThanOrEqual(inputs.heading.clear_pt * k);
  const clear = inputs.rule.rows_clear_pt * k;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Missing held deal');
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const figure = (tool: string) => saidBy(held.on.find(e => e.name === 'tool ' + tool)!.children!.at(-1)!);
  expect(figure('skip')).toBe(words('run.card.tool_skip_xp', { xp }));
  for (const tool of ['reroll', 'hold', 'banish'] as const) expect(figure(tool)).toBe(String(state.charges[tool]));
  for (const row of handCards(held.on)) {
    const top = box(row.name).y + Math.min(...row.children!.map(kid => kid.box![1])) * k;
    expect(top - shade.y - shade.height).toBeGreaterThanOrEqual(inputs.lesson.clear_pt * k);
  }
  for (const name of ['health bar', 'head plate', 'head pill', 'gold plate',
    ...held.on.filter(e => /^(weapon|relic) slot \d+$/.test(e.name) && !e.hidden).map(e => e.name)]) {
    expect(gap(shade, box(name))).toBeGreaterThanOrEqual(clear);
  }
  for (const b of held.page.controls) {
    expect(gap(shade, b.hit)).toBeGreaterThanOrEqual(clear);
    for (const part of b.over) expect(gap(shade, part.rect)).toBeGreaterThanOrEqual(clear);
  }
  const help = held.page.items.slice(held.base.items.length);
  const bay = help[0].rect;
  expect(bay.x + bay.width).toBeCloseTo(lay.safe.x + lay.safe.width);
  expect(bay.y + bay.height).toBeCloseTo(lay.safe.y + lay.safe.height);
  expect(gap(bay, tool.hit)).toBeGreaterThanOrEqual(clear + inputs.floors.finger_pt * k / 2);
  expect(ink(help)).toHaveLength(3);
  for (const i of help) if (i.kind === 'text') {
    expect(i.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(i.clip).toBeUndefined();
  }
  for (const row of handCards(held.on)) {
    const items = compose({ ...file, elements: [row] }, lay, options(c)).items;
    for (const field of row.children!.filter(e => e.text_key || e.name_id)) {
      const item = items.find(i => i.kind === 'text' && i.text === saidBy(field))!;
      if (item.kind !== 'text') throw new Error('Expected a composed field');
      expect(item.fit ?? 1).toBeGreaterThanOrEqual(1);
      expect(item.clip).toBeUndefined();
      const lines = item.told ?? [item.text];
      expect(lines.join(' ').replace(/\s/g, '')).toBe(item.text.replace(/\s/g, ''));
      const room = field.box![2] - (field.icon ? field.icon_h! + field.gap! : 0);
      for (const line of lines) expect(wordWidth(field, file, line)).toBeLessThanOrEqual(room);
    }
  }
  expect(bind(stamp(c, file), options(c), lay.safe)).toBeNull();
  c.handCancel();
  expect(draw().page).toEqual(before.page);
});

it('Reordered hosts and stale sources or focus cannot displace the independent hand', () => {
  const { c, file, saved, bind, draw } = open(), first = draw();
  const check = (other: LayoutFile) =>
    measureHandKeel(structuredClone(other.elements), other, c.state()!, c.ui(), c.layout());
  const swapped = source(), kids = handCards(swapped.elements)[0].children!;
  [kids[0], kids[1]] = [kids[1], kids[0]];
  const original = structuredClone(swapped);
  expect(check(swapped)).toBeNull();
  expect(swapped).toEqual(original);
  expect(check({ ...file, text_scale: 1.5 })).toBeNull();
  expect(measureHandKeel(file.elements, file, c.state()!, c.ui(), c.layout())).toBeNull();
  expect(measureHandKeel(structuredClone(file.elements).reverse(), file, c.state()!, c.ui(), c.layout())).toBeNull();
  expect(measureHandKeel([], null, c.state()!, c.ui(), c.layout())).toBeNull();
  expect(bind(stamp(c, source()), options(c))).toBeNull();
  expect(bind({ ...first.now, cards: first.now.cards.slice().reverse() }, options(c))).toBeNull();
  expect(bind({ ...first.now, window: structuredClone(c.layout()) }, options(c))).toBeNull();
  const b = first.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  c.handFocus(b);
  expect(c.ui().handFocus).toEqual({ tool: b.name });
  expect(check(file)).toBeNull();
  expect(bind(stamp(c, file), options(c))).toBeNull();
  expect(c.ui().handFocus).toEqual({ tool: b.name });
  expect({ state: c.state(), file }).toEqual(saved);
});

it('Sliding off spends nothing and only a fresh matching lift can reroll the deal', () => {
  const { c, file, draw, saved, bind } = open(), first = draw();
  const b = first.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  const { hit, id, enabled } = b;
  const x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
  const watch = new TapWatch(), stick = new TouchStick(c.window().width);
  stick.fit(c.layout().scale * c.window().deviceScale);
  const begin = (pointer: number) => {
    expect(c.handRest(b)).toBe(true);
    watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, x, y, along: undefined });
    return { pointer, id, enabled };
  };
  const held = begin(1), end = { x: x + stick.reach(), y };
  expect(watch.stays(1, end.x, end.y, (u, v) => stick.rests(u, v))).toBe(false);
  c.handRested(wait);
  const d = inputs.floors.finger_pt * c.layout().pxPerUnit;
  const sweep = { x: x - d / 2, y: y - d / 2, width: d + stick.reach(), height: d };
  expect(bind(stamp(c, file), options(c), sweep)!.base.controls).toEqual(first.page.controls);
  expect(releaseHand(c, watch, held, 1, true, wait, () => null, end)).toBeNull();
  expect(draw().page).toEqual(first.page);
  expect(c.state()).toEqual(saved.state);
  const at = (p: { x: number; y: number }) => first.page.controls.find(({ hit: h }) =>
    p.x >= h.x && p.x < h.x + h.width && p.y >= h.y && p.y < h.y + h.height) ?? null;
  const tap = releaseHand(c, watch, begin(2), 2, true, wait / 2, at, { x, y });
  expect(tap?.id).toBe(id);
  expect(c.act(tap!.id)).not.toBe('none');
  c.step();
  expect(c.state()!.charges.reroll).toBe(saved.state.charges.reroll - 1);
  expect(bind(first.now, options(c))).toBeNull();
  expect(file).toEqual(saved.file);
});

it('Banish targeting and pause leave the private candidate ineligible without spending', () => {
  const { c, file, draw, saved, bind } = open(), original = draw();
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(bind(original.now, options(c))).toBeNull();
  expect(c.act('run.card.tool_banish')).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect(c.act('pause')).not.toBe('none');
  c.step();
  expect(c.state()!.run.pause).not.toBeNull();
  expect(bind(original.now, options(c))).toBeNull();
  expect(original.submitted({ current: null, submitted: null, normal: false, stale: true,
    persistent: false, visible: false, pause: true, controllerLost: false, fade: false })).toEqual([]);
  expect(c.state()!.charges).toEqual(saved.state.charges);
  expect(file).toEqual(saved.file);
});

it('A single paintless mark seats all three newest stars in card order before the visible help', () => {
  const { c, file, draw } = open(), rest = draw();
  const button = rest.page.controls.find(b => b.id === 'run.card.tool_reroll')!;
  expect(c.handRest(button)).toBe(true);
  c.handRested(wait);
  const held = draw(), lay = c.layout();
  const { behindPip, pip } = HAND_DEPTHS;
  const rows = handCards(held.on);
  expect(rows).toHaveLength(3);
  const marks = held.on.filter(e => e.depth === behindPip);
  expect(marks).toEqual([{ name: behindPip, depth: behindPip }]);
  expect(held.on.indexOf(marks[0])).toBe(held.on.indexOf(rows[2]) + 1);
  expect(rest.on.find(e => e.depth === behindPip)).not.toBe(marks[0]);
  const without = compose({ ...file, elements: held.on.filter(e => e !== marks[0]) }, lay, options(c));
  expect(held.page.items).toHaveLength(without.items.length);
  expect(held.page.controls).toEqual(without.controls);
  expect(held.page.scrolls).toEqual(without.scrolls);
  const { items, controls, depths } = held.page;
  const anchors = depths!.filter(d => d.name === behindPip);
  const stars = depths!.filter(d => d.name === pip);
  expect(anchors).toHaveLength(1);
  expect(stars).toHaveLength(3);
  expect(depths).toEqual(held.base.depths);
  const anchor = anchors[0];
  expect(anchor.from).toBe(anchor.at + stars.length);
  expect(anchor.to).toBe(anchor.from);
  const inside = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && r.width > 0 && r.height > 0
    && r.x + r.width <= b.x + b.width && r.y + r.height <= b.y + b.height;
  for (const [i, row] of rows.entries()) {
    const face = held.faces[i], star = face.pips[face.facts.card.rank - 1];
    expect(star).toMatchObject({ state: 'star filled', depth: pip, at_depth: behindPip });
    const tagged = row.children!.filter(p => p.at_depth !== undefined || p.depth === pip);
    expect(tagged).toHaveLength(1);
    expect(tagged[0]).toMatchObject(star);
    const d = stars[i], at = anchor.at + i;
    expect([d.at, d.from, d.to]).toEqual([at, at, at + 1]);
    const owner = controls.find(b => b.id === 'card:' + i)!;
    expect(owner.name).toBe(row.name);
    expect(inside(d.rect, owner.drawn)).toBe(true);
    const [x, y, w, h] = tagged[0].box!, k = lay.pxPerUnit;
    expect(d.rect).toEqual({ x: owner.drawn.x + x * k, y: owner.drawn.y + y * k, width: w * k, height: h * k });
    expect(items[at]).toMatchObject({ rect: d.rect, piece: { part: star.part, state: star.state } });
    expect(items[at].alpha).toBeGreaterThan(0);
    expect(items[at].clip).toBeUndefined();
  }
  // Locate the active plate and its ink by their own geometry, not the
  // probe's length. All four must follow the stars in actual draw order.
  const hosts = held.on.filter(e => e.role === 'read' && e.name === 'read ' + button.name && !e.hidden);
  expect(hosts).toHaveLength(1);
  const [x, y, width, height] = hosts[0].box!;
  const bay = pinnedRect(lay, { x, y, width, height }, 'bottom');
  const visible = items.filter(i => i.alpha > 0 && inside(i.rect, bay));
  expect(visible).toHaveLength(4);
  expect(visible[0]).toMatchObject({ kind: 'rect', rect: bay });
  expect(items.indexOf(visible[0])).toBeGreaterThanOrEqual(anchor.to);
  expect(ink(visible)).toEqual(hosts[0].children!.map(e => saidBy(e)));
  expect(ink(visible).join(' ')).toBe(words('menu.remap.reroll') + ' ' + words('run.card.help_reroll'));
  expect(items).toEqual([...held.base.items, ...visible]);
  c.handCancel();
  expect(draw().page).toEqual(rest.page);
});

it('Missing or ambiguous card and pip owners cannot borrow the depth of an earned hand', () => {
  const { c, saved, file } = open();
  const { behindPip, pip } = HAND_DEPTHS;
  const mark = { name: behindPip, depth: behindPip };
  function reject(change: (list: LayoutFile['elements'], cards: LayoutFile['elements']) => void) {
    const wrong = source(), list = wrong.elements;
    change(list, handCards(list));
    const copy = structuredClone(list), before = structuredClone(wrong);
    expect(measureHandKeel(copy, wrong, c.state()!, c.ui(), c.layout())).toBeNull();
    expect(wrong).toEqual(before);
    expect(copy).toEqual(before.elements);
  }
  reject((list, rows) => list.splice(list.indexOf(rows[1]), 1));
  reject((list, rows) => list.splice(list.indexOf(rows[1]), 1, structuredClone(rows[0])));
  reject((list, rows) => list.splice(list.indexOf(rows[0]), rows.length, ...rows.reverse()));
  reject((list, rows) => list.splice(list.indexOf(rows[2]) + 1, 0, mark));
  reject(list => list.push(mark, { ...mark }));
  reject((_, rows) => rows[0].children!.push({ ...mark, hidden: true }));
  reject((_, rows) => { rows[0].children!.at(-3)!.children![1].depth = pip; });
  reject((_, rows) => { rows[1].children!.at(-3)!.children![0].at_depth = HAND_DEPTHS.words; });
  reject((_, rows) => rows[2].children!.at(-3)!.children!.reverse());
  const stale = source(), bind = start(c, stale);
  stale.elements.push(mark);
  expect(bind(stamp(c, stale), options(c))).toBeNull();
  expect({ state: c.state(), file }).toEqual(saved);
});
