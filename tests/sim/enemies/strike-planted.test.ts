// work/OWED.md O708, the strike's half. The manager's BUILD-34 point 2 (Dec 3, 2026, 2:20 PM MT), as
// src/sim/enemies/index.ts quotes it at `planted`: "a push moves no regular through the tell and the strike
// of the moves l.36 names, the close strikes and the shots whose wind-up is the warning"; BALANCE-build.md
// l.112: "A pose written as planted has zero movement". The tell's half is held, the whole roster body by
// body, by tests/sim/enemies/tell-planted.test.ts; this file asks the same roster the same question in the
// strike. The moves l.36 names are the data's own, read as that file reads them: the cards of the behaviours
// whose ground mark is none for a regular (attackCards, groundMark.regularNone).
// PICK (the ruling's word "the strike" is taken as the stage the hands and the module call `strike`, the
// source's pose of the card, as the tell is the stage `tell`): to undo, the owner's line that the ruling
// names the tell alone for a shot, and this file goes.
// No number of the game is typed: every share is the class's own by its name in the data.
import { describe, expect, it } from 'vitest';
import { attackCards, proseNumber } from '../../../src/data/index';
import { sharedStatus } from '../../../src/sim/contract/index';
import type { Enemy } from '../../../src/sim/contract/index';
import { keysOf } from '../../../src/sim/enemies/hand';
import { handOf } from '../../../src/sim/enemies/hands';
import { bodyDef, bodyId, enemies } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

/** The set of the regulars' cards in the data (src/sim/enemies/reads.ts reads the same). */
const SET = 'behaviours';
const TELL = 'tell';
const STRIKE = 'strike';
const BOLT = 'Single Bolt, Skirmisher';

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

describe('BUILD-34 point 2, the strike: no push moves a regular through the strike of a move l.36 names (work/OWED.md O708)', () => {
  it('the whole roster, body by body: none of a push in the strike of a move l.36 names, as in its tell', () => {
    const bed = makeBed();
    const moves = named();
    expect(moves.length).toBeGreaterThan(0);
    const faults: string[] = [];
    const asked = new Set<string>();
    for (const row of regulars(bed)) {
      const e = bed.put(bodyId(bed.data, row.land, row.name), 'regular', { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y });
      const card = cardOfBody(bed, e);
      if (moves.includes(card)) {
        asked.add(card);
        // The control: before a stage the class's own share, and none in the tell (tell-planted.test.ts).
        expect(shareOf(bed, e), `${row.land} ${row.name}: before its tell`).toBe(classShare(e));
        keysOf(e).st = TELL;
        expect(shareOf(bed, e), `${row.land} ${row.name}: in its tell`).toBe(0);
        // The strike as the module and every hand write it (hand.ts, enter): the stage, which is all the share reads.
        keysOf(e).st = STRIKE;
        const share = shareOf(bed, e);
        if (share !== 0) faults.push(`${row.land} ${row.name} (${card}): a share of ${share} of a push in its strike`);
      }
      e.gone = true;
    }
    // More than one move of l.36 is asked: the list is not one card alone.
    expect(asked.size).toBeGreaterThan(1);
    expect(faults, `the bodies a push moves in the strike of a move l.36 names (${faults.length} of the roster's, cards asked: ${[...asked].join('; ')}):\n${faults.join('\n')}\n`).toEqual([]);
  });

  it('played: a push written on every tick of the real strike of a shot l.36 names leaves the feet where the tell left them', () => {
    const probe = makeBed();
    // The shot l.36 names first (tell-planted.test.ts and build26.test.ts name the card by the same heading),
    // and the first body of the rosters whose own card it is.
    expect(named()).toContain(BOLT);
    const row = regulars(probe).find((r) => {
      const p = probe.put(bodyId(probe.data, r.land, r.name), 'regular', { x: 0, y: 0 });
      const card = cardOfBody(probe, p);
      p.gone = true;
      return card === BOLT;
    });
    expect(row).toBeDefined();
    const bed = makeBed();
    const rider = bed.state.rider.pos;
    const card = BOLT;
    const e = bed.put(bodyId(bed.data, row!.land, row!.name), 'regular', { x: rider.x + (num(card, 'rangeFrom_L') + num(card, 'range_L')) / 2, y: rider.y });
    e.slowMult = 0;
    for (let i = bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(bed.data.number('despawn_far_delay_s')); i > 0 && e.act?.state !== TELL; i--) bed.step();
    expect(e.act?.state, `${row!.land} ${row!.name}: its tell`).toBe(TELL);
    for (let i = bed.ctx.ticks(num(card, 'tell_s')); i >= 0 && e.act?.state === TELL; i--) bed.step();
    expect(e.act?.state, `${row!.land} ${row!.name}: its strike`).toBe(STRIKE);
    const at = { ...e.pos };
    const d = bed.data.number('control_push_cap_L');
    let struck = 0;
    const moved: string[] = [];
    for (let i = bed.ctx.ticks(num(card, 'strike_s')); i >= 0 && e.act?.state === STRIKE; i--) {
      // A push written as a weapon writes it (SharedStatus.push), across the way the body looks.
      sharedStatus(e).push = { x: 0 - keysOf(e).fy * d, y: keysOf(e).fx * d, tick: bed.state.clock.tick };
      bed.step();
      if (e.act?.state !== STRIKE) break;
      struck += 1;
      if (e.pos.x !== at.x || e.pos.y !== at.y) moved.push(`tick ${struck} of the strike: the feet at ${e.pos.x}, ${e.pos.y}`);
    }
    expect(struck).toBeGreaterThan(0);
    expect(moved, `${row!.land} ${row!.name} (${card}), planted at ${at.x}, ${at.y} when its strike began, moved by a push in the strike:\n${moved.join('\n')}\n`).toEqual([]);
  });
});
