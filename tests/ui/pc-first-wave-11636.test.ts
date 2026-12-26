// 037:4,6,14. An opening shot at step zero has no ink; a settled shot misses
// the stagger. Follow the held presenter, without a pointer or a second hand.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { formsOf } from '../../src/app/forms';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions, type Item } from '../../src/ui/compose';
import { HAND_STANDARD } from '../../src/ui/flow';
import { itemAddress } from '../../src/ui/item-art';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { pinnedRect, type Rect } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, windowOf } from '../app/helpers';

const { id, moment } = HAND_STANDARD;
const forms = formsOf();
beforeAll(async () => {
  await widths();
  await forms.hold('computer', 100, true);
  expect(forms.state('computer', 100)).toBe('held');
});

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.width > 0 && a.height > 0
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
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
  expect(room.file).toBe(source);
  const file = bound(id, source, state, ui, !c.fixed(), room.sibling,
    c.view(), c.flashing(), 'presenter', false);
  const laid = overRide(underBanner(id, c.saveStands(), file, get)!);
  const page = compose(laid, layout, options);
  const visible = (k: Item) => k.alpha > 0 && inside(k.rect, layout.safe) && (!k.clip || inside(k.rect, k.clip));
  const labels = lines(page, 'run.card.badge_new').filter(visible);
  const controls = page.controls.filter(t => !t.unseen && /^(card:|run\.card\.tool_)/.test(t.id));
  const cards = controls.filter(t => t.id.startsWith('card:'));
  const rim = cards.map(t => labels.filter(k => t.over.some(i => i.kind !== 'text' && visible(i)
    && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card') && inside(k.rect, i.rect))).length);
  const wave = get('hud', 'hud_wave')!;
  const homes = wave.elements.filter(e => /^(weapon|relic) slot \d+$/.test(e.name)).map(e => {
    const [x, y, width, height] = e.box! as [number, number, number, number];
    return pinnedRect(layout, { x, y, width, height }, 'top_left');
  });
  expect(homes).toHaveLength(12);
  const field = ui.handMoment!.parts.field;
  const shade = page.items.findIndex(k => k.kind === 'rect' && k.fill?.alpha === 1 - field
    && k.rect.width === layout.widthPx && k.rect.height === layout.heightPx);
  if (field < 1) expect(shade).toBeGreaterThanOrEqual(0);
  const lit = slots(page).filter(k => visible(k) && page.items.indexOf(k) > shade);
  const pinned = homes.filter(r => lit.some(k => inside(k.rect, r) && inside(r, k.rect)));
  const sword = page.items.slice(shade + 1).filter(k => k.kind !== 'text' && visible(k)
    && k.art?.address === itemAddress('greatsword') && inside(k.rect, homes[0]!));
  return { count: cards.length, labels: labels.length, rim, gear: [slots(page).length, pinned.length, sword.length],
    controls: controls.length, lessons: [FIRST_CARD, CARD_TOOLS].map(k => lines(page, k).filter(visible).length) };
}

for (const width of [960, 961]) for (const calm of [false, true]) {
  it('earned keys opening ' + width + 'x540 ' + (calm ? 'calm' : 'rise'), () => {
    const window = { ...windowOf('wide'), name: null, width, height: 540, touch: false, deviceScale: 1 };
    const c = createCore({ window, seed: 20261215, handMoment: true, forms: forms.state });
    if (calm) c.setReduceMotion('on');
    c.setAttached({ keyboard: true, controller: false });
    c.setRideDevice('keys');
    c.act('menu.title.ride');
    const state = c.state()!;
    const frames: { step: number; shot: ReturnType<typeof show> }[] = [];
    let steps = 0;
    for (let n = 0; n < handLimit() && !state.run.end; n++) {
      c.step();
      const h = state.run.overlay;
      if (h?.kind !== 'hand') continue;
      const ui = c.ui(), m = ui.handMoment!;
      expect(c.screen()).toMatchObject(HAND_STANDARD);
      expect([c.fixed(), c.holding(), c.halted(), c.banner(), c.options().reduceMotion, c.store.textSizePct()])
        .toEqual([false, false, false, null, calm, 100]);
      expect([ui.lesson?.device, ui.handDetail ?? null, ui.handChain, h.handNo, h.op, state.xp.handQueue.length,
        state.stats.cards, m.before, m.chosen, h.cards.map(k => k.isNew && !!k.item && !k.held)])
        .toEqual(['keys', null, { from: 1, to: 1 }, 1, 1, 0, 0, null, null, [true, true, true]]);
      if (m.name === 'entrance') {
        expect(ui.handFocus ?? null).toBeNull();
        steps = m.steps!;
        const count = m.parts.cards.filter(k => k.light > 0 && k.rise > 0).length;
        if (count) {
          const shot = show(c);
          expect(shot.count).toBe(count);
          frames.push({ step: m.step!, shot });
        }
        continue;
      }
      expect(m.name).toBe('rest');
      if (state.run.gateTick < h.inputFrom) continue;
      const rest = show(c);
      expect(rest).toEqual({ count: 3, labels: 3, rim: [1, 1, 1], gear: [12, 12, 1], controls: 7, lessons: [1, 1] });
      expect(frames.at(-1)?.step).toBe(steps - 1);
      expect([...new Set(frames.map(f => f.shot.count))]).toEqual(calm ? [3] : [1, 2, 3]);
      const report = frames.filter(({ shot }, i) => !i || JSON.stringify(shot) !== JSON.stringify(frames[i-1]!.shot));
      console.log(JSON.stringify({ width, calm, steps, cards: h.cards.map(k => k.item), report, rest }));
      const wrong = frames.filter(({ shot }) => shot.labels !== shot.count || shot.rim.some(n => n !== 1));
      const shifted = frames.filter(({ shot }) => shot.gear.some((n, i) => n !== rest.gear[i]));
      expect.soft(wrong.map(f => f.step), 'one visible New per lit face').toEqual([]);
      expect.soft(shifted.map(f => f.step), 'same twelve bright homes and starter art as rest').toEqual([]);
      return;
    }
    throw Error('No settled first hand');
  });
}
