// The machine of the elites' hand (src/sim/enemies/elites/play.ts) apart from any one card: which bodies it
// plays, the host's refusal, a held tick, the leaving, a rush cut at a solid, a group that lands once, a
// summoner's cap. The places and the times are the cards' own numbers, read by their keys.
import { describe, expect, it, vi } from 'vitest';
import { wholeOf } from '../../../../src/sim/contract/index';
import type { Hazard, Solid } from '../../../../src/sim/contract/index';
import { makeHandBed } from '../handbed';
import { eliteCards, eliteNumber, elites } from '../../../../src/sim/enemies/elites/index';
import { half, idByName, makeEliteBed, runOut, start } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const num = (heading: string) => (key: string): number => eliteNumber(heading, key);
const probeBed = makeEliteBed('Houndmaster');

describe('the elites\' hand', () => {
  it('holds two cards for each of the sixteen named elites, and plays those bodies only', () => {
    const bed = makeHandBed([elites]);
    const cards = eliteCards((s) => bed.ctx.ticks(s), bed.data.stepHz);
    const names = [...new Set(cards.map((c) => c.elite))];
    for (const name of names) {
      expect(cards.filter((c) => c.elite === name).length, name).toBe(cards.length / names.length);
      const e = bed.put(idByName(name).land, name, 'namedElite', { x: 0, y: 0 });
      expect(elites.plays(e), name).toBe(true);
      // The same body as a regular of the waves is the module's own.
      e.form = 'regular';
      expect(elites.plays(e), name).toBe(false);
    }
    // Every card names its form and its plan line; no two cards share a heading.
    expect(new Set(cards.map((c) => c.heading)).size).toBe(cards.length);
    for (const c of cards) {
      expect(c.form.length, c.heading).toBeGreaterThan(0);
      expect(c.line, c.heading).toBeGreaterThan(0);
      expect(c.acts.length, c.heading).toBeGreaterThan(0);
    }
  });

  it('starts no card while the host refuses (the arrival grace, the screen, the land\'s warning budget)', () => {
    const heading = 'Heavy Cleave, Ironclad Captain';
    const bed = makeEliteBed('Ironclad Captain');
    bed.rider(half(num(heading)('range_L')), 0);
    bed.may = false;
    bed.step(bed.ctx.ticks(num(heading)('tell_s')));
    expect(bed.bag().card).toBe(-1);
    expect(bed.hazards().length).toBe(0);
    expect(bed.keys().st).toBe('move');
    bed.may = true;
    bed.step();
    expect(bed.bag().card).toBeGreaterThanOrEqual(0);
  });

  it('a held tick moves every clock of the card by one: the tell, the marks laid later, the cooldown', () => {
    const heading = 'Glacial Cleave, Frost Giant Jarl';
    const n = num(heading);
    const run = (held: number): ReturnType<typeof runOut> => {
      const bed = makeEliteBed('Frost Giant Jarl');
      bed.rider(half(n('range_L')), 0);
      const at = start(bed, heading);
      // The body is stunned from the tell's second tick.
      bed.e.stunUntil = bed.state.clock.tick + 1 + held;
      const seen = runOut(bed, at);
      expect(bed.bag().cds[at]).toBe(seen.end + bed.cards[at]!.cooldown);
      return seen;
    };
    const plain = run(0);
    const held = bedTicks(n('tell_s'));
    const late = run(held);
    expect(late.end - plain.end).toBe(held);
    expect(late.laid.map((l) => l.form)).toEqual(plain.laid.map((l) => l.form));
    expect(late.laid.map((l) => l.liveAt - held)).toEqual(plain.laid.map((l) => l.liveAt));
    expect(late.laid.map((l) => l.endAt - held)).toEqual(plain.laid.map((l) => l.endAt));
  });

  it('a shot already loosed flies on while its caster is held; the caster\'s own clocks wait (l.20)', () => {
    const heading = 'Crystal Hail Fan, Blizzard Caller';
    const n = num(heading);
    const bed = makeEliteBed('Blizzard Caller');
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    const at = start(bed, heading);
    bed.step(bed.cards[at]!.acts[0]!.tell);
    const shots = bed.hazards();
    expect(shots.length).toBeGreaterThan(1);
    expect(shots.every((h) => h.phase === 'live')).toBe(true);
    const ends = shots.map((h) => h.endAt);
    const until = bed.bag().until;
    // Held for the whole flight: the far half of the centre line is reached all the same, at the shots' own end.
    const flight = bed.ctx.ticks(n('travel_s'));
    bed.e.stunUntil = bed.state.clock.tick + flight + 1;
    let far = false;
    bed.step(flight, () => {
      if (bed.touched({ x: n('travel_L') - half(n('shot_L')), y: 0 })) far = true;
    });
    expect(far).toBe(true);
    expect(shots.map((h) => h.endAt)).toEqual(ends);
    expect(bed.hazards().length).toBe(0);
    expect(bed.bag().until).toBe(until + flight);
    expect(bed.keys().st).toBe('strike');
  });

  it('no card begins while a thing its last cast laid is in play (l.144, l.287, l.342)', () => {
    const heading = 'Sunburst Split-Orb, Sun-Priestess';
    const n = num(heading);
    const bed = makeEliteBed('Sun-Priestess');
    bed.rider(n('range_L'), 0);
    const at = start(bed, heading);
    // To the end of the card: the split pair is still to fly.
    // A bound of the test, not of the game: the card and its rays are over well inside its cooldown.
    const most = bed.cards[at]!.cooldown;
    let ticks = 0;
    for (; ticks < most && bed.bag().card >= 0; ticks++) bed.step();
    expect(bed.bag().card).toBe(-1);
    expect(bed.hazards().length + bed.bag().later.length).toBeGreaterThan(0);
    // Were the cooldown over, the card would still wait for its rays, and begin on the tick the last is spent.
    let waited = 0;
    for (; ticks < most && bed.bag().card < 0; ticks++) {
      bed.bag().cds[at] = 0;
      bed.step();
      if (bed.bag().card < 0) waited += 1;
      else expect(bed.hazards().filter((h) => h.own['g'] === bed.cards[at]!.acts[0]!.marks[1]!.group).length).toBe(0);
    }
    expect(bed.bag().card).toBe(at);
    expect(waited).toBeGreaterThan(0);
  });

  it('a body that leaves in its tell spends its marks, drops the attack and keeps what is left of each cooldown', () => {
    const heading = 'Judgement Halberd-Cross, Judicator of the Gate';
    const n = num(heading);
    const bed = makeEliteBed('Judicator of the Gate');
    bed.rider(half(n('range_L')), half(n('range_L')));
    const at = start(bed, heading);
    const other = at === 0 ? 1 : 0;
    const left = bed.cards[other]!.cooldown;
    bed.bag().cds[other] = bed.state.clock.tick + left;
    const marks = bed.hazards();
    expect(marks.length).toBeGreaterThan(1);
    bed.leave();
    expect(marks.every((h) => h.phase === 'spent')).toBe(true);
    expect(bed.bag().card).toBe(-1);
    expect(bed.bag().later.length).toBe(0);
    expect(bed.keys().st).toBe('move');
    expect(bed.keys().hz).toBe(-1);
    expect(bed.bag().left[other]).toBe(left);
    expect(bed.bag().left[at]).toBe(0);
    // Away, the remainder does not run; it counts again from the first tick the host lets the body start.
    bed.rider(n('range_L') + n('range_L') + n('range_L'), 0);
    bed.may = false;
    bed.step(left);
    expect(bed.bag().left[other]).toBe(left);
    bed.may = true;
    bed.step();
    expect(bed.bag().cds[other]).toBe(bed.state.clock.tick + left);
    expect(bed.bag().cds[at]).toBe(bed.state.clock.tick);
    expect(bed.bag().left.length).toBe(0);
  });

  it('a solid: no rush begins into it, and one that rises after the lock stops the body there; the lane past it never hurts', () => {
    const heading = 'Acid Stampede, Bile-Belly Troll';
    const n = num(heading);
    const bed = makeEliteBed('Bile-Belly Troll');
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    // No rush begins into a solid ("with clear straight lane", l.174) ...
    bed.wall = half(n('reach_L'));
    bed.step();
    expect(bed.bag().card).toBe(-1);
    expect(bed.hazards().length).toBe(0);
    // ... and a solid that rises after the lane is locked halts the body there (l.177).
    bed.wall = null;
    const at = start(bed, heading);
    bed.wall = half(n('reach_L'));
    const far = { x: n('reach_L'), y: 0 };
    // The leading box does not reach through the solid: a place past it by more than a body's own sweep
    // reaches, and by less than the box's depth, is never hurt.
    const own = half(n('boxWide_L')) + bed.data.number('rider_hurt_radius_L');
    expect(n('boxDeep_L')).toBeGreaterThan(own);
    const behind = { x: bed.wall + own + half(n('boxDeep_L') - own), y: 0 };
    let hurtFar = false;
    let hurtNear = false;
    let hurtBehind = false;
    const seen = runOut(bed, at, () => {
      if (bed.touched(far)) hurtFar = true;
      if (bed.touched(behind)) hurtBehind = true;
      if (bed.touched({ x: half(bed.wall!), y: 0 })) hurtNear = true;
    });
    expect(bed.e.pos.x).toBeCloseTo(bed.wall);
    expect(hurtNear).toBe(true);
    expect(hurtFar).toBe(false);
    expect(hurtBehind).toBe(false);
    // The strike keeps its time and the recovery follows it: a cut rush is no shorter card.
    expect(seen.stages['strike']).toBe(bed.cards[at]!.acts[0]!.strike);
    expect(seen.stages['recover']).toBe(bed.cards[at]!.recovery);
  });

  it('a rush hurts with the box it leads with: its depth ahead of the body, and never past the lane\'s end (l.243)', () => {
    const heading = 'Obsidian Lance-Charge, Obsidian Scarab-Guard';
    const n = num(heading);
    const bed = makeEliteBed('Obsidian Scarab-Guard');
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    const at = start(bed, heading);
    // The box is deeper than a body's own sweep reaches ahead of its centre: the two can be told apart.
    const own = half(n('boxWide_L')) + bed.data.number('rider_hurt_radius_L');
    expect(n('boxDeep_L')).toBeGreaterThan(own);
    let strikes = 0;
    let led = 0;
    let past = false;
    runOut(bed, at, () => {
      if (bed.bag().st !== 'strike') return;
      strikes += 1;
      // The box's depth ahead of the body, or the lane's end where that is nearer.
      if (bed.touched({ x: Math.min(bed.e.pos.x + n('boxDeep_L'), n('reach_L')), y: 0 })) led += 1;
      if (bed.touched({ x: n('reach_L') + n('boxDeep_L'), y: 0 })) past = true;
    });
    expect(strikes).toBe(bed.cards[at]!.acts[0]!.strike);
    expect(led).toBe(strikes);
    expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
    expect(past).toBe(false);
  });

  // "Clips at solid masonry" (l.88): the masonry is the walls (l.20, "never at field pillars"; LR71; the
  // manager's BUILD-31, item 7c: "a Lash or an orb is held back behind a pillar it would pass").
  it('a lash clips at a wall: the lane laid ends at it, the head stops there, and no ground past it is hurt; a pillar there and the body\'s own way shut clip nothing (l.88, l.20)', () => {
    const heading = 'Chain-Collar Lash, Houndmaster';
    const n = num(heading);
    // The rider stands in the near half of the card's range; the solid stands between him and the lane's end.
    const near = half(n('rangeFrom_L') + half(n('rangeFrom_L') + n('range_L')));
    const wall = half(near + n('reach_L'));
    const lay = (): ReturnType<typeof makeEliteBed> => {
      const bed = makeEliteBed('Houndmaster');
      bed.state.field.solids = [];
      bed.rider(near, 0);
      return bed;
    };
    // What the lane's own half width and the rider's reach past a place, and a place past the solid by more.
    const own = half(n('laneWidth_L')) + probeBed.data.number('rider_hurt_radius_L');
    expect(n('reach_L')).toBeGreaterThan(wall + own);
    const past = { x: half(wall + own + n('reach_L')), y: 0 };
    const run = (bed: ReturnType<typeof makeEliteBed>, at: number): { nearHurt: boolean; pastHurt: boolean; strike: number } => {
      let nearHurt = false;
      let pastHurt = false;
      const seen = runOut(bed, at, () => {
        if (bed.touched({ x: half(wall), y: 0 })) nearHurt = true;
        if (bed.touched(past)) pastHurt = true;
      });
      return { nearHurt, pastHurt, strike: seen.stages['strike']! };
    };
    // No solid: the lane is laid to its whole reach and the place past the wall-to-be is hurt.
    const open = lay();
    const atOpen = start(open, heading);
    // The lane's far edge: the lane is the contract's box (BUILD-36; row O785), laid here along the ground's
    // x, so the edge is its middle plus its half length.
    // The far end of a lane; a holed shape's is its whole shape's (wholeOf: this reader fills).
    const farOf = (of: Hazard['shape']): number => { const s = wholeOf(of); return s.kind === 'box' ? s.x + s.hx : NaN; };
    expect(farOf(open.hazards()[0]!.shape)).toBeCloseTo(n('reach_L'));
    expect(run(open, atOpen)).toMatchObject({ nearHurt: true, pastHurt: true });
    // A solid of a class whose near edge stands on the lane's centre line at `wall`.
    const solid = (cls: 'wall' | 'pillar'): Solid => ({ id: 0, class: cls, shape: { kind: 'circle', x: wall + half(n('laneWidth_L')), y: 0, r: half(n('laneWidth_L')) } });
    // A wall in the lane at the lock: the mark on the ground ends at it, and so does the strike.
    const shut = lay();
    shut.state.field.solids = [solid('wall')];
    const atShut = start(shut, heading);
    expect(farOf(shut.hazards()[0]!.shape)).toBeCloseTo(wall);
    const cut = run(shut, atShut);
    expect(cut).toMatchObject({ nearHurt: true, pastHurt: false });
    // A clipped lash is no shorter card.
    expect(cut.strike).toBe(shut.cards[atShut]!.acts[0]!.strike);
    // A wall that rises after the lock (the lane was laid whole) stops the head all the same.
    const late = lay();
    const atLate = start(late, heading);
    late.state.field.solids = [solid('wall')];
    expect(run(late, atLate)).toMatchObject({ nearHurt: true, pastHurt: false });
    // A pillar there clips nothing: the lane is laid whole and the ground past it is hurt.
    const pillar = lay();
    pillar.state.field.solids = [solid('pillar')];
    const atPillar = start(pillar, heading);
    expect(farOf(pillar.hazards()[0]!.shape)).toBeCloseTo(n('reach_L'));
    expect(run(pillar, atPillar)).toMatchObject({ nearHurt: true, pastHurt: true });
    // Nor does a thing that stops the body's own way and is no wall: the lash is no body.
    const way = lay();
    way.wall = wall;
    const atWay = start(way, heading);
    expect(way.host.way(way.e, n('reach_L'), 0)).toBeLessThan(1);
    expect(farOf(way.hazards()[0]!.shape)).toBeCloseTo(n('reach_L'));
    expect(run(way, atWay)).toMatchObject({ nearHurt: true, pastHurt: true });
  });

  // The sight of a card (l.85, l.140, l.283, l.338, l.404, l.483): ./sight.test.ts.

  it('a root in a rush halts the body where it stands, clears the lane and ends the card into its recovery (l.20)', () => {
    const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
    const n = num(heading);
    const bed = makeEliteBed('Alpha Dire Wolf');
    bed.rider(n('range_L'), 0);
    const at = start(bed, heading);
    const card = bed.cards[at]!;
    // Into the first lunge by half its strike, then the root.
    const into = Math.floor(card.acts[0]!.strike / 2);
    bed.step(card.acts[0]!.tell + into);
    expect(bed.keys().st).toBe('strike');
    const stood = bed.e.pos.x;
    expect(stood).toBeGreaterThan(0);
    expect(stood).toBeLessThan(n('reach_L'));
    bed.e.status['rootUntil'] = bed.state.clock.tick + card.recovery;
    const rooted = bed.state.clock.tick + 1;
    // The lane is cleared on the tick the root is met: no hazard of the body's is in play from then on (a spent
    // one is dropped by the module at the tick's end).
    const seen = runOut(bed, at, () => expect(bed.hazards().filter((h) => h.phase !== 'spent').length).toBe(0));
    expect(bed.e.pos.x).toBe(stood);
    // One lunge only, and the whole recovery from the tick the root was met.
    expect(seen.laid.map((l) => l.form)).toEqual(['rush']);
    expect(seen.end).toBe(rooted + card.recovery);
  });

  it('a linked lunge whose new lane is not clear is not begun: the chain ends early into the full recovery (l.108)', () => {
    const heading = 'Triple Briar Lunge, Alpha Dire Wolf';
    const n = num(heading);
    const bed = makeEliteBed('Alpha Dire Wolf');
    bed.rider(n('range_L'), 0);
    const at = start(bed, heading);
    // A solid stands half a lane past the first lunge's stop: the rider is still in range, the lane is not clear.
    bed.wall = n('reach_L') + half(n('reach_L'));
    const seen = runOut(bed, at);
    // One lunge and, at the stop of that last completed lunge, its snag (l.111; ./patches.test.ts).
    expect(seen.laid.map((l) => l.form)).toEqual(['rush', 'patch']);
    expect(bed.e.pos.x).toBeCloseTo(n('reach_L'));
    expect(seen.end - seen.laid[0]!.endAt).toBe(bed.ctx.ticks(n('pivot_s')) + bed.ctx.ticks(n('recovery_s')));
  });

  it('a summoner raises no more than its live cap: with the cap full its call does not begin', () => {
    const heading = 'Kennel Call, Houndmaster';
    const n = num(heading);
    const bed = makeEliteBed('Houndmaster');
    bed.rider(half(n('rangeFrom_L') + n('range_L')), 0);
    const at = start(bed, heading);
    runOut(bed, at);
    expect(bed.children.length).toBe(n('batch'));
    // Calls while children live fill the cap and no further; then the call waits for a child to fall.
    for (let calls = 0; bed.children.length < n('liveAdds'); calls++) {
      expect(calls).toBeLessThan(n('liveAdds'));
      runOut(bed, start(bed, heading));
    }
    expect(bed.children.length).toBe(n('liveAdds'));
    bed.bag().cds[at] = 0;
    bed.step();
    expect(bed.bag().card).toBe(-1);
    bed.children[0]!.gone = true;
    bed.step();
    bed.step();
    expect(bed.bag().card).toBe(at);
    // One place was free: one site is marked.
    expect(bed.hazards().length).toBe(1);
  });
});

describe('a group of marks lands once (the rider is the rider\'s own module and takes what touches him)', () => {
  const play = (heading: string, at: (n: (key: string) => number) => { x: number; y: number }): { bed: ReturnType<typeof makeEliteBed>; seen: ReturnType<typeof runOut> } => {
    const name = heading.slice(heading.indexOf(',') + 1).trim();
    const bed = makeEliteBed(name, true);
    const p = at(num(heading));
    bed.rider(p.x, p.y);
    const seen = runOut(bed, start(bed, heading));
    return { bed, seen };
  };

  it('a rally wants a regular that is not linked: none begins on linked bodies alone, and a linked body is no target (l.42)', () => {
    const heading = 'Shield-Wall Rally, Ironclad Captain';
    const n = num(heading);
    const bed = makeEliteBed('Ironclad Captain');
    const near = bed.regular(half(n('reach_L')), 0);
    // The one regular in reach is linked already (the module's own record): the rally does not begin.
    near.ai['rallyUntil'] = bed.state.clock.tick + bed.ctx.ticks(n('CaptainRallyDuration_s'));
    const at = bed.cards.findIndex((c) => c.heading === heading);
    const bag = bed.bag();
    bag.cds = bag.cds.map((_, i) => (i === at ? 0 : Number.MAX_SAFE_INTEGER));
    bed.step();
    expect(bag.card).toBe(-1);
    // A second regular with no link: the rally begins, and links that one only.
    const far = bed.regular(-half(n('reach_L')), 0);
    bed.step();
    expect(bag.card).toBe(at);
    runOut(bed, at);
    expect(bed.links.map((l) => l.targets)).toEqual([[far.id]]);
  });

  it('a rally links no Banner, Sapper, Plunderer, Flier or Burrower under the ground, and breaks a tie of distance by arrival (l.42)', () => {
    const heading = 'Shield-Wall Rally, Ironclad Captain';
    const n = num(heading);
    const bed = makeEliteBed('Ironclad Captain');
    for (const role of ['War Banner', 'Sapper', 'Plunderer', 'Flier', 'Burrower']) bed.regular(half(half(n('reach_L'))), 0).role = role;
    // "Burrowers underground": the pose the module writes on a body under the ground (CONTRACT 3, E3).
    const burrower = bed.state.enemies.find((o) => o.role === 'Burrower')!;
    burrower.pose = 'under';
    const at = bed.cards.findIndex((c) => c.heading === heading);
    const bag = bed.bag();
    bag.cds = bag.cds.map((_, i) => (i === at ? 0 : Number.MAX_SAFE_INTEGER));
    bed.step();
    expect(bag.card).toBe(-1);
    // Two regulars as far as each other: the later body of the list arrived first, and is the first target.
    const late = bed.regular(half(n('reach_L')), 0);
    const early = bed.regular(-half(n('reach_L')), 0);
    late.spawnTick = early.spawnTick + 1;
    bed.step();
    expect(bag.card).toBe(at);
    runOut(bed, at);
    expect(bed.links.map((l) => l.targets)).toEqual([[early.id, late.id]]);
  });

  it('a rally links a Burrower that is up, and not one under the ground (l.42 "Burrowers underground")', () => {
    const heading = 'Shield-Wall Rally, Ironclad Captain';
    const n = num(heading);
    const bed = makeEliteBed('Ironclad Captain');
    const up = bed.regular(half(n('reach_L')), 0);
    const down = bed.regular(-half(n('reach_L')), 0);
    up.role = 'Burrower';
    down.role = 'Burrower';
    down.pose = 'under';
    const at = start(bed, heading);
    runOut(bed, at);
    expect(bed.links.map((l) => l.targets)).toEqual([[up.id]]);
  });

  it('Crossed Hex-Wands: the two shots cross on the rider and deal one Hit between them', () => {
    const { bed, seen } = play('Crossed Hex-Wands, Elder Briar Witch', (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }));
    expect(seen.laid.filter((l) => l.form === 'shot').length).toBe(bed.cards[0]!.acts[0]!.marks.length);
    expect(bed.hits.map((h) => h.class)).toEqual(['Hit']);
  });

  it('Judgement Halberd-Cross: a rider where two arms overlap takes one Heavy', () => {
    const { bed } = play('Judgement Halberd-Cross, Judicator of the Gate', (n) => ({ x: half(half(n('laneWidth_L'))), y: half(half(n('laneWidth_L'))) }));
    expect(bed.hits.map((h) => h.class)).toEqual(['Heavy']);
  });

  it('Sunburst Split-Orb: the orb that lands on the rider does not split', () => {
    const { bed, seen } = play('Sunburst Split-Orb, Sun-Priestess', (n) => ({ x: n('rangeFrom_L'), y: 0 }));
    expect(bed.hits.map((h) => h.class)).toEqual(['Hit']);
    expect(seen.laid.map((l) => l.form)).toEqual(['shot']);
  });

  it('Glacial Cleave: the core and the wave are one Heavy between them', () => {
    const { bed, seen } = play('Glacial Cleave, Frost Giant Jarl', (n) => ({ x: n('ahead_L'), y: 0 }));
    expect(seen.laid.filter((l) => l.group === 1).length).toBeGreaterThan(1);
    expect(bed.hits.filter((h) => h.class === 'Heavy').length).toBe(1);
  });

  it('Tri-Orb Barrage: each orb is its own Hit, and the rider\'s safety time is the rider\'s', () => {
    const heading = 'Tri-Orb Barrage, Brimstone Warlock';
    const { bed, seen } = play(heading, (n) => ({ x: half(n('rangeFrom_L') + n('range_L')), y: 0 }));
    // No group joins the three: an orb is spent by the hit it lands, and one the safety time turns away flies on.
    expect(seen.laid.every((l) => l.group === 0)).toBe(true);
    expect(bed.hits.length).toBeGreaterThanOrEqual(1);
    expect(bed.hits.every((h) => h.class === 'Hit' && h.attack === heading.split(',')[0])).toBe(true);
  });
});

function bedTicks(seconds: number): number {
  return makeEliteBed('Frost Giant Jarl').ctx.ticks(seconds);
}
