// Whom the five rallies link (the manager's BUILD-24, point 2): the gait and the land each card's When line
// names (game-plan/ENEMIES-elites.md l.42, l.119, l.206, l.272, l.551), read of the roster by the body's land
// and name. First on LA1.1 in the real module (the Captain's Rally and the Gargoyle Hound, a runner,
// game-plan/ENEMIES-rosters.md l.51), then card by card in the hand's own bed: each with the bodies its line
// names and the bodies it does not.
import { describe, expect, it } from 'vitest';
import type { Enemy } from '../../../../src/sim/contract/index';
import { eliteCards, eliteHas, eliteNumber } from '../../../../src/sim/enemies/elites/index';
import { hazardsOf, makeBed } from '../driver';
import { gaitWord, half, idByName, makeEliteBed, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

const probe = makeBed();
const all = eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz);
const CAPTAIN = 'Shield-Wall Rally, Ironclad Captain';

/** The roster's word of a body's gait, by its shown name. */
const gaitOf = (name: string): string | undefined => gaitWord(idByName(name).land, name);

describe('the Captain\'s Rally on LA1.1, in the real module (ENEMIES-elites.md l.42: "walking regular")', () => {
  /** The Captain at the far edge of his longest card from a rider who stands, the named regulars beside him inside the rally's reach. */
  const ride = (names: string[]): { laid: boolean; linked: Record<string, boolean> } => {
    const card = all.find((c) => c.heading === CAPTAIN)!;
    const cards = all.filter((c) => c.elite === card.elite);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = makeBed();
    expect(bed.state.meta.start.level).toBe('LA1.1');
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far, y: rider.y });
    // Behind him and to either side, half the rally's reach away: in the rally, and farther from the rider than he is.
    const side = half(card.rally!.reach);
    const bodies = names.map((name, i) => ({ name, body: bed.put(idByName(name).id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + (i % 2 === 0 ? side : -side) / (1 + Math.floor(i / 2)) }) }));
    let laid = false;
    const linked: Record<string, boolean> = Object.fromEntries(names.map((name) => [name, false]));
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      if (hazardsOf(bed, e).some((h) => h.attack === card.name && h.own['elite'] === true)) laid = true;
      for (const b of bodies) {
        const until = b.body.ai['rallyUntil'];
        if (typeof until === 'number' && until > bed.state.clock.tick) linked[b.name] = true;
      }
    });
    return { laid, linked };
  };

  it('the roster names the Gargoyle Hound a runner and the Boar Raider a walker', () => {
    expect(gaitOf('Gargoyle Hound')).toBe('Run');
    expect(gaitOf('Boar Raider')).toBe('Walk');
  });

  it('links no Gargoyle Hound: with Hounds alone beside him the Rally is never laid', () => {
    const { laid, linked } = ride(['Gargoyle Hound', 'Gargoyle Hound']);
    expect(linked['Gargoyle Hound'], 'no Hound is linked').toBe(false);
    expect(laid, 'the Rally is not laid').toBe(false);
  });

  it('links a walking regular in reach, and the Hound beside it stays unlinked', () => {
    const { laid, linked } = ride(['Boar Raider', 'Gargoyle Hound']);
    expect(laid, 'the Rally is laid').toBe(true);
    expect(linked['Boar Raider'], 'the Boar Raider is linked').toBe(true);
    expect(linked['Gargoyle Hound'], 'the Hound is not').toBe(false);
  });
});

interface Case {
  heading: string;
  /** The When line of the card in game-plan/ENEMIES-elites.md. */
  line: number;
  /** Bodies the line names, each with the roster's word of its gait. */
  yes: [string, string][];
  /** Bodies it does not, each with the roster's word of its gait and why it is not named. */
  no: [string, string, string][];
}

// Each rally with the bodies its When line names and the bodies it does not.
const CASES: Case[] = [
  {
    heading: CAPTAIN, line: 42,
    // "walking regular": no land is named, so a walker of another land is one.
    yes: [['Boar Raider', 'Walk'], ['Brigand Crossbowman', 'Walk'], ['Briar Thrall', 'Walk']],
    no: [['Gargoyle Hound', 'Run', 'a runner'], ['Ogre-Knight', 'Slow', 'a slow body']],
  },
  {
    heading: 'Pack Snarl, Alpha Dire Wolf', line: 119,
    // "walking or running Weald regular (Briar Thrall, Dire Wolf, Briarling)".
    yes: [['Briar Thrall', 'Walk'], ['Dire Wolf', 'Run']],
    no: [['Barkskin Treant', 'Slow', 'a slow body'], ['Boar Raider', 'Walk', 'a walker of another land'], ['Gargoyle Hound', 'Run', 'a runner of another land']],
  },
  {
    heading: 'Solar Standard, Sun-Priestess', line: 272,
    // "walking desert regular".
    yes: [['Sand Skitterer', 'Walk']],
    no: [['Jackal Raider', 'Run', 'a runner'], ['Sandstone Golem', 'Slow', 'a slow body'], ['Boar Raider', 'Walk', 'a walker of another land']],
  },
  {
    heading: 'Harmonic Cadence, Chime Caller', line: 551,
    // "walking LA8 statue regular".
    yes: [['Marble Acolyte', 'Walk']],
    no: [['Brazen Eye-Wheel', 'Run', 'a runner'], ['Marble Praetor', 'Slow', 'a slow body'], ['Boar Raider', 'Walk', 'a walker of another land']],
  },
];

/** A bed of the card's elite with the named regulars beside it, inside the rally's reach, each at its own place. */
function laid(heading: string, names: string[]): { bed: EliteBed; bodies: Enemy[]; at: number } {
  const elite = heading.slice(heading.indexOf(',') + 1).trim();
  const bed = makeEliteBed(elite);
  const reach = bed.cards.find((c) => c.heading === heading)!.rally!.reach;
  bed.rider(reach, 0);
  const bodies = names.map((name, i) => bed.named(name, half(reach) / (1 + i), i % 2 === 0 ? half(half(reach)) : -half(half(reach))));
  const at = bed.cards.findIndex((c) => c.heading === heading);
  const bag = bed.bag();
  bag.cds = bag.cds.map((_, i) => (i === at ? 0 : NEVER));
  return { bed, bodies, at };
}

/** True when the card does not begin with the bed as it lies, over the time of its own tell and strike, and links nothing. */
function staysShut(bed: EliteBed, at: number): boolean {
  const card = bed.cards[at]!;
  let began = false;
  bed.step(card.acts[0]!.tell + card.acts[0]!.strike, () => { if (bed.bag().card === at) began = true; });
  return !began && bed.links.length === 0;
}

describe('whom each rally links: the gait and the land its When line names', () => {
  for (const c of CASES) {
    it.each(c.yes)(`${c.heading} (l.${c.line}) links a %s (%s)`, (name, gait) => {
      expect(gaitOf(name)).toBe(gait);
      const { bed, bodies } = laid(c.heading, [name]);
      runOut(bed, start(bed, c.heading));
      expect(bed.links.flatMap((l) => l.targets)).toEqual([bodies[0]!.id]);
    });

    it.each(c.no)(`${c.heading} (l.${c.line}) does not begin for a %s alone (%s: %s)`, (name, gait) => {
      expect(gaitOf(name)).toBe(gait);
      const { bed, at } = laid(c.heading, [name]);
      expect(staysShut(bed, at)).toBe(true);
    });

    it(`${c.heading} (l.${c.line}), every body together: it links the ones its line names and no other`, () => {
      const names = [...c.yes.map((y) => y[0]), ...c.no.map((x) => x[0])];
      const { bed, bodies } = laid(c.heading, names);
      runOut(bed, start(bed, c.heading));
      const linked = new Set(bed.links.flatMap((l) => l.targets));
      const got = names.filter((_, i) => linked.has(bodies[i]!.id));
      expect(got.sort()).toEqual(c.yes.map((y) => y[0]).sort());
    });
  }

  it('Solar Standard\'s planted zone (l.275) takes in a walking desert regular that comes into it, and no runner, no slow body, no walker of another land', () => {
    const heading = 'Solar Standard, Sun-Priestess';
    const { bed, bodies } = laid(heading, ['Sand Skitterer']);
    runOut(bed, start(bed, heading));
    expect(bed.links.flatMap((l) => l.targets)).toEqual([bodies[0]!.id]);
    const reach = bed.cards.find((c) => c.heading === heading)!.rally!.reach;
    const others = ['Jackal Raider', 'Sandstone Golem', 'Boar Raider'].map((name, i) => bed.named(name, -half(reach) / (1 + i), half(half(reach))));
    bed.step();
    expect(bed.links.length).toBe(1);
    const comer = bed.named('Sand Skitterer', -half(reach), -half(half(reach)));
    bed.step();
    expect(bed.links.length).toBe(2);
    expect(bed.links[1]!.targets).toEqual([comer.id]);
    expect(bed.links.some((l) => others.some((o) => l.targets.includes(o.id)))).toBe(false);
  });
});

describe('Drowned Toll, Coven Mire-Witch (l.206): the gate names a mire regular, the link names walking regulars', () => {
  const heading = 'Drowned Toll, Coven Mire-Witch';
  /** The rider so near her raft that no spawn spot is clear of him (l.206), so that the regulars alone open the toll. */
  const noBirth = (names: string[]): { bed: EliteBed; bodies: Enemy[]; at: number } => {
    const got = laid(heading, names);
    got.bed.rider(half(half(eliteNumber(heading, 'spot_L'))), 0);
    return got;
  };

  it('with no regular beside her and no spot clear of the rider, the toll does not begin', () => {
    const { bed, at } = noBirth([]);
    expect(staysShut(bed, at)).toBe(true);
  });

  it('a regular of another land does not open it ("mire regular")', () => {
    expect(gaitOf('Boar Raider')).toBe('Walk');
    const { bed, at } = noBirth(['Boar Raider']);
    expect(staysShut(bed, at)).toBe(true);
  });

  it('a walking mire regular opens it and is linked', () => {
    expect(gaitOf('Bog Drowned')).toBe('Walk');
    const { bed, bodies } = noBirth(['Bog Drowned']);
    runOut(bed, start(bed, heading));
    expect(bed.children.length).toBe(0);
    expect(bed.links.flatMap((l) => l.targets)).toEqual([bodies[0]!.id]);
  });

  it('a running mire regular opens it (the gate names no gait) and is not linked ("walking regulars")', () => {
    expect(gaitOf('Marsh Leech')).toBe('Run');
    const { bed } = noBirth(['Marsh Leech']);
    runOut(bed, start(bed, heading));
    expect(bed.links.flatMap((l) => l.targets)).toEqual([]);
  });

  it('every body together: the walkers are linked, the runner and the slow body are not', () => {
    const names = ['Bog Drowned', 'Marsh Leech', 'Mire Troll', 'Boar Raider'];
    expect(names.map(gaitOf)).toEqual(['Walk', 'Run', 'Slow', 'Walk']);
    const { bed, bodies } = noBirth(names);
    runOut(bed, start(bed, heading));
    const linked = new Set(bed.links.flatMap((l) => l.targets));
    expect(names.filter((_, i) => linked.has(bodies[i]!.id))).toEqual(['Bog Drowned', 'Boar Raider']);
  });
});
