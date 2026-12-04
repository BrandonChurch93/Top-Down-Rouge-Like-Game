// THE LAND'S RULE AT A GIANT'S INHERITED ATTACK (R89, the lead's ruling of Dec 4, 2026, 4:50 AM MT: "the
// land's rule at a giant's inherited attack goes through a SEAM OF THE CONTRACT: the contract agent lays it
// (a word by which a boss's body asks its land's rule at an inherited attack's start and strike), the
// enemies' side fills it ..., the boss agent calls it; the boss module still imports nothing of
// src/sim/enemies"; game-plan/ENEMIES-behaviours.md l.159, "If this body carries a land rule, apply it to
// this attack as on its regular (LR74), including Fae Glamour for the Giant Gloam Hound (LR55)";
// ENEMIES-bosses.md l.612, the giants that carry one).
// This file holds the contract's part: the four optional calls of the enemies' module, the words of a
// start's answer, that a module with none is read guarded and writes nothing, and that the boss's folder
// reaches the enemies by the contract alone. What a rule does at a giant is the enemies' side's, held by its
// own tests; when a giant asks is the boss's. No number of the game is typed.
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { LAND_RULE_STARTS, hashState, makeFixture } from '../../../src/sim/contract/index';
import type { Ctx, EnemiesModule, Enemy, LaidShape, LandRuleEnd, LandRuleStart, State, Vec } from '../../../src/sim/contract/index';
import { readLimit } from '../integration/limits';

readLimit();

/** A share of the plan for a stub body's health, and two lengths of the plan for places and shapes. */
const SHARE = settingNumber('revive_health');
const NEAR_L = settingNumber('rider_body_radius_L');
const A_WHILE_S = settingNumber('boss_warning_s');
/** A heading as a boss's kit names its inherited card (the plan's own, ENEMIES-behaviours.md l.150). */
const CARD = 'Giant Cut-in, inherited giant Pack Flanker move';

/** A giant as the boss owns it, on a bed of stubs. */
function giantOf(state: State, ctx: Ctx): Enemy {
  const e = ctx.modules.enemies.spawn(state, ctx, { body: 'none', form: 'giant', pos: { x: state.rider.pos.x + NEAR_L, y: state.rider.pos.y }, hpMult: SHARE, hp: null, slot: -1 });
  e.owner = 'boss';
  return e;
}

/** The plain bearing of a body to the rider: along x here, by the place giantOf gives. */
const PLAIN: Vec = { x: -1, y: 0 };

/** The lane a card would lay from where the body stands. */
function laneOf(state: State, ctx: Ctx, e: Enemy): LaidShape[] {
  const from = state.clock.tick + ctx.ticks(A_WHILE_S);
  return [{ shape: { kind: 'circle', x: e.pos.x, y: e.pos.y, r: NEAR_L }, from, to: from + ctx.ticks(A_WHILE_S) }];
}

describe('R89: the words of a start\'s answer', () => {
  it('three words, each once, and the type holds them all: no rule took the tick, a rule waits, a rule\'s step began', () => {
    expect([...LAND_RULE_STARTS]).toEqual(['none', 'wait', 'step']);
    expect(new Set<string>(LAND_RULE_STARTS).size).toBe(LAND_RULE_STARTS.length);
    const whole: [LandRuleStart] extends [(typeof LAND_RULE_STARTS)[number]] ? true : false = true;
    expect(whole).toBe(true);
  });
});

describe('R89: the four calls of the enemies\' module are optional', () => {
  it('a module that has none is read guarded: each answers undefined, the card\'s own shapes are never asked and nothing is written', () => {
    const { state, ctx } = makeFixture({});
    const giant = giantOf(state, ctx);
    const before = hashState(state);
    let asked = 0;
    const ready = (): readonly LaidShape[] | null => { asked++; return laneOf(state, ctx, giant); };
    expect(ctx.modules.enemies.landRuleAim?.(state, ctx, giant, CARD, PLAIN)).toBeUndefined();
    expect(ctx.modules.enemies.landRuleStart?.(state, ctx, giant, ready)).toBeUndefined();
    expect(ctx.modules.enemies.landRuleCarry?.(state, ctx, giant)).toBeUndefined();
    expect(ctx.modules.enemies.landRuleEnded?.(state, ctx, giant, { at: giant.pos, dir: PLAIN, card: CARD, blocked: false })).toBeUndefined();
    expect(asked).toBe(0);
    expect(hashState(state)).toBe(before);
    // A caller's guarded reading: the plain aim, no rule's start, no carry.
    expect(ctx.modules.enemies.landRuleAim?.(state, ctx, giant, CARD, PLAIN) ?? PLAIN).toBe(PLAIN);
    expect(ctx.modules.enemies.landRuleStart?.(state, ctx, giant, ready) ?? LAND_RULE_STARTS[0]).toBe(LAND_RULE_STARTS[0]);
    expect(ctx.modules.enemies.landRuleCarry?.(state, ctx, giant) ?? false).toBe(false);
  });

  it('a module that fills them is reached through ctx.modules with the boss\'s body, and its answers come back (held by tsc)', () => {
    const told: string[] = [];
    const ends: LandRuleEnd[] = [];
    let carried = 0;
    const filled: Pick<EnemiesModule, 'landRuleAim' | 'landRuleStart' | 'landRuleCarry' | 'landRuleEnded'> = {
      // A rule with a say of the aim: the bearing turned a quarter; null for a body that is not the boss's.
      landRuleAim(_state, _ctx, body, card, plain) {
        told.push(`aim ${body.id} ${card}`);
        return body.owner === 'boss' ? { x: -plain.y, y: plain.x } : null;
      },
      // A rule that reads the card's own shapes from where the body stands and begins a step where it has some.
      landRuleStart(_state, _ctx, body, ready) {
        const laid = ready();
        told.push(`start ${body.id} ${laid === null ? 'null' : laid.length}`);
        if (laid === null) return 'none';
        carried = laid.length;
        return 'step';
      },
      // The step carries the body for as many ticks as shapes were laid.
      landRuleCarry(_state, _ctx, body) {
        told.push(`carry ${body.id}`);
        return carried-- > 0;
      },
      landRuleEnded(_state, _ctx, body, end) {
        told.push(`ended ${body.id}`);
        ends.push(end);
      },
    };
    const base = makeFixture({});
    const { state, ctx } = makeFixture({ modules: { enemies: { ...base.modules.enemies, ...filled } } });
    const giant = giantOf(state, ctx);
    const lane = laneOf(state, ctx, giant);

    expect(ctx.modules.enemies.landRuleAim?.(state, ctx, giant, CARD, PLAIN)).toEqual({ x: -PLAIN.y, y: PLAIN.x });
    expect(ctx.modules.enemies.landRuleStart?.(state, ctx, giant, () => null)).toBe('none');
    expect(ctx.modules.enemies.landRuleStart?.(state, ctx, giant, () => lane)).toBe('step');
    const ticks: boolean[] = [];
    for (let i = 0; i <= lane.length; i++) ticks.push(ctx.modules.enemies.landRuleCarry?.(state, ctx, giant) ?? false);
    // True while the step runs, false on the first tick after it: the body is the boss's again.
    expect(ticks).toEqual([...lane.map(() => true), false]);
    const end: LandRuleEnd = { at: { x: giant.pos.x, y: giant.pos.y }, dir: PLAIN, card: CARD, blocked: true };
    expect(ctx.modules.enemies.landRuleEnded?.(state, ctx, giant, end)).toBeUndefined();
    expect(ends).toEqual([end]);
    expect(told).toEqual([
      `aim ${giant.id} ${CARD}`, `start ${giant.id} null`, `start ${giant.id} ${lane.length}`,
      ...ticks.map(() => `carry ${giant.id}`), `ended ${giant.id}`,
    ]);
    // @ts-expect-error a start answers one of the three words
    const no: LandRuleStart = 'go';
    expect(LAND_RULE_STARTS as readonly string[]).not.toContain(no);
  });
});

describe('R89: the boss module still imports nothing of src/sim/enemies', () => {
  /** Every .ts file under a folder, by its path. */
  function filesOf(dir: string): string[] {
    const out: string[] = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) out.push(...filesOf(path));
      else if (entry.name.endsWith('.ts')) out.push(path);
    }
    return out.sort();
  }

  it('no file under src/sim/boss names the enemies\' folder in an import', () => {
    const files = filesOf(join('src', 'sim', 'boss'));
    expect(files.length).toBeGreaterThan(0);
    const named: string[] = [];
    for (const file of files) {
      const lines = readFileSync(file, 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/^\s*(import|export)\b.*\bfrom\s+'[^']*\/enemies(\/|')/.test(line) || /\bimport\(\s*'[^']*\/enemies(\/|')/.test(line)) named.push(`${file} l.${i + 1}`);
      });
    }
    expect(named).toEqual([]);
  });
});
