// THE TABLE OF ROLES (the lead's order of Dec 3, 2026, 1:58 PM MT): a signature is a file of its own beside
// its role, `<role>-la<land>.ts` (role.ts, Signature), and a ride plays it only where roles.ts hands it to
// its role (rolesOn for the Skylord, the Warlord, the Runner, the Marksman and the Bombardier; breakerSigns
// for the Breaker, which the
// frame plays itself). This test READS THE FOLDER: every signature file there is handed to its role, under
// the land of its file's name and the key that file exports, or it stands on the short list of the not
// handed below, by owner. A file handed to no role and not on that list is red; so is a file on the list
// that is handed, and a name on the list that is no file.
//
// What is handed is read from the calls themselves: the five makers of the roles are wrapped here and keep
// the list each was called with.
//
// No number of the game is typed here.
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { FRAME } from '../../../src/sim/boss/index';
import type { RoleName, Signature } from '../../../src/sim/boss/role';
import { breakerSigns, rolesOn } from '../../../src/sim/boss/roles';

type Handed = { role: RoleName; land: number; key: string; name: string };

const given = vi.hoisted(() => ({ lists: {} as Record<string, { role: string; land: number; key: string; name: string }[][]> }));

/** A role's maker that keeps the signatures it is called with and then makes the role as it would. */
function keeping<M extends Record<string, unknown>>(original: M, maker: string): M {
  const make = original[maker] as (frame: unknown, signs: readonly Signature<unknown>[]) => unknown;
  return {
    ...original,
    // A maker called with no list is handed none (roles.ts before a role's first hand).
    [maker]: (frame: unknown, signs: readonly Signature<unknown>[] = []) => {
      (given.lists[maker] ??= []).push(signs.map((s) => ({ role: s.role, land: s.land, key: s.key, name: s.name })));
      return make(frame, signs);
    },
  };
}

vi.mock('../../../src/sim/boss/skylord', async (original) => keeping(await original<Record<string, unknown>>(), 'skylord'));
vi.mock('../../../src/sim/boss/warlord', async (original) => keeping(await original<Record<string, unknown>>(), 'warlord'));
vi.mock('../../../src/sim/boss/runner', async (original) => keeping(await original<Record<string, unknown>>(), 'runner'));
vi.mock('../../../src/sim/boss/marksman', async (original) => keeping(await original<Record<string, unknown>>(), 'marksman'));
vi.mock('../../../src/sim/boss/bombardier', async (original) => keeping(await original<Record<string, unknown>>(), 'bombardier'));

/** The roles that carry signatures, by the word a signature file's name opens with. */
const ROLE_OF: Record<string, RoleName> = { skylord: 'Skylord', warlord: 'Warlord', runner: 'Runner', breaker: 'Breaker', marksman: 'Marksman', bombardier: 'Bombardier' };

/**
 * THE NOT HANDED, by owner: a signature file that is in the folder and is handed to no role yet, with who
 * owes it and why. Empty since the table rode as one set with the roles' cure of their M9 (Dec 3, 2026): all
 * thirty-two files are handed. A file built ahead of its hand-in is named here by its owner, never left out.
 */
const NOT_BUILT: Record<string, string> = {};

/**
 * THE CARDS HELD by the Marksman and the Bombardier, file by file, by the name on the land card (the
 * lead's limit of Dec 3, 2026, 11:02 PM MT: the hook hands what is proven, card by card, and this table
 * names which cards each role holds). A card is put here with its hand in roles.ts, when its own test is
 * green on the hook's tree; one that waits is in NOT_BUILT with its owner.
 */
const HELD: Record<string, string> = {
  'marksman-la1.ts': 'Crank Wind',
  'marksman-la2.ts': 'Thorn Stakes',
  'marksman-la3.ts': 'Acid Backwash',
  'marksman-la4.ts': 'Sun-Mirror Flank',
  'marksman-la5.ts': 'Wall-Shatter Ricochet',
  'marksman-la6.ts': 'Slag-Fused Groove',
  'marksman-la7.ts': 'Follow Her Through',
  'marksman-la8.ts': 'Fixed Angles',
  'bombardier-la1.ts': 'Hold Still',
  'bombardier-la2.ts': 'Backdraft Bloom',
  'bombardier-la3.ts': 'False Moorings',
  'bombardier-la4.ts': 'Chain Blast',
  'bombardier-la5.ts': 'Ice-Spike Box-In',
  'bombardier-la6.ts': 'Crossfire',
  'bombardier-la7.ts': 'Trample the Buds',
  'bombardier-la8.ts': 'Snag the Chain',
};

const folder = join(__dirname, '../../../src/sim/boss');
const SIGN_FILE = /^([a-z]+)-la([0-9]+)\.ts$/;
/** The signature files of the folder: its role's word, its land and the file's name. */
const files = readdirSync(folder)
  .map((file) => ({ file, at: SIGN_FILE.exec(file) }))
  .filter((f): f is { file: string; at: RegExpExecArray } => f.at !== null)
  .map((f) => ({ file: f.file, word: f.at[1]!, land: Number(f.at[2]) }));

/** What the table hands a role, read from one making of the roles on the frame's own hand. */
function handedTo(role: RoleName): Handed[] {
  if (role === 'Breaker') return breakerSigns().map((s) => ({ role: s.role, land: s.land, key: s.key, name: s.name }));
  for (const maker of Object.keys(given.lists)) given.lists[maker] = [];
  rolesOn(FRAME);
  const maker = Object.keys(ROLE_OF).find((word) => ROLE_OF[word] === role)!;
  const calls = given.lists[maker] ?? [];
  expect(calls, `rolesOn makes the ${role} once`).toHaveLength([role].length);
  return calls[0] as Handed[];
}

/** The keys a signature file exports (its `..._KEY` words): the key of the signature it gives is one of them. */
async function keysOf(file: string): Promise<string[]> {
  const mod = await import(join(folder, file)) as Record<string, unknown>;
  return Object.keys(mod).filter((name) => name.endsWith('_KEY')).map((name) => mod[name] as string);
}

describe('the table of roles hands every signature file of the folder to its role (roles.ts)', () => {
  it('the folder holds signature files, each of a role that carries signatures, and every such role has some', () => {
    expect(files.length).toBeGreaterThan(Object.keys(ROLE_OF).length);
    expect(files.filter((f) => ROLE_OF[f.word] === undefined).map((f) => f.file)).toEqual([]);
    for (const word of Object.keys(ROLE_OF)) expect(files.some((f) => f.word === word), word).toBe(true);
  });

  it('a signature file handed to no role is on the list of the not built; one on the list is handed to none and is a file', () => {
    const unhanded: string[] = [];
    const listedButHanded: string[] = [];
    for (const f of files) {
      const handed = handedTo(ROLE_OF[f.word]!).some((s) => s.land === f.land);
      if (!handed && NOT_BUILT[f.file] === undefined) unhanded.push(f.file);
      if (handed && NOT_BUILT[f.file] !== undefined) listedButHanded.push(f.file);
    }
    expect(unhanded).toEqual([]);
    expect(listedButHanded).toEqual([]);
    expect(Object.keys(NOT_BUILT).filter((name) => !files.some((f) => f.file === name))).toEqual([]);
    for (const owner of Object.values(NOT_BUILT)) expect(owner.length).toBeGreaterThan(''.length);
  });

  for (const f of files) {
    if (NOT_BUILT[f.file] !== undefined) continue;
    it(`${f.file}: its role is handed one signature of land ${f.land}, of that role, under the key the file exports`, async () => {
      const role = ROLE_OF[f.word]!;
      const ofLand = handedTo(role).filter((s) => s.land === f.land);
      expect(ofLand).toHaveLength([f.file].length);
      expect(ofLand[0]!.role).toBe(role);
      expect(ofLand[0]!.name.length).toBeGreaterThan(''.length);
      expect(await keysOf(f.file)).toContain(ofLand[0]!.key);
    });
  }

  it('the Marksman and the Bombardier hold the cards named here, each by its name on the land card, and no other', () => {
    const held: Record<string, string> = {};
    for (const word of ['marksman', 'bombardier']) for (const sign of handedTo(ROLE_OF[word]!)) held[`${word}-la${sign.land}.ts`] = sign.name;
    expect(held).toEqual(HELD);
    for (const file of Object.keys(HELD)) expect(NOT_BUILT[file], file).toBeUndefined();
  });

  it('a role is handed nothing that is no file of the folder: every signature in the table has its file', () => {
    for (const word of Object.keys(ROLE_OF)) {
      const lands = handedTo(ROLE_OF[word]!).map((s) => s.land).sort((a, b) => a - b);
      expect(lands, word).toEqual(files.filter((f) => f.word === word && NOT_BUILT[f.file] === undefined).map((f) => f.land).sort((a, b) => a - b));
    }
  });
});
