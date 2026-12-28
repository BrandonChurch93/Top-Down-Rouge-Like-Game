import { expect, it } from 'vitest';
import type { WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { bendWeight } from '../../../src/scenes/level/bend';
import { baronAttack, baronBend } from '../../../src/world/bodies/baron-attack';
import { lordHitLA3 } from '../../../src/world/bodies/lord-hit-la3';
import { FLAG } from '../../../src/world/sheets/words';
import { enter, hazards, lordFixture, tick, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inRange, toTell } from '../../sim/boss/lords/lord-suite';

it.each(['B1', 'B5'])('stages %s on the actual Baron cast, not another attack sharing the cut', card => {
  const f = lordFixture({ land: 3 });
  const boss = enter(f);
  const picture = card === 'B1' ? 1 : 3;
  toPhase(f, picture);
  toTell(f, card, () => inRange(f));
  const base = 'field-la3/enemy_la3_the_drowned_baron' + (picture === 3 ? '_phase3' : '');
  function draw(now: number, flags = 0, code = boss.act!.card, face = 1, struck = false) {
    const act = boss.act!;
    const it = { ...blankItem(), picture, flags, card: code, state: act.state, stateSince: act.since,
      until: act.until, angle: Math.atan2(act.dir.y, act.dir.x) };
    const calls: Parameters<WorldSink['add']>[] = [];
    const sink: WorldSink = { now, picture: () => {}, add: (...args) => calls.push(args) };
    const key = base + '_' + act.state;
    const bend = baronBend(it, sink, key, 0, 0, face * 320, 223, 0);
    const hit = struck ? lordHitLA3({ ...it, kind: 'enemy', form: 'boss', look: boss.body },
      key, face * 320, 223, 0, 0) : undefined;
    const painted = hit && bend ? { ...bend, dx: bend.dx + hit.dx, dy: bend.dy + hit.dy } : undefined;
    baronAttack(it, sink, key, 0, 0, face * 320, 223, 0, painted);
    return { calls, bend, hit };
  }
  const { since, until } = boss.act!;
  const middle = (since + until) / 2;
  const still = { calls: [], bend: undefined };
  expect(draw(since, 0, 'B3')).toEqual(still);
  expect(draw(since).bend).not.toEqual(draw(middle).bend);
  expect(draw(since, FLAG.reduceMotion)).toEqual(still);
  if (card === 'B5') {
    const tap = (p: number) => draw(since + (until - since) * p).bend!.dy;
    expect(tap(.24)).toBeGreaterThan(tap(.45));
    expect(tap(.68)).toBeGreaterThan(tap(.45));
  }
  untilStep(f, 'strike', card);
  let wet = false, beats = 0;
  while (boss.act?.state === 'strike') {
    const t = f.state.clock.tick;
    const live = hazards(f).some(h => h.phase === 'live');
    const { calls, bend } = draw(t);
    if (live && !wet) {
      beats++;
      const struck = draw(t, 0, card, 1, true);
      const weight = bendWeight(bend!, (card === 'B1' ? 190 : 49) - 223);
      // Both flukes follow only their row's share of the added body hit.
      for (const i of [0, 9]) {
        expect(struck.calls[i]![1] - calls[i]![1]).toBeCloseTo(weight * struck.hit!.dx);
        expect(struck.calls[i]![2] - calls[i]![2]).toBeCloseTo(weight * struck.hit!.dy);
      }
    }
    // B1's single impact leaves a short spray; B5 must go dry in between.
    wet = live || (card === 'B1' && wet);
    expect(calls.length > 0).toBe(wet);
    expect(bend!.from).toBeLessThan(0);
    expect(bend!.to).toBeLessThan(bend!.from);
    if (live) {
      const left = draw(t, 0, card, -1);
      expect(left.calls[0]![1]).toBeCloseTo(-calls[0]![1]);
      expect(draw(t, FLAG.reduceMotion).bend).toBeUndefined();
    }
    tick(f);
  }
  expect(beats).toBe(card === 'B1' ? 1 : 2);
  expect(draw(f.state.clock.tick)).toEqual(still);
});
