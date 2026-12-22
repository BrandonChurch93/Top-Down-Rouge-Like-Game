// 037:5,10–12 and C5–6. Follow one earned hand through the carried page,
// not a generated layout or an injected queue. Model the page's touch
// dispatch, not a browser or a measurement of the old painted C24 rim.
import './fit/limit-loop';
import { expect, it } from 'vitest';
import { createCore, releaseHand } from '../../src/app/core';
import { restData } from '../../src/app/hand-moment/data';
import { Focus } from '../../src/app/inputs/intents';
import { TapWatch } from '../../src/app/inputs/tap';
import { TouchStick } from '../../src/app/inputs/touch';
import { settingNumber } from '../../src/data/index';
import { stepHz, type SimEvent } from '../../src/sim/index';
import { SKIP_FLOOR_XP, SKIP_SOURCE } from '../../src/sim/cards/index';
import { xpNeed } from '../../src/sim/cards/xp';
import type { Composed, Control } from '../../src/ui/compose';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { composed, handLimit, SEED, stepTo, windowOf } from '../app/helpers';

const skip = 'run.card.tool_skip';
type Point = { x: number; y: number };
const inside = (r: Control['hit'], p: Point) =>
  p.x >= r.x && p.y >= r.y && p.x < r.x + r.width && p.y < r.y + r.height;
const middle = (r: Control['hit']) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
const hit = (page: Composed, p: Point) => [...page.controls].reverse()
  .find(c => c.enabled && !c.unseen && inside(c.hit, p)) ?? null;

function quote(page: Composed, xp: number) {
  const controls = page.controls.filter(c => c.id === skip && c.enabled && !c.unseen);
  expect(controls).toHaveLength(1);
  const control = controls[0]!;
  const badges = page.items.filter(i => i.kind !== 'text' && i.piece?.part === 'badge.count.wide'
    && i.alpha > 0 && inside(control.drawn, middle(i.rect)));
  expect(badges).toHaveLength(1);
  const lines = page.items.flatMap(i => i.kind === 'text' && i.alpha > 0 && i.rect.width > 0
    && i.rect.height > 0 && inside(badges[0]!.rect, middle(i.rect)) ? [i.text] : []);
  expect(lines).toEqual([words('run.card.tool_skip_xp', { xp })]);
  return control;
}

it('A large text Skip pays its visible badge once on the closing step and carries that XP into the live bar', () => {
  const core = createCore({ window: windowOf('ipad'), seed: SEED, handMoment: true });
  const pct = pctOf(Math.max(...textScales()));
  core.setTextSize(pct);
  core.setRideDevice('touch');
  const events: SimEvent[] = [];
  core.onStep = (_, batch) => events.push(...batch);
  core.act('menu.title.ride');
  stepTo(core, 'level_up');
  expect(core.store.textSizePct()).toBe(pct);
  const state = core.state()!;
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No earned hand');
  expect(hand.cards).toHaveLength(3);
  expect(events.filter(e => e.type === 'levelEarned')).toMatchObject([{ level: hand.level }]);
  expect(events.filter(e => e.type === 'handOpened')).toMatchObject([{ handNo: hand.handNo, cards: hand.cards }]);
  expect(state.xp.handQueue).toEqual([]);
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const initial = structuredClone({ xp: state.xp, charges: state.charges, hand });
  const actions = () => core.replay()!.inputs.filter(i => ['skip', 'pick', 'reroll', 'hold', 'banish'].includes(i.type));
  const payments = () => events.filter(e => e.type === 'handSkipped' || e.type === 'handPicked'
    || e.type === 'toolUsed' || (e.type === 'xpGained' && e.source === SKIP_SOURCE));
  const unpaid = () => {
    expect({ xp: state.xp, charges: state.charges, hand: state.run.overlay }).toEqual(initial);
    expect(payments()).toEqual([]);
    expect(actions()).toEqual([]);
  };

  // The XP pulse is for earning the level, not a second award on Skip.
  const pulses: number[] = [];
  for (let n = 0; n < handLimit(); n++) {
    const moment = core.ui().handMoment;
    if (moment?.name === 'rest' && state.run.gateTick >= hand.inputFrom) break;
    const pulse = moment?.parts.xpPulse;
    if (pulse != null) {
      expect(moment?.name).toBe('entrance');
      pulses.push(pulse);
    }
    core.step();
  }
  expect(pulses.some(p => p > 0)).toBe(true);
  expect(core.ui().handMoment?.name).toBe('rest');
  const target = quote(composed(core), xp);
  const point = middle(target.hit);
  const taps = new TapWatch();
  const focus = new Focus();
  const stick = new TouchStick(1, name => core.store.setting(name));
  stick.fit(core.layout().scale * core.window().deviceScale);
  function down(pointer: number) {
    const page = composed(core);
    const control = quote(page, xp);
    expect(control.hit).toEqual(target.hit);
    expect(hit(page, point)).toBe(control);
    expect(core.pressed(point)).toBe(true);
    core.setRideDevice('touch');
    expect(core.handRest(control)).toBe(true);
    const along = (point.x - control.drawn.x) / control.drawn.width;
    taps.begin({ pointer, id: control.id, screen: core.screen().id + '/' + core.screen().moment, ...point, along });
    return { pointer, id: control.id, enabled: control.enabled };
  }
  function lift(held: ReturnType<typeof down>, up = true, seconds = 1 / stepHz()) {
    if (up) taps.stays(held.pointer, point.x, point.y, (x, y) => stick.rests(x, y));
    const page = composed(core);
    const tap = releaseHand(core, taps, held, held.pointer, up, seconds, p => hit(page, p), up ? point : null);
    if (!tap) return null;
    focus.press(core.screen(), tap.id);
    return core.act(tap.id, tap.along);
  }

  const read = down(1);
  core.handRested(restData().longPressS);
  expect(core.ui().handDetail).toEqual({ tool: target.name });
  const caption = composed(core).items.flatMap(i => i.kind === 'text' && i.alpha > 0 ? [i.text] : []);
  expect(caption.join(' ').replace(/\s+/g, ' ')).toContain(words('run.card.help_skip'));
  expect(lift(read, true, restData().longPressS)).toBeNull();
  expect(core.ui().handDetail ?? null).toBeNull();
  core.step();
  unpaid();
  const cancelled = down(2);
  expect(lift(cancelled, false)).toBeNull();
  expect(lift(cancelled)).toBeNull();
  core.step();
  unpaid();
  const slide = down(3);
  const away = middle(composed(core).controls.find(c => c.id === 'card:0')!.hit);
  expect(taps.stays(slide.pointer, away.x, away.y, (x, y) => stick.rests(x, y))).toBe(false);
  expect(lift(slide)).toBeNull();
  core.step();
  unpaid();

  const fresh = down(4);
  expect(lift(fresh)).toBe('input');
  core.step();
  expect(core.ui().handMoment?.name).toBe('choice');
  expect(lift(fresh)).toBeNull();
  for (let n = 0; n < handLimit(); n++) {
    const frame = core.ui().handMoment;
    if (frame?.name !== 'choice') break;
    expect(frame).toMatchObject({ by: 'skip', chosen: null, parts: { xpPulse: null, flight: null } });
    expect(frame.parts.cards.every(c => c.pulse === null)).toBe(true);
    unpaid();
    core.step();
  }
  expect(core.ui().handMoment).toBeNull();
  expect(core.screen().id).toBe('hud');
  expect(state.run.overlay).toBeNull();
  expect(payments()).toMatchObject([
    { type: 'handSkipped', handNo: hand.handNo, xp },
    { type: 'xpGained', source: SKIP_SOURCE, amount: xp },
  ]);
  expect(payments()[0]!.tick).toBe(payments()[1]!.tick);
  expect(actions()).toMatchObject([{ type: 'skip' }]);
  expect(state.charges).toEqual(initial.charges);
  expect(state.xp).toEqual({ ...initial.xp, current: initial.xp.current + xp });
  const hud = composed(core);
  expect(hud.controls.some(c => c.id === skip)).toBe(false);
  // helpers.composed has no texture inset: the well is the whole track.
  const fills = hud.items.flatMap(i => i.kind !== 'text' && i.alpha > 0 && i.piece?.part === 'bar.fill.cyan'
    && i.well?.piece.part === 'bar.xp.track' ? [i.rect.width / i.well.rect.width] : []);
  expect(fills).toHaveLength(1);
  expect(fills[0]).toBeCloseTo((initial.xp.current + xp) / xpNeed(initial.xp.level));
  const tick = state.clock.tick;
  core.step();
  expect(state.clock.tick).toBeGreaterThan(tick);
  expect(payments()).toHaveLength(2);
  expect(actions()).toHaveLength(1);
});
