// ENEMIES 22, the manager's BUILD-34 point 2 (Dec 3, 2026, 2:20 PM MT), by the lead's order of 2:23 PM MT:
// "a push moves no regular through the tell and the strike of the moves l.36 names, the close strikes and the
// shots whose wind-up is the warning"; ENEMIES-behaviours.md l.36: "the body stays planted for the tell and
// the aim stays locked from its first frame"; l.28: "During a planted tell, damage still lands but the feet
// and locked geometry do not move"; BALANCE-build.md l.112: "A pose written as planted has zero movement".
// The moves l.36 names are the data's own: the cards of the behaviours whose ground mark is none for a
// regular (attackCard(...).groundMark.regularNone; l.40, `attack.<card>.ground_mark_for_regular = none`).
// Each of them is played in its real tell with a push written every tick in build26.test.ts (point 3); here
// the whole roster is asked, body by body, and the eighth move of l.36 (the LA8 Cantor's cardinal bolt) is
// played. No number of the game is typed: every expected share is the class's own by its name in the data.
import { describe, expect, it } from 'vitest';
import { attackCards, proseNumber } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy, Vec } from '../../../src/sim/contract/index';
import { FORMATION_CARRIERS, GRID_AXES } from '../../../src/sim/enemies/formation';
import { keysOf } from '../../../src/sim/enemies/hand';
import { handOf } from '../../../src/sim/enemies/hands';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** The set of the regulars' cards in the data (src/sim/enemies/reads.ts reads the same). */
const SET = 'behaviours';
const BOLT = 'Single Bolt, Skirmisher';
const RAM = 'Ram, Telegraphed Charger';
const GRID = 'Geometric Formation, LA8 Swarmer, Skirmisher and Charger';
/** The Sapper's fuse: rooted by its own card (ENEMIES-behaviours.md l.280, "Once armed it stays rooted"; the lead's ruling en54 of Dec 10, 2026, 11:56 PM MT). */
const FUSE = 'Lit Fuse, Sapper';

const shareOf = (bed: Bed, e: Enemy): number => enemies.pushShare!(bed.state, bed.ctx, e);
/** The share of a push a regular of a class takes while it moves (BALANCE-build.md l.100, l.101). */
const classShare = (e: Enemy): number => (e.hpClass === 'Heavy' ? proseNumber('heavy_regular_push_share') : 1);

/** The cards of the behaviours l.36 names: no ground mark for a regular, the wind-up is the warning. */
const named = (): string[] => attackCards.cards.filter((c) => c.set === SET && c.groundMark.regularNone).map((c) => c.card);

/** Every body of every land's roster that is no elite by its class, in the roster's order. */
function regulars(bed: Bed): { land: string; name: string }[] {
  return bed.data.tables.rosters.flatMap((land) => land.bodies
    .filter((b) => b.fields['Stats']?.classes?.['health']?.class !== 'Elite')
    .map((b) => ({ land: land.code, name: b.name })));
}

/** The card a regular body plays: its hand's, or the first of the module's own. */
function cardOfBody(bed: Bed, e: Enemy): string {
  return handOf(e)?.card?.(bed.ctx, e) ?? bodyDef(bed.data, e.body, e.form).cards[0]!.heading;
}

/** A push written as a weapon writes it (SharedStatus.push), across the way the body looks. */
function shove(bed: Bed, e: Enemy): Vec {
  const d = bed.data.number('control_push_cap_L');
  const push = { x: 0 - keysOf(e).fy * d, y: keysOf(e).fx * d };
  sharedStatus(e).push = { ...push, tick: bed.state.clock.tick };
  return push;
}

describe('BUILD-34 point 2: the tell of a regular\'s close strike or shot is planted (ENEMIES-behaviours.md l.36)', () => {
  it('the whole roster, body by body: none of a push in the tell of a move l.36 names; the class\'s share in every other tell but the Ram\'s and the Sapper\'s fuse', () => {
    const bed = makeBed();
    const moves = named();
    const rows = regulars(bed);
    const byCard = new Map<string, { bodies: string[]; shares: Set<number>; own: Set<number> }>();
    for (const row of rows) {
      const e = bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y });
      const card = cardOfBody(bed, e);
      expect(shareOf(bed, e), `${row.land} ${row.name}: before its tell`).toBe(classShare(e));
      // The tell as the module and every hand write it (hand.ts, enter): the stage, which is all the share reads.
      keysOf(e).st = 'tell';
      const at = byCard.get(card) ?? { bodies: [], shares: new Set<number>(), own: new Set<number>() };
      at.bodies.push(`${row.land} ${row.name}`);
      at.shares.add(shareOf(bed, e));
      at.own.add(classShare(e));
      byCard.set(card, at);
      e.gone = true;
    }
    const planted = [...byCard].filter(([, v]) => [...v.shares].every((s) => s === 0)).map(([card]) => card);
    const pushed = [...byCard].filter(([, v]) => [...v.shares].every((s) => s > 0)).map(([card]) => card);
    // Every card is one or the other: no card with a body planted and a body pushed.
    expect(planted.length + pushed.length).toBe(byCard.size);
    // The moves l.36 names that a body of the rosters plays are planted, each of them, and beside them the Ram
    // (the PICK of charger.ts: its lane is locked from the feet, l.205, l.207, l.208) and the Sapper's fuse
    // (l.280, "Once armed it stays rooted and targetable"; the lead's ruling en54: "rooted means no push moves
    // an armed Sapper"), and no other.
    const played = moves.filter((card) => byCard.has(card));
    expect(played.length).toBeGreaterThan(0);
    expect(moves).not.toContain(FUSE);
    expect([...planted].sort()).toEqual([...played, RAM, FUSE].sort());
    // The one move of l.36 no body carries as its own card is the land rule's (the Cantor's cardinal bolt).
    expect(moves.filter((card) => !byCard.has(card))).toEqual([GRID]);
    // Every other tell keeps the class's own share, whole.
    for (const card of pushed) expect([...byCard.get(card)!.shares].sort(), card).toEqual([...byCard.get(card)!.own].sort());
    expect(pushed.length).toBeGreaterThan(0);
    const count = (cards: string[]): number => cards.reduce((n, card) => n + byCard.get(card)!.bodies.length, 0);
    console.log(`BUILD-34 point 2: of ${rows.length} regular bodies of ${bed.data.tables.rosters.length} lands, planted in the tell ${count(planted)} bodies of ${planted.length} cards (${planted.map((c) => `${c.split(',')[0]} ${byCard.get(c)!.bodies.length}`).join('; ')}); the class's push kept in the tell by ${count(pushed)} bodies of ${pushed.length} cards (${pushed.map((c) => `${c.split(',')[0]} ${byCard.get(c)!.bodies.length}`).join('; ')})`);
  });

  it('the eighth move of l.36, the LA8 Cantor\'s cardinal bolt: a push written on every tick of its real tell moves neither the feet nor the aim', () => {
    const bed = makeBed();
    const land = FORMATION_CARRIERS.bolt;
    const code = bed.data.tables.rosters.find((r) => r.bodies.some((b) => b.name === land))!.code;
    bed.state.meta.level = { ...bed.state.meta.level, land: Number(code.replace(/\D/g, '')), level: 1 };
    const rider = bed.state.rider.pos;
    const e = bed.put(bodyId(bed.data, code, land), 'regular', { x: rider.x + (num(BOLT, 'rangeFrom_L') + num(BOLT, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    expect(cardOfBody(bed, e)).toBe(BOLT);
    const own = classShare(e);
    expect(shareOf(bed, e)).toBe(own);
    for (let i = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s')); i > 0 && e.act?.state !== 'tell'; i--) bed.step();
    expect(e.act?.state).toBe('tell');
    // The rule's own aim: a floor axis (the cardinal bolt).
    const aim = { x: keysOf(e).dx, y: keysOf(e).dy };
    expect(GRID_AXES.some((a) => a.x === aim.x && a.y === aim.y)).toBe(true);
    const at = { ...e.pos };
    let told = 0;
    while (e.act?.state === 'tell') {
      expect(shareOf(bed, e), 'in the tell').toBe(0);
      // The circle of a push asks the same share: nothing is left to wait on the body.
      enemies.push!(bed.state, bed.ctx, rider, bed.state.view.w, bed.data.number('control_push_cap_L'));
      expect(sharedStatus(e).push).toBeUndefined();
      // A writer that did not ask: the push is taken and moves nothing.
      const push = shove(bed, e);
      expect(Math.abs(push.x) + Math.abs(push.y)).toBeGreaterThan(0);
      bed.step();
      if (e.act?.state !== 'tell') break;
      expect(sharedStatus(e).push).toBeUndefined();
      expect(e.pos, 'the feet').toEqual(at);
      expect({ x: keysOf(e).dx, y: keysOf(e).dy }, 'the aim').toEqual(aim);
      told += 1;
    }
    expect(told).toBeGreaterThan(1);
  });
});
