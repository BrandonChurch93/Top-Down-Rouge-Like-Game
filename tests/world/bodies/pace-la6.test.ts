import { expect, it } from 'vitest';
import type { WorldItem } from '../../../src/contracts/world';
import { paceLA6 } from '../../../src/world/bodies/pace-la6';
import { FLAG } from '../../../src/world/sheets/words';
import { item } from '../marks/raster';

const names = ['ash_thrall', 'hellhound', 'iron_juggernaut', 'obsidian_knight', 'dread_champion', 'brimstone_warlock'];
function pose(name: string, cycle: number, sign = 1, extra: Partial<WorldItem> = {}) {
  const look = 'enemy_la6_' + name, named = name === 'dread_champion' || name === 'brimstone_warlock';
  const row = item('enemy', { look, speed: 1, form: named ? 'namedElite' : 'regular', ...extra });
  const pack = sign > 0 ? 'field-la6' : named ? 'field-la6-veteran' : 'field-la6-tough';
  const key = pack + '/' + look + (!named && cycle < .5 ? '_stride' : '');
  return paceLA6(row, key, sign*1.3, 1, sign*.07, cycle);
}

it('pins six distinct Citadel gaits, mirrored and continuous between stride and base cuts', () => {
  const profiles = names.map(name => {
    const path = [0, .125, .25, .5, .75, 1].map(t => {
      const p = pose(name, t)!, mirror = pose(name, t, -1)!;
      expect(p.from).toBeLessThan(0);
      expect(p.to).toBeLessThan(p.from);
      expect(p.dx).toBeCloseTo(-mirror.dx, 8);
      expect(p.dy).toBeCloseTo(mirror.dy, 8);
      return p;
    });
    expect(path[0]!.dx).toBeCloseTo(path[5]!.dx, 8);
    expect(path[0]!.dy).toBeCloseTo(path[5]!.dy, 8);
    expect(path[2]!.dx).not.toBeCloseTo(path[4]!.dx, 3);
    return path.map(p => p.dx.toFixed(3)).join(',');
  });
  expect(new Set(profiles).size).toBe(names.length);
  expect(pose('hellhound', 0)!.dy).toBeGreaterThan(pose('hellhound', .25)!.dy + .1);
  expect(pose('iron_juggernaut', .05)!.dy).toBeGreaterThan(pose('iron_juggernaut', 0)!.dy);
});

it('does not pace over a rise, attack, hold or airborne pose', () => {
  for (const extra of [{ raiseRise: .4 }, { rallyRise: .2 }, { pose: 'air' }, { state: 'strike' },
    { card: 'Hook, Swarmer' }, { heldSince: 9 }, { flags: FLAG.reduceMotion }]) {
    expect(pose('ash_thrall', .25, 1, extra)).toBeUndefined();
  }
});
