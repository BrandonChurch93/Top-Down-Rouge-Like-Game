// Addendum 037, rules 2(e,f) and 5: the tools on the first hand at rest. Not the gaps of 038,
// the phone fit of 057, the cap bindings or the caption on demand (no-tool-caption-at-rest.test.ts).
import '../ui/fit/limit-loop';
import { expect, it } from 'vitest';
import { settingNumber } from '../../src/data/index';
import { SKIP_FLOOR_XP } from '../../src/sim/cards/index';
import { KEY_CAPS } from '../../src/ui/cap-lines';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { HAIR, HALVES, RIDES_REAL_LOOP_MS, foot, middle, openHand, partOf } from './hand-head';
import type { Rect } from './hand-head';
import { composed } from './helpers';

const TOOLS = ['reroll', 'hold', 'banish', 'skip'] as const;
// Kit part names, not image paths (tests/world/kit/ui_kit.let_go.test.ts, THE_TOOLS).
const ROUND = 'button.round.';
const ICON = 'icon.tool.';
const COUNT = 'badge.count';
const across = (r: Rect, box: Rect): boolean => middle(r) >= box.x && middle(r) <= box.x + box.width;
const midY = (r: Rect): number => r.y + r.height / HALVES;
// As in hand-cap-bound-key.test.ts, associate pictures and words by their centres, not file order.
const within = (r: Rect, box: Rect): boolean => across(r, box) && midY(r) >= box.y && midY(r) <= foot(box);

it('037:5 — wide first hand: four round icons, charges but live XP for Skip, no labels or captions', { timeout: RIDES_REAL_LOOP_MS }, () => {
  const { core, state } = openHand('wide', textScales()[0]!);
  expect(core.screen().id).toBe('level_up');
  const hand = state.run.overlay;
  if (hand?.kind !== 'hand') throw new Error('the first hand is not open');
  // C5 / LR234, independently of the displayed value; no sample reward or charge count.
  const xp = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const screen = composed(core);
  const visible = screen.items.filter(({ alpha, rect }) => alpha > 0 && rect.width > 0 && rect.height > 0);
  const parts = (prefix: string) => visible.filter((item) => partOf(item)?.startsWith(prefix));
  const caps = visible.filter((item) => KEY_CAPS.some((prefix) => partOf(item)?.startsWith(prefix)));
  const lines = visible.flatMap((item) => item.kind === 'text' && item.text.trim() ? [item] : []);
  const captions = TOOLS.flatMap((tool) => [words(`run.card.help_${tool}`), words(`run.card.tool_dim_${tool}`)]);
  captions.push(words('run.card.tool_dim_used'));
  expect(lines.filter((line) => captions.includes(line.text)).map((line) => line.text)).toEqual([]);

  const rounds = TOOLS.map((tool) => {
    const id = `run.card.tool_${tool}`;
    const controls = screen.controls.filter((control) => control.id === id);
    expect(controls, id).toHaveLength(1);
    const box = controls[0]!.drawn;
    expect(parts('button.tool').filter((item) => within(item.rect, box)).map(partOf), `${tool}: old plate`).toEqual([]);
    const buttons = parts(ROUND).filter((item) => within(item.rect, box));
    expect(buttons, `${tool}: round button`).toHaveLength(1);
    const rim = buttons[0]!.rect;
    expect(Math.abs(rim.width - rim.height), `${tool}: undistorted rim`).toBeLessThanOrEqual(HAIR);
    const icons = parts(ICON).filter((item) => within(item.rect, rim)).map(partOf);
    expect(icons, `${tool}: one icon`).toHaveLength(1);
    expect([`${ICON}${tool}`, `${ICON}${tool}.light`], `${tool}: own icon`).toContain(icons[0]);

    // A badge may straddle the top rim. A key cap is not a caption.
    const badges = parts(COUNT).filter(({ rect }) => across(rect, rim) && foot(rect) >= rim.y - HAIR && rect.y <= foot(rim));
    expect(badges.map(partOf), `${tool}: badge`).toEqual([tool === 'skip' ? `${COUNT}.wide` : COUNT]);
    const badge = badges[0]!.rect;
    expect(midY(badge), `${tool}: badge at the top`).toBeLessThan(midY(rim));
    const value = tool === 'skip' ? words('run.card.tool_skip_xp', { xp }) : String(state.charges[tool]);
    if (tool === 'skip') expect(value, 'the XP line includes the gain').toContain(String(xp));
    const onBadge = lines.filter((line) => within(line.rect, badge));
    expect(onBadge.map((line) => line.text), `${tool}: badge value`).toEqual([value]);
    const extra = lines.filter(({ rect }) => (within(rect, box) || within(rect, rim)) && !within(rect, badge) && !caps.some((cap) => within(rect, cap.rect)));
    expect(extra.map((line) => line.text), `${tool}: no other words or count`).toEqual([]);
    return rim;
  });
  rounds.sort((a, b) => a.x - b.x);
  expect(Math.max(...rounds.map((r) => r.y))).toBeLessThan(Math.min(...rounds.map(foot)));
  rounds.slice(1).forEach((r, i) => expect(rounds[i]!.x + rounds[i]!.width).toBeLessThanOrEqual(r.x + HAIR));
});
