// Host.spawnChild's word for a child's health class (../../../src/sim/enemies/frame.ts; the lead's row of
// Dec 6, 2026, 11:54 AM MT: "the host has no word for a child's class but the Small Child's, so the
// Houndmaster's hounds are born Light where l.77 says Fodder Gargoyle Hounds"). ENEMIES-elites.md l.77: "Kennel
// Call raises Fodder Gargoyle Hounds at Run speed with Pack Flanker pursuit and Cut-in". The child is the
// roster's body in all but its class word and its health. No number of the game is typed: the classes are
// read from bodies of the roster, the healths from the data's settings by the class's name.
import { describe, expect, it } from 'vitest';
import type { DataId, Enemy } from '../../../src/sim/contract/index';
import type { SettingName } from '../../../src/data/index';
import { hpGrowth } from '../../../src/sim/director/plan-of-level';
import { bodyDef, bodyId, hostOf } from '../../../src/sim/enemies/index';
import { RIDE_LIMIT_MS, VIEW_OF_ONE, makeBed } from './driver';
import type { Bed } from './driver';

const LIMIT_MS = RIDE_LIMIT_MS;

/** The bed, the elite that calls, its hound, and a class that is not the hound's own (the swarm's). */
function kennel(): { bed: Bed; master: Enemy; hound: DataId; own: string; other: string; at: (n: number) => { x: number; y: number } } {
  const bed = makeBed(undefined, VIEW_OF_ONE);
  const level = bed.data.level(bed.state.meta.start.level);
  const far = bed.state.view.w * 4;
  const at = (n: number) => ({ x: bed.state.rider.pos.x + far, y: bed.state.rider.pos.y + n * far });
  // The elite comes with the health of the level's middle, as the director would bring it: a share that is not one.
  const master = bed.put(bodyId(bed.data, 'LA1', 'Houndmaster'), 'namedElite', at(0), hpGrowth(bed.data, level, level.lengthS / 2));
  const hound = bodyId(bed.data, 'LA1', 'Gargoyle Hound');
  const own = bodyDef(bed.data, hound, 'regular').hpClass;
  const other = bodyDef(bed.data, bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular').hpClass;
  return { bed, master, hound, own, other, at };
}

const classHp = (bed: Bed, cls: string): number => bed.data.number(`hp_${cls.toLowerCase()}` as SettingName);
const shareOf = (bed: Bed, e: Enemy): number => e.maxHp / bodyDef(bed.data, e.body, e.form).hp;

describe('Host.spawnChild: a child born with a health class of the caller\'s naming (ENEMIES-elites.md l.77)', () => {
  it('the bed is what the test takes it for: the two classes differ, in word and in health, and the elite came with more than its base', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    expect(k.other).not.toBe(k.own);
    expect(classHp(k.bed, k.other)).toBeLessThan(classHp(k.bed, k.own));
    expect(shareOf(k.bed, k.master)).toBeGreaterThan(1);
  });

  it('the child carries the class word it was given', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const child = hostOf(k.bed.state, k.bed.ctx).spawnChild(k.hound, k.at(1), k.master, undefined, k.other)!;
    expect(child.hpClass).toBe(k.other);
  });

  it('its health is the class\'s own of the data times the share its living parent came with, and it is born whole', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const child = hostOf(k.bed.state, k.bed.ctx).spawnChild(k.hound, k.at(1), k.master, undefined, k.other)!;
    expect(child.maxHp).toBe(classHp(k.bed, k.other) * shareOf(k.bed, k.master));
    expect(child.hp).toBe(child.maxHp);
  });

  it('with no parent alive the share is the whole: the class\'s own health', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const child = hostOf(k.bed.state, k.bed.ctx).spawnChild(k.hound, k.at(1), null, undefined, k.other)!;
    expect(child.hpClass).toBe(k.other);
    expect(child.maxHp).toBe(classHp(k.bed, k.other));
  });

  it('in all else it is the roster\'s body: its size, its hurt size, its touch, its role, its form, its parent, and no Small Child', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const host = hostOf(k.bed.state, k.bed.ctx);
    const child = host.spawnChild(k.hound, k.at(1), k.master, undefined, k.other)!;
    const plain = host.spawnChild(k.hound, k.at(2), k.master)!;
    expect(plain.hpClass).toBe(k.own);
    for (const key of ['body', 'role', 'form', 'owner', 'radius', 'hurtRadius', 'contactClass', 'parent', 'targetable'] as const) expect(child[key], key).toEqual(plain[key]);
    expect(host.small!(child)).toBe(false);
  });

  it('a child given its body\'s own class is the plain child, to the last bit of its health', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const host = hostOf(k.bed.state, k.bed.ctx);
    const same = host.spawnChild(k.hound, k.at(1), k.master, undefined, k.own)!;
    const plain = host.spawnChild(k.hound, k.at(2), k.master)!;
    expect(same.hpClass).toBe(plain.hpClass);
    expect(same.maxHp).toBe(plain.maxHp);
    expect(same.hp).toBe(plain.hp);
  });

  it('a class the data does not hold is a fault said aloud, not a body of no health', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const host = hostOf(k.bed.state, k.bed.ctx);
    expect(() => host.spawnChild(k.hound, k.at(1), k.master, undefined, `${k.other}${k.own}`)).toThrow();
  });

  it('a Small Child is given its class by its own word: the two words together are a caller\'s fault', { timeout: LIMIT_MS }, () => {
    const k = kennel();
    const host = hostOf(k.bed.state, k.bed.ctx);
    expect(() => host.spawnChild(k.hound, k.at(1), k.master, { hpClass: k.other, of: k.master.id }, k.other)).toThrow();
  });
});
