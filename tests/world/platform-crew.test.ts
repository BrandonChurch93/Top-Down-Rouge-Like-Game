import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import { asWorldItem, blankItem } from '../../src/scenes/level/kinds';
import { warlord, warlordOwn } from '../../src/sim/boss/warlord';
import { platformCrew, PLATFORM_CREW, PLATFORM_CREW_SILENT } from '../../src/sim/boss/warlord-la5';
import { paintPlatformCrew, platformPose } from '../../src/world/platform-crew';
import { drop, hold } from '../../src/world/sheets/pack';
import { at, rideTo, roleFixture, standing, tick, until } from '../sim/boss/role-helpers';

it('two seated Javelineers expose the platform only while a real flank hit can stagger the Bull', () => {
  const f = roleFixture(frame => warlord(frame, [platformCrew()]), 'Warlord', false, 5);
  f.answer = () => true;
  const bag = warlordOwn(f.fight);
  const pack = JSON.parse(readFileSync('public/assets/la5/pack.json', 'utf8'));
  const look = 'enemy_la5_mammoth_bull';
  const rider = 'field-la5/enemy_la5_rime_javelineer';
  const draw = (facing = 1, deadAt?: number, platformLines?: number[]) => {
    const pics: Parameters<WorldSink['picture']>[] = [];
    const item = { ...asWorldItem(blankItem()), form: 'boss', look, deadAt, platformLines, platformCrew: platformPose(f.fight) };
    paintPlatformCrew(item, { picture: (...a) => pics.push(a), add: () => { throw Error('stand-in'); } },
      'field-la5/' + look, 0, 0, facing * 3.2, 2.47, 0, 1);
    return pics;
  };
  const bolts = () => standing(f).filter(h => h.attack === PLATFORM_CREW);
  hold(pack);
  try {
    expect(draw().map(a => a[0])).toEqual([rider, rider]);
    until(f, () => bolts().length === 2, 'crew locks two lines');
    const tell = draw();
    expect(tell.map(a => a[0])).toEqual([rider + '_tell', rider + '_tell']);
    expect(tell[0]![1]).not.toBe(tell[1]![1]);
    expect(draw(-1).map(a => a[1])).toEqual(tell.map(a => -a[1]));
    // A shallow crossing must still show one rising and one falling shaft
    // even after mirroring the Bull (which also swaps the rail order).
    for (const side of [1, -1]) {
      const aim = side > 0 ? 0 : Math.PI;
      const lines = [aim + .06, aim - .125];
      const pair = draw(side, undefined, lines);
      expect(Math.sin(pair[0]![5]) * side).toBeCloseTo(Math.sin(lines[side > 0 ? 1 : 0]!));
      expect(Math.sin(pair[1]![5]) * side).toBeCloseTo(Math.sin(lines[side > 0 ? 0 : 1]!));
    }
    expect(tell.every(a => a[11]! > 0 && a[11]! < 1)).toBe(true);
    until(f, () => bolts()[0]?.phase === 'live', 'release');
    expect(platformPose(f.fight)).toBe('strike');
    tick(f);
    expect(platformPose(f.fight)).toBe('exposed');
    const exposed = draw();
    expect(exposed.map(a => a[0])).toEqual([rider + '_strike', rider + '_strike']);
    for (const e of f.state.enemies) if (e.form === 'helper') {
      e.hp = 0;
      e.gone = true;
    }
    const home = { ...f.state.rider.pos };
    rideTo(f, at(f.body.pos, bag.aim + Math.PI, f.body.radius * 4));
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    expect(f.fight.open).toBe(true);
    expect(platformPose(f.fight)).toBe('silent');
    rideTo(f, home);
    until(f, () => bag.attack === PLATFORM_CREW_SILENT, 'missed beat');
    expect(bolts()).toHaveLength(0);
    expect(platformPose(f.fight)).toBe('silent');
    expect(draw()[0]![11]).toBeGreaterThan(exposed[0]![11]!);
    until(f, () => bolts().length === 2, 'next full beat');
    until(f, () => !bolts().length, 'second recovery this loop');
    expect(platformPose(f.fight)).toBe('spent');
    expect(draw(1, 0)).toHaveLength(0);
  } finally {
    drop(pack);
  }
  expect(draw()).toHaveLength(0);
}, 60_000);
