// Two seams asked by the first cards agent (SIGNS A, Dec 3, 2026, 5:59 PM MT), and the roles' word of a
// loop word's kit card (the boss agent's ask of 3:19 PM MT):
//  (a) a joint at the Rookery Call's strike end, before its recovery (LA4-scorched-wastes.md l.124 "wingbeat
//      takeoff", l.128 "the instant the 3 L Shockwave ring finishes");
//  (b) `beatLaid`: the role's word to the signature on the tick a beat is laid;
//  (c) `Role.cardOf`: the kit card a word of the loop belongs to.
// The signature is the test's own (no land's card): its seconds and lengths are stand-ins of the test, no
// number of the game. Every expected number of the game is read from the data.
import { describe, expect, it, vi } from 'vitest';
// THE TIME LIMIT of every test of this file that names none of its own, in milliseconds: a named number of
// the file's own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT, and his word of 3:17 AM MT: no test file
// stands on vitest's own 5,000). Its ground: such a test rides a fixture, well under a second alone, and a
// whole run on two cores has made a file many times slower. No number of the game.
const FILE_MS = 60_000;
vi.setConfig({ testTimeout: FILE_MS });
import { kitCard, kitCardNumber } from '../../../src/data/index';
import type { Enemy, Shape, Vec } from '../../../src/sim/contract/index';
import type { Beat, BeatEnd, BeatNow, BeatSeams, BeatsOwn, Joint } from '../../../src/sim/boss/beat';
import { bombardier } from '../../../src/sim/boss/bombardier';
import { marksman } from '../../../src/sim/boss/marksman';
import { ownOf } from '../../../src/sim/boss/role';
import type { Frame, LoopOwn, Role, RoleName, Signature } from '../../../src/sim/boss/role';
import { runner } from '../../../src/sim/boss/runner';
import { skylord, skylordKit, skylordOwn } from '../../../src/sim/boss/skylord';
import type { SkylordSeams } from '../../../src/sim/boss/skylord';
import { warlord } from '../../../src/sim/boss/warlord';
import { fightOf, phaseLog, rideTo, roleFixture, tick, ticks, until } from './role-helpers';
import type { RoleFixture } from './role-helpers';

type F = RoleFixture;

/** The test's own seconds and lengths: stand-ins, no number of the game. */
const T = { tell: 1 / 2, strike: 1 / 4, recovery: 1 / 4, open: 1 };
const R = 3 / 8;
const NEUTRAL: Shape = { kind: 'circle', x: 0, y: 0, r: R / 2 };
const END: BeatEnd = { openS: T.open, coins: 0, skip: 0, slowTo: null };

const sign = <S>(role: RoleName, seams: S): Signature<S> => ({ land: fightOf(role, false).land, role, name: 'a test', key: 'test', seams });
const bag = (f: F) => ownOf<LoopOwn & BeatsOwn>(f.fight, f.role.key);
const extra = (f: F) => f.data.number('boss_first_loop_extra_tell_s');

/** The test's beat: a danger mark at the body, a neutral mark, in the place of what was about to begin. */
function beatOf(body: Enemy, over: Partial<Beat> = {}): Beat {
  return {
    name: 'B',
    marks: [{ shape: { kind: 'circle', x: body.pos.x, y: body.pos.y, r: R }, class: 'Hit' }, { shape: NEUTRAL, class: null }],
    clearOf: null, tellS: T.tell, strikeS: T.strike, recoveryS: T.recovery, openS: 0, instead: true, by: body.id, face: null, helpers: null,
    ...over,
  };
}

/** The wingbeats of the test: no danger mark, no tell of its own and no strike; its recovery is its whole time. */
const liftOf = (body: Enemy, over: Partial<Beat> = {}): Beat =>
  beatOf(body, { marks: [{ shape: NEUTRAL, class: null }], tellS: 0, strikeS: 0, ...over });

describe('the joint at the Rookery Call\'s strike end (LA4-scorched-wastes.md l.124, l.128)', () => {
  const own = (f: F) => skylordOwn(f.fight);
  const land = fightOf('Skylord', false).land;

  function make(seams: SkylordSeams): F {
    const f = roleFixture((frame) => skylord(frame, [sign('Skylord', seams)]), 'Skylord');
    f.answer = () => true;
    return f;
  }

  /** Runs to the tick the first cry's strike ends; the shriek's hazard, and the tick. */
  function toCryEnd(f: F) {
    until(f, () => own(f).phase === 'strike' && own(f).attack === 'call', 'the cry\'s strike');
    const shriek = f.state.hazards.find((h) => h.id === own(f).hazard)!;
    expect(shriek.phase).toBe('live');
    until(f, () => !(own(f).phase === 'strike' && own(f).attack === 'call'), 'the strike\'s end');
    expect(shriek.phase).toBe('spent');
    return { shriek, at: f.state.clock.tick };
  }

  const recoveryTicks = (f: F) => f.ctx.ticks(skylordKit(f.data, land).call.recoveryS);

  it('is asked on the tick the shriek ends, with the word `recovery` and the call as the last; with no beat the kit\'s recovery runs its seconds, it takes off and the land\'s rest follows, tick for tick as with no signature', () => {
    const joints: (Joint & { tick: number })[] = [];
    const f = make({
      beat(state, _ctx, _fight, _body, joint) {
        joints.push({ ...joint, tick: state.clock.tick });
        return null;
      },
    });
    toCryEnd(f);
    const o = own(f);
    expect(o).toMatchObject({ phase: 'recovery', attack: 'call', air: 'ground' });
    const asked = joints[joints.length - 1]!;
    expect(asked).toEqual({ next: 'recovery', last: 'call', nth: 1, step: o.step, loop: o.loop, tick: o.from });
    expect(o.until - o.from).toBe(recoveryTicks(f));
    ticks(f, recoveryTicks(f) - 1);
    expect(o.phase).toBe('recovery');
    tick(f);
    expect(o).toMatchObject({ phase: 'rest', air: 'air' });
    expect(joints[joints.length - 1]).toMatchObject({ next: 'rest', last: 'call' });

    // The plain kit is untouched by the joint: the same phases for the same ticks through a whole loop.
    const asks = make({ beat: () => null });
    const plain = roleFixture((frame) => skylord(frame, []), 'Skylord');
    plain.answer = () => true;
    expect(phaseLog(asks, () => own(asks).loop >= 1)).toEqual(phaseLog(plain, () => own(plain).loop >= 1));
  });

  it('a beat in the recovery\'s place is laid on that tick, the Skylord on the ground through it; the kit\'s recovery is not played; at the beat\'s end it takes off and the land\'s rest follows', () => {
    const joints: Joint[] = [];
    const f = make({
      beat(_state, _ctx, _fight, body, joint) {
        joints.push({ ...joint });
        return joint.next === 'recovery' && joint.last !== 'B' ? liftOf(body) : null;
      },
    });
    const { at } = toCryEnd(f);
    const o = own(f);
    expect(o).toMatchObject({ phase: 'beat', attack: 'B', air: 'ground' });
    expect(o.inter).toMatchObject({ part: 'tell', name: 'B', began: at, next: 'recovery', instead: true, neutral: [NEUTRAL] });
    // No tell of its own but the first loop's (l.146), no strike: then its recovery, the wingbeats.
    ticks(f, f.ctx.ticks(extra(f)));
    expect(o.inter).toMatchObject({ part: 'recovery' });
    expect(o.from).toBe(at + f.ctx.ticks(extra(f)));
    expect(o.until - o.from).toBe(f.ctx.ticks(T.recovery));
    ticks(f, f.ctx.ticks(T.recovery) - 1);
    expect(o).toMatchObject({ phase: 'beat', air: 'ground' });
    tick(f);
    expect(o).toMatchObject({ phase: 'rest', air: 'air' });
    expect(o.inter).toBeNull();
    expect(o.played).toMatchObject({ call: 1, B: 1 });
    expect(joints[joints.length - 1]).toEqual({ next: 'rest', last: 'B', nth: 1, step: o.step, loop: o.loop });
    // The rest is the land's own, whole.
    expect(o.until - o.from).toBe(f.ctx.ticks(skylordKit(f.data, land).restS));
  });

  it('a beat before the recovery (instead false): the kit\'s recovery is played whole after it, its joint asked again with the beat as the last', () => {
    const joints: Joint[] = [];
    const f = make({
      beat(_state, _ctx, _fight, body, joint) {
        joints.push({ ...joint });
        return joint.next === 'recovery' && joint.last !== 'B' ? liftOf(body, { instead: false }) : null;
      },
    });
    toCryEnd(f);
    const o = own(f);
    expect(o.inter).toMatchObject({ name: 'B', next: 'recovery', instead: false });
    until(f, () => o.phase !== 'beat', 'the beat\'s end');
    expect(o).toMatchObject({ phase: 'recovery', attack: 'call', air: 'ground' });
    expect(joints[joints.length - 1]).toEqual({ next: 'recovery', last: 'B', nth: 1, step: o.step, loop: o.loop });
    expect(o.until - o.from).toBe(recoveryTicks(f));
    ticks(f, recoveryTicks(f));
    expect(o).toMatchObject({ phase: 'rest', air: 'air' });
  });

  it('a beat that skips: the recovery is left out, and on the tick the shriek ends it has taken off into the land\'s rest', () => {
    const f = make({ beat: (_s, _c, _f, body, joint) => (joint.next === 'recovery' ? beatOf(body, { skip: true }) : null) });
    const { at } = toCryEnd(f);
    const o = own(f);
    expect(o).toMatchObject({ phase: 'rest', air: 'air', from: at });
    expect(o.played).toMatchObject({ call: 1 });
    expect(o.played).not.toHaveProperty('B');
  });

  it('a beat with no way out of its danger mark is not laid there: the kit\'s recovery runs; with elsePlain no plain attack is played in a recovery\'s place', () => {
    const f = make({ beat: (_s, _c, _f, body, joint) => (joint.next === 'recovery' ? beatOf(body, { elsePlain: true }) : null) });
    f.answer = (marks) => !marks.some((m) => m.kind === 'circle' && m.r === R);
    toCryEnd(f);
    expect(own(f)).toMatchObject({ phase: 'recovery', attack: 'call' });
    expect(f.state.hazards.filter((h) => h.attack === 'B')).toHaveLength(0);
    expect(own(f).played).toMatchObject({ call: 1 });
    expect(own(f).played).not.toHaveProperty('B');
  });

  it('an answer that waited through the cry (a hit in its tell) is played at this joint: it stands open on the ground from the tick the shriek ends, and the kit\'s recovery follows the stand', () => {
    const seams: SkylordSeams = {};
    const f = make(seams);
    until(f, () => own(f).phase === 'tell' && own(f).attack === 'call', 'the cry\'s tell');
    seams.hit = () => END;
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    seams.hit = undefined;
    expect(own(f).queued).toEqual(END);
    const { at } = toCryEnd(f);
    const o = own(f);
    expect(o.queued).toBeNull();
    expect(o).toMatchObject({ phase: 'beat', air: 'ground' });
    expect(o.inter).toMatchObject({ part: 'stand', next: 'recovery', instead: false, began: at });
    expect(f.fight.open).toBe(true);
    expect(f.fight.openUntil).toBe(at + f.ctx.ticks(T.open));
    ticks(f, f.ctx.ticks(T.open));
    expect(f.fight.open).toBe(false);
    expect(o).toMatchObject({ phase: 'recovery', attack: 'call', air: 'ground' });
    expect(o.until - o.from).toBe(recoveryTicks(f));
    ticks(f, recoveryTicks(f));
    expect(o).toMatchObject({ phase: 'rest', air: 'air' });
  });
});

interface Case {
  name: RoleName;
  /** The first attack of its loop, in the role's own word. */
  first: string;
  make(seams: BeatSeams): (frame: Frame) => Role;
}

const CASES: Case[] = [
  { name: 'Skylord', first: 'drop', make: (seams) => (frame) => skylord(frame, [sign('Skylord', seams)]) },
  { name: 'Warlord', first: 'call', make: (seams) => (frame) => warlord(frame, [sign('Warlord', seams)]) },
  { name: 'Runner', first: 'caltrop', make: (seams) => (frame) => runner(frame, [sign('Runner', seams)]) },
];

describe.each(CASES)('beatLaid, the $name\'s word on the tick a beat is laid', (c) => {
  type Heard = { now: BeatNow; tick: number; phase: string; marks: number; steps: number };

  /** A role whose signature writes down every word of beatLaid, and how many ticks of the beat were stepped before it. */
  function fixture(seams: BeatSeams): { f: F; heard: Heard[] } {
    const heard: Heard[] = [];
    let steps = 0;
    const all: BeatSeams = {
      ...seams,
      beatTick(state, ctx, fight, body, now) {
        steps += 1;
        return seams.beatTick?.(state, ctx, fight, body, now) ?? null;
      },
      beatLaid(state, _ctx, fight, _body, now) {
        const o = ownOf<LoopOwn & BeatsOwn>(fight, f.role.key);
        heard.push({ now: { ...now }, tick: state.clock.tick, phase: o.phase, marks: state.hazards.filter((h) => h.attack === now.name && h.phase === 'tell').length, steps });
      },
    };
    // The seams a test sets later (hit) are read through the test's own object.
    Object.defineProperty(all, 'hit', { get: () => seams.hit, enumerable: true });
    const f: F = roleFixture(c.make(all), c.name);
    f.answer = () => true;
    return { f, heard };
  }

  /**
   * Run until a thing holds. Before the Skylord and the Warlord the rider stands; he chases the Runner (he
   * rides where it rode a few ticks ago, nearer than every card's range), so that its cards' When hold.
   */
  const trails = new Map<F, Vec[]>();
  function run(f: F, holds: () => boolean, what: string): void {
    const trail = trails.get(f) ?? [];
    trails.set(f, trail);
    const nearest = Math.min(...(['R1', 'R2', 'R3', 'R4'] as const).map((k) => kitCardNumber(k, 'When', 'within_L')));
    const pace = f.data.number('speed_run') * f.data.number('knight_ride_speed_L_s');
    const lag = Math.max(1, Math.round((nearest / 2 / pace) * f.data.stepHz));
    until(f, () => {
      if (holds()) return true;
      if (c.name !== 'Runner' || bag(f).phase === 'beat') return false;
      trail.push({ ...f.body.pos });
      if (trail.length > lag) rideTo(f, trail[trail.length - 1 - lag]!);
      return false;
    }, what);
  }

  it('at a joint: told once, on the tick the beat is laid, before any tick of it is stepped, with the beat as it stands: its name, its tell from this tick to the tell\'s end; its marks lie', () => {
    const { f, heard } = fixture({ beat: (_s, _c, _f, body, joint) => (joint.next === c.first && joint.last !== 'B' ? beatOf(body) : null) });
    run(f, () => bag(f).phase === 'beat', 'the beat');
    const at = bag(f).inter!.began;
    expect(heard).toEqual([{ now: { name: 'B', phase: 'tell', from: at, until: at + f.ctx.ticks(T.tell + extra(f)), began: at }, tick: at, phase: 'beat', marks: 1, steps: 0 }]);
    run(f, () => bag(f).phase !== 'beat', 'the beat\'s end');
    expect(heard).toHaveLength(1);
  });

  it('a beat that is not laid is not told: one with no way out, and one that skips', () => {
    const shut = fixture({ beat: (_s, _c, _f, body, joint) => (joint.next === c.first ? beatOf(body) : null) });
    shut.f.answer = (marks) => !marks.some((m) => m.kind === 'circle' && m.r === R);
    run(shut.f, () => bag(shut.f).phase === 'tell', 'the first attack');
    expect(shut.heard).toEqual([]);

    const skips = fixture({ beat: (_s, _c, _f, body, joint) => (joint.next === c.first ? beatOf(body, { skip: true }) : null) });
    run(skips.f, () => bag(skips.f).step >= 1, 'the loop\'s second place');
    expect(skips.heard).toEqual([]);
  });

  it('a hit\'s beat: one that waited through an attack of the kit is told on the tick it is laid at the next joint, not on the tick of the hit; one in a rest is told on the tick of the hit; a stand is no beat and is not told', () => {
    const seams: BeatSeams = {};
    const { f, heard } = fixture(seams);
    run(f, () => bag(f).phase === 'tell', 'the first attack');
    seams.hit = (_s, _c, _f, body) => beatOf(body);
    f.role.hit!(f.state, f.ctx, f.fight, f.body, 1);
    seams.hit = undefined;
    expect(bag(f).queued).not.toBeNull();
    expect(heard).toEqual([]);
    run(f, () => bag(f).phase === 'beat', 'the beat that waited');
    expect(heard).toHaveLength(1);
    expect(heard[0]).toMatchObject({ tick: bag(f).inter!.began, steps: 0, now: { name: 'B', phase: 'tell', began: bag(f).inter!.began } });

    const second = fixture(seams);
    const g = second.f;
    run(g, () => bag(g).phase === 'rest', 'a rest');
    seams.hit = (_s, _c, _f, body) => beatOf(body);
    g.role.hit!(g.state, g.ctx, g.fight, g.body, 1);
    expect(second.heard).toHaveLength(1);
    expect(second.heard[0]).toMatchObject({ tick: g.state.clock.tick, now: { name: 'B', phase: 'tell', began: g.state.clock.tick } });

    const third = fixture(seams);
    const h = third.f;
    run(h, () => bag(h).phase === 'rest', 'a rest');
    seams.hit = () => END;
    h.role.hit!(h.state, h.ctx, h.fight, h.body, 1);
    expect(bag(h).inter).toMatchObject({ part: 'stand' });
    expect(third.heard).toEqual([]);
  });
});

describe('Role.cardOf, the kit card a word of the loop belongs to', () => {
  const ROLES: { name: RoleName; make: (frame: Frame) => Role; words: string[]; more?: Record<string, string> }[] = [
    { name: 'Skylord', make: (frame) => skylord(frame, []), words: ['drop', 'swoop', 'call', 'cross'], more: { recovery: 'call' } },
    { name: 'Warlord', make: (frame) => warlord(frame, []), words: ['call', 'roar', 'reave', 'muster'] },
    { name: 'Runner', make: (frame) => runner(frame, []), words: ['caltrop', 'flick', 'cart', 'gore'] },
    { name: 'Marksman', make: (frame) => marksman(frame, []), words: ['fan', 'burst', 'wall', 'fallback'] },
    { name: 'Bombardier', make: (frame) => bombardier(frame, []), words: ['lob', 'roll', 'ring', 'barrel'] },
  ];

  it.each(ROLES)('the $name: each attack\'s word gives the code of the kit card of that attack\'s name; a word of no card gives none', (r) => {
    const f = roleFixture(r.make, r.name);
    const kit = f.role.kitOf(f.data, fightOf(r.name, false).land) as unknown as Record<string, { name: string }>;
    for (const word of r.words) {
      const code = f.role.cardOf!(word);
      expect(code, word).not.toBe('');
      expect(kitCard(code as Parameters<typeof kitCard>[0]).name, word).toBe(kit[word]!.name);
    }
    for (const [word, attack] of Object.entries(r.more ?? {})) expect(f.role.cardOf!(word), word).toBe(f.role.cardOf!(attack));
    for (const word of ['rest', 'opening', 'perch', 'flight', '', 'B', 'toString']) {
      if (r.more && Object.hasOwn(r.more, word)) continue;
      expect(f.role.cardOf!(word), word).toBe('');
    }
  });
});
