import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { ringOn } from '../../src/app/focus-ring';
import { formsOf } from '../../src/app/forms';
import { handPortico } from '../../src/app/hand-portico';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import styles from '../../src/data/ui/styles.json';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { COMMITTED, lay, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { wholeBox } from '../../src/ui/whole-px';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, makeCore, SEED, toHand, windowOf } from '../app/helpers';

const cards = (p: Composed) => p.controls.filter(c => c.id.startsWith('card:'));
const plates = (p: Composed) => p.items.flatMap(i =>
  i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson' ? [wholeBox(i.rect)] : []);
const targets = (p: Composed) => p.controls.map(c => [c.id, c.hit, c.drawn, c.enabled, c.unseen]);

async function first() {
  await widths();
  const core = makeCore();
  const { family } = core.layout();
  const pct = core.store.textSizePct();
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const moment of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', moment, family, pct);
  for (const moment of ['hand_standard', 'hand_pick_hold', 'hand_held_card', 'hand_pick_banish'])
    await loadLayout('level_up', moment, family, pct);
  toHand(core);
  const draw = () => {
    const { id, moment } = core.screen();
    const sibling = (m: string) => loadedLayout(id, m, family, pct);
    const file = bound(id, sibling(moment!)!, core.state(), core.ui(), true, sibling,
      core.view(), core.flashing(), 'presenter');
    return compose(file, core.layout(), { overScene: true, words, nameOf, deviceScale: core.window().deviceScale, shut: core.shut });
  };
  return { core, draw };
}

it('leaves air between the full focus stroke of every computer choice and the charges lesson', async () => {
  const { core, draw } = await first();
  const plain = draw(), lessons = plates(plain);
  const deal = core.state()!.run.overlay;
  expect(deal?.kind === 'hand' && deal.cards.map(c => c.item))
    .toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  expect(lessons).toHaveLength(2);
  expect(cards(plain)).toHaveLength(3);
  const lower = Math.max(...lessons.map(r => r.y));
  const tools = plain.controls.filter(c => c.id.startsWith('run.card.tool_'));
  expect(tools).toHaveLength(4);
  expect(tools.map(t => t.drawn.y)).toEqual([888, 888, 888, 888]);
  const unit = core.layout().pxPerUnit;
  for (const device of ['keys', 'controller', 'mouse_point', 'mouse_hold'] as const) {
    core.setRideDevice(device);
    for (const choice of cards(plain)) {
      core.handFocus(choice);
      const page = draw();
      expect(targets(page)).toEqual(targets(plain));
      expect(plates(page)).toEqual(lessons);
      for (const key of [FIRST_CARD, CARD_TOOLS])
        expect(page.items.filter(i => i.kind === 'text' && i.alpha > 0 && i.text === words(key))).toHaveLength(1);
      const on = page.controls.find(c => c.id === choice.id)!;
      expect(on.drawn).toEqual(on.hit);
      expect(on.enabled).toBe(true);
      const ring = ringOn(on, unit)!;
      // paint.ringLines: the gold centre is one width outside ring.rect.
      // Its outer half and the entire adjoining dark stroke still paint.
      const gold = ring.rect.y + ring.rect.height + ring.width + ring.width / 2;
      const dark = gold + styles.focus_ring.dark_w * unit;
      if (device === 'keys' || device === 'controller')
        expect(lower - dark, device + ' ' + on.id).toBe(2);
    }
    for (const tool of tools) {
      core.handFocus(tool);
      const page = draw();
      expect(targets(page)).toEqual(targets(plain));
      expect(plates(page)).toEqual(lessons);
    }
    core.handFocus(null);
  }
});

it('fits the earned keyboard reading around both lessons without touching the focus outline', async () => {
  const forms = formsOf();
  await forms.hold('computer', 100);
  const core = createCore({ window: windowOf('wide'), seed: SEED, forms: forms.state, handMoment: true });
  core.setAttached({ keyboard: true, controller: false });
  core.setRideDevice('keys');
  core.act('menu.title.ride');
  const limit = handLimit();
  for (let i = 0; i < limit; i++) {
    const { run } = core.state()!;
    if (run.overlay?.kind === 'hand' && run.gateTick >= run.overlay.inputFrom && core.ui().handMoment?.name === 'rest') break;
    core.step();
  }
  const { id, moment } = core.screen(), layout = core.layout(), state = core.state()!;
  expect([id, core.ui().handMoment?.name, state.xp.handsShown]).toEqual(['level_up', 'rest', 1]);
  const get = (key: string, m: string) => loadedLayout(key, m, layout.family, 100);
  const sibling = (m: string) => get(id, m);
  const source = sibling(moment!)!;
  const options: ComposeOptions = { overScene: true, words, nameOf, deviceScale: core.window().deviceScale,
    shut: core.shut, scroll: {}, cut: p => COMMITTED.parts[p] !== undefined,
    well: (p, r) => wellOf(COMMITTED, p, r), iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const draw = () => {
    const ui = core.ui(), screen = core.screen(), view = core.view(), flashing = core.flashing();
    const room = roomUnderBanner(id, source, moment, core.banner(), sibling);
    const file = bound(id, room.file, state, ui, true, room.sibling, view, flashing, 'presenter', false);
    const carried = overRide(underBanner(id, core.saveStands(), file, get)!);
    expect(carried.elements.filter(e => !e.hidden && (e.part === 'slot.hud' || e.part === 'slot.hud.final'))).toHaveLength(12);
    const present = (mixed: boolean) => handPortico({ core, screen, layout, state, ui, view, flashing,
      room, carried, options, contact: null, keyboard: () => ({ lastDevice: 'keys', mixed }) },
      () => { throw new Error('Ordinary PC100 must not request a rail'); });
    const wide = present(false);
    expect(wide).not.toBe(carried);
    expect(present(true)).toBe(carried);
    expect(present(false)).toEqual(wide);
    const page = compose(wide, layout, options);
    expect(targets(page)).toEqual(targets(compose(carried, layout, options)));
    expect(page.items.filter(v => v.kind === 'rect' && v.alpha > 0
      && (v.piece?.part === 'slot.hud' || v.piece?.part === 'slot.hud.final'))).toHaveLength(12);
    expect(plates(page).map(p => [p.y, p.height])).toEqual([[266, 53], [824, 53]]);
    for (const key of [FIRST_CARD, CARD_TOOLS])
      expect(page.items.filter(t => t.kind === 'text' && t.alpha > 0 && t.text === words(key))).toHaveLength(1);
    const level = words('run.hud.level', { run_level: state.xp.level });
    const pills = page.items.filter(v => v.kind === 'rect' && v.alpha > 0 && v.piece?.part === 'pill.dark'
      && page.items.some(t => t.kind === 'text' && t.alpha > 0 && t.text === level
        && t.rect.y >= v.rect.y && t.rect.y + t.rect.height <= v.rect.y + v.rect.height));
    expect(pills).toHaveLength(1);
    const pill = pills[0]!.rect;
    expect(pill).toEqual({ x: 855, y: 322.4, width: 210, height: 52 });
    const face = pills[0]!;
    if (face.kind !== 'rect') throw new Error('Missing level plate');
    const art = lay(COMMITTED, face.piece, pill);
    if (art.kind !== 'slices') throw new Error('Expected the sliced level plate');
    expect(art.scale).toBe(52 / 90);
    expect((art.cut.left + art.cut.right) * art.scale).toBeLessThan(pill.width);
    expect(page.items.filter(t => t.kind === 'text' && t.alpha > 0 && t.text === level
      && t.sizePx === 30 && t.rect.y === pill.y && t.rect.height === pill.height)).toHaveLength(1);
    return page;
  };
  const cold = draw();
  expect(cards(cold)).toHaveLength(3);
  for (const card of cards(cold)) {
    expect(card.drawn).toEqual(card.hit);
    expect(card.enabled).toBe(true);
    core.handFocus(card);
    const page = draw();
    expect(targets(page)).toEqual(targets(cold));
    const ring = ringOn(card, layout.pxPerUnit)!;
    const edge = ring.rect.y + ring.rect.height + 1.5 * ring.width + styles.focus_ring.dark_w * layout.pxPerUnit;
    const wings = page.items.filter(v => v.kind === 'rect' && v.alpha > 0 && v.fill?.alpha
      && v.rect.y >= card.drawn.y + card.drawn.height && v.rect.y < 888
      && page.items.some(t => t.kind === 'text' && t.alpha > 0 && !cold.items.some(k => k.kind === 'text'
        && k.text === t.text && k.rect.y === t.rect.y) && t.rect.x >= v.rect.x && t.rect.y >= v.rect.y
        && t.rect.x + t.rect.width <= v.rect.x + v.rect.width && t.rect.y + t.rect.height <= v.rect.y + v.rect.height));
    expect(wings).toHaveLength(2);
    for (const wing of wings) {
      expect(wing.rect.y - edge).toBe(2);
      expect([wing.rect.y, wing.rect.y + wing.rect.height]).toEqual([824, 882.4]);
    }
  }
});

for (const tool of ['hold', 'banish']) {
  it('keeps the same seats through ' + tool + ' selection', async () => {
    const { core, draw } = await first();
    const page = draw(), homes = cards(page).map(c => c.drawn);
    const check = (p: Composed, picking = false) => {
      expect(cards(p).map(c => c.drawn)).toEqual(homes);
      expect(cards(p).map(c => c.hit)).toEqual(homes);
      // H13: only during the pick step the caption replaces the lessons.
      expect(plates(p)).toEqual(picking ? [] : plates(page));
      const prompt = words('run.card.pick_' + tool);
      expect(p.items.filter(v => v.kind === 'text' && v.alpha > 0 && v.text === prompt)).toHaveLength(picking ? 1 : 0);
      for (const [i, c] of cards(p).entries()) {
        const visible = c.over.filter(i => i.alpha > 0 && p.items.includes(i));
        const tags = visible.filter(i => i.kind === 'rect' && i.rect.y < c.drawn.y
          && (i.piece?.part === 'pill.dark.plain' || i.piece?.part === 'ribbon.card'));
        expect(tags.length).toBeGreaterThan(0);
        for (const tag of tags) expect([tag.rect.y, tag.rect.height]).toEqual([380, 36]);
        // Control.over holds just the rim pieces. Locate the face by
        // centre, then require the whole of each box inside its seat.
        const r = c.drawn;
        const inside = p.items.filter(v => {
          if (v.alpha <= 0 || c.over.includes(v)) return false;
          if (v.kind !== 'text' && !v.art && !['pill.pale', 'key.square'].includes(v.piece?.part ?? '')) return false;
          const x = v.rect.x + v.rect.width / 2, y = v.rect.y + v.rect.height / 2;
          return x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height;
        });
        expect(inside.length).toBeGreaterThan(0);
        const title = nameOf(['knight_lance', 'blight_curse', 'relic_trolls_heart'][i]!);
        expect(inside.filter(v => v.kind === 'text' && v.text === title)).toHaveLength(1);
        for (const line of inside) {
          expect(line.rect.x).toBeGreaterThanOrEqual(r.x);
          expect(line.rect.x + line.rect.width).toBeLessThanOrEqual(r.x + r.width);
          expect(line.rect.y).toBeGreaterThanOrEqual(420.5);
          expect(line.rect.y + line.rect.height).toBeLessThanOrEqual(c.drawn.y + c.drawn.height);
        }
      }
    };
    check(page);
    expect(core.act('run.card.tool_' + tool)).toBe('screen');
    check(draw(), true);
    if (tool === 'hold') {
      expect(core.act('card:0')).toBe('input');
      core.step();
      const held = draw();
      check(held);
      expect(held.items.some(i => i.kind === 'text' && i.text === words('run.card.badge_held') && i.rect.y === 380)).toBe(true);
    }
  });
}
