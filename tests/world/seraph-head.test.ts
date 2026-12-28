import { expect, it, vi } from 'vitest';
import type { WorldItem, WorldSink } from '../../src/contracts/world';
import * as pack from '../../src/world/sheets/pack';
import { paintEmptySeraph } from '../../src/world/seraph-carry';
import { dropLA8 } from '../../src/world/floors/drop-la8';
import { skylord, skylordOwn } from '../../src/sim/boss/skylord';
import { diameter, headOwn, keepTheHead } from '../../src/sim/boss/skylord-la8';
import { paintSeraphHead, seraphHead, seraphHeadOut } from '../../src/world/seraph-head';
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
  expect(seraphHeadOut(f.fight)).toBe(false);
  rideTo(f, { x: ring.x - ring.r*.4, y });
  untilPhase(f, 'strike', 'drop');
  expect(seraphHeadOut(f.fight)).toBe(true);
  untilPhase(f, 'flight');
  expect(seraphHeadOut(f.fight)).toBe(true);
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
  expect(seraphHeadOut(f.fight)).toBe(guarded);
});

it('cuts the marble face out of either signed pose and lands it without a second drawn face', () => {
  const part = vi.fn(), add = vi.fn();
  const sink = { part, add } as unknown as WorldSink;
  const info = vi.spyOn(pack, 'frameInfo').mockReturnValue({ w: 296, h: 320 } as pack.FrameInfo);
  try {
    for (const picture of [1, 2]) for (const w of [-296, 296]) {
      const body = { look: 'enemy_la8_seraph_of_the_long_watch', picture, seraphHeadOut: true } as WorldItem;
      part.mockClear();
      expect(paintEmptySeraph(body, sink, 0, 320, w, 320, 0, 0xffffff, 1)).toBe(true);
      expect(part).toHaveBeenCalledTimes(2);
      const faceX = Math.sign(w) * (255 - 148);
      for (const c of part.mock.calls) {
        expect(c[11]).toBeLessThan(c[13]);
        expect(c[11] > faceX || c[13] < faceX || c[14] < 280).toBe(true);
      }
    }
    part.mockClear();
    dropLA8(sink, 2, 3, .5, 'fall', 1, 1, false);
    dropLA8(sink, 2, 3, .5, 'rest', .5, 1, false);
    expect(part).toHaveBeenCalledTimes(2);
    expect(part.mock.calls[0]).toEqual(part.mock.calls[1]);
    expect(add).not.toHaveBeenCalled();
    dropLA8(sink, 2, 3, .5, 'rest', .5, 1, true);
    expect(add).toHaveBeenCalledTimes(3);
  } finally { info.mockRestore(); }
});
