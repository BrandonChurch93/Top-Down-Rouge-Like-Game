// The weapons' rule of words `weapon_anim_scale_rule` ("scale only when short"; game-plan/BALANCE-weapons.md
// l.79: "the attack animation (wind-up, hit span, end) keeps its authored length unless the period is shorter
// than the end time; then every timing of that attack is multiplied by period divided by the end time"),
// measured in play APART FROM THE HAND on EVERY weapon it can be seen on, beside the Longbow's own test
// (tests/data/anim-scale-in-play.test.ts). The hand builds the rule as words (src/sim/weapons/frame.ts,
// animScale) and each weapon's own code asks it; this test writes the plan's sentence out for itself and asks
// the game one thing: the tick the first hit lands on a still foe.
//
// WHICH WEAPONS, read and not typed: every weapon of src/data/weapons.json whose settings hold a period
// (a `<key>_cooldown_s`; the Iron Bulwark's `<key>_pulse_s` and the Storm Falcons' `<key>_dive_s`, the two the
// plan's table of what attack speed shortens names so: BALANCE-weapons.md l.1229 "pulse and recharge", l.1233
// "dive cooldown") and whose key has a `<key>_windup_s` and a `<key>_anim_s` (the plan's table "Attack
// timing, all weapons", BALANCE-weapons.md l.120 on), and whose wind-up is shorter than its end time, and
// whose first hit on a still foe comes within the window. The still foe stands ahead of the knight; for a
// weapon whose hit waits on a place of its own (the Iron Snares: a snare lies behind the knight, BALANCE-
// weapons.md l.134, and snaps when a foe is on it) the foe stands on that place, asked of the game on a bed
// with no foe. What that leaves out is told by the last test.
//
// TWO KINDS OF HIT, told apart by measure:
//   the wind-up kind: the first hit comes as the wind-up ends, or a flight later that attack speed does not
//     change (l.80); it lands earlier by exactly the ticks the wind-up lost.
//   the span kind: the weapon has a `<key>_hit_s`, no flight speed of its own (`<key>_..._speed_L_s`) and
//     its first hit comes later on a farther foe, so the hit lies inside the hit span (a ring that grows); the
//     whole time to the hit is multiplied, which is the plan's "every timing", and the wind-up's share alone
//     would not bring it so early. A weapon with a flight speed (the Falcons' dive) comes later on a farther
//     foe by its flight, which is no timing of the attack: it is of the wind-up kind.
// NOT measured: the end of the attack itself (nothing in play lands on it); a weapon whose period is none of
// the three. No number of the game is typed: every length is read; the attack speeds tried are shares of the
// end time, the two spots are shares of the reach, the test's own probes.
import { describe, expect, it } from 'vitest';
import { dataTableNumber, proseNumber, settingNumber, settings } from '../../src/data/index';
import weaponsJson from '../../src/data/weapons.json';
import { weapons } from '../../src/sim/weapons/index';
import { checkRows, rowSetting, run, still, weaponFixture } from '../sim/weapons/helper';
import type { CheckRow } from '../sim/weapons/helper';

// The lead's rule of Dec 4, 2026, 1:22 AM MT: a test names its own time limit. These run the weapons' own loop.
const RUNS_THE_LOOP_MS = 240_000;

const RULE = 'weapon_anim_scale_rule';
const PER_CENT = 100;
const S = settings as unknown as Record<string, { value: unknown } | undefined>;
const has = (name: string) => S[name] !== undefined;
const numberOf = (name: string): number => {
  const v = S[name]?.value;
  if (typeof v !== 'number') throw new Error(`The setting ${name} holds no number`);
  return v;
};
const WEAPONS = (weaponsJson as unknown as { weapons: Record<string, { settings: string[] }> }).weapons;
const COOLDOWN = '_cooldown_s';
/** The endings of a period's name: the cooldown, the Bulwark's pulse, the Falcons' dive cooldown (BALANCE-weapons.md l.1229, l.1233). */
const PERIODS = [COOLDOWN, '_pulse_s', '_dive_s'];
const FLIGHT = '_speed_L_s';
const reach = settingNumber('aim_reach_nearest_L');
const shortest = settingNumber('cooldown_min_s');
/** The two spots a still foe stands on: the far one the Longbow's test uses, and half of it. */
const FAR = reach / 4;
const NEAR = reach / 8;
/** The attack speeds tried make the period this share of the end time: the first longer, the others shorter. */
const PERIOD_SHARES_OF_END = [3 / 2, 3 / 4, 1 / 2, 1 / 4];

/**
 * An attack whose end time is not the table's `<key>_anim_s`: the Greatsword's Evolved form adds a third cut
 * and ends later (BALANCE-weapons.md l.124: "Evolved: the third cut is a full circle ..., end 1.05 s"). The
 * weapon is the one whose key opens both names; the form is the one the yes/no setting names.
 */
const OTHER_ENDS = [{ flag: 'w_greatsword_circle_cut_evolved', form: 'evolved', end: () => proseNumber('w_greatsword_cut3_end_s') }];

interface Swing { id: string; key: string; cooldownName: string; windup: number; anim: number; span: boolean }
const swings: Swing[] = [];
const leftOut: string[] = [];
for (const id of Object.keys(WEAPONS)) {
  const cooldownName = WEAPONS[id]!.settings.find((n) => PERIODS.some((e) => n.endsWith(e)));
  const ending = PERIODS.find((e) => cooldownName?.endsWith(e));
  const key = cooldownName && ending ? cooldownName.slice(0, -ending.length) : undefined;
  if (!cooldownName || !key || !has(`${key}_windup_s`) || !has(`${key}_anim_s`)) { leftOut.push(`${id}: no period (a cooldown, a pulse or a dive cooldown), wind-up and end time together`); continue; }
  const windup = numberOf(`${key}_windup_s`);
  const anim = numberOf(`${key}_anim_s`);
  if (!(windup < anim)) { leftOut.push(`${id}: its wind-up ${windup} s is not shorter than its end time ${anim} s`); continue; }
  const flies = Object.keys(S).some((n) => n.startsWith(`${key}_`) && n.endsWith(FLIGHT));
  swings.push({ id, key, cooldownName, windup, anim, span: has(`${key}_hit_s`) && !flies });
}

const cooldownOf = (w: Swing, r: CheckRow) => rowSetting(w.cooldownName, r);
/** The end time of the row's attack: the table's, or the other end the plan gives that form. */
function endOf(w: Swing, r: CheckRow): number {
  const other = OTHER_ENDS.find((o) => o.flag.startsWith(`${w.key}_`) && o.form === r.form && S[o.flag]?.value === true);
  return other ? other.end() : w.anim;
}
/** The period of the row at an attack speed: the cooldown over the speed, never under the plan's shortest. */
const periodOf = (w: Swing, r: CheckRow, rate: number) => Math.max(shortest, cooldownOf(w, r) / rate);
/** The plan's sentence: 1 unless the period is shorter than the end time, then the period divided by the end time. */
const planScale = (w: Swing, r: CheckRow, rate: number) => (periodOf(w, r, rate) < endOf(w, r) ? periodOf(w, r, rate) / endOf(w, r) : 1);
const ratesOf = (w: Swing, r: CheckRow) => PERIOD_SHARES_OF_END.map((share) => cooldownOf(w, r) / (endOf(w, r) * share));

/**
 * The count of ticks run, from the fixture's start, when the first hit lands on a still foe; 0 when none lands
 * within three cooldowns. The first attack starts on the first tick run (src/sim/weapons/frame.ts, the PICK
 * over `cycle`), so a hit that comes k ticks after the start is counted k + 1.
 */
function firstHit(w: Swing, r: CheckRow, rate: number, spot: Spot): number {
  const fx = weaponFixture(w.id, r.rank, r.form);
  weapons.rebuild(fx.state, fx.ctx);
  fx.state.build.derived.attackRateMult = rate;
  still(fx, spot.dx, spot.dy);
  const most = fx.ctx.ticks(cooldownOf(w, r)) * 3;
  let n = 0;
  while (fx.hits.length === 0 && n < most) { run(fx, 1); n++; }
  return fx.hits.length > 0 ? n : 0;
}

/**
 * A weapon whose hit waits on a place of its own (a snare lies behind the knight until a foe is on it): the
 * list of the slot that holds its places, as the owner's test reads it (tests/sim/weapons/iron_snares.test.ts,
 * `snares`). The place is ASKED OF THE GAME and not measured here; what is measured is the tick.
 */
const OWN_PLACES: Record<string, string> = { iron_snares: 'snares' };
interface Spot { dx: number; dy: number }
/** Where the weapon lays its first thing, from the knight, on a bed with no foe; null when it lays none in three cooldowns. */
function ownPlace(w: Swing, r: CheckRow): Spot | null {
  const list = OWN_PLACES[w.id];
  if (!list) return null;
  const fx = weaponFixture(w.id, r.rank, r.form);
  const from = { ...fx.state.rider.pos };
  const most = fx.ctx.ticks(cooldownOf(w, r)) * 3;
  for (let n = 0; n < most; n++) {
    run(fx, 1);
    const first = ((fx.slot.own[list] ?? []) as unknown as { x: number; y: number }[])[0];
    if (first) return { dx: first.x - from.x, dy: first.y - from.y };
  }
  return null;
}
/** The two spots a still foe is tried on: ahead of the knight, far and near; or the weapon's own place, twice. */
function spotsOf(w: Swing, r: CheckRow): { far: Spot; near: Spot } {
  const own = ownPlace(w, r);
  return own ? { far: own, near: own } : { far: { dx: FAR, dy: 0 }, near: { dx: NEAR, dy: 0 } };
}

const measured: string[] = [];
const spanKind: string[] = [];

describe('every weapon\'s attack scales only when its period is shorter than its end time', () => {
  it('the plan gives the rule as words, and the table of timings gives more than one weapon a cooldown, a wind-up and an end time', () => {
    expect(typeof S[RULE]?.value).toBe('string');
    expect(swings.length).toBeGreaterThan(1);
    for (const w of swings) expect(checkRows(w.id).length, w.id).toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  for (const w of swings) {
    it(`${w.id}: on every row of its check the first hit comes earlier by what the plan's scale takes, and no earlier while the period is no shorter than the end time`, () => {
      const rows = checkRows(w.id);
      if (rows.some((r) => firstHit(w, r, 1, spotsOf(w, r).far) === 0 || firstHit(w, r, 1, spotsOf(w, r).near) === 0)) {
        leftOut.push(`${w.id}: no hit lands on a still foe within three cooldowns`);
        return;
      }
      const told: unknown[] = [];
      let sawSpan = false;
      for (const r of rows) {
        const ticks = (s: number) => weaponFixture(w.id, r.rank, r.form).ctx.ticks(s);
        const spots = spotsOf(w, r);
        const plainFar = firstHit(w, r, 1, spots.far);
        const plainNear = firstHit(w, r, 1, spots.near);
        // the span kind: a hit span, and the hit later on the farther foe
        const span = w.span && plainFar > plainNear;
        sawSpan ||= span;
        const rates = ratesOf(w, r);
        const row = rates.map((rate) => {
          const scale = planScale(w, r, rate);
          const got = firstHit(w, r, rate, spots.far);
          // the wind-up's share alone: what the hit would count were only the wind-up multiplied
          const windupOnly = plainFar - ticks(w.windup) + ticks(w.windup * scale);
          // the whole time multiplied: the plain hit came in the tick that ends plainFar - 1 ticks after the
          // start; the scaled one lies in the ticks that hold that tick's two ends multiplied, one tick of
          // slack each side for a ring that grows by whole ticks
          const whole = { from: Math.ceil((plainFar - 2) * scale), to: Math.ceil((plainFar - 1) * scale) + 2 };
          return { form: r.label, rate, scale, got, plain: plainFar, windupOnly, whole, span };
        });
        told.push(...row);
        for (const t of row) {
          if (t.scale === 1) expect(t.got, JSON.stringify(t)).toBe(t.plain);
          else if (!span) expect(t.got, JSON.stringify(t)).toBe(t.windupOnly);
          else {
            expect(t.got, JSON.stringify(t)).toBeGreaterThanOrEqual(t.whole.from);
            expect(t.got, JSON.stringify(t)).toBeLessThanOrEqual(t.whole.to);
          }
        }
        // the test's own teeth: a speed with no scale lands on the plain tick, and one with a scale lands earlier
        expect(row.some((t) => t.scale === 1 && t.got === t.plain), JSON.stringify(row)).toBe(true);
        expect(row.some((t) => t.scale < 1 && t.got < t.plain), JSON.stringify(row)).toBe(true);
        // and of the span kind: at some speed the wind-up's share alone would land outside what is asked
        if (span) expect(row.some((t) => t.scale < 1 && t.windupOnly > t.whole.to), JSON.stringify(row)).toBe(true);
      }
      measured.push(w.id);
      if (sawSpan) spanKind.push(w.id);
    }, RUNS_THE_LOOP_MS);
  }

  it('the rule is met in play: at the greatest attack speed the plan sells, some row\'s period is shorter than its end time', () => {
    // BALANCE.md l.105 (the permanent's full worth) and the Hourglass at its last rank; added as the game
    // adds them (src/sim/weapons/stats.ts l.82).
    const hourglass = S['relic_hourglass']?.value as Record<string, number>;
    const greatest = 1 + dataTableNumber('upgrades', 'up_attack_speed', 'Full (rank 5)') / PER_CENT + Math.max(...Object.values(hourglass)) / PER_CENT;
    expect(greatest).toBeGreaterThan(1);
    const short: string[] = [];
    const never: string[] = [];
    for (const w of swings) {
      const rows = checkRows(w.id).filter((r) => periodOf(w, r, greatest) < endOf(w, r));
      (rows.length > 0 ? short : never).push(`${w.id}${rows.length > 0 ? ` (${rows.map((r) => r.label).join(', ')})` : ''}`);
    }
    console.log(`${RULE} at the attack speed ${greatest}: met by ${short.length} of ${swings.length}: ${short.join('; ') || 'none'}. Never met: ${never.join(', ') || 'none'}.`);
    expect(short.length, 'a rule no build can meet').toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);

  it('more weapons are measured than left out, and what is left out is told', () => {
    console.log(`${RULE} measured on ${measured.length} of ${Object.keys(WEAPONS).length} weapons: ${measured.join(', ')}. Of the span kind: ${spanKind.join(', ') || 'none'}. Left out: ${leftOut.join('; ') || 'none'}.`);
    expect(measured.length + leftOut.length).toBe(Object.keys(WEAPONS).length);
    expect(measured.length).toBeGreaterThan(leftOut.length);
    expect(spanKind.length, 'the hit span is measured on a weapon').toBeGreaterThan(0);
  }, RUNS_THE_LOOP_MS);
});
