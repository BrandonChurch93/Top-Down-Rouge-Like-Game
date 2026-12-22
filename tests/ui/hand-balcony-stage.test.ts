// 037, 038, H6. One real opening, no test deal, fake lesson history or focus reset.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import { capCode, keyIntent, ownKeys } from '../../src/app/inputs/keyboard';
import { settingNumber } from '../../src/data/index';
import styles from '../../src/data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handBalcony } from '../../src/ui/binders/g2/hand-balcony';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { itemOf } from '../../src/ui/item-art';
import { COMMITTED, clearOf, lay, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutFile } from '../../src/ui/layouts';
import { lineMeasure, saidBy, widths } from '../../src/ui/own-words';
import { paintedClear, wordInk } from '../../src/ui/strip-words';
import { textScales, unitsPerPt, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, layoutFile, SEED, toHand, windowOf } from '../app/helpers';

beforeAll(async () => { await widths(); });
type Text = Extract<Item, { kind: 'text' }>;
const visible = (item: Item): item is Text => item.kind === 'text' && item.alpha > 0 && item.color.alpha > 0;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const foot = (r: Rect) => r.y + r.height;
const inside = (r: Rect, b: Rect) => r.x >= b.x && r.y >= b.y && r.x + r.width <= b.x + b.width && foot(r) <= foot(b);
const apart = (a: Rect, b: Rect) => a.x + a.width <= b.x || b.x + b.width <= a.x || foot(a) <= b.y || foot(b) <= a.y;

function fresh(c: Core) {
  const screen = c.screen(), state = c.state()!, ui = c.ui(), layout = c.layout();
  const scale = textScales().find(s => s * 100 === c.store.textSizePct())!;
  const sibling = (moment: string) => layoutFile(screen.id, moment, layout.family, scale);
  const room = roomUnderBanner(screen.id, sibling(screen.moment!), screen.moment, c.banner(), sibling);
  const view = c.view(), flashing = c.flashing();
  const carried = bound(screen.id, room.file, state, ui, !c.fixed(), room.sibling, view, flashing);
  const options: ComposeOptions = { words, nameOf, overScene: true, shut: c.shut, scroll: {},
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const lesson = (m: string, s: number) => layoutFile('teach_captions', m, layout.family, s);
  return { screen, state, ui, layout, source: room.file, carried, options, view, flashing, sibling: room.sibling,
    first: lesson(HAND_MOMENTS.first, scale), second: lesson(HAND_MOMENTS.second, scale),
    base: lesson(HAND_MOMENTS.first, textScales()[0]!), bindings: c.bindings(), ownKeys, capCode,
    clear: !c.fixed() && !c.holding() && !c.halted() && !c.asking() && c.refused() === null
      && c.formRefused() === null && c.banner() === null && c.fading() === null };
}

function open() {
  const c = createCore({ seed: SEED, window: windowOf('wide'), handMoment: true });
  c.setTextSize(150);
  c.setRideDevice('keys');
  toHand(c);
  for (let n = 0; n < handLimit() && c.ui().handMoment?.name !== 'rest'; n++) c.step();
  const f = fresh(c), page = compose(f.carried, f.layout, f.options);
  const focus = new Focus();
  const ring = focus.on(f.screen, page.controls);
  c.handFocus(page.controls.find(t => t.id === ring) ?? null);
  return { c, focus };
}

type Input = ReturnType<typeof fresh> & {
  owner: 'keys'; ring: string | null; pressed: boolean;
  current: Parameters<typeof handBalcony>[0]['current'];
};
function frame(input: Input): LayoutFile {
  return handBalcony(input) ?? input.carried;
}

function draw(c: Core, focus: Focus) {
  const f = fresh(c);
  const controls = compose(f.carried, f.layout, f.options).controls;
  const stamp = () => JSON.stringify([c.screen(), c.state()?.run.overlay, c.ui(), c.bindings(),
    c.store.textSizePct(), c.saveStands(), c.fixed(), c.holding(), c.halted(), c.asking(), c.refused(),
    c.formRefused(), c.banner(), c.fading(), focus.peek(c.screen(), controls)]);
  const start = stamp();
  const input: Input = { ...f, owner: 'keys', ring: focus.peek(f.screen, controls), pressed: false,
    current: r => r.state === c.state() && r.ui === c.ui() && r.layout === c.layout() && start === stamp()
      && r.source === f.source && r.first === f.first && r.second === f.second && r.base === f.base };
  const capture = () => JSON.stringify([input, c.replay()]);
  const before = capture();
  const file = frame(input);
  expect(before === capture()).toBe(true);
  const key = JSON.stringify([f.screen, false, f.layout, c.store.textSizePct(), f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(f.source, file);
  const page = compose(file, f.layout, f.options);
  // No kit or device has submitted this frame. In particular this must never mark a lesson.
  return { input, controls, file, key, seal, page };
}

function edges(items: Item[], names: string[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !names.includes(i.piece.part) || !(i.alpha > 0)) return [];
    const draw = lay(COMMITTED, i.piece, i.rect);
    // clear_from is omitted on the wide Skip plate. It still has a cut and paint.
    const clear = paintedClear(draw, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? (draw.kind === 'slices'
      ? { kind: 'plate', left: draw.cut.left * draw.scale, right: draw.cut.right * draw.scale } : { kind: 'piece' }));
    const paint = clear?.paint;
    return paint ? [{ name: i.piece.part, top: i.rect.y + paint.top, bottom: foot(i.rect) - paint.foot,
      left: i.rect.x + paint.left, right: i.rect.x + i.rect.width - paint.right }] : [];
  });
}

it('The first keyboard hand leaves equal margins around every choice and teaches both lessons', () => {
  const { c, focus } = open();
  const { input: f, file, controls, page } = draw(c, focus);
  const { state, layout, ui } = f;
  const hand = state.run.overlay;
  const due = firstHandLesson(state, ui);
  const seen = page.items.filter(visible);
  const title = seen.find(i => clean(i.text).toUpperCase() === words('run.card.title').toUpperCase());
  const caps = edges(page.items, ['key.square', 'key.wide']);
  const badges = edges(page.items, ['badge.count', 'badge.count.wide']);
  const top = title ? title.rect.y + (title.rect.height - wordInk(title.text, title.sizePx, title.weight)!.caps) / 2 : Infinity;
  const bottom = layout.heightPx - Math.max(...caps.map(c => c.bottom));
  const unit = layout.pxPerUnit * unitsPerPt(layout.family);
  const faces = captureHandFaces(state);
  const rows = handCards(file.elements);
  const tools = file.elements.filter(e => e.kind === 'tool');
  const lesson = platesOf(file.elements);
  const strip = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
  // Only the card's over-edge plates are tags. Gold and kills wear that same kit piece.
  const tag = Math.min(...edges(page.controls.filter(t => t.id.startsWith('card:')).flatMap(t => t.over),
    ['pill.dark.plain']).map(a => a.top));
  const pill = edges(page.items, ['pill.dark']);
  const slots = edges(page.items, ['slot.hud', 'slot.hud.final']);
  const start = Math.min(...badges.map(b => b.top));
  console.log('BALCONY', JSON.stringify({ top, bottom, unit, layout, caps, badges, slots, tag, pill,
    due, seen: ui.lessonsSeen, room: handRoom(f.base), owner: f.ring, focus: ui.handFocus,
    faces, tools, rows, title, lines: seen.map(t => [t.text, t.rect, t.sizePx, t.told]) }));
  expect(Math.abs(top - bottom), 'LEVEL UP ink and the lowest key rim must keep equal margins').toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(ui.handMoment?.name).toBe('rest');
  expect(due?.keys).toEqual([FIRST_CARD, CARD_TOOLS]);
  expect(lesson.flatMap(p => p.lines.map(l => l.text_key))).toEqual(due!.keys);
  expect(handRoom(file)).toBeGreaterThanOrEqual(handRoom(f.base)!);
  expect(rows).toHaveLength(3);
  expect(tools).toHaveLength(4);
  expect(badges).toHaveLength(tools.length);
  expect(slots.length).toBeGreaterThan(0);
  expect(tag - Math.max(...slots.map(s => s.bottom))).toBeGreaterThanOrEqual(inputs.rule.rows_clear_pt * unit);
  expect(strip).toHaveLength(1);
  expect(pill).toHaveLength(1);
  const [x, y, width, height] = strip[0].box!;
  const band = { x, y, width, height };
  const upper = tag - pill[0].bottom, lower = start - foot(band);
  expect(Math.min(upper, lower)).toBeGreaterThan(0);
  expect(Math.abs(upper - lower)).toBeLessThanOrEqual(inputs.rule.within_pt * unit);
  expect(page.controls.map(t => [t.id, t.enabled])).toEqual(controls.map(t => [t.id, t.enabled]));
  const owner = ui.handFocus && 'card' in ui.handFocus ? ui.handFocus.card : -1;
  expect(f.ring).toBe('card:' + owner);
  const readings = seen.filter(i => inside(i.rect, band)).map(i => clean(i.text));
  const detail = faces[owner];
  for (const l of [detail.rankWord, detail.partner, detail.mount?.stageWord, ...detail.body.slice(1)]) {
    if (l) expect(readings).toContain(clean(words(l.key, l.vars)));
  }
  for (const { plate, lines } of lesson) {
    const [x, y, width, height] = plate.box!, area = { x, y, width, height };
    expect(apart(area, band)).toBe(true);
    for (const t of page.controls) for (const r of [t.hit, t.drawn, ...t.over.map(i => i.rect)]) expect(apart(r, area)).toBe(true);
    for (const l of lines) {
      const shown = seen.filter(t => clean(t.text) === words(l.text_key!));
      expect(shown).toHaveLength(1);
      expect(inside(shown[0].rect, area)).toBe(true);
      expect(ui.lessonsSeen).not.toContain(l.text_key);
    }
  }
  for (const [i, row] of rows.entries()) {
    const card = page.controls.find(t => t.id === 'card:' + i)!.drawn;
    const data = faces[i], item = data.card.item!;
    const shown = seen.filter(t => inside(t.rect, card)).map(t => clean(t.text));
    expect(shown).toContain(nameOf(item));
    expect(shown).toContain(words(data.kindKey));
    for (const line of [data.effect, data.mount?.gains, data.mount?.benefit]) {
      if (line) expect(shown).toContain(clean(words(line.key, line.vars)));
    }
    if (data.partners.length) expect(shown).toContain(words('run.card.partner_evo'));
    for (const k of data.badges) expect(row.children!.some(e => e.text_key === k && !e.hidden)).toBe(true);
    expect(row.children!.flatMap(e => e.children ?? []).filter(e => e.part === 'pips').map(e => e.state))
      .toEqual(Array.from({ length: settingNumber('rank_cap') }, (_, j) =>
        j + 1 === data.card.rank ? 'star filled' : j + 1 < data.card.rank ? 'diamond filled' : 'diamond empty'));
  }
  // Match the full raw payment, including its non-breaking space.
  const actual = seen.filter(t => t.rect.y >= start).map(t => t.text);
  for (const t of tools) {
    const id = t.name.slice('tool '.length) as 'reroll' | 'hold' | 'banish' | 'skip';
    const legend = (f.bindings.keyboard?.[id] ?? ownKeys()[id]).find(Boolean)!;
    expect(actual).toContain(legend);
    expect(actual).toContain(id === 'skip' && hand?.kind === 'hand' ? words('run.card.tool_skip_xp',
      { xp: Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share'))) }) : String(state.charges[id as 'reroll']));
  }
  for (const t of seen.filter(t => t.rect.y >= tag || lesson.some(p => p.lines.some(l => saidBy(l) === clean(t.text))))) {
    expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
    expect(t.clip).toBeUndefined();
    const lines = t.told ?? [t.text];
    expect(clean(lines.join(' '))).toBe(clean(t.text));
    const measure = lineMeasure('ink_text', t.weight, t.tracking)!;
    for (const line of lines) expect(measure(line, t.sizePx)).toBeLessThanOrEqual(t.rect.width + 0.01);
  }
});

it('Walking all three cards and four tools keeps every target still and shows one matching reading', () => {
  const { c, focus } = open();
  const state = c.state()!;
  const spend = () => JSON.stringify([state.run.overlay, state.charges, state.build, state.xp, c.replay()?.inputs, c.ui().lessonsSeen]);
  const untouched = spend();
  const first = draw(c, focus);
  const order = first.page.controls.filter(t => t.enabled && t.id !== 'pause');
  expect(order).toHaveLength(7);
  const before = first.page.controls.map(t => [t.id, t.hit, t.drawn, t.enabled]);
  const shell = (file: LayoutFile) => file.elements.filter(e => e.name !== 'detail strip');
  const answers = new Set<string>();
  for (const [i, target] of order.entries()) {
    if (i) {
      const intent = keyIntent('ArrowRight', 'hand', false, c.bindings())!;
      expect(intent.kind).toBe('focus');
      takeIntent(c, focus, first.page.controls, intent);
      const ring = focus.peek(c.screen(), first.page.controls);
      c.handFocus(first.page.controls.find(t => t.id === ring) ?? null);
    }
    const { file, input, page, key } = draw(c, focus);
    expect(input.ring).toBe(target.id);
    expect(file).not.toBe(input.carried);
    expect(page.controls.map(t => [t.id, t.hit, t.drawn, t.enabled])).toEqual(before);
    expect(shell(file)).toEqual(shell(first.file));
    const strips = file.elements.filter(e => e.name === 'detail strip' && !e.hidden);
    expect(strips).toHaveLength(1);
    const [x, y, width, height] = strips[0].box!;
    const band = { x, y, width, height };
    const [bar] = strips[0].children!;
    expect(bar.name).toBe('detail of ' + target.name);
    expect(bar.box![0] + x).toBeCloseTo(target.drawn.x);
    expect(bar.box![2]).toBeCloseTo(target.drawn.width);
    const reading = page.items.filter(visible).filter(t => inside(t.rect, band));
    const offer = captureHandFaces(state)[i];
    const wanted = offer ? [offer.rankWord, offer.element, ...offer.body.slice(1), offer.mount?.stageWord, offer.partner]
      .flatMap(l => l ? [clean(words(l.key, l.vars))] : []) : [words('run.card.help_' + target.name.slice('tool '.length))];
    expect(reading.map(t => clean(t.text))).toEqual(wanted);
    expect(reading.every(t => !t.clip && (t.fit ?? 1) === 1)).toBe(true);
    expect(platesOf(file.elements).flatMap(p => p.lines.map(l => l.text_key))).toEqual([FIRST_CARD, CARD_TOOLS]);
    expect(spend()).toBe(untouched);
    answers.add(key);
  }
  expect(answers.size).toBe(order.length);
});

it('The live HUD and complete focus strokes clear both lessons while every cap and payment stays on its own target', () => {
  const { c, focus } = open();
  const { input, page, file } = draw(c, focus);
  const faces = captureHandFaces(input.state);
  const cards = handCards(file.elements);
  const { gold_w, dark_w, offset } = styles.focus_ring;
  const r = gold_w + dark_w + offset;
  const areas = platesOf(file.elements).map(({ plate }) => {
    const [x, y, width, height] = plate.box!;
    return { x, y, width, height };
  });
  expect(areas).toHaveLength(2);
  const other = compose(input.carried, input.layout, input.options);
  const hud = ['slot.hud', 'slot.hud.final', 'bar.health.track', 'bar.xp.track', 'icon.coin', 'icon.boss_skull'];
  const pieces = (items: Item[]) => items.filter(t => t.kind !== 'text' && t.piece && hud.includes(t.piece.part));
  expect(pieces(page.items)).toEqual(pieces(other.items));
  for (const item of pieces(page.items)) for (const rect of areas) expect(apart(rect, item.rect)).toBe(true);
  const hits = page.controls.filter(t => t.id !== 'pause').map(t => {
    const { x, y, width, height } = t.drawn;
    const stroke = { x: x - r, y: y - r, width: width + 2 * r, height: height + 2 * r };
    expect(inside(stroke, input.layout.safe)).toBe(true);
    for (const rect of areas) expect(apart(stroke, rect)).toBe(true);
    return stroke;
  });
  for (const [i, rect] of hits.entries()) for (const b of hits.slice(i + 1)) expect(apart(rect, b)).toBe(true);
  for (const [i, card] of cards.entries()) {
    const art = card.children!.flatMap(k => k.picture && !k.hidden ? [itemOf(k.picture)] : []);
    expect(art).toEqual([faces[i].card.item, ...faces[i].partners]);
    const body = card.children!.find(k => k.text_key === faces[i].effect.key)!;
    const model = handCards(input.source.elements)[i].children!.find(k => k.name.endsWith(' stat 1'))!;
    expect(body.size).toBe(model.size);
    expect(body.scales).toBe(true);
  }
  for (const tool of file.elements.filter(e => e.kind === 'tool')) {
    const control = page.controls.find(t => t.name === tool.name)!;
    expect(control.hit).toEqual(control.drawn);
    expect(control.over).toHaveLength(0);
    const [, , quote, cap] = tool.children!;
    const text = page.items.filter(visible).filter(t => inside(t.rect, control.drawn));
    expect(text.map(t => t.text)).toEqual([saidBy(quote), saidBy(cap)]);
    const rim = edges(page.items, ['key.square', 'key.wide']).filter(e =>
      e.top >= control.drawn.y && e.left >= control.drawn.x && e.right <= control.drawn.x + control.drawn.width);
    expect(rim).toHaveLength(1);
    expect(rim[0].bottom).toBeLessThanOrEqual(foot(control.hit));
  }
  console.log('BALCONY FRAME', JSON.stringify({ areas, hits, strip: file.elements.find(e => e.name === 'detail strip')?.box,
    room: handRoom(file), cards: cards.map(k => k.box), controls: page.controls.map(t => [t.id, t.drawn]) }));
});

it('A missing form, mismatched binding, stale quote, absent focus or held pointer never adopts a new layout', () => {
  const { c, focus } = open();
  const { input } = draw(c, focus);
  const snapshot = JSON.stringify(input);
  expect(handBalcony({ ...input, first: null })).toBeNull();
  expect(handBalcony({ ...input, second: null })).toBeNull();
  expect(handBalcony({ ...input, base: null })).toBeNull();
  expect(handBalcony({ ...input, ring: null })).toBeNull();
  expect(handBalcony({ ...input, owner: 'pad' })).toBeNull();
  expect(handBalcony({ ...input, owner: 'pointer', pressed: true })).toBeNull();
  expect(frame({ ...input, pressed: true })).toBe(input.carried);
  expect(frame({ ...input, clear: false })).toBe(input.carried);
  expect(frame({ ...input, ring: 'card:2' })).toBe(input.carried);
  expect(frame({ ...input, bindings: { keyboard: { reroll: ['PageDown', null] } } })).toBe(input.carried);
  const carried = structuredClone(input.carried);
  const skip = carried.elements.find(e => e.name === 'tool skip')!;
  const payout = skip.children!.find(k => k.text_key === 'run.card.tool_skip_xp')!;
  payout.vars!.xp = Number(payout.vars!.xp) + 1;
  expect(frame({ ...input, carried })).toBe(carried);
  expect(JSON.stringify(input)).toBe(snapshot);
});

it('Banish targeting and cancellation keep the deal and its charges and reject the old reading', () => {
  const { c, focus } = open();
  const { input, page } = draw(c, focus);
  const before = structuredClone([input.state.run.overlay, input.state.charges]);
  const banish = page.controls.find(t => t.id === 'run.card.tool_banish')!;
  expect(banish.enabled).toBe(true);
  expect(c.act(banish.id)).toBe('screen');
  expect(c.ui().handMode).toBe('banish');
  expect(frame(input)).toBe(input.carried);
  expect(c.act(banish.id)).toBe('screen');
  expect(c.ui().handMode).toBe('pick');
  expect([c.state()!.run.overlay, c.state()!.charges]).toEqual(before);
  expect(c.ui().lessonsSeen).not.toContain(FIRST_CARD);
  expect(c.ui().lessonsSeen).not.toContain(CARD_TOOLS);
});

it('Resizing invalidates a previously measured opening without spending or marking its lessons', () => {
  const { c, focus } = open();
  const { input } = draw(c, focus);
  const before = structuredClone([input.state.run.overlay, input.state.charges, input.ui.lessonsSeen]);
  const wide = windowOf('wide');
  c.setWindow({ ...wide, width: wide.width + 2 * wide.deviceScale });
  for (let n = 0; n < handLimit() && (c.layout() === input.layout || c.state()!.run.frozen); n++) c.step();
  expect(c.layout()).not.toBe(input.layout);
  expect(frame(input)).toBe(input.carried);
  const next = draw(c, focus);
  expect(next.file).toBe(next.input.carried);
  expect([c.state()!.run.overlay, c.state()!.charges, c.ui().lessonsSeen]).toEqual(before);
});
