// THE PLAIN-KIT COUNT (row O747; the manager's BUILD-32, point 2 (g); the lead's order of Dec 4, 2026, 8:31 PM
// MT: "the count on the cut: the fights that still play a role's plain kit and no signature, by name, for the
// gate of Phase 2"). Until now the count was made by a one-off file that was in no tree; this is the kept one.
//
// WHAT IS COUNTED. Every fight of the data's levels is one of three things: the lord's (the lords' folder's);
// a giant's (game-plan/ENEMIES-bosses.md l.612, lead ruling LR74: "a giant has no signature"); or a role's
// (the Breaker, the Skylord, the Warlord, the Runner, the Marksman, the Bombardier). A role's fight plays
// its land card's signature where roles.ts hands that role a signature of the fight's land (role.ts, seamsOf;
// breaker.ts, breakerSign) and plays THE PLAIN KIT where it hands none.
//
// HOW. Two readings, the second so that the first is not a count of names alone:
// 1. THE TABLE: what roles.ts hands, read from the calls themselves (the five makers of the roles and
//    breakerSigns are wrapped and keep what they are called with), against every fight of the data.
// 2. THE PLAY: for each role in each land, the data's first fight of it, played on the real loop with every
//    real module from one tick before its mark, through the warning and PLAY_S seconds of the fight, by the
//    bed's rider who keeps away. Each seam of each handed signature is wrapped and counts its calls: the
//    fight calls a seam of its own land's signature, and none of another land's.
//
// The lines are printed (PLAIN KIT ...). Held, with no count typed: the kinds add up to the data's fights;
// no fight of a role plays the plain kit; every handed signature has a seam; every played fight calls its
// own signature and no other. A land whose signature is taken out of roles.ts turns this red by its name.
//
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { buildData, buildModules, createSim, firstRideStart } from '../../../src/sim/index';
import type { LevelId } from '../../../src/sim/index';
import { levels } from '../../../src/data/index';
import { FRAME } from '../../../src/sim/boss/index';
import { breakerSigns, rolesOn } from '../../../src/sim/boss/roles';
import { AwayRider } from '../integration/bed';

/**
 * The test's own choices, no numbers of the game: the seconds of a fight that are played, and the time
 * limit in milliseconds (the lead's rule of Dec 4, 2026, 1:22 AM MT: a named number of the test's own; the
 * real loop).
 */
const PLAY_S = 20;
const PLAY_MS = 600_000;

type Sign = { role: string; land: number; name: string; key: string; seams: Record<string, unknown> };

const kept = vi.hoisted(() => {
  /** Every signature handed, by its role and land, with the calls of each of its seams. */
  const handed = new Map<string, { role: string; land: number; name: string; seams: string[]; calls: Record<string, number> }>();
  const wrap = <S extends { role: string; land: number; name: string; seams: object }>(sign: S): S => {
    // One row a role a land, however often the table is made: the frame makes its own at its import, and a
    // call counted on any making is a call of that signature.
    const key = `${sign.role}|${sign.land}`;
    const row = handed.get(key) ?? { role: sign.role, land: sign.land, name: sign.name, seams: [] as string[], calls: {} as Record<string, number> };
    row.seams = [];
    handed.set(key, row);
    const seams: Record<string, unknown> = {};
    for (const [name, seam] of Object.entries(sign.seams as Record<string, unknown>)) {
      if (typeof seam !== 'function') {
        seams[name] = seam;
        continue;
      }
      row.seams.push(name);
      seams[name] = (...given: unknown[]): unknown => {
        row.calls[name] = (row.calls[name] ?? 0) + 1;
        return (seam as (...args: unknown[]) => unknown).apply(sign.seams, given);
      };
    }
    return { ...sign, seams };
  };
  /** A role's maker that hands the role its signatures wrapped. */
  const keeping = <M extends Record<string, unknown>>(original: M, maker: string): M => {
    const make = original[maker] as (frame: unknown, signs: readonly { role: string; land: number; name: string; seams: object }[]) => unknown;
    return { ...original, [maker]: (frame: unknown, signs: readonly { role: string; land: number; name: string; seams: object }[] = []) => make(frame, signs.map(wrap)) };
  };
  return { handed, wrap, keeping };
});

vi.mock('../../../src/sim/boss/skylord', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'skylord'));
vi.mock('../../../src/sim/boss/warlord', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'warlord'));
vi.mock('../../../src/sim/boss/runner', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'runner'));
vi.mock('../../../src/sim/boss/marksman', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'marksman'));
vi.mock('../../../src/sim/boss/bombardier', async (original) => kept.keeping(await original<Record<string, unknown>>(), 'bombardier'));
vi.mock('../../../src/sim/boss/roles', async (original) => {
  const mod = await original<{ breakerSigns: () => Sign[] }>();
  return { ...mod, breakerSigns: () => mod.breakerSigns().map(kept.wrap) };
});

const data = buildData();

/** Every fight of the data: its level, its place in it, and what the row says of it. */
interface Row { id: LevelId; land: number; landName: string; fight: number; kind: 'lord' | 'giant' | 'role'; role: string; name: string; stronger: boolean }
const ROWS: Row[] = [];
for (const land of levels) {
  for (const lv of land.levels) {
    lv.fights.forEach((f, fight) => {
      const kind = f.lord === true ? 'lord' : f.giantOf !== undefined ? 'giant' : 'role';
      ROWS.push({
        id: `LA${land.number}.${lv.level}` as LevelId, land: land.number, landName: land.name, fight, kind,
        role: kind === 'role' ? f.role ?? '' : kind, name: f.cardName ?? (kind === 'lord' ? land.lord?.name ?? 'the lord' : f.who), stronger: f.strongerForm,
      });
    });
  }
}
const ROLE_ROWS = ROWS.filter((r) => r.kind === 'role');
const ROLES_OF_DATA = [...new Set(ROLE_ROWS.map((r) => r.role))].sort();

/** The signature the table hands a role in a land; undefined where it hands none. */
const signOf = (role: string, land: number) => kept.handed.get(`${role}|${land}`);
const calls = (role: string, land: number): number => Object.values(signOf(role, land)?.calls ?? {}).reduce((sum, n) => sum + n, 0);

/** The table as roles.ts hands it, made once on the frame's own hand (the frame made its own at its import). */
function table(): void {
  rolesOn(FRAME);
  breakerSigns();
}

/** One fight on the real loop, from one tick before its mark, through the warning and PLAY_S seconds of the fight. True when the fight was reached. */
function play(row: Row): boolean {
  const level = data.level(row.id);
  const sim = createSim({ ...firstRideStart(data), level: row.id, firstRun: false }, 1, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = level.fights.map((_, i) => i).filter((i) => i < row.fight);
  state.clock.wave = sim.ctx.ticks(level.fights[row.fight]!.atS) - 1;
  const rider = new AwayRider(1, 'far');
  const cap = 4 * sim.ctx.ticks(data.number('boss_warning_s')) + sim.ctx.ticks(PLAY_S);
  let fought = 0;
  for (let i = 0; i < cap && fought < sim.ctx.ticks(PLAY_S); i += 1) {
    state.rider.hp = state.rider.maxHp;
    sim.step(rider.inputs(state));
    if (state.boss !== null && state.boss.fight === row.fight && state.boss.stage === 'fight') fought += 1;
    else if (fought > 0) break;
  }
  return fought > 0;
}

describe('the plain-kit count (O747; BUILD-32, 2 (g)): the fights that play a role\'s plain kit and no signature, by name', () => {
  it('the table: every fight of a role in the data has a signature of its land handed to its role, and every handed signature has a seam', () => {
    table();
    const count = (of: (r: Row) => boolean): number => ROWS.filter(of).length;
    const lords = count((r) => r.kind === 'lord');
    const giants = count((r) => r.kind === 'giant');
    expect(lords + giants + ROLE_ROWS.length).toBe(ROWS.length);
    expect(ROLE_ROWS.length).toBeGreaterThan(0);
    for (const r of ROLE_ROWS) expect(r.role, `${r.id}, fight ${r.fight}`).not.toBe('');
    const plain = ROLE_ROWS.filter((r) => signOf(r.role, r.land) === undefined);
    const seamless = [...kept.handed.values()].filter((s) => s.seams.length === 0).map((s) => `${s.role} of land ${s.land}, ${s.name}`);
    console.log(
      `PLAIN KIT, THE TABLE: ${ROWS.length} fights in the data = ${lords} of a lord, ${giants} of a giant (no signature, LR74), ${ROLE_ROWS.length} of a role`
      + ` (${ROLES_OF_DATA.map((role) => `${role} ${ROLE_ROWS.filter((r) => r.role === role).length}`).join(', ')})`
      + `; with a signature of its land handed: ${ROLE_ROWS.length - plain.length}; THE PLAIN KIT AND NO SIGNATURE: ${plain.length}`
      + (plain.length === 0 ? '' : `: ${plain.map((r) => `${r.id} ${r.name} (${r.role})`).join('; ')}`)
      + `; signatures handed: ${kept.handed.size}, with no seam: ${seamless.length}`,
    );
    // By name: each boss of a role, its land, its fights, and the signature it plays.
    const names = [...new Set(ROLE_ROWS.map((r) => `${r.land}|${r.role}|${r.name}`))];
    for (const key of names) {
      const [land, role, name] = key.split('|') as [string, string, string];
      const sign = signOf(role, Number(land));
      const fights = ROLE_ROWS.filter((r) => `${r.land}|${r.role}|${r.name}` === key);
      console.log(`PLAIN KIT BY NAME: LA${land} ${name} (${role}), ${fights.length} fights (${fights.filter((r) => r.stronger).length} of the stronger form): ${sign === undefined ? 'THE PLAIN KIT, no signature handed' : `"${sign.name}", ${sign.seams.length} seams (${sign.seams.join(', ')})`}`);
    }
    expect(plain.map((r) => `${r.id} ${r.name} (${r.role})`)).toEqual([]);
    expect(seamless).toEqual([]);
    // No signature is handed for a land or a role the data has no fight of.
    expect([...kept.handed.values()].filter((s) => !ROLE_ROWS.some((r) => r.role === s.role && r.land === s.land)).map((s) => `${s.role} of land ${s.land}`)).toEqual([]);
  });

  it(`the play: the data's first fight of each role in each land, ${PLAY_S} s of it on the real loop, calls a seam of its own land's signature and none of another land's`, () => {
    table();
    const silent: string[] = [];
    const strangers: string[] = [];
    const unreached: string[] = [];
    let played = 0;
    for (const land of levels) {
      for (const role of ROLES_OF_DATA) {
        const row = ROLE_ROWS.find((r) => r.land === land.number && r.role === role);
        if (row === undefined) continue;
        for (const sign of kept.handed.values()) sign.calls = {};
        const where = `${row.id} ${row.name} (${role})`;
        if (!play(row)) {
          unreached.push(where);
          continue;
        }
        played += 1;
        const own = signOf(role, land.number);
        const mine = calls(role, land.number);
        if (mine === 0) silent.push(where);
        for (const other of kept.handed.values()) {
          if (other === own) continue;
          const n = calls(other.role, other.land);
          if (n > 0) strangers.push(`${where}: ${n} calls of ${other.role} of land ${other.land}, ${other.name}`);
        }
        console.log(
          `PLAIN KIT THE PLAY: ${where}: ${own === undefined ? 'THE PLAIN KIT' : `"${own.name}": ${mine} calls of ${Object.keys(own.calls).length} of its ${own.seams.length} seams`
            + ` (${Object.entries(own.calls).map(([name, n]) => `${name} ${n}`).join(', ')})`}`,
        );
      }
    }
    console.log(`PLAIN KIT THE PLAY: ${played} fights played (one a role a land); with no call of its own signature: ${silent.length}; calling another's: ${strangers.length}; not reached: ${unreached.length}`);
    expect(played).toBeGreaterThan(0);
    expect(unreached).toEqual([]);
    expect(silent).toEqual([]);
    expect(strangers).toEqual([]);
  }, PLAY_MS);
});
