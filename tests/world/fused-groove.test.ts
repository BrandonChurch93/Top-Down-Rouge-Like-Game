import { expect, it } from 'vitest';
import type { WorldSink } from '../../src/contracts/world';
import type { BossFight } from '../../src/sim/contract/types';
import { fusedBand, fusedGroove, fusedGrooveState } from '../../src/world/fused-groove';

function fight(): BossFight {
  return {
    fight: 1, last: false, stage: 'fight', card: 'Ruin Arbalester', enemyId: 17,
    warningUntil: 0, ring: null, open: false, openUntil: 0,
    own: {
      'marksman.la6': { wedge: { x: 4, y: 2, dir: Math.PI / 2, reach: 8 }, inside: 1, jammed: -1 },
      marksman: { attack: 'burst', phase: 'tell', neutral: [
        { kind: 'sector', x: 4, y: 2, dir: Math.PI / 2, halfAngle: Math.PI / 18, rInner: 0, rOuter: 8 },
      ] },
    },
  };
}

function ink() {
  const parts: Parameters<WorldSink['add']>[] = [];
  return { parts, add: (...part: Parameters<WorldSink['add']>) => parts.push(part) };
}

it('keeps the first lock as two faint broken sides, then removes the wedge during the jam', () => {
  const boss = fight(), sink = ink();
  fusedBand({ boss }, sink);
  const angles = new Set(sink.parts.map(p => p[5]));
  expect(angles).toEqual(new Set([Math.PI / 2 - Math.PI / 18, Math.PI / 2 + Math.PI / 18]));
  for (const [kind, x, y, w, h, , , alpha] of sink.parts) {
    expect(['box', 'diamond']).toContain(kind);
    expect(Math.hypot(x - 4, y - 2)).toBeLessThan(8);
    expect(Math.max(w, h)).toBeLessThan(0.6);
    expect(alpha).toBeLessThan(0.7);
  }
  expect(fusedGrooveState(boss, 18)).toBeUndefined();
  expect(fusedGrooveState(boss, 17)).toBe('glow');
  boss.own['marksman.la6'] = { wedge: { x: 4, y: 2, dir: Math.PI / 2, reach: 8 }, inside: 2 };
  expect(fusedGrooveState(boss, 17)).toBe('flare');
  boss.own['marksman.la6'] = { wedge: null, inside: 0, jammed: 320 };
  boss.own.marksman = { phase: 'beat', from: 320, inter: { part: 'stand' }, neutral: [] };
  expect(fusedGrooveState(boss, 17)).toBe('fused');
  const after = ink();
  fusedBand({ boss }, after);
  expect(after.parts).toHaveLength(0);
  boss.own.marksman = { phase: 'beat', from: 460, inter: { part: 'stand' }, neutral: [] };
  expect(fusedGrooveState(boss, 17)).toBeUndefined();
});

it('mirrors the lowered jammed rail around the foot anchor and leaves cold art untouched', () => {
  const right = ink(), left = ink();
  fusedGroove(undefined, right, 8, 6, 3.2, 2.68, 0, 1, 'arbalester');
  expect(right.parts).toHaveLength(0);
  fusedGroove('fused', right, 8, 6, 3.2, 2.68, 0, 1, 'arbalester_open');
  fusedGroove('fused', left, 8, 6, -3.2, 2.68, 0, 1, 'arbalester_open');
  expect(right.parts[0]![1]).toBeCloseTo(8.51);
  expect(right.parts[0]![2]).toBeCloseTo(4.975);
  for (const [i, part] of right.parts.entries()) {
    expect(left.parts[i]![1] + part[1]).toBeCloseTo(16);
    expect(left.parts[i]![2]).toBeCloseTo(part[2]);
  }
});
