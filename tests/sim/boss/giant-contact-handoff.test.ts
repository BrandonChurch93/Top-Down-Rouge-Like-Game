import { expect, it } from 'vitest';
import { SceneModel } from '../../../src/scenes/level/model';
import { kitOf } from '../../../src/sim/boss/kit';
import { bossFixture, enter, own, rideRound, until } from './helpers';

// One fight per shape: the two inherited cones and the landing at the end of G3.
it.each([
  ['LA2.2', 'hook', 'Giant Hook'],
  ['LA2.4', 'shove', 'Giant Shield Shove'],
  ['LA5.4', 'wallbreaker', 'Wall Breaker'],
] as const)('%s hands off only the live main mark of %s', (level, move, attack) => {
  const f = bossFixture({ level });
  const body = enter(f, 0);
  const scene = new SceneModel();
  scene.markEdges = true;
  const { state } = f;
  const kit = kitOf(f.data, state.meta.level.land).giant;
  const slam = move === 'wallbreaker';
  const distance = slam ? (kit.wallbreaker.fromL + kit.ram.toL) / 2 : kit[move].rangeL / 2;
  let told = false, travelled = false, struck = false;
  until(f, () => {
    const phase = own(f).phase;
    if (phase !== 'tell' && phase !== 'strike' && phase !== 'slam') {
      const ring = state.boss!.ring!;
      rideRound(f, distance, Math.atan2(ring.y - body.pos.y, ring.x - body.pos.x));
    }
    scene.tick(state, []);
    const marks = state.hazards.filter(h => h.ownerId === body.id && h.attack === attack);
    const hit = marks.find(h => h.shape.kind === (slam ? 'circle' : 'sector'));
    if (!hit) return false;
    const rows = scene.list(state, 0);
    const contacts = rows.filter(row => row.contactLand !== undefined);
    const main = rows.find(row => row.kind === 'hazard' && row.id === hit.id && !row.line && !row.edges);
    if (hit.phase === 'spent') {
      expect(contacts).toHaveLength(0);
      return true;
    }
    expect(main?.form).toBe(hit.phase);
    if (hit.phase === 'tell') {
      told = true;
      if (marks.some(h => h.id !== hit.id && h.phase === 'live')) travelled = true;
      expect(contacts).toHaveLength(0);
      return false;
    }
    expect(rows.some(row => row.id === hit.id && row.edges)).toBe(true);
    expect(contacts).toHaveLength(1);
    expect(contacts[0]).toBe(main);
    expect(main!.contactLand).toBe(level.split('.')[0]);
    if (slam && !struck) {
      // Same visible ring after a hit, or owned by a lord: neither is a giant contact.
      const spent = state.hazards.map(h => h === hit ? { ...h, seen: 'spent' as const } : h);
      expect(scene.list({ ...state, hazards: spent }, 0).some(row => row.contactLand)).toBe(false);
      expect(scene.list({ ...state, boss: { ...state.boss!, role: 'lord' } }, 0).some(row => row.contactLand)).toBe(false);
    }
    struck = true;
    return false;
  }, attack + ' through recovery');
  expect(told && struck).toBe(true);
  if (slam) expect(travelled).toBe(true);
}, 30_000);
