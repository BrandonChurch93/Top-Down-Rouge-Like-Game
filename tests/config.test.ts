// The config's failure cases (kit/05-ARCHITECTURE.md, The config and Tests).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { assertConfig, runtimeView, validateConfig } from '../src/core/config.mjs';

const ROOT = join(import.meta.dirname, '..');
const real = () => JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8'));

type Approved = { manifestFound: boolean; sparse: boolean; total: number; checked: number; mismatched: string[]; missing: string[]; notInManifest: string[] };
const allChecked: Approved = { manifestFound: true, sparse: false, total: 3, checked: 3, mismatched: [], missing: [], notInManifest: [] };

function env(over: Record<string, unknown> = {}) {
  return {
    packageName: 'dusk-knight' as string | null,
    pathState: (_p: string) => ({ state: 'present' as const }),
    approved: allChecked,
    sha256: (_f: string) => null as string | null,
    data: { exists: true, commit: real().plan.commit as string | null },
    planSettingNames: ['cap_phone', 'sim_step_hz'],
    ...over,
  };
}
const errorsOf = (cfg: unknown, e = env()) => validateConfig(cfg, e as never).errors;

describe('the config validator', () => {
  it('passes the real config when every check can run, and leaves nothing unchecked', () => {
    const r = validateConfig(real(), env() as never);
    expect(r.errors).toEqual([]);
    expect(r.notChecked).toEqual([]);
  });
  it('fails on a missing key and names it', () => {
    const cfg = real();
    delete cfg.seed;
    delete cfg.repo.maxFileMb;
    expect(errorsOf(cfg)).toEqual(['missing key: seed', 'missing key: repo.maxFileMb']);
    expect(() => assertConfig(cfg, env() as never)).toThrow(/not valid \(2 faults\)[\s\S]*missing key: seed/);
  });
  it('fails on a unit view that names a window that does not exist', () => {
    const cfg = real();
    cfg.units.sample.views.still1.window = 'watch';
    expect(errorsOf(cfg).join('\n')).toMatch(/units\.sample\.views\.still1\.window names "watch", which is not a window/);
  });
  it('fails on a unit view that names a replay or a level that does not exist', () => {
    const cfg = real();
    cfg.units.sample.views.clip.replay = 'bots/replays/none.json';
    const e = env({ pathState: (p: string) => ({ state: p.startsWith('bots/') ? 'yet-to-make' : 'present' }) });
    expect(errorsOf(cfg, e).join('\n')).toMatch(/views\.clip\.replay names "bots\/replays\/none\.json", which does not exist/);
  });
  it('fails on a format that is not a window, and on a mode list that is not the four', () => {
    const cfg = real();
    cfg.formats.game.push('cinema');
    cfg.modes.push('debug');
    const e = errorsOf(cfg).join('\n');
    expect(e).toMatch(/formats\.game names "cinema"/);
    expect(e).toMatch(/modes must be exactly live, autopilot, capture, probe/);
  });
  it('fails on a missing approved picture where the clone is whole', () => {
    const e = env({ approved: { ...allChecked, checked: 2, missing: ['a.png'] } });
    expect(errorsOf(real(), e)).toEqual(['missing approved picture: a.png']);
  });
  it('fails on a hash that differs from the manifest, sparse or not', () => {
    for (const sparse of [true, false]) {
      const e = env({ approved: { ...allChecked, sparse, mismatched: ['b.png'] } });
      expect(errorsOf(real(), e).join('\n')).toMatch(/approved picture differs from references\/approved\/MANIFEST\.sha256: b\.png/);
    }
  });
  it('does not pass silently in a sparse clone: the hash check is said to be NOT CHECKED', () => {
    const e = env({ approved: { ...allChecked, sparse: true, checked: 0, missing: ['a.png', 'b.png', 'c.png'] } });
    const r = validateConfig(real(), e as never);
    expect(r.errors).toEqual([]);
    expect(r.notChecked.join('\n')).toMatch(/the approved pictures: NOT CHECKED\. This is a sparse clone and 3 of the 3 files/);
    expect(r.notes.join('\n')).not.toMatch(/hashes equal/);
  });
  it('fails when the manifest itself is gone', () => {
    const e = env({ approved: { ...allChecked, manifestFound: false } });
    expect(errorsOf(real(), e).join('\n')).toMatch(/MANIFEST\.sha256 is missing/);
  });
  it('fails on a plan.commit that is not the commit src/data/ was made from, and says so when it cannot tell', () => {
    expect(errorsOf(real(), env({ data: { exists: true, commit: 'deadbeef' } })).join('\n')).toMatch(/plan\.commit is .* was made from deadbeef/);
    const r = validateConfig(real(), env({ data: { exists: false, commit: null } }) as never);
    expect(r.errors).toEqual([]);
    expect(r.notChecked.join('\n')).toMatch(/plan\.commit against src\/data\/: NOT CHECKED/);
  });
  it('fails on a path of paths or plan that is missing, but for one the build has yet to make', () => {
    const e = env({ pathState: (p: string) => (p === 'AGENTS.md' ? { state: 'missing', why: 'gone' } : p === 'bots/' ? { state: 'yet-to-make' } : { state: 'present' }) });
    const r = validateConfig(real(), e as never);
    expect(r.errors).toEqual(['paths.rules: "AGENTS.md" is missing (gone)']);
    expect(r.notes.join('\n')).toMatch(/yet to make \(1\): bots\//);
  });
  it('fails on build.packs on in a showcase build', () => {
    const cfg = real();
    cfg.build.packs = true;
    expect(errorsOf(cfg).join('\n')).toMatch(/build\.packs is on/);
  });
  it('fails on a number of the game found in the config', () => {
    const cfg = real();
    cfg.working.cap_phone = 150;
    expect(errorsOf(cfg).join('\n')).toMatch(/working\.cap_phone: "cap_phone" is a setting of the plan/);
  });
  it('fails when a name is not the project name', () => {
    const cfg = real();
    cfg.pageTitle = 'Top Down Rogue Like Game';
    expect(errorsOf(cfg).join('\n')).toMatch(/pageTitle .* is not the project name "Dusk Knight"/);
    expect(errorsOf(real(), env({ packageName: 'top-down' })).join('\n')).toMatch(/package\.json is named "top-down"/);
  });
  it('fails on a key approved in the build chat whose picture differs from its own sha256', () => {
    const cfg = real();
    cfg.keys.push({ key: 'NEW-1', file: 'references/working/new.png', sha256: 'aa' });
    expect(errorsOf(cfg, env({ sha256: () => 'bb' })).join('\n')).toMatch(/keys "NEW-1": .* differs from the sha256 of its entry/);
    expect(errorsOf(cfg, env({ sha256: () => 'aa' }))).toEqual([]);
  });
  it('gives the page the seed, the windows and the modes, and no more than it needs', () => {
    const cfg = real();
    const view = runtimeView(cfg, validateConfig(cfg, env() as never));
    expect(view.seed).toBe(cfg.seed);
    expect(Object.keys(view.windows)).toEqual(['wide', 'ipad', 'phoneUpright', 'phoneSideways']);
    expect(view).not.toHaveProperty('contacts');
    expect(view).not.toHaveProperty('hosting');
  });
});
