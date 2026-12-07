// THE SNAG'S NUMBERS ARE THE DATA'S (the data's builder's line of Dec 6, 2026, 10:04 PM MT: the land
// rules' own cards are named by `landRuleAttackNumber(card, key)` of src/data/index; game-plan/
// ENEMIES-behaviours.md l.540, "0.90 L diameter", its tell; l.542, its live time). The rule read the card's
// Tell and Strike for the first length and the first time; it now asks the view by the key's name.
// Not a test of the view of the field. No number of the game is typed here.
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../../src/data/index', async (original) => {
  const real = await original<typeof import('../../../src/data/index')>();
  return { ...real, landRuleAttackNumber: vi.fn(real.landRuleAttackNumber) };
});

import { landRuleAttackNumber, views } from '../../../src/data/index';
import { SNAG_RULE, snagRadius, snagTimes } from '../../../src/sim/enemies/landrule';

const READ_LIMIT_MS = 60_000;
const asked = vi.mocked(landRuleAttackNumber);
const CARD = views.landRuleAttacks.order.find((card) => card.startsWith(SNAG_RULE + ','))!;
const view = (key: 'diameter_L' | 'tell_s' | 'live_s'): number => views.landRuleAttacks.cards[CARD].numbers[key]!;

describe('the Briar Snag\'s disk and times are read from the data\'s view of the land rules (ENEMIES-behaviours.md l.540, l.542)', () => {
  beforeEach(() => { asked.mockClear(); });

  it('the view holds the rule\'s card and its three numbers', () => {
    expect(CARD).toBeDefined();
    for (const key of ['diameter_L', 'tell_s', 'live_s'] as const) expect(view(key), key).toBeGreaterThan(0);
  }, READ_LIMIT_MS);

  it('the snag\'s radius is half the view\'s diameter, asked of the view by the key\'s name', () => {
    expect(snagRadius()).toBe(view('diameter_L') / 2);
    expect(asked.mock.calls).toContainEqual([CARD, 'diameter_L']);
  }, READ_LIMIT_MS);

  it('the snag\'s tell and its live time are the view\'s, asked of the view by the keys\' names', () => {
    const times = snagTimes();
    expect(times.tell).toBe(view('tell_s'));
    expect(times.live).toBe(view('live_s'));
    expect(asked.mock.calls).toContainEqual([CARD, 'tell_s']);
    expect(asked.mock.calls).toContainEqual([CARD, 'live_s']);
  }, READ_LIMIT_MS);
});
