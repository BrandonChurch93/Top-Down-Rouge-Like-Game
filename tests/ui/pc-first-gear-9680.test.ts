// The prompt test can run without the wave HUD. The ride has it resident
// before the first hand, including at the lower edge of the computer block.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { faceBearing, faceTold, type Side } from '../../src/app/inputs/face';
import { groundOf } from '../../src/app/inputs/mouse';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { bindHud } from '../../src/ui/bind';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { BINDERS, bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const prompt = 'banish_confirm';
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    await loadLayout('hud', 'hud_wave', 'computer', pct);
    for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish', 'hand_held_card'])
      await loadLayout('level_up', m, 'computer', pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', m, 'computer', pct);
    await loadLayout(prompt, formMoment(prompt, 'banish_new', 'computer', pct), 'computer', pct);
  }
});

function ride(pct: number, width = 960) {
  const window = { ...windowOf('wide'), name: null, width, height: 540, deviceScale: 1 };
  const c = createCore({ window, seed: SEED, handMoment: true });
  c.setTextSize(pct);
  c.setRideDevice('keys');
  c.act('menu.title.ride');
  let was: Side | undefined;
  function reach(n: number) {
    const limit = handLimit();
    for (let i = 0; i < limit; i++) {
      const { run, rider, view } = c.state()!, h = run.overlay;
      if (h?.kind === 'hand' && h.handNo === n && run.gateTick >= h.inputFrom && c.ui().handMoment?.name === 'rest') return h;
      if (!h) {
        const pointer = groundOf({ x: 173, y: 320 }, window, view);
        const facts = { stickOn: false, aim: null, mouseOn: true, pointer, mount: rider.pos, was, facing: rider.facing };
        const way = faceBearing(facts);
        was = faceTold(facts);
        c.face(was, way?.x, way?.y);
      }
      c.step();
    }
    throw Error('Did not earn hand ' + n);
  }
  const first = reach(1);
  expect(first.cards[0]!.item).toBe('knight_lance');
  return { c, reach };
}

function draw(c: Core) {
  const { id, moment } = c.screen(), pct = c.store.textSizePct();
  c.promptCaps(id === prompt ? { by: 'keys', on: null } : null);
  const get = (s: string, m: string) => loadedLayout(s, m, 'computer', pct);
  const source = get(id, formMoment(id, moment!, 'computer', pct))!;
  const { file, sibling } = roomUnderBanner(id, source, moment, c.banner(), m => get(id, m));
  const state = c.state()!, ui = c.ui(), view = c.view(), flashing = c.flashing();
  const stock: LayoutFile = { ...file, elements: structuredClone(file.elements) };
  BINDERS[id]!(stock.elements, { screen: id, file: stock, carried: file, state, ui, sibling, view, flashing });
  const laid = bound(id, file, state, ui, !c.fixed(), sibling, view, flashing, 'presenter', false);
  const options: ComposeOptions = { words, nameOf, scroll: {}, shut: c.shut, overScene: true, deviceScale: 1,
    cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const paint = (f: LayoutFile) => compose(overRide(underBanner(id, c.saveStands(), f, get)!), c.layout(), options);
  return { source, laid, stock, paint, page: paint(laid) };
}

function slots(page: Composed) {
  return page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0
    && (i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final') ? [i.rect] : []);
}

function press(c: Core, id: string) {
  const target = draw(c).page.controls.find(t => t.id === id && t.enabled);
  if (!target) throw Error('Missing target ' + id);
  c.handFocus(target);
  expect(c.act(id)).not.toBe('none');
}

it('keeps both rows and one New ribbon per offer across a paid PC Reroll', () => {
  const { c } = ride(100);
  const first = draw(c).page;
  const homes = slots(first);
  expect(homes).toHaveLength(12);
  const targets = (page: Composed) => page.controls.map(({ id, hit }) => ({ id, hit }));
  const before = targets(first);
  const blight = 'card.mutation.mutation_blight_blight_veins.line';
  const frost = 'card.mutation.mutation_frost_frost_breath.line';
  function readMount(page: Composed, key: string) {
    c.handFocus(page.controls.find(t => t.id === 'card:1')!);
    const { laid, page: focused } = draw(c);
    const strip = laid.elements.filter(e => !e.hidden && e.name === 'detail strip');
    expect(strip).toHaveLength(1);
    expect(strip[0]!.children!.map(k => k.text_key)).toEqual(['card.mutation.stage', 'run.card.mutation_line', key]);
    const lines = focused.items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
    expect(lines).toContain(words(key));
    expect(lines).not.toContain(words(key === blight ? frost : blight));
    expect(targets(focused)).toEqual(before);
    expect(slots(focused)).toEqual(homes);
  }
  readMount(first, blight);
  press(c, 'run.card.tool_reroll');
  c.step();
  const seen = new Set<string>();
  const check = () => {
    const { laid, page, paint, stock } = draw(c);
    const phase = c.ui().handMoment!.name;
    seen.add(phase);
    const rows = laid.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card ') && (e.opacity ?? 1) > 0);
    const state = c.state()!.run.overlay;
    if (state?.kind !== 'hand') throw Error('Reroll closed the hand');
    expect(state.op).toBe(2);
    expect(targets(page)).toEqual(targets(paint(stock)));
    if (phase === 'rest') {
      expect(targets(page)).toEqual(before);
      expect(rows.map(e => e.name)).toEqual(['card iron_bulwark', 'card longbow', 'card spiked_flail']);
    } else expect(laid.elements.some(e => !e.hidden && e.name === 'detail strip')).toBe(false);
    for (const row of rows) {
      const labels = row.children!.filter(k => !k.hidden && (k.text_key === 'run.card.badge_new' || k.text_key === 'run.card.rank_new'));
      expect(labels.map(k => k.text_key), phase + ': ' + row.name).toEqual(['run.card.badge_new']);
    }
    expect(slots(page), phase).toEqual(homes);
    return page;
  };
  for (let tick = 0; tick < 90; tick++) {
    const phase = c.ui().handMoment!.name;
    const page = check();
    if (phase === 'rest') {
      readMount(page, frost);
      check();
      expect(c.ui().handFocus).toEqual({ card: 1 });
      break;
    }
    c.step();
  }
  expect(seen).toContain('swap');
  expect(seen).toContain('rest');
  press(c, 'card:1');
  for (let n = 0; n < 90 && c.state()!.run.overlay?.kind === 'hand'; n++) c.step();
  expect(c.state()!.build.weapons.map(w => w.item)).toEqual(['greatsword', 'longbow']);
});

it('keeps both live HUD rows through first-hand tools and Cancel', () => {
  const { c, reach } = ride(100);
  const hud = loadedLayout('hud', 'hud_wave', 'computer', 100)!;
  const before = structuredClone(hud);
  const wave = structuredClone(hud.elements);
  bindHud(wave, c.state()!);
  const gear = wave.filter(e => !e.hidden && e.part === 'slot.hud');
  expect(gear).toHaveLength(12);
  const first = draw(c);
  const wanted = slots(first.paint({ ...hud, elements: wave }));
  expect(wanted).toHaveLength(12);
  expect(new Set(wanted.map(r => r.y)).size).toBe(2);
  const readings: Record<string, typeof wanted> = {};
  function check(label: string) {
    const { page, laid, stock, paint } = draw(c);
    const cells = laid.elements.filter(e => !e.hidden && e.part === 'slot.hud');
    const additions = laid.elements.filter(e => e.role === 'read' && e.name === 'detail strip' && !e.hidden);
    expect(additions).toHaveLength(label === 'focused' ? 1 : 0);
    expect({ ...laid, elements: laid.elements.filter(e => !cells.includes(e) && !additions.includes(e)) }).toEqual(stock);
    expect(page.controls).toEqual(paint(stock).controls);
    const faces = page.controls.filter(t => t.id.startsWith('card:')).map(t => t.drawn);
    expect(faces).toHaveLength(3);
    for (const r of faces) {
      expect(r.x >= 0 && r.y >= 0 && r.x + r.width <= c.layout().widthPx && r.y + r.height <= c.layout().heightPx).toBe(true);
    }
    const plates = page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0 && i.piece?.part === 'plate.lesson' ? [i.rect] : []);
    readings[label] = slots(page);
    if (cells.length) {
      expect(cells).toEqual(gear);
      for (const a of slots(page)) for (const b of [...faces, ...plates])
        expect(a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y).toBe(true);
    }
  }
  check('rest');
  first.page.controls.filter(t => t.id === 'card:0').forEach(t => c.handFocus(t));
  check('focused');
  for (const tool of ['hold', 'banish']) {
    press(c, 'run.card.tool_' + tool);
    check(tool);
    press(c, 'run.card.tool_' + tool);
    check('disarm ' + tool);
  }
  press(c, 'run.card.tool_banish');
  press(c, 'card:1');
  c.step();
  expect(c.screen().id).toBe(prompt);
  const question = draw(c);
  expect(slots(question.page)).toHaveLength(12);
  // Negative control: the old presenter kept the stock rack, suppressing
  // only the duplicate New lines below the three already tagged cards.
  const oldStrip = structuredClone(question.stock);
  const duplicates = oldStrip.elements.flatMap(e => e.children ?? [])
    .filter(k => k.text_key === 'run.card.rank_new' && k.name.endsWith(' rank words'));
  expect(duplicates).toHaveLength(3);
  for (const line of duplicates) line.hidden = true;
  const oldPage = question.paint(oldStrip);
  expect(slots(oldPage)).toEqual(slots(question.paint(question.stock)));
  expect(slots(oldPage)).toHaveLength(12);
  expect(new Set(slots(oldPage).map(r => r.y)).size).toBe(1);
  const withoutGear = (f: LayoutFile) => ({ ...f, elements: f.elements.filter(e =>
    e.name !== 'build strip panel' && e.part !== 'slot.hud' && e.part !== 'slot.hud.final') });
  expect(question.page.controls).toEqual(oldPage.controls);
  expect(withoutGear(question.laid)).toEqual(withoutGear(oldStrip));
  expect(question.paint(withoutGear(question.laid))).toEqual(question.paint(withoutGear(oldStrip)));
  expect(new Set(slots(question.page).map(r => JSON.stringify(r))).size).toBe(12);
  expect(slots(question.page), 'question keeps both resident rows').toEqual(wanted);
  press(c, 'run.card.cancel');
  c.step();
  check('returned');
  const back = draw(c);
  c.prepareHand(back.source, back.laid)?.(back.page).submit(back.page, { visible: () => true, render: p => p });
  press(c, 'card:0');
  reach(2);
  expect(c.state()!.build.weapons.map(w => w.item)).toEqual(['greatsword', 'knight_lance']);
  const second = draw(c);
  // The earned deal also uses the pinned HUD, not the sample single strip.
  expect(slots(second.page)).toEqual(wanted);
  expect(second.page.controls).toEqual(second.paint(second.stock).controls);
  expect(hud).toEqual(before);
  console.log('First hand', JSON.stringify(Object.entries(readings).map(([key, rows]) => [key, rows.length])), JSON.stringify(wanted));
  for (const [key, rows] of Object.entries(readings)) expect(rows, 'resident gear at ' + key).toEqual(wanted);
});

for (const pct of [125, 150]) {
  it('keeps the two existing rows at ' + pct + '%', () => {
    const { c } = ride(pct);
    const { page, stock, paint } = draw(c);
    expect(slots(page)).toEqual(slots(paint(stock)));
    expect(slots(page)).toHaveLength(12);
    expect(new Set(slots(page).map(r => r.y)).size).toBe(2);
  });
}

it('leaves a wider safe area on its stock reading', () => {
  const { c } = ride(100, 1024);
  const { laid, stock } = draw(c);
  expect(laid).toEqual(stock);
});
