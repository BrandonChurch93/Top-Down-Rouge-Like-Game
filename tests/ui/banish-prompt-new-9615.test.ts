// 9534 stops at the armed tool. A press replaces its file with a whole
// new hand under the question, even on the card the panel will cover.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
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
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, toHand, windowOf } from '../app/helpers';

const prompt = 'banish_confirm', banish = 'run.card.tool_banish', hold = 'run.card.tool_hold';
const rank = 'run.card.rank_new', badge = 'run.card.badge_new';
const scales = [100, 125, 150];
beforeAll(async () => {
  await widths();
  for (const pct of scales) {
    for (const moment of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_held_card'])
      await loadLayout('level_up', moment, 'computer', pct);
    for (const moment of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', moment, 'computer', pct);
    for (const moment of ['banish_new', 'banish_carried'])
      await loadLayout(prompt, formMoment(prompt, moment, 'computer', pct), 'computer', pct);
  }
});

function deal(c: Core) {
  const h = c.state()!.run.overlay;
  if (h?.kind !== 'hand') throw Error('Expected the earned hand');
  return h;
}

function open(pct: number, seed = SEED) {
  const window = { ...windowOf('wide'), name: null, width: 960, height: 540, deviceScale: 1 };
  const c = createCore({ window, seed, handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('keys');
  toHand(c);
  for (let i = 0; i < handLimit() && c.ui().handMoment?.name !== 'rest'; i++) c.step();
  expect(c.layout()).toMatchObject({ family: 'computer', widthPx: 960, heightPx: 540 });
  expect(deal(c)).toMatchObject({ handNo: 1, op: 1, level: 2 });
  expect(c.ui().handMoment?.name).toBe('rest');
  return c;
}

const newInk = (i: Item) => i.kind === 'text' && i.text === words(rank)
  && i.alpha > 0 && i.color.alpha > 0 && i.sizePx > 0;

function draw(c: Core, state = c.state()!) {
  const { id, moment } = c.screen(), pct = c.store.textSizePct();
  c.promptCaps(id === prompt ? { by: 'keys', on: null } : null);
  const get = (screen: string, m: string) => loadedLayout(screen, m, 'computer', pct);
  const source = get(id, formMoment(id, moment!, 'computer', pct))!;
  const { file, sibling } = roomUnderBanner(id, source, moment, c.banner(), m => get(id, m));
  const ui = c.ui(), view = c.view(), flashing = c.flashing(), before = JSON.stringify(source);
  const stock: LayoutFile = { ...file, elements: structuredClone(file.elements) };
  BINDERS[id]!(stock.elements, { screen: id, file: stock, carried: file, state, ui, sibling, view, flashing });
  const laid = bound(id, file, state, ui, !c.fixed(), sibling, view, flashing, 'presenter', false);
  expect(JSON.stringify(source)).toBe(before);
  const options: ComposeOptions = { words, nameOf, scroll: {}, shut: c.shut, overScene: true, deviceScale: 1,
    cut: p => COMMITTED.parts[p] !== undefined, well: (p, rect) => wellOf(COMMITTED, p, rect),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const paint = (f: LayoutFile) => compose(overRide(underBanner(id, c.saveStands(), f, get)!), c.layout(), options);
  const page = paint(laid), original = paint(stock);
  expect(page.controls).toEqual(original.controls);
  expect(page.items.filter(i => !newInk(i))).toEqual(original.items.filter(i => !newInk(i)));
  return { laid, stock, paint, page };
}

function press(c: Core, id: string) {
  const target = draw(c).page.controls.find(t => t.id === id && t.enabled);
  if (!target) throw Error('Missing target ' + id);
  c.handFocus(target);
  expect(c.act(id)).not.toBe('none');
}

function ask(c: Core, index: number) {
  press(c, banish);
  press(c, 'card:' + index);
  c.step();
  expect(deal(c).banishAsk).toBe(index);
  expect(c.screen().id).toBe(prompt);
  return draw(c);
}

const kept = (c: Core) => {
  const { charges, build, clock, rider, enemies } = c.state()!;
  return structuredClone({ hand: deal(c), charges, build, tick: clock.tick, rider, enemies });
};

for (const pct of scales) {
  it('one New on each face behind the live Banish question at ' + pct + '%', () => {
    const c = open(pct);
    expect(deal(c).cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
    const before = kept(c);
    c.handFocus(draw(c).page.controls.find(t => t.id === 'card:0')!);
    expect(c.ui().handFocus).toEqual({ card: 0 });
    const reading = draw(c);
    expect(reading.laid).toEqual(reading.stock);
    for (const tool of [hold, banish]) {
      press(c, tool);
      press(c, tool);
      expect(c.ui().handMode).toBe('pick');
    }
    const { laid, stock, paint, page } = ask(c, 1);
    expect(c.screen().moment).toBe('banish_new');
    const cut = laid.elements.findIndex(e => e.dim === 'panel');
    expect(cut).toBeGreaterThan(0);
    expect(laid.elements.slice(cut)).toEqual(stock.elements.slice(cut));
    const under = laid.elements.slice(0, cut), rows = handCards(under);
    expect(rows.map(row => row.name)).toEqual(deal(c).cards.map(k => 'card ' + k.item));
    const background = paint({ ...laid, elements: under });
    // Like plates share their lift. Keep the whole row together and use
    // the drawn columns, not the enlarged hit boxes, to attribute its ink.
    const faces = rows.map((_, i) => background.controls.find(t => t.id === 'card:' + i)!.drawn);
    const counts = rows.map((row, i) => {
      const face = faces[i]!, next = faces[i + 1];
      if (next) expect(face.x + face.width).toBeLessThanOrEqual(next.x);
      const onFace = (k: Item) => newInk(k) && k.rect.x + k.rect.width / 2 >= face.x
        && k.rect.x + k.rect.width / 2 < face.x + face.width;
      const ink = background.items.filter(onFace);
      expect(page.items.filter(onFace)).toEqual(ink);
      const tags = row.children!.filter(k => !k.hidden && k.text_key === badge);
      expect(tags).toHaveLength(1);
      console.log('Banish background', pct, row.name, JSON.stringify(ink));
      return ink.length;
    });
    press(c, 'run.card.cancel');
    c.step();
    expect(c.screen().id).toBe('level_up');
    expect(c.ui().handMode).toBe('pick');
    expect(kept(c)).toEqual(before);
    const back = draw(c);
    expect(back.laid).toEqual(back.stock);
    expect(counts, 'one composed New per background card').toEqual([1, 1, 1]);
    for (const row of handCards(stock.elements.slice(0, cut))) for (const child of row.children!)
      if (child.text_key === rank && child.name.endsWith(' rank words')) child.hidden = true;
    expect(laid).toEqual(stock);
  });
}

it('keeps an actual upgrade and its carried question', () => {
  const c = open(150, SEED + 4);
  expect(deal(c).cards[2]).toMatchObject({ item: 'greatsword', isNew: false, rank: 2 });
  const { laid, stock } = ask(c, 2);
  expect(c.screen().moment).toBe('banish_carried');
  expect(laid).toEqual(stock);
  expect(handCards(laid.elements)[2]!.children!.find(k => !k.hidden && k.text_key === 'run.card.rank_change')?.vars)
    .toEqual({ from: 1, to: 2 });
});

it('keeps the rank under Held and Found instead of treating either tag as New', () => {
  const c = open(150);
  press(c, hold);
  press(c, 'card:0');
  for (let i = 0; i < handLimit() && (!deal(c).cards[0]!.held || c.ui().handMoment?.name !== 'rest'); i++) c.step();
  expect(deal(c).cards[0]!.held).toBe(true);
  const held = ask(c, 1);
  const fresh = open(150);
  ask(fresh, 1);
  // A loan is a separate start condition; only the binder sees this copy.
  const loan = structuredClone(fresh.state()!);
  loan.meta.start.loan = deal(fresh).cards[0]!.item;
  const found = draw(fresh, loan);
  for (const [picture, tag] of [[held, 'run.card.badge_held'], [found, 'run.card.badge_found']] as const) {
    const row = handCards(picture.laid.elements)[0]!;
    expect(row).toEqual(handCards(picture.stock.elements)[0]);
    const keys = row.children!.filter(k => !k.hidden).map(k => k.text_key);
    expect(keys).toContain(tag);
    expect(keys).toContain(rank);
    expect(keys).not.toContain(badge);
  }
});
