import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import { underBanner } from '../../src/app/leave-banner';
import { overRide } from '../../src/app/title-art';
import { iconWidth } from '../../src/ui/beside';
import { roomUnderBanner } from '../../src/ui/binders/g2/banner-room';
import { CARD_TOOLS, FIRST_CARD, HAND_MOMENTS, screens } from '../../src/ui/binders/teach_captions';
import { bound } from '../../src/ui/bound';
import { compose, type Composed, type Item } from '../../src/ui/compose';
import { formMoment } from '../../src/ui/flow';
import { COMMITTED, wellOf } from '../../src/ui/kit-register';
import { loadedLayout, loadLayout } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { nameOf, words } from '../../src/ui/words';
import { handLimit } from '../app/helpers';
import { RIDES_LOOP_MS } from './fit/patience';

const tips = [FIRST_CARD, CARD_TOOLS];
const lit = (v: Item) => v.alpha > 0 && v.rect.width > 0 && v.rect.height > 0
  && (v.kind === 'text' ? v.color.alpha > 0 && !!v.text : !!(v.piece || v.art || v.fill?.alpha || v.stroke?.alpha));

it('splits the live 1x upright 150% lessons across earned offers, including Cancel and a Lance pick', async () => {
  await widths();
  const family = 'upright_phone', pct = 150;
  const core = createCore({ seed: 20261202, handMoment: true, window: { name: null, width: 393, height: 852,
    deviceScale: 1, touch: true, insets: { top: 0, right: 0, bottom: 0, left: 0 } } });
  core.setTextSize(pct);
  core.setReduceMotion('off');
  for (const m of ['hand_standard', 'hand_pick_hold', 'hand_pick_banish'])
    await loadLayout('level_up', formMoment('level_up', m, family, pct), family, pct);
  await loadLayout('banish_confirm', formMoment('banish_confirm', 'banish_new', family, pct), family, pct);
  await loadLayout('hud', 'hud_wave', family, pct);
  for (const m of Object.values(HAND_MOMENTS)) await loadLayout(screens[0], m, family, pct);
  core.setRideDevice('touch');
  core.act('menu.title.ride');
  const hand = () => {
    const h = core.state()!.run.overlay;
    return h?.kind === 'hand' ? h : null;
  };
  const seen = () => core.ui().lessonsSeen?.filter(k => tips.includes(k));
  function until(done: () => boolean) {
    for (let i = 0; i < handLimit(); i++) {
      if (done()) return;
      core.step();
    }
    throw new Error('No hand transition from ' + core.screen().id);
  }
  function rest(no: number) {
    until(() => hand()?.handNo === no && core.ui().handMoment?.name === 'rest'
      && core.state()!.run.gateTick >= hand()!.inputFrom);
  }
  function read(label: string, key?: string) {
    const { id, moment } = core.screen(), ui = core.ui();
    expect([ui.lesson?.device, ui.handMoment?.name]).toEqual(['touch', 'rest']);
    const held = (s: string, m: string) => loadedLayout(s, m, family, pct);
    const sibling = (m: string) => held(id, m);
    const file = sibling(formMoment(id, moment!, family, pct))!;
    const room = roomUnderBanner(id, file, moment, core.banner(), sibling);
    const ordinary = bound(id, room.file, core.state(), ui, true, room.sibling, core.view(), core.flashing(),
      'presenter', false, () => {});
    const laid = overRide(underBanner(id, core.saveStands(), ordinary, held)!);
    const seal = core.prepareHand(room.file, laid);
    const page = compose(laid, core.layout(), { overScene: true, words, nameOf, deviceScale: 1, shut: core.shut,
      cut: p => !!COMMITTED.parts[p], well: (p, b) => wellOf(COMMITTED, p, b), iconWidth: (p, s) => iconWidth(COMMITTED, p, s) });
    const ink = page.items.filter(lit);
    const captions = ink.flatMap(v => v.kind === 'text'
      ? tips.filter(k => words(k) === v.text.replace(/\s+/g, ' ').trim()) : []);
    expect.soft(captions, label).toEqual(key ? [key] : []);
    const plates = ink.filter(v => v.kind === 'rect' && v.piece?.part === 'plate.lesson');
    expect.soft(plates.length, label).toBe(key ? 1 : 0);
    // A modeled visible surface. Only what this presenter submitted can earn credit.
    seal?.(page).submit(page, { visible: () => true, render: picture => picture });
    return page;
  }
  function tap(page: Composed, id: string, result: 'input' | 'screen') {
    const active = page.controls.filter(t => t.enabled && !t.unseen);
    const target = active.find(t => t.id === id)!;
    const r = target.hit, x = r.x + r.width / 2, y = r.y + r.height / 2;
    expect(active.filter(t => x >= t.hit.x && x < t.hit.x + t.hit.width && y >= t.hit.y
      && y < t.hit.y + t.hit.height).map(t => t.id)).toEqual([id]);
    if (id !== 'run.card.cancel') {
      expect(core.handRest(target)).toBe(true);
      expect(core.handLift()).toBe('tap');
    }
    expect(core.act(id)).toBe(result);
    expect(core.step()).toBe(true);
  }
  rest(1);
  expect(core.state()!.meta.start.level).toBe('LA1.1');
  expect(hand()!.cards[0]).toMatchObject({ item: 'knight_lance', rank: 1 });
  expect(hand()!.cards[1]).toMatchObject({ item: 'blight_curse', isNew: true });
  const hold = 'run.card.tool_hold', banish = 'run.card.tool_banish';
  tap(read('initial', FIRST_CARD), hold, 'screen');
  tap(read('Hold'), hold, 'screen');
  tap(read('Hold off', FIRST_CARD), banish, 'screen');
  tap(read('Banish'), banish, 'screen');
  tap(read('Banish off', FIRST_CARD), banish, 'screen');
  tap(read('Banish again'), 'card:1', 'screen');
  tap(read('Blight open'), 'card:1', 'input');
  expect(hand()!.banishAsk).toBe(1);
  tap(read('Ask'), 'run.card.cancel', 'input');
  rest(1);
  expect(core.ui().handOpen).toBe(1);
  tap(read('Cancel', FIRST_CARD), 'card:0', 'screen');
  expect(seen()).toEqual([]);
  tap(read('Lance open', FIRST_CARD), 'card:0', 'input');
  rest(2);
  expect(core.replay()!.inputs.filter(i => i.type === 'pick').map(i => i.position)).toEqual([0]);
  expect.soft(seen()).toEqual([FIRST_CARD]);
  tap(read('next offer', CARD_TOOLS), 'card:0', 'input');
  until(() => hand()?.handNo !== 2);
  expect.soft(seen()).toEqual(tips);
}, RIDES_LOOP_MS);
