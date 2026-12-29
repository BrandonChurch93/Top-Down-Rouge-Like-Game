import { expect, it } from 'vitest';
import { avalancheCamera } from '../../src/app/avalanche-camera';
import { bossSafe, inSight, pictureBox } from '../../src/ui/edge-marker';
import { enter, lordFixture, own, rideTo, tick, toPhase, untilStep } from '../sim/boss/lords/helpers';
import { toTell } from '../sim/boss/lords/lord-suite';

it('holds both Avalanche Gate banks and the Sovereign below the wide HUD while the knight rides south', () => {
  const f = lordFixture({ land: 5 }), body = enter(f);
  const s = f.state, ring = s.boss!.ring!;
  toPhase(f, 2);
  toTell(f, 'F4', () => rideTo(f, ring));
  toTell(f, 'F6', () => rideTo(f, { x: ring.x - 2, y: ring.y + 4.15 }));
  // The regular wide view with the knight following the south-west opening.
  const raw = { ...s.view, x: ring.x, y: ring.y + 1.162115, w: 30, h: 16.875, zoom: 1.25,
    base: { w: 24, h: 13.5, hudTop: 3.18125 } };
  const frame = () => avalancheCamera({ ...s, view: raw });
  expect(pictureBox(body).bottom).toBeLessThan(bossSafe(raw).top);
  expect(frame().view).toBe(raw);
  for (let i = 0; i < 41; i++) tick(f);
  expect(own(f).card).toBe('F6');
  const check = () => {
    const safe = inSight(frame().view);
    expect(pictureBox(body).bottom).toBeGreaterThan(bossSafe(frame().view).top);
    expect(safe.top).toBeLessThan(pictureBox(body).top);
    expect(safe.top).toBeLessThan(ring.y - ring.r);
    expect(safe.bottom).toBeGreaterThan(ring.y + ring.r);
    expect(safe.bottom).toBeGreaterThan(s.rider.pos.y);
    expect(raw.y).toBeCloseTo(ring.y + 1.162115);
  };
  check();
  untilStep(f, 'strike', 'F6');
  check();
  untilStep(f, 'rest', 'F6');
  expect(frame().view).toBe(raw);
});
