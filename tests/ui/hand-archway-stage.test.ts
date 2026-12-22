// Trial generated row only. No carried route, renderer, kit submission or lesson credit.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { beforeAll, expect, it } from 'vitest';
import { makeCore, toHand } from '../app/helpers';
import { releaseHand } from '../../src/app/core';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { measureHandArchway } from '../../src/ui/binders/g2/hand-archway';
import { bindGeneratedFace } from '../../src/ui/binders/g2/hand-face';
import { bindGeneratedHud } from '../../src/ui/binders/g2/hand-hud';
import { bindGeneratedLesson } from '../../src/ui/binders/g2/hand-lesson';
import { bindQuotedTools } from '../../src/ui/binders/g2/hand-quote';
import { bindGeneratedRead } from '../../src/ui/binders/g2/hand-read';
import { handCards, handParts } from '../../src/ui/binders/hand-parts';
import { FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { HAND_DEPTHS } from '../../src/ui/hand-moment';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import inputs from '../../src/ui/lay-hand.inputs.json';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { saidBy, widths, wordWidth } from '../../src/ui/own-words';
import { sizeAt } from '../../src/ui/text-size';
import { designBox } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

beforeAll(async () => { await widths(); });
const source = (): LayoutFile => JSON.parse(readFileSync(
  'src/ui/laid/level_up/hand_standard_sideways_phone_t150.json', 'utf8'));
const finger = { lastDevice: 'pointer', fingerLast: true } as const;
const visible = (i: Item): i is Extract<Item, { kind: 'text' }> =>
  i.kind === 'text' && i.alpha > 0 && i.color.alpha > 0;
const ink = (items: Item[]) => items.filter(visible).map(i => i.text);
const plain = (s: string) => s.replace(/\s/g, '');
const safe = designBox('sideways_phone');
// Incoming allocation from the vertical study, not new dimensions for the form:
// 2 below the build strip, 8 at each side, 17.5 above the tool counts.
const area = { x: safe.x + 8, y: 121, width: safe.width - 16, height: 178 };
function open() {
  const c = makeCore('phoneSideways');
  c.setTextSize(150);
  c.setRideDevice('touch');
  toHand(c);
  return c;
}

it('keeps every earned offer readable on the same three controls', () => {
  const c = open(), file = source(), state = c.state()!, hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('Expected an earned hand');
  const saved = structuredClone({ state, file, replay: c.replay() });
  const opts: ComposeOptions = { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: part => COMMITTED.parts[part] !== undefined,
    well: (piece, box) => wellOf(COMMITTED, piece, box), iconWidth: (piece, h) => iconWidth(COMMITTED, piece, h) };
  const draw = (elements: LayoutElement[]) => compose({ ...file, elements: handParts(elements, null) }, c.layout(), opts);
  const fresh = structuredClone(file.elements);
  bindGeneratedLesson(fresh, file, state, c.ui());
  const bind = measureHandArchway(fresh, file, state, c.ui(), c.layout(), area, finger);
  function frame(first = false) {
    const ui = c.ui(), original = structuredClone(file.elements), facts = JSON.stringify(ui);
    const lesson = bindGeneratedLesson(original, file, state, ui);
    const before = structuredClone(original);
    const faces = bindGeneratedFace(original, file, state, ui);
    const bound = bind?.(original, file, state, ui, c.layout(), area, finger);
    if (first) console.info('Allocation', bound?.minimum, bound?.heights, JSON.stringify(bound?.rows));
    const on = bound?.elements ?? structuredClone(original);
    const rows = handCards(on);
    const pageOf = (list: LayoutElement[]) => {
      const next = structuredClone(list);
      bindGeneratedHud(next, file, state, ui);
      const tools = bindQuotedTools(next, file, state, ui, finger);
      return { next, tools, page: draw(next) };
    };
    const { page, tools, next } = pageOf(on);
    const rowItems = rows.map(row => draw([row, ...on.filter(e => e.depth === HAND_DEPTHS.behindPip)]).items);
    const expected = faces.map(f => [f.title, f.kind, f.effect, ...f.tags, f.evo!,
      ...f.mount ? [f.mount.gains] : []]);
    if (first) console.info(JSON.stringify({ area, layout: c.layout(), hand, charges: state.charges, tools,
      lesson, controls: page.controls.map(b => [b.name, b.id, b.hit, b.enabled]), rows: rows.map(r => r.box),
      offers: faces.map(f => [f.facts, f.demand]), words: rowItems.map(items => items.filter(visible)
        .map(i => [i.text, i.told, i.sizePx, i.rect])) }));
    expect(rowItems.map(items => ink(items).sort()), 'earned face words').toEqual(
      expected.map(list => list.map(el => saidBy(el)).sort()));
    expect(faces.map(f => f.facts.card)).toEqual(hand!.kind === 'hand' ? hand!.cards : []);
    expect(faces.map(f => f.facts.card.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    expect(lesson.map(e => e.text_key)).toContain(FIRST_CARD);
    expect(ink(page.items)).toContain(words(FIRST_CARD));
    expect(tools.status).toBe('bound');
    const rest = (list: LayoutElement[]) => list.filter(e => e.role !== 'row' && e.depth !== HAND_DEPTHS.behindPip);
    expect(rest(on)).toEqual(rest(before));
    expect(original).toEqual(before);
    expect(JSON.stringify(ui)).toBe(facts);
    const others = (p: typeof page) => p.controls.filter(b => !b.id.startsWith('card:')).map(b => [b.id, b.enabled, b.hit]);
    expect(others(page)).toEqual(others(pageOf(before).page));
    expect(page.depths!.filter(d => d.name === HAND_DEPTHS.pip)).toHaveLength(3);
    const controls = page.controls.filter(b => b.id.startsWith('card:'));
    expect(controls).toHaveLength(3);
    let edge = area.x;
    for (const [index, row] of rows.entries()) {
      const f = faces[index], items = rowItems[index], kids = row.children!;
      const [x, y, w, h] = row.box!;
      expect(x).toBeGreaterThanOrEqual(edge - 1e-6);
      edge = x + w + inputs.families.sideways_phone.card_gap_pt;
      expect(x + w).toBeLessThanOrEqual(area.x + area.width + 1e-6);
      expect(y + h).toBeLessThanOrEqual(area.y + area.height + 1e-6);
      const b = controls[index];
      expect([b.id, b.enabled, b.name]).toEqual(['card:' + index, true, row.name]);
      expect(b.hit).toEqual(b.drawn);
      expect(b.hit.width / c.layout().pxPerUnit).toBeCloseTo(w, 5);
      expect(items.flatMap(i => i.kind !== 'text' && i.art ? [i.art.address] : []).sort()).toEqual(
        [f.facts.card.item!, ...f.facts.partners].map(itemAddress).sort());
      expect(kids.find(e => e.picture === f.art.picture)!.box![2]).toBeGreaterThanOrEqual(f.art.box![2]);
      expect(kids.filter(k => k.part === 'pips').map(p => p.state)).toEqual(f.pips.map(p => p.state));
      for (const t of items.filter(visible)) {
        const wanted = expected[index].find(e => saidBy(e) === t.text)!;
        const part = kids.find(e => (e.text_key || e.name_id) && saidBy(e) === t.text)!;
        expect(ink(page.items)).toContain(t.text);
        expect(t.sizePx / c.layout().pxPerUnit).toBeCloseTo(sizeAt(wanted, file), 6);
        expect(t.fit ?? 1).toBeGreaterThanOrEqual(1);
        expect(t.clip).toBeUndefined();
        const lines = t.told ?? [t.text];
        expect(plain(lines.join(' '))).toBe(plain(t.text));
        expect(lines.length).toBeLessThanOrEqual(t.lines);
        const room = part.box![2] - (part.icon ? part.icon_h! + part.gap! : 0);
        for (const line of lines) expect(wordWidth(part, file, line)).toBeLessThanOrEqual(room + 1e-6);
      }
      const fields = kids.filter(k => k.part !== 'well.art');
      for (const [i, k] of fields.entries()) {
        const [a, b, width, height] = k.box!;
        expect(y + b).toBeGreaterThanOrEqual(area.y - 1e-6);
        expect(a >= 0 && a + width <= w && b + height <= h - 9).toBe(true);
        for (const other of fields.slice(i + 1)) {
          const [u, v, l, t] = other.box!;
          expect(Math.max(u - a - width, a - u - l, v - b - height, b - v - t),
            k.name + ' beside ' + other.name).toBeGreaterThanOrEqual(inputs.picks.step_min_pt - 1e-6);
        }
      }
    }
    return { rows, controls, next, faces };
  }
  const first = frame(true);
  function stable() {
    const now = frame();
    expect(now.rows).toEqual(first.rows);
    expect(now.controls.map(b => [b.id, b.hit, b.enabled])).toEqual(first.controls.map(b => [b.id, b.hit, b.enabled]));
    return now;
  }
  for (const [i, b] of first.controls.entries()) {
    c.handFocus(b);
    expect(c.ui().handFocus).toEqual({ card: i });
    stable();
    c.handFocus(null);
    expect(c.handRest(b)).toBe(true);
    stable();
    c.handRested(settingNumber('level_up_long_press_s'));
    expect(c.ui().handDetail).toEqual({ card: i });
    const held = stable(), m = held.faces[i].facts.mount;
    const detail = bindGeneratedRead(held.next, file, state, c.ui());
    console.info('Separate read probe', i, detail, m && words(m.benefit.key, m.benefit.vars), held.faces[i].facts.partner);
    expect(c.handLift()).toBe('read');
    stable();
    expect(c.handRest(b)).toBe(true);
    c.handCancel();
    expect(c.handLift()).toBe('none');
    stable();
  }
  expect({ state, file, replay: c.replay() }).toEqual(saved);
});

it('declines stale or obstructed offers without binding a sample', () => {
  const c = open(), file = source(), state = c.state()!, ui = c.ui(), lay = c.layout();
  const original = structuredClone(file.elements);
  bindGeneratedLesson(original, file, state, ui);
  const saved = structuredClone({ file, original, state });
  const bind = measureHandArchway(original, file, state, ui, lay, area, finger)!;
  const redraw = () => bind(structuredClone(original), file, state, c.ui(), c.layout(), area, finger);
  const first = redraw()!;
  const short = { ...area, height: 177.4 };
  const slim = measureHandArchway(original, file, state, ui, lay, short, finger);
  const small = slim?.(structuredClone(original), file, state, ui, lay, short, finger);
  console.info('Shorter allocation', short, small?.rows.map(r => r.box), first.minimum, first.heights);
  expect(first.minimum).toBeLessThanOrEqual(area.width);
  expect(first.heights.every(h => h <= area.height)).toBe(true);
  expect(first.offers.map(f => f.card)).toEqual(bindGeneratedFace(original, file, state, ui).map(f => f.facts.card));
  expect(redraw()!.rows[0]).not.toBe(first.rows[0]);
  for (const room of [{ ...area, height: Math.max(...first.heights) - 1 }, { ...area, width: first.minimum - 1 },
    { ...area, x: safe.x }, { ...area, y: area.y - 3 }, { ...area, y: area.y + 5 }, { ...area, x: NaN }]) {
    expect(measureHandArchway(original, file, state, ui, lay, room, finger)).toBeNull();
    expect(bind(original, file, state, ui, lay, room, finger)).toBeNull();
  }
  const bad = structuredClone(original);
  handCards(bad)[0].off = true;
  const reordered = source();
  handCards(reordered.elements)[0].children!.reverse();
  for (const other of [{ ...ui, controllerLost: true }, { ...ui, handMode: 'banish' as const },
    { ...ui, handFocus: { card: 0 } }, { ...ui, handDetail: { card: 0 } }, { ...ui, lesson: undefined }]) {
    expect(measureHandArchway(original, file, state, other, lay, area, finger)).toBeNull();
  }
  expect(measureHandArchway(bad, file, state, ui, lay, area, finger)).toBeNull();
  expect(measureHandArchway(original, reordered, state, ui, lay, area, finger)).toBeNull();
  expect(measureHandArchway(original, { ...file, text_scale: 1 }, state, ui, lay, area, finger)).toBeNull();
  const stale = structuredClone(state);
  if (stale.run.overlay?.kind !== 'hand') throw new Error('Expected hand');
  stale.run.overlay.cards[0].rank++;
  expect(measureHandArchway(original, file, stale, ui, lay, area, finger)).toBeNull();
  expect(bind(original, file, state, ui, structuredClone(lay), area, finger)).toBeNull();
  expect(bind(original, file, state, ui, lay, area, { ...finger, fingerLast: false })).toBeNull();
  expect(bind(original, source(), state, ui, lay, area, finger)).toBeNull();
  const page = compose({ ...file, elements: first.elements }, lay,
    { words, nameOf, overScene: true, deviceScale: c.window().deviceScale, shut: c.shut });
  const b = page.controls.find(k => k.id === 'card:0')!;
  const { id, hit, enabled } = b, x = hit.x + hit.width / 2, y = hit.y + hit.height / 2;
  const watch = new TapWatch(), stick = new TouchStick(c.window().width);
  stick.fit(lay.scale * c.window().deviceScale);
  const begin = (pointer: number) => {
    expect(c.handRest(b)).toBe(true);
    watch.begin({ pointer, id, screen: c.screen().id + '/' + c.screen().moment, x, y, along: undefined });
    return { pointer, id, enabled };
  };
  const held = begin(1), end = { x: x + stick.reach(), y };
  expect(watch.stays(1, end.x, end.y, (u, v) => stick.rests(u, v))).toBe(false);
  const wait = settingNumber('level_up_long_press_s');
  c.handRested(wait);
  expect(redraw()!.rows).toEqual(first.rows);
  expect(releaseHand(c, watch, held, 1, true, wait, () => null, end)).toBeNull();
  const at = (p: { x: number; y: number }) => page.controls.find(({ hit: h }) =>
    p.x >= h.x && p.x < h.x + h.width && p.y >= h.y && p.y < h.y + h.height) ?? null;
  expect(releaseHand(c, watch, begin(2), 2, true, wait / 2, at, { x, y })?.id).toBe(id);
  expect({ file, original, state }).toEqual(saved);
});
