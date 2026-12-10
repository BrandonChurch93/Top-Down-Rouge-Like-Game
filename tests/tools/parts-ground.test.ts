// The parts register against the painted grounds (npm run parts). THE RULE (the lead's mail of Dec 6, 2026,
// 1:03 AM MT, on the mapper's pick): a land's ground is `built` when the land stands in LANDS of the floors, its
// floor part is in its pack and src/world/floors answers for that land; the walls and the props are parts of
// their own and are counted by their own rows. Read here from the floors' own code and from the committed pack,
// never typed. A state moves by `npm run parts -- --state` alone; this file says the line.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as script from '../../pipeline/parts.mjs';
import { LANDS, paintGround, registerFloors, unregisterFloors } from '../../src/world/floors/index';
import { PACK, PART } from '../../src/world/floors/layout';
import { lookFor, packOf } from '../../src/world/index';

// The script is plain .mjs: its shapes are read here as they come.
const { REGISTER_FILE, PACKS_DIR, SOURCES_DIR, stateCommand } = script as any;

const root = join(import.meta.dirname, '..', '..');
type Part = { id: string; kind: string; state: string; gone?: true };
const register = JSON.parse(readFileSync(join(root, REGISTER_FILE), 'utf8')) as { parts: Part[] };
const grounds = register.parts.filter((p) => !p.gone && p.kind === 'land_ground');

/** The parts a committed pack holds, by its own file; none where the pack is not there. */
function partsOf(pack: string): string[] {
  const file = join(root, PACKS_DIR, pack, 'pack.json');
  return existsSync(file) ? Object.keys(JSON.parse(readFileSync(file, 'utf8')).parts ?? {}) : [];
}

/** What the rule says of one land's ground (the part's id is the land's code), with its reason where it is not painted. */
function ruled(land: string): { painted: boolean; why: string } {
  if (!LANDS.includes(land)) return { painted: false, why: 'the land does not stand in LANDS of src/world/floors/index.ts' };
  // its pack is the land's own (src/world/index.ts, packOf); the floors' part goes to the pack its part.json names
  if (packOf(land) !== PACK) return { painted: false, why: `the floors' part goes to the pack ${PACK}, the land's is ${packOf(land)}` };
  if (!partsOf(PACK).includes(PART)) return { painted: false, why: `the pack ${PACK} holds no part ${PART}` };
  registerFloors();
  try {
    if (lookFor('ground', land, '') !== paintGround) return { painted: false, why: 'the floors\' painter does not answer for the land\'s ground' };
  } finally {
    unregisterFloors();
  }
  return { painted: true, why: '' };
}

describe('the parts register and the painted grounds', () => {
  it('the floors\' part is a folder of the sources and names the pack it goes to', () => {
    expect(grounds.length).toBeGreaterThan(0);
    const part = JSON.parse(readFileSync(join(root, SOURCES_DIR, PART, 'part.json'), 'utf8')) as { part: string; pack: string; frames: unknown[] };
    expect(part.part).toBe(PART);
    expect(part.pack).toBe(PACK);
    expect(part.frames.length).toBeGreaterThan(0);
  });

  it('counts no ground a stand-in that the floors paint from the land\'s pack', () => {
    const owed = grounds.filter((p) => p.state === 'stand-in' && ruled(p.id).painted).map((p) => `land_ground:${p.id}`);
    expect(owed, `painted and counted a stand-in. Run: ${stateCommand(owed)}`).toEqual([]);
  });

  it('counts no ground built that the rule does not hold painted', () => {
    const wrong = grounds.filter((p) => p.state === 'built' && !ruled(p.id).painted).map((p) => `land_ground:${p.id} (${ruled(p.id).why})`);
    expect(wrong, `counted built against the rule. Run: ${stateCommand(wrong.map((w) => w.split(' ')[0]), 'stand-in')}`).toEqual([]);
  });

  it('the rule says no for a land the floors do not name, and no painter is left named after the reading', () => {
    const other = grounds.find((p) => !LANDS.includes(p.id));
    expect(other, 'a land of the register that the floors do not paint yet').toBeDefined();
    expect(ruled(other!.id).painted).toBe(false);
    expect(lookFor('ground', other!.id, '')).toBeNull();
  });
});
