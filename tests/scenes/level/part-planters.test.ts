// THE NAMED ELITES WHOSE CARD PLANTS A PART ARE ASKED OF THE DATA, NOT TYPED IN THE SCENE (the keeper's row O2257;
// floor reader 8's reading of Dec 11, 2026: "the scene's builder's swap to the data's list, a failing test first").
//
// WHAT STANDS WHERE THIS FILE FAILS. No player sees a difference today: the data's list (src/data/views.ts,
// elitePartPlanters; tests/data/elite-planters.test.ts holds it to the plan) names the one elite the scene types
// (src/scenes/level/kinds.ts, PART_PLANTERS). But a second card that plants a part would be in the data and not
// in the scene, and its part would be asked of no painter.
//
// THE BED. The data's list is stood in for by a list of this file's (the rest of the data is the real one), the
// scene's kinds are loaded anew, and the rows of the lands (landBodies) are read.
// THE MEASURE (the first test, green before the cure): with the data's own list every body it names has a part.
// THE RED (the two after it): with an empty list no body it named keeps the part for that reason; with another
// body's name in the list that body's row gains a part.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const stood = vi.hoisted(() => ({ names: null as readonly string[] | null }));
vi.mock('../../../src/data/index', async (importOriginal) => {
  const real = await importOriginal<typeof import('../../../src/data/index')>();
  return { ...real, elitePartPlanters: (): readonly string[] => stood.names ?? real.elitePartPlanters() };
});

/** The limit of a test of this file, in milliseconds: it loads the scene's kinds anew and rides no loop. */
const LOADS_THE_KINDS_MS = 120_000;
/** The form of a part, as the rules name it (src/sim/contract/types.ts, EnemyForm). */
const PART = 'part';

type Cell = { raw?: string };
/** The shown name of a body by its id, as the catalogue holds it. */
async function shownNames(): Promise<Map<string, string>> {
  const { catalogue } = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
  const out = new Map<string, string>();
  for (const group of Object.values(catalogue as Record<string, { items: Record<string, Record<string, Cell>> }>)) {
    for (const [id, item] of Object.entries(group.items)) {
      const shown = item['Shown name']?.raw;
      if (shown !== undefined && !out.has(id)) out.set(id, shown);
    }
  }
  return out;
}

/** The rows of the lands with the data's list stood in for by `names` (null: the data's own). */
async function rows(names: readonly string[] | null): Promise<readonly { id: string; land: string; forms: readonly string[] }[]> {
  stood.names = names;
  vi.resetModules();
  const kinds = await import('../../../src/scenes/level/kinds');
  return kinds.landBodies();
}

beforeEach(() => { stood.names = null; });

describe('the named elites whose card plants a part (row O2257)', () => {
  it('THE MEASURE: with the data\'s own list, every body it names is listed with a part', async () => {
    const { elitePartPlanters } = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    const planters = elitePartPlanters();
    expect(planters.length).toBeGreaterThan(0);
    const shown = await shownNames();
    const listed = await rows(null);
    for (const name of planters) {
      const of = listed.filter((row) => shown.get(row.id) === name);
      expect(of.length, name).toBeGreaterThan(0);
      for (const row of of) expect(row.forms, `${name} in ${row.land}`).toContain(PART);
    }
  }, LOADS_THE_KINDS_MS);

  it('with an empty list in the data, a body the data named keeps no part for it: the scene types no name', async () => {
    const { elitePartPlanters } = await vi.importActual<typeof import('../../../src/data/index')>('../../../src/data/index');
    const shown = await shownNames();
    const listed = await rows([]);
    for (const name of elitePartPlanters()) {
      for (const row of listed.filter((r) => shown.get(r.id) === name)) expect(row.forms, `${name} in ${row.land}`).not.toContain(PART);
    }
  }, LOADS_THE_KINDS_MS);

  it('with another body\'s name in the data\'s list, that body is listed with a part', async () => {
    const shown = await shownNames();
    const bare = await rows([]);
    // A body no maker bears a part for and the data does not name: the first such row.
    const other = bare.find((row) => !row.forms.includes(PART) && shown.has(row.id));
    expect(other, 'a body with no part').toBeDefined();
    const name = shown.get(other!.id)!;
    const listed = await rows([name]);
    const of = listed.filter((row) => shown.get(row.id) === name);
    expect(of.length, name).toBeGreaterThan(0);
    for (const row of of) expect(row.forms, `${name} in ${row.land}`).toContain(PART);
  }, LOADS_THE_KINDS_MS);
});
