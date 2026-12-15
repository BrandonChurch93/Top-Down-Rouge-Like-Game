// Row O3535: the clear width of the gate of a Runner's ring is ONE NAME of the data (kit/addenda/058; the lead's
// bb117 and pb120 of Dec 12, 2026: "the floors painter then takes the typed figure out of look.ts in a head of
// his own, after the data holds the name"). The look (src/world/floors/look.ts, RING_GATE) reads the width from
// the data by that name and types no figure of its own: were the data's line turned, the coded gate, the ring's
// wall and the marks' band, which all read RING_GATE.widthL, would turn with it, as the rules' lock would.
// No number of the game is typed here: the name is the look's own `widthName`, and the other figure of the
// second clause is the data's own, doubled.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { settingNumber, type SettingName } from '../../../src/data/settings';

describe('the width of a ring\'s gate is the data\'s, by one name (O3535)', () => {
  afterEach(() => {
    vi.doUnmock('../../../src/data/settings');
    vi.resetModules();
  });

  it('the look holds the width the data holds under the look\'s own name for it', async () => {
    const { RING_GATE } = await import('../../../src/world/floors/look');
    expect(RING_GATE.widthL).toBe(settingNumber(RING_GATE.widthName as SettingName));
    expect(RING_GATE.widthL).toBeGreaterThan(0);
  });

  it('the look types no figure of its own: with another figure under the name in the data, the look\'s width is that figure', async () => {
    const real = await vi.importActual<typeof import('../../../src/data/settings')>('../../../src/data/settings');
    const name = (await import('../../../src/world/floors/look')).RING_GATE.widthName as SettingName;
    const other = real.settingNumber(name) * 2;
    vi.resetModules();
    vi.doMock('../../../src/data/settings', () => ({
      ...real,
      settingNumber: (asked: SettingName): number => (asked === name ? other : real.settingNumber(asked)),
    }));
    const { RING_GATE } = await import('../../../src/world/floors/look');
    expect(RING_GATE.widthName).toBe(name);
    expect(RING_GATE.widthL).toBe(other);
  });
});
