// CONTRACT 3A3 (src/sim/contract/types.ts, EnemyForm, 'part'; A's three asks of the enemies of Dec 3, 2026;
// ENEMIES-elites.md l.538 to l.542, the Chime Caller's planted Chime-Staff): a part of the enemies' own names
// its holder in `parent`, never thinks, moves or touches, pays nothing, stands in no cap, and what lands on
// it is handed to its holder's hand; no health of its own takes it off the field. And contract 3A2:
// EnemyHit.shockSpent is copied to the event enemyHit as `smite` is.
// Every number here is the data's, the state's or one the test itself hands in and reads back.
import { afterEach, describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import type { DataId, Enemy, EnemyHit, SimEvent, Vec } from '../../../src/sim/contract/index';
import { bodyId, enemies, hostOf } from '../../../src/sim/enemies/index';
import { handOf } from '../../../src/sim/enemies/hands';
import type { Hand } from '../../../src/sim/enemies/frame';
import { num } from '../../../src/sim/enemies/reads';
import { makeBed } from './driver';
import type { Bed } from './driver';

const WEAPON = 'test.weapon' as DataId;
const graceOf = (bed: Bed): number => bed.ctx.ticks(settingNumber('arrival_grace_s'));

/** A holder that plays a hand (a Skirmisher), far from the rider's reach of touch, and the part it holds. */
function plant(bed: Bed, at?: Vec): { holder: Enemy; part: Enemy; hand: Hand } {
  const rider = bed.state.rider.pos;
  const heading = 'Single Bolt, Skirmisher';
  const holder = bed.put(bodyId(bed.data, 'LA1', 'Brigand Crossbowman'), 'regular', { x: rider.x + (num(heading, 'rangeFrom_L') + num(heading, 'range_L')) / 2, y: rider.y });
  const hand = handOf(holder);
  if (!hand) throw new Error('The holder plays no hand');
  const pos = at ?? { x: holder.pos.x, y: holder.pos.y + holder.radius * 4 };
  const part = enemies.spawn(bed.state, bed.ctx, { body: holder.body, form: 'part', pos, hpMult: 1, hp: null, slot: -1, parent: holder.id });
  bed.events.push(...bed.ctx.takeEvents());
  return { holder, part, hand };
}

function hitOn(e: Enemy, amount: number, more: Partial<EnemyHit> = {}): EnemyHit {
  return { enemyId: e.id, amount, crit: false, weapon: WEAPON, ...more };
}

const hitsOf = (events: readonly SimEvent[], id: number): Extract<SimEvent, { type: 'enemyHit' }>[] =>
  events.filter((ev): ev is Extract<SimEvent, { type: 'enemyHit' }> => ev.type === 'enemyHit' && ev.id === id);

/** The hands whose `partHit` a test wrote: put back as they were after each. */
const lent: Hand[] = [];
function lend(hand: Hand, partHit: NonNullable<Hand['partHit']>): void {
  hand.partHit = partHit;
  lent.push(hand);
}
afterEach(() => {
  for (const hand of lent.splice(0)) delete hand.partHit;
});

describe('a part of the enemies\' own (contract 3A3)', () => {
  it('names its holder, stands where it was planted, and never thinks, moves or touches', () => {
    const bed = makeBed();
    // Planted on the rider himself: where a body of the field would touch and attack.
    const { holder, part } = plant(bed, { ...bed.state.rider.pos });
    const at = { ...part.pos };
    expect(part.form).toBe('part');
    expect(part.owner).toBe('enemies');
    expect(part.parent).toBe(holder.id);
    expect(part.contact).toBe(false);
    expect(part.targetable).toBe(true);
    // A push laid on it is not taken (the share is 0), and no tick of the module moves it.
    expect(enemies.pushShare?.(bed.state, bed.ctx, part)).toBe(0);
    bed.step(graceOf(bed) + bed.ctx.ticks(num('Single Bolt, Skirmisher', 'tell_s')) + 1, () => {
      expect(part.contact).toBe(false);
      expect(part.pos).toEqual(at);
      expect(part.act).toBeUndefined();
      expect(bed.state.hazards.some((h) => h.ownerId === part.id)).toBe(false);
    });
    expect(part.gone).toBe(false);
    // The holder beside it is a body of the field as ever: it has begun its card.
    expect(holder.act).toBeDefined();
  });

  it('it is planted where it is asked, also where the field would move a body of the ground to a free place', () => {
    const bed = makeBed();
    // A field that finds every place taken and gives the next one over.
    const field = bed.ctx.modules.field as { freePlace?: (s: unknown, c: unknown, pos: Vec, r: number) => Vec };
    const was = field.freePlace;
    field.freePlace = (_s, _c, pos, r) => ({ x: pos.x + r, y: pos.y });
    try {
      const asked = { x: bed.state.rider.pos.x, y: bed.state.rider.pos.y + bed.state.view.h / 4 };
      const body = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { ...asked });
      expect(body.pos).toEqual({ x: asked.x + body.radius, y: asked.y });
      const part = enemies.spawn(bed.state, bed.ctx, { body: body.body, form: 'part', pos: { ...asked }, hpMult: 1, hp: null, slot: -1, parent: body.id });
      expect(part.pos).toEqual(asked);
    } finally {
      if (was) field.freePlace = was;
      else delete field.freePlace;
    }
  });

  it('a hit on it is handed to its holder\'s hand, which says what landed; its own health is never spent', () => {
    const bed = makeBed();
    const { holder, part, hand } = plant(bed);
    const hp = part.hp;
    const asked = hp + hp;
    const seen: { holder: number; part: number; amount: number; hit: EnemyHit }[] = [];
    // The hand lets half of what is asked land.
    lend(hand, (_s, _c, h, p, amount, hit) => {
      seen.push({ holder: h.id, part: p.id, amount, hit });
      return amount / 2;
    });
    const hit = hitOn(part, asked, { crit: true });
    const got = enemies.damage(bed.state, bed.ctx, hit);
    expect(seen).toEqual([{ holder: holder.id, part: part.id, amount: asked, hit }]);
    expect(got).toEqual({ dealt: asked / 2, killed: false });
    // More than its whole health was asked, and it stands with all of it.
    expect(part.hp).toBe(hp);
    expect(part.gone).toBe(false);
    expect(holder.hp).toBe(holder.maxHp);
    const told = hitsOf(bed.ctx.takeEvents(), part.id);
    expect(told.length).toBe(1);
    expect(told[0]!.amount).toBe(asked / 2);
    expect(told[0]!.crit).toBe(true);
    expect(told[0]!.weapon).toBe(WEAPON);
    expect(told[0]!.pos).toEqual(part.pos);
    expect(bed.state.stats.kills).toBe(0);
  });

  it('the share a module wrote on it (takenMult) stands before the hand; a hand that takes none: the whole is told', () => {
    const bed = makeBed();
    const { part, hand } = plant(bed);
    const share = settingNumber('rally_speed_classes_up') / (settingNumber('rally_speed_classes_up') + 1);
    part.takenMult = share;
    const amounts: number[] = [];
    lend(hand, (_s, _c, _h, _p, amount) => {
      amounts.push(amount);
      return amount;
    });
    expect(enemies.damage(bed.state, bed.ctx, hitOn(part, part.maxHp)).dealt).toBe(part.maxHp * share);
    expect(amounts).toEqual([part.maxHp * share]);
    delete hand.partHit;
    expect(enemies.damage(bed.state, bed.ctx, hitOn(part, part.maxHp))).toEqual({ dealt: part.maxHp * share, killed: false });
    expect(part.hp).toBe(part.maxHp);
  });

  it('a kill asked of it does nothing, and another body\'s blast leaves it', () => {
    const bed = makeBed();
    const { part } = plant(bed);
    enemies.kill(bed.state, bed.ctx, part.id, WEAPON);
    expect(part.gone).toBe(false);
    expect(part.hp).toBe(part.maxHp);
    expect(hostOf(bed.state, bed.ctx).hurt(part, 'Crushing', null)).toBe(false);
    expect(part.hp).toBe(part.maxHp);
    expect(bed.state.stats.kills).toBe(0);
    expect(bed.ctx.takeEvents().some((ev) => ev.type === 'enemyKilled')).toBe(false);
    expect(bed.calls.drops).toEqual([]);
  });

  it('it leaves with its holder: no kill, no reward, whether the holder is killed or removed', () => {
    for (const how of ['kill', 'remove'] as const) {
      const bed = makeBed();
      const { holder, part } = plant(bed);
      const other = plant(bed);
      if (how === 'kill') enemies.kill(bed.state, bed.ctx, holder.id, WEAPON);
      else enemies.remove(bed.state, bed.ctx, holder.id, 'withdrawn');
      expect(part.gone).toBe(true);
      expect(part.targetable).toBe(false);
      // Another holder's part stands.
      expect(other.part.gone).toBe(false);
      const events = bed.ctx.takeEvents();
      expect(events.some((ev) => ev.type === 'enemyKilled' && ev.id === part.id)).toBe(false);
      expect(bed.calls.drops.some((d) => d.id === part.id)).toBe(false);
      expect(bed.state.stats.kills).toBe(how === 'kill' ? 1 : 0);
      const left = bed.state.departed.find((d) => d.enemyId === part.id);
      expect(left?.credit).toBe(false);
    }
  });

  it('cleared on screen at a boss warning, it leaves nothing on the ground; a body of the field does', () => {
    const bed = makeBed();
    const { holder, part } = plant(bed);
    enemies.remove(bed.state, bed.ctx, part.id, 'clearedOnScreen');
    expect(part.gone).toBe(true);
    expect(bed.calls.drops).toEqual([]);
    enemies.remove(bed.state, bed.ctx, holder.id, 'clearedOnScreen');
    expect(bed.calls.drops).toEqual([{ id: holder.id, credit: false }]);
  });

  it('it stands in no cap: a child is born though the field\'s cap is its bodies and one', () => {
    const bed = makeBed();
    const { holder, part } = plant(bed);
    const host = hostOf(bed.state, bed.ctx);
    const swarm = bodyId(bed.data, 'LA1', 'Boar Raider');
    const place = { x: holder.pos.x, y: holder.pos.y - holder.radius * 4 };
    // The cap is the holder alone: no room.
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: 1, event: 1 };
    expect(host.spawnChild(swarm, place, null)).toBeNull();
    // Room for one more: the part beside the holder takes none of it.
    bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: 2, event: 2 };
    expect(part.gone).toBe(false);
    expect(host.spawnChild(swarm, place, null)).not.toBeNull();
  });

  it('the far removal never takes it', () => {
    const bed = makeBed();
    const { part } = plant(bed);
    const view = bed.state.view;
    const far = view.w + view.h + settingNumber('despawn_far_margin_L');
    part.pos = { x: view.x + far, y: view.y };
    part.prev = { ...part.pos };
    // A body of the field put there is taken; the part is not.
    const body = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: view.x - far, y: view.y });
    bed.step(bed.ctx.ticks(settingNumber('despawn_far_delay_s')) + 2);
    expect(body.gone).toBe(true);
    expect(part.gone).toBe(false);
    expect(bed.state.enemies.includes(part)).toBe(true);
  });
});

describe('EnemyHit.shockSpent (contract 3A2)', () => {
  it('is copied to the event enemyHit when true, and is absent when it is not', () => {
    const bed = makeBed();
    const e = bed.put(bodyId(bed.data, 'LA1', 'Boar Raider'), 'regular', { x: bed.state.rider.pos.x + settingNumber('despawn_far_margin_L'), y: bed.state.rider.pos.y });
    const part = plant(bed).part;
    bed.ctx.takeEvents();
    const small = e.maxHp / 4;
    for (const target of [e, part]) {
      enemies.damage(bed.state, bed.ctx, hitOn(target, small, { shockSpent: true }));
      enemies.damage(bed.state, bed.ctx, hitOn(target, small));
      const told = hitsOf(bed.ctx.takeEvents(), target.id);
      expect(told.length).toBe(2);
      expect(told[0]!.shockSpent).toBe(true);
      expect('shockSpent' in told[1]!).toBe(false);
    }
  });
});
