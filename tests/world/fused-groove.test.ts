import { expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import type { PictureSink } from '../../src/scenes/level/table';
import { drop, hold, type PackJson } from '../../src/world/sheets/pack';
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

it('shuts the stock band over the breech only on a fused recoil and its lowered opening', () => {
  const pack: PackJson = JSON.parse(readFileSync('public/assets/la6/pack.json', 'utf8'));
  const art = { ...pack, frames: Object.fromEntries(Object.entries(pack.frames).filter(([k]) => k.includes('ruin_arbalester'))) };
  const parts: Parameters<NonNullable<PictureSink['part']>>[] = [];
  const sink = { ...ink(), part: (...args: typeof parts[number]) => { parts.push(args); } };
  hold(art);
  try {
    for (const group of ['field-la6', 'field-la6-dread']) {
      for (const [pose, bx, by, mx, my] of [['strike',143,76,133,90], ['open',159,147,149,163]] as const) {
        const key = group + '/enemy_la6_ruin_arbalester_' + pose;
        for (const side of [-1,1]) {
          parts.length = 0;
          for (const heat of ['glow','flare'] as const) fusedGroove(heat, sink, 0, 268, side*320, 268, 0, 1, key);
          expect(parts).toHaveLength(0);
          fusedGroove('fused', sink, 0, 268, side*320, 268, 0, 1, key, .5);
          expect(parts).toHaveLength(2);
          const [name,x,y,w,h,,,alpha,ax,ay,,l,t,r,b] = parts[1]!;
          expect(name).toBe(key);
          expect(alpha).toBe(1);
          expect(x).toBeCloseTo(side*(bx-160));
          expect(y).toBeCloseTo(by);
          expect([ax!*320, ay!*268]).toEqual([mx,my]);
          expect((r-l)*320/w).toBeCloseTo(side*14);
          expect((b-t)*268/h).toBeCloseTo(24);
        }
      }
    }
  } finally { drop(art); }
});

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
