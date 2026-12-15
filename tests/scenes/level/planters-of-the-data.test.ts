// THE ELITES WHOSE OWN CARD PLANTS A PART ARE ASKED OF THE DATA, NOT TYPED IN THE SCENE (the keeper's row
// O2257; the lead's word pb29 of Dec 10, 2026, 10:26 AM MT, and the scene's builder's yes of 10:46 AM MT:
// "swaps in his own file, a failing test first, when it is on main").
// The data's half stands on main: `elitePartPlanters()` (src/data/views.ts, held by
// tests/data/elite-planters.test.ts). The scene's rows (src/scenes/level/kinds.ts, landBodies) gave a part to
// a name typed there (PART_PLANTERS). Asked here: the rows follow what the data says, whoever it names.
// The data's word is swapped for the test alone (a named elite of the bestiary the made data does not name,
// found by code); no name and no number of the game is typed.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EnemyForm } from '../../../src/sim/contract/index';

/** What the data is made to say for one test; null leaves the made data's own word. */
const said = vi.hoisted(() => ({ names: null as readonly string[] | null }));

vi.mock('../../../src/data/index', async (original) => {
  const real = await original<typeof import('../../../src/data/index')>();
  return { ...real, elitePartPlanters: (): readonly string[] => said.names ?? real.elitePartPlanters() };
});

const PART: EnemyForm = 'part';
const SHOWN = 'Shown name';

/** The scene's rows, read anew (they are kept after their first reading), with the shown name of each body. */
async function rows(): Promise<{ id: string; shown: string; forms: readonly EnemyForm[]; elite: boolean }[]> {
  vi.resetModules();
  const kinds = await import('../../../src/scenes/level/kinds');
  const data = await import('../../../src/data/index');
  const shown = new Map<string, string>();
  for (const group of Object.values(data.catalogue)) for (const id of group.order) shown.set(id, group.items[id]![SHOWN]?.raw ?? '');
  const named = kinds.ELITE_FORMS[kinds.ELITE_FORMS.length - 1]!;
  return kinds.landBodies().map((body) => ({ id: body.id, shown: shown.get(body.id) ?? '', forms: body.forms, elite: body.forms.includes(named) && !body.forms.includes(kinds.ELITE_FORMS[0]!) }));
}

describe("the scene's rows give a part to the elites the data says plant one (O2257)", () => {
  beforeEach(() => { said.names = null; });

  it('lists with a part every elite the made data names, and the reading is no empty one', async () => {
    const data = await import('../../../src/data/index');
    const names = data.elitePartPlanters();
    expect(names.length).toBeGreaterThan(0);
    const all = await rows();
    for (const name of names) {
      const body = all.find((row) => row.shown === name);
      expect(body, `a body of the bestiary shown as ${name}`).toBeDefined();
      expect(body!.forms, `${body!.id} (${name})`).toContain(PART);
    }
  });

  it('follows the data where it names another elite: that one is listed with a part, and one it names no longer is not', async () => {
    const before = await rows();
    const real = before.filter((row) => row.elite && row.forms.includes(PART));
    const other = before.find((row) => row.elite && !row.forms.includes(PART) && row.shown !== '');
    expect(real.length, 'named elites listed with a part on the made data').toBeGreaterThan(0);
    expect(other, 'a named elite listed with no part on the made data').toBeDefined();
    said.names = [other!.shown];
    const after = await rows();
    expect(after.find((row) => row.id === other!.id)!.forms, `${other!.id} (${other!.shown}), named by the data`).toContain(PART);
    for (const was of real) expect(after.find((row) => row.id === was.id)!.forms, `${was.id} (${was.shown}), no longer named by the data`).not.toContain(PART);
  });
});
