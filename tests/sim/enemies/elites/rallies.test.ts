// Whom the five rallies link (the manager's BUILD-24, point 2): the gait and the land each card's When line
// names (game-plan/ENEMIES-elites.md l.42, l.119, l.206, l.272, l.551), read of the roster by the body's land
// and name. First on LA1.1 in the real module (the Captain's Rally and the Gargoyle Hound, a runner,
// game-plan/ENEMIES-rosters.md l.51), then card by card in the hand's own bed: each with the bodies its line
// names and the bodies it does not.
import { describe, expect, it, vi } from 'vitest';
import type { Enemy, Vec as Vec2 } from '../../../../src/sim/contract/index';
import { enemyCards, proseNumber, rosterChild, rosters, views } from '../../../../src/data/index';
import { eliteCards, eliteHas, eliteNumber, named } from '../../../../src/sim/enemies/elites/index';
import { hostOf } from '../../../../src/sim/enemies/index';
import { childClass } from '../../../../src/sim/enemies/splitter';
import { hazardsOf, makeBed } from '../driver';
import { atWindowItself, gaitWord, half, idByName, makeEliteBed, NEVER, runOut, start } from './bed';
import type { EliteBed } from './bed';

/**
 * The time limit of every test of this file that names none beside its own title, in the machine's
 * milliseconds: a named number of its own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: none stands on
 * vitest's own; the keeper's row O3634). No test of this file rides the real loop. No number of the game.
 */
const FILE_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const probe = atWindowItself(makeBed());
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
    const bed = atWindowItself(makeBed());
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
    // "walking or running Weald regular (Briar Thrall, Dire Wolf, Briarling)": the brackets are the card's list
    // (the manager's BUILD-31, item 7a: "Pack Snarl links Briar Thrall, Dire Wolf and Briarling and no other").
    // The Briarling is no body of the catalogue, it is a Bramble Pod's child: its tests are below the cases.
    yes: [['Briar Thrall', 'Walk'], ['Dire Wolf', 'Run']],
    no: [
      ['Barkskin Treant', 'Slow', 'a slow body'], ['Boar Raider', 'Walk', 'a walker of another land'], ['Gargoyle Hound', 'Run', 'a runner of another land'],
      ['Thorn Archer', 'Walk', 'a walker of the Weald the brackets do not name'], ['Coven Hexer', 'Walk', 'a walker of the Weald the brackets do not name'],
      ['Bramble Pod', 'Walk', 'the whole Pod, a walker of the Weald: the brackets name its child'],
    ],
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

// The manager's BUILD-31, item 7a: "Pack Snarl links Briar Thrall, Dire Wolf and Briarling and no other."
// The grounds: the bracket is the card's list (l.119), and it names a child (ENEMIES-rosters.md l.198, "splits
// into 3 Briarling children on death"), which the shared rally leaves out (ENEMIES-behaviours.md l.414).
describe('Pack Snarl, Alpha Dire Wolf (l.119): the three bodies of its brackets and no other', () => {
  const SNARL = 'Pack Snarl, Alpha Dire Wolf';
  const POD = 'Bramble Pod';
  const card = all.find((c) => c.heading === SNARL)!;
  const when = enemyCards.find((c) => c.heading === SNARL)!.fields['When']!.raw;
  const pod = rosters.find((l) => l.code === idByName(POD).land)!.bodies.find((b) => b.name === POD)!;

  it('the card\'s list is the bracket of its When line in the data, name for name', () => {
    const names = card.rally!.who.names;
    expect(names).not.toBeNull();
    expect(when).toContain(`(${names!.join(', ')})`);
    // No other rally's line holds a bracket of names.
    for (const c of all.filter((x) => x.rally !== null && x.heading !== SNARL)) expect(c.rally!.who.names, c.heading).toBeNull();
  });

  it('two of the three are bodies of the Weald\'s roster; the third is the child the Pod\'s own lines name', () => {
    const names = card.rally!.who.names!;
    const land = rosters.find((l) => l.code === idByName(POD).land)!;
    const child = names.filter((n) => !land.bodies.some((b) => b.name === n));
    expect(child.length).toBe(1);
    expect(Object.values(pod.lines).some((l) => l.raw.includes(`${child[0]} children`))).toBe(true);
    // The data names that child on the body (the view `rosterChildren`): the hand reads it there, by the body's name.
    expect(rosterChild(POD)?.child).toBe(child[0]);
    expect(rosterChild(POD)?.words).toContain(`${child[0]} children`);
    // A body of the brackets leaves no child: its own name is the one the list holds.
    for (const n of names.filter((x) => x !== child[0])) expect(rosterChild(n), n).toBeNull();
  });

  /**
   * A Bramble Pod's child as the module puts it down: the Pod's body, the id of the Pod it broke from, the class
   * of a child, and the host's word that it is a Small Child (../frame.ts, Host.small).
   */
  const briarling = (bed: EliteBed, x: number, y: number): Enemy => {
    const o = bed.named(POD, x, y);
    o.parent = o.id + bed.state.enemies.length;
    o.hpClass = childClass(bed.state, bed.ctx);
    return bed.small(o);
  };

  it('a child\'s class is not the Pod\'s own, and the bed lays a named body with its roster\'s class', () => {
    const bed = makeEliteBed(card.elite);
    const own = pod.fields['Stats']!.classes!['health']!.class;
    expect(own).not.toBe(childClass(bed.state, bed.ctx));
    expect(bed.named(POD, 0, 0).hpClass).toBe(own);
  });

  // "excludes ... children" (l.42); "pets or children" (ENEMIES-behaviours.md l.414): the child the Snarl names
  // is linked by no rally whose line does not name it.
  it('the Captain\'s Rally, whose line names a walker of any land, does not begin for a Briarling alone; for the whole Pod it does', () => {
    const child = laid(CAPTAIN, []);
    const reach = child.bed.cards[child.at]!.rally!.reach;
    briarling(child.bed, half(reach), half(half(reach)));
    expect(staysShut(child.bed, child.at)).toBe(true);
    const whole = laid(CAPTAIN, [POD]);
    runOut(whole.bed, start(whole.bed, CAPTAIN));
    expect(whole.bed.links.flatMap((l) => l.targets)).toEqual([whole.bodies[0]!.id]);
  });

  it('links a Briarling: a Bramble Pod\'s child', () => {
    const { bed } = laid(SNARL, []);
    const reach = card.rally!.reach;
    const child = briarling(bed, half(reach), half(half(reach)));
    runOut(bed, start(bed, SNARL));
    expect(bed.links.flatMap((l) => l.targets)).toEqual([child.id]);
  });

  it('a Pod that came of another body and holds its own class is no Briarling', () => {
    const { bed, at } = laid(SNARL, []);
    const reach = card.rally!.reach;
    const whole = bed.named(POD, half(reach), half(half(reach)));
    whole.parent = whole.id + bed.state.enemies.length;
    expect(staysShut(bed, at)).toBe(true);
  });

  it('a Pod that came of another body and has a child\'s class is no Briarling unless the host calls it a Small Child (Host.small: the class is not read)', () => {
    const { bed, at } = laid(SNARL, []);
    const reach = card.rally!.reach;
    const looks = bed.named(POD, half(reach), half(half(reach)));
    looks.parent = looks.id + bed.state.enemies.length;
    looks.hpClass = childClass(bed.state, bed.ctx);
    expect(staysShut(bed, at)).toBe(true);
    // The same body once the host says it is one: the Snarl opens and links it.
    const said = laid(SNARL, []);
    const child = briarling(said.bed, half(reach), half(half(reach)));
    runOut(said.bed, start(said.bed, SNARL));
    expect(said.bed.links.flatMap((l) => l.targets)).toEqual([child.id]);
  });

  it('a body that came of another and is no Small Child bears its own name: a Briar Thrall of a child\'s class is linked as a Briar Thrall, a Thorn Archer of one is not', () => {
    const { bed } = laid(SNARL, []);
    const reach = card.rally!.reach;
    const thrall = bed.named('Briar Thrall', half(reach), half(half(reach)));
    const archer = bed.named('Thorn Archer', half(half(reach)), -half(half(reach)));
    for (const o of [thrall, archer]) {
      o.parent = o.id + bed.state.enemies.length;
      o.hpClass = childClass(bed.state, bed.ctx);
    }
    runOut(bed, start(bed, SNARL));
    expect(bed.links.flatMap((l) => l.targets)).toEqual([thrall.id]);
  });

  it('a Small Child of a body whose lines name no child bears no name: a Briar Thrall the host calls one is not linked', () => {
    const { bed, at } = laid(SNARL, []);
    const reach = card.rally!.reach;
    expect(rosterChild('Briar Thrall')).toBeNull();
    const thrall = bed.small(bed.named('Briar Thrall', half(reach), half(half(reach))));
    thrall.parent = thrall.id + bed.state.enemies.length;
    expect(staysShut(bed, at)).toBe(true);
  });

  it('a child bears the name the data gives its own body and no other child\'s: of the roster\'s other bodies that leave children, none\'s child is a Briarling', () => {
    // The Snarl links its own land, and the Weald holds one body that leaves a child: no play of the card
    // shows another land's child beside the Wolf, so the hand's own reading is asked here, body by body.
    const bed = makeEliteBed(card.elite);
    const names = card.rally!.who.names!;
    const others = views.rosterChildren.order.filter((b) => b !== POD);
    expect(others.length).toBeGreaterThan(0);
    for (const b of others) {
      const o = bed.named(b, half(card.rally!.reach), 0);
      expect(named(o, names, bed.host), `a whole ${b}`).toBe(false);
      expect(named(o, [b], bed.host), `a whole ${b} by its own name`).toBe(true);
      // The host's word alone makes it a child: its class and its parent are not read.
      bed.small(o);
      const child = rosterChild(b)!.child;
      expect(named(o, names, bed.host), `the ${child} of a ${b} among the Snarl's names`).toBe(false);
      expect(named(o, [child], bed.host), `the ${child} of a ${b} by its own name`).toBe(true);
      expect(named(o, [b], bed.host), `the ${child} of a ${b} by its body's name`).toBe(false);
      // A host that keeps no Small Child (a bed of one hand with no `small`): the body bears its own name.
      expect(named(o, [b], {}), `a ${b} under a host with no small`).toBe(true);
    }
  });

  it('in the real module: a child the module\'s own spawnChild puts down is linked and goes at Run, one class up; the whole Pod beside it is not', () => {
    const cards = all.filter((c) => c.elite === card.elite);
    const at = cards.indexOf(card);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far + far, y: rider.y });
    const side = half(card.rally!.reach);
    const whole = bed.put(idByName(POD).id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + side });
    const host = hostOf(bed.state, bed.ctx);
    const child = host.spawnChild(idByName(POD).id, { x: e.pos.x + half(side), y: e.pos.y - side }, null, { hpClass: childClass(bed.state, bed.ctx), of: whole.id });
    expect(child).not.toBeNull();
    const stride = (o: Enemy, gait: 'Walk' | 'Run'): number => host.stride(o, gait) / o.slowMult;
    const walk = stride(child!, 'Walk');
    const run = stride(whole, 'Run');
    expect(walk).toBeLessThan(run);
    const isLinked = (o: Enemy): boolean => typeof o.ai['rallyUntil'] === 'number' && (o.ai['rallyUntil'] as number) > bed.state.clock.tick;
    let linked = 0;
    let other = 0;
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      const bag = e.ai['elite'] as { cds?: number[] } | undefined;
      if (bag?.cds && linked === 0) bag.cds = bag.cds.map((cd, i) => (i === at ? Math.min(cd, bed.state.clock.tick) : NEVER));
      if (!whole.gone && isLinked(whole)) other += 1;
      if (child!.gone || !isLinked(child!)) return;
      linked += 1;
      expect(stride(child!, 'Walk'), 'Walk to Run').toBe(run);
    });
    expect(linked, 'the child was linked on some tick').toBeGreaterThan(0);
    expect(other, 'the whole Pod was never linked').toBe(0);
  });
});

// The manager's BUILD-32, 2 (f): "`statue regular`: yes to every regular of land 8, with the Marching Rally's
// own list kept (ENEMIES-elites.md l.551 `walking LA8 statue regular`; ENEMIES-behaviours.md l.414)", and its
// ASK: "that the Winged Sentinel, the Standard of Dawn, the Votive Censer and the Idol Shard children are not
// linked". The list of l.414: "No bosses, lords, elites, other Banners, Sappers, Plunderers, air or
// underground units, pets or children." In the real module, where a body has its roster's role.
describe('Harmonic Cadence, Chime Caller (l.551), in the real module: every walking regular of land 8, the Marching Rally\'s list kept (BUILD-32, 2 (f))', () => {
  const CADENCE = 'Harmonic Cadence, Chime Caller';
  const card = all.find((c) => c.heading === CADENCE)!;
  const cards = all.filter((c) => c.elite === card.elite);
  const at = cards.indexOf(card);
  const IDOL = 'Shattered Idol';
  const land = rosters.find((l) => l.code === idByName(card.elite).land)!;
  const roleOf = (name: string): string | undefined => land.bodies.find((b) => b.name === name)?.fields['Behaviour']?.raw;

  /**
   * The Caller far from a rider who stands, the named bodies round it inside the Cadence's reach, the Cadence
   * due and its other card held: whether the Cadence was laid, the names the Caller linked on any tick
   * (`ai.rallyBy` is the linker's id, what Host.link writes), the names another body linked, and whether the
   * Caller took a body out of another's link that still ran. `shards`: a whole Idol out of the reach and that
   * many of its children inside it, put down by the module's spawnChild.
   */
  const ride = (names: string[], shards = 0): { laid: boolean; linked: string[]; byOther: string[]; taken: boolean; shardLinked: boolean } => {
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far + far, y: rider.y });
    const reach = card.rally!.reach;
    // Behind the Caller and to either side, inside half the Cadence's reach: in the rally, and farther from the
    // rider than it is, so that a body that walks at the rider walks through the reach and not out of it.
    const side = half(half(reach));
    const spot = (i: number): Vec2 => ({ x: e.pos.x + side, y: e.pos.y + (i % 2 === 0 ? side : -side) / (1 + Math.floor(i / 2)) });
    const bodies = names.map((name, i) => ({ name, body: bed.put(idByName(name).id, 'regular', spot(i)) }));
    const host = hostOf(bed.state, bed.ctx);
    const born: Enemy[] = [];
    if (shards > 0) {
      const whole = bed.put(idByName(IDOL).id, 'regular', { x: e.pos.x + reach + reach + reach, y: e.pos.y });
      for (let i = 0; i < shards; i++) {
        const child = host.spawnChild(idByName(IDOL).id, spot(names.length + i), null, { hpClass: childClass(bed.state, bed.ctx), of: whole.id });
        expect(child, 'the child is put down').not.toBeNull();
        born.push(child!);
      }
      // The Idol they broke from is gone: a whole Idol is a walker of the land, and would be linked.
      whole.gone = true;
    }
    const isLinked = (o: Enemy): boolean => !o.gone && typeof o.ai['rallyUntil'] === 'number' && (o.ai['rallyUntil'] as number) > bed.state.clock.tick;
    const byCaller = (o: Enemy): boolean => isLinked(o) && o.ai['rallyBy'] === e.id;
    let laid = false;
    let shardLinked = false;
    let taken = false;
    const linked = new Set<string>();
    const byOther = new Set<string>();
    const others = new Set<number>();
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      const bag = e.ai['elite'] as { cds?: number[] } | undefined;
      if (bag?.cds && !laid) bag.cds = bag.cds.map((cd, i) => (i === at ? Math.min(cd, bed.state.clock.tick) : NEVER));
      if (hazardsOf(bed, e).some((h) => h.attack === card.name && h.own['elite'] === true)) laid = true;
      for (const b of bodies) {
        if (byCaller(b.body)) {
          linked.add(b.name);
          if (others.has(b.body.id)) taken = true;
        }
        if (isLinked(b.body) && !byCaller(b.body)) {
          byOther.add(b.name);
          others.add(b.body.id);
        } else if (!isLinked(b.body)) others.delete(b.body.id);
      }
      if (born.some(isLinked)) shardLinked = true;
    });
    return { laid, linked: [...linked].sort(), byOther: [...byOther].sort(), taken, shardLinked };
  };

  const WALKERS = land.bodies.filter((b) => gaitOf(b.name) === 'Walk' && b.name !== card.elite && !eliteCards((s) => probe.ctx.ticks(s), probe.data.stepHz).some((c) => c.elite === b.name)).map((b) => b.name);
  const NOT: [string, string, string][] = [
    ['Winged Sentinel', 'Flier', 'an air unit'],
    ['Standard of Dawn', 'War Banner', 'another Banner'],
    ['Votive Censer', 'Sapper', 'a Sapper'],
  ];

  it('the roster of land 8 gives the three bodies the roles the Marching Rally\'s list names, and the Idol its child', () => {
    for (const [name, role] of NOT) expect(roleOf(name), name).toBe(role);
    expect(rosterChild(IDOL)?.child).toBe('Idol Shard');
  });

  it.each(NOT)('does not begin for a %s alone (%s: %s)', (name) => {
    const got = ride([name]);
    expect(got.laid, 'the Cadence is not laid').toBe(false);
    expect(got.linked).toEqual([]);
  });

  it('does not begin for Idol Shard children alone (children)', () => {
    const got = ride([], rosterChild(IDOL)!.count);
    expect(got.laid, 'the Cadence is not laid').toBe(false);
    expect(got.shardLinked).toBe(false);
  });

  it('with every walking regular of land 8 beside them: each walker is linked, and no Sentinel, no Censer, no Idol Shard', () => {
    expect(WALKERS.length).toBeGreaterThan(0);
    expect(WALKERS.length).toBeLessThanOrEqual(card.rally!.targets);
    const got = ride([...WALKERS, ...NOT.map((x) => x[0]).filter((name) => roleOf(name) !== 'War Banner')], rosterChild(IDOL)!.count);
    expect(got.laid, 'the Cadence is laid').toBe(true);
    expect(got.linked).toEqual([...WALKERS].sort());
    expect(got.byOther).toEqual([]);
    expect(got.shardLinked).toBe(false);
  });

  it('with the Standard of Dawn among the walkers: the Standard is linked by no one, each walker by the Caller or by the Standard, and none is taken out of a link that runs (l.414, "One link per ally")', () => {
    const got = ride([...WALKERS, 'Standard of Dawn']);
    expect(got.laid, 'the Cadence is laid').toBe(true);
    expect(got.linked).not.toContain('Standard of Dawn');
    expect(got.byOther).not.toContain('Standard of Dawn');
    expect([...new Set([...got.linked, ...got.byOther])].sort()).toEqual([...WALKERS].sort());
    expect(got.linked.length).toBeGreaterThan(0);
    expect(got.taken, 'no body is taken out of a link that still runs').toBe(false);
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

// The manager's BUILD-26, point 4: "CaptainBraceKnockback is not built: `0.50x push cap on linked regulars
// while linked` (game-plan/ENEMIES-elites.md l.45)". The hand hands the cap to the module's Host.link with the
// Captain's links, by the plan's own name; the module keeps it on each linked body and takes the smaller of it
// and the body's class share.
describe('CaptainBraceKnockback (l.45): the Captain\'s Rally hands its push cap to the link, and no other rally hands one', () => {
  const cap = proseNumber('CaptainBraceKnockback');
  const rallies = all.filter((c) => c.rally !== null);

  it('the cap is a share of a push, and the five rallies are found', () => {
    expect(cap).toBeGreaterThan(0);
    expect(cap).toBeLessThan(1);
    expect(rallies.map((c) => c.heading).sort()).toEqual(CASES.map((c) => c.heading).concat('Drowned Toll, Coven Mire-Witch').sort());
  });

  it('in the hand\'s bed: every link of the Captain\'s Rally carries the cap by its name', () => {
    const { bed, at } = laid(CAPTAIN, CASES[0]!.yes.map(([name]) => name));
    bed.step();
    expect(bed.bag().card).toBe(at);
    runOut(bed, at);
    expect(bed.links.length).toBeGreaterThan(0);
    for (const l of bed.links) expect(l.pushCap).toBe(cap);
  });

  for (const c of CASES.filter((k) => k.heading !== CAPTAIN)) {
    it(`in the hand's bed: ${c.heading} hands no cap`, () => {
      const { bed, at } = laid(c.heading, c.yes.map(([name]) => name));
      bed.step();
      expect(bed.bag().card).toBe(at);
      runOut(bed, at);
      expect(bed.links.length).toBeGreaterThan(0);
      for (const l of bed.links) expect('pushCap' in l).toBe(false);
    });
  }

  it('in the hand\'s bed: Drowned Toll, Coven Mire-Witch hands no cap (its links are laid behind its own gate, l.206)', () => {
    const heading = 'Drowned Toll, Coven Mire-Witch';
    const { bed } = laid(heading, ['Bog Drowned']);
    // The rider so near her raft that no spawn spot is clear of him, as in the Toll's own tests above.
    bed.rider(half(half(eliteNumber(heading, 'spot_L'))), 0);
    runOut(bed, start(bed, heading));
    expect(bed.links.length).toBeGreaterThan(0);
    for (const l of bed.links) expect('pushCap' in l).toBe(false);
  });

  it('in the real module on LA1.1: a Boar Raider the Captain links holds the cap while linked, and not once the link is over', () => {
    const card = all.find((c) => c.heading === CAPTAIN)!;
    const cards = all.filter((c) => c.elite === card.elite);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far, y: rider.y });
    const side = half(card.rally!.reach);
    const raider = bed.put(idByName('Boar Raider').id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + side });
    expect(raider.ai['rallyPush']).toBeUndefined();
    // The module's own record of a link: `rallyUntil` its last tick, `rallyPush` the cap it was handed.
    const isLinked = (): boolean => typeof raider.ai['rallyUntil'] === 'number' && (raider.ai['rallyUntil'] as number) > bed.state.clock.tick;
    let seen = false;
    let held = true;
    let after = false;
    let kept = false;
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0) + card.rally!.ticks, () => {
      if (raider.gone) return;
      if (isLinked()) {
        seen = true;
        if (raider.ai['rallyPush'] !== cap) held = false;
      } else if (seen) {
        after = true;
        if (raider.ai['rallyPush'] !== undefined) kept = true;
      }
    });
    expect(seen, 'the raider was linked').toBe(true);
    expect(held, 'the cap on every linked tick').toBe(true);
    // The module clears the cap when the link runs out or is laid again without one: asked only where the test saw the link end.
    expect(after, 'the link was seen to end').toBe(true);
    expect(kept, 'no cap once the link is over').toBe(false);
  });
});

// The manager's BUILD-26, point 6: "Run stays Run is not kept." The plan: "1 speed class up: Slow to Walk,
// Walk to Run; Run stays Run" (game-plan/ENEMIES-elites.md l.25), and of Pack Snarl, the one rally that names a
// running body, "1 speed class up; Run stays Run, never raises damage class" (l.122). The top is the module's
// line; asked here through its own Host of the bodies the Snarl links.
describe('Run stays Run (l.25, l.122): Pack Snarl in the real module', () => {
  const SNARL = 'Pack Snarl, Alpha Dire Wolf';

  it('the roster names the Dire Wolf a runner and the Briar Thrall a walker', () => {
    expect(gaitOf('Dire Wolf')).toBe('Run');
    expect(gaitOf('Briar Thrall')).toBe('Walk');
  });

  it('a linked Dire Wolf goes at Run and no faster; a linked Briar Thrall goes at Run, one class up', () => {
    const card = all.find((c) => c.heading === SNARL)!;
    const cards = all.filter((c) => c.elite === card.elite);
    const at = cards.indexOf(card);
    const far = Math.max(...cards.filter((c) => eliteHas(c.heading, 'range_L')).map((c) => eliteNumber(c.heading, 'range_L')));
    const bed = atWindowItself(makeBed());
    const rider = bed.state.rider.pos;
    // The Alpha stands past the reach of its other card, so the Snarl is the card it may begin.
    const e = bed.put(idByName(card.elite).id, 'namedElite', { x: rider.x + far + far, y: rider.y });
    const side = half(card.rally!.reach);
    const wolf = bed.put(idByName('Dire Wolf').id, 'regular', { x: e.pos.x + half(side), y: e.pos.y + side });
    const thrall = bed.put(idByName('Briar Thrall').id, 'regular', { x: e.pos.x + half(side), y: e.pos.y - side });
    const host = hostOf(bed.state, bed.ctx);
    const stride = (o: Enemy, gait: 'Walk' | 'Run' | 'Sprint'): number => host.stride(o, gait) / o.slowMult;
    // Unlinked: three gaits, three speeds, the same for both bodies.
    const walk = stride(thrall, 'Walk');
    const run = stride(thrall, 'Run');
    const sprint = stride(thrall, 'Sprint');
    expect(walk).toBeLessThan(run);
    expect(run).toBeLessThan(sprint);
    expect(stride(wolf, 'Run')).toBe(run);
    const isLinked = (o: Enemy): boolean => typeof o.ai['rallyUntil'] === 'number' && (o.ai['rallyUntil'] as number) > bed.state.clock.tick;
    let both = 0;
    bed.step(cards.reduce((sum, c) => sum + c.cooldown, 0), () => {
      // The Snarl waits on the Lunge's cooldown (l.119): the Lunge is held on it, the Snarl is ready.
      const bag = e.ai['elite'] as { cds?: number[] } | undefined;
      if (bag?.cds && both === 0) bag.cds = bag.cds.map((cd, i) => (i === at ? Math.min(cd, bed.state.clock.tick) : NEVER));
      if (wolf.gone || thrall.gone || !isLinked(wolf) || !isLinked(thrall)) return;
      both += 1;
      expect(stride(wolf, 'Run'), 'Run stays Run').toBe(run);
      expect(stride(thrall, 'Walk'), 'Walk to Run').toBe(run);
      expect(stride(thrall, 'Run'), 'Run stays Run').toBe(run);
      expect(stride(wolf, 'Sprint'), 'a sprint keeps its own').toBe(sprint);
    });
    expect(both, 'both were linked on some tick').toBeGreaterThan(0);
  });
});
