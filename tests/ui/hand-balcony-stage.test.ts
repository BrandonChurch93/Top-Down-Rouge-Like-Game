// 037, 038, H6. One real opening, no test deal, fake lesson history or focus reset.
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { Focus } from '../../src/app/inputs/intents';
import { capCode, ownKeys } from '../../src/app/inputs/keyboard';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { iconWidth } from '../../src/ui/beside';
import { firstHandLesson, handRoom } from '../../src/ui/binders/first-hand-lesson';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { captureHandFaces } from '../../src/ui/binders/g2/hand-face';
import { handCards } from '../../src/ui/binders/hand-parts';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, platesOf } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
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

type Input = ReturnType<typeof fresh> & { owner: 'keys'; ring: string | null; pressed: boolean };
function frame(input: Input): LayoutFile {
  return input.carried;
}

function draw(c: Core, focus: Focus) {
  const f = fresh(c);
  const controls = compose(f.carried, f.layout, f.options).controls;
  const input: Input = { ...f, owner: 'keys', ring: focus.peek(f.screen, controls), pressed: false };
  const capture = () => JSON.stringify([input, c.replay()]);
  const before = capture();
  const file = frame(input);
  expect(before === capture()).toBe(true);
  const key = JSON.stringify([f.screen, f.layout, c.store.textSizePct(), f.options.scroll, c.saveStands(), file.elements]);
  const seal = c.prepareHand(f.source, file);
  const page = compose(file, f.layout, f.options);
  // No kit or device has submitted this frame. In particular this must never mark a lesson.
  return { input, controls, file, key, seal, page };
}

function edges(items: Item[], names: string[]) {
  return items.flatMap(i => {
    if (i.kind === 'text' || !i.piece || !names.includes(i.piece.part) || !(i.alpha > 0)) return [];
    const draw = lay(COMMITTED, i.piece, i.rect);
    const clear = paintedClear(draw, i.rect, clearOf(COMMITTED, i.piece, i.rect) ?? { kind: 'piece' });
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
  const tag = Math.min(...edges(page.items, ['pill.dark.plain']).map(a => a.top));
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
  const actual = seen.filter(t => t.rect.y >= start).map(t => clean(t.text));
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
