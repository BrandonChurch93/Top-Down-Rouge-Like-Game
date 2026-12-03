// How a rider answers the Drowned Baron's cards (each card's "Rider answer", game-plan/ENEMIES-lords.md l.217
// to l.281): B2 "already be inside the finish"; B5 "stay outside the outer rim until both beats are spent",
// down the dry notch; B6 "behind the seal". The others are laid ahead of him: a step behind his locked aim.
import type { Enemy, Vec } from '../../../../src/sim/contract/index';
import type { LordOwn } from '../../../../src/sim/boss/lords/index';
import { at, hazards } from './helpers';
import type { LordFixture } from './helpers';
import { behind } from './lord-suite';

export function baronAnswer(f: LordFixture, o: LordOwn, body: Enemy): Vec | null {
  const ring = f.state.boss!.ring!;
  const mark = hazards(f)[0]?.shape;
  if (o.card === 'B2') return { x: ring.x, y: ring.y };
  if (o.card === 'B5' && mark?.kind === 'sector') return at(ring, mark.dir + Math.PI, mark.rOuter + body.hurtRadius + 1);
  if (o.card === 'B6') {
    const stem = hazards(f).find((h) => h.own['part'] === 'stem')?.shape;
    if (stem?.kind === 'capsule') return at(ring, Math.atan2(stem.y1 - stem.y0, stem.x1 - stem.x0) + Math.PI, stem.r + body.hurtRadius + 1);
  }
  return behind(f, o, body);
}
