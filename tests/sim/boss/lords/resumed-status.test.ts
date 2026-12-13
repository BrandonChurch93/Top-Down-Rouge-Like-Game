// D5 OF THE DOOR `resumed`: A LORD STARTED ANEW AT A TAKE-UP CARRIES NO STATUS OF THE OLD FIGHT.
//
// THE RULING (the lead's ld219 of Dec 12, 2026, 11:25 PM MT, on floor reader 7's second reading of the lords'
// clause, doubt 5): "RULED, MY PICK, logged: a lord started anew at a take-up carries NO status of the old
// fight. H4 (GAME-PLAN-exact-rules.md l.125): on resuming live play the full warning is replayed and the same
// boss starts at full health and the opening phase, not its recorded tell or old helper positions. A slow, a
// chill, a burn or a freeze of the fight that is made anew is not kept, and a burn would bite a lord the rule
// sets at full health. A FAULT AS BUILT, YOURS: a failing test first (a lord saved under each status the game
// can lay on him comes up with none), then the cure ... What the knight himself carries is not touched by
// this ruling."
// THE PLAN names no status at a take-up (game-plan/GAME-PLAN-exact-rules.md l.125, H4, read whole): the
// sentence held here is the ruling's.
//
// THE HEAD IT STANDS ON (the keeper's row O3533): the name agent/lords-resume-ride, over
// 75205713b407170029937418e7543332d888b15e, where row O158's door `resumed` starts a lord anew at a take-up.
// It is no test of main as main stands at 02dfdff035c829feb1a1b9021385ca3a125d15e6: by floor reader 10's
// sheet of Dec 12, 2026 (a READ, nothing ridden) that tree starts no boss and no lord anew at a take-up.
//
// THE RIDE: a lord's fight in the REAL loop (union-ride.ts: `createSim` with `buildModules()`, none a
// stand-in), past his lock, on the first tick he is a target and committed to no tell and no strike (so that
// a Freeze holds him and is no slow). A status is laid on him by the weapons' own word for it
// (src/sim/weapons/frame.ts: addBleed, addBurn, addChill, addRot, addShock, root), some ticks are ridden so
// that the weapons' own turn has written what the body's owner and the scene read (Enemy.slowMult,
// Enemy.shown), and the state as it stands is the save. THE TAKE-UP is the loop's own `resumeRide` over the
// built modules.
// THE MEASURE of "none" is THE SAME RIDE WITH NO STATUS LAID, saved on the same tick and taken up the same
// way: what the lord carries after the take-up is laid beside what that one carries, and the two are ridden
// on side by side through the warning replayed and the longest time a status of the data lasts.
// THE STATUSES, each by the weapons' own word: a Bleed, a Burn, a Chill (one stack), a Freeze (the stacks of
// Chill that make one), a Rot, a Shock, the slow a hard body takes for a root; and all of them at once.
// THE TEST'S HANDS, none a player's: the knight stands, his health is set whole before every tick and his
// weapons are taken away at the lock of the ring (union-ride.ts), so nothing lays a status after the save.
// NOT ASKED HERE: a status of a mutation's line (the same bag); a push (the weapons lay none on a boss); what
// the knight carries; a giant or a boss of a level (the lead's fr10zk, another owner's).
// No number of the game is typed here: every one is read from the data by its name.
import { describe, expect, it, vi } from 'vitest';
import { buildModules, resumeRide } from '../../../../src/sim/index';
import type { DataId, Enemy, ShownStatus, State } from '../../../../src/sim/contract/index';
import { isLordFight, lordOwn } from '../../../../src/sim/boss/lords/index';
import { addBleed, addBurn, addChill, addRot, addShock, root } from '../../../../src/sim/weapons/frame';
import type { Fire } from '../../../../src/sim/weapons/frame';
import { LANDS, data, lordRide } from './union-ride';
import type { LordRide } from './union-ride';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"). PICK: the least the rule names.
 */
const FILE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

/** Weapons by the data's own names, as the lords' other union tests name them: who laid a status is not asked here. */
const BLEEDER = 'greatsword' as DataId;
const BURNER = 'fireball' as DataId;
/** The times of the statuses, by the data's names. */
const bleedS = data.number('status_bleed_s');
const burnS = data.number('status_burn_s');
const chillS = data.number('status_chill_s');
const rotS = data.number('status_rot_s');
const shockS = data.number('status_shock_s');
const freezeS = data.number('status_freeze_s');
const immuneS = data.number('status_freeze_immunity_s');
/** The longest root a rank of the weapon that roots lays (one time a rank). */
const rootS = Math.max(...data.numbers('w_snares_root_s'));
const tickS = data.number('status_dot_tick_s');
const toFreeze = data.number('status_chill_stacks_to_freeze');
/** Counts and amounts of the test, no number of the game. */
const NONE = 0;
/** The basis of a Bleed and a Burn of the test: small, so that no tick of them reaches a gate before the save. */
const SMALL = 1;
/** Ticks ridden between the laying and the save, so that the weapons' turn has written slowMult and shown. */
const SETTLE = 3;

/** The weapons' own word of a shot, for a status laid now (as the weapons' own tests make it). */
function fireOf(r: LordRide, weapon: DataId): Fire {
  return { state: r.state, ctx: r.ctx, slot: r.slot, own: {}, id: weapon, key: weapon, prefix: 'w', now: r.state.clock.tick, d: r.state.build.derived, evolved: false };
}

interface Laid {
  /** The status in the words of the test's name. */
  name: string;
  /** What the body shows while it stands (Enemy.shown): the ground of the test. */
  shows: readonly ShownStatus[];
  lay(r: LordRide): void;
}

const LAYS: readonly Laid[] = [
  { name: 'a Bleed', shows: ['bleed'], lay: (r) => addBleed(fireOf(r, BLEEDER), r.body(), SMALL, bleedS) },
  { name: 'a Burn', shows: ['burn'], lay: (r) => addBurn(fireOf(r, BURNER), r.body(), SMALL) },
  { name: 'a Chill', shows: ['chill', 'slow'], lay: (r) => addChill(fireOf(r, BLEEDER), r.body()) },
  { name: 'a Freeze', shows: ['frozen'], lay: (r) => addChill(fireOf(r, BLEEDER), r.body(), toFreeze) },
  { name: 'a Rot', shows: ['rot'], lay: (r) => addRot(fireOf(r, BLEEDER), r.body(), rotS) },
  { name: 'a Shock', shows: ['shock'], lay: (r) => addShock(fireOf(r, BLEEDER), r.body()) },
  { name: 'the slow of a root', shows: ['slow'], lay: (r) => root(fireOf(r, BLEEDER), r.body(), rootS) },
];
/** All of them on one body: the Freeze last, since a Freeze spends the Chill that stands. */
const ALL: Laid = {
  name: 'every one of them at once',
  shows: ['bleed', 'burn', 'frozen', 'rot', 'shock', 'slow'],
  lay: (r) => {
    for (const one of LAYS) if (one.name !== 'a Freeze' && one.name !== 'a Chill') one.lay(r);
    addChill(fireOf(r, BLEEDER), r.body(), toFreeze);
  },
};

function lordIn(state: State): Enemy {
  const fight = state.boss;
  if (fight === null || !isLordFight(fight)) throw new Error('the state holds no lord\'s fight');
  const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  if (!body) throw new Error('the lord\'s body is not on the field');
  return body;
}

/**
 * A lord's fight ridden past his lock to the first tick on which he is a target and the fight says he is
 * committed to no tell and no strike (the contract's BossModule.committed: the tick on which a Freeze holds a
 * hard body, BALANCE-build.md l.96), the thing laid there (or nothing), the ticks of SETTLE ridden: its state
 * as a save holds it. The ride with nothing laid is saved on the same tick.
 */
function save(land: number, laid: Laid | null): State {
  const r = lordRide(land, 1);
  r.until(() => r.body().targetable && r.sim.modules.boss.committed?.(r.state, r.ctx, r.body().id) === false, 'a tick on which he is a target and committed to nothing');
  laid?.lay(r);
  for (let i = NONE; i < SETTLE; i++) r.step();
  expect(r.state.run.overlay).toBeNull();
  expect(r.state.run.end).toBeNull();
  return structuredClone(r.state);
}

/** What the lord carries of a status: the weapons' bag, the two fields the weapons write for his owner, what he shows. */
function carries(state: State): Record<string, unknown> {
  const b = lordIn(state);
  return { status: b.status, slowMult: b.slowMult, heldFor: Math.max(NONE, b.stunUntil - state.clock.tick), shown: b.shown ?? [] };
}

/** What the fight reads on a tick, every tick counted from the tick of the reading and every place from the ring's middle. */
function reads(state: State): Record<string, unknown> {
  const fight = state.boss!;
  const b = lordIn(state);
  const o = lordOwn(fight);
  const now = state.clock.tick;
  const ring = fight.ring!;
  return {
    ...carries(state),
    stage: fight.stage, held: state.clock.held, locked: ring.locked, open: fight.open,
    phase: o.phase, step: o.step, from: o.from - now, until: o.until - now, card: o.card, slot: o.slot,
    hp: b.hp, maxHp: b.maxHp, targetable: b.targetable,
    at: [b.pos.x - ring.x, b.pos.y - ring.y], vel: [b.vel.x, b.vel.y],
  };
}

/** The take-up of a save by the loop's own door over the built modules. */
function takeUp(saved: State) {
  return resumeRide(structuredClone(saved), buildModules(), { data });
}

/** One tick of a ride taken up: the knight stands, his health whole. */
function step(sim: ReturnType<typeof takeUp>): void {
  sim.state.rider.hp = sim.state.rider.maxHp;
  if (sim.state.run.overlay !== null) throw new Error(`a decision stands open on tick ${sim.state.clock.tick}: the ride of the test answers none`);
  sim.step([]);
}

describe('D5 of the door `resumed` (the lead\'s ld219: "a lord started anew at a take-up carries NO status of the old fight"), in the real loop', () => {
  for (const land of LANDS) {
    describe(`land ${land}`, () => {
      /** The same ride with nothing laid, saved on the same tick: made once for the land. */
      let plain: State | undefined;
      const bare = (): State => (plain ??= save(land, null));

      it('the ground: the save with nothing laid carries no status, before the take-up and after it', () => {
        const none = { status: {}, heldFor: NONE, shown: [] };
        expect(carries(bare())).toMatchObject(none);
        expect(carries(takeUp(bare()).state)).toMatchObject(none);
      });

      for (const laid of [...LAYS, ALL]) {
        it(`a lord saved under ${laid.name} comes up with none: at the take-up he carries what the same save with nothing laid carries`, () => {
          const saved = save(land, laid);
          // The ground: the status stands on him at the save, and the fight is under way.
          expect(saved.boss!.stage).toBe('fight');
          for (const name of laid.shows) expect(lordIn(saved).shown ?? [], `${laid.name} shows ${name} at the save`).toContain(name);
          expect(carries(saved)).not.toEqual(carries(bare()));
          const sim = takeUp(saved);
          expect(carries(sim.state)).toEqual(carries(takeUp(bare()).state));
        });

        it(`a lord saved under ${laid.name} is ridden on as the same save with nothing laid: through the warning replayed and the longest time of a status, tick for tick`, () => {
          const a = takeUp(save(land, laid));
          const b = takeUp(bare());
          const warning = a.state.boss!.warningUntil - a.state.clock.tick;
          const longest = Math.max(bleedS, burnS, chillS, rotS, shockS, freezeS + immuneS, rootS) + tickS;
          const ticks = warning + a.ctx.ticks(longest);
          expect(warning).toBeGreaterThan(NONE);
          for (let i = NONE; i < ticks; i++) {
            step(a);
            step(b);
            expect(reads(a.state), `tick ${i + 1} after the take-up`).toEqual(reads(b.state));
          }
          // The ground: the ride went past the warning into the fight made anew.
          expect(a.state.boss!.stage).toBe('fight');
          expect(lordIn(a.state).targetable).toBe(true);
        });
      }
    });
  }
});
