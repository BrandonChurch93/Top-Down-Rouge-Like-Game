// The lead's order of Dec 4, 2026, 1:01 PM MT: A PART PAYS NO KILL EFFECT BY A BAR OF ITS OWN. The plan's
// letter: "effects that trigger on a kill trigger each time the boss loses another 4 percent of its health"
// (game-plan/ENEMIES-bosses.md l.175, boss_kill_proc_every_share): the boss's health, and no other bar. The
// Warchief's standard has a bar of its own that does not come off the boss's; struck alone through one whole
// raise it sets off no kill effect. A part that shares the boss's bar pays through that bar, as before; a
// boss's own bar pays as before.
// HOW A PART SAYS WHICH IT IS (the lead's yes of 1:22 PM MT): the contract's B10, state.boss.enemyIds, "every
// body that shares the fight's one bar" (src/sim/contract/types.ts): a part that is not among them has a bar
// of its own.
// The three places a kill effect is counted, each kept here: the frame's note (read by Halo and by the
// mount's lines), the Censer's own count (the Thurible's heal), the Blight Curse's (Pestilence).
// The bodies' damage in this file is the test's stand-in of the boss's (src/sim/boss/index.ts, damage): a
// part with a bar of its own loses its own health and is never taken off; a part of the one bar lowers the
// boss's. No number of the game is typed here: every one is read from the data or computed from settings.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { noteDeparture, stubRider } from '../../../src/sim/contract/index';
import type { EnemiesModule, Enemy, RiderModule } from '../../../src/sim/contract/index';
import { killEffects, killsNoted, send, stepped, takeKills } from '../../../src/sim/weapons/frame';
import type { Fire } from '../../../src/sim/weapons/frame';
import { checkRows, liftMarks, rowSetting, run, still, testEnemies, weaponFixture } from './helper';
import type { CheckRow, Landed, WeaponFixture } from './helper';

const share = settingNumber('boss_kill_proc_every_share');
/** The whole count of steps in a full health. */
const all = Math.round(1 / share);
const STRIKER = 'greatsword';
const strikerRow = checkRows(STRIKER)[0]!;
/** A bar of the data's own making: so many of a row's hits as a health has steps. */
const BAR = rowSetting('w_greatsword_damage', strikerRow) * all;

/** The stand-in of the boss's damage for a part; every other body is the helper's. */
function barEnemies(hits: Landed[]): EnemiesModule {
  const base = testEnemies(hits);
  return {
    ...base,
    damage(state, ctx, sent) {
      const fight = state.boss;
      const e = state.enemies.find((b) => b.id === sent.enemyId);
      const body = fight ? state.enemies.find((b) => b.id === fight.enemyId) : undefined;
      const twins = () => state.enemies.filter((b) => b.form === 'part' && fight?.enemyIds?.includes(b.id) === true);
      if (!e || e.form !== 'part') {
        const result = base.damage(state, ctx, sent);
        // The one bar on both bodies (shareBar).
        if (e && body && e.id === body.id) for (const t of twins()) t.hp = body.hp;
        return result;
      }
      hits.push({ ...sent, tick: state.clock.tick });
      if (e.gone || !e.targetable) return { dealt: 0, killed: false };
      if (body && fight?.enemyIds?.includes(e.id) === true) {
        const dealt = Math.min(body.hp, sent.amount);
        body.hp -= dealt;
        for (const t of twins()) t.hp = body.hp;
        if (body.hp > 0) return { dealt, killed: false };
        body.gone = true;
        noteDeparture(state, body, true, sent.weapon);
        return { dealt, killed: true };
      }
      // A bar of its own: lowered, the part never taken off, never killed.
      const dealt = Math.min(e.hp, sent.amount);
      e.hp -= dealt;
      return { dealt, killed: false };
    },
  };
}

interface Scene { fx: WeaponFixture; boss: Enemy; part: Enemy }

/** A boss and one part of it, each with the bar BAR; `shared`: the part is of the fight's one bar. No weapon fires. */
function scene(shared: boolean, weapon = STRIKER, row: CheckRow = strikerRow, rider?: RiderModule): Scene {
  const hits: Landed[] = [];
  const fx = weaponFixture(weapon, row.rank, row.form, { modules: { enemies: barEnemies(hits), ...(rider ? { rider } : {}) } });
  const far = Math.max(fx.state.view.w, fx.state.view.h);
  const boss = still(fx, -fx.state.rider.facing * far, 0, 'boss');
  const part = still(fx, -fx.state.rider.facing * far, 0, 'part');
  part.owner = 'boss';
  for (const e of [boss, part]) {
    e.maxHp = BAR;
    e.hp = BAR;
  }
  const now = fx.state.clock.tick;
  fx.state.boss = {
    fight: fx.state.fightsDone.length, last: false, card: 'test-card', enemyId: boss.id, stage: 'fight', warningUntil: now, ring: null,
    open: false, openUntil: now, own: {}, ...(shared ? { enemyIds: [boss.id, part.id] } : {}),
  };
  return { fx, boss, part };
}

function fireOf(fx: WeaponFixture): Fire {
  return { state: fx.state, ctx: fx.ctx, slot: fx.slot, own: {}, id: STRIKER, key: STRIKER, prefix: 'w', now: fx.state.clock.tick, d: fx.state.build.derived, evolved: false };
}

/** Half a step of the bar at a blow, on each body named in turn, until the bar of the first is empty. */
function strikeThrough(fx: WeaponFixture, ...on: Enemy[]): void {
  const blow = (BAR * share) / 2;
  let guard = all * on.length * 4;
  for (let i = 0; on[0]!.hp > 0 && !on[0]!.gone && guard-- > 0; i++) send(fireOf(fx), on[i % on.length]!, blow);
}

describe('the frame\'s note of kill effects (read by Halo and by the mount\'s lines)', () => {
  it('a part with a bar of its own, struck alone through one whole raise, sets off no kill effect; nor through the raise after', () => {
    const { fx, boss, part } = scene(false);
    takeKills();
    strikeThrough(fx, part);
    expect(part.hp).toBe(0);
    expect(killsNoted()).toEqual([]);
    // Raised anew, its bar whole again (warlord.ts): the same.
    part.hp = part.maxHp;
    strikeThrough(fx, part);
    expect(part.hp).toBe(0);
    expect(killsNoted()).toEqual([]);
    expect(boss.hp).toBe(BAR);
  });

  it('a boss\'s own bar pays as before: one kill effect for each step of its health, its death the last of them', () => {
    const { fx, boss } = scene(false);
    takeKills();
    strikeThrough(fx, boss);
    const noted = killsNoted();
    expect(noted.length).toBe(all);
    expect(noted.every((k) => k.id === boss.id)).toBe(true);
    expect(noted.map((k) => k.died)).toEqual(noted.map((_, i) => i === all - 1));
  });

  it('a part that shares the boss\'s bar pays through that bar: struck alone, one kill effect for each step of the one bar', () => {
    const { fx, boss, part } = scene(true);
    takeKills();
    strikeThrough(fx, part);
    expect(boss.gone).toBe(true);
    const noted = killsNoted();
    expect(noted.length).toBe(all);
    expect(noted.every((k) => k.id === part.id)).toBe(true);
    expect(noted.map((k) => k.died)).toEqual(noted.map((_, i) => i === all - 1));
  });

  it('the one bar pays once: the boss and the part of its bar struck in turn set off the steps of one bar, not of two', () => {
    const { fx, boss, part } = scene(true);
    takeKills();
    strikeThrough(fx, boss, part);
    expect(boss.gone).toBe(true);
    expect(killsNoted().length).toBe(all);
  });

  it('the boss struck beside a part with a bar of its own: the boss\'s steps alone', () => {
    const { fx, boss, part } = scene(false);
    takeKills();
    strikeThrough(fx, boss, part);
    expect(boss.gone).toBe(true);
    const noted = killsNoted();
    expect(noted.length).toBe(all);
    expect(noted.every((k) => k.id === boss.id)).toBe(true);
  });
});

describe('the one count (frame.ts, stepped and killEffects)', () => {
  it('a part is not counted by the steps of a bar of its own; a part of the fight\'s one bar is counted by that bar\'s', () => {
    const own = scene(false);
    expect(stepped(own.part)).toBe(false);
    expect(stepped(own.part, own.fx.state)).toBe(false);
    expect(stepped(own.boss, own.fx.state)).toBe(true);
    own.part.hp = 0;
    expect(killEffects(own.part, BAR, false, own.fx.state)).toBe(0);
    const one = scene(true);
    expect(stepped(one.part, one.fx.state)).toBe(true);
    one.part.hp = 0;
    expect(killEffects(one.part, BAR, true, one.fx.state)).toBe(all);
  });

  it('a part of another fight than the one under way, and a part with no fight at all, has a bar of its own', () => {
    const { fx, part } = scene(true);
    fx.state.boss!.enemyIds = [fx.state.boss!.enemyId];
    expect(stepped(part, fx.state)).toBe(false);
    fx.state.boss = null;
    expect(stepped(part, fx.state)).toBe(false);
  });
});

describe('the Censer\'s own count (the Thurible of Judgement\'s heal)', () => {
  const ID = 'censer';
  const r: CheckRow = checkRows(ID).at(-1)!;
  const radius = settingNumber('w_censer_radius_L_evolved');
  const healing: RiderModule = {
    ...stubRider,
    heal(state, _ctx, amount) {
      const healed = Math.max(0, Math.min(amount, state.rider.maxHp - state.rider.hp));
      state.rider.hp += healed;
      return healed;
    },
  };
  /** The Thurible burning one body of the scene through its whole bar; what the knight was healed by. */
  function burnt(shared: boolean, pick: (s: Scene) => Enemy): number {
    const s = scene(shared, ID, r, healing);
    const { fx } = s;
    fx.state.rider.hp = fx.state.rider.maxHp / 2;
    const from = fx.state.rider.hp;
    const e = pick(s);
    e.pos = { x: fx.state.rider.pos.x + radius / 2, y: fx.state.rider.pos.y };
    let guard = fx.ctx.ticks(settingNumber('w_censer_tick_s_evolved')) * all * all;
    while (e.hp > 0 && !e.gone && guard-- > 0) run(fx, 1, liftMarks);
    expect(e.hp).toBe(0);
    return fx.state.rider.hp - from;
  }

  it('a part with a bar of its own burnt through one whole raise heals nothing', () => {
    expect(burnt(false, (s) => s.part)).toBe(0);
  });

  it('a boss burnt through its bar heals, as before; and so does a part of the one bar, by as much', () => {
    const boss = burnt(false, (s) => s.boss);
    expect(boss).toBeGreaterThan(0);
    expect(burnt(true, (s) => s.part)).toBe(boss);
  });
});

describe('the Blight Curse\'s count (Pestilence)', () => {
  const ID = 'blight_curse';
  const r: CheckRow = checkRows(ID).at(-1)!;
  const reach = settingNumber('aim_reach_nearest_L');
  const pests = (fx: WeaponFixture) => (fx.slot.own['threads'] as { pest: boolean }[]).filter((t) => t.pest).length;
  const cursed = (fx: WeaponFixture, e: Enemy) => ((fx.slot.own['marks'] ?? []) as { id: number }[]).some((m) => m.id === e.id);

  /** One body of the scene cursed at a full bar, then found half a step above an empty one: the bursts born at the next look. */
  function bursts(shared: boolean, pick: (s: Scene) => Enemy): number {
    const s = scene(shared, ID, r);
    const { fx } = s;
    const e = pick(s);
    e.pos = { x: fx.state.rider.pos.x + reach / 4, y: fx.state.rider.pos.y };
    // The cast's own hits take nothing off the bar worth a step: the bar is made whole after each tick.
    const whole = () => { for (const b of [s.boss, s.part]) b.hp = b.maxHp; };
    const period = fx.ctx.ticks(settingNumber('w_curse_cooldown_s_evolved'));
    for (let i = 0; i < period && !cursed(fx, e); i++) {
      run(fx, 1, liftMarks);
      whole();
    }
    expect(cursed(fx, e)).toBe(true);
    run(fx, 1, liftMarks);
    whole();
    fx.slot.own['threads'] = [];
    for (const b of [s.boss, s.part]) if (b === e || shared) b.hp = (BAR * share) / 2;
    run(fx, 1, liftMarks);
    return pests(fx);
  }

  it('a cursed part with a bar of its own that loses all but half a step of it bursts into nothing', () => {
    expect(bursts(false, (s) => s.part)).toBe(0);
  });

  it('a cursed boss bursts by the steps of its bar, as before; and so does a cursed part of the one bar, by as many', () => {
    const boss = bursts(false, (s) => s.boss);
    expect(boss).toBeGreaterThan(0);
    expect(bursts(true, (s) => s.part)).toBe(boss);
  });
});
