import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { sovereignAttack } from '../../../src/world/bodies/sovereign-attack';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, own, rideTo, tick, ticks, toPhase, until, untilStep } from '../../sim/boss/lords/helpers';

it('follows the Sovereign’s live Sweep grip and Crown outer snap, recoil, plant and open brace', () => {
  const f = lordFixture({ land: 5 });
  const body = enter(f);
  const key = 'field-la5/enemy_la5_the_winter_sovereign';
  function draw(flags = 0, face = 1, base = key) {
    const act = body.act!, fight = f.state.boss!;
    const item = { ...blankItem(), form: 'lord', picture: fight.phase, state: fight.pose,
      card: act.card, stateSince: act.since, until: act.until, flags: flags | (fight.open ? FLAG.open : 0) };
    const frame = base + (fight.phase === 3 ? '_phase3' : '') + '_' + (fight.open ? 'open' : fight.pose);
    const out: Parameters<WorldSink['add']>[] = [];
    sovereignAttack(item, { now: f.state.clock.tick, add(...a) { out.push(a); },
      picture() { throw Error('no duplicate body'); } }, frame, 0, 0, face * 509, 432, 0);
    return out;
  }
  untilStep(f, 'tell', 'F1');
  const first = draw(), quiet = draw(FLAG.reduceMotion);
  expect(first.length).toBeGreaterThan(0);
  ticks(f, Math.floor((body.act!.until - body.act!.since) / 2));
  expect(draw()).not.toEqual(first);
  expect(draw(FLAG.reduceMotion)).toEqual(quiet);
  untilStep(f, 'strike', 'F1');
  expect(draw().every(p => p[1] < 15 && p[3] < 30 && p[4] < 30)).toBe(true);
  toPhase(f, 2);
  const centre = () => f.state.boss!.ring!;
  until(f, () => {
    rideTo(f, centre());
    return own(f).step === 'tell' && own(f).card === 'F4';
  }, 'wall drawn in');
  const south = () => rideTo(f, { x: centre().x, y: centre().y + centre().r - 1 });
  south();
  toPhase(f, 3);
  until(f, () => {
    south();
    return own(f).step === 'tell' && own(f).card === 'F7';
  }, 'Crown tell');
  expect(draw().length).toBeGreaterThan(first.length);
  expect(draw(FLAG.stunned)).toEqual([]);
  expect(draw(0, 1, key + '_phase2')).toEqual([]);
  expect(draw(0, -1).map(p => p[1])).toEqual(draw().map(p => -p[1]));
  untilStep(f, 'strike', 'F7');
  const poses = new Map<string, ReturnType<typeof draw>>();
  while (own(f).step === 'strike') {
    const band = hazards(f).find(h => h.phase === 'live')?.own['part'] ?? 'recoil';
    const held = draw(FLAG.reduceMotion);
    expect(held.length).toBeGreaterThan(0);
    if (!poses.has(String(band))) poses.set(String(band), held);
    else expect(held).toEqual(poses.get(String(band)));
    tick(f);
  }
  expect([...poses.keys()]).toEqual(['outer', 'recoil', 'inner']);
  expect(new Set([...poses.values()].map(p => p[0]![1])).size).toBe(3);
  expect(f.state.boss!.open).toBe(true);
  expect(draw().length).toBeGreaterThan(0);
  expect(draw().length).toBeLessThan(poses.get('inner')!.length);
}, 60_000);
