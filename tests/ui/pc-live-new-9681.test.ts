// 9534 measures armed faces at the largest size; 9615 measures the prompt.
// Neither counts the ordinary face reached by a mouse waiting on the field.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { handPortico } from '../../src/app/hand-portico';
import { faceBearing, faceTold } from '../../src/app/inputs/face';
import { mouseRamp } from '../../src/app/inputs/mouse';
import { reachTold } from '../../src/app/inputs/pointer-column';
import { PointerVoice } from '../../src/app/inputs/pointer-voice';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { handCards } from '../../src/ui/binders/hand-parts';
import { HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { BINDERS, bound } from '../../src/ui/bound';
import { compose, type ComposeOptions, type Item } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import type { Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const point = { x: 173, y: 320 }, family = 'computer';
const rank = 'run.card.rank_new', tag = 'run.card.badge_new';
const banish = 'run.card.tool_banish', hold = 'run.card.tool_hold';
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
      await loadLayout('level_up', m, family, pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', m, family, pct);
    await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
  }
});

function hand(c: Core) {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw Error('Expected an earned hand');
  return h;
}

function advance(c: Core, done: () => boolean) {
  const limit = handLimit();
  for (let n = 0; n < limit && !done() && !c.state()!.run.end; n++) c.step();
  expect(done()).toBe(true);
}

function ride(pct: number, width = 960, seed = SEED) {
  const window = { ...windowOf('wide'), name: null, width, height: 540, deviceScale: 1, touch: false };
  const c = createCore({ window, seed, handMoment: true });
  c.setTextSize(pct);
  c.act('menu.title.ride');
  const state = c.state()!, voice = new PointerVoice(), dead = mouseRamp(c.data).deadzoneL;
  const move = (at: typeof point) => voice.step({ live: true, at, out: false, touched: false,
    padUsed: false, deadPx: dead * width / state.view.w });
  expect(move({ x: 223, y: 210 })).toBeNull();
  c.step();
  expect(move(point)).toEqual(point);
  function earn(n: number) {
    const mount = state.rider.pos, reach = reachTold(voice, point, window, state.view, mount, dead)!;
    const facts = { stickOn: false, aim: null, mouseOn: true, mount,
      pointer: { x: mount.x + reach.x, y: mount.y + reach.y } };
    const direction = faceBearing(facts)!;
    c.face(faceTold(facts), direction.x, direction.y);
    advance(c, () => state.run.overlay?.kind === 'hand' && hand(c).handNo === n
      && c.ui().handMoment?.name === 'rest' && state.run.gateTick >= hand(c).inputFrom);
    expect(c.ui().lesson?.device).toBe('keys');
    expect(c.layout()).toMatchObject({ family, widthPx: width, heightPx: 540 });
    expect(hand(c)).toMatchObject({ op: 1, level: n + 1 });
  }
  earn(1);
  return { c, earn };
}

function draw(c: Core) {
  const screen = c.screen(), { id, moment } = screen, pct = c.store.textSizePct();
  const get = (s: string, m: string) => loadedLayout(s, m, family, pct);
  const source = get(id, formMoment(id, moment!, family, pct))!, before = JSON.stringify(source);
  const room = roomUnderBanner(id, source, moment, c.banner(), m => get(id, m));
  const state = c.state()!, ui = c.ui(), layout = c.layout(), view = c.view(), flashing = c.flashing();
  const options: ComposeOptions = { words, nameOf, deviceScale: 1, shut: c.shut, overScene: true, scroll: {},
    cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, height) => iconWidth(COMMITTED, p, height) };
  const file = bound(id, room.file, state, ui, true, room.sibling, view, flashing, 'presenter', false);
  const carried = overRide(underBanner(id, c.saveStands(), file, get)!);
  const laid = id !== 'level_up' || pct === 100 ? carried : handPortico({ core: c, screen, room, carried,
    state, ui, layout, view, flashing, options, contact: null,
    mouse: () => ({ lastDevice: 'pointer', fingerLast: false, held: null, clear: true }) }, () => null);
  const page = compose(laid, layout, options);
  // A detached form is not the resident file. Compare the whole ordinary
  // binding, including any separate reading, with just the rank bit restored.
  if (id === 'level_up' && pct !== 150) {
    const copy = structuredClone(room.file);
    const bind = (host: LayoutFile) => {
      const f = structuredClone(host);
      BINDERS[id]!(f.elements, { screen: id, file: f, carried: host, sibling: room.sibling, state, ui, view, flashing });
      return f;
    };
    const baseline = bind(copy), live = bind(room.file);
    expect(live).toEqual(file);
    for (const [i, row] of handCards(live.elements).entries()) {
      const original = handCards(baseline.elements)[i]!;
      for (const [j, k] of row.children!.entries()) {
        if (k.hidden && k.text_key === rank && k.name.endsWith(' rank words') && hand(c).cards[i]!.isNew
            && layout.widthPx === 960) original.children![j]!.hidden = true;
      }
    }
    expect(live).toEqual(baseline);
  }
  expect(JSON.stringify(source)).toBe(before);
  return { page, laid };
}

const crosses = (a: Rect, b: Rect) => a.x + a.width > b.x && a.x < b.x + b.width
  && a.y + a.height > b.y && a.y < b.y + b.height;
const fresh = (k: Item) => k.kind === 'text' && k.alpha > 0 && k.color.alpha > 0
  && k.sizePx > 0 && k.text === words(tag);

function measure(c: Core, stage: string) {
  const { page, laid } = draw(c), rows = handCards(laid.elements);
  expect(rows).toHaveLength(3);
  const all = page.items.filter(fresh);
  const faces = rows.map((row, i) => {
    const target = page.controls.find(t => !t.unseen && t.id === 'card:' + i)!;
    expect(target.name).toBe('card ' + hand(c).cards[i]!.item);
    expect(row.children!.filter(k => !k.hidden && k.text_key === tag)).toHaveLength(1);
    const ink = all.filter(k => target.over.includes(k) || crosses(k.rect, target.drawn));
    return { face: target.drawn, labels: ink.map(k => k.rect) };
  });
  console.log('PC', c.store.textSizePct(), stage, JSON.stringify({ faces, all: all.length }));
  return faces.map(f => f.labels.length);
}

function parked(c: Core) {
  const target = [...draw(c).page.controls].reverse().find(({ hit: b, unseen }) => !unseen
    && point.x >= b.x && point.y >= b.y && point.x < b.x + b.width && point.y < b.y + b.height);
  if (hand(c).handNo === 1) expect(target?.id).toBe('card:0');
  c.handFocus(target ?? null);
}

function use(c: Core, id: string) {
  const t = draw(c).page.controls.find(k => k.id === id && k.enabled && !k.unseen);
  if (!t) throw Error('No live ' + id);
  c.handFocus(t);
  expect(c.act(id)).not.toBe('none');
}

for (const pct of [100, 125]) {
  it('one New through parked pick, tools and Cancel at ' + pct + '%', () => {
    const { c } = ride(pct);
    const state = c.state()!;
    const kept = () => structuredClone([hand(c), state.charges, state.build, state.clock.tick, state.enemies, state.rider]);
    const before = kept();
    expect(hand(c).cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    const counts: Record<string, number[]> = { rest: measure(c, 'rest') };
    parked(c);
    expect(c.ui().handFocus).toEqual({ card: 0 });
    counts.parked = measure(c, 'parked');
    for (const tool of [hold, banish]) {
      use(c, tool);
      expect(c.ui().handMode).toBe(tool === hold ? 'hold' : 'banish');
      counts[tool] = measure(c, tool);
      use(c, tool);
      expect(c.ui().handMode).toBe('pick');
      counts['off ' + tool] = measure(c, 'off ' + tool);
    }
    use(c, banish);
    use(c, 'card:1');
    c.step();
    expect(c.screen().moment).toBe('banish_new');
    use(c, 'run.card.cancel');
    c.step();
    expect(c.ui().handMode).toBe('pick');
    expect(kept()).toEqual(before);
    counts.back = measure(c, 'back');
    expect(counts).toEqual(Object.fromEntries(Object.keys(counts).map(k => [k, [1, 1, 1]])));
  });
}

it('second natural deal after taking Lance at 100%', () => {
  const { c, earn } = ride(100);
  parked(c);
  use(c, 'card:0');
  advance(c, () => !c.state()!.run.overlay && !c.ui().handMoment);
  earn(2);
  expect(hand(c).cards.map(k => k.item)).toEqual(['censer', 'iron_bulwark', 'longbow']);
  const rest = measure(c, 'second');
  parked(c);
  expect([rest, measure(c, 'second parked')]).toEqual([[1, 1, 1], [1, 1, 1]]);
});

it('keeps the separate reading off the 150% face', () => {
  const { c } = ride(150);
  parked(c);
  expect(measure(c, 'largest')).toEqual([1, 1, 1]);
});

it('keeps the upgrade and leaves a non-full block alone', () => {
  const { c } = ride(125, 960, SEED + 4);
  expect(hand(c).cards[2]).toMatchObject({ item: 'greatsword', rank: 2, isNew: false });
  const row = handCards(draw(c).laid.elements)[2]!;
  expect(row.children!.find(k => !k.hidden && k.text_key === 'run.card.rank_change')?.vars)
    .toEqual({ from: 1, to: 2 });
  const other = ride(100, 980).c;
  expect(other.layout().block.width).toBeLessThan(other.layout().widthPx);
  draw(other);
});
