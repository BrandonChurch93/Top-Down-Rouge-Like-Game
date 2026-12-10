// The part ids of the scene's stand-ins (src/scenes/level/parts.ts): every stand-in carries its own key of the
// register, every land's ground carries the land's floor, and every id the draw table names has a part. Where
// the register is in the tree (parts/PARTS.json, made by `npm run parts`; on origin/agent/parts and not on main
// when this was written) every key the wired scene carries is one of its lines.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { levels } from '../../../src/data/index';
import { LAND_FLOORS } from '../../../src/scenes/level/lands';
import { PART_KIND, everyStandIn, groundParts, groundStandIn, landGroundPart, partsOf, standInPart } from '../../../src/scenes/level/parts';
import { STAND_INS } from '../../../src/scenes/level/standins';
import { DRAW_TABLE } from '../../../src/scenes/level/table';

const REGISTER = 'parts/PARTS.json';

/**
 * A test that reads a file of the tree: the machine's time for it (the lead's rule of Dec 4, 2026, 1:22 AM MT: a test's time limit is a named number of its own).
 * No number of the game.
 */
const FILES_TEST_MS = 60_000;

describe('the part ids of the scene', () => {
  it('give every stand-in its own key first, and no two stand-ins the same', () => {
    const ids = everyStandIn();
    expect(ids).toEqual(expect.arrayContaining(STAND_INS.map((s) => s.id)));
    expect(ids).toEqual(expect.arrayContaining(LAND_FLOORS.map((f) => f.standIn)));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) {
      const keys = partsOf(id);
      expect(keys[0]).toBe(`${PART_KIND.standIn}:${id}`);
      expect(keys[0]).toBe(standInPart(id));
      expect(new Set(keys).size).toBe(keys.length);
    }
    expect(() => partsOf('level.nothing')).toThrow('level.nothing');
  });

  it('give every id the draw table names a part', () => {
    const ids = everyStandIn();
    for (const [kind, row] of Object.entries(DRAW_TABLE)) {
      // The swing has no stand-in (swing.test.ts), nor the ring's wall as a kind of its own (arena-wall.test.ts:
      // the stand-in's wall is the row arena's line): every other row names one.
      expect(row.standIns.length > 0, kind).toBe(kind !== 'swing' && kind !== 'arenaWall');
      for (const id of row.standIns) {
        expect(ids, `${kind}: ${id}`).toContain(id);
        expect(partsOf(id).length, id).toBeGreaterThan(0);
      }
    }
  });

  it('carry the land\'s floor on the ground of every land of the data, each on its own stand-in', () => {
    const seen = new Set<string>();
    for (const land of levels) {
      const code = land.code!;
      const standIn = groundStandIn(code);
      expect(seen.has(standIn), code).toBe(false);
      seen.add(standIn);
      expect(groundParts(code)).toEqual([standInPart(standIn), landGroundPart(code)]);
      expect(landGroundPart(code)).toBe(`${PART_KIND.landGround}:${code}`);
    }
    expect(() => groundStandIn('no land')).toThrow('no land');
  });

  // The floors' own stand-in lines join the register when they stand in STAND-INS.md (after the wiring) and
  // `npm run parts` has run again: until then the register is asked for the wired stand-ins and the lands.
  it.skipIf(!existsSync(REGISTER))('finds every key the wired scene carries in the register', () => {
    const register = JSON.parse(readFileSync(REGISTER, 'utf8')) as { parts: { id: string; kind: string }[] };
    const lines = new Set(register.parts.map((p) => `${p.kind}:${p.id}`));
    for (const s of STAND_INS) for (const key of partsOf(s.id)) expect(lines.has(key), key).toBe(true);
    for (const land of levels) expect(lines.has(landGroundPart(land.code!)), land.code).toBe(true);
  }, FILES_TEST_MS);
});
