import { expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../src/contracts/world';
import { blankItem } from '../../../src/scenes/level/kinds';
import { fieldPainter } from '../../../src/world/bodies/field-motion';
import { SHADOW_FRAME } from '../../../src/world/bodies/regular';
import { drop, hold, PACKER, type FrameInfo, type PackJson } from '../../../src/world/sheets/pack';
import { FLAG } from '../../../src/world/sheets/words';

function pack(frames: Record<string, FrameInfo>): PackJson {
  return { pack: 'synthetic', packer: PACKER, format: 'webp', pxPerL: 100, sheets: [],
    frames, parts: {}, looks: [], sources: {}, originals: {}, memoryBytes: 0 };
}

const standing = { x: 0, y: 0, sheet: 0, w: 160, h: 200, wL: 1.6, hL: 2, ax: .48, ay: .96 };
const look = 'enemy_la7_the_gloaming_queen';
const base = 'field-la7/' + look;
const lord = { ...blankItem(), kind: 'enemy' as const, look, form: 'boss', size: .72,
  x: 4, y: 9, state: 'recovery', stateSince: 20, until: 80, flags: FLAG.open, facing: -1 as const };

function draw(changes: Partial<WorldItem> = {}, now = 20) {
  const calls: Parameters<WorldSink['picture']>[] = [];
  fieldPainter(changes.look ?? look)!({ ...lord, ...changes }, { now, add: () => {}, picture: (...args) => calls.push(args) });
  return calls;
}

it.each([1, 2, 3])('plants the open lord on the phase %i anchor from the first recovery tick', picture => {
  const key = base + (picture === 1 ? '' : '_phase' + picture);
  const anchor = { ...standing, ax: .38 + picture / 20, ay: .95 - picture / 100 };
  const cuts = pack({ [base]: standing, [key]: anchor, [key + '_strike']: standing });
  const opening = pack({ [key + '_open']: { ...standing, ax: .1, ay: .2 } });
  hold(cuts);
  try {
    expect(draw({ picture, flags: 0 })[0]![0]).toBe(key + '_strike');
    const fallback = draw({ picture })[0]!;
    expect(fallback[0]).toBe(key);
    hold(opening);
    const body = draw({ picture, speed: 3, flinchAt: 20 })[0]!;
    expect(body).toEqual([key + '_open', ...fallback.slice(1)]);
    expect(body.slice(1, 3)).toEqual([lord.x, lord.y]);
    expect(body[3]).toBeLessThan(0);
    expect(body[3] / body[4]).toBeCloseTo(-anchor.w / anchor.h);
    expect(Math.abs(body[5])).toBe(0);
    expect(body.slice(8, 10)).toEqual([anchor.ax, anchor.ay]);
    expect(draw({ picture, flags: FLAG.open | FLAG.reduceMotion, hitAt: 62 }, 62)[0]).toEqual(body);
    expect(draw({ picture, form: 'lord', flags: 0 }, 62)[0]![0]).toBe(key);
    drop(opening);
    expect(draw({ picture })[0]).toEqual(fallback);
  } finally { drop(opening); drop(cuts); }
});

it('never borrows another phase, replaces a higher-priority pose or grounds a copy', () => {
  const cuts = pack({ [base]: standing, [base + '_open']: standing, [base + '_phase2_open']: standing,
    [base + '_fall']: standing, [SHADOW_FRAME]: standing });
  hold(cuts);
  try {
    expect(draw({ form: 'lord' }).at(-1)![0]).toBe(base + '_open');
    for (const changes of [{ picture: 2 }, { flags: FLAG.open | FLAG.stunned },
      { flags: FLAG.open | FLAG.leaving }, { state: 'break' }, { state: 'wallStun' },
      { flags: 0, state: 'opening' }, { form: 'regular', picture: 2 }]) {
      expect(draw(changes).at(-1)![0]).toBe(base);
    }
    expect(draw({ pale: .4 }, 40).map(p => p[0])).toEqual([base]);
    expect(draw({ state: 'dying' }, 62).at(-1)![0]).toBe(base + '_fall');
    expect(draw({ deadAt: 20 }).at(-1)![0]).toBe(base + '_fall');
  } finally { drop(cuts); }
});

const boss = { look: 'enemy_la5_breaker', size: .4 };
const normal = 'field-la5/' + boss.look;
const dread = 'field-la5-dread/' + boss.look;

it('moves the Queen and the Ettin through their actual open cuts without moving their feet', () => {
  const ettin = 'enemy_la5_avalanche_ettin';
  const club = 'field-la5/' + ettin;
  const cuts = pack({ [base]: { ...standing }, [base + '_open']: standing,
    [club]: { ...standing }, [club + '_open']: standing });
  hold(cuts);
  try {
    for (const row of [{ look, card: 'G3', picture: 1 },
      { look: ettin, size: .4, state: 'quarrel' }]) {
      const first = draw(row, 20)[0]!;
      const last = draw(row, 79)[0]!;
      expect(first[0]).toBe((row.look === look ? base : club) + '_open');
      expect(first.slice(1, 3)).toEqual(last.slice(1, 3));
      expect(first[12]).toBeDefined();
      expect(last[12]?.dy).toBeLessThan(first[12]!.dy);
      expect(draw({ ...row, flags: FLAG.open | FLAG.reduceMotion }, 41)[0]![12]).toBeUndefined();
    }
  } finally { drop(cuts); }
});

it.each([1, 2])('keeps each Forge-Warden in its own suit through live poses and removal (picture %i)', picture => {
  const look = 'enemy_la6_twin_forge_wardens';
  const shared = 'field-la6/' + look;
  const frames: Record<string, FrameInfo> = { [shared]: { ...standing } };
  for (const tier of ['field-la6/', 'field-la6-dread/']) {
    for (const role of ['hammer', 'cannon']) {
      for (const pose of ['', '_tell', '_strike', '_open', '_fall']) {
        frames[tier + look + '_' + role + pose] = { ...standing, ax: role === 'hammer' ? .4 : .6 };
      }
    }
  }
  const cuts = pack(frames);
  hold(cuts);
  try {
    const prefix = (picture === 2 ? 'field-la6-dread/' : 'field-la6/') + look + '_';
    const pair = [{ id: 41, form: 'boss', role: 'cannon' }, { id: 59, form: 'part', role: 'hammer' }];
    for (const { id, form, role } of pair) {
      const item = { id, form, look, picture, size: .4, state: 'rest', flags: 0 };
      const key = prefix + role;
      const stand = draw(item)[0]!;
      expect(stand[0]).toBe(key);
      expect(stand[8]).toBe(role === 'hammer' ? .4 : .6);
      for (const state of ['tell', 'strike']) expect(draw({ ...item, state })[0]![0]).toBe(key + '_' + state);
      expect(draw({ ...item, flags: FLAG.open })[0]![0]).toBe(key + '_open');
      expect(draw({ ...item, deadAt: 20, flags: FLAG.open }, 60)[0]![0]).toBe(key + '_fall');
      // No sibling list or fight metadata remains on a lone draw.
      const other = pair.find(p => p.id !== id)!;
      expect(draw({ ...item, form: other.form, id: other.id }, 61)[0]![0]).toBe(prefix + other.role);
    }
  } finally { drop(cuts); }
});

it('opens grounded bosses on the flag, not a pose word, and keeps hit feedback', () => {
  const cuts = pack({ [normal]: { ...standing }, [normal + '_open']: { ...standing, ax: .2 },
    [normal + '_strike']: standing, [normal + '_tell']: standing, [normal + '_fall']: standing });
  hold(cuts);
  try {
    for (const state of ['recovery', 'opening', 'wallStun', 'shied']) {
      const body = draw({ ...boss, state })[0]!;
      expect(body[0]).toBe(normal + '_open');
      expect(body.slice(1, 3)).toEqual([lord.x, lord.y]);
      expect(body.slice(8, 10)).toEqual([standing.ax, standing.ay]);
      expect(Math.abs(body[5])).toBe(0);
      expect(draw({ ...boss, state, flags: 0 })[0]![0]).toBe(normal + (state === 'recovery' ? '_strike' : ''));
    }
    const hit = draw({ ...boss, flinchAt: 20 })[0]!;
    expect(hit[0]).toBe(normal + '_open');
    expect(Math.abs(hit[5])).toBeGreaterThan(0);
    expect(draw({ ...boss, state: 'tell', flags: 0 })[0]![0]).toBe(normal + '_tell');
    expect(draw({ ...boss, state: 'dying' }, 62)[0]![0]).toBe(normal + '_fall');
    for (const changes of [{ pose: 'air' }, { state: 'aloft' }, { form: 'giant' }, { form: 'regular' },
      { deadAt: 20 }, { flags: FLAG.open | FLAG.stunned }, { flags: FLAG.open | FLAG.untargetable },
      { flags: FLAG.open | FLAG.leaving }]) {
      expect(draw({ ...boss, ...changes })[0]![0]).not.toBe(normal + '_open');
    }
    for (const pose of ['under', 'out']) expect(draw({ ...boss, pose })).toEqual([]);
  } finally { drop(cuts); }
});

it('resolves Dread and normal openings independently without borrowing lord phases', () => {
  const cuts = pack({ [normal]: { ...standing }, [dread]: standing, [normal + '_phase2']: standing,
    [normal + '_phase2_open']: standing, [normal + '_strike']: standing, [dread + '_strike']: standing });
  const plain = pack({ [normal + '_open']: standing });
  const strong = pack({ [dread + '_open']: standing });
  const tougher = { ...boss, picture: 2 };
  hold(cuts);
  try {
    expect(draw(boss)[0]![0]).toBe(normal);
    hold(plain);
    expect(draw(tougher)[0]![0]).toBe(dread);
    hold(strong);
    expect(draw(tougher)[0]![0]).toBe(dread + '_open');
    expect(draw(boss)[0]![0]).toBe(normal + '_open');
    drop(plain);
    expect(draw(tougher)[0]![0]).toBe(dread + '_open');
    expect(draw({ ...tougher, flags: 0 })[0]![0]).toBe(dread + '_strike');
  } finally { drop(strong); drop(plain); drop(cuts); }
});
