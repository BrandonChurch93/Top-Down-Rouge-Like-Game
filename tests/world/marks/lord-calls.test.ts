import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { huntEntry } from '../../../src/world/bodies/hunt-entry';
import { CUE, NEUTRAL } from '../../../src/world/marks/numbers';
import { ENTRY_LOOK, entryDrawn, warning } from '../../../src/world/marks/paint';
import { enter, lordFixture, neutrals, ticks, toPhase, untilStep } from '../../sim/boss/lords/helpers';
import { inPart, recorder } from './raster';

it.each([[1, 'V6'], [2, 'W4'], [7, 'G4']] as const)(
  'land %i: %s turns two hollow marks, then plants only the beasts summoned by that strike',
  (land, card) => {
    const f = lordFixture({ land });
    enter(f);
    toPhase(f, 2);
    untilStep(f, 'tell', card);
    const model = new SceneModel();
    const read = () => {
      model.tick(f.state, []);
      const rows = model.list(f.state, 0);
      return {
        calls: rows.filter(row => row.kind === 'warning' && row.look === ENTRY_LOOK && row.card === card),
        helpers: rows.filter(row => row.kind === 'enemy' && row.form === 'helper'),
      };
    };
    const first = read();
    expect(first.calls.map(row => row.id)).toEqual(neutrals(f).filter(h => h.card === card).map(h => h.id));
    expect(first.calls).toHaveLength(2);
    const angle = first.calls[0]!.angle;
    ticks(f, 12);
    const turning = read();
    expect(turning.calls).toHaveLength(2);
    for (const row of turning.calls) {
      expect(row.lordMark).toBe(true);
      expect(row.angle).toBeGreaterThan(angle);
      const { parts, sink } = recorder(.015, f.state.clock.tick);
      warning(row, sink);
      const at = entryDrawn(row, sink);
      const mid = at.angle + (CUE.firstDeg + CUE.arcDeg / 2) * Math.PI / 180;
      const on = (r: number) => parts.some(p =>
        inPart(p, at.x + Math.cos(mid) * r, at.y + Math.sin(mid) * r));
      expect(on(0)).toBe(false);
      expect(on(.69 * (row.size + at.r) / 2)).toBe(true);
      expect(on(row.size)).toBe(false);
      expect(parts.filter(p => p.shape === 'disc' && p.colour === NEUTRAL.inner))
        .toHaveLength(card === 'V6' ? 0 : 10);
    }
    untilStep(f, 'strike', card);
    const spawned = read().helpers.filter(b => b.huntEntry !== undefined);
    expect(spawned).toHaveLength(card === 'V6' ? 0 : 2);
    for (const body of spawned) {
      expect(body.huntEntry).toBe(0);
      expect(huntEntry(body)!.stretch).toBeLessThan(.75);
    }
    if (card !== 'V6') {
      ticks(f, 12);
      expect(read().helpers.filter(b => b.huntEntry === .5)).toHaveLength(2);
    }
    untilStep(f, 'recovery', card);
    const after = read();
    expect(after.calls).toHaveLength(0);
    expect(after.helpers.some(b => b.huntEntry !== undefined)).toBe(false);
  });
