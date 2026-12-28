// A view's level in config/showcase.json is a level of the data by its id, never a path (the lead's order of
// Dec 3, 2026, 2:08 AM MT, CONFIG LEVEL: src/core/config.mjs held it as a path, so the first set judged view
// failed). The ids come from src/data/levels.json through tools/config-env.mjs; none is typed here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { validateConfig } from '../../src/core/config.mjs';
import { makeEnv } from '../../tools/config-env.mjs';
import { levelsOfData } from '../../tools/lib/game-data.mjs';

/**
 * The time limit of every test of this file, in milliseconds, named here and not left on the runner's own
 * (the lead's rule of Dec 4, 1:22 AM MT: at least 60,000 for a test that reads a pack, a carried file or
 * decodes pictures; no test of this file rides the real loop). A test that names a limit of its own keeps it.
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const real = () => JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8'));
/**
 * The limit of the test that makes the tools' whole env (tools/config-env.mjs reads the repo: the approved
 * references by their sums, the data, git), in ms: a loaded machine's, no number of the game. It took 1,760 ms in a
 * whole npm test that ran alone (Dec 3, 2026, on trial/t34's tip), against vitest's own 5,000 ms; tests of
 * tests/tools ran about ten times their time alone in a whole run under load. The limit is a minute: it only keeps
 * a read that hangs from holding the run.
 */
const ENV_LIMIT_MS = 60 * 1000;

function env(over: Record<string, unknown> = {}) {
  return {
    packageName: real().packageName as string | null,
    pathState: (_p: string) => ({ state: 'present' as const }),
    approved: { manifestFound: true, manifestTracked: true, sparse: false, total: 0, checked: 0, mismatched: [], missing: [], notInManifest: [] },
    sha256: (_f: string) => null as string | null,
    data: { exists: true, commit: real().plan.commit as string | null },
    planSettingNames: [] as string[],
    levelIds: null as string[] | null,
    ...over,
  };
}
const errorsOf = (cfg: unknown, e = env()) => validateConfig(cfg, e as never).errors;

describe('the config validator: a view\'s level', () => {
  it('holds a view\'s level against the level ids of the data, never as a path; its replay stays a path', () => {
    const levels = JSON.parse(readFileSync(join(ROOT, real().paths.data, 'levels.json'), 'utf8'));
    const ids: string[] = levelsOfData(levels).levels;
    const [first, last] = [ids[0], ids[ids.length - 1]];
    const none = `${first}.none`;
    expect(ids).not.toContain(none);
    // No path of the repo is the level's id: a reader that took the level for a path would fail the level the data holds.
    const noPath = (p: string) => ({ state: ids.includes(p) || p === none ? ('yet-to-make' as const) : ('present' as const) });
    const cfg = real();
    cfg.units.sample.views.still1.level = first;
    cfg.units.sample.views.still2.level = last;
    const held = validateConfig(cfg, env({ levelIds: ids, pathState: noPath }) as never);
    expect(held.errors).toEqual([]);
    expect(held.notChecked).toEqual([]);
    // A level the data does not hold fails by its name, though a file of that name were there.
    cfg.units.sample.views.still1.level = none;
    const e = errorsOf(cfg, env({ levelIds: ids }));
    expect(e).toHaveLength(1);
    expect(e[0]).toContain(`units.sample.views.still1.level names "${none}", which is no level of ${real().paths.data}`);
    expect(e[0]).toContain(`it holds ${ids.length}, ${first} to ${last}`);
    // A path is no level, and a level is no replay.
    cfg.units.sample.views.still1.level = `${real().paths.data}levels.json`;
    expect(errorsOf(cfg, env({ levelIds: ids })).join('\n')).toContain('which is no level of');
    cfg.units.sample.views.still1.level = first;
    cfg.units.sample.views.clip.replay = first;
    expect(errorsOf(cfg, env({ levelIds: ids, pathState: noPath })).join('\n')).toContain(`views.clip.replay names "${first}", which does not exist`);
    // While the data holds no levels the level is not checked, and says so: never a silent pass.
    cfg.units.sample.views.clip.replay = null;
    const bare = validateConfig(cfg, env({ levelIds: null }) as never);
    expect(bare.errors).toEqual([]);
    expect(bare.notChecked.join('\n')).toContain(`units.sample.views.still1.level "${first}" against the levels of ${real().paths.data}: NOT CHECKED`);
  });
  it('the env the tools make gives the level ids of the data, each a level of src/data', () => {
    const made = makeEnv(real());
    const levels = JSON.parse(readFileSync(join(ROOT, real().paths.data, 'levels.json'), 'utf8'));
    expect(made.levelIds).toEqual(levelsOfData(levels).levels);
    expect(new Set(made.levelIds).size).toBe(made.levelIds?.length);
    const cfg = real();
    cfg.units.sample.views.still1.level = made.levelIds?.[0];
    expect(validateConfig(cfg, made as never).errors.filter((x: string) => x.includes('.level'))).toEqual([]);
  }, ENV_LIMIT_MS);
});
