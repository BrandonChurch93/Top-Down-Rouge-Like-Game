// What a ride holds beside its land in its heavy moments (RULED, the lead's mail of Dec 4, 2026, 8:33 PM MT:
// "the played check rides the heavy moments (a level up, a chest, Pause and Settings, Defeat) in each of the
// four windows and writes what stands BESIDE THE LAND at its highest count into the ledger as a measured row").
// The played check (tests/doorways/picture-memory-check.mjs) rides it on the built page; this file holds the
// judging of its counts (tests/doorways/heavy-ride.mjs), on made counts.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { DOORS, HEAVY, RIDING, besideTheLand } from './heavy-ride.mjs';
import { liveScreens } from './live-screens.mjs';

// The file's own patience (no number of the game; the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
// the runner's default).
const OWN_MS = 60_000;

// A made ledger: a land of two sheets, each of a size no other picture has, and a picture of the base.
const land = [{ file: 'land/a.png', size: '100x100', bytes: 40000 }, { file: 'land/b.png', size: '100x50', bytes: 20000 }];
const rows = [...land, { file: 'kit/bar.png', size: '10x10', bytes: 400 }];
const live = ['hud', 'teach'];
const whole = { '100x100': 1, '100x50': 1 };
const at = (screen: string, moment: string, liveBytes: number, held: Record<string, number> = whole, step = 0) => ({ screen, at: `${screen}/${moment}`, step, liveBytes, held });

describe('what a ride holds beside its land in its heavy moments', () => {
  it('a count\'s bytes less the land\'s own sheets held at that count; the highest is the first of equals', () => {
    const b = besideTheLand([at('hud', 'wave', 60500, whole, 1), at('level_up', 'hand', 61000, whole, 2), at('chest', 'lands', 61000, whole, 3)], land, rows, live);
    expect(b.highest).toEqual({ at: 'level_up/hand', step: 2, beside: 1000, land: 60000, held: 61000 });
  }, OWN_MS);

  it('the land is taken out only as it is held: a count where a sheet of the land is let go keeps the bytes that stand', () => {
    // Under Defeat one sheet of the land is gone here: what stands beside is the held less the one sheet held.
    const b = besideTheLand([at('pause', 'build', 60900), at('defeat', 'standard', 40950, { '100x100': 1 })], land, rows, live);
    expect(b.kinds.pause!.beside).toBe(900);
    expect(b.kinds.defeat).toEqual({ at: 'defeat/standard', step: 0, beside: 950, land: 40000, held: 40950 });
    expect(b.highest.at).toBe('defeat/standard');
  }, OWN_MS);

  it('each kind of moment keeps its own highest count, the screens of live play under one word; the moments of the ruling never stood on are told', () => {
    const b = besideTheLand([
      at('teach', 'ride', 60100), at('hud', 'wave', 60300), at('level_up', 'hand', 60700), at('level_up', 'hand', 60600),
      at('chest', 'lands', 60200), at('chest', 'summary', 60800),
    ], land, rows, live);
    expect(Object.keys(b.kinds).sort()).toEqual(['chest', 'level_up', RIDING].sort());
    expect(b.kinds[RIDING]!.at).toBe('hud/wave');
    expect(b.kinds.level_up!.beside).toBe(700);
    expect(b.kinds.chest!.at).toBe('chest/summary');
    expect(b.lacking).toEqual(HEAVY.filter((id) => id !== 'level_up' && id !== 'chest'));
    // The whole ride of the ruling lacks none.
    const all = besideTheLand(HEAVY.map((id) => at(id, 'm', 60001)), land, rows, live);
    expect(all.lacking).toEqual([]);
  }, OWN_MS);

  it('the doors of the ride are the app\'s own: the Settings over Pause, their rail and the way back as src/app/core.ts names them; the moments of the ruling and the road\'s screens are no screens of live play', () => {
    const core = readFileSync(resolve(__dirname, '..', '..', 'src', 'app', 'core.ts'), 'utf8');
    expect(core).toContain(`export const PAUSE_SETTINGS = '${DOORS.settings}';`);
    expect(core).toContain(`export const BACK = '${DOORS.back}';`);
    // The rail's rule is the app's own pattern, read from its text: a control that begins as DOORS.tab is one of the rail.
    const source = /export const SETTINGS_TAB = \/(.+)\/;/.exec(core)?.[1];
    expect(source, 'the pattern of the Settings\' rail').toBeDefined();
    const rail = new RegExp(source!);
    expect(rail.test(`${DOORS.tab}sound`)).toBe(true);
    expect(rail.test(DOORS.tab.slice(0, -1))).toBe(false);
    const play = liveScreens();
    for (const id of [...HEAVY, ...DOORS.road.map(([on]) => on)]) expect(play, id).not.toContain(id);
    expect(HEAVY).toContain(DOORS.chest);
    expect(HEAVY).toContain(DOORS.pause);
    expect(HEAVY).toContain(DOORS.defeat);
    expect(DOORS.road[0]![0]).toBe(DOORS.pause);
  }, OWN_MS);

  it('a ride that made no count, and a count without its numbers or under its land, is refused aloud', () => {
    expect(() => besideTheLand([], land, rows, live)).toThrow('no count');
    expect(() => besideTheLand([{ screen: 'hud', at: 'hud/wave', liveBytes: Number.NaN, held: whole }], land, rows, live)).toThrow('liveBytes');
    expect(() => besideTheLand([at('hud', 'wave', 59999)], land, rows, live)).toThrow('broken');
  }, OWN_MS);
});
