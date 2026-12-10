// A summon at the device's cap (the manager's BUILD-53, point 10, as the lead told it on Dec 4, 2026, 8:47 AM
// MT: "addendum 023 rule 1 reaches every birth told by a circle, a regular's Raise included. (a) The clamp
// takes the cap's room as one more term; where there is no room the cast is skipped. (b) THE PROMISE IS OF
// THE BIRTH: the count told is the count born (told places count as taken from the tell on) ... (d) A caster
// killed in its tell ends the cast"). The plan: kit/addenda/023, rule 1, "No warning is shown for a body that
// is not born"; game-plan/ENEMIES-behaviours.md l.366, "skip if cap or spawn budget is full, or use fewer
// valid positions"; l.369, "the pending cast does not" remain when the caster dies.
//
// The real module (./driver, makeBed) and its Host (hostOf): the two words `births` and `promise`, and the
// regular Summoner's Raise that speaks them. The cap a child is held to is the state's row
// (src/sim/enemies/index.ts, spawnChild); a test sets that row's count to the bodies that stand and the room
// it speaks of, so the rule is read of the room whatever the row's own count is. Every other number is a
// card's measure by its name or a count of the test's own bodies.
import { describe, expect, it } from 'vitest';
import type { Enemy, Hazard, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/bodies';
import { keysOf } from '../../../src/sim/enemies/hand';
import { enemies, hostOf } from '../../../src/sim/enemies/index';
import { num } from '../../../src/sim/enemies/reads';
import { swarmBody } from '../../../src/sim/enemies/summoner';
import { RIDE_LIMIT_MS, makeBed } from './driver';
import type { Bed } from './driver';

const RAISE = 'Raise, Summoner';
const HEXER = { land: 'LA2', name: 'Coven Hexer' };
const CUE = 'summoner.cue';

/** The bodies the cap counts (src/sim/enemies/index.ts, spawnChild: the enemies' own, not gone, no part). */
const standing = (bed: Bed): number => bed.state.enemies.filter((o) => o.owner === 'enemies' && !o.gone && o.form !== 'part').length;
/** The device's cap leaves this many places beyond the bodies that stand now. */
const leave = (bed: Bed, room: number): void => {
  bed.state.meta.capRow = { ...bed.state.meta.capRow, ordinary: standing(bed) + room };
};
const cues = (bed: Bed, e: Enemy): Hazard[] => bed.state.hazards.filter((h) => h.ownerId === e.id && h.own['hand'] === CUE && h.phase !== 'spent');
const placeOf = (h: Hazard): Vec => (h.shape.kind === 'circle' ? { x: h.shape.x, y: h.shape.y } : { x: NaN, y: NaN });
const childrenOf = (bed: Bed, e: Enemy): Enemy[] => bed.state.enemies.filter((o) => !o.gone && o.ai['parent'] === e.id);
const beats = (bed: Bed, e: Enemy): number => bed.events.filter((ev) => ev.type === 'enemyBeat' && ev.id === e.id && ev.beat === 'summon').length;

/** A Summoner with the rider in the middle of its Raise's band, at `dy` aside of the first one's line. */
function caster(bed: Bed, dy = 0): Enemy {
  const rider = bed.state.rider.pos;
  const mid = (num(RAISE, 'rangeFrom_L') + num(RAISE, 'range_L')) / 2;
  return bed.put(bodyId(bed.data, HEXER.land, HEXER.name), 'regular', { x: rider.x - mid, y: rider.y + dy });
}

/** The longest a Summoner that may cast walks before it does: its arrival and one cooldown, twice over. */
const patience = (bed: Bed): number => (1 + 1) * (bed.ctx.ticks(bed.data.number('arrival_grace_s')) + bed.ctx.ticks(num(RAISE, 'cooldown_s')));

/** Step until the body's tell begins; false when it never does in its patience. */
function toTell(bed: Bed, e: Enemy): boolean {
  for (let i = 0; i < patience(bed); i++) {
    if (keysOf(e).st === 'tell') return true;
    bed.step();
  }
  return keysOf(e).st === 'tell';
}

/** Step the tell out: to the tick the cast's bodies are born on. */
const toBirth = (bed: Bed): void => bed.step(bed.ctx.ticks(num(RAISE, 'tell_s')));

describe('Host.births and Host.promise: the room of a cast under the cap', () => {
  it('births answers the legal sites the cap has room for, the first of them in the asker\'s order, and takes nothing; promise takes them until it is called again', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const a = caster(bed);
    const b = caster(bed, num(RAISE, 'sideSpot_L'));
    const host = hostOf(bed.state, bed.ctx);
    const child = swarmBody(bed.ctx, a.body);
    const sites: Vec[] = [{ x: a.pos.x, y: a.pos.y + 1 }, { x: a.pos.x, y: a.pos.y + 1 + 1 }, { x: a.pos.x, y: a.pos.y + 1 + 1 + 1 }];
    // Room for every site: all of them, in order; asked twice, the same (nothing was taken).
    leave(bed, sites.length);
    expect(host.births!(a, child, sites)).toEqual(sites);
    expect(host.births!(a, child, sites)).toEqual(sites);
    // Room for two of three: the first two, never none because the three do not fit.
    leave(bed, 1 + 1);
    expect(host.births!(a, child, sites)).toEqual(sites.slice(0, 1 + 1));
    // No room: none.
    leave(bed, 0);
    expect(host.births!(a, child, sites)).toEqual([]);
    expect(host.promise!(a, child, sites)).toEqual([]);
    // A promise takes its room from every other caster, and not from its own next ask.
    leave(bed, sites.length);
    expect(host.promise!(a, child, sites.slice(0, 1 + 1))).toEqual(sites.slice(0, 1 + 1));
    expect(host.births!(b, child, sites)).toEqual(sites.slice(0, 1));
    expect(host.births!(a, child, sites)).toEqual(sites);
    // A new promise takes the old one's place; an empty one ends it.
    expect(host.promise!(a, child, sites.slice(0, 1))).toEqual(sites.slice(0, 1));
    expect(host.births!(b, child, sites)).toEqual(sites.slice(0, 1 + 1));
    expect(host.promise!(a, child, [])).toEqual([]);
    expect(host.births!(b, child, sites)).toEqual(sites);
  });

  it('a child no caster promised is not born in the room a promise holds; a promised one is, and spends its promise', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const a = caster(bed);
    const host = hostOf(bed.state, bed.ctx);
    const child = swarmBody(bed.ctx, a.body);
    const sites: Vec[] = [{ x: a.pos.x, y: a.pos.y + 1 }, { x: a.pos.x, y: a.pos.y + 1 + 1 }];
    const other: Vec = { x: a.pos.x, y: a.pos.y - 1 };
    leave(bed, sites.length + 1);
    expect(host.promise!(a, child, sites)).toEqual(sites);
    // One place is left beyond the promise: one unpromised child takes it, the next is refused.
    expect(host.spawnChild(child, other, null)).not.toBeNull();
    expect(host.spawnChild(child, { x: other.x, y: other.y - 1 }, null)).toBeNull();
    // The promised two are born, each at its place.
    const born = sites.map((p) => host.spawnChild(child, p, a));
    expect(born.map((c) => (c === null ? null : { ...c.pos }))).toEqual(sites);
    // The promise is spent: a third child of the caster is held to the cap as any other.
    expect(host.spawnChild(child, { x: a.pos.x + 1, y: a.pos.y }, a)).toBeNull();
    expect(host.births!(a, child, sites)).toEqual([]);
  });
});

describe('enemies.promisedBirths, the contract\'s word for the director (R97; src/sim/contract/modules.ts)', () => {
  it('counts the births the casts that stand have promised and not yet borne, one a place: less by a birth, by a cast its caster ends and by a caster gone', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const a = caster(bed);
    const b = caster(bed, num(RAISE, 'sideSpot_L'));
    const host = hostOf(bed.state, bed.ctx);
    const child = swarmBody(bed.ctx, a.body);
    const ofA: Vec[] = [{ x: a.pos.x, y: a.pos.y + 1 }, { x: a.pos.x, y: a.pos.y + 1 + 1 }, { x: a.pos.x, y: a.pos.y + 1 + 1 + 1 }];
    const ofB: Vec[] = [{ x: b.pos.x - 1, y: b.pos.y }, { x: b.pos.x - 1 - 1, y: b.pos.y }];
    leave(bed, ofA.length + ofB.length);
    const count = (): number | undefined => enemies.promisedBirths?.(bed.state);
    expect(count()).toBe(0);
    expect(host.promise!(a, child, ofA)).toEqual(ofA);
    expect(count()).toBe(ofA.length);
    expect(host.promise!(b, child, ofB)).toEqual(ofB);
    expect(count()).toBe(ofA.length + ofB.length);
    // A birth: the place it was told is no longer promised.
    expect(host.spawnChild(child, ofA[0]!, a)).not.toBeNull();
    expect(count()).toBe(ofA.length - 1 + ofB.length);
    // The caster ends its cast itself.
    expect(host.promise!(b, child, [])).toEqual([]);
    expect(count()).toBe(ofA.length - 1);
    // The caster is gone.
    enemies.remove(bed.state, bed.ctx, a.id, 'silent');
    expect(count()).toBe(0);
  });
});

describe('Raise, Summoner, at the device\'s cap (BUILD-53, 10)', () => {
  it('on a field with room the count told is the count born, each at its circle, and the beat is said once', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = caster(bed);
    expect(toTell(bed, e)).toBe(true);
    const told = cues(bed, e).map(placeOf);
    expect(told.length).toBeGreaterThan(1);
    toBirth(bed);
    expect(childrenOf(bed, e).map((c) => ({ ...c.pos }))).toEqual(told);
    expect(beats(bed, e)).toBe(1);
  });

  it('with no room at the cap the cast is skipped: no circle is laid, nothing is born, no beat is said (10 a)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = caster(bed);
    leave(bed, 0);
    let circles = 0;
    let began = false;
    bed.step(patience(bed), () => {
      circles += cues(bed, e).length;
      began ||= keysOf(e).st !== 'move';
    });
    expect(began).toBe(false);
    expect(circles).toBe(0);
    expect(childrenOf(bed, e)).toEqual([]);
    expect(beats(bed, e)).toBe(0);
    // Room opens: it casts.
    leave(bed, 1);
    expect(toTell(bed, e)).toBe(true);
  });

  it('with room at the cap for one body, one circle is told and one body is born at it (10 a, b)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = caster(bed);
    leave(bed, 1);
    expect(toTell(bed, e)).toBe(true);
    const told = cues(bed, e).map(placeOf);
    expect(told.length).toBe(1);
    toBirth(bed);
    expect(childrenOf(bed, e).map((c) => ({ ...c.pos }))).toEqual(told);
    expect(beats(bed, e)).toBe(1);
  });

  it('the places told are taken from the tell on: no other child is born in them, and the count told is born (10 b)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = caster(bed);
    expect(toTell(bed, e)).toBe(true);
    const told = cues(bed, e).map(placeOf);
    leave(bed, told.length);
    // In the tell, a child no caster promised (a brood's, an elite's) asks for a place: the cap has none.
    const host = hostOf(bed.state, bed.ctx);
    expect(host.spawnChild(swarmBody(bed.ctx, e.body), { x: e.pos.x, y: e.pos.y - 1 }, null)).toBeNull();
    toBirth(bed);
    expect(childrenOf(bed, e).map((c) => ({ ...c.pos }))).toEqual(told);
    // The cast over, its promise is spent: the cap is full, and it holds no room back.
    expect(standing(bed)).toBe(bed.state.meta.capRow.ordinary);
    expect(host.births!(e, swarmBody(bed.ctx, e.body), told)).toEqual([]);
  });

  it('a caster killed in its tell ends the cast: its circles go, nothing is born, and its room is free again (10 d)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = caster(bed);
    const other = caster(bed, 0 - (1 + 1) * num(RAISE, 'range_L'));
    expect(toTell(bed, e)).toBe(true);
    const told = cues(bed, e).map(placeOf);
    leave(bed, told.length);
    const host = hostOf(bed.state, bed.ctx);
    const child = swarmBody(bed.ctx, e.body);
    expect(host.births!(other, child, told)).toEqual([]);
    enemies.damage(bed.state, bed.ctx, { enemyId: e.id, amount: e.hp, weapon: bed.state.meta.start.loadout.starter, crit: false });
    bed.step();
    expect(e.gone).toBe(true);
    expect(cues(bed, e)).toEqual([]);
    // The dead body's place under the cap is free too: the room is the told count and one.
    expect(host.births!(other, child, told)).toEqual(told);
    toBirth(bed);
    expect(childrenOf(bed, e)).toEqual([]);
    expect(beats(bed, e)).toBe(0);
  });

  it('a solid that rises on a told place in the tell: the child is born at the field\'s nearest free place, and the count told is born (10 c, the pick)', { timeout: RIDE_LIMIT_MS }, () => {
    const bed = makeBed();
    const e = caster(bed);
    expect(toTell(bed, e)).toBe(true);
    const told = cues(bed, e).map(placeOf);
    expect(told.length).toBeGreaterThan(1);
    // The field's answer from now on: the first told place is taken, the nearest free one lies a step aside.
    const first = told[0]!;
    const aside: Vec = { x: first.x - 1, y: first.y };
    const field = bed.ctx.modules.field;
    const was = field.freePlace;
    field.freePlace = (state, ctx, pos, radius) => (pos.x === first.x && pos.y === first.y ? aside : was?.(state, ctx, pos, radius) ?? pos);
    toBirth(bed);
    expect(childrenOf(bed, e).map((c) => ({ ...c.pos }))).toEqual([aside, ...told.slice(1)]);
    expect(beats(bed, e)).toBe(1);
  });
});
