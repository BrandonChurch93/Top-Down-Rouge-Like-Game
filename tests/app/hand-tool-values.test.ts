import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { HALVES, RIDES_REAL_LOOP_MS, foot, middle, openHand, partOf } from './hand-head';
import { composed, handLimit } from './helpers';

const REROLL = 'run.card.tool_reroll';
const SKIP = 'run.card.tool_skip';

function check(core: Core, id: string, value: string): void {
  const screen = composed(core);
  const controls = screen.controls.filter((c) => c.id === id);
  expect(controls, id).toHaveLength(1);
  const box = controls[0]!.drawn;
  const visible = screen.items.filter(({ alpha, rect }) => alpha > 0 && rect.width > 0 && rect.height > 0);
  const part = id === SKIP ? 'badge.count.wide' : 'badge.count';
  const badges = visible.filter((item) => partOf(item) === part &&
    middle(item.rect) >= box.x && middle(item.rect) <= box.x + box.width &&
    foot(item.rect) >= box.y && item.rect.y <= foot(box));
  expect(badges, id).toHaveLength(1);
  const badge = badges[0]!.rect;
  const values = visible.flatMap((item) => {
    const x = middle(item.rect), y = item.rect.y + item.rect.height / HALVES;
    return item.kind === 'text' && x >= badge.x && x <= badge.x + badge.width &&
      y >= badge.y && y <= foot(badge) ? [item.text] : [];
  });
  expect(values, id).toEqual([value]);
}

function press(core: Core, id: string) {
  expect(core.act(id)).not.toBe('none');
  core.step();
  const state = core.state()!;
  for (let n = 0; n < handLimit() && state.run.overlay !== null && state.run.gateTick < state.run.overlay.inputFrom; n += 1) core.step();
  const hand = core.state()!.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('No hand after the press');
  expect(core.state()!.run.gateTick).toBeGreaterThanOrEqual(hand.inputFrom);
  return hand;
}

it('037:5 — spending a Reroll changes its count on the same open hand', { timeout: RIDES_REAL_LOOP_MS }, () => {
  const { core } = openHand('wide', textScales()[0]!);
  const before = core.state()!.charges.reroll;
  check(core, REROLL, String(before));
  press(core, REROLL);
  expect(core.state()!.charges.reroll).toBeLessThan(before);
  check(core, REROLL, String(core.state()!.charges.reroll));
});

it('037:5 — Skip quotes the new cost after a chained choice', { timeout: RIDES_REAL_LOOP_MS }, () => {
  const { core, state } = openHand('wide', textScales()[0]!);
  const first = state.run.overlay;
  if (first?.kind !== 'hand') throw new Error('No first hand');
  const share = settingNumber('skip_xp_share');
  const gain = (cost: number) => Math.max(SKIP_FLOOR_XP, Math.floor(cost * share));
  const before = gain(first.cost);
  // Fixture as in hand-head.owe, with a distinct payout even when the first cost hits the floor.
  const cost = Math.ceil((before + 1) / share);
  state.xp.handQueue = [{ level: state.xp.level + 1, cost }];
  check(core, SKIP, words('run.card.tool_skip_xp', { xp: before }));
  const next = press(core, 'card:0');
  expect(next.cost).toBe(cost);
  const xp = gain(next.cost);
  expect(xp).toBeGreaterThan(before);
  check(core, SKIP, words('run.card.tool_skip_xp', { xp }));
});
