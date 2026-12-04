// THE ROLES' TABLE IS WIRED (the lead's mail of Dec 3, 2026, 1:58 PM MT: "rolesOn in src/sim/boss/roles.ts
// hands each role its land 1 signature alone, though the folder holds the files of lands 1 to 8 ... the
// test's red without it is yours to own"). A land's signature plays only where `rolesOn` hands it to its
// role: `skylord(frame, [...])`, `warlord(frame, [...])`, `runner(frame, [...])` (role.ts, seamsOf picks the
// one of the fight's land among those handed in).
//
// What is asked, a file of a signature a test (`<role>-la<land>.ts` of src/sim/boss, read off the folder):
// in a fight of that land and role, on the roles `rolesOn` builds, the role reads the seams of the
// signature that file makes, and of no other file's. The test sets its own conditions: each file's exports
// are watched (a signature made is noted, and each read of its `seams`), the fixture's fight is the data's
// first of that role in that land, and the role's own `begin` and a second of ticks are played.
//
// No number of the game is typed here.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { ticksOf } from '../../../src/sim/contract/index';
import type { RoleName } from '../../../src/sim/boss/role';
import { rolesOn } from '../../../src/sim/boss/roles';
import { roleFixture, ticks } from './role-helpers';

type Load = () => Promise<Record<string, unknown>>;

const watch = vi.hoisted(() => {
  /** Every signature an export of a watched file made: the file, the export, its land and role. */
  const made: { file: string; name: string; land: number; role: string }[] = [];
  /** Every read of a made signature's seams, by its file. */
  const read: string[] = [];
  async function file(name: string, load: () => Promise<Record<string, unknown>>): Promise<Record<string, unknown>> {
    const mod = await load();
    const out: Record<string, unknown> = { ...mod };
    for (const [key, value] of Object.entries(mod)) {
      if (typeof value !== 'function') continue;
      const real = value as (...given: unknown[]) => unknown;
      out[key] = (...given: unknown[]) => {
        const got = real(...given) as { land?: unknown; role?: unknown; seams?: unknown } | null | undefined;
        if (got === null || typeof got !== 'object' || typeof got.land !== 'number' || typeof got.role !== 'string' || typeof got.seams !== 'object') return got;
        made.push({ file: name, name: key, land: got.land, role: got.role });
        const seams = got.seams;
        Object.defineProperty(got, 'seams', { get() { read.push(name); return seams; } });
        return got;
      };
    }
    return out;
  }
  return { made, read, file };
});

vi.mock('../../../src/sim/boss/skylord-la1', (load) => watch.file('skylord-la1.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la2', (load) => watch.file('skylord-la2.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la3', (load) => watch.file('skylord-la3.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la4', (load) => watch.file('skylord-la4.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la5', (load) => watch.file('skylord-la5.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la6', (load) => watch.file('skylord-la6.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la7', (load) => watch.file('skylord-la7.ts', load as Load));
vi.mock('../../../src/sim/boss/skylord-la8', (load) => watch.file('skylord-la8.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la1', (load) => watch.file('warlord-la1.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la2', (load) => watch.file('warlord-la2.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la3', (load) => watch.file('warlord-la3.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la4', (load) => watch.file('warlord-la4.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la5', (load) => watch.file('warlord-la5.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la6', (load) => watch.file('warlord-la6.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la7', (load) => watch.file('warlord-la7.ts', load as Load));
vi.mock('../../../src/sim/boss/warlord-la8', (load) => watch.file('warlord-la8.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la1', (load) => watch.file('runner-la1.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la2', (load) => watch.file('runner-la2.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la3', (load) => watch.file('runner-la3.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la4', (load) => watch.file('runner-la4.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la5', (load) => watch.file('runner-la5.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la6', (load) => watch.file('runner-la6.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la7', (load) => watch.file('runner-la7.ts', load as Load));
vi.mock('../../../src/sim/boss/runner-la8', (load) => watch.file('runner-la8.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la1', (load) => watch.file('marksman-la1.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la1', (load) => watch.file('bombardier-la1.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la2', (load) => watch.file('marksman-la2.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la3', (load) => watch.file('marksman-la3.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la2', (load) => watch.file('bombardier-la2.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la3', (load) => watch.file('bombardier-la3.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la6', (load) => watch.file('marksman-la6.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la7', (load) => watch.file('marksman-la7.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la8', (load) => watch.file('marksman-la8.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la6', (load) => watch.file('bombardier-la6.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la7', (load) => watch.file('bombardier-la7.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la8', (load) => watch.file('bombardier-la8.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la4', (load) => watch.file('marksman-la4.ts', load as Load));
vi.mock('../../../src/sim/boss/marksman-la5', (load) => watch.file('marksman-la5.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la4', (load) => watch.file('bombardier-la4.ts', load as Load));
vi.mock('../../../src/sim/boss/bombardier-la5', (load) => watch.file('bombardier-la5.ts', load as Load));

/** The files watched above, as the lines above name them: a file of the folder that is not here turns the first test red. */
const WATCHED: string[] = [];
for (const role of ['skylord', 'warlord', 'runner']) for (let land = 1; land <= 8; land += 1) WATCHED.push(`${role}-la${land}.ts`);
// The Marksman's and the Bombardier's, a land as its hand is in (the lead's ruling of Dec 3, 2026, 8:39 PM MT).
WATCHED.push('marksman-la1.ts', 'bombardier-la1.ts');
WATCHED.push('marksman-la2.ts', 'marksman-la3.ts', 'bombardier-la2.ts', 'bombardier-la3.ts');
WATCHED.push('marksman-la6.ts', 'marksman-la8.ts', 'bombardier-la7.ts', 'bombardier-la8.ts');
WATCHED.push('marksman-la7.ts');
WATCHED.push('marksman-la4.ts', 'marksman-la5.ts', 'bombardier-la4.ts', 'bombardier-la5.ts');
WATCHED.push('bombardier-la6.ts');

/**
 * THE CARDS HELD by the Marksman and the Bombardier, file by file, by the maker rolesOn calls (the lead's
 * limit of Dec 3, 2026, 11:02 PM MT: this table names which cards each role holds).
 */
const MAKER: Record<string, string> = {
  'marksman-la1.ts': 'crankWind',
  'marksman-la2.ts': 'thornStakes',
  'marksman-la3.ts': 'acidBackwash',
  'marksman-la4.ts': 'sunMirrorFlank',
  'marksman-la5.ts': 'wallShatterRicochet',
  'marksman-la6.ts': 'slagFusedGroove',
  'marksman-la7.ts': 'followHerThrough',
  'marksman-la8.ts': 'fixedAngles',
  'bombardier-la1.ts': 'holdStill',
  'bombardier-la2.ts': 'backdraftBloom',
  'bombardier-la3.ts': 'falseMoorings',
  'bombardier-la4.ts': 'chainBlast',
  'bombardier-la5.ts': 'iceSpikeBoxIn',
  'bombardier-la6.ts': 'crossfire',
  'bombardier-la7.ts': 'trampleTheBuds',
  'bombardier-la8.ts': 'snagTheChain',
};

const FOLDER = path.resolve(__dirname, '../../../src/sim/boss');
const ROLE_OF: Record<string, RoleName> = { skylord: 'Skylord', warlord: 'Warlord', runner: 'Runner', marksman: 'Marksman', bombardier: 'Bombardier' };
/** The signature files of the roles of this table, off the folder: `<role>-la<land>.ts`. */
const FILES = fs.readdirSync(FOLDER)
  .map((n) => /^(skylord|warlord|runner|marksman|bombardier)-la(\d+)\.ts$/.exec(n))
  .filter((m): m is RegExpExecArray => m !== null)
  .map((m) => ({ file: m[0], role: m[1]!, land: Number(m[2]) }));

describe('the roles\' table: every land\'s signature of the folder is handed to its role by rolesOn', () => {
  it('watches every signature file of the folder (a new file needs its line of vi.mock above)', () => {
    expect(FILES.map((f) => f.file).sort()).toEqual([...WATCHED].sort());
  });

  it('names the maker of every card the Marksman and the Bombardier hold, and of no file that is not theirs', () => {
    expect(Object.keys(MAKER).sort()).toEqual(FILES.filter((f) => f.role === 'marksman' || f.role === 'bombardier').map((f) => f.file).sort());
  });

  for (const { file, role, land } of FILES) {
    it(`${file}: in a fight of land ${land}, the ${ROLE_OF[role]} of rolesOn reads the seams of the signature this file makes, and of no other file's`, () => {
      const name = ROLE_OF[role]!;
      watch.made.length = 0;
      watch.read.length = 0;
      const f = roleFixture((frame) => rolesOn(frame)[name]!, name, false, land);
      // Its own condition: the fixture's fight is of this land, and the watch works (land 1's are made).
      expect(f.state.meta.level.land).toBe(land);
      expect(watch.made.length).toBeGreaterThan(0);
      ticks(f, ticksOf(1));
      // rolesOn made this file's signature, for this land and this role ...
      const mine = watch.made.filter((m) => m.file === file);
      expect(mine.map((m) => `${m.role} of land ${m.land}`), `the signatures of ${file} that rolesOn made`).toEqual([`${name} of land ${land}`]);
      // ... by the maker this table names for the card, where it names one ...
      if (MAKER[file] !== undefined) expect(mine.map((m) => m.name)).toEqual([MAKER[file]]);
      // ... and the role read its seams in the fight, and those of no other file.
      expect([...new Set(watch.read)], `the files whose signature's seams the ${name} read in land ${land}`).toEqual([file]);
    });
  }
});
