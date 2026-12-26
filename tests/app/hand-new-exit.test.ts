import '../ui/fit/limit-loop';
import { expect, test } from 'vitest';
import config from 'virtual:showcase-config';
import { createCore } from '../../src/app/core';
import { noInsets } from '../../src/core/window';
import { firstRideStart } from '../../src/sim/contract/index';
import { iconWidth } from '../../src/ui/beside';
import { bound } from '../../src/ui/bound';
import { compose, type Item } from '../../src/ui/compose';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { layoutsOf, loadLayout, loadedLayout } from '../../src/ui/layouts';
import { widths, wordWidth } from '../../src/ui/own-words';
import { blockRect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

type Label = Extract<Item, { kind: 'text' }>;
type Box = Label['rect'];

function inside(inner: Box, outer: Box): boolean {
  const epsilon = 1e-6;
  return inner.width > 0 && inner.height > 0 && inner.x >= outer.x - epsilon && inner.y >= outer.y - epsilon
    && inner.x + inner.width <= outer.x + outer.width + epsilon
    && inner.y + inner.height <= outer.y + outer.height + epsilon;
}

function sameBox(actual: Box, expected: Box): void {
  for (const key of ['x', 'y', 'width', 'height'] as const) expect(actual[key]).toBeCloseTo(expected[key], 6);
}

async function firstPick(reduced: boolean) {
  const family = 'sideways_phone', screen = 'level_up', form = 'hand_standard';
  await widths();
  for (const pct of [100, 150]) {
    await Promise.all(layoutsOf([screen, 'teach_captions'], family, pct)
      .map(([id, moment]) => loadLayout(id, moment, family, pct)));
  }
  const source = await loadLayout(screen, form, family, 150);
  const sibling = (moment: string) => loadedLayout(screen, moment, family, 150);
  const c = createCore({ seed: config.seed, handMoment: true, window: {
    name: null, width: 852, height: 393, deviceScale: 1, touch: true, insets: noInsets(),
  } });
  c.setTextSize(150);
  c.setReduceMotion(reduced ? 'on' : 'off');
  c.setRideDevice('touch');
  c.startRun(firstRideStart(c.data), config.seed, c.capRow());
  const s = c.state()!;
  for (let i = 0; i < 20000 && !s.run.end; i++) {
    const overlay = s.run.overlay;
    if (overlay?.kind === 'hand' && c.ui().handMoment?.name === 'rest' && s.run.gateTick >= overlay.inputFrom) break;
    c.step();
  }
  const h = s.run.overlay;
  if (h?.kind !== 'hand') throw Error('fixture: no natural first hand');
  expect(h).toMatchObject({ handNo: 1, op: 1, banishAsk: null });
  expect(h.cards).toHaveLength(3);
  expect(s.run.gateTick).toBeGreaterThanOrEqual(h.inputFrom);
  expect(s.xp.handQueue).toHaveLength(0);
  expect(c.store.textSizePct()).toBe(150);
  expect(c.layout().family).toBe(family);
  expect(c.ui().handMoment?.name).toBe('rest');
  expect(c.ui().handOpen).toBe(0);
  const dealt = h.cards.slice();
  const pos = dealt.findIndex((k, i) => i > 0 && k.item !== null && k.isNew && !k.held && k.item !== s.meta.start.loan);
  if (pos < 1) throw Error('fixture: no naturally dealt non-first fresh, unheld, non-loan item');
  const card = dealt[pos]!, id = 'card:' + pos, name = 'card ' + card.item;
  const tag = 'run.card.badge_new', rank = 'run.card.rank_new';
  const word = words(tag);
  expect(word).toBe('New');
  expect(words(rank)).toBe(word);

  function paint(file: typeof source) {
    return compose(file, c.layout(), { overScene: true, words, nameOf, deviceScale: c.window().deviceScale,
      cut: part => COMMITTED.parts[part] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
      iconWidth: (p, height) => iconWidth(COMMITTED, p, height), shut: c.shut });
  }

  function frame() {
    expect(c.state()).toBe(s);
    expect(s.run.overlay).toBe(h);
    expect(s.run.pause).toBeNull();
    expect(s.run.end).toBeNull();
    expect(s.run.frozen).toBeFalsy();
    expect(s.xp.handQueue).toHaveLength(0);
    expect(c.fixed()).toBe(false);
    expect(c.options().reduceMotion).toBe(reduced);
    expect(c.ui().lesson?.device).toBe('touch');
    expect(c.ui().handMode).toBe('pick');
    expect(c.screen()).toMatchObject({ id: screen, moment: form });
    const file = bound(screen, source, s, c.ui(), true, sibling, c.view(), c.flashing(), 'presenter');
    const rows = file.elements.filter(e => e.role === 'row' && e.name === name);
    expect(rows).toHaveLength(1);
    const row = rows[0]!;
    const page = paint(file);
    return { row, page, file };
  }

  function tap() {
    const controls = frame().page.controls.filter(k => k.id === id && k.name === name && k.enabled && !k.unseen);
    expect(controls).toHaveLength(1);
    expect(c.handRest(controls[0]!)).toBe(true);
    expect(c.handLift(0)).toBe('tap');
    return c.act(id);
  }

  // A real first tap opens this closed row; it must not submit the pick.
  expect(tap()).toBe('screen');
  expect(c.ui().handOpen).toBe(pos);
  expect(c.ui().handMoment?.name).toBe('rest');
  const rest = frame();
  const lay = c.layout();
  const [left, top, wide, tall] = rest.row.box! as [number, number, number, number];
  const badges = rest.row.children!.filter(e => e.text_key === tag && !e.hidden);
  expect(badges).toHaveLength(1);
  const b = badges[0]!, [x, y, w, height] = b.box! as [number, number, number, number];
  expect(['pill.dark.plain', 'ribbon.card']).toContain(b.part);
  expect(y).toBeLessThan(0);
  const span = wordWidth(b, rest.file);
  if (span === null || !(span > 0)) throw Error('fixture: missing real badge measurement');
  expect(span).toBeLessThanOrEqual(w);
  const box = blockRect(lay, { x: left + x, y: top + y, width: w, height });
  expect(inside(box, lay.safe)).toBe(true);
  const zone = blockRect(lay, { x: left, y: top + y, width: wide, height: tall - y });
  expect(inside(box, zone)).toBe(true);
  const pane = rest.file.elements.find(e => e.name === 'card pane');
  expect(pane?.box).toBeDefined();
  const paneLeft = pane!.box![0]!;
  expect(left + wide).toBeLessThanOrEqual(paneLeft);

  // Count every painted New in the row including the rank area, not just badge hits.
  function visible({ page }: ReturnType<typeof frame>): Label[] {
    return page.items.filter((t): t is Label => {
      if (t.kind !== 'text' || t.text !== word || !(t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0)) return false;
      const u = t.rect.x + t.rect.width / 2, v = t.rect.y + t.rect.height / 2;
      return u >= zone.x && u < zone.x + zone.width && v >= zone.y && v < zone.y + zone.height;
    });
  }

  function badgeLabel(hits: Label[], light: number) {
    const own = hits.filter(t => inside(t.rect, box));
    expect(own).toHaveLength(1);
    const text = own[0]!;
    expect(text.clip).toBeUndefined();
    expect(text.fade).toBeFalsy();
    expect(text.ends).toBeFalsy();
    expect(text.alpha).toBeCloseTo(light, 6);
    expect(text.rect.width + 1e-6).toBeGreaterThanOrEqual(span! * lay.pxPerUnit);
    return text.rect;
  }

  // Negative control: both keys exist, but the hidden rank contributes no text.
  expect(rest.row.children!.filter(e => e.text_key === rank && e.hidden)).toHaveLength(1);
  const atRest = visible(rest);
  expect(atRest).toHaveLength(1);
  const label = badgeLabel(atRest, 1);
  // A falling row can cross the next row's resting zone. Compare actual painted text
  // with just this row hidden; leave other rows, the detail pane and the flying icon in place.
  function fromRow(now: ReturnType<typeof frame>, row: typeof now.row, all: Label[]): Label[] {
    const without = paint({ ...now.file, elements: now.file.elements.map(e => e === row ? { ...e, hidden: true } : e) });
    const own = all.slice();
    for (const item of newLabels(without)) {
      const index = own.findIndex(t => t.alpha === item.alpha && t.sizePx === item.sizePx
        && t.rect.x === item.rect.x && t.rect.y === item.rect.y
        && t.rect.width === item.rect.width && t.rect.height === item.rect.height);
      if (index < 0) throw Error('hiding a card changed a different New');
      own.splice(index, 1);
    }
    return own;
  }

  function newLabels(page: ReturnType<typeof paint>): Label[] {
    return page.items.filter((t): t is Label => t.kind === 'text' && t.text === word
      && t.alpha > 0 && t.color.alpha > 0 && t.sizePx > 0);
  }

  // This deal supplies three real New cards. Keep the original indices after the two
  // unpicked rows have gone dark, and count each row's ink independently of its rank key.
  const rowsOf = (f: ReturnType<typeof frame>) => f.file.elements.filter(e => e.role === 'row' && e.name.startsWith('card '));
  const rows = rowsOf(rest);
  if (!reduced) {
    expect(rows.map(r => r.name)).toEqual(dealt.map(k => 'card ' + k.item));
    expect(dealt.every(k => k.item && k.isNew && !k.held && k.item !== s.meta.start.loan)).toBe(true);
    expect(rows.map(r => fromRow(rest, r, newLabels(rest.page)).length)).toEqual([1, 1, 1]);
  }
  expect(tap()).toBe('input');
  const counts: number[] = [];
  for (let step = 0; step < (reduced ? 10 : 24); step++) {
    c.step();
    const m = c.ui().handMoment!;
    expect(m).toMatchObject({ name: 'choice', by: 'pick', chosen: pos, step, steps: 24 });
    expect(c.ui().handOpen).toBe(pos);
    expect(h.cards).toHaveLength(dealt.length);
    expect(m.before).toHaveLength(dealt.length);
    dealt.forEach((original, i) => {
      expect(h.cards[i]).toBe(original);
      expect(m.before?.[i]).toBe(original);
    });
    if (!reduced) {
      const now = frame(), current = rowsOf(now), all = newLabels(now.page);
      expect(current.map(r => r.name)).toEqual(rows.map(r => r.name));
      expect(m.parts.swap).toBeNull();
      expect(m.parts.slotLit).toBe(false);
      const flying = step >= 8 && step < 23;
      expect(m.parts.flight !== null).toBe(flying);
      const icons = now.file.elements.filter(e => e.name.endsWith(' in flight'));
      expect(icons).toHaveLength(flying ? 1 : 0);
      if (flying) expect(icons[0]!.children).toBeUndefined();
      for (const [i, row] of current.entries()) {
        const chosen = i === pos, part = m.parts.cards[i]!;
        const fall = chosen ? 0 : Math.min(1, step / 9);
        const light = chosen ? 1 - Math.max(0, step - 12) / 12 : Number(step < 9);
        expect(part.rise).toBe(1);
        expect(part.fall).toBeCloseTo(fall, 6);
        expect(part.light).toBeCloseTo(light, 6);
        expect(part.pulse !== null).toBe(chosen && step < 11);
        const alpha = light * (1 - fall ** 3);
        const hits = fromRow(now, row, all);
        counts.push(hits.length);
        if (!alpha) {
          expect(row.hidden).toBe(true);
          expect(hits).toHaveLength(0);
          continue;
        }
        expect(row.hidden).not.toBe(true);
        expect(row.opacity ?? 1).toBeCloseTo(alpha, 6);
        const [x0, y0, , h0] = rows[i]!.box! as [number, number, number, number];
        const badge = rows[i]!.children!.find(e => e.text_key === tag && !e.hidden)!;
        const [u, v, bw, bh] = badge.box! as [number, number, number, number];
        const room = blockRect(lay, { x: x0 + u, y: y0 + v + h0 * fall ** 3 / 4, width: bw, height: bh });
        expect(inside(room, lay.safe)).toBe(true);
        const tags = hits.filter(t => inside(t.rect, room));
        expect(tags).toHaveLength(1);
        expect(tags[0]!.alpha).toBeCloseTo(alpha, 6);
        expect(tags[0]!.clip).toBeUndefined();
        if (chosen) sameBox(badgeLabel(hits, alpha), label);
      }
      continue;
    }
    expect(m.parts.flight).toBeNull();
    expect(m.parts.slotLit).toBe(true);
    const light = m.parts.cards[pos]!.light;
    expect(light).toBeCloseTo(1 - step / 9, 6);
    const now = frame();
    expect(now.page).not.toBe(rest.page);
    expect(now.row).not.toBe(rest.row);
    const hits = visible(now);
    if (step < 9) {
      expect(light).toBeGreaterThan(0);
      expect(now.row.hidden).not.toBe(true);
      expect(now.row.box).toEqual(rest.row.box);
      expect(now.row.opacity ?? 1).toBeCloseTo(light, 6);
      sameBox(badgeLabel(hits, light), label);
      counts.push(hits.length);
    } else {
      expect(light).toBe(0);
      expect(now.row.hidden).toBe(true);
      expect(hits).toHaveLength(0);
    }
  }
  if (reduced) expect(counts).toEqual([1, 1, 1, 1, 1, 1, 1, 1, 1]);
  else expect(counts).toEqual(Array.from({ length: 24 }, (_, step) => dealt.map((_, i) => Number(i === pos || step < 9))).flat());
}

test('reduced sideways 150 first pick keeps one New on the opened row until it fades', () => firstPick(true));
test('moving sideways 150 first pick keeps one New per visible row through pulse, fall, flight and lift', () => firstPick(false));
