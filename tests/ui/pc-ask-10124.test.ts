// A Banish question binds another hand. Its one-New-per-card projection
// must not trade the combat equipment for the old horizontal rack.
import './fit/limit-loop';
import { beforeAll, expect, it } from 'vitest';
import { createCore, type Core } from '../../src/app/core';
import { faceBearing, faceTold, type Side } from '../../src/app/inputs/face';
import { groundOf } from '../../src/app/inputs/mouse';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { bindHud, rankPlaces } from '../../src/ui/bind';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { HAND_MOMENTS } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type ComposeOptions } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadLayout, loadedLayout, type LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit, SEED, windowOf } from '../app/helpers';

const prompt = 'banish_confirm', cancel = 'run.card.cancel', confirm = 'run.card.banish_confirm';
beforeAll(async () => {
  await widths();
  for (const pct of [100, 125, 150]) {
    await loadLayout('hud', 'hud_wave', 'computer', pct);
    for (const m of ['hand_standard', 'hand_pick_banish'])
      await loadLayout('level_up', m, 'computer', pct);
    for (const m of Object.values(HAND_MOMENTS)) await loadLayout('teach_captions', m, 'computer', pct);
    await loadLayout(prompt, formMoment(prompt, 'banish_new', 'computer', pct), 'computer', pct);
  }
});

function earn(width: number, pct: number) {
  const window = { ...windowOf('wide'), name: null, width, height: 540, deviceScale: 1, touch: false };
  const core = createCore({ window, seed: SEED, handMoment: true });
  core.store.setSetting('flashing', 'off');
  core.setTextSize(pct);
  core.setRideDevice('keys');
  core.act('menu.title.ride');
  let was: Side | undefined;
  const limit = handLimit();
  for (let i = 0; i < limit; i++) {
    const { rider, view, run } = core.state()!, h = run.overlay;
    if (h?.kind === 'hand' && run.gateTick >= h.inputFrom && core.ui().handMoment?.name === 'rest')
      return { core, h };
    if (!h) {
      const pointer = groundOf({ x: 173, y: 320 }, window, view);
      const facts = { stickOn: false, aim: null, mouseOn: true, pointer, mount: rider.pos, was, facing: rider.facing };
      const way = faceBearing(facts);
      was = faceTold(facts);
      core.face(was, way?.x, way?.y);
    }
    core.step();
  }
  throw Error('No resting hand');
}

function frame(c: Core) {
  const { id, moment } = c.screen(), pct = c.store.textSizePct();
  c.promptCaps(id === prompt ? { by: 'keys', on: null } : null);
  const get = (s: string, m: string) => loadedLayout(s, m, 'computer', pct);
  const source = get(id, formMoment(id, moment!, 'computer', pct))!;
  const before = structuredClone(source);
  const { file, sibling } = roomUnderBanner(id, source, moment, c.banner(), m => get(id, m));
  const state = c.state()!, ui = c.ui(), view = c.view(), flashing = c.flashing();
  const options: ComposeOptions = { words, nameOf, scroll: {}, shut: c.shut, overScene: true, deviceScale: 1,
    cut: p => COMMITTED.parts[p] !== undefined, well: (p, r) => wellOf(COMMITTED, p, r),
    iconWidth: (p, h) => iconWidth(COMMITTED, p, h) };
  const paint = (f: LayoutFile) => compose(overRide(underBanner(id, c.saveStands(), f, get)!), c.layout(), options);
  const laid = bound(id, file, state, ui, !c.fixed(), sibling, view, flashing, 'presenter', false);
  const page = paint(laid);
  expect(source).toEqual(before);
  return { file, laid, page, paint, sibling, before };
}

function press(c: Core, page: Composed, id: string) {
  const t = page.controls.find(k => k.id === id && k.enabled && !k.unseen);
  if (!t) throw Error('No enabled ' + id);
  expect(t.hit.width > 0 && t.hit.height > 0).toBe(true);
  c.handFocus(t);
  expect(c.act(t.id)).not.toBe('none');
}
const slots = (page: Composed) => page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0
  && (i.piece?.part === 'slot.hud' || i.piece?.part === 'slot.hud.final') ? [i.rect] : []);
const swords = (page: Composed) => page.items.flatMap(i => i.kind === 'rect' && i.alpha > 0
  && i.art?.address === 'assets/items/greatsword.webp' ? [i.rect] : []);

it('keeps the live equipment between the two dims without arming the underlay', () => {
  const { core: c, h } = earn(960, 100);
  expect(c.layout()).toMatchObject({ family: 'computer', scale: 0.5, widthPx: 960, heightPx: 540 });
  expect(c.flashing()).toBe('off');
  expect(c.options().reduceMotion).toBe(false);
  expect(h.cards.map(k => k.item)).toEqual(['knight_lance', 'blight_curse', 'relic_trolls_heart']);
  const kept = () => {
    const { run, charges, build, stats, clock } = c.state()!;
    return structuredClone({ hand: run.overlay, charges, build, cards: stats.cards, tick: clock.tick });
  };
  const original = kept();
  expect(original.build.weapons).toMatchObject([{ item: 'greatsword', rank: 1 }]);
  const hud = loadedLayout('hud', 'hud_wave', 'computer', 100)!, pristine = structuredClone(hud);
  const wave = structuredClone(hud);
  bindHud(wave.elements, c.state()!);
  const gear = wave.elements.filter(e => !e.hidden && e.part === 'slot.hud');
  expect(gear.filter(e => e.children?.length)).toHaveLength(1);
  const sword = gear.find(e => e.name === 'weapon slot 1')!;
  expect(rankPlaces(sword).filter(p => p.state?.includes('filled'))).toHaveLength(1);
  const rest = frame(c), combat = rest.paint(wave), wanted = slots(combat);
  expect(swords(combat)).toHaveLength(1);
  expect(new Set(wanted.map(r => JSON.stringify(r))).size).toBe(12);
  expect([...new Set(wanted.map(r => r.y))].map(y => wanted.filter(r => r.y === y).length)).toEqual([6, 6]);
  press(c, rest.page, 'run.card.tool_banish');
  const armed = frame(c);
  press(c, armed.page, 'card:1');
  c.step();
  const ask = frame(c);
  expect(c.screen()).toMatchObject({ id: prompt, moment: 'banish_new' });
  expect(c.state()!.run.overlay).toMatchObject({ handNo: 1, level: 2, op: 1, banishAsk: 1 });
  const ui = c.ui();
  expect(ui).toMatchObject({ handMode: 'banish', handChain: { from: 1, to: 1 },
    handMoment: { name: 'rest' }, lesson: { device: 'keys' } });
  expect(!ui.handFocus && !ui.handDetail && ui.handOpen == null && !ui.controllerLost && !c.banner()).toBe(true);
  expect(ask.page.controls.filter(t => t.enabled && !t.unseen).map(t => t.id).sort()).toEqual([confirm, cancel].sort());
  expect(kept().charges).toEqual(original.charges);
  const rebind = (f: LayoutFile, facts: typeof ui, route?: 'presenter') =>
    bound(prompt, f, c.state()!, facts, true, ask.sibling, c.view(), c.flashing(), route, false);
  const negative = rebind(ask.file, ui);
  const strip = slots(ask.paint(negative));
  expect(strip).toHaveLength(12);
  expect(new Set(strip.map(r => r.y)).size).toBe(1);
  expect(ask.page.controls).toEqual(ask.paint(negative).controls);
  expect(slots(ask.paint(rebind(structuredClone(ask.file), ui, 'presenter')))).toEqual(strip);
  expect(slots(ask.paint(rebind(ask.file, { ...ui, handMoment: null }, 'presenter')))).toEqual(strip);
  press(c, ask.page, cancel);
  c.step();
  expect(c.ui().handMode).toBe('pick');
  expect(kept()).toEqual(original);
  const back = frame(c);
  for (const f of [rest, armed, back]) {
    expect(slots(f.page)).toEqual(wanted);
    expect(swords(f.page)).toEqual(swords(combat));
    expect(f.file).toEqual(f.before);
  }
  expect(hud).toEqual(pristine);
  expect(ask.file).toEqual(ask.before);
  console.log('PC question', JSON.stringify({ wanted, strip, actual: slots(ask.page), icon: swords(ask.page) }));
  expect(slots(ask.page), 'held question must not collapse the equipment').toEqual(wanted);
  expect(swords(ask.page)).toEqual(swords(combat));
  const list = ask.laid.elements, play = list.findIndex(e => e.dim === 'play'), shade = list.findIndex(e => e.dim === 'panel');
  expect(list.filter(e => e.dim).map(e => e.dim)).toEqual(['play', 'panel']);
  expect(list.slice(play + 1, shade).filter(e => e.part === 'slot.hud' && !e.hidden)).toEqual(gear);
  expect(list.find(e => e.name === 'build strip panel')?.hidden).toBe(true);
  expect(list.slice(shade)).toEqual(negative.elements.slice(negative.elements.findIndex(e => e.dim === 'panel')));
});

for (const [width, pct] of [[1024, 100], [960, 125], [960, 150]] as const) {
  it('leaves the ordinary question unchanged at ' + width + ' by 540, ' + pct + '%', () => {
    const { core: c } = earn(width, pct);
    press(c, frame(c).page, 'run.card.tool_banish');
    press(c, frame(c).page, 'card:1');
    c.step();
    expect(c.screen().id).toBe(prompt);
    const ask = frame(c);
    const ordinary = bound(prompt, ask.file, c.state()!, c.ui(), true, ask.sibling, c.view(), c.flashing());
    expect(ask.laid).toEqual(ordinary);
    expect(slots(ask.page)).toHaveLength(12);
    expect(slots(ask.page)).toEqual(slots(ask.paint(ordinary)));
  });
}
