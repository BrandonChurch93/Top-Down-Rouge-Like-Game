// S3 of work/PHASE-1-MAP.md, 3.8: the six-relic worked test of the stat order (game-plan/BALANCE-build.md
// l.49). The loadout (which rank of which upgrade and relic) and the dummy weapon's row are read from the
// plan's own check (game-plan/model/check_build.py, run_check); every expected number is read from the
// check's kept output (game-plan/model/check_build_output.txt). None is typed here.
import { describe, expect, it } from 'vitest';
import { makeFixture } from '../../../src/sim/contract/index';
import { weapons } from '../../../src/sim/weapons/index';
import { BED_VIEW, readPlan } from './helper';

const script = readPlan('model/check_build.py');
const output = readPlan('model/check_build_output.txt');

/** One line of the check's script, by the name it assigns. */
function line(name: string): string {
  const m = new RegExp(`^    ${name} = .*$`, 'm').exec(script);
  if (!m) throw new Error(`check_build.py assigns no ${name}`);
  return m[0];
}
/** The rank a line of the check gives an upgrade or a relic: perm('up_x', n) or relic('relic_x', n). */
function rankIn(text: string, id: string): number {
  const m = new RegExp(`'${id}', (\\d+)`).exec(text);
  if (!m) throw new Error(`check_build.py gives no rank to ${id}`);
  return Number(m[1]);
}
/** The dummy weapon's own number at the head of a line's sum or product: `name = 3 + ...`, `name = 8 * ...`. */
function base(name: string): number {
  const m = /= (\d+(?:\.\d+)?) [*+]/.exec(line(name));
  if (!m) throw new Error(`check_build.py gives ${name} no base`);
  return Number(m[1]);
}
/** A number of the check's output, by the text round it, with the digits it was printed to. */
function printed(pattern: RegExp): { text: string; digits: number } {
  const m = pattern.exec(output);
  if (!m) throw new Error(`check_build_output.txt holds no ${pattern}`);
  return { text: m[1]!, digits: m[1]!.split('.')[1]?.length ?? 0 };
}
const reads = (got: number, want: { text: string; digits: number }) => expect(got.toFixed(want.digits)).toBe(want.text);

function loadout(upgrades: string[], relics: string[], from: string) {
  const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
  for (const u of upgrades) fx.state.meta.start.permanentRanks[u] = rankIn(from, u);
  fx.state.build.relics = relics.map((r) => ({ item: r, rank: rankIn(from, r), form: 'base' as const, since: fx.state.clock.tick, own: {} }));
  weapons.rebuild(fx.state, fx.ctx);
  return fx.state.build.derived;
}

describe('the stat order: the six-relic worked test (BALANCE-build.md l.49)', () => {
  const lines = ['damage', 'rate', 'area', 'n', 'flight', 'pierce', 'life'].map(line).join('\n');
  const d = loadout(
    ['up_damage', 'up_attack_speed', 'up_area'],
    ['relic_whetstone', 'relic_hourglass', 'relic_grimoire', 'relic_quiver', 'relic_fletching', 'relic_reliquary'], lines);
  // h, attack_cd, radius = 16 * damage, F('1.6') / rate, 2 * area
  const dummy = /= (\d+) \* damage, F\('([\d.]+)'\) \/ rate, (\d+) \* area/.exec(script)!;

  it('the check gives the dummy weapon its row', () => {
    expect(dummy).not.toBeNull();
  });
  it('damage: the upgrade and Whetstone add', () => reads(Number(dummy[1]) * d.damageMult, printed(/hit ([\d.]+),/)));
  it('attack period: the row over the rate', () => reads(Number(dummy[2]) / d.attackRateMult, printed(/period ([\d.]+)s/)));
  it('area: the upgrade and Grimoire add', () => reads(Number(dummy[3]) * d.areaMult, printed(/radius ([\d.]+)L/)));
  it('shots: Quiver adds', () => reads(base('n') + d.extraCount, printed(/, (\d+) shots/)));
  it('flight speed: Fletching', () => reads(base('flight') * d.flightSpeedMult, printed(/flight ([\d.]+)L\/s/)));
  it('pierce: Fletching', () => reads(base('pierce') + d.extraPierce, printed(/, (\d+) pierce/)));
  it('life: Reliquary', () => reads(base('life') * d.durationMult, printed(/life ([\d.]+)s/)));
});

describe('the stat order: the separate fixtures of the worked test', () => {
  it('mount speed: the upgrade and Gilded Spurs', () => {
    // for p, r in ((0, 0), (3, 3), (5, 5)): the three loadouts of the check, in the order it prints them.
    const pairs = [...line('speeds').concat(script.slice(script.indexOf(line('speeds')))).matchAll(/\((\d+), (\d+)\)/g)].slice(0, 3);
    const want = /speed ([\d.]+)\/([\d.]+)\/([\d.]+)L\/s/.exec(output)!;
    expect(pairs.length).toBe(want.length - 1);
    pairs.forEach((pair, i) => {
      const fx = makeFixture({ start: { fieldZoomStart: BED_VIEW }, modules: { weapons } });
      fx.state.meta.start.permanentRanks['up_mount_speed'] = Number(pair[1]);
      if (Number(pair[2]) > 0) fx.state.build.relics = [{ item: 'relic_gilded_spurs', rank: Number(pair[2]), form: 'base', since: fx.state.clock.tick, own: {} }];
      weapons.rebuild(fx.state, fx.ctx);
      const text = want[i + 1]!;
      expect(fx.state.build.derived.mountSpeed.toFixed(text.split('.')[1]!.length)).toBe(text);
    });
  });
  it('health: the upgrade and Troll\'s Heart', () => {
    reads(loadout(['up_health'], ['relic_trolls_heart'], line('max_hp')).maxHp, printed(/; (\d+)HP max/));
  });
  it('armour: the upgrade and Barding', () => {
    reads(loadout(['up_armour'], ['relic_barding'], line('armour')).armour, printed(/minus ([\d.]+)HP armour/));
  });
});
