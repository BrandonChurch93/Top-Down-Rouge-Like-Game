// 037:4,6. The exact 16:9 controls miss the one-pixel gutter between
// a centred deal and the wave's top-left pins. Earn the hand before binding.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { settingNumber } from '../../src/data/index';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    await loadLayout('hud', 'hud_wave', 'computer', pct);
    await loadLayout(id, moment, 'computer', pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', m, 'computer', pct);
  }
});

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.width > 0 && a.height > 0
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const meets = (a: Rect, b: Rect) => a.x < b.x + b.width && b.x < a.x + a.width
  && a.y < b.y + b.height && b.y < a.y + a.height;
const clean = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const lines = (page: Composed, key: string) => page.items.filter(k => k.kind === 'text' && k.alpha > 0
  && k.sizePx > 0 && k.color.alpha > 0 && clean(k.text) === clean(words(key)));
const slots = (page: Composed) => page.items.filter(k => k.kind === 'rect' && k.alpha > 0
  && (k.piece?.part === 'slot.hud' || k.piece?.part === 'slot.hud.final'));

function show(c: Core) {
  const pct = c.store.textSizePct(), layout = c.layout(), state = c.state()!, ui = c.ui();
  const get = (screen: string, m: string) => loadedLayout(screen, m, 'computer', pct);
  const source = get(id, moment)!;
  const room = roomUnderBanner(id, source, moment, c.banner(), m => get(id, m));
  const options: ComposeOptions = { words, nameOf, overScene: true, scroll: {}, shut: c.shut,
    deviceScale: c.window().deviceScale, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const bind = (file: LayoutFile) => bound(id, file, state, ui, !c.fixed(), room.sibling,
    c.view(), c.flashing(), 'presenter', false);
  const paint = (file: LayoutFile) => compose(overRide(underBanner(id, c.saveStands(), file, get)!), layout, options);
  const laid = bind(room.file), page = paint(laid);
  // As in pc-live-new-9681, the identical detached source cannot borrow
  // the resident-only treatment. Its targets are the untouched control.
  const stock = () => paint(bind(structuredClone(room.file)));
  return { page, stock, source, laid };
}

function earn(width: number, height: number, pct = 100, inset = 0, deviceScale = 1) {
  const wide = windowOf('wide');
  const window = { ...wide, name: null, width, height, deviceScale, touch: false,
    insets: { ...wide.insets, left: inset } };
  const c = createCore({ window, seed: 20261215, handMoment: true });
  c.setTextSize(pct);
  c.setAttached({ keyboard: true, controller: false });
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  const state = c.state()!;
  let entry: number | undefined;
  for (let i = 0; i < handLimit() && !state.run.end; i++) {
    c.step();
    const h = state.run.overlay, m = c.ui().handMoment;
    if (h?.kind !== 'hand') continue;
    if (m?.name === 'entrance' && m.step === 0 && entry === undefined)
      entry = lines(show(c).page, 'run.card.badge_new').length;
    if (m?.name !== 'rest' || state.run.gateTick < h.inputFrom) continue;
    expect(c.screen()).toMatchObject(HAND_STANDARD);
    expect([c.ui().lesson?.device, h.handNo, h.op, h.cards.map(k => k.isNew)])
      .toEqual(['keys', 1, 1, [true, true, true]]);
    expect(c.layout()).toMatchObject({ family: 'computer', widthPx: width, heightPx: height,
      insetsPx: { left: inset * deviceScale } });
    const shot = show(c), { page } = shot;
    console.log(JSON.stringify({ width, height, pct, inset, deviceScale, entry, G: state.run.gateTick,
      T: state.clock.tick, cards: h.cards.map(k => k.item), block: c.layout().block,
      slots: slots(page).length, labels: lines(page, 'run.card.badge_new').length,
      lessons: [FIRST_CARD, CARD_TOOLS].map(key => lines(page, key).length) }));
    return { c, ...shot };
  }
  throw Error('No settled opening deal');
}

for (const [width, height] of [
  [960, 540], [961, 540], [960, 541], [1280, 720], [1281, 720], [1280, 721],
  // The limiting side can multiply back just above its integer size on either axis.
  [992, 558], [992, 559], [1000, 563], [1291, 726],
]) {
  it('keeps the visible opening deal and pinned wave at ' + width + 'x' + height, () => {
    const { c, page, stock } = earn(width, height);
    const layout = c.layout();
    const visible = (k: Item) => k.alpha > 0 && inside(k.rect, layout.safe) && (!k.clip || inside(k.rect, k.clip));
    const labels = lines(page, 'run.card.badge_new');
    const shapes = (p: Composed) => p.controls.map(({ id, enabled, unseen, drawn, hit }) =>
      ({ id, enabled, unseen, drawn, hit }));
    expect(shapes(page)).toEqual(shapes(stock()));
    const targets = page.controls.filter(t => !t.unseen && /^(card:|run\.card\.tool_)/.test(t.id));
    expect(targets).toHaveLength(7);
    for (const t of targets) {
      expect(t.hit).toEqual(t.drawn);
      expect(inside(t.drawn, layout.safe)).toBe(true);
    }
    const cards = targets.filter(t => t.id.startsWith('card:'));
    expect(cards).toHaveLength(3);
    for (const card of cards) {
      const rims = card.over.filter(i => i.kind !== 'text' && visible(i)
        && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
      const own = labels.filter(i => visible(i) && rims.some(r => inside(i.rect, r.rect)));
      expect(own).toHaveLength(1);
      expect(page.items.slice(page.items.indexOf(own[0]) + 1).some(k => k.alpha > 0
        && meets(k.rect, own[0].rect) && (!k.clip || meets(k.clip, own[0].rect)))).toBe(false);
    }
    for (const key of [FIRST_CARD, CARD_TOOLS]) expect(lines(page, key).filter(visible)).toHaveLength(1);
    const plates = page.items.filter(k => k.kind === 'rect' && visible(k) && k.piece?.part === 'plate.lesson');
    expect(plates).toHaveLength(2);
    const shade = page.items.findIndex(k => k.kind === 'rect' && k.fill?.alpha === 1 - settingNumber('level_up_field_light')
      && k.rect.width === width && k.rect.height === height);
    expect(shade).toBeGreaterThanOrEqual(0);
    const wave = loadedLayout('hud', 'hud_wave', 'computer', 100)!;
    const homes = wave.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
      const [x, y, w, h] = e.box!;
      return pinnedRect(layout, { x, y, width: w, height: h }, 'top_left');
    });
    expect(homes).toHaveLength(12);
    const lit = slots(page).filter(k => visible(k) && page.items.indexOf(k) > shade);
    const occupied = homes.filter(r => lit.some(k => inside(r, k.rect) && inside(k.rect, r)));
    expect.soft([labels.length, slots(page).length, occupied.length]).toEqual([3, 12, 12]);
    for (const r of occupied) {
      expect(targets.some(t => meets(t.drawn, r)) || plates.some(p => meets(p.rect, r))).toBe(false);
    }
    const starter = page.items.slice(shade + 1).filter((k): k is Exclude<Item, { kind: 'text' }> =>
      k.kind !== 'text' && visible(k) && inside(k.rect, homes[0]));
    expect.soft(starter.flatMap(k => k.art ? [k.art.address] : [])).toEqual([itemAddress('greatsword')]);
    expect.soft(starter.filter(k => k.piece?.part === 'pips' && k.piece.state?.includes('filled'))).toHaveLength(1);
  });
}

for (const [width, height, pct, inset, dpr] of [
  [944, 531, 100, 0, 1], [962, 540, 100, 0, 1], [960, 542, 100, 0, 1],
  [980, 540, 100, 0, 1], [1024, 540, 100, 0, 1], [961, 540, 100, 1, 1],
  [1921, 1080, 100, 0, 2], [961, 540, 125, 0, 1], [960, 541, 150, 0, 1],
  // Two pixels, then the first possible remainders above one: 17/16 high and 10/9 wide.
  [992, 560, 100, 0, 1], [999, 563, 100, 0, 1], [986, 554, 100, 0, 1],
]) {
  it('keeps stock outside fit ' + [width, height, pct, inset, dpr].join('/'), () => {
    const { page, stock } = earn(width, height, pct, inset, dpr);
    expect(page).toEqual(stock());
  });
}
