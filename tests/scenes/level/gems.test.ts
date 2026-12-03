// The stand-in's gems by tier (the manager's mail BUILD-22, Dec 3, 2026, 3:39 AM MT, point 2: all three
// tiers are PA3's, small a cyan shard, middle a violet diamond, large emerald peaks; ruled against red). The
// stand-in draws one diamond a tier, so only the colours follow the ruling: none is a red, the three are
// three, and the dark edge is the data's (gem_edge_rgb, game-plan/BALANCE.md l.352). The count of tiers is
// read from the data's breaks.
import { describe, expect, it } from 'vitest';
import { settingNumbers, settingWord } from '../../../src/data/index';
import { blankItem, gemLook, gemTiers } from '../../../src/scenes/level/kinds';
import { COLOUR } from '../../../src/scenes/level/standin-style';
import { casesOf, layItem } from '../../../src/scenes/level/table';
import { recorder } from './run';

const channels = (c: number): { r: number; g: number; b: number } => ({ r: (c >> 16) & 0xff, g: (c >> 8) & 0xff, b: c & 0xff });

describe('the stand-in\'s gems', () => {
  it('have one colour a tier of the data\'s breaks, no two the same and none a red', () => {
    expect(gemTiers()).toBe(settingNumbers('gem_tier_breaks').length + 1);
    expect(COLOUR.gem.length).toBe(gemTiers());
    expect(new Set(COLOUR.gem).size).toBe(gemTiers());
    for (const colour of COLOUR.gem) {
      const { r, g, b } = channels(colour);
      // Not a red: red is never the strongest of the three.
      expect(r, colour.toString(16)).toBeLessThan(Math.max(g, b));
    }
    // Small cyan (green and blue over red), middle violet (blue first, red over green), large emerald (green first).
    const [small, middle, large] = COLOUR.gem.map(channels) as [ReturnType<typeof channels>, ReturnType<typeof channels>, ReturnType<typeof channels>];
    expect(Math.min(small.g, small.b)).toBeGreaterThan(small.r);
    expect(middle.b).toBeGreaterThan(middle.r);
    expect(middle.r).toBeGreaterThan(middle.g);
    expect(large.g).toBeGreaterThan(Math.max(large.r, large.b));
  });

  it('are laid in the tier\'s colour inside the data\'s dark edge', () => {
    const edge = Number.parseInt(settingWord('gem_edge_rgb').slice(1), 16);
    const cases = casesOf('gem');
    expect(cases.map(([look]) => look)).toEqual(COLOUR.gem.map((_, tier) => gemLook(tier)));
    cases.forEach(([look], tier) => {
      const rec = recorder();
      expect(layItem({ ...blankItem(), kind: 'gem', look, size: 1 }, rec.sink)).toBe(false);
      expect(rec.parts.map((p) => p.colour)).toEqual([edge, COLOUR.gem[tier]]);
      // The edge lies under the gem and is the wider.
      expect(rec.parts[0]!.sx).toBeGreaterThan(rec.parts[1]!.sx);
    });
  });
});
