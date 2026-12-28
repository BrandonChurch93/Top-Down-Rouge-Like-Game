import { expect, it } from 'vitest';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { diameter, headOwn, keepTheHead } from '../../src/sim/boss/skylord-la8';
import { paintSeraphHead, seraphHead } from '../../src/world/seraph-head';
import { rideTo, until, untilPhase } from '../sim/boss/role-helpers';
import { landFixture } from '../sim/boss/signs-b-helpers';
import { recorder } from './marks/raster';

const seraph = () => landFixture(frame => skylord(frame, [keepTheHead()]), 8, 'Skylord');

it('uses the next actual diameter after a dive, never an extra line over its warning', () => {
  const f = seraph();
  untilPhase(f, 'tell', 'swoop');
  expect(seraphHead(f.fight)?.hand ?? null).toBeNull();
  until(f, () => headOwn(f.fight).hand !== null, 'the dive finishes');
  const lane = diameter(f.ctx, f.fight, headOwn(f.fight).hand!)!;
  const { sink, parts } = recorder();
  paintSeraphHead(seraphHead(f.fight)!, sink);
  const hand = parts.find(p => p.shape === 'box' && p.colour === 0xe9b655)!;
  expect(hand.x + Math.cos(hand.rot)*hand.sx/2).toBeCloseTo(lane.x1);
  expect(hand.y + Math.sin(hand.rot)*hand.sx/2).toBeCloseTo(lane.y1);
  untilPhase(f, 'tell', 'swoop');
  expect(seraphHead(f.fight)?.hand ?? null).toBeNull();
});

it.each([true, false])('shows the guard only until the reach (guarded: %s)', guarded => {
  const f = seraph();
  const ring = f.fight.ring!;
  const x = ring.x + ring.r*.4, y = ring.y;
  rideTo(f, { x, y });
  untilPhase(f, 'tell', 'drop');
  rideTo(f, { x: ring.x - ring.r*.4, y });
  untilPhase(f, 'flight');
  const cue = seraphHead(f.fight)!;
  expect(cue.head).toMatchObject({ x, y, guard: f.data.number('seraph.guard_range_L') });
  const { sink, parts } = recorder();
  paintSeraphHead(cue, sink);
  expect(parts.some(p => p.shape === 'disc' && p.x === x && p.y === y)).toBe(true);
  expect(parts.some(p => p.shape === 'box' && Math.abs(Math.hypot(p.x-x, p.y-y) - cue.head!.guard) < 1e-6)).toBe(true);
  if (guarded) rideTo(f, { x, y: y + cue.head!.guard*.8 });
  until(f, () => skylordOwn(f.fight).phase !== 'flight', 'the reach decision');
  if (guarded) {
    until(f, () => f.fight.open, 'the counter window');
    expect(seraphHead(f.fight)?.head).toMatchObject({ x, y, guard: 0 });
  } else expect(seraphHead(f.fight)?.head ?? null).toBeNull();
});
