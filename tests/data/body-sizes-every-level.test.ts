// THE SIZE OF EVERY BODY THE GAME LAYS, AT EVERY LEVEL OF EVERY LAND: its two radii against the plan's rows.
//
// THE PLAN: game-plan/BALANCE-feel.md l.487 to l.502, two rows a size: "`enemy_fodder_body_radius_L` ...
// Fodder feet/separation/touch radius", "`enemy_fodder_hurt_radius_L` ... Fodder weapon hit radius", and so
// for Light, Medium, Heavy, Elite, Giant, Boss and Lord ("`enemy_lord_hurt_radius_L` | 0.90 | L | Lord
// (3.0x) weapon hit radius"). game-plan/BALANCE.md l.231: an elite form is of the Elite row.
//
// WHY THIS TEST: `enemy_lord_hurt_radius_L` and the hurt radii of Fodder, Light, Medium, Heavy and Elite
// were named in no test (the game reads them by a name it builds from the class's word, so a search for the
// names finds no reader either). The tests of the bodies ask one level's.
//
// WHAT IS ASKED:
//   1. every ordinary body of every level's roster (the bodies its plan teaches and its elites' slots),
//      laid by the game's own enemies' module in that level: a regular body carries the two radii of its
//      own class, the class the data names for it; an elite form and a named elite carry the Elite's two;
//   2. every boss and every giant of every level, entered in the bosses' own bed: a giant carries the
//      Giant's two radii, a boss the Boss's two;
//   3. every land's lord, entered in the lords' own bed: the Lord's two.
// Each radius is asked whole (the game copies the row), by the row's own name.
// NOT asked: the Splitter's children and the parts and helpers of a boss, which are given a size of their
// own after they are laid; a size changed in a fight; what a weapon does with the radius (the Ray's reading
// of it is asked in tests/data/ray-beam-width.test.ts); the picture's size.
// No number of the game is typed.
import { describe, expect, it } from 'vitest';
import { settingNumber, settings } from '../../src/data/index';
import type { SettingName } from '../../src/data/index';
import { buildData, levelId, makeFixture } from '../../src/sim/contract/index';
import type { Enemy } from '../../src/sim/contract/index';
import { enemies } from '../../src/sim/enemies/index';
import { bossFixture, enter as enterBoss } from '../sim/boss/helpers';
import { enter as enterLord, lordFixture } from '../sim/boss/lords/helpers';
import { bodiesOf } from '../sim/enemies/driver';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These lay beds of the game's own modules.
const RUNS_THE_LOOP_MS = 240_000;

const data = buildData();

/** The sizes the plan gives two radii: every word between `enemy_` and `_body_radius_L` among the settings. */
const SIZE = /^enemy_([a-z]+)_body_radius_L$/;
const sizes = Object.keys(settings).flatMap((name) => { const m = SIZE.exec(name); return m ? [m[1]!] : []; });

/** The two radii of a size, by the rows' own names; a fault where the plan names no such row. */
function radiiOf(size: string): { body: number; hurt: number } {
  const word = size.toLowerCase();
  if (!sizes.includes(word)) throw new Error(`the plan gives no radii to the size "${size}" (it names: ${sizes.join(', ')})`);
  return { body: settingNumber(`enemy_${word}_body_radius_L` as SettingName), hurt: settingNumber(`enemy_${word}_hurt_radius_L` as SettingName) };
}

function asked(e: Enemy, size: string, told: string): void {
  const want = radiiOf(size);
  expect(e.radius, `${told}: its body radius, of the size ${size}`).toBe(want.body);
  expect(e.hurtRadius, `${told}: its hurt radius, of the size ${size}`).toBe(want.hurt);
}

/** The elite forms of an ordinary body (the contract's EnemyForm): the form itself and the named elite. */
const ELITE_FORMS: readonly Enemy['form'][] = ['elite', 'namedElite'];
/** The class's word of an elite form, and the forms' words of a giant and a lord's class, as the data writes them. */
const ELITE = 'Elite';
const GIANT = 'Giant';
const BOSS = 'Boss';
const LORD = 'Lord';

describe('every body the game lays carries the two radii of its size, at every level of every land', () => {
  it('the plan gives two radii to every size it names, and the sizes differ', () => {
    expect(sizes.length).toBeGreaterThan(1);
    for (const size of sizes) {
      const r = radiiOf(size);
      expect(r.body, size).toBeGreaterThan(0);
      expect(r.hurt, size).toBeGreaterThan(0);
    }
    // Else an ask of one size would hold with another's rows: the pairs are not all the same pair.
    expect(new Set(sizes.map((s) => { const r = radiiOf(s); return `${r.body} ${r.hurt}`; })).size).toBeGreaterThan(1);
    for (const word of [ELITE, GIANT, BOSS, LORD]) expect(sizes, word).toContain(word.toLowerCase());
    console.log(`[body-sizes] ${sizes.map((s) => { const r = radiiOf(s); return `${s} ${r.body}/${r.hurt}`; }).join(', ')} (body/hurt, L)`);
  }, RUNS_THE_LOOP_MS);

  for (const land of data.tables.levels) {
    it(`land ${land.number}: every ordinary body of every level's roster, regular and elite`, () => {
      const seen = new Map<string, number>();
      for (const lv of land.levels) {
        const id = levelId({ land: land.number, level: lv.level });
        const f = makeFixture({ start: { level: id }, modules: { enemies } });
        const roster = bodiesOf(f);
        expect(roster.length, `${id}: its roster`).toBeGreaterThan(0);
        for (const b of roster) {
          const e = enemies.spawn(f.state, f.ctx, { body: b.body, form: b.form, pos: { ...f.state.rider.pos }, hpMult: 1, hp: null, slot: -1 });
          const elite = ELITE_FORMS.includes(b.form);
          const size = elite ? ELITE : b.hpClass;
          asked(e, size, `${id}, ${b.name}, ${b.form}`);
          // The body says its own class too: the Elite's for an elite form, the data's for a regular body.
          expect(e.hpClass, `${id}, ${b.name}, ${b.form}`).toBe(size);
          seen.set(size, (seen.get(size) ?? 0) + 1);
        }
      }
      // A land lays elites and more than one class of regular body: else the asks above would be of one size.
      expect(seen.get(ELITE) ?? 0, `land ${land.number}: elite forms`).toBeGreaterThan(0);
      expect(seen.size, `land ${land.number}: sizes`).toBeGreaterThan(2);
      console.log(`[body-sizes] land ${land.number}: ${[...seen].map(([k, v]) => `${k} x${v}`).join(', ')}`);
    }, RUNS_THE_LOOP_MS);

    it(`land ${land.number}: every boss and giant of every level, and the land's lord`, () => {
      let bosses = 0, giants = 0, lords = 0;
      for (const lv of land.levels) {
        const id = levelId({ land: land.number, level: lv.level });
        for (const [i, fight] of data.level(id).fights.entries()) {
          if (fight.row.lord === true) {
            const body = enterLord(lordFixture({ land: land.number }));
            asked(body, LORD, `${id}, the lord ${fight.card}`);
            expect(body.hpClass).toBe(LORD);
            lords += 1;
            continue;
          }
          const body = enterBoss(bossFixture({ level: id }), i);
          const giant = (fight.row.giantOf ?? []).length > 0;
          asked(body, giant ? GIANT : BOSS, `${id}, fight ${i}, ${fight.card}`);
          expect(body.form, `${id}, fight ${i}, ${fight.card}`).toBe(giant ? 'giant' : 'boss');
          if (giant) giants += 1; else bosses += 1;
        }
      }
      expect(lords, `land ${land.number}: its lord`).toBe(1);
      expect(bosses).toBeGreaterThan(0);
      expect(giants).toBeGreaterThan(0);
      console.log(`[body-sizes] land ${land.number}: ${bosses} bosses, ${giants} giants, ${lords} lord`);
    }, RUNS_THE_LOOP_MS);
  }
});
